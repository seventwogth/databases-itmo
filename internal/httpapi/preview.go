package httpapi

import (
	"embed"
	"io/fs"
	"net/http"
)

//go:embed web
var previewFiles embed.FS

func previewHandler() http.Handler {
	files, err := fs.Sub(previewFiles, "web")
	if err != nil {
		panic(err)
	}
	return http.StripPrefix("/ui/", http.FileServerFS(files))
}
