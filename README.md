# The Farm

## Description

The Farm is a React-based interactive web application built for The Farm Byron Bay, a sustainable farming and local
artisan community. The application provides visitors with an interactive map-based experience to explore venues, tours,
and local makers at The Farm. It features a comprehensive mapping system with real-time location services, tour booking
capabilities, and detailed information about various venues and makers on the property.

### Third-Party Services & API Requirements

Please view [handover](HANDOVER.md) document for more information on the accounts and API keys required for hosting this web app.

## Features

- **Interactive Map Interface** — Leaflet-powered map with custom markers and overlays
- **Real-time Location Services** — GPS-based user positioning with device orientation support
- **Tour Management** — Browse and view details of available guided tours
- **Venue Discovery** — Explore various venues, shops, and facilities on the farm
- **Maker Profiles** — Learn about local artisans and creators
- **Responsive Design** — Mobile-first design with Bootstrap styling
- **Admin Interface** — Content management capabilities for updating venue information
- **QR Code Generation** — Generate QR codes for locations and venues
- **Dynamic Content** — Rich text editing with TinyMCE integration
- **Progressive Web App** — Offline capabilities and mobile app-like experience

## Installation

1. **Clone the repository**

```shell
git clone <repository-url>
   cd the-farm
```

2. **Install dependencies**

```shell
npm install
```

3. **Set up environment variables**

```shell
cp .env.example .env
```

Configure the following variables in `.env`:

- `VITE_API_URL` - API base URL
- Database connection strings
- Authentication secrets

4. **Set up the database**

```shell
npm run setup:db
```

5. **Generate Prisma client**

```shell
npm run prisma:generate
```

## Usage

**Development Mode:**

```shell
# Start frontend only
npm run dev
```

```shell
# Start both frontend and backend
npm run dev:all
```

**Production Build:**

```shell
npm run build
npm run preview
```

**Server Only:**

```shell
npm run server:dev
npm run server  
```

The application will be available at `http://localhost:5173` (frontend) and the API server will run on the configured
port.

## Configuration

**Environment Variables:**

- `VITE_API_URL` - Frontend API endpoint
- `DATABASE_URL` - Prisma database connection
- `JWT_SECRET` - Authentication token secret
- `NODE_ENV` - Environment mode (development/production)

**Key Configuration Files:**

- `vite.config.ts` - Vite build configuration
- `tsconfig.json` - TypeScript configuration
- `prisma/schema.prisma` - Database schema
- `netlify.toml` - Netlify deployment settings

## API Reference

The application includes a REST API built with Express.js:

**Base URL:** `/api`

**Main Endpoints:**

- `GET /venues` - Retrieve venue information
- `GET /tours` - Get available tours
- `GET /makers` - Fetch maker profiles
- `POST /auth/login` - User authentication
- `GET /map/markers` - Map marker data

**Authentication:** JWT-based authentication for admin endpoints

## Scripts

- `npm run dev` - Start development server
- `npm run dev:all` - Start both frontend and backend in development
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint code analysis
- `npm run deploy` - Deploy to GitHub Pages
- `npm run deploy:netlify` - Deploy to Netlify
- `npm run server:dev` - Start backend server in development
- `npm run prisma:migrate` - Run database migrations
- `npm run prisma:seed` - Seed database with initial data
- `npm run setup:db` - Initialize database and seed data

## Technologies

**Frontend:**

- React 19.1.0 with TypeScript 5.7.2
- Vite for build tooling
- React Router DOM for navigation
- Bootstrap 5.3.3 for styling
- Leaflet for interactive maps
- DOMPurify for content sanitization

**Backend:**

- Express.js 5.1.0 server
- Prisma ORM for database management
- bcrypt for password hashing
- JWT for authentication
- Joi for validation

**Additional Libraries:**

- Leaflet plugins (draw, fullscreen, rotated markers)
- QR code generation
- HTML truncation utilities
- CORS and rate limiting middleware

## File Structure

```
├── src/
│   ├── components/          # Reusable React components
│   │   ├── navigation/      # Navbar and menu components
│   │   ├── map/            # Map-related components
│   │   └── scripts/        # Utility scripts
│   ├── pages/              # Page components
│   ├── server/             # Express.js backend
│   ├── types/              # TypeScript type definitions
│   ├── utils/              # Utility functions
│   └── config.ts           # Configuration settings
├── prisma/                 # Database schema and migrations
├── public/                 # Static assets
├── netlify/                # Serverless function handlers
└── package.json           # Project dependencies and scripts
```

## License

This project uses the Apache-2.0 License.

## Authors

- **Radius** ([@raditya_miardana](https://github.com/radiusao)) — Navigation components, menu system
- **Moss** ([@mossy-isme](https://github.com/mossy-isme)) — Map utilities, icon management, technical architecture
- **Musa** ([@KingMoses252](https://github.com/KingMoses252)) — Navigation components, UI implementation
- **Mazine** ([@Mazine](https://github.com/Mazine38)) — Additional features and maintenance
- **Dylan** — QA and UX testing

---

*The Farm and The Farm Web App developers acknowledge the Arakwal people of the Bundjalung Nation as the Traditional
Custodians of the land on which The Farm is located. The developers of this web app sit across various lands of
Indigenous peoples of Australia, and wish to pay respect to elders both past and present, and the contributions they
have made to our local culture.*
