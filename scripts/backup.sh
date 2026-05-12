#!/usr/bin/env bash
# =============================================================================
# Brewhaus — Database Backup Script
# Ice Legends Enterprises · icelegends.cloud
# =============================================================================
# Usage:
#   ./scripts/backup.sh              — backup to ./backups/
#   ./scripts/backup.sh /path/to/dir — backup to custom directory
#
# Add to cron for daily backups:
#   0 3 * * * /path/to/brewhaus/scripts/backup.sh >> /var/log/brewhaus-backup.log 2>&1
# =============================================================================
set -euo pipefail

BACKUP_DIR="${1:-./backups}"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
FILENAME="brewhaus_${TIMESTAMP}.sql.gz"
RETAIN_DAYS=30

GREEN='\033[0;32m'
RED='\033[0;31m'
CYAN='\033[0;36m'
NC='\033[0m'

echo -e "${CYAN}[$(date)] Brewhaus backup starting...${NC}"

# Create backup directory
mkdir -p "$BACKUP_DIR"

# Check postgres container is running
if ! docker compose ps postgres | grep -q "running"; then
  echo -e "${RED}ERROR: postgres container is not running${NC}"
  exit 1
fi

# Dump and compress
echo "  Dumping brewhaus_prod..."
docker compose exec -T postgres pg_dump \
  -U brewhaus \
  -d brewhaus_prod \
  --no-owner \
  --no-acl \
  --format=plain \
  | gzip > "${BACKUP_DIR}/${FILENAME}"

BACKUP_SIZE=$(du -sh "${BACKUP_DIR}/${FILENAME}" | cut -f1)
echo -e "${GREEN}  ✓ Backup created: ${BACKUP_DIR}/${FILENAME} (${BACKUP_SIZE})${NC}"

# Remove old backups
echo "  Removing backups older than ${RETAIN_DAYS} days..."
find "$BACKUP_DIR" -name "brewhaus_*.sql.gz" -mtime +${RETAIN_DAYS} -delete
REMAINING=$(find "$BACKUP_DIR" -name "brewhaus_*.sql.gz" | wc -l | tr -d ' ')
echo "  ${REMAINING} backup(s) retained"

echo -e "${GREEN}[$(date)] Backup complete.${NC}"
echo ""

# Restore instructions (printed to log for reference)
echo "  To restore:"
echo "    gunzip -c ${BACKUP_DIR}/${FILENAME} | docker compose exec -T postgres psql -U brewhaus -d brewhaus_prod"
echo ""
