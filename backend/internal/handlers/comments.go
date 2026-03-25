package handlers

import (
	"encoding/json"
	"net/http"
	"openshelf-backend/internal/database"
	"openshelf-backend/internal/middleware"
	"openshelf-backend/internal/models"

	"github.com/go-chi/chi/v5"
)

func ListComments(w http.ResponseWriter, r *http.Request) {
	resourceID := chi.URLParam(r, "id")

	rows, err := database.DB.Query(`
		SELECT c.id, c.user_id, u.name, c.resource_id, c.text, c.created_at
		FROM comments c JOIN users u ON c.user_id = u.id
		WHERE c.resource_id = $1
		ORDER BY c.created_at DESC
	`, resourceID)

	if err != nil {
		writeError(w, "Failed to fetch comments", http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	comments := []models.Comment{}
	for rows.Next() {
		var c models.Comment
		rows.Scan(&c.ID, &c.UserID, &c.UserName, &c.ResourceID, &c.Text, &c.CreatedAt)
		comments = append(comments, c)
	}

	writeJSON(w, http.StatusOK, comments)
}

func CreateComment(w http.ResponseWriter, r *http.Request) {
	resourceID := chi.URLParam(r, "id")
	userID := middleware.GetUserID(r)

	var req models.CreateCommentRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	if req.Text == "" {
		writeError(w, "Comment text is required", http.StatusBadRequest)
		return
	}

	var comment models.Comment
	err := database.DB.QueryRow(`
		INSERT INTO comments (user_id, resource_id, text) VALUES ($1, $2, $3)
		RETURNING id, user_id, resource_id, text, created_at
	`, userID, resourceID, req.Text).Scan(&comment.ID, &comment.UserID, &comment.ResourceID, &comment.Text, &comment.CreatedAt)

	if err != nil {
		writeError(w, "Failed to create comment", http.StatusInternalServerError)
		return
	}

	// Get user name
	database.DB.QueryRow(`SELECT name FROM users WHERE id=$1`, userID).Scan(&comment.UserName)

	writeJSON(w, http.StatusCreated, comment)
}

func DeleteComment(w http.ResponseWriter, r *http.Request) {
	commentID := chi.URLParam(r, "id")
	userID := middleware.GetUserID(r)

	var ownerID string
	err := database.DB.QueryRow(`SELECT user_id FROM comments WHERE id=$1`, commentID).Scan(&ownerID)
	if err != nil {
		writeError(w, "Comment not found", http.StatusNotFound)
		return
	}
	if ownerID != userID {
		writeError(w, "You can only delete your own comments", http.StatusForbidden)
		return
	}

	database.DB.Exec(`DELETE FROM comments WHERE id=$1`, commentID)
	writeJSON(w, http.StatusOK, map[string]string{"message": "Comment deleted"})
}
