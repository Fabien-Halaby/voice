.PHONY: dev build run test clean help

APP_NAME = voice
GO = go
AIR = air
MAIN_FILE = main.go

dev:
	$(AIR)

build:
	$(GO) build -o $(APP_NAME) $(MAIN_FILE)

run: build
	./$(APP_NAME)

test:
	$(GO) test ./... -v

clean:
	rm -f $(APP_NAME)
	rm -rf tmp

help:
	@echo "Makefile commands:"
	@echo "  make dev      -> run server with live reload"
	@echo "  make build    -> build production binary"
	@echo "  make run      -> build & run the binary"
	@echo "  make test     -> run all tests"
	@echo "  make clean    -> clean build files"

