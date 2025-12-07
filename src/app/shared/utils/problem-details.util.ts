import { HttpErrorResponse } from '@angular/common/http';
import { AbstractControl, FormGroup } from '@angular/forms';

import { ProblemDetails } from '../models/problem-details.model';
import { ValidationProblemDetails } from '../models/validation-problem-details.model';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function isProblemDetails(value: unknown): value is ProblemDetails {
  return (
    isRecord(value) &&
    ('title' in value || 'detail' in value || 'status' in value || 'type' in value)
  );
}

export function isValidationProblemDetails(
  value: unknown
): value is ValidationProblemDetails {
  return (
    isProblemDetails(value) &&
    isRecord(value) &&
    'errors' in value &&
    isRecord(value['errors'])
  );
}

export function getProblemDetailsMessage(error: unknown): string | null {
  const payload = error instanceof HttpErrorResponse ? error.error : error;

  if (isProblemDetails(payload)) {
    return payload.detail ?? payload.title ?? null;
  }

  if (error instanceof HttpErrorResponse) {
    return error.message;
  }

  return null;
}

function findControl(form: FormGroup, key: string): AbstractControl | null {
  return form.get(key) ?? form.get(key.charAt(0).toLowerCase() + key.slice(1));
}

export function applyValidationProblemToForm(
  form: FormGroup,
  details: ValidationProblemDetails
): void {
  for (const [field, messages] of Object.entries(details.errors)) {
    const control = findControl(form, field);

    if (!control) {
      continue;
    }

    control.setErrors({
      ...(control.errors ?? {}),
      server: messages.join(' ')
    });
  }
}
