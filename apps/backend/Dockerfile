FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

RUN mkdir -p storage/uploads storage/processed

EXPOSE 3001

CMD ["node", "src/server.js"]
