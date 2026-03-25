package handlers

import (
	"net/http"
	"openshelf-backend/internal/database"
	"openshelf-backend/internal/middleware"
	"openshelf-backend/internal/models"

	"github.com/go-chi/chi/v5"
)

func ToggleBookmark(w http.ResponseWriter, r *http.Request) {
	resourceID := chi.URLParam(r, "id")
	userID := middleware.GetUserID(r)

	var exists bool
	database.DB.QueryRow(`SELECT EXISTS(SELECT 1 FROM resources WHERE id=$1)`, resourceID).Scan(&exists)
	if !exists {
		writeError(w, "Resource not found", http.StatusNotFound)
		return
	}

	var bookmarked bool
	database.DB.QueryRow(
		`SELECT EXISTS(SELECT 1 FROM bookmarks WHERE user_id=$1 AND resource_id=$2)`,
		userID, resourceID).Scan(&bookmarked)

	if bookmarked {
		database.DB.Exec(`DELETE FROM bookmarks WHERE user_id=$1 AND resource_id=$2`, userID, resourceID)
		writeJSON(w, http.StatusOK, map[string]interface{}{"bookmarked": false})
	} else {
		database.DB.Exec(`INSERT INTO bookmarks (user_id, resource_id) VALUES ($1, $2)`, userID, resourceID)
		writeJSON(w, http.StatusOK, map[string]interface{}{"bookmarked": true})
	}
}

func ListBookmarks(w http.ResponseWriter, r *http.Request) {
	userID := middleware.GetUserID(r)

	rows, err := database.DB.Query(`
		SELECT r.id, r.user_id, u.name, r.title, r.url, r.description, r.type, r.category, r.upvote_count, r.created_at
		FROM bookmarks b
		JOIN resources r ON b.resource_id = r.id
		JOIN users u ON r.user_id = u.id
		WHERE b.user_id = $1
		ORDER BY b.created_at DESC
	`, userID)

	if err != nil {
		writeError(w, "Failed to fetch bookmarks", http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	resources := []models.Resource{}
	for rows.Next() {
		var res models.Resource
		rows.Scan(&res.ID, &res.UserID, &res.UserName, &res.Title, &res.URL, &res.Description, &res.Type, &res.Category, &res.UpvoteCount, &res.CreatedAt)
		res.IsBookmarked = true

		// Get tags
		tagRows, _ := database.DB.Query(
			`SELECT t.name FROM tags t JOIN resource_tags rt ON t.id = rt.tag_id WHERE rt.resource_id = $1`, res.ID)
		res.Tags = []string{}
		if tagRows != nil {
			for tagRows.Next() {
				var tag string
				tagRows.Scan(&tag)
				res.Tags = append(res.Tags, tag)
			}
			tagRows.Close()
		}

		resources = append(resources, res)
	}

	writeJSON(w, http.StatusOK, resources)
}
