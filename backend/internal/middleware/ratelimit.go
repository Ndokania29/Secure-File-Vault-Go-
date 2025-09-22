package middleware

import (
	"net/http"
	"sync"
	

	"github.com/gin-gonic/gin"
	
	"golang.org/x/time/rate"
)

var limiters = make(map[string]*rate.Limiter)
var mu sync.Mutex

func getLimiter(userID string, rps int) *rate.Limiter {
	mu.Lock()
	defer mu.Unlock()
	limiter, exists := limiters[userID]
	if !exists {
		limiter = rate.NewLimiter(rate.Limit(rps), rps)
		limiters[userID] = limiter
	}
	return limiter
}

func RateLimit(rps int) gin.HandlerFunc {
	return func(c *gin.Context) {
		uid, ok := c.Get("user_id")
		if !ok {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
			c.Abort()
			return
		}
		userID := uid.(string)

		limiter := getLimiter(userID, rps)
		if !limiter.Allow() {
			c.JSON(http.StatusTooManyRequests, gin.H{"error": "rate limit exceeded"})
			c.Abort()
			return
		}
		c.Next()
	}
}
