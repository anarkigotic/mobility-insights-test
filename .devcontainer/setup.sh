#!/bin/bash
set -e

echo "🚀 Setting up development environment..."

# Configurar pnpm para el usuario admin (si no está configurado)
if ! command -v pnpm &> /dev/null || [ -z "$PNPM_HOME" ]; then
  echo "⚙️  Configuring pnpm..."
  pnpm setup || true
  eval "$(pnpm env --shell bash)" || true
fi

# Ajustar permisos del workspace si es necesario (usuario admin)
if [ -w /workspace ]; then
  echo "✅ Workspace permissions OK"
else
  echo "⚠️  Adjusting workspace permissions..."
  sudo chown -R admin:admin /workspace 2>/dev/null || true
fi

# Wait for PostgreSQL to be ready
echo "⏳ Waiting for PostgreSQL to be ready..."
until pg_isready -h db -U postgres -d mobility > /dev/null 2>&1; do
  echo "   PostgreSQL is unavailable - sleeping"
  sleep 2
done
echo "✅ PostgreSQL is ready!"

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
  echo "📦 Installing pnpm dependencies..."
  pnpm install
fi

# Generate Prisma Client
echo "🔧 Generating Prisma Client..."
pnpm prisma generate

# Run migrations
echo "🗄️  Running database migrations..."
pnpm prisma migrate deploy 2>/dev/null || pnpm prisma migrate dev --name init

echo "✅ Setup complete! You can now run 'pnpm run start:dev'"

