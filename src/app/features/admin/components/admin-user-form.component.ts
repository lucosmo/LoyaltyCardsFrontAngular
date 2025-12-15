import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { AbstractControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

type AdminUserFormShape = {
  userName: string;
  email: string;
  password: string;
};

@Component({
  selector: 'app-admin-user-form',
  imports: [ReactiveFormsModule],
  templateUrl: './admin-user-form.component.html',
  styleUrl: './admin-user-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminUserFormComponent {
  readonly form = input.required<FormGroup>();
  readonly pending = input(false);
  readonly heading = input('Create User');
  readonly intro = input('Add a user from the admin area.');
  readonly submitLabel = input('Create user');
  readonly pendingLabel = input('Creating user...');
  readonly errorMessage = input<string | null>(null);
  readonly submitForm = output<void>();

  protected control(controlName: keyof AdminUserFormShape): AbstractControl {
    return this.form().controls[controlName];
  }

  protected showError(controlName: keyof AdminUserFormShape): boolean {
    const control = this.control(controlName);
    return control.invalid && (control.touched || control.dirty);
  }

  protected onSubmit(): void {
    this.submitForm.emit();
  }
}
