import React, { useEffect, useState } from 'react';
import type { PlaybackSource } from '@guanying/core';
import { Icon } from '../components';
import { useSession } from '../session';

export default function PlayerScreen({ id, onBack }: { id: string; onBack: () => void }) {
  const { client } = useSession();
  const [source, setSource] = useState<PlaybackSource | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!client) return;
    client.getPlaybackSource(id)
      .then(setSource)
      .catch((e) => setError(e instanceof Error ? e.message : '无法获取播放地址'));
  }, [client, id]);

  return (
    <div className="player-page">
      <div className="player-topbar">
        <button className="icon-button" onClick={onBack} type="button" aria-label="返回"><Icon name="back" size={20} /></button>
        <span>正在播放</span>
        <div style={{ width: 36 }} />
      </div>
      <div className="player-stage">
        {error ? (
          <div className="state"><div className="state-icon danger">!</div><p>{error}</p></div>
        ) : !source ? (
          <div className="state"><div className="spinner" /></div>
        ) : source.mediaType === 'video' ? (
          <video src={source.url} controls autoPlay playsInline onError={() => setError('视频加载失败，请检查服务器连接')} />
        ) : (
          <div className="player-audio">
            <div className="state-icon primary"><Icon name="music" size={34} /></div>
            <audio src={source.url} controls autoPlay onError={() => setError('音频加载失败')} />
          </div>
        )}
      </div>
    </div>
  );
}
