import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: '/ingredients',
  },
  {
    path: '/ingredients',
    name: 'ingredients',
    component: () => import('../views/IngredientsView.vue'),
  },
  {
    path: '/ingredients/:ingredientName',
    name: 'ingredient-detail',
    component: () => import('../views/IngredientDetailView.vue'),
  },
  {
    path: '/meals/:mealId',
    name: 'meal-detail',
    component: () => import('../views/MealDetailView.vue'),
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/ingredients',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0, behavior: 'smooth' }
  },
})

export default router
