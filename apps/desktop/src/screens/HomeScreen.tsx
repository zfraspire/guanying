import React, { useEffect, useState } from 'react';
import type { MediaItem, MediaLibrary } from '@guanying/core';
import { Icon, MediaCard, StateBlock } from '../components';
import { typeLabel } from '../components';
import { useSession } from '../session';

export default function HomeScreen({
  onOpen,
  onOpenLibrary,
  onSeeAll,
}: {
  onOpen: (id: string) => void;
  onOpenLibrary: (id: string, name: string) => void;
  onSeeAll: () => void;
}) {
  const { client } = useSession();
  const [latest, setLatest] = useState<MediaItem[]>([]);
  const [resumable, setResumable] = useState<MediaItem[]>([]);
  const [libraries, setLibraries] = useState<MediaLibrary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!client) return;
    setLoading(true);
    setError(null);
    try {
      const [a, b, c] = await Promise.all([
        client.getLatest(24),
        client.getResumable(16),
        client.getLibraries(),
      ]);
      setLatest(a);
      setResumable(b);
      setLibraries(c);
    } catch (e) {
      setError(e instanceof Error ? e.message : '加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, [client]);

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <span className="eyebrow">欢迎回来，{client?.server.username ?? '朋友'}</span>
          <h1>发现好内容</h1>
        </div>
        <button className="ghost-button" onClick={onSeeAll} type="button">
          <Icon name="grid" size={16} /> 全部媒体库
        </button>
      </header>

      <StateBlock loading={loading} error={error} onRetry={load} />

      {!loading && !error ? (
        <>
          <section className="section">
            <div className="section-head">
              <h2>继续观看</h2>
              {resumable.length ? <span>{resumable.length} 个</span> : null}
            </div>
            {resumable.length ? (
              <div className="card-row">
                {resumable.map((item) => <MediaCard key={item.Id} item={item} client={client!} onOpen={onOpen} />)}
              </div>
            ) : <StateBlock empty />}
          </section>

          <section className="section">
            <div className="section-head"><h2>最近添加</h2></div>
            {latest.length ? (
              <div className="card-row">
                {latest.map((item) => <MediaCard key={item.Id} item={item} client={client!} onOpen={onOpen} />)}
              </div>
            ) : <StateBlock empty />}
          </section>

          <section className="section">
            <div className="section-head"><h2>媒体库</h2></div>
            <div className="library-grid">
              {libraries.map((library) => (
                <button
                  key={library.Id}
                  type="button"
                  className="library-card"
                  onClick={() => onOpenLibrary(library.Id, library.Name)}
                >
                  <span className="library-icon">
                    <Icon name={library.CollectionType === 'movies' ? 'film' : library.CollectionType === 'tvshows' ? 'tv' : 'music'} size={22} />
                  </span>
                  <span className="library-name">{library.Name}</span>
                  <span className="library-type">{typeLabel(library.CollectionType ?? 'Collection')}</span>
                </button>
              ))}
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}
