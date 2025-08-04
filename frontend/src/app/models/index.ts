export interface User{
    id:string;
    username:string;
    email:string;
    role:'user'|'admin';
    profile?:{
        firstName?:string;
        lastName?:string;
        bio?:string;
        profilePicture?:string;
    };
    isActive:boolean;
    createdAt:Date;
    updatedAt:Date;
}

export interface Category{
    _id:string;
    name:string;
    description?:string;
    image?:string;
    isActive:boolean;
}

export interface Ingredient{
    name:string;
    quantity:string;
    unit:string;
}

export interface Step {
  stepNumber: number;
  instruction: string;
  duration?: number;
}

export interface RecipeImage{
    filename:string;
    originalname:string;
    path:string;
    isPrimary:boolean;
}
export interface Recipe{
    _id:string;
    title:string;
    description:string;
    ingredients:Ingredient[];
    steps:Step[];
    images:RecipeImage[];
    category:Category;
    tags:string[];
    author:User;
    cookingTime:number;
    servings:number;
    difficulty:'easy'|'medium'|'hard';
    status:'pending'|'approved'|'rejected';
    adminReview?:{
        reviewedBy: String;
        reviewDate: Date;
        comments?: string;
    };
    averageRating?: number;
    totalRatings?: number;
    views:number;
    createdAt: Date;
    updatedAt: Date;
}
export interface Rating{
    _id:string;
    recipe:string;
    user:User;
    rating:number;
    comment?:string;
    createdAt:Date;
    updatedAt:Date;
}
export interface AuthResponse{
    token:string;
    user:User;
}
export interface RecipeListResponse {
  recipes: Recipe[];
  currentPage: number;
  totalPages: number;
  totalRecipes: number;
}
export interface RatingListResponse{
    ratings: Rating[];
    currentPage: number;
    totalPages: number;
    totalRatings: number;
}