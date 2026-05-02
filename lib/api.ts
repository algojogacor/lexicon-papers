// ── Lexicon: OpenAlex API Wrapper ──
import { OpenAlexWork, SearchResponse, Paper } from './types';

const BASE_URL = 'https://api.openalex.org';

function decodeAbstract(inverted: Record<string, number[]> | null): string | null {
  if (!inverted) return null;
  const indexed: [string, number][] = [];
  for (const [word, positions] of Object.entries(inverted)) {
    for (const pos of positions) {
      indexed.push([word, pos]);
    }
  }
  indexed.sort((a, b) => a[1] - b[1]);
  return indexed.map(([word]) => word).join(' ');
}

function transformWork(work: OpenAlexWork): Paper {
  return {
    id: work.id,
    doi: work.doi,
    title: work.display_name || work.title || 'Untitled',
    year: work.publication_year,
    date: work.publication_date,
    citations: work.cited_by_count,
    isOpenAccess: work.open_access?.is_oa || work.is_oa || false,
    oaStatus: work.open_access?.oa_status || work.oa_status || 'closed',
    type: work.type_crossref || work.type || 'article',
    abstract: decodeAbstract(work.abstract_inverted_index),
    authors: (work.authorships || []).map((a) => a.author.display_name),
    journal: work.primary_location?.source?.display_name || null,
    url: work.open_access?.oa_url || work.primary_location?.landing_page_url || null,
    pdfUrl: work.primary_location?.pdf_url || null,
    concepts: (work.concepts || [])
      .filter((c) => c.level === 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map((c) => c.display_name),
  };
}

export async function searchPapers(
  query: string,
  page: number = 1,
  perPage: number = 20,
  sort: string = 'cited_by_count:desc'
): Promise<{ papers: Paper[]; total: number; page: number }> {
  const params = new URLSearchParams({
    search: query,
    page: String(page),
    per_page: String(perPage),
    sort,
  });

  const url = `${BASE_URL}/works?${params}`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'mailto:aryarkz@proton.me' },
  });

  if (!res.ok) {
    throw new Error(`OpenAlex API error: ${res.status}`);
  }

  const data: SearchResponse = await res.json();
  const papers = data.results.map(transformWork);

  return {
    papers,
    total: data.meta.count,
    page: data.meta.page,
  };
}

export function generateCitation(paper: Paper, style: 'apa' | 'bibtex' | 'mla' = 'apa'): string {
  const authors = paper.authors;
  const year = paper.year;
  const title = paper.title;
  const journal = paper.journal || 'Unknown Journal';
  const doi = paper.doi;

  switch (style) {
    case 'apa': {
      let authorStr: string;
      if (authors.length === 0) {
        authorStr = '[Unknown]';
      } else if (authors.length === 1) {
        authorStr = authors[0].split(' ').pop() + ', ' + authors[0].split(' ').slice(0, -1).map(n => n[0] + '.').join('');
      } else if (authors.length === 2) {
        authorStr = `${authors[0].split(' ').pop()}, ${authors[0].split(' ').slice(0, -1).map(n => n[0] + '.').join('')} & ${authors[1].split(' ').pop()}, ${authors[1].split(' ').slice(0, -1).map(n => n[0] + '.').join('')}`;
      } else {
        authorStr = authors.map(a => {
          const parts = a.split(' ');
          return parts.pop() + ', ' + parts.map(n => n[0] + '.').join('');
        }).join(', ');
      }
      return `${authorStr} (${year}). ${title}. *${journal}*. ${doi ? `https://doi.org/${doi}` : ''}`;
    }

    case 'bibtex': {
      const key = (authors[0]?.split(' ').pop() || 'unknown') + year;
      const authorStr = authors.join(' and ');
      return `@article{${key},\n  author = {${authorStr}},\n  title = {${title}},\n  journal = {${journal}},\n  year = {${year}},\n  ${doi ? `doi = {${doi}}` : ''}\n}`;
    }

    case 'mla': {
      let authorStr: string;
      if (authors.length === 0) {
        authorStr = 'Unknown';
      } else if (authors.length === 1) {
        authorStr = authors[0];
      } else if (authors.length === 2) {
        authorStr = `${authors[0]}, and ${authors[1]}`;
      } else {
        authorStr = `${authors[0]}, et al.`;
      }
      return `${authorStr}. "${title}." *${journal}*, ${year}${doi ? `, doi:${doi}.` : '.'}`;
    }

    default:
      return '';
  }
}
