FROM node:24-alpine AS frontend
WORKDIR /src/internal/httpapi/frontend
COPY internal/httpapi/frontend/package*.json ./
RUN npm ci --no-audit --no-fund
COPY internal/httpapi/frontend/ ./
COPY internal/httpapi/web/game.js ../web/game.js
RUN npm run build

FROM golang:1.27-alpine AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
COPY --from=frontend /src/internal/httpapi/web/ ./internal/httpapi/web/
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/server ./cmd/server

FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=build /out/server /server
EXPOSE 8080
ENTRYPOINT ["/server"]
