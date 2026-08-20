# ============================================
# Stage 1: Build Angular
# ============================================
FROM node:18-alpine AS builder

WORKDIR /app

# Copiar package.json primero para cache de dependencias
COPY package.json package-lock.json* ./

# Instalar dependencias
RUN npm ci --ignore-scripts

# Copiar todo el codigo del frontend
COPY . .

# Build de produccion (output en dist/frontend/browser/)
RUN npm run build -- --configuration production

# ============================================
# Stage 2: Serve con nginx
# ============================================
FROM nginx:alpine

# Copiar configuracion nginx como template (sin procesar)
COPY nginx.conf /etc/nginx/nginx.conf.template

# Script entrypoint que ejecuta envsubst solo para NGINX_BACKEND_URL
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

# Copiar archivos buildados del Angular
COPY --from=builder /app/dist/frontend/browser /usr/share/nginx/html

# Variable por defecto para desarrollo local
ENV NGINX_BACKEND_URL=http://backend:8080

# Puerto de nginx
EXPOSE 80

ENTRYPOINT ["/entrypoint.sh"]
CMD ["nginx", "-g", "daemon off;"]
