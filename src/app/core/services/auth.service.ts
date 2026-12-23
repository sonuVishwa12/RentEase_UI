import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap, switchMap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { AuthResponse, ProfileResponse, RoleName } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private readonly TOKEN_KEY = 'rentease_token';
  private readonly ROLE_KEY = 'rentease_role';
  private readonly TENANT_ID_KEY = 'rentease_tenant_id';

  login(email: string, password: string) {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, { email, password }).pipe(
      tap(res => {
        console.log('Login response:', res);
        localStorage.setItem(this.TOKEN_KEY, res.accessToken);
        localStorage.setItem(this.ROLE_KEY, res.user.role);
      }),
      switchMap(() => this.http.get<ProfileResponse>(`${environment.apiUrl}/profile`)),
      tap(profile => {
        localStorage.setItem(this.ROLE_KEY, profile.role);
        if (profile.tenantId) {
          localStorage.setItem(this.TENANT_ID_KEY, String(profile.tenantId));
        }
      })
    );
  }

  registerOwner(payload: { name: string; email: string; phone?: string; password: string }) {
    return this.http.post(`${environment.apiUrl}/auth/register`, payload);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  getRole(): RoleName | null {
    return localStorage.getItem(this.ROLE_KEY) as RoleName | null;
  }

  getTenantId(): number | null {
    const val = localStorage.getItem(this.TENANT_ID_KEY);
    return val ? Number(val) : null;
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  redirectByRole(): void {
    const role = this.getRole();
    if (role === 'OWNER') this.router.navigate(['/owner']);
    else if (role === 'MANAGER') this.router.navigate(['/manager']);
    else if (role === 'TENANT') this.router.navigate(['/tenant']);
    else this.router.navigate(['/login']);
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.ROLE_KEY);
    localStorage.removeItem(this.TENANT_ID_KEY);
    this.router.navigate(['/login']);
  }
}
