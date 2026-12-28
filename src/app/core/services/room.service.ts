import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { PageResponse, RoomRequest, RoomResponse, RoomStatus } from '../models/api.models';
import { toParams } from '../utils/http-utils';

@Injectable({ providedIn: 'root' })
export class RoomService {
  private http = inject(HttpClient);
  private api = environment.apiUrl;

  list(buildingId: number, status?: RoomStatus | null, page = 0, size = 100) {
    return this.http.get<PageResponse<RoomResponse>>(`${this.api}/buildings/${buildingId}/rooms`, {
      params: toParams({ status, page, size }),
    });
  }
  get(id: number) { return this.http.get<RoomResponse>(`${this.api}/rooms/${id}`); }
  create(buildingId: number, dto: RoomRequest) {
    return this.http.post<RoomResponse>(`${this.api}/buildings/${buildingId}/rooms`, dto);
  }
  update(id: number, dto: RoomRequest) { return this.http.put<RoomResponse>(`${this.api}/rooms/${id}`, dto); }
  delete(id: number) { return this.http.delete<void>(`${this.api}/rooms/${id}`); }
}
