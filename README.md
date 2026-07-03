ollama run llama3.2
ollama pull nomic-embed-text
ollama serve

Invoke-RestMethod -Method Post -Uri "http://localhost:11434/api/embeddings" -ContentType "application/json" -Body '{"model": "nomic-embed-text", "prompt": "Hello world"}'