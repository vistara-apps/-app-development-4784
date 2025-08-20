# PhotoQuote AI

Generate professional estimates from job site photos in minutes using AI-powered analysis.

## 🚀 Quick Start with Docker

### Using Docker Compose (Recommended)

```bash
# Clone the repository
git clone <repository-url>
cd photoquote-ai

# Build and run with Docker Compose
docker-compose up --build

# Access the application
open http://localhost:3000
```

### Using Docker Build

```bash
# Build the Docker image
docker build -t photoquote-ai .

# Run the container
docker run -p 3000:80 photoquote-ai

# Access the application
open http://localhost:3000
```

## 🛠 Development Setup

### Prerequisites

- Node.js 18+ and npm
- Supabase account (for backend services)
- OpenRouter API key (for AI analysis)

### Installation

1. Clone the repository and install dependencies:

```bash
npm install
```

2. Set up environment variables:

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

Required environment variables:
- `VITE_SUPABASE_URL` - Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Your Supabase anon key
- `VITE_OPENAI_API_KEY` - Your OpenRouter API key

3. Start development server:

```bash
npm run dev
```

## 📦 Production Deployment

### Build for Production

```bash
npm run build
```

### Docker Production Build

The Dockerfile uses a multi-stage build for optimized production images:

1. **Build stage**: Installs dependencies and builds the React app
2. **Production stage**: Serves the built app with Nginx

Key features:
- Optimized for production with Nginx
- Health checks included
- Security headers configured
- Gzip compression enabled
- Static asset caching

### Environment Variables in Production

Set these environment variables in your production environment:

```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_OPENAI_API_KEY=your-openrouter-api-key
```

## 🎯 Features

- 📸 **AI Photo Analysis** - Upload job site photos and get automatic material and labor estimates
- 📄 **Professional Estimates** - Generate branded PDF quotes with your company logo
- 📧 **Client Communication** - Send estimates directly to clients and track their status
- 📊 **Project Management** - Organize and track multiple projects in one dashboard
- 🎨 **Custom Branding** - Add your company logo and information to estimates

## 🏗 Architecture

- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Auth + Storage)
- **AI**: OpenAI GPT-4 Vision (via OpenRouter)
- **PDF Generation**: jsPDF
- **Deployment**: Docker + Nginx

## 📊 Database Setup

Create the following tables in your Supabase database:

```sql
-- Users table
CREATE TABLE users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id),
  email TEXT NOT NULL,
  company_name TEXT,
  logo_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Projects table
CREATE TABLE projects (
  project_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(user_id),
  client_name TEXT NOT NULL,
  client_email TEXT,
  job_site_address TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'draft',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Estimates table
CREATE TABLE estimates (
  estimate_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(project_id),
  estimate_name TEXT NOT NULL,
  materials JSONB,
  labor_hours INTEGER DEFAULT 0,
  labor_cost DECIMAL(10,2) DEFAULT 0,
  total_cost DECIMAL(10,2) DEFAULT 0,
  ai_analysis JSONB,
  status TEXT DEFAULT 'draft',
  sent_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE estimates ENABLE ROW LEVEL SECURITY;

-- Create policies (see full setup in README)
```

### Storage Setup

Create storage buckets in Supabase:

```sql
-- Create storage buckets
INSERT INTO storage.buckets (id, name, public) VALUES ('project-images', 'project-images', true);
INSERT INTO storage.buckets (id, name, public) VALUES ('user-assets', 'user-assets', true);
```

## 🔧 Docker Configuration

### Dockerfile Features

- **Multi-stage build** for optimized image size
- **Nginx** for production serving
- **Health checks** for container monitoring
- **Security headers** configured
- **Gzip compression** enabled
- **Static asset caching** optimized

### Docker Compose Services

- `photoquote-ai`: Main application container
- `nginx-proxy`: Optional reverse proxy (use with `--profile proxy`)

## 🚦 Health Checks

The application includes health checks at `/health` endpoint for monitoring and load balancer integration.

## 📝 License

MIT License - see LICENSE file for details.