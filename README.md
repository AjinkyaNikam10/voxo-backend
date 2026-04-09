# Socially — Backend API

A clean, beginner-friendly Node.js/Express REST API for the Socially social media app.

---

## Folder Structure

```
socially-backend/
│
├── config/
│   ├── db.js              ← MongoDB connection
│   └── cloudinary.js      ← Image upload setup
│
├── controllers/
│   ├── authController.js  ← Signup / login logic
│   ├── postController.js  ← Post CRUD + likes
│   └── userController.js  ← User profile logic
│
├── middleware/
│   ├── auth.js            ← JWT token verification
│   └── errorHandler.js    ← Global error formatting
│
├── models/
│   ├── User.js            ← User database schema
│   └── Post.js            ← Post database schema
│
├── routes/
│   ├── authRoutes.js      ← /api/signup  /api/login
│   ├── postRoutes.js      ← /api/posts
│   └── userRoutes.js      ← /api/users
│
├── utils/
│   └── generateToken.js   ← JWT generator helper
│
├── .env.example           ← Template for your secrets
├── .gitignore
├── package.json
└── server.js              ← App entry point
```

---

## Setup Guide (Step by Step)

### Step 1 — Install Node.js

Download from https://nodejs.org (choose the LTS version).
Verify: `node --version` should print `v18.x.x` or higher.

---

### Step 2 — Clone / Download this project

```bash
# If you have Git:
git clone <your-repo-url>
cd socially-backend

# Or just download the ZIP and unzip it, then open a terminal in the folder
```

---

### Step 3 — Install dependencies

```bash
npm install
```

This reads `package.json` and installs all required packages into `node_modules/`.

---

### Step 4 — Create your `.env` file

Copy the example file:
```bash
cp .env.example .env
```

Now open `.env` in a text editor and fill in your values (see the three services below).

---

### Step 5 — Set up MongoDB Atlas (free)

1. Go to https://cloud.mongodb.com and create a free account
2. Create a new **free cluster** (M0 tier)
3. Click **Connect → Drivers** and copy the connection string
4. It looks like: `mongodb+srv://user:password@cluster0.xxxxx.mongodb.net/`
5. Add your database name at the end: `...mongodb.net/socially`
6. Paste it into `.env` as `MONGO_URI`

> **Tip:** In MongoDB Atlas → Network Access, add `0.0.0.0/0` to allow connections from anywhere (fine for development).

---

### Step 6 — Set up Cloudinary (free, for image uploads)

1. Go to https://cloudinary.com and create a free account
2. On your Dashboard, you'll see **Cloud Name**, **API Key**, and **API Secret**
3. Copy all three into your `.env` file

---

### Step 7 — Run the server

```bash
# Development mode (auto-restarts when you save files)
npm run dev

# Production mode
npm start
```

You should see:
```
✅ MongoDB connected: cluster0.xxxxx.mongodb.net
╔═══════════════════════════════════════╗
║      Socially API — Running           ║
║      http://localhost:5000            ║
╚═══════════════════════════════════════╝
```

---

## API Reference

Base URL: `http://localhost:5000/api`

### Authentication

| Method | Endpoint  | Auth? | Body                              | Description        |
|--------|-----------|-------|-----------------------------------|--------------------|
| POST   | /signup   | No    | `{username, email, password}`     | Create an account  |
| POST   | /login    | No    | `{email, password}`               | Log in             |
| GET    | /me       | Yes   | —                                 | Get my profile     |

### Posts

| Method | Endpoint              | Auth? | Body / Params              | Description              |
|--------|-----------------------|-------|----------------------------|--------------------------|
| GET    | /posts                | No    | `?page=1&limit=20`         | Get feed (all posts)     |
| GET    | /posts/:id            | No    | —                          | Get single post          |
| GET    | /posts/user/:userId   | No    | `?page=1&limit=12`         | Get posts by user        |
| POST   | /posts                | Yes   | `{content}` + image file   | Create a post            |
| PUT    | /posts/:id/like       | Yes   | —                          | Like / unlike a post     |
| DELETE | /posts/:id            | Yes   | —                          | Delete your own post     |

### Users

| Method | Endpoint    | Auth? | Body                             | Description           |
|--------|-------------|-------|----------------------------------|-----------------------|
| GET    | /users/:id  | No    | —                                | Get a user's profile  |
| PUT    | /users/me   | Yes   | `{bio}` + optional avatar file   | Update your profile   |

---

### How to send an authenticated request

After login, you get a `token` in the response. Send it in every protected request:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

### How to upload an image (create post)

Use `multipart/form-data` (not JSON) and include a field named `image`:

```bash
# Example with curl:
curl -X POST http://localhost:5000/api/posts \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "content=Hello world!" \
  -F "image=@/path/to/photo.jpg"
```

---

## Connecting to the Frontend

In your frontend (`socially.html`), replace the demo `createPost` function with a real fetch call:

```javascript
// Login
const response = await fetch("http://localhost:5000/api/login", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email, password })
});
const { data } = await response.json();
localStorage.setItem("token", data.token);

// Create a post (with optional image)
const form = new FormData();
form.append("content", "Hello from the real app!");
form.append("image", imageFile); // optional

const res = await fetch("http://localhost:5000/api/posts", {
  method: "POST",
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
  body: form
});

// Fetch feed
const feed = await fetch("http://localhost:5000/api/posts");
const { data } = await feed.json();
// data.posts is your array of post objects
```

---

## Deploying to the Internet

The easiest free options:

| Platform | Steps |
|----------|-------|
| **Render** | Push to GitHub → New Web Service → pick repo → add env vars → Deploy |
| **Railway** | New Project → Deploy from GitHub → add env vars |

Both will give you a public URL like `https://socially-api.onrender.com`.

---

## Common Errors & Fixes

| Error | Cause | Fix |
|-------|-------|-----|
| `MongoDB connection failed` | Wrong MONGO_URI | Double-check the Atlas connection string and password |
| `Route not found` | Wrong URL | Check spelling, e.g. `/api/posts` not `/posts` |
| `Not authorized` | Missing/expired token | Log in again, use the new token |
| `Cast to ObjectId failed` | Invalid post/user ID | Make sure the ID in the URL is a valid MongoDB ID |
| `Only image files allowed` | Wrong file type | Upload only JPG, PNG, GIF, or WebP |
