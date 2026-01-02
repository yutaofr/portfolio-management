FROM node:20-alpine

WORKDIR /app

# Dependencies
RUN apk add --no-cache build-base cairo-dev pango-dev jpeg-dev giflib-dev librsvg-dev
COPY package.json package-lock.json* ./
RUN npm install

# Source
COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev"]
