package main

import (
	"log"
	"net/http"
	"os"
	"openshelf-backend/internal/database"
	"openshelf-backend/internal/handlers"
	"openshelf-backend/internal/middleware"

	"github.com/go-chi/chi/v5"
	chimiddleware "github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
	"github.com/joho/godotenv"
)

func main() {
	godotenv.Load()

	database.Connect(os.Getenv("DATABASE_URL"))

	r := chi.NewRouter()

	// Middleware
	r.Use(chimiddleware.Logger)
	r.Use(chimiddleware.Recoverer)
	r.Use(cors.Handler(cors.Options{
		AllowedOrigins:   []string{"http://localhost:3000"},
		AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Accept", "Authorization", "Content-Type"},
		AllowCredentials: true,
	}))

	// Public routes
	r.Route("/api", func(r chi.Router) {
		// Auth
		r.Post("/auth/signup", handlers.Signup)
		r.Post("/auth/login", handlers.Login)

		// Resources (public with optional auth for upvote/bookmark status)
		r.Group(func(r chi.Router) {
			r.Use(middleware.OptionalAuth)
			r.Get("/resources", handlers.ListResources)
			r.Get("/resources/{id}", handlers.GetResource)
		})

		// Comments (public read)
		r.Get("/resources/{id}/comments", handlers.ListComments)

		// Users (public)
		r.Get("/users/{id}", handlers.GetUserProfile)

		// Protected routes
		r.Group(func(r chi.Router) {
			r.Use(middleware.AuthRequired)
			r.Get("/auth/me", handlers.GetMe)

			r.Post("/resources", handlers.CreateResource)
			r.Put("/resources/{id}", handlers.UpdateResource)
			r.Delete("/resources/{id}", handlers.DeleteResource)

			r.Post("/resources/{id}/upvote", handlers.ToggleUpvote)
			r.Post("/resources/{id}/comments", handlers.CreateComment)
			r.Delete("/comments/{id}", handlers.DeleteComment)

			r.Get("/bookmarks", handlers.ListBookmarks)
			r.Post("/resources/{id}/bookmark", handlers.ToggleBookmark)
		})
	})

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Server running on port %s", port)
	log.Fatal(http.ListenAndServe(":"+port, r))
}
