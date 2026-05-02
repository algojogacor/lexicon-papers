'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Paper, ReadingListItem } from '@/lib/types';
import { BookmarkCheck, Trash2, ExternalLink } from 'lucide-react';

interface Props {
  items: ReadingListItem[];
  onRemove: (id: string) => void;
  onExportAll: () => void;
}

export default function ReadingList({ items, onRemove, onExportAll }: Props) {
  if (items.length === 0) {
    return (
      <div className="glass-panel p-6 text-center space-y-2">
        <BookmarkCheck size={24} className="text-steel/30 mx-auto" />
        <p className="text-xs text-steel">No papers saved yet.</p>
        <p className="text-[10px] text-steel/50">
          Click the bookmark icon on any paper to add it here.
        </p>
      </div>
    );
  }

  return (
    <div className="glass-panel p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-semibold text-snow uppercase tracking-widest flex items-center gap-2">
          <BookmarkCheck size={14} className="text-emerald" />
          Reading List
          <span className="text-emerald font-mono">{items.length}</span>
        </h2>
        <button
          onClick={onExportAll}
          className="text-[10px] text-steel hover:text-emerald transition-colors uppercase tracking-wider"
        >
          Export All
        </button>
      </div>

      <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
        <AnimatePresence>
          {items.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.2, delay: i * 0.03 }}
              className="flex items-start gap-2 p-2 rounded-lg bg-carbon/50 border border-warm-charcoal/20
                hover:border-warm-charcoal/50 transition-colors group"
            >
              <div className="flex-1 min-w-0">
                <p className="text-[11px] text-snow/90 leading-snug line-clamp-2">
                  {item.title}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] text-steel">
                    {item.authors[0]?.split(' ').pop() || 'Unknown'}
                  </span>
                  <span className="text-[10px] text-steel/50">({item.year})</span>
                  {item.url && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] text-emerald/70 hover:text-emerald flex items-center gap-0.5"
                    >
                      <ExternalLink size={9} /> View
                    </a>
                  )}
                </div>
              </div>
              <button
                onClick={() => onRemove(item.id)}
                className="p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-coral/20 transition-all"
              >
                <Trash2 size={12} className="text-coral/60" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
