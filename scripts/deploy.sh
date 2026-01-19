#!/bin/bash

#######################################
# Sawa Platform - Deployment Script
# Description: Automated deployment of code updates
#######################################

set -e

# Source common functions if available
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
if [ -f "$SCRIPT_DIR/common.sh" ]; then
    source "$SCRIPT_DIR/common.sh"
else
    # Fallback logging functions
    log_info() { echo "[INFO] $1"; }
    log_success() { echo "[SUCCESS] $1"; }
    log_error() { echo "[ERROR] $1"; }
    log_warning() { echo "[WARNING] $1"; }
    error_exit() { echo "[ERROR] $1"; exit 1; }
fi

# Configuration
APP_USER="${APP_USER:-sawa}"
APP_DIR="${APP_DIR:-/opt/sawa}"
BACKUP_DIR="${BACKUP_DIR:-/opt/sawa/backups}"
MAX_BACKUPS="${MAX_BACKUPS:-5}"

echo "=========================================="
echo "  Sawa Platform - Deployment"
echo "=========================================="
echo ""

# Check if running as root or app user
if [ "$EUID" -eq 0 ]; then
    RUN_AS_USER="sudo -u $APP_USER"
else
    if [ "$(whoami)" != "$APP_USER" ]; then
        error_exit "Must run as root or $APP_USER user"
    fi
    RUN_AS_USER=""
fi

# Check if app directory exists
if [ ! -d "$APP_DIR" ]; then
    error_exit "Application directory not found: $APP_DIR"
fi

cd "$APP_DIR"

# Create backup directory
mkdir -p "$BACKUP_DIR"

# Backup current deployment
BACKUP_NAME="backup-$(date +%Y%m%d-%H%M%S)"
log_info "Creating backup: $BACKUP_NAME..."

mkdir -p "$BACKUP_DIR/$BACKUP_NAME"
cp -r server/dist "$BACKUP_DIR/$BACKUP_NAME/server-dist" 2>/dev/null || true
cp -r web/.next "$BACKUP_DIR/$BACKUP_NAME/web-next" 2>/dev/null || true
cp -r web-app/dist "$BACKUP_DIR/$BACKUP_NAME/webapp-dist" 2>/dev/null || true
cp .env "$BACKUP_DIR/$BACKUP_NAME/.env" 2>/dev/null || true

log_success "Backup created at $BACKUP_DIR/$BACKUP_NAME"

# Clean old backups
log_info "Cleaning old backups (keeping last $MAX_BACKUPS)..."
cd "$BACKUP_DIR"
ls -t | tail -n +$((MAX_BACKUPS + 1)) | xargs -r rm -rf
cd "$APP_DIR"

# Pull latest code (if git repository)
if [ -d ".git" ]; then
    log_info "Pulling latest code from git..."
    $RUN_AS_USER git pull
    log_success "Code updated"
else
    log_warning "Not a git repository, skipping git pull"
    log_info "Make sure you've uploaded the latest code manually"
fi

# Install dependencies
log_info "Installing dependencies..."
$RUN_AS_USER pnpm install --frozen-lockfile
log_success "Dependencies installed"

# Run database migrations
log_info "Running database migrations..."
$RUN_AS_USER pnpm db:migrate:deploy
log_success "Migrations completed"

# Build all applications
log_info "Building applications..."
$RUN_AS_USER pnpm build
log_success "Build completed"

# Stop services
log_info "Stopping services..."
if [ "$EUID" -eq 0 ]; then
    systemctl stop sawa-admin sawa-api || true
else
    sudo systemctl stop sawa-admin sawa-api || true
fi
log_success "Services stopped"

# Wait a moment for graceful shutdown
sleep 2

# Start services
log_info "Starting services..."
if [ "$EUID" -eq 0 ]; then
    systemctl start sawa-api
    sleep 5  # Wait for API to start
    systemctl start sawa-admin
else
    sudo systemctl start sawa-api
    sleep 5
    sudo systemctl start sawa-admin
fi
log_success "Services started"

# Health checks
log_info "Running health checks..."
sleep 5  # Give services time to start

# Check API
if curl -sf http://localhost:4000/api/health > /dev/null 2>&1; then
    log_success "API is healthy"
else
    log_error "API health check failed!"
    log_warning "Rolling back..."
    
    # Rollback
    if [ "$EUID" -eq 0 ]; then
        systemctl stop sawa-admin sawa-api
    else
        sudo systemctl stop sawa-admin sawa-api
    fi
    
    # Restore backup
    cp -r "$BACKUP_DIR/$BACKUP_NAME/server-dist" server/dist 2>/dev/null || true
    cp -r "$BACKUP_DIR/$BACKUP_NAME/web-next" web/.next 2>/dev/null || true
    cp -r "$BACKUP_DIR/$BACKUP_NAME/webapp-dist" web-app/dist 2>/dev/null || true
    
    # Restart services
    if [ "$EUID" -eq 0 ]; then
        systemctl start sawa-api sawa-admin
    else
        sudo systemctl start sawa-api sawa-admin
    fi
    
    error_exit "Deployment failed, rolled back to previous version"
fi

# Check Admin (optional, may not respond immediately)
if curl -sf http://localhost:3000 > /dev/null 2>&1; then
    log_success "Admin Dashboard is healthy"
else
    log_warning "Admin Dashboard health check failed (this may be normal if it's still starting)"
fi

# Display service status
log_info "Service status:"
if [ "$EUID" -eq 0 ]; then
    systemctl status sawa-api --no-pager -l || true
    systemctl status sawa-admin --no-pager -l || true
else
    sudo systemctl status sawa-api --no-pager -l || true
    sudo systemctl status sawa-admin --no-pager -l || true
fi

echo ""
echo "=========================================="
log_success "Deployment completed successfully!"
echo "=========================================="
echo ""
log_info "To view logs:"
echo "  sudo journalctl -u sawa-api -f"
echo "  sudo journalctl -u sawa-admin -f"
echo ""
log_info "To check service status:"
echo "  sudo systemctl status sawa-api"
echo "  sudo systemctl status sawa-admin"
echo ""
log_info "Backup saved at: $BACKUP_DIR/$BACKUP_NAME"
echo ""
