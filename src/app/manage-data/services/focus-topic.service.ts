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

  private baseUrl = `${environment.apiBase}/focus-topics`;

  getFocusTopics(): Observable<FocusTopic[]> {
    return this.http.get<FocusTopic[]>(this.baseUrl + '/all');
  }
}
