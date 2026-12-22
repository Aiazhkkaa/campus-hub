import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom, Observable, tap, timeout } from 'rxjs';
import { API_URL } from './api';
import { AuthResponse, User } from './models';

const TOKEN_KEY = 'campushub_token';

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  faculty?: string;
  year?: number;
}

/** Keeps track of who is logged in. Components read `auth.user()`. */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private sessionRestore?: Promise<void>;

  readonly user = signal<User | null>(null);
  readonly isLoggedIn = computed(() => this.user() !== null);

  get token(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${API_URL}/auth/login`, { email, password })
      .pipe(tap((res) => this.startSession(res)));
  }

  register(data: RegisterData): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${API_URL}/auth/register`, data)
      .pipe(tap((res) => this.startSession(res)));
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    this.user.set(null);
    this.router.navigateByUrl('/');
  }

  /** Guarded routes restore a saved session. Public demo routes can render immediately. */
  async restoreSession(): Promise<void> {
    const token = this.token;
    if (!token || this.isLoggedIn()) return;
    this.sessionRestore ??= this.loadSession(token);
    await this.sessionRestore;
  }

  private async loadSession(token: string): Promise<void> {
    try {
      const user = await firstValueFrom(
        this.http.get<User>(`${API_URL}/auth/me`).pipe(timeout(4500)),
      );
      if (this.token === token) this.user.set(user);
    } catch (error) {
      if (
        this.token === token &&
        error instanceof HttpErrorResponse &&
        (error.status === 401 || error.status === 404)
      ) {
        localStorage.removeItem(TOKEN_KEY);
      }
    }
  }

  private startSession(res: AuthResponse): void {
    localStorage.setItem(TOKEN_KEY, res.token);
    this.user.set(res.user);
  }
}
