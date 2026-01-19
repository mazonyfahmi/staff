#!/bin/bash

#######################################
# Sawa Platform - CentOS/Rocky Linux Installation Script
# Supports: CentOS 8, Rocky Linux 8, AlmaLinux 8
# Description: Automated installation of Sawa platform
#######################################

set -e

# Source common functions
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/common.sh"

# Configuration
APP_USER="sawa"
APP_DIR="/opt/sawa"
DB_NAME="sawa"
DB_USER="sawa_user"
LOG_DIR="/var/log/sawa"
NODE_VERSION="20"

# Generate secure database password
DB_PASSWORD=$(generate_secret)

echo "=========================================="
echo "  Sawa Platform - CentOS/Rocky Installation"
echo "=========================================="
echo ""

# Check prerequisites
check_root

# Detect OS version
if [ -f /etc/os-release ]; then
    . /etc/os-release
    if [[ "$ID" != "centos" && "$ID" != "rocky" && "$ID" != "almalinux" ]]; then
        error_exit "This script is for CentOS/Rocky/AlmaLinux only. Detected: $ID"
    fi
    log_info "Detected $NAME $VERSION_ID"
else
    error_exit "Cannot detect OS version"
fi

# Update system
log_info "Updating system packages..."
dnf update -y
log_success "System updated"

# Install EPEL repository
log_info "Installing EPEL repository..."
dnf install -y epel-release
log_success "EPEL repository installed"

# Install essential packages
log_info "Installing essential packages..."
dnf install -y \
    curl \
    wget \
    git \
    gcc-c++ \
    make \
    openssl \
    openssl-devel \
    firewalld \
    fail2ban-server \
    fail2ban-firewalld
log_success "Essential packages installed"

# Install PostgreSQL 15
log_info "Installing PostgreSQL 15..."
dnf install -y https://download.postgresql.org/pub/repos/yum/reporpms/EL-8-x86_64/pgdg-redhat-repo-latest.noarch.rpm
dnf -qy module disable postgresql
dnf install -y postgresql15-server postgresql15-contrib
/usr/pgsql-15/bin/postgresql-15-setup initdb
systemctl enable postgresql-15
systemctl start postgresql-15
log_success "PostgreSQL 15 installed"

# Configure PostgreSQL
log_info "Configuring PostgreSQL database..."
sudo -u postgres /usr/pgsql-15/bin/psql <<EOF
CREATE DATABASE $DB_NAME;
CREATE USER $DB_USER WITH ENCRYPTED PASSWORD '$DB_PASSWORD';
GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;
ALTER DATABASE $DB_NAME OWNER TO $DB_USER;
EOF
log_success "Database configured"

# Create application user
create_app_user "$APP_USER"

# Install Node.js via nvm
install_nodejs "$APP_USER" "$NODE_VERSION"

# Install pnpm
install_pnpm "$APP_USER"

# Setup application directory
setup_app_directory "$APP_DIR" "$APP_USER"

# Create uploads directory
log_info "Creating uploads directory..."
mkdir -p "$APP_DIR/uploads"
chown -R "$APP_USER:$APP_USER" "$APP_DIR/uploads"
log_success "Uploads directory created"

# Setup logging
setup_logging "$LOG_DIR" "$APP_USER"

# Create environment file
create_env_file "$APP_DIR" "$APP_USER" "$DB_PASSWORD"

# Install Nginx
log_info "Installing Nginx..."
dnf install -y nginx
systemctl enable nginx
systemctl start nginx
log_success "Nginx installed"

# Configure Nginx (same configuration as Ubuntu)
log_info "Configuring Nginx..."
cat > /etc/nginx/conf.d/sawa.conf <<'EOF'
# Sawa Platform Nginx Configuration

# Rate limiting
limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;
limit_req_zone $binary_remote_addr zone=admin_limit:10m rate=5r/s;

