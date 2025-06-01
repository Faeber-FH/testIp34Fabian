import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {Observable} from 'rxjs';
import {WorkItem} from '../../models/work-item.model';

/**
 * Service for managing work items.
 * Provides methods to retrieve, add, delete, and update work items.
 */
@Injectable({
  providedIn: 'root'
})
export class WorkItemService {
  private readonly http = inject(HttpClient);

  private readonly baseUrl = `${environment.apiBase}/workItems`;

  /**
   * Retrieves all work items.
   * @returns An Observable emitting an array of WorkItem objects.
   */
  getWorkItems(): Observable<WorkItem[]> {
    return this.http.get<WorkItem[]>(this.baseUrl + '/all');
  }

  /**
   * Retrieves a specific work item by its ID.
   * @param id The ID of the work item to retrieve.
   * @returns An Observable emitting the WorkItem object.
   */
  getWorkItem(id: number): Observable<WorkItem> {
    return this.http.get<WorkItem>(this.baseUrl + '/get/' + id);
  }

  /**
   * Adds a new work item.
   * @param workItem The WorkItem object to add.
   * @returns An Observable emitting the added WorkItem object.
   */
  addWorkItem(workItem: WorkItem): Observable<WorkItem> {
    return this.http.post<WorkItem>(this.baseUrl + '/add', workItem);
  }

  /**
   * Deletes a work item by its ID.
   * @param idWorkItem The ID of the work item to delete.
   * @returns An Observable emitting void upon successful deletion.
   */
  deleteWorkItem(idWorkItem: number): Observable<void> {
    return this.http.delete<void>(this.baseUrl + '/delete', {
      body: idWorkItem
    });
  }

  /**
   * Updates an existing work item.
   * @param workItem The WorkItem object with updated information.
   * @returns An Observable emitting the updated WorkItem object.
   */
  updateWorkItem(workItem: WorkItem): Observable<WorkItem> {
    return this.http.post<WorkItem>(this.baseUrl + '/update', workItem);
  }
}
