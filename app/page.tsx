'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Paper, ReadingListItem } from '@/lib/types';
import { searchPapers } from '@/lib/api';
import SearchBar from '@/components/SearchBar';
import PaperCard from '@/components/PaperCard';
import ReadingList from '@/components/ReadingList';
import { Sparkles, ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';

export default function Home() {
  const [papers, setPapers] = useState<Paper[]>([]);
  const [totalResults, setTotalResults] = useState(0);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [readingList, setReadingList] = useState<ReadingListItem[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  // Load reading list from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('lexicon-reading-list');
    if (stored) {
      try {
        setReadingList(JSON.parse(stored));
      } catch {}
    }
  }, []);

  // Save reading list
  useEffect(() => {
    localStorage.setItem('lexicon-reading-list', JSON.stringify(readingList));
  }, [readingList]);

  const handleSearch = useCallback(async (q: string) => {
    setQuery(q);
    setPage(1);
    setIsLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const result = await searchPapers(q, 1);
      setPapers(result.papers);
      setTotalResults(result.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch papers');
      setPapers([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handlePageChange = useCallback(async (newPage: number) => {
    setPage(newPage);
    setIsLoading(true);
    setError(null);

    try {
      const result = await searchPapers(query, newPage);
      setPapers(result.papers);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch papers');
    } finally {
      setIsLoading(false);
    }
  }, [query]);

  const handleBookmark = (paper: Paper) => {
    setReadingList((prev) => {
      if (prev.find((p) => p.id === paper.id)) return prev;
      const item: ReadingListItem = {
        ...paper,
        addedAt: Date.now(),
        notes: '',
      };
      return [item, ...prev];
    });
  };

  const handleRemoveBookmark = (id: string) => {
    setReadingList((prev) => prev.filter((p) => p.id !== id));
  };

  const handleExportAll = () => {
    const text = readingList
      .map(
        (p) =>
          `${p.authors.join(', ')} (${p.year}). ${p.title}. ${p.journal || 'Unknown'}. ${
            p.doi ? 'https://doi.org/' + p.doi : ''
          }`
      )
      .join('\n\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lexicon-reading-list.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalPages = Math.ceil(totalResults / 20);

  return (
    <main className="min-h-screen bg-abyss">
      {/* Hero */}
      <div className="px-4 pt-16 pb-8 flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl md:text-5xl font-light text-snow mb-2 tracking-tight">
            LEXICON
          </h1>
          <p className="text-sm text-steel tracking-widest uppercase">
            Academic Paper Discovery
          </p>
        </motion.div>

        <SearchBar onSearch={handleSearch} isLoading={isLoading} />

        {/* Results count */}
        {hasSearched && !isLoading && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-xs text-steel/60 mt-4"
          >
            {totalResults.toLocaleString()} results for &ldquo;{query}&rdquo;
          </motion.p>
        )}
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 pb-16 flex flex-col lg:flex-row gap-6">
        {/* Results */}
        <div className="flex-1 space-y-4 min-w-0">
          {/* Error */}
          {error && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-panel p-4 flex items-center gap-3 text-coral"
            >
              <AlertCircle size={16} />
              <span className="text-sm">{error}</span>
            </motion.div>
          )}

          {/* Loading skeleton */}
          {isLoading && (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="glass-panel p-5 animate-pulse space-y-3"
                >
                  <div className="h-3 bg-warm-charcoal/30 rounded w-3/4" />
                  <div className="h-2 bg-warm-charcoal/20 rounded w-1/2" />
                  <div className="h-2 bg-warm-charcoal/20 rounded w-full" />
                </div>
              ))}
            </div>
          )}

          {/* Papers */}
          <AnimatePresence mode="wait">
            {!isLoading && papers.length > 0 && (
              <motion.div
                key={page}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                {papers.map((paper) => (
                  <PaperCard
                    key={paper.id}
                    paper={paper}
                    isBookmarked={!!readingList.find((p) => p.id === paper.id)}
                    onBookmark={handleBookmark}
                    onRemoveBookmark={handleRemoveBookmark}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Empty state */}
          {!isLoading && hasSearched && papers.length === 0 && !error && (
            <div className="glass-panel p-12 text-center space-y-3">
              <Sparkles size={32} className="text-steel/30 mx-auto" />
              <p className="text-sm text-parchment">No papers found.</p>
              <p className="text-xs text-steel/50">
                Try different keywords or broader terms.
              </p>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={page <= 1}
                className="btn-ghost text-xs px-3 py-2 disabled:opacity-20 flex items-center gap-1"
              >
                <ChevronLeft size={14} /> Prev
              </button>
              <span className="text-xs text-steel font-mono">
                {page} / {totalPages}
              </span>
              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={page >= totalPages}
                className="btn-ghost text-xs px-3 py-2 disabled:opacity-20 flex items-center gap-1"
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          )}
        </div>

        {/* Sidebar: Reading List */}
        <div className="w-full lg:w-80 flex-shrink-0">
          <div className="lg:sticky lg:top-4">
            <ReadingList
              items={readingList}
              onRemove={handleRemoveBookmark}
              onExportAll={handleExportAll}
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center pb-8">
        <p className="text-[10px] text-steel/30 tracking-widest uppercase">
          Powered by OpenAlex · Built by Algojo
        </p>
      </div>
    </main>
  );
}
