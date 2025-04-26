import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {Observable} from 'rxjs';
import {Project} from '../models/project.model';
import {State} from '../models/state.model';

@Injectable({
  providedIn: 'root'
})
export class StateService {
  private readonly http = inject(HttpClient);

  private baseUrl = `${environment.apiBase}/states`;

  getStates(): Observable<State[]> {
    return this.http.get<State[]>(this.baseUrl + '/all');
  }
}
