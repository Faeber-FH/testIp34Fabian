import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {Project} from '../models/project.model';
import {environment} from '../../.././environments/environment';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private readonly http = inject(HttpClient);

  private baseUrl = environment.production
    ? `${window.location.protocol}//${window.location.hostname}:8080/api/projects`
    : `${environment.apiBase}/projects`;

  getProjects(): Observable<Project[]> {
    return this.http.get<Project[]>(this.baseUrl + '/all');
  }
}
