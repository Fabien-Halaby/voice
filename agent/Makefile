PYTHON = python3
PIP = pip
VENV = venv
ENV_FILE = .env

.PHONY: help setup run clean lint test

help:
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "\033[36m%-15s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

setup:
	$(PYTHON) -m venv $(VENV)
	./$(VENV)/bin/$(PIP) install --upgrade pip
	./$(VENV)/bin/$(PIP) install -r requirements.txt
	@if [ ! -f $(ENV_FILE) ]; then cp .env.example $(ENV_FILE); fi

run:
	./$(VENV)/bin/python main.py dev

run-prod:
	./$(VENV)/bin/python main.py start

clean:
	rm -rf $(VENV)
	find . -type d -name "__pycache__" -exec rm -rf {} +

lint:
	./$(VENV)/bin/$(PIP) install flake8
	./$(VENV)/bin/flake8 main.py core infrastructure providers repository usecase tests

test:
	./$(VENV)/bin/python -m unittest discover -s tests -t .
