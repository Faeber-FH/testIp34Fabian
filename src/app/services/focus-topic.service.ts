import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../environments/environment';
import {Observable} from 'rxjs';
import {FocusTopic} from '../manage-data/models/focus-topic.model';

@Injectable({
  providedIn: 'root'
})
export class FocusTopicService {
  private readonly http = inject(HttpClient);

  private baseUrl = `${environment.apiBase}/focusTopics`;

  /**
   * Retrieves all focus topics.
   * @returns An Observable emitting an array of FocusTopic objects.
   */
  getFocusTopics(): Observable<FocusTopic[]> {
    return this.http.get<FocusTopic[]>(this.baseUrl + '/all');
  }

  /**
   * Retrieves a specific focus topic by its ID.
   * @param id The ID of the focus topic to retrieve.
   * @returns An Observable emitting the FocusTopic object.
   */
  getFocusTopic(id: number): Observable<FocusTopic> {
    return this.http.get<FocusTopic>(this.baseUrl + '/get/' + id);
  }

  /**
   * Adds a new focus topic.
   * @param focusTopic The FocusTopic object to add.
   * @returns An Observable emitting the added FocusTopic object.
   */
  addFocusTopic(focusTopic: FocusTopic): Observable<FocusTopic> {
    return this.http.post<FocusTopic>(this.baseUrl + '/add', focusTopic);
  }

  /**
   * Deletes a focus topic by its ID.
   * Note: This implementation sends the ID in the request body,
   * which is preserved to maintain existing functionality.
   * @param idFocusTopic The ID of the focus topic to delete.
   * @returns An Observable emitting void upon successful deletion.
   */
  deleteFocusTopic(idFocusTopic: number): Observable<void> {
    return this.http.delete<void>(this.baseUrl + '/delete', {
      body: idFocusTopic
    });
  }

  /**
   * Updates an existing focus topic.
   * @param focusTopic The FocusTopic object with updated information.
   * @returns An Observable emitting the updated FocusTopic object.
   */
  updateFocusTopic(focusTopic: FocusTopic): Observable<FocusTopic> {
    return this.http.post<FocusTopic>(this.baseUrl + '/update', focusTopic);
  }
}
