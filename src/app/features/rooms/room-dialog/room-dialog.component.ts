import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { RoomResponse, RoomType } from '../../../core/models/api.models';
import { NotifyService } from '../../../core/services/notify.service';
import { RoomService } from '../../../core/services/room.service';

export interface RoomDialogData {
  buildingId: number;
  room: RoomResponse | null;
}

@Component({
  selector: 'app-room-dialog',
  standalone: true,
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule],
  templateUrl: './room-dialog.component.html',
  styleUrl: './room-dialog.component.scss',
})
export class RoomDialogComponent {
  private api = inject(RoomService);
  private fb = inject(FormBuilder);
  private notify = inject(NotifyService);
  private ref = inject<MatDialogRef<RoomDialogComponent, boolean>>(MatDialogRef);

  readonly data = inject<RoomDialogData>(MAT_DIALOG_DATA);
  readonly roomTypes: RoomType[] = ['1_BHK', '2_BHK', '3_BHK'];

  saving = signal(false);
  form = this.fb.nonNullable.group({
    roomNumber: [this.data?.room?.roomNumber ?? '', [Validators.required, Validators.maxLength(20)]],
    roomType: [(this.data?.room?.roomType ?? '2_BHK') as RoomType, Validators.required],
  });

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const dto = this.form.getRawValue();
    const room = this.data.room;
    this.saving.set(true);
    const request = room ? this.api.update(room.id, dto) : this.api.create(this.data.buildingId, dto);
    request.subscribe({
      next: () => {
        this.notify.success(room ? 'Room updated' : 'Room added');
        this.ref.close(true);
      },
      error: () => this.saving.set(false),
    });
  }
}
