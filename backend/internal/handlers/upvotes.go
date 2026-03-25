package handlers

import (
	"net/http"
	"openshelf-backend/internal/database"
	"openshelf-backend/internal/middleware"

	"github.com/go-chi/chi/v5"
)

func ToggleUpvote(w http.ResponseWriter, r *http.Request) {
	resourceID := chi.URLParam(r, "id")
	userID := middleware.GetUserID(r)

	// Check if resource exists
	var exists bool
	database.DB.QueryRow(`SELECT EXISTS(SELECT 1 FROM resources WHERE id=$1)`, resourceID).Scan(&exists)
	if !exists {
		writeError(w, "Resource not found", http.StatusNotFound)
		return
	}

	// Check if already upvoted
	var upvoted bool
	database.DB.QueryRow(
		`SELECT EXISTS(SELECT 1 FROM upvotes WHERE user_id=$1 AND resource_id=$2)`,
		userID, resourceID).Scan(&upvoted)

	if upvoted {
		// Remove upvote
		database.DB.Exec(`DELETE FROM upvotes WHERE user_id=$1 AND resource_id=$2`, userID, resourceID)
		database.DB.Exec(`UPDATE resources SET upvote_count = upvote_count - 1 WHERE id=$1`, resourceID)
		writeJSON(w, http.StatusOK, map[string]interface{}{"upvoted": false})
	} else {
		// Add upvote
		database.DB.Exec(`INSERT INTO upvotes (user_id, resource_id) VALUES ($1, $2)`, userID, resourceID)
		database.DB.Exec(`UPDATE resources SET upvote_count = upvote_count + 1 WHERE id=$1`, resourceID)
		writeJSON(w, http.StatusOK, map[string]interface{}{"upvoted": true})
	}
}
