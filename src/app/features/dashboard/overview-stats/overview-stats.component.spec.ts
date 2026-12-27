import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OverviewStatsComponent } from './overview-stats.component';

describe('OverviewStatsComponent', () => {
  let component: OverviewStatsComponent;
  let fixture: ComponentFixture<OverviewStatsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OverviewStatsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(OverviewStatsComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
