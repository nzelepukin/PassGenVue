FROM node:alpine as builder
WORKDIR /home/node/app
COPY package.json ./
RUN npm i
COPY . .
RUN npm run build

FROM node:alpine
WORKDIR /home/node/app
COPY --from=builder /home/node/app/dist ./dist
COPY src/charsets.mjs ./src/charsets.mjs
COPY server ./server
USER node
ENV PORT=8080
EXPOSE 8080
CMD [ "node", "server/server.mjs" ]
