import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Project } from '../../models/project.model';
import { environment } from '../../../environments/environment';

/**
 * Service for managing projects.
 * Provides methods to retrieve, add, delete, and update projects.
 */
@Injectable({ providedIn: 'root' })
export class ProjectService {
  private readonly http = inject(HttpClient);

  private readonly baseUrl = `${environment.apiBase}/projects`;

  /**
   * Retrieves all projects.
   * @returns An Observable emitting an array of Project objects.
   */
  getProjects(): Observable<Project[]> {
    return this.http.get<Project[]>(this.baseUrl + '/all');
  }

  /**
   * Retrieves a specific project by its ID.
   * @param id The ID of the project to retrieve.
   * @returns An Observable emitting the Project object.
   */
  getProject(id: number): Observable<Project> {
    return this.http.get<Project>(this.baseUrl + '/get/' + id);
  }

  /**
   * Adds a new project.
   * @param project The Project object to add.
   * @returns An Observable emitting the added Project object.
   */
  addProject(project: Project): Observable<Project> {
    return this.http.post<Project>(this.baseUrl + '/add', project);
  }

  /**
   * Deletes a project by its ID.
   * @param idProject The ID of the project to delete.
   * @returns An Observable emitting void upon successful deletion.
   */
  deleteProject(idProject: number): Observable<void> {
    return this.http.delete<void>(this.baseUrl + '/delete', {
      body: idProject
    });
  }

  /**
   * Updates an existing project.
   * @param project The Project object with updated information.
   * @returns An Observable emitting the updated Project object.
   */
  updateProject(project: Project): Observable<Project> {
    return this.http.post<Project>(this.baseUrl + '/update', project);
  }

  /**
   * Updates the progress of a project.
   * @param project The Project object with updated progress information.
   * @returns An Observable emitting the updated Project object.
   */
  updateProgress(project: Project): Observable<Project> {
    return this.http.post<Project>(this.baseUrl + '/progress/update', project);
  }
}
