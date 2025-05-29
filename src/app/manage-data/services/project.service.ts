import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Project } from '../models/project.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {
  private readonly http = inject(HttpClient);

  private baseUrl = `${environment.apiBase}/projects`;

  getProjects(): Observable<Project[]> {
    return this.http.get<Project[]>(this.baseUrl + '/all');
  }

  getProject(id: number): Observable<Project> {
    return this.http.get<Project>(this.baseUrl + '/' + id);
  }

  addProject(project: Project): Observable<Project> {
    return this.http.post<Project>(this.baseUrl, project);
  }

  deleteProject(idProject: number): Observable<void> {
    return this.http.delete<void>(this.baseUrl + '/' + idProject);
  }

  updateProject(project: Project): Observable<Project> {
    return this.http.put<Project>(this.baseUrl + '/' + project.idProject, project);
  }

  updateProgress(project: Project): Observable<Project> {
    return this.http.put<Project>(this.baseUrl + '/progress/' + project.idProject, project);
  }
}
