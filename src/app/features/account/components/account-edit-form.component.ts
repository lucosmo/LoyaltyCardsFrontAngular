import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { AbstractControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

type AccountEditFormShape = {
  email: string;
  currentPassword: string;
  newPassword: string;
};

@Component({
  selector: 'app-account-edit-form',
  imports: [ReactiveFormsModule],
  templateUrl: './account-edit-form.component.html',
  styleUrl: './account-edit-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AccountEditFormComponent {
  readonly form = input.required<FormGroup>();
  readonly pending = input(false);
  readonly errorMessage = input<string | null>(null);
  readonly successMessage = input<string | null>(null);
  readonly submitForm = output<void>();

  protected control(controlName: keyof AccountEditFormShape): AbstractControl {
    return this.form().controls[controlName];
  }

  protected showError(controlName: keyof AccountEditFormShape): boolean {
    const control = this.control(controlName);
    return control.invalid && (control.touched || control.dirty);
  }

  protected onSubmit(): void {
    this.submitForm.emit();
  }
}
