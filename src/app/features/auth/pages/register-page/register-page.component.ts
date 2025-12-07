import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import {
  applyValidationProblemToForm,
  getProblemDetailsMessage,
  isValidationProblemDetails
} from '../../../../shared/utils/problem-details.util';
import { AuthApiService } from '../../services/auth-api.service';

@Component({
  selector: 'app-register-page',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register-page.component.html',
  styleUrl: './register-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RegisterPageComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly authApiService = inject(AuthApiService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly submitPending = signal(false);
  protected readonly submitError = signal<string | null>(null);
  protected readonly registerForm = this.formBuilder.nonNullable.group({
    userName: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]]
  });

  submit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.submitPending.set(true);
    this.submitError.set(null);

    this.authApiService
      .register(this.registerForm.getRawValue())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.submitPending.set(false);
          void this.router.navigate(['/login']);
        },
        error: (error: unknown) => {
          if (error instanceof HttpErrorResponse && isValidationProblemDetails(error.error)) {
            applyValidationProblemToForm(this.registerForm, error.error);
          }

          this.submitError.set(
            getProblemDetailsMessage(error) ?? 'Registration failed. Please try again.'
          );
          this.submitPending.set(false);
        }
      });
  }

  protected showError(controlName: 'userName' | 'email' | 'password'): boolean {
    const control = this.registerForm.controls[controlName];
    return control.invalid && (control.touched || control.dirty);
  }
}
