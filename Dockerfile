FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install --production

FROM node:20-alpine AS frontend
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json* ./
RUN npm install && npm cache clean --force
COPY frontend ./
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY server ./server
COPY server.js ./server.js
COPY scripts ./scripts
COPY frontend/dist ./frontend/dist
COPY data ./data
ENV NODE_ENV=production
EXPOSE 3000
CMD ["node", "server.js"]
