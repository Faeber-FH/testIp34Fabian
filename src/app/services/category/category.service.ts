import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {Observable} from 'rxjs';
import {Category} from '../../models/category.model';

/**
 * Service for managing categories.
 * Provides methods to retrieve all categories.
 */
@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private readonly http = inject(HttpClient);

  private readonly baseUrl = `${environment.apiBase}/categories`;

  /**
   * Retrieves all categories.
   * @returns An Observable emitting an array of Category objects.
   */
  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(this.baseUrl + '/all');
  }
}
