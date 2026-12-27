import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of } from 'rxjs';
import { TEST_PROVIDERS } from '../../../testing/test-providers';
import { BuildingService } from '../services/building.service';
import { TenantService } from '../services/tenant.service';
import { SimpleSearchProvider } from './simple-search.provider';

describe('SimpleSearchProvider', () => {
  let provider: SimpleSearchProvider;

  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('rentease_token', 'x');
    localStorage.setItem('rentease_user', JSON.stringify({ id: 1, name: 'A', email: 'a@a.com', role: 'OWNER', tenantId: null }));

    TestBed.configureTestingModule({
      providers: [
        ...TEST_PROVIDERS,
        SimpleSearchProvider,
        { provide: BuildingService, useValue: { list: () => of({ content: [{ id: 1, name: 'Green View', location: 'Bengaluru', ownerId: 1 }] }) } },
        {
          provide: TenantService,
          useValue: {
            list: (f: { status?: string }) => of({
              content: f.status === 'ACTIVE'
                ? [{ id: 5, name: 'Rahul Sharma', email: 'rahul@example.com', buildingName: 'Green View', roomNumber: '101', status: 'ACTIVE' }]
                : [],
            }),
          },
        },
      ],
    });
    provider = TestBed.inject(SimpleSearchProvider);
  });

  it('returns nothing for a very short query', async () => {
    expect(await firstValueFrom(provider.search('g'))).toEqual([]);
  });

  it('finds a building by name', async () => {
    const results = await firstValueFrom(provider.search('green'));
    expect(results.some(r => r.type === 'building' && r.title === 'Green View')).toBe(true);
  });

  it('finds a tenant by name and links to the tenant page', async () => {
    const results = await firstValueFrom(provider.search('rahul'));
    const tenant = results.find(r => r.type === 'tenant');
    expect(tenant?.link).toEqual(['/owner', 'tenants', 5]);
  });
});
