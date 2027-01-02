#!/usr/bin/env sh
set -eu

ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"
BACKUP_DIR="${BACKUP_DIR:-$ROOT_DIR/backups}"
RETENTION_DAYS="${BACKUP_RETENTION_DAYS:-14}"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
BACKUP_FILE="$BACKUP_DIR/locaa_ai-$STAMP.dump"
TEMP_FILE="$BACKUP_FILE.tmp"

mkdir -p "$BACKUP_DIR"
trap 'rm -f "$TEMP_FILE"' EXIT HUP INT TERM

docker compose -f "$ROOT_DIR/docker-compose.prod.yml" exec -T postgres \
  pg_dump -U locaa_ai -d locaa_ai --format=custom > "$TEMP_FILE"

test -s "$TEMP_FILE"
mv "$TEMP_FILE" "$BACKUP_FILE"
find "$BACKUP_DIR" -type f -name 'locaa_ai-*.dump' -mtime "+$RETENTION_DAYS" -delete

printf 'PostgreSQL backup created: %s\n' "$BACKUP_FILE"
