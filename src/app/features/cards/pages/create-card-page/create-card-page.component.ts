import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormBuilder,
  ValidationErrors,
  ValidatorFn,
  Validators
} from '@angular/forms';
import { Router } from '@angular/router';

import {
  applyValidationProblemToForm,
  getProblemDetailsMessage,
  isValidationProblemDetails
} from '../../../../shared/utils/problem-details.util';
import { CardFormComponent } from '../../components/card-form.component';
import { CardApiService } from '../../services/card-api.service';

function optionalUrlValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = String(control.value ?? '').trim();

    if (!value) {
      return null;
    }

    try {
      const url = new URL(value);
      return url.protocol === 'http:' || url.protocol === 'https:' ? null : { invalidUrl: true };
    } catch {
      return { invalidUrl: true };
    }
  };
}

@Component({
  selector: 'app-create-card-page',
  imports: [CardFormComponent],
  templateUrl: './create-card-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CreateCardPageComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly cardApiService = inject(CardApiService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly submitPending = signal(false);
  protected readonly submitError = signal<string | null>(null);
  protected readonly cardForm = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    image: ['', [optionalUrlValidator()]],
    barcode: ['', [Validators.required]]
  });

  submit(): void {
    if (this.cardForm.invalid) {
      this.cardForm.markAllAsTouched();
      return;
    }

    this.submitPending.set(true);
    this.submitError.set(null);

    const request = {
      ...this.cardForm.getRawValue(),
      image: this.cardForm.getRawValue().image.trim()
    };

    this.cardApiService
      .createCard(request)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.submitPending.set(false);
          void this.router.navigate(['/my-cards']);
        },
        error: (error: unknown) => {
          if (error instanceof HttpErrorResponse && isValidationProblemDetails(error.error)) {
            applyValidationProblemToForm(this.cardForm, error.error);
          }

          this.submitError.set(
            getProblemDetailsMessage(error) ?? 'Unable to create this card right now.'
          );
          this.submitPending.set(false);
        }
      });
  }
}
