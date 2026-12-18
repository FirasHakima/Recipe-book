# Recipe Book: a social network for food

Cooks sign up, share recipes, like and comment, follow each other, chat in private messages, send recipes to friends, and build a shopping list from any recipe (servings are scaled).
Stack: React 19, Vite, React Router 7, Tailwind CSS 4, react-hook-form + zod, json-server (REST API).

## Run
```
npm install
npm run api
```
then, in a second terminal:
```
npm run dev
```
API: http://localhost:3001 - App: http://localhost:5173

**Demo accounts** (password `password123` for all): `amel@example.com`, `karim@example.com`, `sarra@example.com`.
Open the app in two browsers (or one normal + one private window), sign in as two different users, and chat: messages and comments appear within seconds.

## Features
- **Auth:** sign up (validated, unique email and username), sign in, log out, session kept after refresh, protected pages that bring you back where you wanted to go.
- **Discover:** search by recipe name or ingredient, category filter, "Following" and "Liked" filters.
- **Social:** like recipes, comment (live, delete your own), follow / unfollow, public profile with stats (recipes, followers, following, likes).
- **Messages:** inbox, conversations, near real-time (polling), start a chat from a profile or the list.
- **Share:** copy a recipe link, or send the recipe to another cook as a message with a "View recipe" link.
- **Recipes:** servings scaler, add a recipe (validated form), delete your own recipe (two-step confirmation).
- **Shopping list:** per user, scaled ingredients from any recipe, check items, remove checked.

## Architecture
```
src/
  components/ui/        Button, Card, Badge, Input, Textarea, Select, SearchBar, Avatar, LikeButton, Toast
  components/recipes/   RecipeCard, CategoryFilter, ServingsStepper, CommentSection
  components/layout/    Layout (Outlet), Navbar, ProtectedRoute
  pages/                Recipes, RecipeDetails, CreateRecipe, Profile, Messages, SignIn, SignUp, Shopping, NotFound
  hooks/                useFetch (+polling), useDebounce, useDocumentTitle, useLocalStorage, useLikes, useFollows
  context/              AuthContext, ShoppingContext, ToastContext
  services/             http, authService, userService, recipeService, socialService, messageService, shoppingService
  utils/                ingredients.js (parse / scale), crypto.js (SHA-256)
```
Rule: pages orchestrate, components display, hooks hold reusable logic, services talk to the API. No component calls `fetch`.

Data (db.json): `users`, `recipes` (authorId), `likes`, `comments`, `follows`, `messages`, `shopping` (userId).

## Exam criteria -> where to find it
| Criterion | Where / what to explain |
|---|---|
| Architecture (1) | folders above; services isolate the API; contexts for global state |
| Reusable components, props, composition (3) | `Button`/`Card`/`Badge`/`Avatar` take variant/size/children. `RecipeCard` = `Card` + `Avatar` + `Badge` + `LikeButton` + `Button`. `SearchBar` = `Input` + icon. `Section` wraps any children. `Layout` uses `<Outlet/>` |
| Parent <-> child communication (2) | down: `RecipeCard` gets title, author, likes, liked. up: `onOpen`, `onToggleLike`, `CategoryFilter.onChange`, `ServingsStepper.onChange`, `Toast.onClose`. `CommentSection` gets `recipeId` and manages its own comments |
| Hooks (3) | `useState`, `useEffect` (fetch, timers, scroll chat to bottom), `useRef` (focus search, chat scroll), `useMemo` (filters, conversations, thread), `useCallback` (stable fetchers), `useContext` (`useAuth`, `useToast`, `useShopping`), custom: `useFetch` (with `pollMs`), `useDebounce`, `useDocumentTitle`, `useLocalStorage`, `useLikes`, `useFollows` |
| React Router (2) | `/recipes`, `/recipes/:id`, `/users/:id`, `/signin`, `/signup`, `/messages` and `/messages/:userId`, `/recipes/new`, `/shopping`, `*`. Guarded routes via `ProtectedRoute` (+ `state.from` to return after login), `NavLink`, `useNavigate`, `useParams`, `useLocation`, `Navigate` |
| Forms + validation (2) | sign up (zod: username regex, email, password >= 8, confirmation with `refine`; server errors "email already used" injected with `setError`), sign in, add recipe (ingredients >= 2 lines, steps >= 1) |
| REST API (1) | GET/POST/PATCH/DELETE on recipes, users, likes, comments, follows, messages, shopping |
| UI / UX (2) | design tokens in `index.css`, responsive grids and chat layout (list/thread switch on mobile), loading / error + retry / empty states, toasts, labelled inputs, `aria-pressed`, `aria-live`, focus styles |

## Security note (say it in the defense)
json-server is a demo backend. Passwords are hashed with SHA-256 in the browser so they are never stored in clear text, and user objects never expose the hash to components. A real app would hash on the server with a slow salted algorithm (bcrypt / argon2), issue a session token or JWT, and enforce permissions server-side.

## Likely questions
1. **How does login persist?** `AuthContext` stores the user with `useLocalStorage`; on refresh the state is restored from localStorage.
2. **How do protected routes work?** `ProtectedRoute` renders `<Outlet/>` if there is a user, otherwise `<Navigate to="/signin" state={{ from }}/>`; the sign-in page navigates back to `from`.
3. **How are messages "live"?** `useFetch(fetcher, { pollMs })` re-fetches on an interval; the effect cleanup clears the timer.
4. **Why `where()` instead of `?fromId=1`?** json-server converts numeric-looking query values to numbers, so `?fromId=1` never matches the string id "1". Comparing with `String()` on the client is reliable.
5. **Why `useCallback` around fetchers?** `useFetch` re-runs when `fetcher` changes; a new function every render would loop forever.
6. **Why a context for the shopping list and auth?** Several distant components need them (navbar, pages); it avoids prop drilling. The shopping list remembers its owner so another user never sees it.
7. **Controlled vs uncontrolled?** Search, comment box and chat input are controlled (`useState`); forms use react-hook-form's `register` (uncontrolled).
8. **Why is `/recipes/new` declared before `/recipes/:id`?** So "new" is not read as an id.
