import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentTrendComponent } from './payment-trend.component';

describe('PaymentTrendComponent', () => {
  let component: PaymentTrendComponent;
  let fixture: ComponentFixture<PaymentTrendComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentTrendComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PaymentTrendComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
