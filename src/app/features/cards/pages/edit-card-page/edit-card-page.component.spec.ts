import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { CardDto } from '../../models/card.dto';
import { CardApiService } from '../../services/card-api.service';
import { EditCardPageComponent } from './edit-card-page.component';

describe('EditCardPageComponent', () => {
  let fixture: ComponentFixture<EditCardPageComponent>;
  let component: EditCardPageComponent;
  let cardApiService: Pick<CardApiService, 'getCard' | 'updateCard'>;
  let getCardSpy: (cardId: number) => Observable<CardDto>;
  let updateCardSpy: (cardId: number, request: {
    name: string;
    image: string;
    barcode: string;
  }) => Observable<CardDto>;
  let router: Router;

  beforeEach(async () => {
    const getCardMock = vi.fn<(cardId: number) => Observable<CardDto>>();
    const updateCardMock = vi.fn<
      (cardId: number, request: { name: string; image: string; barcode: string }) => Observable<CardDto>
    >();

    getCardSpy = getCardMock;
    updateCardSpy = updateCardMock;
    cardApiService = {
      getCard: getCardMock,
      updateCard: updateCardMock
    };

    await TestBed.configureTestingModule({
      imports: [EditCardPageComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id: '4' })
            }
          }
        },
        { provide: CardApiService, useValue: cardApiService }
      ]
    }).compileComponents();
    router = TestBed.inject(Router);
  });

  function createComponent(): void {
    fixture = TestBed.createComponent(EditCardPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('loads the existing card into the form', () => {
    vi.mocked(getCardSpy).mockReturnValue(
      of({
        id: 4,
        name: 'Lidl Plus',
        image: 'https://example.com/lidl.png',
        barcode: '998877',
        addedAt: '2026-01-02T10:00:00Z',
        userId: 7
      })
    );
    vi.mocked(updateCardSpy).mockReturnValue(of({} as CardDto));

    createComponent();

    expect(getCardSpy).toHaveBeenCalledWith(4);
    expect(component['cardForm'].getRawValue()).toEqual({
      name: 'Lidl Plus',
      image: 'https://example.com/lidl.png',
      barcode: '998877'
    });
  });

  it('submits the updated card and redirects', () => {
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    vi.mocked(getCardSpy).mockReturnValue(
      of({
        id: 4,
        name: 'Lidl Plus',
        image: 'https://example.com/lidl.png',
        barcode: '998877',
        addedAt: '2026-01-02T10:00:00Z',
        userId: 7
      })
    );
    vi.mocked(updateCardSpy).mockReturnValue(
      of({
        id: 4,
        name: 'Lidl Plus Updated',
        image: 'https://example.com/lidl-new.png',
        barcode: '112233',
        addedAt: '2026-01-02T10:00:00Z',
        userId: 7
      })
    );

    createComponent();
    component['cardForm'].setValue({
      name: 'Lidl Plus Updated',
      image: 'https://example.com/lidl-new.png',
      barcode: '112233'
    });

    component['submit']();

    expect(updateCardSpy).toHaveBeenCalledWith(4, {
      name: 'Lidl Plus Updated',
      image: 'https://example.com/lidl-new.png',
      barcode: '112233'
    });
    expect(navigateSpy).toHaveBeenCalledWith(['/my-cards']);
  });

  it('shows a load error when the card request fails', () => {
    vi.mocked(getCardSpy).mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 404,
            error: {
              title: 'Not Found',
              detail: 'Card not found.'
            }
          })
      )
    );
    vi.mocked(updateCardSpy).mockReturnValue(of({} as CardDto));

    createComponent();

    expect(component['loadError']()).toBe('Card not found.');
  });
});
