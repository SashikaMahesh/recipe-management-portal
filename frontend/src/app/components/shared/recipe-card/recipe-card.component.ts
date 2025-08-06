import { Component, Input } from '@angular/core';
import { Recipe } from '../../../models';

@Component({
  selector: 'app-recipe-card',
  templateUrl: './recipe-card.component.html',
  styleUrls: ['./recipe-card.component.scss']
})
export class RecipeCardComponent {
  @Input() recipe!: Recipe;

  getPrimaryImage(): string {
    const primaryImage = this.recipe.images.find(img => img.isPrimary);
    return primaryImage ? `/api/uploads/recipes/${primaryImage.filename}` : '/assets/images/no-image.jpg';
  }

  getRatingStars(): string[] {
    const rating = Math.round(this.recipe.averageRating??0);
    const stars = [];
    
    for (let i = 1; i <= 5; i++) {
      if (i <= rating) {
        stars.push('star');
      } else {
        stars.push('star_border');
      }
    }
    
    return stars;
  }

  getDifficultyColor(): string {
    switch (this.recipe.difficulty) {
      case 'easy': return 'primary';
      case 'medium': return 'accent';
      case 'hard': return 'warn';
      default: return 'primary';
    }
  }
}