FROM node:lts

WORKDIR /usr/src/app

COPY package*.json ./
COPY tsconfig*.json ./
COPY .npmrc* ./
COPY packages packages
COPY apps apps
COPY scripts scripts
COPY fixtures fixtures
COPY docs docs

RUN npm ci --ignore-scripts
RUN npm run build

EXPOSE 3000

CMD ["node", "dist/apps/web/index.js"]