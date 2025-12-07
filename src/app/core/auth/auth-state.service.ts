import { computed, inject, Injectable, signal } from '@angular/core';

import { getJwtUserClaims, JwtUserClaims } from './jwt.helper';
import { TokenStorageService } from './token-storage.service';

@Injectable({
  providedIn: 'root'
})
export class AuthStateService {
  private readonly tokenStorageService = inject(TokenStorageService);
  private readonly claimsState = signal<JwtUserClaims>({
    userId: null,
    email: null,
    role: null
  });

  readonly isAuthenticated = computed(() => this.claimsState().userId !== null);
  readonly userId = computed(() => this.claimsState().userId);
  readonly email = computed(() => this.claimsState().email);
  readonly role = computed(() => this.claimsState().role);

  constructor() {
    const token = this.tokenStorageService.getToken();

    if (token) {
      this.claimsState.set(getJwtUserClaims(token));
    }
  }

  setToken(token: string): void {
    this.tokenStorageService.setToken(token);
    this.claimsState.set(getJwtUserClaims(token));
  }

  clear(): void {
    this.tokenStorageService.clearToken();
    this.claimsState.set({
      userId: null,
      email: null,
      role: null
    });
  }
}
