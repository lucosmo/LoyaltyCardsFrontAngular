import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-admin-placeholder-page',
  template: `
    <section class="panel">
      <h1>Admin</h1>
      <p>This is a Stage 1 placeholder route for future admin features.</p>
    </section>
  `,
  styles: [
    `
      .panel {
        border: 1px solid #d8dee6;
        border-radius: 1rem;
        background: #ffffff;
        padding: 1.5rem;
        box-shadow: 0 12px 30px rgba(18, 50, 74, 0.08);
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminPlaceholderPageComponent {}
