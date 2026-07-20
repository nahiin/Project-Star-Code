# Star LMS Frontend

## Overview

Star LMS is a React-based Learning Management System frontend designed for authenticated, role-driven administration workflows. The application uses dynamic navigation and route permissions from backend-provided menu data, supports light and dark themes, includes internationalization support, and separates authentication, routing, layout rendering, and data access into clear layers.

This document explains the full application setup and runtime logic at a high level.

## Technology Stack

- React 18 for UI rendering
- React Router v6 for routing and route guards
- Redux Toolkit for global state
- RTK Query for API data fetching and cache management
- Axios interceptor layer for authentication-related requests
- Ant Design for component system and locale integration
- Emotion for styled components
- i18next for localization
- Gulp + Less + PostCSS for theme/style asset generation
- Netlify redirect support for SPA deployment

## Application Architecture

The app is organized into the following major layers:

- Entry and bootstrapping: initializes React, global styles, and service worker behavior
- Root providers: Redux, router, theme switcher, and localization bootstrap
- Layout orchestration: selects authenticated app shell or auth shell
- Routing and guards: separates public and protected routes, with permission checks
- State management: theme and authentication slices plus RTK Query API cache
- Data layer: API slice and domain endpoint modules (classes, sessions, subjects, permissions)
- Auth layer: sign-in/sign-up/sign-out actions, token persistence, and unauthorized handling
- UI composition: dynamic side navigation generated from backend menu payload

## Runtime Flow

## 1. Startup

- The app mounts from the React entry file.
- Global CSS and Ant Design reset styles are loaded.
- Service worker is disabled by default.

## 2. Root Provider Initialization

- Redux store is attached first to make auth/theme/api state globally available.
- Browser routing is initialized.
- ThemeSwitcherProvider loads CSS themes from public assets.
- Localization resources are initialized once from the language module.

## 3. Layout Selection

- Layout selection is driven by auth token and a blank-layout flag.
- Authenticated users receive the full application layout.
- Unauthenticated users receive the auth-only layout.
- Ant Design ConfigProvider receives active theme, locale, and direction values from Redux.

## 4. Route Resolution and Access Control

- Public routes are used for login, registration, and password recovery.
- Protected routes require a valid auth token.
- If token is missing on a protected URL, user is redirected to login with the attempted URL captured as redirect state.
- Permission guard checks route-level required permissions against direct-access permissions derived from backend menu.
- Unauthorized access redirects to a dedicated unauthorized page.

## 5. Feature Rendering

- Routes are lazy-loaded.
- NProgress is used to provide loading feedback during route chunk fetch.
- The layout can switch to blank mode for pages that need full-screen behavior.

## Authentication and Authorization Logic

## Authentication

- Login calls backend auth endpoint through Axios interceptor-backed service.
- On successful login, token, user profile, menu, and permission sets are stored in local storage and Redux.
- Logout clears all auth-related persisted data even if API logout fails.
- Unauthorized API responses clear token and force sign-out state.

## Authorization (RBAC)

- Backend provides a menu structure containing modules and pages.
- Two permission sets are derived:
- Full permissions for general capability checks.
- Direct-access permissions for URL-level access (only menu-visible pages).
- Route guards use these permissions to allow or block page entry.
- This prevents direct URL access to hidden or disallowed pages.

## Navigation Logic

- Base navigation includes dashboard grouping.
- Backend menu data is converted to frontend navigation tree at runtime.
- Only pages marked as menu-visible are rendered in navigation.
- Backend route names are mapped to frontend paths using a route-name map.
- Unmapped route names are redirected to a fallback feature placeholder route with route metadata in query params.

## State Management Model

## Redux Slices

- Theme slice manages visual/UI state: nav type, theme mode, locale, direction, and blank layout.
- Auth slice manages session state: token, user, menu, permissions, loading/message states.

## RTK Query

- Central API slice defines base URL and auth header injection.
- Domain endpoint modules are injected for:
- Classes
- Sessions
- Subjects
- Role-permission associations
- API cache tags are used for invalidation after mutations.
- 401 responses trigger sign-out flow.

## API and Environment Configuration

- API base URL is built from environment variable for all environments.
- Expected environment variable is REACT_APP_API_BASE_URL.
- Effective API endpoint is the configured base URL plus versioned API suffix.

## Styling and Theme Asset Pipeline

- Theme and core Less files are compiled via Gulp tasks.
- Outputs are generated into public CSS assets and app-level CSS.
- Development workflow can run React dev server and Gulp watch process concurrently.

## Internationalization

- i18next is initialized with bundled locale dictionaries.
- Ant Design locale packs are wired to each supported language.
- Initial language is taken from default theme configuration.

## Routing Surface

High-level route groups include:

- Authentication pages
- Dashboard
- Classes
- Sessions
- Subjects
- Roles and permissions
- Unauthorized page
- Feature placeholder for unmapped backend permissions
- Not-found handling for unmatched paths

## Project Structure (Conceptual)

- src/configs: app constants, environment, route and navigation mapping
- src/routes: route tree, protected/public wrappers, permission gate
- src/layouts: authenticated and authentication shells
- src/store: Redux slices, API slice, endpoint modules
- src/auth and src/services: request interception and auth service functions
- src/utils: RBAC helpers and dynamic API menu navigation mapping
- src/views: feature screens and authentication pages
- public/css and src/assets/less: theme assets and styling pipeline

## Setup and Run

## Prerequisites

- Node.js LTS
- npm

## Environment Setup

- Create an environment file from the provided example.
- Set REACT_APP_API_BASE_URL to the backend host URL.

## Install and Start

- Install dependencies.
- Run the React development server.
- Optionally run the combined development command to watch Less/theme assets with Gulp while running the app.

## Build and Deployment

- Production build is generated via the standard React build script.
- Netlify configuration includes SPA redirect behavior so all paths resolve through the client router.

## Scripts Summary

- start: launch React development server
- build: produce production build
- test: run tests
- dev: run React server and Gulp watcher concurrently
- lint and lint:fix: run ESLint checks/fixes
- format: run Prettier formatting

## Operational Notes

- Current route set contains both prefixed app routes and a direct classes route; keep backend route mapping and frontend route config aligned to avoid inconsistent URLs.
- Two request mechanisms are present: Axios interceptor service for auth actions and RTK Query for feature modules.
- Service worker remains disabled by default.

## Maintenance Guidance

- When backend adds a new permission route name, update route-name mapping to point to a real frontend path.
- Keep RBAC flattening logic aligned with backend menu payload shape.
- Keep theme defaults, language resources, and navigation metadata synchronized when adding new modules.

## Current Functional Scope

At a high level, this frontend currently provides:

- Authenticated LMS admin experience
- Dynamic menu rendering based on backend-provided access model
- Permission-aware route access control
- CRUD-oriented data modules for key academic entities
- Theme and locale-ready UI foundation for scaling features
