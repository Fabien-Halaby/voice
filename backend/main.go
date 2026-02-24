package main

import (
    "log"
    "os"

    "github.com/gin-contrib/cors"
    "github.com/gin-gonic/gin"
    "github.com/joho/godotenv"
    "voicedesk-api/routes"
)

func main() {
    if err := godotenv.Load(); err != nil {
        log.Println("Pas de .env, utilisation des variables système")
    }

    r := gin.Default()

    r.Use(cors.New(cors.Config{
        AllowOrigins:     []string{"*"},
        AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
        AllowHeaders:     []string{"Content-Type", "Authorization"},
    }))

    routes.Setup(r)

    port := os.Getenv("PORT")
    if port == "" {
        port = "8080"
    }

    log.Printf("🚀 VoiceDesk API démarré → http://localhost:%s", port)
    r.Run(":" + port)
}
