import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {Observable} from 'rxjs';
import {Color} from '../models/color.model';

@Injectable({
  providedIn: 'root'
})
export class ColorService {
  private readonly http = inject(HttpClient);

  private baseUrl = `${environment.apiBase}/colors`;

  getColors(): Observable<Color[]> {
    return this.http.get<Color[]>(this.baseUrl + '/all');
  }
}
