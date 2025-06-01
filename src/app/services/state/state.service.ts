import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {Observable} from 'rxjs';
import {State} from '../../models/state.model';

/**
 * Service for managing states.
 * Provides methods to retrieve all states.
 */
@Injectable({
  providedIn: 'root'
})
export class StateService {
  private readonly http = inject(HttpClient);

  private readonly baseUrl = `${environment.apiBase}/states`;

  /**
   * Retrieves all states.
   * @returns An Observable emitting an array of State objects.
   */
  getStates(): Observable<State[]> {
    return this.http.get<State[]>(this.baseUrl + '/all');
  }
}
