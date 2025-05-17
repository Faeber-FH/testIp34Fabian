import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../environments/environment';
import {Observable} from 'rxjs';
import {ProjectType} from '../models/project-type.model';

@Injectable({
  providedIn: 'root'
})
export class ProjectTypeService {
  private readonly http = inject(HttpClient);

  private readonly baseUrl = `${environment.apiBase}/projectTypes`;

  /**
   * Retrieves all project types.
   * @returns An Observable emitting an array of ProjectType objects.
   */
  getProjectTypes(): Observable<ProjectType[]> {
    return this.http.get<ProjectType[]>(this.baseUrl + '/all');
  }
}
