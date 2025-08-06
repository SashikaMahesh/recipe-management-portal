import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { RecipeService } from '../../services/recipe.service';
import { CategoryService } from '../../services/category.service';
import { AuthService } from '../../services/auth.service';
import { Recipe, Category, User } from '../../models';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  featuredRecipes: Recipe[] = [];
  categories: Category[] = [];
  currentUser: User | null = null;
  isLoading = true;
  stats = {
    totalRecipes: 0,
    totalUsers: 0,
    avgRating: 0
  };

  constructor(
    private recipeService: RecipeService,
    private categoryService: CategoryService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });
    
    this.loadHomeData();
  }

  loadHomeData(): void {
    // Load featured recipes (top rated)
    this.recipeService.getRecipes({ 
      sort: 'rating', 
      limit: 6 
    }).subscribe({
      next: (response) => {
        this.featuredRecipes = response.recipes;
        this.stats.totalRecipes = response.totalRecipes;
        this.isLoading = false;
      }
    });

    // Load categories
    this.categoryService.getCategories().subscribe({
      next: (categories) => {
        this.categories = categories.slice(0, 8); // Show first 8 categories
      }
    });
  }

  navigateToRecipes(categoryId?: string): void {
    if (categoryId) {
      this.router.navigate(['/recipes'], { queryParams: { category: categoryId } });
    } else {
      this.router.navigate(['/recipes']);
    }
  }

  getStarted(): void {
    if (this.currentUser) {
      this.router.navigate(['/create-recipe']);
    } else {
      this.router.navigate(['/register']);
    }
  }
}