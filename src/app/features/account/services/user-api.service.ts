import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { API_BASE_URL } from '../../../core/config/api-base-url.token';
import { UpdatedUserDto } from '../../../shared/models/updated-user.dto';
import { UserDto } from '../../../shared/models/user.dto';

@Injectable({
  providedIn: 'root'
})
export class UserApiService {
  private readonly httpClient = inject(HttpClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);

  getMyAccount(): Observable<UserDto | null> {
    return this.httpClient.get<UserDto | null>(`${this.apiBaseUrl}/api/users/myaccount`);
  }

  updateMyAccount(userId: string, request: UpdatedUserDto): Observable<boolean> {
    return this.httpClient.patch<boolean>(`${this.apiBaseUrl}/api/users/${userId}`, request);
  }
}
