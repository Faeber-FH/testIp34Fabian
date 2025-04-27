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
}
