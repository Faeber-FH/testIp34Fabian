import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../environments/environment';
import {Observable} from 'rxjs';
import {Color} from '../manage-data/models/color.model';

@Injectable({
  providedIn: 'root'
})
export class ColorService {
  private readonly http = inject(HttpClient);

  private baseUrl = `${environment.apiBase}/colors`;

  /**
   * Retrieves all colors.
   * @returns An Observable emitting an array of Color objects.
   */
  getColors(): Observable<Color[]> {
    return this.http.get<Color[]>(this.baseUrl + '/all');
  }
}
