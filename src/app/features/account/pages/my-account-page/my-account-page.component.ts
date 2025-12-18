import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';

import { UserDto } from '../../../../shared/models/user.dto';
import { getProblemDetailsMessage } from '../../../../shared/utils/problem-details.util';
import { UserApiService } from '../../services/user-api.service';

@Component({
  selector: 'app-my-account-page',
  imports: [RouterLink],
  templateUrl: './my-account-page.component.html',
  styleUrl: './my-account-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MyAccountPageComponent {
  private readonly userApiService = inject(UserApiService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);

  protected readonly account = signal<UserDto | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly successMessage = signal<string | null>(null);

  constructor() {
    if (this.router.getCurrentNavigation()?.extras.state?.['accountUpdated']) {
      this.successMessage.set('Your account details were updated successfully.');
    }

    this.loadAccount();
  }

  protected retry(): void {
    this.loadAccount();
  }

  private loadAccount(): void {
    this.loading.set(true);
    this.error.set(null);
    this.account.set(null);

    this.userApiService
      .getMyAccount()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (account) => {
          this.account.set(account);
          this.loading.set(false);
        },
        error: (error: unknown) => {
          this.error.set(
            getProblemDetailsMessage(error) ?? 'Unable to load your account right now.'
          );
          this.loading.set(false);
        }
      });
  }
}
