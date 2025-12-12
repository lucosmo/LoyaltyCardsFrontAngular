import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { API_BASE_URL } from '../../../core/config/api-base-url.token';
import { CardDto } from '../models/card.dto';
import { CreateCardRequest } from '../models/create-card-request';
import { UpdateCardRequest } from '../models/update-card-request';

@Injectable({
  providedIn: 'root'
})
export class CardApiService {
  private readonly httpClient = inject(HttpClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);

  getUserCards(userId: string): Observable<CardDto[]> {
    return this.httpClient.get<CardDto[]>(`${this.apiBaseUrl}/api/users/${userId}/cards`);
  }

  getCard(cardId: number): Observable<CardDto> {
    return this.httpClient.get<CardDto>(`${this.apiBaseUrl}/api/cards/${cardId}`);
  }

  createCard(request: CreateCardRequest): Observable<CardDto> {
    return this.httpClient.post<CardDto>(`${this.apiBaseUrl}/api/cards`, request);
  }

  updateCard(cardId: number, request: UpdateCardRequest): Observable<CardDto> {
    return this.httpClient.patch<CardDto>(`${this.apiBaseUrl}/api/cards/${cardId}`, request);
  }

  deleteCard(cardId: number): Observable<CardDto> {
    return this.httpClient.delete<CardDto>(`${this.apiBaseUrl}/api/cards/${cardId}`);
  }
}
