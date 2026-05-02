'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Loader2 } from 'lucide-react';

interface Props {
  onSearch: (query: string) => void;
  isLoading: boolean;
}

export default function SearchBar({ onSearch, isLoading }: Props) {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) onSearch(query.trim());
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl">
      <div className="relative glass-panel-emerald p-1 flex items-center">
        <Search size={18} className="text-steel ml-3 flex-shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search academic papers... (e.g., 'transformer attention mechanism')"
          className="flex-1 bg-transparent border-none outline-none text-snow text-sm px-3 py-3 font-sans
            placeholder:text-steel/50"
        />
        <motion.button
          type="submit"
          disabled={isLoading || !query.trim()}
          className="btn-ghost px-4 py-2 text-xs flex items-center gap-2 disabled:opacity-30"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {isLoading ? <Loader2 size={14} className="animate-spin" /> : null}
          {isLoading ? 'Searching...' : 'Search'}
        </motion.button>
      </div>
    </form>
  );
}
