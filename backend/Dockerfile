FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
COPY scripts/asegurar-dependencias.js ./scripts/asegurar-dependencias.js
RUN npm ci && node scripts/asegurar-dependencias.js --registrar
COPY . .
EXPOSE 3000
CMD ["sh", "-c", "node scripts/asegurar-dependencias.js && exec npm run dev"]
