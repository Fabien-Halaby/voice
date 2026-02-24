package handlers

import (
    "net/http"
    "os"
    "time"

    "github.com/gin-gonic/gin"
    "github.com/golang-jwt/jwt/v5"
    "github.com/google/uuid"
)

type RegisterRequest struct {
    Email    string `json:"email" binding:"required,email"`
    Password string `json:"password" binding:"required,min=6"`
    FullName string `json:"full_name" binding:"required"`
    Role     string `json:"role" binding:"required"` // "company" ou "client"
}

type LoginRequest struct {
    Email    string `json:"email" binding:"required"`
    Password string `json:"password" binding:"required"`
}

func Register(c *gin.Context) {
    var req RegisterRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    // TODO: sauvegarder en Supabase
    // Pour l'instant on simule
    userID := uuid.New().String()

    token, err := generateJWT(userID, req.Role)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur génération token"})
        return
    }

    c.JSON(http.StatusCreated, gin.H{
        "message": "Compte créé avec succès",
        "token":   token,
        "user": gin.H{
            "id":        userID,
            "email":     req.Email,
            "full_name": req.FullName,
            "role":      req.Role,
        },
    })
}

func Login(c *gin.Context) {
    var req LoginRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    // TODO: vérifier en Supabase
    // Pour l'instant on simule
    userID := uuid.New().String()
    role := "company"

    token, err := generateJWT(userID, role)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur génération token"})
        return
    }

    c.JSON(http.StatusOK, gin.H{
        "message": "Connexion réussie",
        "token":   token,
        "user": gin.H{
            "id":    userID,
            "email": req.Email,
            "role":  role,
        },
    })
}

func generateJWT(userID, role string) (string, error) {
    claims := jwt.MapClaims{
        "user_id": userID,
        "role":    role,
        "exp":     time.Now().Add(30 * 24 * time.Hour).Unix(),
    }
    token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
    return token.SignedString([]byte(os.Getenv("JWT_SECRET")))
}
