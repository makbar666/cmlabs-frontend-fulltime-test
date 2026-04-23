# Meal App Vue 3 by Akbar

A responsive Vue 3 meal explorer app built with TheMealDB API.

## Stack

- Vue 3 + Vite
- Vue Router
- Composition API (`<script setup>`)
- Tailwind CSS

## Features

- Ingredients page with real-time ingredient search
- Ingredient detail page with meals list + meal search
- Meal detail page with instructions, parsed recipe items, and YouTube embed
- Loading, empty, and error states on each page

## API Used

- `GET https://www.themealdb.com/api/json/v1/1/list.php?i=list`
- `GET https://www.themealdb.com/api/json/v1/1/filter.php?i={ingredient-name}`
- `GET https://www.themealdb.com/api/json/v1/1/lookup.php?i={meal-id}`

## Run Locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Live Demo

Access the app here:
`https://meal-app-vue-by-akbar.netlify.app/ingredients`
