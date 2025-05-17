import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {Observable} from 'rxjs';
import {FocusTopic} from '../models/focus-topic.model';

@Injectable({
  providedIn: 'root'
})
export class FocusTopicService {
  private readonly http = inject(HttpClient);

  private baseUrl = `${environment.apiBase}/focusTopics`;

  getFocusTopics(): Observable<FocusTopic[]> {
    return this.http.get<FocusTopic[]>(this.baseUrl + '/all');
  }

  getFocusTopic(id: number): Observable<FocusTopic> {
    return this.http.get<FocusTopic>(this.baseUrl + '/get/' + id);
  }

  addFocusTopic(focusTopic: FocusTopic): Observable<FocusTopic> {
    return this.http.post<FocusTopic>(this.baseUrl + '/add', focusTopic);
  }

  deleteFocusTopic(idFocusTopic: number): Observable<void> {
    return this.http.delete<void>(this.baseUrl + '/delete', {
      body: idFocusTopic
    });
  }

  updateFocusTopic(focusTopic: FocusTopic): Observable<FocusTopic> {
    return this.http.post<FocusTopic>(this.baseUrl + '/update', focusTopic);
  }
}
