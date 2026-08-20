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

# Copiar configuracion nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copiar archivos buildados del Angular
COPY --from=builder /app/dist/frontend/browser /usr/share/nginx/html

# Puerto de nginx
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
