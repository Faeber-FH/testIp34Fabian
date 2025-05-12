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

  getActionField(id: number): Observable<ActionField> {
    return this.http.get<ActionField>(this.baseUrl + '/get/' + id);
  }

  addActionField(actionField: ActionField): Observable<ActionField> {
    return this.http.post<ActionField>(this.baseUrl + '/add', actionField);
  }

  deleteActionField(idActionField: number): Observable<void> {
    return this.http.delete<void>(this.baseUrl + '/delete', {
      body: idActionField
    });
  }

  updateActionField(actionField: ActionField): Observable<ActionField> {
    return this.http.post<ActionField>(this.baseUrl + '/update', actionField);
  }
}
