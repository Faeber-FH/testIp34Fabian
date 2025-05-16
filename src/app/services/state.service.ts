import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../environments/environment';
import {Observable} from 'rxjs';
import {State} from '../manage-data/models/state.model';

@Injectable({
  providedIn: 'root'
})
export class StateService {
  private readonly http = inject(HttpClient);

  private baseUrl = `${environment.apiBase}/states`;

  /**
   * Retrieves all states.
   * @returns An Observable emitting an array of State objects.
   */
  getStates(): Observable<State[]> {
    return this.http.get<State[]>(this.baseUrl + '/all');
  }
}
