FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
COPY scripts/asegurar-dependencias.js ./scripts/asegurar-dependencias.js
RUN npm ci && node scripts/asegurar-dependencias.js --registrar
COPY . .
EXPOSE 5173
CMD ["npm", "run", "dev"]
