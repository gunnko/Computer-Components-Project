# Computer Components - Frontend

React + Vite + Material UI storefront for a computer parts shop.
The Spring Boot backend must be running on `http://localhost:8080`.

## Setup

```
npm install
npm run dev
```

The app opens at `http://localhost:5173` (the backend CORS rule expects this address).

## Environment variables

`.env` holds the backend URL and the Firebase web app settings.
See `.env.example` for an empty template.

## Pages

- `/` product list (categories, search, sorting)
- `/product/:id` product details and questions & answers
- `/cart` cart and checkout
- `/orders` order history (login required)
- `/login` log in, sign up and password reset
- `/admin` admin panel: add products, update stock, answer questions (ADMIN only)

## Folder structure

```
src/
  api/         fetch wrapper (adds the token, reads error messages)
  components/  Header, ProductCard, ProductImage, RequireAuth, RequireAdmin
  context/     AuthContext (Firebase + backend user), CartContext
  pages/       one file per page
  services/    functions that call the backend endpoints
  utils/       category labels, price/date formatting, error messages
```

## Admin account

Sign up on the site first, then run this in PostgreSQL:

```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'you@example.com';
```
