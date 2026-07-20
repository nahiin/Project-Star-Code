#!/usr/bin/env bash
# Deploy Star LMS frontend on Hostinger shared/custom HTML-PHP hosting.
# Flow:
#   1. Clone or update the Git repo inside private_html
#   2. Install dependencies
#   3. Build the React app
#   4. Publish only the build output to public_html
#
# First-time server usage:
#   chmod +x deploy.sh
#   GIT_REPO_URL=https://github.com/your-org/star-frontend.git ./deploy.sh
#
# Common overrides:
#   GIT_REPO_URL=https://github.com/your-org/star-frontend.git
#   BRANCH=master
#   HOSTINGER_USER=u992443441
#   DOMAIN=gray-goldfish-421540.hostingersite.com
#   APP_DIR=/home/u992443441/domains/gray-goldfish-421540.hostingersite.com/private_html/star-frontend
#   PUBLIC_DIR=/home/u992443441/domains/gray-goldfish-421540.hostingersite.com/public_html
#   ENV_FILE=/home/u992443441/domains/gray-goldfish-421540.hostingersite.com/private_html/.env.production

set -euo pipefail

echo "Starting frontend deployment..."

HOSTINGER_USER="${HOSTINGER_USER:-u992443441}"
DOMAIN="${DOMAIN:-antiquewhite-cassowary-253030.hostingersite.com}"
BASE_DIR="${BASE_DIR:-/home/$HOSTINGER_USER/domains/$DOMAIN}"
PRIVATE_DIR="${PRIVATE_DIR:-$BASE_DIR/private_html}"
APP_DIR="${APP_DIR:-$PRIVATE_DIR/star-frontend}"
PUBLIC_DIR="${PUBLIC_DIR:-$BASE_DIR/public_html}"
BRANCH="${BRANCH:-main}"
GIT_REPO_URL="${GIT_REPO_URL:-https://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@github.com/Project-Star-BD/star-frontend.git}"
ENV_FILE="${ENV_FILE:-$PRIVATE_DIR/.env.production}"

if [[ -z "$GIT_REPO_URL" ]]; then
  echo "ERROR: Set GIT_REPO_URL before deploying." >&2
  echo "Example: GIT_REPO_URL=https://github.com/your-org/star-frontend.git ./deploy.sh" >&2
  exit 1
fi

require_command() {
  if ! command -v "$1" >/dev/null 2>&1; then
    echo "ERROR: '$1' is required on the server." >&2
    exit 1
  fi
}

require_command git
require_command node
require_command npm

mkdir -p "$PRIVATE_DIR" "$PUBLIC_DIR"

if [[ -d "$APP_DIR/.git" ]]; then
  echo "Repository exists in $APP_DIR. Updating branch $BRANCH..."
  cd "$APP_DIR"
  git fetch origin "$BRANCH"
  git checkout "$BRANCH"
  git reset --hard "origin/$BRANCH"
else
  echo "Cloning repository into $APP_DIR..."
  rm -rf "$APP_DIR"
  git clone --branch "$BRANCH" "$GIT_REPO_URL" "$APP_DIR"
  cd "$APP_DIR"
fi

if [[ ! -f "$ENV_FILE" ]]; then
  mkdir -p "$(dirname "$ENV_FILE")"
  cat > "$ENV_FILE" <<'EOF'
REACT_APP_API_BASE_URL=https://api.example.com
EOF
  echo "Created $ENV_FILE." >&2
  echo "Edit REACT_APP_API_BASE_URL in that file, then run this script again." >&2
  exit 1
fi

set -a
# shellcheck disable=SC1090
source "$ENV_FILE"
set +a

if [[ -z "${REACT_APP_API_BASE_URL:-}" || "$REACT_APP_API_BASE_URL" == "https://api.example.com" || "$REACT_APP_API_BASE_URL" == "<your-api-url>" ]]; then
  echo "ERROR: Set a real REACT_APP_API_BASE_URL in $ENV_FILE." >&2
  exit 1
fi

echo "Installing frontend dependencies..."
if [[ -f package-lock.json ]]; then
  npm ci
else
  npm install
fi

echo "Building frontend..."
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

echo "Deploying build files to $PUBLIC_DIR..."
if command -v rsync >/dev/null 2>&1; then
  rsync -av --delete build/ "$PUBLIC_DIR/"
else
  find "$PUBLIC_DIR" -mindepth 1 -maxdepth 1 -exec rm -rf {} +
  cp -R build/. "$PUBLIC_DIR/"
fi

chmod -R 755 "$PUBLIC_DIR"
find "$PUBLIC_DIR" -type f -exec chmod 644 {} +

echo "Deployment completed successfully."
echo "Website: https://$DOMAIN"
