import {
  HttpClient,
  HttpErrorResponse,
  HttpHeaders,
} from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';

export type TestApiResponse = { type: string; value: string }[];

@Injectable({
  providedIn: 'root',
})
export class TestApiService {
  private readonly httpClient = inject(HttpClient);
  private readonly authService = inject(AuthService);

  callApi(): Promise<TestApiResponse> {
    return this.authService.getUser().then((user) => {
      if (user?.access_token) {
        return this.makeApiRequest(user.access_token);
      } else if (user) {
        return this.authService.renewToken().then((user) => {
          return this.makeApiRequest(user!.access_token);
        });
      } else {
        throw new Error('user is not logged in');
      }
    });
  }

  private async makeApiRequest(token: string): Promise<TestApiResponse> {
    let resource = `${environment.apiRoot}/dpop/test`;
    let dpopProof = await this.authService.dpopProof(resource);

    const headers = new HttpHeaders({
      Accept: 'application/json',
      Authorization: 'DPoP ' + token,
      DPoP: dpopProof ?? ""
    });

    return firstValueFrom(
      this.httpClient.get<TestApiResponse>(resource, {
        headers,
      })
    ).catch((result: HttpErrorResponse) => {
      if (result.status === 401) {
        return this.authService.renewToken().then(() => {
          return this.callApi();
        });
      }
      throw result;
    });
  }
}
