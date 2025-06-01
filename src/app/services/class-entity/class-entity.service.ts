import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {Observable} from 'rxjs';
import {ClassEntity} from '../../models/class-entity.model';

/**
 * Service for managing class entities.
 * Provides methods to retrieve all class entities.
 */
@Injectable({
  providedIn: 'root'
})
export class ClassEntityService {
  private readonly http = inject(HttpClient);

  private readonly baseUrl = `${environment.apiBase}/classEntities`;

  /**
   * Retrieves all class entities.
   * @returns An Observable emitting an array of ClassEntity objects.
   */
  getClassEntities(): Observable<ClassEntity[]> {
    return this.http.get<ClassEntity[]>(this.baseUrl + '/all');
  }
}
