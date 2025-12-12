import {
  ChangeDetectionStrategy,
  Component,
  input,
  output
} from '@angular/core';
import { AbstractControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

type CardFormShape = {
  name: string;
  image: string;
  barcode: string;
};

@Component({
  selector: 'app-card-form',
  imports: [ReactiveFormsModule],
  templateUrl: './card-form.component.html',
  styleUrl: './card-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CardFormComponent {
  readonly form = input.required<FormGroup>();
  readonly pending = input(false);
  readonly submitLabel = input('Save card');
  readonly pendingLabel = input('Saving...');
  readonly errorMessage = input<string | null>(null);
  readonly heading = input('Card');
  readonly intro = input('Enter your loyalty card details.');
  readonly submitForm = output<void>();

  protected onSubmit(): void {
    this.submitForm.emit();
  }

  protected showError(controlName: keyof CardFormShape): boolean {
    const control = this.control(controlName);
    return control.invalid && (control.touched || control.dirty);
  }

  protected control(controlName: keyof CardFormShape): AbstractControl {
    return this.form().controls[controlName];
  }
}
