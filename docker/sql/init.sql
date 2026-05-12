-- Brewhaus — PostgreSQL initialization
-- Runs once on first container start (docker-entrypoint-initdb.d)

-- Enable pgvector extension for AI similarity search
CREATE EXTENSION IF NOT EXISTS vector;
