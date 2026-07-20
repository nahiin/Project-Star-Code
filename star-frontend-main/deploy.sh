#!/usr/bin/env bash
# Build Star LMS frontend locally, then deploy the static build to Hostinger over SSH.
# No Node.js is required on the Hostinger server.
#
# Required:
#   SSH_HOST=gray-goldfish-421540.hostingersite.com
#   SSH_USER=u992443441
#
# Optional defaults:
#   SSH_PORT=65002
#   DOMAIN=gray-goldfish-421540.hostingersite.com
#   PUBLIC_DIR=/home/u992443441/domains/gray-goldfish-421540.hostingersite.com/public_html
#   ENV_FILE=.env.production
#
# Usage:
#   chmod +x deploy.sh
#   SSH_HOST=gray-goldfish-421540.hostingersite.com SSH_USER=u992443441 ./deploy.sh

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT"

echo "Starting local build and SSH deployment..."

SSH_HOST="${SSH_HOST:-82.25.87.121}"
SSH_USER="${SSH_USER:-u992443441}"
SSH_PORT="${SSH_PORT:-65002}"
DOMAIN="${DOMAIN:-antiquewhite-cassowary-253030.hostingersite.com}"
PUBLIC_DIR="${PUBLIC_DIR:-/home/$SSH_USER/domains/$DOMAIN/public_html}"
ENV_FILE="${ENV_FILE:-.env.production}"
PACKAGE_DIR="${PACKAGE_DIR:-deploy-package}"
PACKAGE_FILE="$PACKAGE_DIR/star-lms-build.tar.gz"

if [[ -z "$SSH_HOST" ]]; then
  echo "ERROR: Set SSH_HOST before deploying." >&2
  echo "Example: SSH_HOST=$DOMAIN SSH_USER=$SSH_USER ./deploy.sh" >&2
  exit 1
fi

require_command() {
  if ! command -v "$1" >/dev/null 2>&1; then
    echo "ERROR: '$1' is required locally." >&2
    exit 1
  fi
}

require_command node
require_command npm
require_command ssh
require_command tar

if [[ ! -f "$ENV_FILE" ]]; then
  cat > "$ENV_FILE" <<'EOF'
REACT_APP_API_BASE_URL=https://api.example.com
EOF
  echo "Created $ENV_FILE. Edit REACT_APP_API_BASE_URL, then run this script again." >&2
  exit 1
fi

set -a
# shellcheck disable=SC1090
source "$ENV_FILE"
set +a

if [[ -z "${REACT_APP_API_BASE_URL:-}" || "$REACT_APP_API_BASE_URL" == "https://api.example.com" || "$REACT_APP_API_BASE_URL" == "<your-api-url>" ]]; then
  echo "ERROR: Set a real REACT_APP_API_BASE_URL in $ENV_FILE before deploying." >&2
  exit 1
fi

echo "Using API base URL: $REACT_APP_API_BASE_URL"

if [[ ! -d node_modules ]]; then
  echo "Installing dependencies locally..."
  npm ci
fi

echo "Building frontend locally..."
npm run build

echo "Writing Hostinger SPA .htaccess..."
cat > build/.htaccess <<'EOF'
Options -Indexes

<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteCond %{REQUEST_FILENAME} -f [OR]
  RewriteCond %{REQUEST_FILENAME} -d
  RewriteRule ^ - [L]
  RewriteRule ^ index.html [L]
</IfModule>

<IfModule mod_headers.c>
  <FilesMatch "\.(js|css|png|jpg|jpeg|gif|webp|svg|ico|woff|woff2)$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
  <FilesMatch "index\.html$">
    Header set Cache-Control "no-cache, no-store, must-revalidate"
  </FilesMatch>
</IfModule>

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/plain text/css application/javascript application/json image/svg+xml
</IfModule>
EOF

mkdir -p "$PACKAGE_DIR"
tar -czf "$PACKAGE_FILE" -C build .

SSH_TARGET="$SSH_USER@$SSH_HOST"
SSH_CMD=(ssh -p "$SSH_PORT" "$SSH_TARGET")

echo "Preparing remote public_html: $PUBLIC_DIR"
"${SSH_CMD[@]}" "mkdir -p '$PUBLIC_DIR'"

if command -v rsync >/dev/null 2>&1; then
  echo "Uploading build with rsync over SSH..."
  rsync -az --delete -e "ssh -p $SSH_PORT" build/ "$SSH_TARGET:$PUBLIC_DIR/"
else
  echo "rsync not found. Uploading tar package over SSH..."
  tar -czf - -C build . | "${SSH_CMD[@]}" "find '$PUBLIC_DIR' -mindepth 1 -maxdepth 1 -exec rm -rf {} + && tar -xzf - -C '$PUBLIC_DIR'"
fi

"${SSH_CMD[@]}" "chmod -R 755 '$PUBLIC_DIR' && find '$PUBLIC_DIR' -type f -exec chmod 644 {} +"

echo "Deployment completed successfully."
echo "Website: https://$DOMAIN"
