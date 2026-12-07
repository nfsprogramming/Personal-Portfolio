# Personal Portfolio

A full-stack personal portfolio web application built with Node.js, Express, and MongoDB (via Mongoose), serving a responsive static frontend with dynamic project loading and contact form persistence, configured for local execution and Vercel serverless deployment.

## Features

- **Responsive Single-Page Portfolio** ([public/index.html](public/index.html), [public/style.css](public/style.css)): Sticky navigation bar (`About`, `Skills`, `Projects`, `Contact`), focus-visible keyboard outlines, and reduced-motion support.
- **Projects Showcase API (`GET /api/projects`)** ([server.js](server.js)): Fetches projects ordered newest-first from MongoDB, automatically seeds three sample projects on first database connection if the collection is empty, and falls back to built-in seed data when `MONGODB_URI` is unset or unreachable.
- **Contact Form API (`POST /api/contact`)** ([server.js](server.js), [public/app.js](public/app.js)): Submits messages via `fetch`, escapes rendered project HTML to prevent XSS, validates required fields and email format server-side (`400` on invalid input, `503` if MongoDB is disconnected), and stores messages in MongoDB (`Message` schema).
- **Vercel Deployment Ready** ([vercel.json](vercel.json)): Exports the Express `app` for `@vercel/node` while guarding `app.listen(...)` behind `require.main === module` for local runs.

## Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript, Google Fonts (`Fraunces`, `Outfit`)
- **Backend:** Node.js (`>=18`), Express (`^4.19.2`), dotenv (`^16.4.5`)
- **Database:** MongoDB with Mongoose (`^8.5.1`)
- **Deployment & Releases:** Vercel (`@vercel/node`), GitHub Actions ([.github/workflows/release.yml](.github/workflows/release.yml))

## Prerequisites

- [Node.js](https://nodejs.org/) `>= 18` (required by `engines.node` in [package.json](package.json) and `node --watch` in `npm run dev`)
- npm (bundled with Node.js)
- MongoDB connection URI (e.g. MongoDB Atlas) — optional for viewing the UI and fallback projects, required for persisting projects and contact submissions

## Installation

```bash
git clone https://github.com/nfsprogramming/Personal-Portfolio.git
cd Personal-Portfolio
npm install
```

## Configuration

Create a local `.env` file from [.env.example](.env.example):

```bash
cp .env.example .env
```

Environment variables:

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `MONGODB_URI` | No (required for DB writes) | — | MongoDB connection URI. When unset or unreachable, `/api/projects` serves fallback seed data and `/api/contact` returns HTTP `503`. |
| `PORT` | No | `3000` | HTTP port used when running `server.js` directly. |

To customize portfolio content, update the placeholder copy (`Your Name`, social links) in [public/index.html](public/index.html) and the default `seed` project array in [server.js](server.js).

## Usage

Run locally with auto-reload during development:

```bash
npm run dev
```

Or start the server normally:

```bash
npm start
```

Then open `http://localhost:3000`.

### API Reference

| Method & Path | Request Body | Responses |
| --- | --- | --- |
| `GET /api/projects` | — | `200` JSON array of projects (`title`, `description`, `tech`, `link`, `createdAt`) from MongoDB or fallback seed data. |
| `POST /api/contact` | `{ "name": string, "email": string, "message": string }` | `201` `{"ok":true}` when saved; `400` on missing fields or invalid email; `503` if MongoDB is not connected. |

Schema constraints in [server.js](server.js): `name` max 80 chars, `email` max 120 chars, `message` max 2000 chars.

## Project Structure

```text
.
├── .github/
│   └── workflows/
│       └── release.yml    # Tag-triggered GitHub Release packaging workflow
├── public/
│   ├── app.js             # Client-side project loader and contact form handler
│   ├── index.html         # Single-page portfolio markup
│   └── style.css          # Responsive theme and layout styles
├── .env.example           # Environment variable template
├── .gitignore             # Ignored dependencies, env files, builds, and OS/IDE files
├── LICENSE                # MIT License
├── package-lock.json      # Locked dependency tree
├── package.json           # Project metadata, scripts, and dependencies
├── README.md              # Project documentation
├── server.js              # Express server, Mongoose models, and API routes
└── vercel.json            # Vercel serverless routing configuration
```

## Testing

No automated test suite is configured in [package.json](package.json). You can verify syntax and runtime endpoints locally with:

```bash
node --check server.js
node --check public/app.js
npm start
```

With the server running, `GET /`, `GET /api/projects`, and `POST /api/contact` can be verified against `http://localhost:3000`.

## Build & Deployment

No compilation or bundling step is needed; Express serves the static assets in `public/` directly.

### Deploy to Vercel

1. Push the repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/).
3. Configure the `MONGODB_URI` environment variable in Vercel project settings.
4. Allow network access from Vercel in MongoDB Atlas (for example, `0.0.0.0/0` if required by Atlas serverless connectivity) and deploy.

## Download / Releases

Pre-packaged application archives and SHA-256 checksums are published on [GitHub Releases](https://github.com/nfsprogramming/Personal-Portfolio/releases).

## Limitations

- Contact form submissions fail with HTTP `503` unless `MONGODB_URI` points to a reachable MongoDB instance.
- No authentication, admin interface, rate limiting, or CAPTCHA is implemented on `POST /api/contact`.
- [public/index.html](public/index.html) ships with template placeholders (`Your Name`, `yourusername`) until customized.

## Contributing

Contributions are welcome:

1. Fork the repository and create a feature branch.
2. Make focused changes and verify syntax (`node --check server.js` and `node --check public/app.js`) plus local runtime behavior (`npm start`).
3. Open a pull request describing the change and how it was verified.

## License

Licensed under the [MIT License](LICENSE).
