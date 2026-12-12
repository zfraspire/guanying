import React from 'react';
import type { GuanyingClient, MediaItem } from '@guanying/core';

const iconPaths: Record<string, React.ReactNode> = {
  home: <><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
  play: <path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none" />,
  back: <><path d="M15 18 9 12l6-6" /></>,
  logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="m16 17 5-5-5-5" /><path d="M21 12H9" /></>,
  server: <><rect x="3" y="4" width="18" height="6" rx="2" /><rect x="3" y="14" width="18" height="6" rx="2" /><path d="M7 7h.01M7 17h.01" /></>,
  star: <path d="m12 2 2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z" fill="currentColor" stroke="none" />,
  refresh: <><path d="M20 11a8 8 0 1 0-2.3 6" /><path d="M20 4v7h-7" /></>,
  film: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4" /></>,
  tv: <><rect x="2" y="7" width="20" height="14" rx="2" /><path d="m7 3 5 4 5-4" /></>,
  music: <><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  moon: <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />,
};

export function Icon({ name, size = 20 }: { name: keyof typeof iconPaths | string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {iconPaths[name] ?? iconPaths.grid}
    </svg>
  );
}

const typeLabels: Record<string, string> = {
  Movie: '电影',
  Series: '剧集',
  Season: '季',
  Episode: '集',
  MusicAlbum: '专辑',
  Audio: '音频',
  MusicVideo: 'MV',
};

export function typeLabel(type: string): string {
  return typeLabels[type] ?? type;
}

export function formatDuration(ticks?: number): string {
  if (!ticks) return '';
  const minutes = Math.round(ticks / 10_000_000 / 60);
  return minutes >= 60 ? `${Math.floor(minutes / 60)} 小时 ${minutes % 60} 分` : `${minutes} 分钟`;
}

export function MediaCard({
  item,
  client,
  onOpen,
}: {
  item: MediaItem;
  client: GuanyingClient;
  onOpen: (id: string) => void;
}) {
  const progress = item.UserData?.PlaybackPositionTicks && item.RunTimeTicks
    ? Math.min(100, Math.round((item.UserData.PlaybackPositionTicks / item.RunTimeTicks) * 100))
    : 0;

  return (
    <button className="media-card" onClick={() => onOpen(item.Id)} type="button">
      <div className="media-card-image">
        <img src={client.imageUrl(item.Id, { width: 420 })} alt={item.Name} loading="lazy" />
        <div className="media-card-play"><Icon name="play" size={22} /></div>
        {progress > 0 ? <div className="media-progress"><span style={{ width: `${progress}%` }} /></div> : null}
      </div>
      <div className="media-card-title" title={item.Name}>{item.Name}</div>
      <div className="media-card-sub">
        {item.Year ? String(item.Year) : typeLabel(item.Type)}
        {item.CommunityRating ? `  ·  ★ ${item.CommunityRating.toFixed(1)}` : ''}
      </div>
    </button>
  );
}

export function StateBlock({
  loading,
  error,
  empty,
  onRetry,
}: {
  loading?: boolean;
  error?: string | null;
  empty?: boolean;
  onRetry?: () => void;
}) {
  if (loading) return <div className="state"><div className="spinner" /></div>;
  if (error) {
    return (
      <div className="state">
        <div className="state-icon danger">!</div>
        <p>{error}</p>
        {onRetry ? (
          <button className="ghost-button" onClick={onRetry} type="button">
            <Icon name="refresh" size={16} /> 重试
          </button>
        ) : null}
      </div>
    );
  }
  if (empty) {
    return (
      <div className="state">
        <div className="state-icon">◇</div>
        <p>这里还没有内容</p>
      </div>
    );
  }
  return null;
}
