.PHONY: start stop lint format install

start:
	docker-compose up -d

stop:
	docker-compose down

lint:
	pnpm turbo run lint
	pre-commit run --all-files

format:
	pnpm turbo run format
	pre-commit run --all-files

install:
	pnpm install
	pre-commit install

tf-init:
	cd infra/bootstrap && terraform init

tf-plan:
	cd infra/bootstrap && terraform plan -var-file=../environments/dev.tfvars

tf-apply:
	cd infra/bootstrap && terraform apply -var-file=../environments/dev.tfvars
