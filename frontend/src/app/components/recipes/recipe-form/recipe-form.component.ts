import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { RecipeService } from '../../../services/recipe.service';
import { CategoryService } from '../../../services/category.service';
import { Recipe, Category } from '../../../models';

@Component({
  selector: 'app-recipe-form',
  templateUrl: './recipe-form.component.html',
  styleUrls: ['./recipe-form.component.scss'],
})
export class RecipeFormComponent implements OnInit {
  recipeForm!: FormGroup;
  categories: Category[] = [];
  isEditMode = false;
  recipeId: string | null = null;
  isLoading = false;
  selectedFiles: File[] = [];
  previewUrls: string[] = [];
  
  formSubmitted = false;

  availableTags = [
    'traditional',
    'sweet',
    'spicy',
    'vegan',
    'vegetarian',
    'gluten-free',
    'dairy-free',
    'quick',
    'healthy',
  ];
  selectedTags: string[] = [];

  constructor(
    private fb: FormBuilder,
    private recipeService: RecipeService,
    private categoryService: CategoryService,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.loadCategories();
    
    // Check if in edit mode
    this.recipeId = this.route.snapshot.params['id'];
    if (this.recipeId) {
      this.isEditMode = true;
      this.loadRecipe(this.recipeId);
    }
  }

  initializeForm(): void {
    this.recipeForm = this.fb.group({
      title: ['', [Validators.required]],
      description: ['', [Validators.required]],
      category: ['', [Validators.required]],
      cookingTime: ['', [Validators.required, Validators.min(1)]],
      servings: ['', [Validators.required, Validators.min(1)]],
      difficulty: ['medium', [Validators.required]],
      ingredients: this.fb.array([this.createIngredientForm()]),
      steps: this.fb.array([this.createStepForm()]),
    });
  }

  createIngredientForm(): FormGroup {
    return this.fb.group({
      name: ['', [Validators.required]],
      quantity: ['', [Validators.required]],
      unit: ['', [Validators.required]],
    });
  }

  createStepForm(): FormGroup {
    return this.fb.group({
      stepNumber: [1, [Validators.required]],
      instruction: ['', [Validators.required]],
      duration: [''],
    });
  }

  get ingredients(): FormArray {
    return this.recipeForm.get('ingredients') as FormArray;
  }

  get steps(): FormArray {
    return this.recipeForm.get('steps') as FormArray;
  }

  addIngredient(): void {
    this.ingredients.push(this.createIngredientForm());
  }

  removeIngredient(index: number): void {
    if (this.ingredients.length > 1) {
      this.ingredients.removeAt(index);
    }
  }

  addStep(): void {
    const stepNumber = this.steps.length + 1;
    const stepForm = this.createStepForm();
    stepForm.patchValue({ stepNumber });
    this.steps.push(stepForm);
  }

  removeStep(index: number): void {
    if (this.steps.length > 1) {
      this.steps.removeAt(index);
      this.updateStepNumbers();
    }
  }

  updateStepNumbers(): void {
    this.steps.controls.forEach((control, index) => {
      control.patchValue({ stepNumber: index + 1 });
    });
  }

  loadCategories(): void {
    this.categoryService.getCategories().subscribe({
      next: (categories) => {
        // If no categories returned, use default ones
        if (categories.length === 0) {
          this.categories = this.getDefaultCategories();
        } else {
          this.categories = categories;
        }
      },
      error: () => {
        // If there's an error, use default categories
        this.categories = this.getDefaultCategories();
      },
    });
  }

