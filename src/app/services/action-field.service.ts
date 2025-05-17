import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../environments/environment';
import {Observable} from 'rxjs';
import {ActionField} from '../manage-data/models/action-field.model';

@Injectable({
  providedIn: 'root'
})
export class ActionFieldService {
  private readonly http = inject(HttpClient);

  private baseUrl = `${environment.apiBase}/actionFields`;

  /**
   * Retrieves all action fields.
   * @returns An Observable emitting an array of ActionField objects.
   */
  getActionFields(): Observable<ActionField[]> {
    return this.http.get<ActionField[]>(this.baseUrl + '/all');
  }

  /**
   * Retrieves a specific action field by its ID.
   * @param id The ID of the action field to retrieve.
   * @returns An Observable emitting the ActionField object.
   */
  getActionField(id: number): Observable<ActionField> {
    return this.http.get<ActionField>(this.baseUrl + '/get/' + id);
  }

  /**
   * Adds a new action field.
   * @param actionField The ActionField object to add.
   * @returns An Observable emitting the added ActionField object.
   */
  addActionField(actionField: ActionField): Observable<ActionField> {
    return this.http.post<ActionField>(this.baseUrl + '/add', actionField);
  }

  /**
   * Deletes an action field by its ID.
   * Note: This implementation sends the ID in the request body,
   * which is preserved to maintain existing functionality.
   * Conventionally, DELETE request identifiers are often in the URL path.
   * @param idActionField The ID of the action field to delete.
   * @returns An Observable emitting void upon successful deletion.
   */
  deleteActionField(idActionField: number): Observable<void> {
    return this.http.delete<void>(this.baseUrl + '/delete', {
      body: idActionField
    });
  }

  /**
   * Updates an existing action field.
   * @param actionField The ActionField object with updated information.
   * @returns An Observable emitting the updated ActionField object.
   */
  updateActionField(actionField: ActionField): Observable<ActionField> {
    return this.http.post<ActionField>(this.baseUrl + '/update', actionField);
  }
}
