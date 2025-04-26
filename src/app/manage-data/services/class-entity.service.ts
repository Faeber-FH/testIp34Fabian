import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {Observable} from 'rxjs';
import {ClassEntity} from '../models/class-entity.model';

@Injectable({
  providedIn: 'root'
})
export class ClassEntityService {
  private readonly http = inject(HttpClient);

  private baseUrl = `${environment.apiBase}/class-entities`;

  getClassEntities(): Observable<ClassEntity[]> {
    return this.http.get<ClassEntity[]>(this.baseUrl + '/all');
  }
}
