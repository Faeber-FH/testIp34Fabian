import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {Observable} from 'rxjs';
import {ActionField} from '../models/action-field.model';

@Injectable({
  providedIn: 'root'
})
export class ActionFieldService {
  private readonly http = inject(HttpClient);

  private baseUrl = `${environment.apiBase}/actionFields`;

  getActionFields(): Observable<ActionField[]> {
    return this.http.get<ActionField[]>(this.baseUrl + '/all');
  }
}
