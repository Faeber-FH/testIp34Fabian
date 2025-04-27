import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {Observable} from 'rxjs';
import {Provider} from '../models/provider.model';

@Injectable({
  providedIn: 'root'
})
export class ProviderService {
  private readonly http = inject(HttpClient);

  private baseUrl = `${environment.apiBase}/providers`;

  getProviders(): Observable<Provider[]> {
    return this.http.get<Provider[]>(this.baseUrl + '/all');
  }
}
