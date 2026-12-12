import React, { useEffect, useState } from 'react';
import type { MediaItem } from '@guanying/core';
import { formatDuration, Icon, StateBlock, typeLabel } from '../components';
import { useSession } from '../session';

export default function DetailScreen({
  id,
  onBack,
  onPlay,
}: {
  id: string;
  onBack: () => void;
  onPlay: (id: string) => void;
}) {
  const { client } = useSession();
  const [item, setItem] = useState<MediaItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!client) return;
    setLoading(true);
    client.getItem(id)
      .then((data) => { setItem(data); setError(null); })
      .catch((e) => setError(e instanceof Error ? e.message : '加载失败'))
      .finally(() => setLoading(false));
  }, [client, id]);

  return (
    <div className="detail-page">
      <StateBlock loading={loading} error={error} />
      {!loading && !error && item && client ? (
        <>
          <div className="detail-backdrop">
            <img src={client.imageUrl(item.Id, { type: 'Backdrop', width: 1600 })} alt="" />
            <div className="detail-shade" />
            <button className="detail-back" onClick={onBack} type="button"><Icon name="back" size={20} /> 返回</button>
          </div>

          <div className="detail-content">
            <img className="detail-poster" src={client.imageUrl(item.Id, { width: 560 })} alt={item.Name} />
            <div className="detail-info">
              <div className="detail-title-row">
                <h1>{item.Name}</h1>
                {item.CommunityRating ? (
                  <span className="rating"><Icon name="star" size={15} /> {item.CommunityRating.toFixed(1)}</span>
                ) : null}
              </div>
              <p className="detail-meta">
                {item.Year ? `${item.Year}  ·  ` : ''}
                {typeLabel(item.Type)}
                {item.RunTimeTicks ? `  ·  ${formatDuration(item.RunTimeTicks)}` : ''}
                {item.OfficialRating ? `  ·  ${item.OfficialRating}` : ''}
              </p>
              {item.SeriesName ? <p className="detail-series">{item.SeriesName}</p> : null}

              {item.Genres?.length ? (
                <div className="chips">
                  {item.Genres.slice(0, 5).map((genre) => <span key={genre} className="chip">{genre}</span>)}
                </div>
              ) : null}

              <button className="primary-button detail-play" onClick={() => onPlay(item.Id)} type="button">
                <Icon name="play" size={20} /> 立即播放
              </button>

              <h3 className="detail-subtitle">简介</h3>
              <p className="detail-overview">{item.Overview || '暂无简介'}</p>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
