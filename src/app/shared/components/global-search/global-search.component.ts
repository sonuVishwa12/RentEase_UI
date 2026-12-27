import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { catchError, debounceTime, distinctUntilChanged, map, of, switchMap, tap } from 'rxjs';
import { SearchProvider, SearchResult } from '../../../core/search/search-provider';

@Component({
  selector: 'app-global-search',
  standalone: true,
  imports: [ReactiveFormsModule, MatAutocompleteModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './global-search.component.html',
  styleUrl: './global-search.component.scss',
})
export class GlobalSearchComponent {
  private provider = inject(SearchProvider);
  private router = inject(Router);

  readonly control = new FormControl<string | SearchResult>('', { nonNullable: true });

  loading = signal(false);
  searched = signal(false);
  results = signal<SearchResult[]>([]);
  buildings = computed(() => this.results().filter(r => r.type === 'building'));
  tenants = computed(() => this.results().filter(r => r.type === 'tenant'));
  empty = computed(() => this.searched() && !this.loading() && this.results().length === 0);

  constructor() {
    this.control.valueChanges.pipe(
      map(value => (typeof value === 'string' ? value : '')),
      debounceTime(300),
      distinctUntilChanged(),
      tap(query => {
        this.loading.set(query.trim().length >= 2);
        this.searched.set(query.trim().length >= 2);
      }),
      switchMap(query => this.provider.search(query).pipe(catchError(() => of([] as SearchResult[])))),
      takeUntilDestroyed(),
    ).subscribe(results => {
      this.results.set(results);
      this.loading.set(false);
    });
  }

  /** the box stays empty after a result is chosen */
  readonly blank = () => '';

  open(result: SearchResult) {
    this.router.navigate(result.link, { queryParams: result.queryParams });
    this.control.setValue('', { emitEvent: false });
    this.results.set([]);
    this.searched.set(false);
  }
}
