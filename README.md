Recipe Management System

A full-stack recipe management application built with the MEAN stack (MongoDB, Express.js, Angular, Node.js) featuring user authentication, admin review system, and advanced search capabilities.
![alt text](<Screen1.png>)

Features

🔐 Authentication System

User registration and login with JWT tokens
Role-based access control (user/admin)
Protected routes and API endpoints
Password hashing for security

📝 Recipe Management

Create, edit, and delete personal recipes
Multiple image upload support per recipe
Detailed ingredient list with quantities and units
Step-by-step cooking instructions
Recipe categorization and tagging system

👨‍💼 Admin Review System

All new recipes go to "pending" status
Admin dashboard to review and approve/reject recipes
Only approved recipes are visible to public
Admin comments on recipe reviews

⭐ Rating & Review System

5-star rating system for recipes
Users can leave comments with ratings
Automatic average rating calculation
Review display on recipe detail pages

🔍 Advanced Search & Filtering

Text search across recipe titles, descriptions, and tags
Filter by category, tags, and difficulty level
Sort by newest, highest rated, or most popular
Pagination for better performance

🎨 Modern UI with Angular Material

Responsive design that works on all devices
Clean, professional interface
Intuitive navigation and user experience

Tech Stack

Frontend: Angular 15+ with Angular Material
Backend: Node.js with Express.js
Database: MongoDB with Mongoose ODM
Authentication: JWT (JSON Web Tokens)
File Upload: Multer
Styling: Angular Material + Custom CSS

Database Structure
Collections:

Users: Authentication and profile data
Recipes: Complete recipe information with relationships
Categories: Food categories for organization
Ratings: User ratings and reviews

Key Features:

Proper indexing for search and performance
Data relationships and referential integrity
Validation schemas for data consistency

Prerequisites
Before you begin, ensure you have the following installed:

Node.js (v14 or higher)
MongoDB (v4.4 or higher)
Angular CLI (v15 or higher)
npm or yarn package manager