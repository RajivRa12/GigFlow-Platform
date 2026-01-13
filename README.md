# GigFlow - Freelance Marketplace

A modern freelance marketplace platform where clients can post jobs and freelancers can submit bids. Built with React, TypeScript, and Supabase.

## Features

- 🔐 User authentication (register, login, guest access)
- 💼 Post and browse gigs
- 💰 Submit and manage bids
- 💬 Real-time messaging
- 🔔 Notifications system
- ⭐ Reviews and ratings
- 📊 Dashboard analytics
- 👤 User profiles with skills and portfolio

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Supabase account (for backend)

### Installation

```sh
# Clone the repository
git clone <YOUR_GIT_URL>

# Navigate to the project directory
cd your-website-builder-main

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit the .env file with your Supabase credentials
# See .env.example for required variables

# Start the development server
npm run dev
```

The application will be available at `http://localhost:8083`

## Tech Stack

This project is built with:

- **Vite** - Fast build tool and dev server
- **TypeScript** - Type-safe JavaScript
- **React** - UI framework
- **React Router** - Client-side routing
- **shadcn/ui** - Beautiful component library
- **Tailwind CSS** - Utility-first CSS framework
- **Supabase** - Backend as a Service (authentication, database, storage)
- **Tanstack Query** - Data fetching and caching

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Lint code with ESLint

## Project Structure

```
src/
├── components/     # Reusable UI components
├── contexts/       # React contexts (Auth, etc.)
├── hooks/          # Custom React hooks
├── integrations/   # Third-party integrations (Supabase)
├── lib/            # Utility functions
├── pages/          # Page components
└── main.tsx        # Application entry point
```

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key
VITE_SUPABASE_PROJECT_ID=your_project_id
```

## Supabase Setup

To use this application, you'll need to set up a Supabase project:

1. Create a new project at [Supabase](https://supabase.com/)
2. Copy the project URL and publishable key
3. Add the following environment variables to your `.env` file:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
   - `VITE_SUPABASE_PROJECT_ID`
4. Run the database migrations in your Supabase SQL Editor:
   - Execute the migration files in the `supabase/migrations/` folder

### Supabase Authentication Settings

For the best experience with guest login, consider disabling email confirmation in your Supabase project:
1. Go to your Supabase Dashboard
2. Navigate to Authentication → Settings → Email Auth
3. Disable the "Confirm email" option

## Deployment

Build the project for production:

```sh
npm run build
```

The build output will be in the `dist` directory. You can deploy this to any static hosting service like:
- Vercel
- Netlify
- GitHub Pages
- AWS S3
- Cloudflare Pages

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License - feel free to use this project for your own purposes.