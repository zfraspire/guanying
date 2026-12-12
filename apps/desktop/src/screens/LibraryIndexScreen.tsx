import React, { useEffect, useState } from 'react';
import type { MediaLibrary } from '@guanying/core';
import { Icon, StateBlock, typeLabel } from '../components';
import { useSession } from '../session';

export default function LibraryIndexScreen({
  onOpenLibrary,
}: {
  onOpenLibrary: (id: string, name: string) => void;
}) {
  const { client } = useSession();
  const [libraries, setLibraries] = useState<MediaLibrary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!client) return;
    client.getLibraries()
      .then((data) => { setLibraries(data); setError(null); })
      .catch((e) => setError(e instanceof Error ? e.message : '加载失败'))
      .finally(() => setLoading(false));
  }, [client]);

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <span className="eyebrow">你的收藏</span>
          <h1>媒体库</h1>
        </div>
        <span className="muted">{libraries.length} 个库</span>
      </header>
      <StateBlock loading={loading} error={error} empty={!loading && !error && !libraries.length} />
      {!loading && !error ? (
        <div className="library-grid">
          {libraries.map((library) => (
            <button
              key={library.Id}
              type="button"
              className="library-card large"
              onClick={() => onOpenLibrary(library.Id, library.Name)}
            >
              <span className="library-icon">
                <Icon name={library.CollectionType === 'movies' ? 'film' : library.CollectionType === 'tvshows' ? 'tv' : 'music'} size={24} />
              </span>
              <span className="library-name">{library.Name}</span>
              <span className="library-type">{typeLabel(library.CollectionType ?? 'Collection')}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
