import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { API_BASE_URL } from '../../../core/config/api-base-url.token';
import { CardApiService } from './card-api.service';

describe('CardApiService', () => {
  let service: CardApiService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: 'http://localhost:5185' }
      ]
    });

    service = TestBed.inject(CardApiService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('gets cards for the authenticated user', () => {
    let responseLength = 0;

    service.getUserCards('7').subscribe((value) => {
      responseLength = value.length;
    });

    const request = httpTestingController.expectOne('http://localhost:5185/api/users/7/cards');
    expect(request.request.method).toBe('GET');
    request.flush([
      {
        id: 1,
        name: 'Tesco Clubcard',
        image: 'https://example.com/card.png',
        barcode: '123456789',
        addedAt: '2026-01-02T10:00:00Z',
        userId: 7
      }
    ]);

    expect(responseLength).toBe(1);
  });

  it('gets a single card by id', () => {
    let responseName = '';

    service.getCard(5).subscribe((value) => {
      responseName = value.name;
    });

    const request = httpTestingController.expectOne('http://localhost:5185/api/cards/5');
    expect(request.request.method).toBe('GET');
    request.flush({
      id: 5,
      name: 'Lidl Plus',
      image: 'https://example.com/lidl.png',
      barcode: '998877',
      addedAt: '2026-01-02T10:00:00Z',
      userId: 7
    });

    expect(responseName).toBe('Lidl Plus');
  });

  it('creates a card without sending userId', () => {
    let responseId = 0;

    service
      .createCard({
        name: 'Lidl Plus',
        image: 'https://example.com/lidl.png',
        barcode: '998877'
      })
      .subscribe((value) => {
        responseId = value.id;
      });

    const request = httpTestingController.expectOne('http://localhost:5185/api/cards');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      name: 'Lidl Plus',
      image: 'https://example.com/lidl.png',
      barcode: '998877'
    });
    expect('userId' in request.request.body).toBe(false);
    request.flush({
      id: 8,
      name: 'Lidl Plus',
      image: 'https://example.com/lidl.png',
      barcode: '998877',
      addedAt: '2026-01-02T10:00:00Z',
      userId: 7
    });

    expect(responseId).toBe(8);
  });

  it('patches a card by id', () => {
    let responseBarcode = '';

    service
      .updateCard(8, {
        name: 'Lidl Plus Updated',
        image: 'https://example.com/lidl-new.png',
        barcode: '112233'
      })
      .subscribe((value) => {
        responseBarcode = value.barcode;
      });

    const request = httpTestingController.expectOne('http://localhost:5185/api/cards/8');
    expect(request.request.method).toBe('PATCH');
    request.flush({
      id: 8,
      name: 'Lidl Plus Updated',
      image: 'https://example.com/lidl-new.png',
      barcode: '112233',
      addedAt: '2026-01-02T10:00:00Z',
      userId: 7
    });

    expect(responseBarcode).toBe('112233');
  });

  it('deletes a card by id', () => {
    let responseName = '';

    service.deleteCard(8).subscribe((value) => {
      responseName = value.name;
    });

    const request = httpTestingController.expectOne('http://localhost:5185/api/cards/8');
    expect(request.request.method).toBe('DELETE');
    request.flush({
      id: 8,
      name: 'Deleted card',
      image: 'https://example.com/deleted.png',
      barcode: '000111',
      addedAt: '2026-01-02T10:00:00Z',
      userId: 7
    });

    expect(responseName).toBe('Deleted card');
  });
});
