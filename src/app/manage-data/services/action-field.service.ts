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
    return this.http.get<ActionField>(this.baseUrl + '/' + id);
  }

  addActionField(actionField: ActionField): Observable<ActionField> {
    return this.http.post<ActionField>(this.baseUrl, actionField);
  }

  deleteActionField(idActionField: number): Observable<void> {
    return this.http.delete<void>(this.baseUrl + '/' + idActionField);
    }

  updateActionField(actionField: ActionField): Observable<ActionField> {
    return this.http.put<ActionField>(this.baseUrl + '/' + actionField.idActionField, actionField);
  }
}
