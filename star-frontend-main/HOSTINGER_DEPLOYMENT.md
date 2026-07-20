# Hostinger Shared Hosting Deployment

This project is a React frontend application. The frontend is built locally and deployed to Hostinger shared hosting over SSH as static files.

No Node.js, Docker, PM2, or backend runtime is required on the Hostinger server.

## Deployment Flow

The deployment script:

1. Installs dependencies locally (if needed)
2. Loads environment variables from `.env.production`
3. Builds the React app locally
4. Generates a production `.htaccess` file for SPA routing and caching
5. Packages the build
6. Uploads the static build to Hostinger `public_html`
7. Sets proper file permissions

---

# Requirements

## Local Machine

Make sure these are installed locally:

```bash
node --version
npm --version
ssh -V
```

Optional but recommended:

```bash
rsync --version
```

If `rsync` is unavailable, the script automatically falls back to tar-over-SSH deployment.

---

## Hostinger

You need:

1. SSH access enabled in Hostinger hPanel
2. SSH host/IP
3. SSH username
4. SSH port (commonly `65002`)
5. A domain with a valid `public_html` directory

---

# Deployment Script Defaults

The script includes these defaults:

```text
SSH_HOST=82.25.87.121
SSH_USER=u992443441
SSH_PORT=65002

DOMAIN=antiquewhite-cassowary-253030.hostingersite.com

PUBLIC_DIR=/home/u992443441/domains/antiquewhite-cassowary-253030.hostingersite.com/public_html

ENV_FILE=.env.production
```

---

# Environment Configuration

Create or edit `.env.production`:

```bash
REACT_APP_API_BASE_URL=https://api.example.com
```

Important:

* Use a real backend URL
* Do NOT leave the placeholder value
* Do NOT use `<your-api-url>`

Example:

```bash
REACT_APP_API_BASE_URL=https://api.mydomain.com
```

The script automatically stops deployment if the API URL is invalid.

---

# First Deployment

Make the script executable:

```bash
chmod +x deploy.sh
```

Run deployment:

```bash
./deploy.sh
```

---

# Custom Domain Deployment

Deploy to another Hostinger domain:

```bash
SSH_HOST=example.com \
SSH_USER=u123456789 \
DOMAIN=example.com \
./deploy.sh
```

---

# Custom Public Directory

If your Hostinger path differs:

```bash
SSH_HOST=example.com \
SSH_USER=u123456789 \
SSH_PORT=65002 \
PUBLIC_DIR=/home/u123456789/domains/example.com/public_html \
./deploy.sh
```

---

# Using a Different Environment File

You can deploy with another environment file:

```bash
ENV_FILE=.env.staging ./deploy.sh
```

---

# What the Script Automatically Does

## Dependency Installation

If `node_modules` does not exist:

```bash
npm ci
```

runs automatically.

---

## Production Build

The script runs:

```bash
npm run build
```

which generates the React production build inside:

```text
build/
```

---

## SPA Routing Support

The script automatically generates a production `.htaccess` file inside `build/`.

This enables React Router direct routes such as:

```text
https://yourdomain.com/auth/login
https://yourdomain.com/dashboard
https://yourdomain.com/app/settings
```

without causing 404 errors.

---

# Files Uploaded

Only contents from the local `build/` directory are uploaded:

```text
index.html
static/
asset files
.htaccess
```

# Deployment Package

The script creates a temporary deployment archive:

```text
deploy-package/star-lms-build.tar.gz
```

This is used during deployment packaging.

---

# Successful Deployment

After deployment completes:

```text
Deployment completed successfully.
Website: https://your-domain.com
```

---

# Troubleshooting

## SSH Connection Failed

Verify:

* SSH is enabled in Hostinger hPanel
* `SSH_HOST` is correct
* `SSH_USER` is correct
* `SSH_PORT` is correct


