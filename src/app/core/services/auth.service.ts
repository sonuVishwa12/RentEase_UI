import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, tap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, ProfileResponse, RoleName, UserResponse } from '../models/api.models';

export interface SessionUser {
  id: number;
  name: string;
  email: string;
  role: RoleName;
  tenantId: number | null;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private readonly TOKEN_KEY = 'rentease_token';
  private readonly USER_KEY = 'rentease_user';

  /** The logged-in user (null when logged out). Signals update the screen automatically. */
  readonly user = signal<SessionUser | null>(this.readUser());
  readonly role = computed(() => this.user()?.role ?? null);

  login(email: string, password: string) {
    return this.http
      .post<AuthResponse>(`${environment.apiUrl}/auth/login`, { email: email.trim(), password })
      .pipe(
        tap(res => localStorage.setItem(this.TOKEN_KEY, res.accessToken)),
        // role, name and tenantId come from the profile, so we do not depend on the login response shape
        switchMap(() => this.http.get<ProfileResponse>(`${environment.apiUrl}/profile`)),
        tap(p => this.saveUser({ id: p.id, name: p.name, email: p.email, role: p.role, tenantId: p.tenantId })),
        catchError(err => {
          this.clear();
          return throwError(() => err);
        })
      );
  }

  registerOwner(payload: { name: string; email: string; phone: string; password: string }) {
    return this.http.post<UserResponse>(`${environment.apiUrl}/auth/register`, payload);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  isLoggedIn(): boolean {
    return !!this.getToken() && !!this.user();
  }

  /** '/owner', '/manager' or '/tenant' (or '/login' when logged out). */
  homePath(): string {
    const r = this.role();
    return r ? `/${r.toLowerCase()}` : '/login';
  }

  redirectByRole(): void {
    this.router.navigateByUrl(this.homePath());
  }

  updateName(name: string): void {
    const u = this.user();
    if (u) this.saveUser({ ...u, name });
  }

  logout(): void {
    this.clear();
    this.router.navigateByUrl('/login');
  }

  private saveUser(u: SessionUser): void {
    localStorage.setItem(this.USER_KEY, JSON.stringify(u));
    this.user.set(u);
  }

  private clear(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.user.set(null);
  }

  private readUser(): SessionUser | null {
    try {
      const raw = localStorage.getItem(this.USER_KEY);
      return raw ? (JSON.parse(raw) as SessionUser) : null;
    } catch {
      return null;
    }
  }
}
