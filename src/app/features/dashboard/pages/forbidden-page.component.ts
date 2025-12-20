import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-forbidden-page',
  imports: [RouterLink],
  template: `
    <section class="panel">
      <h1>Access denied</h1>
      <p>You are signed in, but you do not have permission to access that page.</p>
      <a class="return-link" routerLink="/dashboard">Return to dashboard</a>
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

      .return-link {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-height: 2.75rem;
        color: #12324a;
        font-weight: 600;
        text-decoration: none;
      }

      @media (max-width: 767px) {
        .panel {
          padding: 1rem;
          border-radius: 0.875rem;
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ForbiddenPageComponent {}
