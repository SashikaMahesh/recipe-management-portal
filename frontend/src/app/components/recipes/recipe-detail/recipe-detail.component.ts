import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { RecipeService } from '../../../services/recipe.service';
import { RatingService } from '../../../services/rating.service';
import { AuthService } from '../../../services/auth.service';
import { Recipe, Rating, User } from '../../../models';

@Component({
  selector: 'app-recipe-detail',
  templateUrl: './recipe-detail.component.html',
  styleUrls: ['./recipe-detail.component.scss']
})
export class RecipeDetailComponent implements OnInit {
  recipe: Recipe | null = null;
  ratings: Rating[] = [];
  currentUser: User | null = null;
  userRating: Rating | null = null;
  isLoading = true;
  selectedImageIndex = 0;

  constructor(
    private route: ActivatedRoute,
    private recipeService: RecipeService,
    private ratingService: RatingService,
    private authService: AuthService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });

    const id = this.route.snapshot.params['id'];
    if (id) {
      this.loadRecipe(id);
    }
  }

  loadRecipe(id: string): void {
    this.recipeService.getRecipeById(id).subscribe({
      next: (recipe) => {
        this.recipe = recipe;
        this.loadRatings(id);
        if (this.currentUser) {
          this.loadUserRating(id);
        }
        this.isLoading = false;
      },
      error: () => {
        this.snackBar.open('Recipe not found', 'Close', { duration: 3000 });
        this.isLoading = false;
      }
    });
  }

  loadRatings(recipeId: string): void {
    this.ratingService.getRecipeRatings(recipeId, 1, 5).subscribe({
      next: (response) => {
        this.ratings = response.ratings;
      }
    });
  }

  loadUserRating(recipeId: string): void {
    this.ratingService.getUserRatingForRecipe(recipeId).subscribe({
      next: (rating) => {
        this.userRating = rating;
      }
    });
  }

  onRatingSubmit(ratingData: { rating: number; comment: string }): void {
    if (!this.recipe || !this.currentUser) return;

    this.ratingService.createOrUpdateRating({
      recipe: this.recipe._id,
      rating: ratingData.rating,
      comment: ratingData.comment
    }).subscribe({
      next: (rating) => {
        this.userRating = rating;
        this.loadRecipe(this.recipe!._id); // Reload to get updated average rating
        this.loadRatings(this.recipe!._id);
        this.snackBar.open('Rating saved successfully', 'Close', { duration: 3000 });
      },
      error: () => {
        this.snackBar.open('Failed to save rating', 'Close', { duration: 3000 });
      }
    });
  }

  getImageUrl(filename: string): string {
    return `/api/uploads/recipes/${filename}`;
  }

  selectImage(index: number): void {
    this.selectedImageIndex = index;
  }

  getRatingStars(rating: number): string[] {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    
    for (let i = 0; i < fullStars; i++) {
      stars.push('star');
    }
    
    if (hasHalfStar) {
      stars.push('star_half');
    }
    
    while (stars.length < 5) {
      stars.push('star_border');
    }
    
    return stars;
  }
}