import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PropertySummaryComponent } from './property-summary.component';

describe('PropertySummaryComponent', () => {
  let component: PropertySummaryComponent;
  let fixture: ComponentFixture<PropertySummaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PropertySummaryComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PropertySummaryComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
