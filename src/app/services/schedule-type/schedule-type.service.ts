import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {Observable} from 'rxjs';
import {ScheduleType} from '../../models/schedule-type.model';

/**
 * Service for managing schedule types.
 * Provides methods to retrieve all schedule types.
 */
@Injectable({
  providedIn: 'root'
})
export class ScheduleTypeService {
  private readonly http = inject(HttpClient);

  private readonly baseUrl = `${environment.apiBase}/scheduleTypes`;

  /**
   * Retrieves all schedule types.
   * @returns An Observable emitting an array of ScheduleType objects.
   */
  getScheduleTypes(): Observable<ScheduleType[]> {
    return this.http.get<ScheduleType[]>(this.baseUrl + '/all');
  }
}
