import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {Observable} from 'rxjs';
import {Color} from '../../models/color.model';

/**
 * Service for managing colors.
 * Provides methods to retrieve all colors.
 */
@Injectable({
  providedIn: 'root'
})
export class ColorService {
  private readonly http = inject(HttpClient);

  private readonly baseUrl = `${environment.apiBase}/colors`;

  /**
   * Retrieves all colors.
   * @returns An Observable emitting an array of Color objects.
   */
  getColors(): Observable<Color[]> {
    return this.http.get<Color[]>(this.baseUrl + '/all');
  }
}
