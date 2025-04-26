import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {Observable} from 'rxjs';
import {ScheduleType} from '../models/schedule-type.model';

@Injectable({
  providedIn: 'root'
})
export class ScheduleTypeService {
  private readonly http = inject(HttpClient);

  private baseUrl = `${environment.apiBase}/schedule-types`;

  getScheduleTypes(): Observable<ScheduleType[]> {
    return this.http.get<ScheduleType[]>(this.baseUrl + '/all');
  }
}
