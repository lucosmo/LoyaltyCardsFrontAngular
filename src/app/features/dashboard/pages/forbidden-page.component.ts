import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-forbidden-page',
  imports: [RouterLink],
  template: `
    <section class="panel">
      <h1>Access denied</h1>
      <p>You are signed in, but you do not have permission to access that page.</p>
      <a routerLink="/dashboard">Return to dashboard</a>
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

      a {
        color: #12324a;
        font-weight: 600;
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ForbiddenPageComponent {}
