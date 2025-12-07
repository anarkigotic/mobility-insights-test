FROM node:22-slim

# Instalar herramientas necesarias y sudo
RUN apt-get update && apt-get install -y \
    git \
    curl \
    procps \
    postgresql-client \
    sudo \
    && rm -rf /var/lib/apt/lists/*

# Crear usuario admin con permisos sudo
RUN useradd -m -s /bin/bash admin && \
    echo 'admin ALL=(ALL) NOPASSWD:ALL' >> /etc/sudoers

# Instalar PNPM globalmente (como root)
RUN npm install -g pnpm@latest

# Instalar herramientas globales útiles con npm (más confiable en Docker)
# Alternativamente, podemos usar pnpm después de configurarlo en el setup.sh
RUN npm install -g @nestjs/cli prisma

# Configurar directorio de trabajo
WORKDIR /workspace

# Crear un entrypoint que funcione con el devcontainer CLI
# El devcontainer CLI espera encontrar docker-entrypoint.sh en el PATH
RUN echo '#!/bin/bash' > /usr/local/bin/docker-entrypoint.sh && \
    echo 'set -e' >> /usr/local/bin/docker-entrypoint.sh && \
    echo '# Si el primer argumento es el script mismo o "-", lo ignoramos' >> /usr/local/bin/docker-entrypoint.sh && \
    echo 'if [ "$1" = "docker-entrypoint.sh" ] || [ "$1" = "-" ]; then' >> /usr/local/bin/docker-entrypoint.sh && \
    echo '  shift' >> /usr/local/bin/docker-entrypoint.sh && \
    echo 'fi' >> /usr/local/bin/docker-entrypoint.sh && \
    echo 'exec "$@"' >> /usr/local/bin/docker-entrypoint.sh && \
    chmod +x /usr/local/bin/docker-entrypoint.sh

# Cambiar a usuario admin
USER admin

# El comando por defecto se define en docker-compose
CMD ["sleep", "infinity"]

