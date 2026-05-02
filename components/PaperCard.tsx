'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Paper, CitationStyle } from '@/lib/types';
import { generateCitation } from '@/lib/api';
import {
  BookOpen,
  Download,
  ExternalLink,
  Quote,
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  Users,
  Calendar,
  Globe,
  Lock,
  FileText,
} from 'lucide-react';

interface Props {
  paper: Paper;
  isBookmarked: boolean;
  onBookmark: (paper: Paper) => void;
  onRemoveBookmark: (id: string) => void;
}

export default function PaperCard({
  paper,
  isBookmarked,
  onBookmark,
  onRemoveBookmark,
}: Props) {
  const [expanded, setExpanded] = useState(false);
  const [citationStyle, setCitationStyle] = useState<CitationStyle>('apa');
  const [citationCopied, setCitationCopied] = useState(false);

  const citation = generateCitation(paper, citationStyle);

  const handleCopyCitation = async () => {
    await navigator.clipboard.writeText(citation);
    setCitationCopied(true);
    setTimeout(() => setCitationCopied(false), 2000);
  };

  const typeIcons: Record<string, string> = {
    'journal-article': '📄',
    'book-chapter': '📖',
    'proceedings-article': '🎤',
    dissertation: '🎓',
    book: '📚',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass-panel p-5 space-y-3 group hover:border-white/10 transition-all duration-200"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs px-2 py-0.5 rounded-full bg-carbon border border-warm-charcoal/50 text-steel uppercase tracking-wider">
              {paper.type.replace('-', ' ')}
            </span>
            {paper.isOpenAccess ? (
              <span className="flex items-center gap-1 text-[10px] text-emerald">
                <Globe size={10} /> OA
              </span>
            ) : (
              <span className="flex items-center gap-1 text-[10px] text-steel/50">
                <Lock size={10} /> Closed
              </span>
            )}
          </div>
          <h3 className="text-sm font-medium text-snow leading-snug line-clamp-2 group-hover:text-white transition-colors">
            {paper.title}
          </h3>
        </div>

        {/* Bookmark */}
        <button
          onClick={() =>
            isBookmarked ? onRemoveBookmark(paper.id) : onBookmark(paper)
          }
          className="flex-shrink-0 p-1.5 rounded-md hover:bg-warm-charcoal/20 transition-colors"
        >
          {isBookmarked ? (
            <BookmarkCheck size={16} className="text-emerald" />
          ) : (
            <Bookmark size={16} className="text-steel/50" />
          )}
        </button>
      </div>

      {/* Meta */}
      <div className="flex flex-wrap items-center gap-3 text-[11px] text-steel">
        {paper.authors.length > 0 && (
          <span className="flex items-center gap-1">
            <Users size={11} />
            {paper.authors.slice(0, 2).join(', ')}
            {paper.authors.length > 2 ? ` +${paper.authors.length - 2}` : ''}
          </span>
        )}
        <span className="flex items-center gap-1">
          <Calendar size={11} />
          {paper.year}
        </span>
        {paper.journal && (
          <span className="flex items-center gap-1">
            <BookOpen size={11} />
            <span className="truncate max-w-[180px]">{paper.journal}</span>
          </span>
        )}
        <span className="text-gold font-mono text-[11px]">
          {paper.citations.toLocaleString()} cites
        </span>
      </div>

      {/* Concepts */}
      {paper.concepts.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {paper.concepts.map((c) => (
            <span
              key={c}
              className="text-[10px] px-2 py-0.5 rounded-full bg-abyss border border-warm-charcoal/30 text-parchment/70"
            >
              {c}
            </span>
          ))}
        </div>
      )}

      {/* Expanded: Abstract + Citation */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden space-y-3"
          >
            {/* Abstract */}
            {paper.abstract && (
              <div className="pt-3 border-t border-warm-charcoal/30">
                <p className="text-xs text-parchment/80 leading-relaxed line-clamp-6">
                  {paper.abstract}
                </p>
              </div>
            )}

            {/* Citation */}
            <div className="pt-2 border-t border-warm-charcoal/30 space-y-2">
              <div className="flex items-center gap-2">
                <Quote size={12} className="text-steel" />
                <span className="stat-label">Cite</span>
                <div className="flex gap-1 ml-auto">
                  {(['apa', 'bibtex', 'mla'] as CitationStyle[]).map((s) => (
                    <button
                      key={s}
                      onClick={() => setCitationStyle(s)}
                      className={`text-[10px] px-2 py-0.5 rounded ${
                        citationStyle === s
                          ? 'bg-emerald/20 text-emerald border border-emerald/30'
                          : 'text-steel hover:text-parchment border border-transparent'
                      }`}
                    >
                      {s.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
              <div className="relative">
                <pre className="text-[11px] text-parchment/80 font-mono bg-carbon/50 p-3 rounded-lg border border-warm-charcoal/30 whitespace-pre-wrap break-all leading-relaxed">
                  {citation}
                </pre>
                <button
                  onClick={handleCopyCitation}
                  className="absolute top-2 right-2 text-[10px] px-2 py-1 rounded bg-carbon border border-warm-charcoal/50 text-steel hover:text-snow transition-colors"
                >
                  {citationCopied ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>

            {/* Links */}
            <div className="flex gap-2 pt-1">
              {paper.url && (
                <a
                  href={paper.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost text-[11px] px-3 py-1.5 flex items-center gap-1.5"
                >
                  <ExternalLink size={12} /> View Paper
                </a>
              )}
              {paper.pdfUrl && (
                <a
                  href={paper.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost text-[11px] px-3 py-1.5 flex items-center gap-1.5"
                >
                  <Download size={12} /> PDF
                </a>
              )}
              {paper.doi && (
                <a
                  href={`https://doi.org/${paper.doi}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost text-[11px] px-3 py-1.5 flex items-center gap-1.5"
                >
                  <FileText size={12} /> DOI
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Expand Toggle */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-1 text-[11px] text-steel/60 hover:text-parchment transition-colors w-full pt-1"
      >
        <motion.div
          animate={{ rotate: expanded ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown size={14} />
        </motion.div>
        {expanded ? 'Less' : 'Abstract & Citation'}
      </button>
    </motion.div>
  );
}
