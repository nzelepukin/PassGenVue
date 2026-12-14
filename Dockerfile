FROM node:22-alpine AS builder
WORKDIR /home/node/app
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --ignore-engines
COPY . .
RUN yarn build

FROM node:22-alpine
WORKDIR /home/node/app
COPY --from=builder /home/node/app/dist ./dist
COPY src/charsets.mjs ./src/charsets.mjs
COPY server ./server
USER node
ENV PORT=8080
EXPOSE 8080
CMD [ "node", "server/server.mjs" ]
