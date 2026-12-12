import React, { useEffect, useState } from 'react';
import type { MediaItem } from '@guanying/core';
import { Icon, MediaCard, StateBlock } from '../components';
import { useSession } from '../session';

export default function SearchScreen({ onOpen }: { onOpen: (id: string) => void }) {
  const { client } = useSession();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    if (!query.trim() || !client) {
      setResults([]);
      setSearched(false);
      return;
    }
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        setResults(await client.search(query));
        setSearched(true);
      } catch {
        setResults([]);
        setSearched(true);
      } finally {
        setLoading(false);
      }
    }, 320);
    return () => clearTimeout(timer);
  }, [query, client]);

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <span className="eyebrow">查找你的收藏</span>
          <h1>搜索</h1>
        </div>
      </header>

      <div className="search-box">
        <Icon name="search" size={20} />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="片名、演员、类型…"
          autoFocus
        />
        {query ? <button type="button" onClick={() => setQuery('')} className="clear-button">×</button> : null}
      </div>

      {!query ? (
        <div className="state tall">
          <div className="state-icon primary"><Icon name="star" size={30} /></div>
          <p>输入关键词，找点好看的</p>
        </div>
      ) : (
        <>
          <StateBlock loading={loading} empty={searched && !results.length && !loading} />
          {!loading && results.length ? (
            <>
              <p className="muted result-count">找到 {results.length} 个结果</p>
              <div className="media-grid">
                {results.map((item) => <MediaCard key={item.Id} item={item} client={client!} onOpen={onOpen} />)}
              </div>
            </>
          ) : null}
        </>
      )}
    </div>
  );
}
