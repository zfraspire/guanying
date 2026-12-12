import type {
  AuthResult,
  ItemPage,
  MediaItem,
  MediaLibrary,
  PlaybackSource,
  ServerConfig,
  ServerInfo,
} from './types';
import type { StorageAdapter } from './storage';
import { memoryStorage } from './storage';

const SERVERS_KEY = 'guanying.servers';
const ACTIVE_KEY = 'guanying.activeServer';
const ITEM_FIELDS = [
  'Overview',
  'Genres',
  'UserData',
  'ChildCount',
  'PrimaryImageAspectRatio',
  'MediaType',
  'SeriesName',
  'SeasonName',
  'OfficialRating',
  'CommunityRating',
  'DateCreated',
  'PremiereDate',
].join(',');

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly url: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** 多服务器持久化管理 */
export class ServerStore {
  constructor(private readonly storage: StorageAdapter) {}

  async list(): Promise<ServerConfig[]> {
    const raw = await this.storage.get(SERVERS_KEY);
    if (!raw) return [];
    try {
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as ServerConfig[]) : [];
    } catch {
      return [];
    }
  }

  async save(server: ServerConfig): Promise<void> {
    const servers = await this.list();
    const index = servers.findIndex((item) => item.id === server.id);
    if (index >= 0) servers[index] = server;
    else servers.push(server);
    await this.storage.set(SERVERS_KEY, JSON.stringify(servers));
  }

  async remove(id: string): Promise<void> {
    const servers = (await this.list()).filter((item) => item.id !== id);
    await this.storage.set(SERVERS_KEY, JSON.stringify(servers));
    if ((await this.getActiveId()) === id) await this.storage.remove(ACTIVE_KEY);
  }

  async get(id: string): Promise<ServerConfig | undefined> {
    return (await this.list()).find((item) => item.id === id);
  }

  async getActiveId(): Promise<string | null> {
    return this.storage.get(ACTIVE_KEY);
  }

  async setActiveId(id: string): Promise<void> {
    await this.storage.set(ACTIVE_KEY, id);
  }
}

export interface GuanyingClientOptions {
  server: ServerConfig;
  storage?: StorageAdapter;
  clientName?: string;
  deviceName?: string;
  deviceId?: string;
  version?: string;
}

/**
 * Jellyfin / Emby 统一 API 客户端。
 * 仅依赖全局 fetch，可在 React Native 和 Electron 渲染进程中直接运行。
 */
export class GuanyingClient {
  readonly server: ServerConfig;
  private readonly storage: StorageAdapter;
  private readonly store: ServerStore;
  private readonly clientName: string;
  private readonly deviceName: string;
  private readonly deviceId: string;
  private readonly version: string;

  constructor(options: GuanyingClientOptions) {
    this.server = { ...options.server };
    this.storage = options.storage ?? memoryStorage;
    this.store = new ServerStore(this.storage);
    this.clientName = options.clientName ?? '观影';
    this.deviceName = options.deviceName ?? '观影客户端';
    this.deviceId = options.deviceId ?? 'guanying-device';
    this.version = options.version ?? '0.1.0';
  }

  get baseUrl(): string {
    return this.server.url.replace(/\/+$/, '');
  }

  get isAuthenticated(): boolean {
    return Boolean(this.server.accessToken && this.server.userId);
  }

  get serverStore(): ServerStore {
    return this.store;
  }

  private authorization(token = this.server.accessToken ?? ''): string {
    const escape = (value: string) => value.replace(/"/g, '\\"');
    return [
      `MediaBrowser Client="${escape(this.clientName)}"`,
      `Device="${escape(this.deviceName)}"`,
      `DeviceId="${escape(this.deviceId)}"`,
      `Version="${escape(this.version)}"`,
      `Token="${escape(token)}"`,
    ].join(', ');
  }

  private async request<T>(path: string, init: RequestInit = {}, token?: string): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const headers = new Headers(init.headers);
    headers.set('X-Emby-Authorization', this.authorization(token));
    headers.set('Accept', 'application/json');
    if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');

    const activeToken = token ?? this.server.accessToken;
    if (activeToken) headers.set('X-Emby-Token', activeToken);

    let response: Response;
    try {
      response = await fetch(url, { ...init, headers });
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw new ApiError(`无法连接到服务器：${detail}`, 0, url);
    }

    if (!response.ok) {
      throw new ApiError(`请求失败 (${response.status}) ${response.statusText}`, response.status, url);
    }
    if (response.status === 204) return undefined as T;

    const text = await response.text();
    if (!text) return undefined as T;
    try {
      return JSON.parse(text) as T;
    } catch {
      throw new ApiError('服务器返回了无效响应', response.status, url);
    }
  }

  /** 探测服务器公开信息，用于添加服务器前的连通性检查 */
  async probe(url?: string): Promise<ServerInfo> {
    const base = (url ?? this.server.url).replace(/\/+$/, '');
    const endpoint = `${base}/System/Info/Public`;
    let response: Response;
    try {
      response = await fetch(endpoint);
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw new ApiError(`无法连接到 ${base}：${detail}`, 0, endpoint);
    }
    if (!response.ok) throw new ApiError(`服务器返回 ${response.status}`, response.status, endpoint);

    const data = (await response.json()) as Record<string, unknown>;
    return {
      id: String(data.Id ?? ''),
      name: String(data.ServerName ?? 'Unknown server'),
      version: String(data.Version ?? ''),
      productName: data.ProductName ? String(data.ProductName) : undefined,
      operatingSystem: data.OperatingSystem ? String(data.OperatingSystem) : undefined,
    };
  }

