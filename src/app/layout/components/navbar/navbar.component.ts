import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { AuthStateService } from '../../../core/auth/auth-state.service';
import { AuthApiService } from '../../../features/auth/services/auth-api.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NavbarComponent {
  readonly authStateService = inject(AuthStateService);
  private readonly authApiService = inject(AuthApiService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly logoutPending = signal(false);

  logout(): void {
    this.logoutPending.set(true);

    this.authApiService
      .logout()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.finishLogout(),
        error: () => this.finishLogout()
      });
  }

  private finishLogout(): void {
    this.authStateService.clear();
    this.logoutPending.set(false);
    void this.router.navigate(['/login']);
  }
}
