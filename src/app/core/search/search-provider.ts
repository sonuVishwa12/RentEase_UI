import { Observable } from 'rxjs';

export type SearchResultType = 'building' | 'tenant';

export interface SearchResult {
  type: SearchResultType;
  id: number;
  title: string;
  subtitle: string;
  link: (string | number)[];
  queryParams?: Record<string, string | number>;
}

/** Anything that can answer a search. The UI depends on this class only. */
export abstract class SearchProvider {
  abstract search(query: string): Observable<SearchResult[]>;
}
