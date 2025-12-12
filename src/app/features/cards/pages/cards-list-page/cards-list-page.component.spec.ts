import { HttpErrorResponse } from '@angular/common/http';
import { computed } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { AuthStateService } from '../../../../core/auth/auth-state.service';
import { CardDto } from '../../models/card.dto';
import { CardApiService } from '../../services/card-api.service';
import { CardsListPageComponent } from './cards-list-page.component';

describe('CardsListPageComponent', () => {
  let fixture: ComponentFixture<CardsListPageComponent>;
  let component: CardsListPageComponent;
  let cardApiService: Pick<CardApiService, 'getUserCards' | 'deleteCard'>;
  let getUserCardsSpy: (userId: string) => Observable<CardDto[]>;
  let deleteCardSpy: (cardId: number) => Observable<CardDto>;
  let authStateService: Pick<AuthStateService, 'userId'>;

  beforeEach(async () => {
    const getUserCardsMock = vi.fn<(userId: string) => Observable<CardDto[]>>();
    const deleteCardMock = vi.fn<(cardId: number) => Observable<CardDto>>();

    getUserCardsSpy = getUserCardsMock;
    deleteCardSpy = deleteCardMock;
    cardApiService = {
      getUserCards: getUserCardsMock,
      deleteCard: deleteCardMock
    };
    authStateService = {
      userId: computed(() => '7')
    };
  });

  async function createComponent(): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [CardsListPageComponent],
      providers: [
        provideRouter([]),
        { provide: CardApiService, useValue: cardApiService },
        { provide: AuthStateService, useValue: authStateService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CardsListPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('shows the loaded cards list', async () => {
    vi.mocked(getUserCardsSpy).mockReturnValue(
      of([
        {
          id: 3,
          name: 'Tesco Clubcard',
          image: 'https://example.com/tesco.png',
          barcode: '123456789',
          addedAt: '2026-01-02T10:00:00Z',
          userId: 7
        }
      ])
    );
    vi.mocked(deleteCardSpy).mockReturnValue(of({} as CardDto));

    await createComponent();

    expect(fixture.nativeElement.textContent).toContain('Tesco Clubcard');
    expect(component['cards']().length).toBe(1);
  });

  it('shows the empty state when there are no cards', async () => {
    vi.mocked(getUserCardsSpy).mockReturnValue(of([]));
    vi.mocked(deleteCardSpy).mockReturnValue(of({} as CardDto));

    await createComponent();

    expect(fixture.nativeElement.textContent).toContain('do not have any saved cards yet');
  });

  it('shows the error state when loading fails', async () => {
    vi.mocked(getUserCardsSpy).mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 500,
            error: {
              title: 'Server Error',
              detail: 'Cards are unavailable.'
            }
          })
      )
    );
    vi.mocked(deleteCardSpy).mockReturnValue(of({} as CardDto));

    await createComponent();

    expect(fixture.nativeElement.textContent).toContain('Cards are unavailable.');
  });

  it('deletes a card after confirmation', async () => {
    vi.mocked(getUserCardsSpy).mockReturnValue(
      of([
        {
          id: 3,
          name: 'Tesco Clubcard',
          image: 'https://example.com/tesco.png',
          barcode: '123456789',
          addedAt: '2026-01-02T10:00:00Z',
          userId: 7
        }
      ])
    );
    vi.mocked(deleteCardSpy).mockReturnValue(
      of({
        id: 3,
        name: 'Tesco Clubcard',
        image: 'https://example.com/tesco.png',
        barcode: '123456789',
        addedAt: '2026-01-02T10:00:00Z',
        userId: 7
      })
    );
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    await createComponent();

    component['deleteCard'](component['cards']()[0]);

    expect(deleteCardSpy).toHaveBeenCalledWith(3);
    expect(component['cards']()).toEqual([]);
  });

  it('does not delete a card when confirmation is declined', async () => {
    vi.mocked(getUserCardsSpy).mockReturnValue(
      of([
        {
          id: 3,
          name: 'Tesco Clubcard',
          image: 'https://example.com/tesco.png',
          barcode: '123456789',
          addedAt: '2026-01-02T10:00:00Z',
          userId: 7
        }
      ])
    );
    vi.mocked(deleteCardSpy).mockReturnValue(of({} as CardDto));
    vi.spyOn(window, 'confirm').mockReturnValue(false);

    await createComponent();

    component['deleteCard'](component['cards']()[0]);

    expect(deleteCardSpy).not.toHaveBeenCalled();
  });
});
