import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../environments/environment';
import {Observable} from 'rxjs';
import {Program} from '../manage-data/models/program.model';

@Injectable({
  providedIn: 'root'
})
export class ProgramService {
  private readonly http = inject(HttpClient);

  private baseUrl = `${environment.apiBase}/programs`;

  /**
   * Retrieves all programs.
   * @returns An Observable emitting an array of Program objects.
   */
  getPrograms(): Observable<Program[]> {
    return this.http.get<Program[]>(this.baseUrl + '/all');
  }

  /**
   * Retrieves a specific program by its ID.
   * @param id The ID of the program to retrieve.
   * @returns An Observable emitting the Program object.
   */
  getProgram(id: number): Observable<Program> {
    return this.http.get<Program>(this.baseUrl + '/get/' + id);
  }

  /**
   * Adds a new program.
   * @param program The Program object to add.
   * @returns An Observable emitting the added Program object.
   */
  addProgram(program: Program): Observable<Program> {
    return this.http.post<Program>(this.baseUrl + '/add', program);
  }

  /**
   * Deletes a program by its ID.
   * Note: This implementation sends the ID in the request body,
   * which is preserved to maintain existing functionality.
   * @param idProgram The ID of the program to delete.
   * @returns An Observable emitting void upon successful deletion.
   */
  deleteProgram(idProgram: number): Observable<void> {
    return this.http.delete<void>(this.baseUrl + '/delete', {
      body: idProgram
    });
  }

  /**
   * Updates an existing program.
   * @param program The Program object with updated information.
   * @returns An Observable emitting the updated Program object.
   */
  updateProgram(program: Program): Observable<Program> {
    return this.http.post<Program>(this.baseUrl + '/update', program);
  }
}
