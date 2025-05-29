import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {Observable} from 'rxjs';
import {Program} from '../models/program.model';

@Injectable({
  providedIn: 'root'
})
export class ProgramService {
  private readonly http = inject(HttpClient);

  private baseUrl = `${environment.apiBase}/programs`;

  getPrograms(): Observable<Program[]> {
    return this.http.get<Program[]>(this.baseUrl + '/all');
  }

  getProgram(id: number): Observable<Program> {
    return this.http.get<Program>(this.baseUrl + '/' + id);
  }

  addProgram(program: Program): Observable<Program> {
    return this.http.post<Program>(this.baseUrl , program);
  }

  deleteProgram(idProgram: number): Observable<void> {
    return this.http.delete<void>(this.baseUrl + '/' + idProgram);
  }

  updateProgram(program: Program): Observable<Program> {
    return this.http.put<Program>(this.baseUrl + '/' + program.idProgram, program);
  }
}
