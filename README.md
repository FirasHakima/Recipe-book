# Recipe Book

Search recipes by name **or by an ingredient you already have**, scale servings, save favorites, add a recipe, and build a shopping list.
Stack: React 19, Vite, React Router 7, Tailwind CSS 4, react-hook-form + zod, json-server (REST API).

## Run
```bash
npm install
npm run api   # terminal 1 -> http://localhost:3001
npm run dev   # terminal 2 -> http://localhost:5173
```

## Architecture
```
src/
  components/ui/        Button, Card, Badge, Input, Textarea, Select, SearchBar, FavoriteButton, Toast
  components/recipes/   RecipeCard, CategoryFilter, ServingsStepper
  components/layout/    Layout (Outlet), Navbar
  pages/                RecipesPage, RecipeDetailsPage, CreateRecipePage, ShoppingPage, NotFoundPage
  hooks/                useFetch, useDebounce, useDocumentTitle   (custom hooks)
  context/              ShoppingContext, ToastContext             (global state)
  services/             http, recipeService, shoppingService      (ALL API calls)
  utils/ingredients.js  parse "200 g flour", scale quantities, format
  data/categories.js    static lists
```
Rule: pages orchestrate, components display, hooks hold reusable logic, services talk to the API. No component calls `fetch`.

## Exam criteria -> where to find it
| Criterion | Where / what to explain |
|---|---|
| Architecture (1) | the folders above; services isolate the API |
| Reusable components, props, composition (3) | `Button`/`Card`/`Badge` take variant/className/children. `RecipeCard` = `Card` + `Badge` + `FavoriteButton` + `Button`. `SearchBar` = `Input` + icon. `Section` (details page) wraps any children. `Layout` uses `<Outlet/>` |
| Parent <-> child communication (2) | down: `RecipeCard` receives title, time, favorite... up: `onOpen`, `onToggleFavorite`, `CategoryFilter.onChange`, `ServingsStepper.onChange`, `Toast.onClose`. `ServingsStepper` is a controlled component: the parent owns `chosenServings` |
| Hooks (3) | `useState` (filters, servings), `useEffect` (autofocus, useFetch, Toast timer, ShoppingContext load), `useRef` (focus search), `useMemo` (filtered list), `useCallback` (stable fetchers/context functions), `useContext` (`useShopping`, `useToast`), custom: `useFetch`, `useDebounce`, `useDocumentTitle` |
| React Router (2) | `/recipes`, `/recipes/new` (declared before `/recipes/:id`), `/recipes/:id` (`useParams`), `/shopping`, `*` -> 404; `NavLink`, `useNavigate`, `Navigate` redirect, nested `Layout` |
| Form + validation (2) | `CreateRecipePage`: react-hook-form + zod. title >= 3, category required, time/servings numbers (coerced), description >= 10, ingredients >= 2 lines, steps >= 1 line (custom `refine` using `parseIngredients`) |
| REST API (1) | read: `GET /recipes`, `/recipes/:id`, `/shopping`. write: `POST /recipes`, `PATCH /recipes/:id` (favorite), `DELETE /recipes/:id`, `POST/PATCH/DELETE /shopping` |
| UI / UX (2) | design tokens in `index.css`, responsive grids, loading / error + "Try again" / empty states, toasts, two-step delete confirmation, focus styles, `aria-pressed`, `aria-live` result count, labelled inputs |

## Features worth demoing
1. Type `lemon` in search: finds "Pasta al limone" by ingredient (debounced, `useMemo`).
2. Open a recipe, change servings: quantities rescale (`scaleQuantity`).
3. "Add to shopping list" adds the **scaled** ingredients; the navbar counter updates (context).
4. Add a recipe with `200 g flour` lines: validation errors, then it appears in the list.
5. Favorite toggle (PATCH), delete with confirmation (DELETE).

## Likely questions
1. **Why `useCallback` around `fetchRecipe`?** `useFetch` re-runs when `fetcher` changes; a new function each render would loop forever.
2. **Why does `useFetch` abort?** Cleanup cancels the in-flight request when the component unmounts or the id changes, so stale data never lands.
3. **Why a context for the shopping list?** Three distant places need it (navbar counter, recipe page, shopping page); context avoids prop drilling.
4. **Why `chosenServings` starts as `null`?** The value is derived (`chosenServings ?? recipe.servings`) so no effect is needed to copy fetched data into state.
5. **Controlled vs uncontrolled?** Search and servings are controlled (`useState`); the form is uncontrolled through `register`.
6. **Why `z.coerce.number()`?** HTML inputs return strings; coerce converts before validating.
7. **Why is `/recipes/new` before `/recipes/:id`?** So "new" is not read as an id.
8. **Why services?** Changing the API URL or shape touches one folder, not every component.
