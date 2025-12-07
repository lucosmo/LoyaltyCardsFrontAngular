import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { AuthStateService } from '../../../../core/auth/auth-state.service';

@Component({
  selector: 'app-dashboard-page',
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardPageComponent {
  protected readonly authStateService = inject(AuthStateService);
}
