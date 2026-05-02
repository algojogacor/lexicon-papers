// ── Lexicon: OpenAlex Paper Types ──

export interface OpenAlexWork {
  id: string;
  doi: string | null;
  title: string;
  display_name: string;
  publication_date: string;
  publication_year: number;
  cited_by_count: number;
  is_oa: boolean;
  oa_status: 'gold' | 'green' | 'hybrid' | 'bronze' | 'closed';
  type: string;
  type_crossref: string;
  abstract_inverted_index: Record<string, number[]> | null;
  authorships: {
    author_position: string;
    author: {
      id: string;
      display_name: string;
      orcid: string | null;
    };
    institutions: {
      id: string;
      display_name: string;
      country_code: string;
    }[];
  }[];
  primary_location: {
    source: {
      id: string;
      display_name: string;
      issn_l: string | null;
      type: string;
    } | null;
    landing_page_url: string | null;
    pdf_url: string | null;
  } | null;
  concepts: {
    id: string;
    display_name: string;
    score: number;
    level: number;
  }[];
  referenced_works: string[];
  related_works: string[];
  open_access: {
    is_oa: boolean;
    oa_status: string;
    oa_url: string | null;
  };
}

export interface SearchResponse {
  meta: {
    count: number;
    page: number;
    per_page: number;
  };
  results: OpenAlexWork[];
}

export interface Paper {
  id: string;
  doi: string | null;
  title: string;
  year: number;
  date: string;
  citations: number;
  isOpenAccess: boolean;
  oaStatus: string;
  type: string;
  abstract: string | null;
  authors: string[];
  journal: string | null;
  url: string | null;
  pdfUrl: string | null;
  concepts: string[];
}

export interface ReadingListItem extends Paper {
  addedAt: number;
  notes: string;
}

export type CitationStyle = 'apa' | 'bibtex' | 'mla';
