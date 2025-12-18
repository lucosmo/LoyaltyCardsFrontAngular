import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthStateService } from '../../../../core/auth/auth-state.service';
import {
  applyValidationProblemToForm,
  getProblemDetailsMessage,
  isValidationProblemDetails
} from '../../../../shared/utils/problem-details.util';
import { AccountEditFormComponent } from '../../components/account-edit-form.component';
import { UserApiService } from '../../services/user-api.service';

@Component({
  selector: 'app-edit-account-page',
  imports: [ReactiveFormsModule, AccountEditFormComponent],
  templateUrl: './edit-account-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EditAccountPageComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly userApiService = inject(UserApiService);
  private readonly authStateService = inject(AuthStateService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly submitPending = signal(false);
  protected readonly submitError = signal<string | null>(null);
  protected readonly submitSuccess = signal<string | null>(null);
  protected readonly editAccountForm = this.formBuilder.nonNullable.group({
    email: [this.authStateService.email() ?? '', [Validators.required, Validators.email]],
    currentPassword: ['', [Validators.required]],
    newPassword: ['', [Validators.required]]
  });

  submit(): void {
    if (this.editAccountForm.invalid) {
      this.editAccountForm.markAllAsTouched();
      return;
    }

    const userId = this.authStateService.userId();

    if (!userId) {
      this.submitError.set('Your authenticated user ID is not available.');
      return;
    }

    this.submitPending.set(true);
    this.submitError.set(null);
    this.submitSuccess.set(null);

    this.userApiService
      .updateMyAccount(userId, this.editAccountForm.getRawValue())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.submitPending.set(false);
          this.submitSuccess.set('Your account details were updated successfully.');
          void this.router.navigate(['/my-account'], {
            state: {
              accountUpdated: true
            }
          });
        },
        error: (error: unknown) => {
          if (error instanceof HttpErrorResponse && isValidationProblemDetails(error.error)) {
            applyValidationProblemToForm(this.editAccountForm, error.error);
          }

          this.submitError.set(
            getProblemDetailsMessage(error) ?? 'Unable to update your account right now.'
          );
          this.submitPending.set(false);
        }
      });
  }
}
