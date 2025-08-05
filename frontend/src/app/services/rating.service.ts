import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Rating, RatingListResponse } from '../models';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class RatingService {
  private readonly API_URL = `${environment.apiUrl}/ratings`;

  constructor(private http: HttpClient) {}

  createOrUpdateRating(ratingData: {
    recipe: string;
    rating: number;
    comment?: string;
  }): Observable<Rating> {
    return this.http.post<Rating>(this.API_URL, ratingData);
  }

  getRecipeRatings(recipeId: string, page: number = 1, limit: number = 10): Observable<RatingListResponse> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString());

    return this.http.get<RatingListResponse>(`${this.API_URL}/recipe/${recipeId}`, { params });
  }

  getUserRatingForRecipe(recipeId: string): Observable<Rating | null> {
    return this.http.get<Rating>(`${this.API_URL}/recipe/${recipeId}/user`);
  }

  deleteRating(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.API_URL}/${id}`);
  }
}