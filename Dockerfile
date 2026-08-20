# ============================================
# Stage 1: Build con Maven
# ============================================
FROM eclipse-temurin:17-jdk-alpine AS builder

WORKDIR /app

# Copiar pom.xml primero para aprovechar cache de dependencias
COPY pom.xml .
COPY .mvn .mvn
COPY mvnw .

# Descargar dependencias (se cachea si pom.xml no cambia)
RUN ./mvnw dependency:go-offline -B

# Copiar codigo fuente
COPY src src

# Compilar y empaquetar (skip tests en Docker)
RUN ./mvnw clean package -DskipTests -B

# ============================================
# Stage 2: Runtime con JRE 17
# ============================================
FROM eclipse-temurin:17-jre-alpine

# Crear usuario no-root para seguridad
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

WORKDIR /app

# Copiar el JAR construido
COPY --from=builder /app/target/*.jar app.jar

# Cambiar al usuario no-root
USER appuser

# Puerto por defecto de Spring Boot
EXPOSE 8080

# Variables de entorno con valores por defecto (sobrescribir en Docker Compose / Railway)
ENV SPRING_DATASOURCE_URL="jdbc:postgresql://localhost:5432/carvajal_wishlist" \
    SPRING_DATASOURCE_USERNAME="carvajal" \
    SPRING_DATASOURCE_PASSWORD="carvajal123" \
    SPRING_DATASOURCE_DRIVER_CLASS_NAME="org.postgresql.Driver" \
    SPRING_JPA_HIBERNATE_DDL_AUTO="validate" \
    SERVER_PORT="8080" \
    JWT_SECRET="Q2FydmFqYWxFY29tZXJzU2VjcmV0S2V5MTIzNDU2Nzg5MDEyMzQ1Njc4OTAxMjM0NTY=" \
    JWT_EXPIRATION_MS="86400000"

# Ejecutar el JAR
ENTRYPOINT ["java", "-jar", "app.jar"]
