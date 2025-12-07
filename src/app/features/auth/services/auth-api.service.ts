import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { API_BASE_URL } from '../../../core/config/api-base-url.token';
import { CreateUserDto } from '../../../shared/models/create-user.dto';
import { LoginDto } from '../../../shared/models/login.dto';
import { UserDto } from '../../../shared/models/user.dto';

@Injectable({
  providedIn: 'root'
})
export class AuthApiService {
  private readonly httpClient = inject(HttpClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);

  login(request: LoginDto): Observable<string> {
    return this.httpClient.post(`${this.apiBaseUrl}/api/auth/login`, request, {
      responseType: 'text'
    });
  }

  register(request: CreateUserDto): Observable<UserDto> {
    return this.httpClient.post<UserDto>(`${this.apiBaseUrl}/api/auth/register`, request);
  }

  logout(): Observable<void> {
    return this.httpClient.post<void>(`${this.apiBaseUrl}/api/auth/logout`, null);
  }
}
