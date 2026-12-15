# instalar dependencias
FROM node:24-alpine AS dependencies
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

# imagen de producción
FROM node:24-alpine AS production
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8080

COPY --from=dependencies --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node package*.json ./
COPY --chown=node:node src ./src

RUN mkdir -p /app/logs /app/uploads \
    && chown -R node:node /app/logs /app/uploads

USER node

EXPOSE 8080

CMD ["node", "src/server.js"]