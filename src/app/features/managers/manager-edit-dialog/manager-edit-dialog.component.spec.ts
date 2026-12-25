import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ManagerEditDialogComponent } from './manager-edit-dialog.component';

describe('ManagerEditDialogComponent', () => {
  let component: ManagerEditDialogComponent;
  let fixture: ComponentFixture<ManagerEditDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManagerEditDialogComponent],
      providers: [
        { provide: MatDialogRef, useValue: { close: () => {} } },
        { provide: MAT_DIALOG_DATA, useValue: { id: 1, name: 'Test', phone: '9876543210' } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ManagerEditDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