  getDefaultCategories(): Category[] {
    return [
      {
        _id: 'appetizers',
        name: 'Appetizers',
        description: 'Starters and finger foods',
        isActive: true,
      },
      {
        _id: 'main-course',
        name: 'Main Course',
        description: 'Primary dishes',
        isActive: true,
      },
      {
        _id: 'desserts',
        name: 'Desserts',
        description: 'Sweet treats',
        isActive: true,
      },
      {
        _id: 'beverages',
        name: 'Beverages',
        description: 'Drinks and refreshments',
        isActive: true,
      },
      {
        _id: 'salads',
        name: 'Salads',
        description: 'Fresh and healthy salads',
        isActive: true,
      },
      {
        _id: 'soups',
        name: 'Soups',
        description: 'Hot and cold soups',
        isActive: true,
      },
      {
        _id: 'breakfast',
        name: 'Breakfast',
        description: 'Morning meals',
        isActive: true,
      },
      {
        _id: 'pasta',
        name: 'Pasta',
        description: 'Pasta dishes',
        isActive: true,
      },
      {
        _id: 'seafood',
        name: 'Seafood',
        description: 'Fish and shellfish dishes',
        isActive: true,
      },
      {
        _id: 'vegetarian',
        name: 'Vegetarian',
        description: 'Meat-free dishes',
        isActive: true,
      },
    ];
  }

  loadRecipe(id: string): void {
    this.recipeService.getRecipeById(id).subscribe({
      next: (recipe) => {
        this.populateForm(recipe);
      },
      error: () => {
        this.snackBar.open('Recipe not found', 'Close', { duration: 3000 });
        this.router.navigate(['/my-recipes']);
      },
    });
  }

  populateForm(recipe: Recipe): void {
    this.recipeForm.patchValue({
      title: recipe.title,
      description: recipe.description,
      category: recipe.category._id,
      cookingTime: recipe.cookingTime,
      servings: recipe.servings,
      difficulty: recipe.difficulty
    });

    this.selectedTags = [...recipe.tags];

    // Populate ingredients
    this.ingredients.clear();
    recipe.ingredients.forEach((ingredient) => {
      this.ingredients.push(
        this.fb.group({
          name: [ingredient.name, [Validators.required]],
          quantity: [ingredient.quantity, [Validators.required]],
          unit: [ingredient.unit, [Validators.required]],
        })
      );
    });

    // Populate steps
    this.steps.clear();
    recipe.steps.forEach((step) => {
      this.steps.push(
        this.fb.group({
          stepNumber: [step.stepNumber, [Validators.required]],
          instruction: [step.instruction, [Validators.required]],
          duration: [step.duration || ''],
        })
      );
    });
  }

  onFileSelect(event: any): void {
    const files = Array.from(event.target.files) as File[];
    this.selectedFiles = [...this.selectedFiles, ...files];
    
    // Generate preview URLs
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.previewUrls.push(e.target.result);
      };
      reader.readAsDataURL(file);
    });
  }

  removeImage(index: number): void {
    this.selectedFiles.splice(index, 1);
    this.previewUrls.splice(index, 1);
  }

  toggleTag(tag: string): void {
    const index = this.selectedTags.indexOf(tag);
    if (index >= 0) {
      this.selectedTags.splice(index, 1);
    } else {
      this.selectedTags.push(tag);
    }
  }

  onSubmit(): void {
    this.formSubmitted = true;

    if (this.recipeForm.valid && this.selectedTags.length > 0) {
      this.isLoading = true;

      const payload = {
        ...this.recipeForm.value,
        tags: this.selectedTags,
        category: this.recipeForm.value.category,
      };

      const request = this.isEditMode
        ? this.recipeService.updateRecipe(this.recipeId!, payload)
        : this.recipeService.createRecipe(payload);

      request.subscribe({
        next: () => {
          const message = this.isEditMode
            ? 'Recipe updated successfully!'
            : 'Recipe created successfully!';
          this.snackBar.open(message, 'Close', { duration: 3000 });
          this.router.navigate(['/my-recipes']);
        },
        error: (error) => {
          this.snackBar.open(
            error.error.message || 'Failed to save recipe',
            'Close',
            { duration: 3000 }
          );
          this.isLoading = false;
        }
      });
    } else {
      // Handle form validation errors
      this.snackBar.open('Please fill all required fields and select at least one tag', 'Close', { duration: 3000 });
    }
  }
}