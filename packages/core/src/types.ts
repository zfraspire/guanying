/** 服务器连接配置（持久化） */
export interface ServerConfig {
  id: string;
  name: string;
  url: string;
  type: 'jellyfin' | 'emby';
  username?: string;
  accessToken?: string;
  userId?: string;
  createdAt?: number;
}

export interface ServerInfo {
  id: string;
  name: string;
  version: string;
  productName?: string;
  operatingSystem?: string;
}

export interface UserSummary {
  Id: string;
  Name: string;
}

export interface AuthResult {
  token: string;
  user: UserSummary;
  server: ServerConfig;
}

export interface ImageTags {
  Primary?: string;
  Backdrop?: string;
  Logo?: string;
  Thumb?: string;
}

export interface UserData {
  Played?: boolean;
  PlaybackPositionTicks?: number;
  Favorite?: boolean;
  PlayCount?: number;
  LastPlayedDate?: string;
}

export interface MediaItem {
  Id: string;
  Name: string;
  Type: string;
  CollectionType?: string;
  Overview?: string;
  Year?: number;
  CommunityRating?: number;
  RunTimeTicks?: number;
  ImageTags?: ImageTags;
  BackdropImageTags?: string[];
  PrimaryImageAspectRatio?: number;
  ChildCount?: number;
  PlayedPercentage?: number;
  UserData?: UserData;
  SeriesName?: string;
  SeasonName?: string;
  IndexNumber?: number;
  ParentIndexNumber?: number;
  MediaType?: string;
  Genres?: string[];
  OfficialRating?: string;
  DateCreated?: string;
  PremiereDate?: string;
}

export interface MediaLibrary {
  Id: string;
  Name: string;
  CollectionType?: string;
  ItemCount?: number;
  ImageTags?: ImageTags;
  ServerId?: string;
}

export interface PlaybackSource {
  url: string;
  mediaType: 'video' | 'audio';
  isDirect: boolean;
  mimeType?: string;
}

export interface ItemPage {
  items: MediaItem[];
  total: number;
}
