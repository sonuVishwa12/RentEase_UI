import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { describe, it, expect } from 'vitest';
import { SearchProvider } from '../app/core/search/search-provider';

/** Providers that almost every component of this app needs when it is created in a test. */
export const TEST_PROVIDERS = [
  provideHttpClient(),
  provideHttpClientTesting(),
  provideRouter([]),
  { provide: MAT_DIALOG_DATA, useValue: null },
  { provide: MatDialogRef, useValue: { close: () => {} } },
  { provide: SearchProvider, useValue: { search: () => of([]) } },
];

/** One-line spec: the component can be created. Add real tests next to it as the page grows. */
export function smokeTest(name: string, component: Type<unknown>) {
  describe(name, () => {
    it('should create', async () => {
      await TestBed.configureTestingModule({ imports: [component], providers: TEST_PROVIDERS }).compileComponents();
      const fixture = TestBed.createComponent(component);
      expect(fixture.componentInstance).toBeTruthy();
    });
  });
}