  /** 用户名密码登录 */
  async authenticate(username: string, password: string): Promise<AuthResult> {
    const data = await this.request<{
      SessionInfo?: { AccessToken?: string; User?: { Id: string; Name: string } };
      User?: { Id: string; Name: string };
      AccessToken?: string;
    }>(
      '/Users/AuthenticateByName',
      { method: 'POST', body: JSON.stringify({ Username: username, Password: password }) },
      '',
    );

    const token = data.SessionInfo?.AccessToken ?? data.AccessToken ?? '';
    const user = data.SessionInfo?.User ?? data.User;
    if (!token || !user) {
      throw new ApiError('登录响应缺少 token 或用户信息', 200, `${this.baseUrl}/Users/AuthenticateByName`);
    }

    this.server.accessToken = token;
    this.server.userId = user.Id;
    this.server.username = user.Name;
    await this.detectType();
    await this.persist();
    return { token, user: { Id: user.Id, Name: user.Name }, server: this.server };
  }

  /** 用已保存的 API Token 恢复会话 */
  async authenticateWithToken(token: string): Promise<AuthResult> {
    const data = await this.request<{ Id: string; Name: string }>('/Users/Me', {}, token);
    this.server.accessToken = token;
    this.server.userId = data.Id;
    this.server.username = data.Name;
    await this.detectType();
    await this.persist();
    return { token, user: { Id: data.Id, Name: data.Name }, server: this.server };
  }

  private async detectType(): Promise<void> {
    try {
      const info = await this.probe();
      const product = (info.productName ?? '').toLowerCase();
      if (product.includes('emby')) this.server.type = 'emby';
      else if (product.includes('jellyfin')) this.server.type = 'jellyfin';
    } catch {
      // 探测失败时保留用户选择的类型
    }
  }

  async validateSession(): Promise<boolean> {
    if (!this.isAuthenticated) return false;
    try {
      await this.request('/Users/Me');
      return true;
    } catch {
      return false;
    }
  }

  private get userId(): string {
    if (!this.server.userId) throw new ApiError('尚未登录，缺少用户 ID', 401, this.baseUrl);
    return encodeURIComponent(this.server.userId);
  }

  async getLibraries(): Promise<MediaLibrary[]> {
    const data = await this.request<{ Items?: MediaLibrary[] }>(`/Users/${this.userId}/Views`);
    return data.Items ?? [];
  }

  async getItems(
    parentId: string,
    options: { startIndex?: number; limit?: number; sortBy?: string } = {},
  ): Promise<ItemPage> {
    const params = new URLSearchParams({
      ParentId: parentId,
      StartIndex: String(options.startIndex ?? 0),
      Limit: String(options.limit ?? 60),
      Fields: ITEM_FIELDS,
    });
    if (options.sortBy) params.set('SortBy', options.sortBy);
    const data = await this.request<{ Items?: MediaItem[]; TotalRecordCount?: number }>(
      `/Users/${this.userId}/Items?${params.toString()}`,
    );
    return { items: data.Items ?? [], total: data.TotalRecordCount ?? 0 };
  }

  async getLatest(limit = 20): Promise<MediaItem[]> {
    const params = new URLSearchParams({ Limit: String(limit), Fields: ITEM_FIELDS });
    const data = await this.request<MediaItem[]>(`/Users/${this.userId}/Items/Latest?${params.toString()}`);
    return data ?? [];
  }

  async getResumable(limit = 20): Promise<MediaItem[]> {
    const params = new URLSearchParams({
      Filters: 'IsResumable',
      Limit: String(limit),
      Fields: ITEM_FIELDS,
    });
    const data = await this.request<{ Items?: MediaItem[] }>(
      `/Users/${this.userId}/Items?${params.toString()}`,
    );
    return data.Items ?? [];
  }

  async search(term: string, limit = 50): Promise<MediaItem[]> {
    const trimmed = term.trim();
    if (!trimmed) return [];
    const params = new URLSearchParams({
      searchTerm: trimmed,
      Limit: String(limit),
      Fields: ITEM_FIELDS,
    });
    const data = await this.request<{ Items?: MediaItem[] }>(
      `/Users/${this.userId}/Items?${params.toString()}`,
    );
    return data.Items ?? [];
  }

  async getItem(id: string): Promise<MediaItem> {
    const params = new URLSearchParams({ Fields: ITEM_FIELDS });
    return this.request<MediaItem>(`/Items/${encodeURIComponent(id)}?${params.toString()}`);
  }

  imageUrl(
    itemId: string,
    options: { width?: number; height?: number; type?: 'Primary' | 'Backdrop'; quality?: number } = {},
  ): string {
    const params = new URLSearchParams({ quality: String(options.quality ?? 85) });
    if (options.width) params.set('maxWidth', String(options.width));
    if (options.height) params.set('maxHeight', String(options.height));
    if (this.server.accessToken) params.set('api_key', this.server.accessToken);
    const type = options.type ?? 'Primary';
    return `${this.baseUrl}/Items/${encodeURIComponent(itemId)}/Images/${type}?${params.toString()}`;
  }

  /** 获取直链播放地址（带 api_key，播放器无需额外 header） */
  async getPlaybackSource(itemId: string): Promise<PlaybackSource> {
    const params = new URLSearchParams({ Static: 'true' });
    if (this.server.accessToken) params.set('api_key', this.server.accessToken);
    const item = await this.getItem(itemId).catch(() => null);
    return {
      url: `${this.baseUrl}/Items/${encodeURIComponent(itemId)}/stream?${params.toString()}`,
      mediaType: item?.MediaType === 'Audio' ? 'audio' : 'video',
      isDirect: true,
    };
  }

  private async persist(): Promise<void> {
    await this.store.save(this.server);
    await this.store.setActiveId(this.server.id);
  }
}