server {
    listen 80;
    server_name _;  # Replace with your domain
    
    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    
    # Max upload size
    client_max_body_size 10M;
    
    # API Server
    location /api {
        limit_req zone=api_limit burst=20 nodelay;
        
        proxy_pass http://localhost:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
    
    # Admin Dashboard
    location /admin {
        limit_req zone=admin_limit burst=10 nodelay;
        
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
    
    # Web Application (Static Files)
    location / {
        root /opt/sawa/web-app/dist;
        try_files $uri $uri/ /index.html;
        
        # Cache static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }
    
    # Health check endpoint
    location /health {
        access_log off;
        return 200 "healthy\n";
        add_header Content-Type text/plain;
    }
}
EOF

rm -f /etc/nginx/conf.d/default.conf
nginx -t
systemctl reload nginx
log_success "Nginx configured"

# Install certbot for SSL
log_info "Installing Certbot for SSL..."
dnf install -y certbot python3-certbot-nginx
log_success "Certbot installed"

# Configure firewalld
log_info "Configuring firewall..."
systemctl enable firewalld
systemctl start firewalld
firewall-cmd --permanent --add-service=ssh
firewall-cmd --permanent --add-service=http
firewall-cmd --permanent --add-service=https
firewall-cmd --reload
log_success "Firewall configured"

# Configure fail2ban
log_info "Configuring Fail2ban..."
cat > /etc/fail2ban/jail.local <<EOF
[DEFAULT]
bantime = 3600
findtime = 600
maxretry = 5

[sshd]
enabled = true

[nginx-http-auth]
enabled = true

[nginx-limit-req]
enabled = true
port = http,https
logpath = /var/log/nginx/error.log
EOF

systemctl enable fail2ban
systemctl start fail2ban
log_success "Fail2ban configured"

# Configure SELinux for Nginx reverse proxy
log_info "Configuring SELinux..."
setsebool -P httpd_can_network_connect 1
setsebool -P httpd_can_network_relay 1
log_success "SELinux configured"

# Create systemd services
log_info "Creating systemd services..."

# API Service
cat > /etc/systemd/system/sawa-api.service <<EOF
[Unit]
Description=Sawa API Server
After=network.target postgresql-15.service
Requires=postgresql-15.service

[Service]
Type=simple
User=$APP_USER
WorkingDirectory=$APP_DIR/server
Environment="NODE_ENV=production"
Environment="PATH=/home/$APP_USER/.nvm/versions/node/v$NODE_VERSION/bin:/usr/local/bin:/usr/bin:/bin"
ExecStart=/home/$APP_USER/.nvm/versions/node/v$NODE_VERSION/bin/pnpm start:prod
Restart=always
RestartSec=10
StandardOutput=append:$LOG_DIR/api.log
StandardError=append:$LOG_DIR/api-error.log

# Security
NoNewPrivileges=true
PrivateTmp=true

[Install]
WantedBy=multi-user.target
EOF

# Admin Service
cat > /etc/systemd/system/sawa-admin.service <<EOF
[Unit]
Description=Sawa Admin Dashboard
After=network.target sawa-api.service
Requires=sawa-api.service

[Service]
Type=simple
User=$APP_USER
WorkingDirectory=$APP_DIR/web
Environment="NODE_ENV=production"
Environment="PATH=/home/$APP_USER/.nvm/versions/node/v$NODE_VERSION/bin:/usr/local/bin:/usr/bin:/bin"
ExecStart=/home/$APP_USER/.nvm/versions/node/v$NODE_VERSION/bin/pnpm start
Restart=always
RestartSec=10
StandardOutput=append:$LOG_DIR/admin.log
StandardError=append:$LOG_DIR/admin-error.log

# Security
NoNewPrivileges=true
PrivateTmp=true

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable sawa-api sawa-admin
log_success "Systemd services created"

# Save database password securely
log_info "Saving database credentials..."
cat > "$APP_DIR/.db_credentials" <<EOF
Database: $DB_NAME
User: $DB_USER
Password: $DB_PASSWORD
EOF
chown "$APP_USER:$APP_USER" "$APP_DIR/.db_credentials"
chmod 600 "$APP_DIR/.db_credentials"
log_success "Database credentials saved to $APP_DIR/.db_credentials"

# Print summary
print_summary

log_warning "Database credentials saved in: $APP_DIR/.db_credentials"
log_warning "After uploading code and building, obtain SSL certificate with:"
echo "  sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com"
echo ""
log_info "To check service status:"
echo "  sudo systemctl status sawa-api"
echo "  sudo systemctl status sawa-admin"
echo ""
log_info "To view logs:"
echo "  sudo journalctl -u sawa-api -f"
echo "  sudo journalctl -u sawa-admin -f"
echo ""

log_success "Installation completed successfully!"
