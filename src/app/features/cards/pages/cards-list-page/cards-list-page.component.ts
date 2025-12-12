import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';

import { AuthStateService } from '../../../../core/auth/auth-state.service';
import { getProblemDetailsMessage } from '../../../../shared/utils/problem-details.util';
import { CardDto } from '../../models/card.dto';
import { CardApiService } from '../../services/card-api.service';

@Component({
  selector: 'app-cards-list-page',
  imports: [RouterLink, DatePipe],
  templateUrl: './cards-list-page.component.html',
  styleUrl: './cards-list-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CardsListPageComponent {
  private readonly cardApiService = inject(CardApiService);
  private readonly authStateService = inject(AuthStateService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly cards = signal<CardDto[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly deleteError = signal<string | null>(null);
  protected readonly deletePendingId = signal<number | null>(null);

  constructor() {
    this.loadCards();
  }

  protected retry(): void {
    this.loadCards();
  }

  protected deleteCard(card: CardDto): void {
    if (!window.confirm(`Delete "${card.name}"?`)) {
      return;
    }

    this.deletePendingId.set(card.id);
    this.deleteError.set(null);

    this.cardApiService
      .deleteCard(card.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.cards.update((cards) => cards.filter((currentCard) => currentCard.id !== card.id));
          this.deletePendingId.set(null);
        },
        error: (error: unknown) => {
          this.deleteError.set(
            getProblemDetailsMessage(error) ?? 'Unable to delete this card right now.'
          );
          this.deletePendingId.set(null);
        }
      });
  }

  private loadCards(): void {
    const userId = this.authStateService.userId();

    if (!userId) {
      this.cards.set([]);
      this.error.set('Your authenticated user ID is not available.');
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.deleteError.set(null);

    this.cardApiService
      .getUserCards(userId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (cards) => {
          this.cards.set(cards);
          this.loading.set(false);
        },
        error: (error: unknown) => {
          this.error.set(getProblemDetailsMessage(error) ?? 'Unable to load your cards right now.');
          this.loading.set(false);
        }
      });
  }
}
