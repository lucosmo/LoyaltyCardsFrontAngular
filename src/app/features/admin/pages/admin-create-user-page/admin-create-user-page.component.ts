import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import {
  applyValidationProblemToForm,
  getProblemDetailsMessage,
  isValidationProblemDetails
} from '../../../../shared/utils/problem-details.util';
import { AdminUserFormComponent } from '../../components/admin-user-form.component';
import { AdminUserApiService } from '../../services/admin-user-api.service';

@Component({
  selector: 'app-admin-create-user-page',
  imports: [ReactiveFormsModule, AdminUserFormComponent],
  templateUrl: './admin-create-user-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminCreateUserPageComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly adminUserApiService = inject(AdminUserApiService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly submitPending = signal(false);
  protected readonly submitError = signal<string | null>(null);
  protected readonly createUserForm = this.formBuilder.nonNullable.group({
    userName: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });

  submit(): void {
    if (this.createUserForm.invalid) {
      this.createUserForm.markAllAsTouched();
      return;
    }

    this.submitPending.set(true);
    this.submitError.set(null);

    this.adminUserApiService
      .createUser(this.createUserForm.getRawValue())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.submitPending.set(false);
          void this.router.navigate(['/admin/users']);
        },
        error: (error: unknown) => {
          if (error instanceof HttpErrorResponse && isValidationProblemDetails(error.error)) {
            applyValidationProblemToForm(this.createUserForm, error.error);
          }

          this.submitError.set(
            getProblemDetailsMessage(error) ?? 'Unable to create this user right now.'
          );
          this.submitPending.set(false);
        }
      });
  }
}
