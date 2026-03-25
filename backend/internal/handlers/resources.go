package handlers

import (
	"encoding/json"
	"fmt"
	"math"
	"net/http"
	"openshelf-backend/internal/database"
	"openshelf-backend/internal/middleware"
	"openshelf-backend/internal/models"
	"strings"

	"github.com/go-chi/chi/v5"
)

func ListResources(w http.ResponseWriter, r *http.Request) {
	page, perPage := getPageParams(r)
	offset := (page - 1) * perPage

	search := r.URL.Query().Get("search")
	category := r.URL.Query().Get("category")
	resourceType := r.URL.Query().Get("type")
	sort := r.URL.Query().Get("sort")
	userID := middleware.GetUserID(r)

	where := []string{"1=1"}
	args := []interface{}{}
	argIdx := 1

	if search != "" {
		where = append(where, fmt.Sprintf("(r.title ILIKE $%d OR r.description ILIKE $%d)", argIdx, argIdx))
		args = append(args, "%"+search+"%")
		argIdx++
	}
	if category != "" {
		where = append(where, fmt.Sprintf("r.category = $%d", argIdx))
		args = append(args, category)
		argIdx++
	}
	if resourceType != "" {
		where = append(where, fmt.Sprintf("r.type = $%d", argIdx))
		args = append(args, resourceType)
		argIdx++
	}

	whereClause := strings.Join(where, " AND ")

	orderBy := "r.created_at DESC"
	if sort == "popular" {
		orderBy = "r.upvote_count DESC, r.created_at DESC"
	} else if sort == "trending" {
		orderBy = "(r.upvote_count * 1.0 / (EXTRACT(EPOCH FROM (NOW() - r.created_at)) / 3600 + 1)) DESC"
	}

	// Count total
	var total int
	countQuery := fmt.Sprintf("SELECT COUNT(*) FROM resources r WHERE %s", whereClause)
	database.DB.QueryRow(countQuery, args...).Scan(&total)

	// Fetch resources
	query := fmt.Sprintf(`
		SELECT r.id, r.user_id, u.name, r.title, r.url, r.description, r.type, r.category, r.upvote_count, r.created_at
		FROM resources r
		JOIN users u ON r.user_id = u.id
		WHERE %s
		ORDER BY %s
		LIMIT $%d OFFSET $%d
	`, whereClause, orderBy, argIdx, argIdx+1)

	args = append(args, perPage, offset)
	rows, err := database.DB.Query(query, args...)
	if err != nil {
		writeError(w, "Failed to fetch resources", http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	resources := []models.Resource{}
	for rows.Next() {
		var res models.Resource
		rows.Scan(&res.ID, &res.UserID, &res.UserName, &res.Title, &res.URL, &res.Description, &res.Type, &res.Category, &res.UpvoteCount, &res.CreatedAt)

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

		// Check if user upvoted/bookmarked
		if userID != "" {
			database.DB.QueryRow(
				`SELECT EXISTS(SELECT 1 FROM upvotes WHERE user_id=$1 AND resource_id=$2)`,
				userID, res.ID).Scan(&res.IsUpvoted)
			database.DB.QueryRow(
				`SELECT EXISTS(SELECT 1 FROM bookmarks WHERE user_id=$1 AND resource_id=$2)`,
				userID, res.ID).Scan(&res.IsBookmarked)
		}

		resources = append(resources, res)
	}

	totalPages := int(math.Ceil(float64(total) / float64(perPage)))
	writeJSON(w, http.StatusOK, models.PaginatedResponse{
		Data:       resources,
		Total:      total,
		Page:       page,
		PerPage:    perPage,
		TotalPages: totalPages,
	})
}

func GetResource(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	userID := middleware.GetUserID(r)

	var res models.Resource
	err := database.DB.QueryRow(`
		SELECT r.id, r.user_id, u.name, r.title, r.url, r.description, r.type, r.category, r.upvote_count, r.created_at
		FROM resources r JOIN users u ON r.user_id = u.id
		WHERE r.id = $1
	`, id).Scan(&res.ID, &res.UserID, &res.UserName, &res.Title, &res.URL, &res.Description, &res.Type, &res.Category, &res.UpvoteCount, &res.CreatedAt)

	if err != nil {
		writeError(w, "Resource not found", http.StatusNotFound)
		return
	}

	// Get tags
	tagRows, _ := database.DB.Query(
		`SELECT t.name FROM tags t JOIN resource_tags rt ON t.id = rt.tag_id WHERE rt.resource_id = $1`, id)
	res.Tags = []string{}
	if tagRows != nil {
		for tagRows.Next() {
			var tag string
			tagRows.Scan(&tag)
			res.Tags = append(res.Tags, tag)
		}
		tagRows.Close()
	}

	if userID != "" {
		database.DB.QueryRow(
			`SELECT EXISTS(SELECT 1 FROM upvotes WHERE user_id=$1 AND resource_id=$2)`,
			userID, res.ID).Scan(&res.IsUpvoted)
		database.DB.QueryRow(
			`SELECT EXISTS(SELECT 1 FROM bookmarks WHERE user_id=$1 AND resource_id=$2)`,
			userID, res.ID).Scan(&res.IsBookmarked)
	}

	writeJSON(w, http.StatusOK, res)
}

func CreateResource(w http.ResponseWriter, r *http.Request) {
	userID := middleware.GetUserID(r)

	var req models.CreateResourceRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	if req.Title == "" || req.URL == "" || req.Type == "" || req.Category == "" {
		writeError(w, "Title, URL, type and category are required", http.StatusBadRequest)
		return
	}

	var res models.Resource
	err := database.DB.QueryRow(`
		INSERT INTO resources (user_id, title, url, description, type, category)
		VALUES ($1, $2, $3, $4, $5, $6)
		RETURNING id, user_id, title, url, description, type, category, upvote_count, created_at
	`, userID, req.Title, req.URL, req.Description, req.Type, req.Category,
	).Scan(&res.ID, &res.UserID, &res.Title, &res.URL, &res.Description, &res.Type, &res.Category, &res.UpvoteCount, &res.CreatedAt)

	if err != nil {
		writeError(w, "Failed to create resource", http.StatusInternalServerError)
		return
	}

	// Handle tags
	res.Tags = []string{}
	for _, tagName := range req.Tags {
		tagName = strings.TrimSpace(strings.ToLower(tagName))
		if tagName == "" {
			continue
		}
		var tagID string
		err := database.DB.QueryRow(
			`INSERT INTO tags (name) VALUES ($1) ON CONFLICT (name) DO UPDATE SET name=$1 RETURNING id`,
			tagName).Scan(&tagID)
		if err == nil {
			database.DB.Exec(`INSERT INTO resource_tags (resource_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`, res.ID, tagID)
			res.Tags = append(res.Tags, tagName)
		}
	}

	writeJSON(w, http.StatusCreated, res)
}

func UpdateResource(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	userID := middleware.GetUserID(r)

	// Check ownership
	var ownerID string
	err := database.DB.QueryRow(`SELECT user_id FROM resources WHERE id = $1`, id).Scan(&ownerID)
	if err != nil {
		writeError(w, "Resource not found", http.StatusNotFound)
		return
	}
	if ownerID != userID {
		writeError(w, "You can only edit your own resources", http.StatusForbidden)
		return
	}

	var req models.CreateResourceRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	_, err = database.DB.Exec(`
		UPDATE resources SET title=$1, url=$2, description=$3, type=$4, category=$5 WHERE id=$6
	`, req.Title, req.URL, req.Description, req.Type, req.Category, id)

	if err != nil {
		writeError(w, "Failed to update resource", http.StatusInternalServerError)
		return
	}

	// Update tags: remove old, add new
	database.DB.Exec(`DELETE FROM resource_tags WHERE resource_id = $1`, id)
	for _, tagName := range req.Tags {
		tagName = strings.TrimSpace(strings.ToLower(tagName))
		if tagName == "" {
			continue
		}
		var tagID string
		err := database.DB.QueryRow(
			`INSERT INTO tags (name) VALUES ($1) ON CONFLICT (name) DO UPDATE SET name=$1 RETURNING id`,
			tagName).Scan(&tagID)
		if err == nil {
			database.DB.Exec(`INSERT INTO resource_tags (resource_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`, id, tagID)
		}
	}

	writeJSON(w, http.StatusOK, map[string]string{"message": "Resource updated"})
}

func DeleteResource(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	userID := middleware.GetUserID(r)

	var ownerID string
	err := database.DB.QueryRow(`SELECT user_id FROM resources WHERE id = $1`, id).Scan(&ownerID)
	if err != nil {
		writeError(w, "Resource not found", http.StatusNotFound)
		return
	}
	if ownerID != userID {
		writeError(w, "You can only delete your own resources", http.StatusForbidden)
		return
	}

	database.DB.Exec(`DELETE FROM resources WHERE id = $1`, id)
	writeJSON(w, http.StatusOK, map[string]string{"message": "Resource deleted"})
}
