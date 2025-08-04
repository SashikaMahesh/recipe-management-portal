import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Recipe, RecipeListResponse } from '../models';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class RecipeService {
  private readonly API_URL = `${environment.apiUrl}/recipes`;

  constructor(private http: HttpClient) {}

  getRecipes(filters?: {
    page?: number;
    limit?: number;
    category?: string;
    tags?: string;
    difficulty?: string;
    search?: string;
    sort?: string;
  }): Observable<RecipeListResponse> {
    let params = new HttpParams();
    
    if (filters) {
      Object.keys(filters).forEach(key => {
        const value = (filters as any)[key];
        if (value !== undefined && value !== null && value !== '') {
          params = params.set(key, value.toString());
        }
      });
    }

    return this.http.get<RecipeListResponse>(this.API_URL, { params });
  }

  getRecipeById(id: string): Observable<Recipe> {
    return this.http.get<Recipe>(`${this.API_URL}/${id}`);
  }

  createRecipe(formData: FormData): Observable<Recipe> {
    return this.http.post<Recipe>(this.API_URL, formData);
  }

  updateRecipe(id: string, formData: FormData): Observable<Recipe> {
    return this.http.put<Recipe>(`${this.API_URL}/${id}`, formData);
  }

  deleteRecipe(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.API_URL}/${id}`);
  }

  getMyRecipes(): Observable<Recipe[]> {
    return this.http.get<Recipe[]>(`${this.API_URL}/user/my-recipes`);
  }

  // Admin methods
  getPendingRecipes(): Observable<Recipe[]> {
    return this.http.get<Recipe[]>(`${this.API_URL}/admin/pending`);
  }

  reviewRecipe(id: string, status: 'approved' | 'rejected', comments?: string): Observable<Recipe> {
    return this.http.patch<Recipe>(`${this.API_URL}/${id}/review`, {
      status,
      comments
    });
  }
}