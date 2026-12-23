import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { PageResponse, RoomResponse } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class RoomService {
  private http = inject(HttpClient);

  list(buildingId: number, status?: 'AVAILABLE' | 'OCCUPIED') {
    const query = status ? `?status=${status}` : '';
    return this.http.get<PageResponse<RoomResponse>>(`${environment.apiUrl}/buildings/${buildingId}/rooms${query}`);
  }

  get(id: number) {
    return this.http.get<RoomResponse>(`${environment.apiUrl}/rooms/${id}`);
  }

  create(buildingId: number, payload: { roomNumber: string; roomType: string }) {
    return this.http.post<RoomResponse>(`${environment.apiUrl}/buildings/${buildingId}/rooms`, payload);
  }

  update(id: number, payload: { roomNumber: string; roomType: string }) {
    return this.http.put<RoomResponse>(`${environment.apiUrl}/rooms/${id}`, payload);
  }

  delete(id: number) {
    return this.http.delete<void>(`${environment.apiUrl}/rooms/${id}`);
  }
}
