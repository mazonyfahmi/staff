#!/bin/bash

# Common functions for installation scripts
# Shared by Ubuntu and CentOS installers

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging functions
log_info() {
    echo -e"${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Error handler
error_exit() {
    log_error "$1"
    exit 1
}

# Check if running as root
check_root() {
    if [ "$EUID" -ne 0 ]; then 
        error_exit "Please run as root or with sudo"
    fi
}

# Create application user
create_app_user() {
    local USERNAME="$1"
    
    if id "$USERNAME" &>/dev/null; then
        log_warning "User $USERNAME already exists"
    else
        log_info "Creating user $USERNAME..."
        useradd -r -m -s /bin/bash "$USERNAME"
        log_success "User $USERNAME created"
    fi
}

# Install Node.js via nvm for specified user
install_nodejs() {
    local USERNAME="$1"
    local NODE_VERSION="${2:-20}"
    
    log_info "Installing Node.js v$NODE_VERSION for user $USERNAME..."
    
    # Install nvm as the application user
    sudo -u "$USERNAME" bash <<EOF
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
export NVM_DIR="/home/$USERNAME/.nvm"
[ -s "\$NVM_DIR/nvm.sh" ] && \. "\$NVM_DIR/nvm.sh"
nvm install $NODE_VERSION
nvm use $NODE_VERSION
nvm alias default $NODE_VERSION
EOF
    
    log_success "Node.js v$NODE_VERSION installed"
}

# Install pnpm
install_pnpm() {
    local USERNAME="$1"
    
    log_info "Installing pnpm..."
    
    sudo -u "$USERNAME" bash <<EOF
export NVM_DIR="/home/$USERNAME/.nvm"
[ -s "\$NVM_DIR/nvm.sh" ] && \. "\$NVM_DIR/nvm.sh"
npm install -g pnpm
EOF
    
    log_success "pnpm installed"
}

# Setup application directory
setup_app_directory() {
    local APP_DIR="$1"
    local USERNAME="$2"
    
    log_info "Setting up application directory at $APP_DIR..."
    
    mkdir -p "$APP_DIR"
    chown -R "$USERNAME:$USERNAME" "$APP_DIR"
    chmod 755 "$APP_DIR"
    
    log_success "Application directory created"
}

# Generate random string for secrets
generate_secret() {
    openssl rand -base64 32
}

# Create environment file
create_env_file() {
    local APP_DIR="$1"
    local USERNAME="$2"
    local DB_PASSWORD="$3"
    
    log_info "Creating environment file..."
    
    local JWT_SECRET=$(generate_secret)
    local SESSION_SECRET=$(generate_secret)
    local NEXTAUTH_SECRET=$(generate_secret)
    
    cat > "$APP_DIR/.env" <<EOF
# Database Configuration
DATABASE_URL="postgresql://sawa_user:${DB_PASSWORD}@localhost:5432/sawa"
DB_HOST="localhost"
DB_PORT="5432"
DB_NAME="sawa"
DB_USER="sawa_user"
DB_PASSWORD="${DB_PASSWORD}"

# Server Configuration
PORT=4000
NODE_ENV="production"
JWT_SECRET="${JWT_SECRET}"
JWT_EXPIRES_IN="7d"
SESSION_SECRET="${SESSION_SECRET}"
SESSION_MAX_AGE="86400000"
CORS_ORIGIN="https://yourdomain.com"

# Admin Dashboard
NEXT_PUBLIC_API_URL="https://yourdomain.com/api"
NEXTAUTH_URL="https://yourdomain.com/admin"
NEXTAUTH_SECRET="${NEXTAUTH_SECRET}"

# Web-app
VITE_API_URL="https://yourdomain.com/api"

# Storage
STORAGE_PROVIDER="local"
UPLOAD_PATH="/opt/sawa/uploads"

# Email
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_SECURE="false"
SMTP_USER="your_email@gmail.com"
SMTP_PASSWORD="your_app_password"
EMAIL_FROM="noreply@sawa.com"

# Security
RATE_LIMIT_TTL="60"
RATE_LIMIT_MAX="100"
MAX_FAILED_LOGIN_ATTEMPTS="5"
LOCKOUT_DURATION_MINUTES="15"

# Logging
LOG_LEVEL="info"
LOG_FILE_PATH="/var/log/sawa"
EOF

    chown "$USERNAME:$USERNAME" "$APP_DIR/.env"
    chmod 600 "$APP_DIR/.env"
    
    log_success "Environment file created"
    log_warning "IMPORTANT: Edit $APP_DIR/.env and update domain, email, and other settings"
}

# Setup systemd service
setup_systemd_service() {
    local SERVICE_NAME="$1"
    local SERVICE_FILE="$2"
    
    log_info "Setting up systemd service: $SERVICE_NAME..."
    
    cp "$SERVICE_FILE" "/etc/systemd/system/$SERVICE_NAME"
    systemctl daemon-reload
    systemctl enable "$SERVICE_NAME"
    
    log_success "Systemd service $SERVICE_NAME configured"
}

# Setup log directory
setup_logging() {
    local LOG_DIR="$1"
    local USERNAME="$2"
    
    log_info "Setting up logging directory..."
    
    mkdir -p "$LOG_DIR"
    chown -R "$USERNAME:$USERNAME" "$LOG_DIR"
    chmod 755 "$LOG_DIR"
    
    # Setup logrotate
    cat > "/etc/logrotate.d/sawa" <<EOF
$LOG_DIR/*.log {
    daily
    missingok
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 $USERNAME $USERNAME
    sharedscripts
}
EOF
    
    log_success "Logging configured"
}

# Wait for service to be ready
wait_for_service() {
    local URL="$1"
    local MAX_ATTEMPTS="${2:-30}"
    local ATTEMPT=0
    
    log_info "Waiting for service at $URL..."
    
    while [ $ATTEMPT -lt $MAX_ATTEMPTS ]; do
        if curl -sf "$URL" > /dev/null 2>&1; then
            log_success "Service is ready"
            return 0
        fi
        ATTEMPT=$((ATTEMPT + 1))
        sleep 2
    done
    
    log_error "Service did not become ready"
    return 1
}

# Print summary
print_summary() {
    echo ""
    echo "=========================================="
    log_success "Installation Complete!"
    echo "=========================================="
    echo ""
    log_info "Next steps:"
    echo "  1. Edit /opt/sawa/.env and configure your domain and email settings"
    echo "  2. Upload your code to /opt/sawa"
    echo "  3. Run: sudo -u sawa pnpm install"
    echo "  4. Run: sudo -u sawa pnpm db:migrate:deploy"
    echo "  5. Run: sudo -u sawa pnpm build"
    echo "  6. Start services: sudo systemctl start sawa-api sawa-admin"
    echo "  7. Configure Nginx with SSL certificate"
    echo ""
}
