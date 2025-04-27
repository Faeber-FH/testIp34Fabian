import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {Observable} from 'rxjs';
import {Phase} from '../models/phase.model';

@Injectable({
  providedIn: 'root'
})
export class PhaseService {
  private readonly http = inject(HttpClient);

  private baseUrl = `${environment.apiBase}/phases`;

  getPhases(): Observable<Phase[]> {
    return this.http.get<Phase[]>(this.baseUrl + '/all');
  }
}
