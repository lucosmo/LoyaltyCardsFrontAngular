import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { API_BASE_URL } from '../../../core/config/api-base-url.token';
import { CreateUserDto } from '../../../shared/models/create-user.dto';
import { UserDto } from '../../../shared/models/user.dto';

@Injectable({
  providedIn: 'root'
})
export class AdminUserApiService {
  private readonly httpClient = inject(HttpClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);

  getUsers(): Observable<UserDto[]> {
    return this.httpClient.get<UserDto[]>(`${this.apiBaseUrl}/api/users`);
  }

  createUser(request: CreateUserDto): Observable<UserDto> {
    return this.httpClient.post<UserDto>(`${this.apiBaseUrl}/api/users`, request);
  }
}
