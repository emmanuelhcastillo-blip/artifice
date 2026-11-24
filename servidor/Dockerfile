FROM node:22-alpine
WORKDIR /app
COPY servidor/package*.json ./
RUN npm install --omit=dev
COPY servidor/ ./
ENV PORT=8080 QR=0 WWW=/app/no-www
EXPOSE 8080
CMD ["node", "server.js"]
