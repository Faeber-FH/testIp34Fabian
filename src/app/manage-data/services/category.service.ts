import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {Observable} from 'rxjs';
import {Category} from '../models/category.model';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private readonly http = inject(HttpClient);

  private baseUrl = `${environment.apiBase}/categories`;

  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(this.baseUrl + '/all');
  }

  addCategory(category: Category): Observable<Category> {
    return this.http.post<Category>(this.baseUrl + '/add', category);
  }

  deleteCategory(idCategory: number): Observable<void> {
    return this.http.delete<void>(this.baseUrl + '/delete', {
      body: idCategory
    });
  }

  updateCategory(category: Category): Observable<Category> {
    return this.http.post<Category>(this.baseUrl + '/update', category);
  }
}
