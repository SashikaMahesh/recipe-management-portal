import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { MatChipInputEvent } from '@angular/material/chips';
import { RecipeService } from '../../../services/recipe.service';
import { CategoryService } from '../../../services/category.service';
import { Recipe, Category } from '../../../models';

@Component({
  selector: 'app-recipe-form',
  templateUrl: './recipe-form.component.html',
  styleUrls: ['./recipe-form.component.scss']
})
export class RecipeFormComponent implements OnInit {
  recipeForm!: FormGroup;
  categories: Category[] = [];
  isEditMode = false;
  recipeId: string | null = null;
  isLoading = false;
  selectedFiles: File[] = [];
  previewUrls: string[] = [];
  
  readonly separatorKeysCodes = [ENTER, COMMA] as const;
  availableTags = ['traditional', 'sweet', 'spicy', 'vegan', 'vegetarian', 'gluten-free', 'dairy-free', 'quick', 'healthy'];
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
      steps: this.fb.array([this.createStepForm()])
    });
  }

  createIngredientForm(): FormGroup {
    return this.fb.group({
      name: ['', [Validators.required]],
      quantity: ['', [Validators.required]],
      unit: ['', [Validators.required]]
    });
  }

  createStepForm(): FormGroup {
    return this.fb.group({
      stepNumber: [1, [Validators.required]],
      instruction: ['', [Validators.required]],
      duration: ['']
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
        this.categories = categories;
      }
    });
  }

  loadRecipe(id: string): void {
    this.recipeService.getRecipeById(id).subscribe({
      next: (recipe) => {
        this.populateForm(recipe);
      },
      error: () => {
        this.snackBar.open('Recipe not found', 'Close', { duration: 3000 });
        this.router.navigate(['/my-recipes']);
      }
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
    recipe.ingredients.forEach(ingredient => {
      this.ingredients.push(this.fb.group({
        name: [ingredient.name, [Validators.required]],
        quantity: [ingredient.quantity, [Validators.required]],
        unit: [ingredient.unit, [Validators.required]]
      }));
    });

    // Populate steps
    this.steps.clear();
    recipe.steps.forEach(step => {
      this.steps.push(this.fb.group({
        stepNumber: [step.stepNumber, [Validators.required]],
        instruction: [step.instruction, [Validators.required]],
        duration: [step.duration || '']
      }));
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

  addTag(event: MatChipInputEvent): void {
    const value = (event.value || '').trim().toLowerCase();
    
    if (value && !this.selectedTags.includes(value)) {
      this.selectedTags.push(value);
    }
    
    event.chipInput!.clear();
  }

  removeTag(tag: string): void {
    const index = this.selectedTags.indexOf(tag);
    if (index >= 0) {
      this.selectedTags.splice(index, 1);
    }
  }

  onSubmit(): void {
    if (this.recipeForm.valid) {
      this.isLoading = true;
      
      const formData = new FormData();
      
      // Add form fields
      Object.keys(this.recipeForm.value).forEach(key => {
        if (key === 'ingredients' || key === 'steps') {
          formData.append(key, JSON.stringify(this.recipeForm.value[key]));
        } else {
          formData.append(key, this.recipeForm.value[key]);
        }
      });
      
      // Add tags
      formData.append('tags', JSON.stringify(this.selectedTags));
      
      // Add images
      this.selectedFiles.forEach(file => {
        formData.append('images', file);
      });

      const request = this.isEditMode 
        ? this.recipeService.updateRecipe(this.recipeId!, formData)
        : this.recipeService.createRecipe(formData);

      request.subscribe({
        next: () => {
          const message = this.isEditMode ? 'Recipe updated successfully!' : 'Recipe created successfully!';
          this.snackBar.open(message, 'Close', { duration: 3000 });
          this.router.navigate(['/my-recipes']);
        },
        error: (error) => {
          this.snackBar.open(error.error.message || 'Failed to save recipe', 'Close', { duration: 3000 });
          this.isLoading = false;
        }
      });
    }
  }
}