# Star Project - Backend API Setup Guide

Rest API backend for Star project

## Prerequisites

- PHP 8.1 or higher
- Composer
- MySQL or SQLite
- Node.js (optional, for frontend)

## Installation

### 1. Navigate to Backend Directory

```bash
cd d:\laragon\www\star-project\backend
```

### 2. Install PHP Dependencies

```bash
composer install
```

### 3. Setup Environment

Copy the example environment file and generate an app key:

```bash
copy .env.example .env
php artisan key:generate
```

### 4. Configure Database

Edit `.env` file and set your database credentials:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=star_project
DB_USERNAME=root
DB_PASSWORD=
```

### 5. Run Migrations and Seeders

```bash
php artisan migrate
php artisan db:seed RolePermissionSeeder
```

This creates:
- Database tables
- Roles: admin, teacher, user
- Permissions: view classes, create classes, update classes, delete classes
- Demo users:
  - Admin: admin@gmail.com (password: password)
  - Teacher: teacher@gmail.com (password: password)
  - User: user@gmail.com (password: password)

### 6. Generate Passport Tokens

```bash
php artisan passport:install
```

### 7. Start the Development Server

```bash
php artisan serve
```

Server runs at: `http://127.0.0.1:8000`

## API Documentations

Visit this enpoint: `http://127.0.0.1:8000/docs/api` For Open api documentation

### Clear Cache

```bash
php artisan cache:clear
php artisan config:clear
```
