import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import {
  applyValidationProblemToForm,
  getProblemDetailsMessage,
  isValidationProblemDetails
} from '../../../../shared/utils/problem-details.util';
import { CardFormComponent } from '../../components/card-form.component';
import { CardApiService } from '../../services/card-api.service';

function isHttpUrl(value: string): boolean {
  if (!value.trim()) {
    return true;
  }

  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

@Component({
  selector: 'app-edit-card-page',
  imports: [CardFormComponent],
  templateUrl: './edit-card-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EditCardPageComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly cardApiService = inject(CardApiService);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cardId = Number(this.activatedRoute.snapshot.paramMap.get('id'));

  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);
  protected readonly submitPending = signal(false);
  protected readonly submitError = signal<string | null>(null);
  protected readonly cardForm = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    image: [
      '',
      [
        (control: AbstractControl) => (isHttpUrl(String(control.value ?? '')) ? null : { invalidUrl: true })
      ]
    ],
    barcode: ['', [Validators.required]]
  });

  constructor() {
    this.loadCard();
  }

  protected retry(): void {
    this.loadCard();
  }

  protected submit(): void {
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
      .updateCard(this.cardId, request)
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
            getProblemDetailsMessage(error) ?? 'Unable to update this card right now.'
          );
          this.submitPending.set(false);
        }
      });
  }

  private loadCard(): void {
    if (!Number.isFinite(this.cardId)) {
      this.loadError.set('The requested card ID is invalid.');
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    this.loadError.set(null);

    this.cardApiService
      .getCard(this.cardId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (card) => {
          this.cardForm.setValue({
            name: card.name,
            image: card.image,
            barcode: card.barcode
          });
          this.loading.set(false);
        },
        error: (error: unknown) => {
          this.loadError.set(getProblemDetailsMessage(error) ?? 'Unable to load this card.');
          this.loading.set(false);
        }
      });
  }
}
