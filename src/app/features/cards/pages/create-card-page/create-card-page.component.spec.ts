import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { CardDto } from '../../models/card.dto';
import { CardApiService } from '../../services/card-api.service';
import { CreateCardPageComponent } from './create-card-page.component';

describe('CreateCardPageComponent', () => {
  let fixture: ComponentFixture<CreateCardPageComponent>;
  let component: CreateCardPageComponent;
  let cardApiService: Pick<CardApiService, 'createCard'>;
  let createCardSpy: (request: {
    name: string;
    image: string;
    barcode: string;
  }) => Observable<CardDto>;
  let router: Router;

  beforeEach(async () => {
    const createCardMock = vi.fn<
      (request: { name: string; image: string; barcode: string }) => Observable<CardDto>
    >();
    createCardSpy = createCardMock;
    cardApiService = {
      createCard: createCardMock
    };

    await TestBed.configureTestingModule({
      imports: [CreateCardPageComponent],
      providers: [
        provideRouter([]),
        { provide: CardApiService, useValue: cardApiService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CreateCardPageComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('does not submit when the form is invalid', () => {
    component.submit();

    expect(createCardSpy).not.toHaveBeenCalled();
    expect(component['cardForm'].controls.name.touched).toBe(true);
    expect(component['cardForm'].controls.barcode.touched).toBe(true);
  });

  it('validates the image as a URL when provided', () => {
    component['cardForm'].setValue({
      name: 'Tesco Clubcard',
      image: 'not-a-url',
      barcode: '123456789'
    });

    component.submit();

    expect(component['cardForm'].controls.image.hasError('invalidUrl')).toBe(true);
    expect(createCardSpy).not.toHaveBeenCalled();
  });

  it('submits valid data and redirects to the cards list', () => {
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    vi.mocked(createCardSpy).mockReturnValue(
      of({
        id: 5,
        name: 'Tesco Clubcard',
        image: 'https://example.com/tesco.png',
        barcode: '123456789',
        addedAt: '2026-01-02T10:00:00Z',
        userId: 7
      })
    );

    component['cardForm'].setValue({
      name: 'Tesco Clubcard',
      image: 'https://example.com/tesco.png',
      barcode: '123456789'
    });

    component.submit();

    expect(createCardSpy).toHaveBeenCalledWith({
      name: 'Tesco Clubcard',
      image: 'https://example.com/tesco.png',
      barcode: '123456789'
    });
    expect(navigateSpy).toHaveBeenCalledWith(['/my-cards']);
  });

  it('shows a useful error when card creation fails', () => {
    vi.mocked(createCardSpy).mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 409,
            error: {
              title: 'Conflict',
              detail: 'A card with this barcode already exists.'
            }
          })
      )
    );

    component['cardForm'].setValue({
      name: 'Tesco Clubcard',
      image: '',
      barcode: '123456789'
    });

    component.submit();

    expect(component['submitError']()).toBe('A card with this barcode already exists.');
  });
});
