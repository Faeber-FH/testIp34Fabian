import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {Observable} from 'rxjs';
import {Phase} from '../../models/phase.model';

/**
 * Service for managing phases.
 * Provides methods to retrieve all phases.
 */
@Injectable({
  providedIn: 'root'
})
export class PhaseService {
  private readonly http = inject(HttpClient);

  private readonly baseUrl = `${environment.apiBase}/phases`;

  /**
   * Retrieves all phases.
   * @returns An Observable emitting an array of Phase objects.
   */
  getPhases(): Observable<Phase[]> {
    return this.http.get<Phase[]>(this.baseUrl + '/all');
  }
}
