.PHONY: dev build run test clean help

APP_NAME = voicedesk-api
BUILD_DIR = tmp
BINARY_PATH = $(BUILD_DIR)/main
GO = go
AIR = air
MAIN_FILE = main.go

LDFLAGS = -ldflags="-s -w"

dev:
	mkdir -p $(BUILD_DIR)
	$(AIR)

build: clean
	mkdir -p $(BUILD_DIR)
	$(GO) build $(LDFLAGS) -o $(BINARY_PATH) $(MAIN_FILE)

run: build
	./$(BINARY_PATH)

test:
	$(GO) test ./... -v

clean:
	rm -rf $(BUILD_DIR)
	rm -f $(APP_NAME)

help:
	@echo "VoiceDesk AI - Backend Commands:"
	@echo "  	make dev      -> Run with live reload (Air)"
	@echo "  	make build    -> Build optimized production binary"
	@echo "  	make run      -> Build & run the binary"
	@echo "  	make test     -> Run all tests"
	@echo "  	make clean    -> Remove tmp/ and binaries"