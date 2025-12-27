# LandTracker

## Overview

LandTracker is a full-stack web application for managing land records, survey details, and property boundaries. It provides a public-facing interface for landowners to view their properties on an interactive map, and an admin dashboard for managing land records, owners, and boundary data. The application uses geographic polygon data to represent land boundaries and includes overlap detection to prevent conflicting land entries.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript, using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state management and caching
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming (natural/earthy color palette)
- **Mapping**: Leaflet with react-leaflet for interactive map display and polygon rendering
- **Forms**: React Hook Form with Zod validation via @hookform/resolvers

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints defined in shared/routes.ts with Zod schemas for type-safe request/response handling
- **Build Process**: esbuild for server bundling, Vite for client bundling

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: shared/schema.ts contains all table definitions
- **Key Tables**:
  - `owners`: Land owners with name and contact info
  - `lands`: Land records with survey numbers, location data, boundary polygons (JSONB), and owner shares
  - `admins`: Simple admin authentication
- **Migrations**: Drizzle Kit for schema migrations (output to ./migrations)

### Authentication
- Simple username/password authentication for admin portal
- No session management currently implemented (mock token approach)
- Public routes allow landowners to view their properties by owner ID

### Key Design Patterns
- **Shared Types**: TypeScript types and Zod schemas shared between client and server via shared/ directory
- **API Contract**: Routes defined with method, path, input schema, and response schemas in shared/routes.ts
- **Storage Interface**: IStorage interface in server/storage.ts abstracts database operations
- **Path Aliases**: @/ for client/src, @shared/ for shared directory

## External Dependencies

### Database
- **PostgreSQL**: Primary database, connection via DATABASE_URL environment variable
- **Drizzle ORM**: Database toolkit with drizzle-kit for migrations

### UI Libraries
- **Radix UI**: Full suite of accessible component primitives
- **Leaflet**: Interactive mapping with react-leaflet React bindings
- **Lucide React**: Icon library
- **Embla Carousel**: Carousel component
- **CMDK**: Command palette component

### Development Tools
- **Vite**: Frontend build tool with HMR
- **esbuild**: Server-side bundling for production
- **TypeScript**: Type checking across the entire codebase

### Replit-Specific
- **@replit/vite-plugin-runtime-error-modal**: Error overlay in development
- **@replit/vite-plugin-cartographer**: Development tooling
- **@replit/vite-plugin-dev-banner**: Development environment indicator