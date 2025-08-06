import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { RecipeService } from '../../../services/recipe.service';
import { Recipe } from '../../../models';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-my-recipes',
  templateUrl: './my-recipes.component.html',
  styleUrls: ['./my-recipes.component.scss']
})
export class MyRecipesComponent implements OnInit {
  recipes: Recipe[] = [];
  isLoading = true;
  filteredRecipes: Recipe[] = [];
  selectedStatus = 'all';
  searchTerm = '';

  statusOptions = [
    { value: 'all', label: 'All Recipes' },
    { value: 'pending', label: 'Pending Review' },
    { value: 'approved', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' }
  ];

  constructor(
    private recipeService: RecipeService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadMyRecipes();
  }

  loadMyRecipes(): void {
    this.recipeService.getMyRecipes().subscribe({
      next: (recipes) => {
        this.recipes = recipes;
        this.applyFilters();
        this.isLoading = false;
      },
      error: () => {
        this.snackBar.open('Failed to load recipes', 'Close', { duration: 3000 });
        this.isLoading = false;
      }
    });
  }

  applyFilters(): void {
    this.filteredRecipes = this.recipes.filter(recipe => {
      const matchesStatus = this.selectedStatus === 'all' || recipe.status === this.selectedStatus;
      const matchesSearch = !this.searchTerm || 
        recipe.title.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        recipe.description.toLowerCase().includes(this.searchTerm.toLowerCase());
      
      return matchesStatus && matchesSearch;
    });
  }

  onStatusChange(): void {
    this.applyFilters();
  }

  onSearchChange(): void {
    this.applyFilters();
  }

  editRecipe(recipeId: string): void {
    this.router.navigate(['/edit-recipe', recipeId]);
  }

  deleteRecipe(recipe: Recipe): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Delete Recipe',
        message: `Are you sure you want to delete "${recipe.title}"? This action cannot be undone.`,
        confirmText: 'Delete',
        cancelText: 'Cancel'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.recipeService.deleteRecipe(recipe._id).subscribe({
          next: () => {
            this.snackBar.open('Recipe deleted successfully', 'Close', { duration: 3000 });
            this.loadMyRecipes();
          },
          error: () => {
            this.snackBar.open('Failed to delete recipe', 'Close', { duration: 3000 });
          }
        });
      }
    });
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'approved': return 'primary';
      case 'pending': return 'accent';
      case 'rejected': return 'warn';
      default: return 'primary';
    }
  }

  getPrimaryImage(recipe: Recipe): string {
    const primaryImage = recipe.images.find(img => img.isPrimary);
    return primaryImage ? `/api/uploads/recipes/${primaryImage.filename}` : '/assets/images/no-image.jpg';
  }
}