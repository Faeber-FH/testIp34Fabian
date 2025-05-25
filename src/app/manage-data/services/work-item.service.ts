import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {Observable} from 'rxjs';
import {WorkItem} from '../models/work-item.model';

export type WorkItemType = 'initiative' | 'tasks' | 'deferred-topic';

@Injectable({
  providedIn: 'root'
})
export class WorkItemService {
  private readonly http = inject(HttpClient);

  private baseUrl = `${environment.apiBase}/workItems`;

  getWorkItems(): Observable<WorkItem[]> {
    return this.http.get<WorkItem[]>(this.baseUrl + '/all');
  }

  getWorkItem(id: number): Observable<WorkItem> {
    return this.http.get<WorkItem>(this.baseUrl + '/get/' + id);
  }

  addWorkItem(workItem: WorkItem): Observable<WorkItem> {
    return this.http.post<WorkItem>(this.baseUrl + '/add', workItem);
  }

  deleteWorkItem(idWorkItem: number): Observable<void> {
    return this.http.delete<void>(this.baseUrl + '/delete', {
      body: idWorkItem
    });
  }

  updateWorkItem(workItem: WorkItem): Observable<WorkItem> {
    return this.http.post<WorkItem>(this.baseUrl + '/update', workItem);
  }
}
