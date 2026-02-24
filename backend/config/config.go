package config

import "os"

type Config struct {
    Port           string
    JWTSecret      string
    SupabaseURL    string
    SupabaseKey    string
    LiveKitURL     string
    LiveKitKey     string
    LiveKitSecret  string
}

func Load() *Config {
    return &Config{
        Port:          getEnv("PORT", "8080"),
        JWTSecret:     getEnv("JWT_SECRET", "secret"),
        SupabaseURL:   getEnv("SUPABASE_URL", ""),
        SupabaseKey:   getEnv("SUPABASE_KEY", ""),
        LiveKitURL:    getEnv("LIVEKIT_URL", ""),
        LiveKitKey:    getEnv("LIVEKIT_API_KEY", ""),
        LiveKitSecret: getEnv("LIVEKIT_API_SECRET", ""),
    }
}

func getEnv(key, fallback string) string {
    if v := os.Getenv(key); v != "" {
        return v
    }
    return fallback
}
