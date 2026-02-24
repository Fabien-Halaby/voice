package handlers

import (
    "net/http"
    "os"
    "time"

    "github.com/gin-gonic/gin"
    "github.com/google/uuid"
    "github.com/livekit/protocol/auth"
)

type StartCallRequest struct {
    AgentID  string `json:"agent_id" binding:"required"`
}

func StartCall(c *gin.Context) {
    var req StartCallRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    clientID, _ := c.Get("user_id")
    roomName := "call-" + uuid.New().String()

    apiKey := os.Getenv("LIVEKIT_API_KEY")
    apiSecret := os.Getenv("LIVEKIT_API_SECRET")

    at := auth.NewAccessToken(apiKey, apiSecret)
    grant := &auth.VideoGrant{
        RoomJoin: true,
        Room:     roomName,
    }
    at.SetVideoGrant(grant).
        SetIdentity(clientID.(string)).
        SetMetadata(req.AgentID).
        SetValidFor(2 * time.Hour)

    token, err := at.ToJWT()
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur génération token LiveKit"})
        return
    }

    callID := uuid.New().String()

    // TODO: sauvegarder l'appel en Supabase

    c.JSON(http.StatusOK, gin.H{
        "call_id":     callID,
        "room_name":   roomName,
        "token":       token,
        "livekit_url": os.Getenv("LIVEKIT_URL"),
        "agent_id":    req.AgentID,
    })
}

func EndCall(c *gin.Context) {
    callID := c.Param("id")

    // TODO: mettre à jour l'appel en Supabase

    c.JSON(http.StatusOK, gin.H{
        "message": "Appel terminé",
        "call_id": callID,
    })
}

func GetCalls(c *gin.Context) {
    // TODO: récupérer depuis Supabase
    c.JSON(http.StatusOK, gin.H{
        "calls": []gin.H{},
        "total": 0,
    })
}

func GetCallDetail(c *gin.Context) {
    callID := c.Param("id")
    // TODO: récupérer depuis Supabase
    c.JSON(http.StatusOK, gin.H{
        "call_id": callID,
        "message": "TODO: connecter Supabase",
    })
}
