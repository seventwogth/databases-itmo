DATABASE_URL ?= postgres://poker:poker@localhost:5433/poker?sslmode=disable
# Для тестов нужна роль с правом CREATE DATABASE: каждый тест создаёт и удаляет свою БД.
TEST_DATABASE_URL ?= postgres://poker:poker@localhost:5433/postgres?sslmode=disable

FRONTEND_DIR := internal/httpapi/frontend

.PHONY: up down db frontend run test build reset

up:          ## БД + сервер в Docker, Swagger: http://localhost:8081/swagger/
	docker compose up --build -d

down:
	docker compose down

db:          ## только PostgreSQL в Docker (для локального `make run`)
	docker compose up -d db

frontend: $(FRONTEND_DIR)/node_modules/.installed  ## собрать интерфейс /ui/
	npm --prefix $(FRONTEND_DIR) run build

$(FRONTEND_DIR)/node_modules/.installed: $(FRONTEND_DIR)/package.json $(FRONTEND_DIR)/package-lock.json
	npm --prefix $(FRONTEND_DIR) ci --no-audit --no-fund
	touch $@

run: frontend  ## сервер локально, миграции применяются при старте
	DATABASE_URL="$(DATABASE_URL)" go run ./cmd/server

test:        ## интеграционные тесты API на временной БД
	TEST_DATABASE_URL="$(TEST_DATABASE_URL)" go test -count=1 ./...

build: frontend
	go build -o bin/server ./cmd/server

reset:       ## удалить данные БД (volume)
	docker compose down -v
