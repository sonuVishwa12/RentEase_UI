import { inject, Injectable } from '@angular/core';
import { forkJoin, map, Observable, of, tap } from 'rxjs';
import { BuildingResponse, TenantListItem } from '../models/api.models';
import { AuthService } from '../services/auth.service';
import { BuildingService } from '../services/building.service';
import { TenantService } from '../services/tenant.service';
import { SearchProvider, SearchResult } from './search-provider';

interface SearchData {
  userId: number | undefined;
  at: number;
  buildings: BuildingResponse[];
  tenants: TenantListItem[];
}

@Injectable()
export class SimpleSearchProvider extends SearchProvider {
  private buildingApi = inject(BuildingService);
  private tenantApi = inject(TenantService);
  private auth = inject(AuthService);

  private cache: SearchData | null = null;
  private readonly TTL_MS = 60_000;

  search(query: string): Observable<SearchResult[]> {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return of([]);
    return this.data().pipe(map(d => this.match(q, d)));
  }

  /** The Owner's and the Manager's lists are already limited by the API to what they may see. */
  private data(): Observable<SearchData> {
    const userId = this.auth.user()?.id;
    if (this.cache && this.cache.userId === userId && Date.now() - this.cache.at < this.TTL_MS) {
      return of(this.cache);
    }
    return forkJoin({
      buildings: this.buildingApi.list(0, 100),
      current: this.tenantApi.list({ status: 'ACTIVE', size: 100 }),
      former: this.tenantApi.list({ status: 'INACTIVE', size: 100 }),
    }).pipe(
      map(r => ({
        userId,
        at: Date.now(),
        buildings: r.buildings.content,
        tenants: [...r.current.content, ...r.former.content],
      })),
      tap(d => (this.cache = d)),
    );
  }

  private match(q: string, d: SearchData): SearchResult[] {
    const home = this.auth.homePath();
    const startsFirst = <T>(text: (x: T) => string) => (a: T, b: T) =>
      Number(text(b).toLowerCase().startsWith(q)) - Number(text(a).toLowerCase().startsWith(q));

    const buildings: SearchResult[] = d.buildings
      .filter(b => `${b.name} ${b.location}`.toLowerCase().includes(q))
      .sort(startsFirst(b => b.name))
      .slice(0, 5)
      .map(b => ({
        type: 'building',
        id: b.id,
        title: b.name,
        subtitle: b.location,
        link: [home, 'rooms'],
        queryParams: { buildingId: b.id },
      }));

    const tenants: SearchResult[] = d.tenants
      .filter(t => `${t.name} ${t.email} ${t.roomNumber} ${t.buildingName}`.toLowerCase().includes(q))
      .sort(startsFirst(t => t.name))
      .slice(0, 5)
      .map(t => ({
        type: 'tenant',
        id: t.id,
        title: t.name,
        subtitle: `${t.buildingName} · Room ${t.roomNumber}${t.status === 'INACTIVE' ? ' · moved out' : ''}`,
        link: [home, 'tenants', t.id],
      }));

    return [...buildings, ...tenants];
  }
}
