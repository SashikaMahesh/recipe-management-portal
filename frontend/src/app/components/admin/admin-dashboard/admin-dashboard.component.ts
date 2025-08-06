import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { RecipeService } from '../../../services/recipe.service';
import { CategoryService } from '../../../services/category.service';
import { Recipe, Category } from '../../../models';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss']
})
export class AdminDashboardComponent implements OnInit {
  dashboardStats = {
    totalRecipes: 0,
    pendingRecipes: 0,
    approvedRecipes: 0,
    rejectedRecipes: 0,
    totalCategories: 0
  };

  recentRecipes: Recipe[] = [];
  isLoading = true;

  constructor(
    private recipeService: RecipeService,
    private categoryService: CategoryService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    // Load pending recipes for stats and recent list
    this.recipeService.getPendingRecipes().subscribe({
      next: (pendingRecipes) => {
        this.dashboardStats.pendingRecipes = pendingRecipes.length;
        this.recentRecipes = pendingRecipes.slice(0, 5); // Show latest 5
      }
    });

    // Load all recipes for overall stats
    this.recipeService.getRecipes({ limit: 1000 }).subscribe({
      next: (response) => {
        this.dashboardStats.totalRecipes = response.totalRecipes;
        this.dashboardStats.approvedRecipes = response.recipes.filter(r => r.status === 'approved').length;
        this.dashboardStats.rejectedRecipes = response.recipes.filter(r => r.status === 'rejected').length;
      }
    });

    // Load categories
    this.categoryService.getCategories().subscribe({
      next: (categories) => {
        this.dashboardStats.totalCategories = categories.length;
        this.isLoading = false;
      }
    });
  }

  navigateToPendingRecipes(): void {
    this.router.navigate(['/admin/pending']);
  }

  viewRecipe(recipeId: string): void {
    this.router.navigate(['/recipes', recipeId]);
  }

  getPrimaryImage(recipe: Recipe): string {
    const primaryImage = recipe.images.find(img => img.isPrimary);
    return primaryImage ? `/api/uploads/recipes/${primaryImage.filename}` : '/assets/images/no-image.jpg';
  }
}