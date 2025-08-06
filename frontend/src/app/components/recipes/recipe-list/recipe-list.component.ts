import { Component, OnInit } from '@angular/core';
import { PageEvent } from '@angular/material/paginator';
import { RecipeService } from '../../../services/recipe.service';
import { CategoryService } from '../../../services/category.service';
import { Recipe, Category } from '../../../models';
@Component({
  selector: 'app-recipe-list',
  templateUrl: './recipe-list.component.html',
  styleUrls: ['./recipe-list.component.scss']
})
export class RecipeListComponent implements OnInit {
  recipes: Recipe[] = [];
  categories: Category[] = [];
  isLoading = false;
  
  // Pagination
  currentPage = 1;
  pageSize = 12;
  totalRecipes = 0;
  
  // Filters
  filters = {
    category: '',
    tags: '',
    difficulty: '',
    search: '',
    sort: 'newest'
  };
  
  availableTags = ['traditional', 'sweet', 'spicy', 'vegan', 'vegetarian', 'gluten-free', 'dairy-free', 'quick', 'healthy'];
  availableDifficulties = ['easy', 'medium', 'hard'];
  sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'rating', label: 'Highest Rated' },
    { value: 'popular', label: 'Most Popular' }
  ];

  constructor(
    private recipeService: RecipeService,
    private categoryService: CategoryService
  ) {}

  ngOnInit(): void {
    this.loadCategories();
    this.loadRecipes();
  }

  loadCategories(): void {
    this.categoryService.getCategories().subscribe({
      next: (categories) => {
        this.categories = categories;
      }
    });
  }

  loadRecipes(): void {
    this.isLoading = true;
    
    const requestFilters = {
      page: this.currentPage,
      limit: this.pageSize,
      ...this.filters
    };

    // Remove empty filters
    Object.keys(requestFilters).forEach(key => {
      if (requestFilters[key as keyof typeof requestFilters] === '') {
        delete requestFilters[key as keyof typeof requestFilters];
      }
    });

    this.recipeService.getRecipes(requestFilters).subscribe({
      next: (response) => {
        this.recipes = response.recipes;
        this.totalRecipes = response.totalRecipes;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.loadRecipes();
  }

  onFilterChange(): void {
    this.currentPage = 1;
    this.loadRecipes();
  }

  clearFilters(): void {
    this.filters = {
      category: '',
      tags: '',
      difficulty: '',
      search: '',
      sort: 'newest'
    };
    this.currentPage = 1;
    this.loadRecipes();
  }
}