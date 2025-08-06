import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { RecipeService } from '../../../services/recipe.service';
import { Recipe } from '../../../models';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-pending-recipes',
  templateUrl: './pending-recipes.component.html',
  styleUrls: ['./pending-recipes.component.scss']
})
export class PendingRecipesComponent implements OnInit {
  pendingRecipes: Recipe[] = [];
  isLoading = true;
  processingRecipes: Set<string> = new Set();

  constructor(
    private recipeService: RecipeService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadPendingRecipes();
  }

  loadPendingRecipes(): void {
    this.recipeService.getPendingRecipes().subscribe({
      next: (recipes) => {
        this.pendingRecipes = recipes;
        this.isLoading = false;
      },
      error: () => {
        this.snackBar.open('Failed to load pending recipes', 'Close', { duration: 3000 });
        this.isLoading = false;
      }
    });
  }

  approveRecipe(recipe: Recipe): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Approve Recipe',
        message: `Approve "${recipe.title}" for publication?`,
        confirmText: 'Approve',
        cancelText: 'Cancel'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.reviewRecipe(recipe._id, 'approved');
      }
    });
  }

  rejectRecipe(recipe: Recipe): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Reject Recipe',
        message: `Reject "${recipe.title}"? Please provide a reason:`,
        confirmText: 'Reject',
        cancelText: 'Cancel',
        requireComment: true
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.reviewRecipe(recipe._id, 'rejected', result.comment);
      }
    });
  }

  private reviewRecipe(recipeId: string, status: 'approved' | 'rejected', comments?: string): void {
    this.processingRecipes.add(recipeId);

    this.recipeService.reviewRecipe(recipeId, status, comments).subscribe({
      next: () => {
        const action = status === 'approved' ? 'approved' : 'rejected';
        this.snackBar.open(`Recipe ${action} successfully`, 'Close', { duration: 3000 });
        this.loadPendingRecipes(); // Refresh the list
        this.processingRecipes.delete(recipeId);
      },
      error: () => {
        this.snackBar.open('Failed to update recipe status', 'Close', { duration: 3000 });
        this.processingRecipes.delete(recipeId);
      }
    });
  }

  getPrimaryImage(recipe: Recipe): string {
    const primaryImage = recipe.images.find(img => img.isPrimary);
    return primaryImage ? `/api/uploads/recipes/${primaryImage.filename}` : '/assets/images/no-image.jpg';
  }

  isProcessing(recipeId: string): boolean {
    return this.processingRecipes.has(recipeId);
  }
}