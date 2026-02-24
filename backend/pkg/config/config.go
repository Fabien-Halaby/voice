package config

import (
	"log"
	"os"

	"github.com/joho/godotenv"
)

type Config struct {
	Port          string
	JWTSecret     string

	//! PostgreSQL direct
	DBHost        string
	DBPort        string
	DBUser        string
	DBPassword    string
	DBName        string

	//! LiveKit
	LiveKitURL    string
	LiveKitKey    string
	LiveKitSecret string
}

var instance *Config

func Load() *Config {
	if err := godotenv.Load(); err != nil {
		log.Println("Pas de .env, utilisation des variables système")
	}

	instance = &Config{
		Port:          getEnv("PORT", "8080"),
		JWTSecret:     getEnv("JWT_SECRET", "jwt_secret_key"),
		DBHost:        getEnv("DB_HOST", "127.0.0.1"),
		DBPort:        getEnv("DB_PORT", "54322"),
		DBUser:        getEnv("DB_USER", "postgres"),
		DBPassword:    getEnv("DB_PASSWORD", "postgres"),
		DBName:        getEnv("DB_NAME", "postgres"),
		LiveKitURL:    getEnv("LIVEKIT_URL", ""),
		LiveKitKey:    getEnv("LIVEKIT_API_KEY", ""),
		LiveKitSecret: getEnv("LIVEKIT_API_SECRET", ""),
	}

	return instance
}

func Get() *Config {
	if instance == nil {
		return Load()
	}
	return instance
}

func getEnv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
