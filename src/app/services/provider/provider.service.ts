import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {Observable} from 'rxjs';
import {Provider} from '../../models/provider.model';

/**
 * Service for managing providers.
 * Provides methods to retrieve all providers.
 */
@Injectable({
  providedIn: 'root'
})
export class ProviderService {
  private readonly http = inject(HttpClient);

  private readonly baseUrl = `${environment.apiBase}/providers`;

  /**
   * Retrieves all providers.
   * @returns An Observable emitting an array of Provider objects.
   */
  getProviders(): Observable<Provider[]> {
    return this.http.get<Provider[]>(this.baseUrl + '/all');
  }
}
