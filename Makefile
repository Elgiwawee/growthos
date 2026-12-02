.PHONY: setup run test lint format typecheck migrate openapi quality isolation policy boundaries build docker-up docker-down screenshots

setup:
	npm run setup

run:
	npm run dev

test:
	npm run test

lint:
	npm run lint

format:
	npm run format

typecheck:
	npm run typecheck

migrate:
	npm run migrate

openapi:
	npm run openapi

quality:
	npm run quality

isolation:
	npm run test:isolation

policy:
	npm run test:policy

boundaries:
	npm run boundaries

build:
	npm run build

docker-up:
	docker compose up -d

docker-down:
	docker compose down

screenshots:
	npm run screenshots
