import React, { useCallback, useEffect, useState } from 'react';
import type { MediaItem } from '@guanying/core';
import { Icon, MediaCard, StateBlock } from '../components';
import { useSession } from '../session';

export default function LibraryScreen({
  libraryId,
  title,
  onBack,
  onOpen,
}: {
  libraryId: string;
  title: string;
  onBack: () => void;
  onOpen: (id: string) => void;
}) {
  const { client } = useSession();
  const [items, setItems] = useState<MediaItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [more, setMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!client) return;
    setLoading(true);
    setError(null);
    try {
      const page = await client.getItems(libraryId, { limit: 72 });
      setItems(page.items);
      setTotal(page.total);
    } catch (e) {
      setError(e instanceof Error ? e.message : '加载失败');
    } finally {
      setLoading(false);
    }
  }, [client, libraryId]);

  useEffect(() => { void load(); }, [load]);

  const loadMore = async () => {
    if (!client || more || items.length >= total) return;
    setMore(true);
    try {
      const page = await client.getItems(libraryId, { startIndex: items.length, limit: 72 });
      setItems((prev) => [...prev, ...page.items]);
      setTotal(page.total);
    } catch {
      // 保留已加载内容
    } finally {
      setMore(false);
    }
  };

  return (
    <div className="page">
      <header className="page-header">
        <div className="title-with-back">
          <button className="icon-button" onClick={onBack} type="button" aria-label="返回"><Icon name="back" size={20} /></button>
          <div>
            <span className="eyebrow">媒体库</span>
            <h1>{title}</h1>
          </div>
        </div>
        <span className="muted">{total} 个项目</span>
      </header>

      <StateBlock loading={loading} error={error} onRetry={load} empty={!loading && !error && !items.length} />

      {!loading && !error && items.length ? (
        <>
          <div className="media-grid">
            {items.map((item) => <MediaCard key={item.Id} item={item} client={client!} onOpen={onOpen} />)}
          </div>
          {items.length < total ? (
            <div className="load-more">
              <button className="ghost-button" onClick={loadMore} disabled={more} type="button">
                {more ? <div className="spinner small" /> : '加载更多'}
              </button>
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
