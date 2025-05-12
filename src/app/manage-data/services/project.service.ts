import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Project } from '../models/project.model';
import { environment } from '../../../environments/environment';
import {State} from '../models/state.model';
import {Phase} from '../models/phase.model';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private readonly http = inject(HttpClient);

  private baseUrl = `${environment.apiBase}/projects`;

  getProjects(): Observable<Project[]> {
    return this.http.get<Project[]>(this.baseUrl + '/all');
  }

  getProject(id: number): Observable<Project> {
    return this.http.get<Project>(this.baseUrl + '/get/' + id);
  }

  addProject(project: Project): Observable<Project> {
    return this.http.post<Project>(this.baseUrl + '/add', project);
  }

  deleteProject(idProject: number): Observable<void> {
    return this.http.delete<void>(this.baseUrl + '/delete', {
      body: idProject
    });
  }

  updateProject(project: Project): Observable<Project> {
    return this.http.post<Project>(this.baseUrl + '/update', project);
  }

  updateProgress(project: Project): Observable<Project> {
    return this.http.post<Project>(this.baseUrl + '/progress/update', project);
  }
}
