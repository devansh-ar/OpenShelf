package handlers

import (
	"net/http"
	"openshelf-backend/internal/database"
	"openshelf-backend/internal/models"

	"github.com/go-chi/chi/v5"
)

func GetUserProfile(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")

	var user models.User
	err := database.DB.QueryRow(
		`SELECT id, name, email, avatar_url, created_at FROM users WHERE id = $1`, id,
	).Scan(&user.ID, &user.Name, &user.Email, &user.AvatarURL, &user.CreatedAt)

	if err != nil {
		writeError(w, "User not found", http.StatusNotFound)
		return
	}

	// Get user's resources
	rows, _ := database.DB.Query(`
		SELECT id, user_id, title, url, description, type, category, upvote_count, created_at
		FROM resources WHERE user_id = $1 ORDER BY created_at DESC
	`, id)

	resources := []models.Resource{}
	if rows != nil {
		defer rows.Close()
		for rows.Next() {
			var res models.Resource
			rows.Scan(&res.ID, &res.UserID, &res.Title, &res.URL, &res.Description, &res.Type, &res.Category, &res.UpvoteCount, &res.CreatedAt)
			res.Tags = []string{}
			resources = append(resources, res)
		}
	}

	// Get stats
	var resourceCount, totalUpvotes int
	database.DB.QueryRow(`SELECT COUNT(*) FROM resources WHERE user_id=$1`, id).Scan(&resourceCount)
	database.DB.QueryRow(`SELECT COALESCE(SUM(upvote_count), 0) FROM resources WHERE user_id=$1`, id).Scan(&totalUpvotes)

	writeJSON(w, http.StatusOK, map[string]interface{}{
		"user":           user,
		"resources":      resources,
		"resource_count": resourceCount,
		"total_upvotes":  totalUpvotes,
	})
}
