# Sawa Platform - Deployment Guide

Complete guide for installing, configuring, and deploying the Sawa Platform.

## 📋 Table of Contents

- [Quick Start](#quick-start)
- [System Requirements](#system-requirements)
- [Installation](#installation)
- [Development Setup](#development-setup)
- [Production Deployment](#production-deployment)
- [Configuration](#configuration)
- [Troubleshooting](#troubleshooting)

---

## 🚀 Quick Start

### Option 1: Interactive Setup (Recommended)

```bash
# Download the project
git clone <repository-url>
cd anchor-main

# Run interactive setup
sudo bash setup.sh
```

The interactive menu will guide you through:
- System installation
- Development setup
- Production build
- Deployment
- Health checks

### Option 2: Command Line

```bash
# Full system installation (Ubuntu/CentOS)
sudo bash setup.sh install

# Development setup
bash setup.sh dev

# Build for production
bash setup.sh build

# Deploy to production
sudo bash setup.sh deploy

# Check system health
bash setup.sh health
```

---

## 💻 System Requirements

### Supported Operating Systems

- **Ubuntu**: 20.04 LTS, 22.04 LTS
- **CentOS**: 8, Stream 8
- **Rocky Linux**: 8
- **AlmaLinux**: 8

### Minimum Hardware

- **CPU**: 2 cores
- **RAM**: 4 GB
- **Disk**: 20 GB free space
- **Network**: Internet connection

### Software Requirements

The installation script will install:
- Node.js 20.x (via nvm)
- pnpm (package manager)
- PostgreSQL 15
- Nginx
- Certbot (SSL certificates)
- fail2ban (security)

---

## 🔧 Installation

### 1. Full System Installation

For a fresh server running Ubuntu or CentOS:

```bash
# Clone the repository
git clone <repository-url>
cd anchor-main

# Run full installation
sudo bash setup.sh install
```

This will:
1. ✅ Detect your OS automatically
2. ✅ Install all required dependencies
3. ✅ Configure PostgreSQL database
4. ✅ Setup application user and directories
5. ✅ Configure Nginx reverse proxy
6. ✅ Create systemd services
7. ✅ Setup firewall and security

### 2. Post-Installation Configuration

After installation, you need to:

**a) Update Environment Variables**

```bash
sudo nano /opt/sawa/.env
```

Update the following:
- Domain name (replace `yourdomain.com`)
- Email configuration (SMTP settings)
- Any API keys or secrets

**b) Upload Your Code**

```bash
# Option 1: Clone from git
cd /opt/sawa
sudo -u sawa git clone <your-repository> .

# Option 2: Upload via SCP
scp -r ./server ./web ./web-app user@server:/opt/sawa/
```

**c) Build and Start**

```bash
cd /opt/sawa

# Install dependencies
sudo -u sawa pnpm install

# Run database migrations
sudo -u sawa pnpm db:migrate:deploy

# Build applications
sudo -u sawa pnpm build

# Start services
sudo systemctl start sawa-api sawa-admin
```

**d) Setup SSL Certificate**

```bash
# Install SSL certificate for your domain
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

---

## 🛠️ Development Setup

### Prerequisites

- Node.js 18+ installed
- pnpm installed
- PostgreSQL running
- Git

### Setup Steps

```bash
# Clone repository
git clone <repository-url>
cd anchor-main

# Run development setup
bash setup.sh dev
```

Or manually:

```bash
# Install dependencies
pnpm install

# Create .env file
cp .env.example .env
# Edit .env with your settings

# Setup database
pnpm db:generate
pnpm db:push

# Start development servers
pnpm dev
```

### Development Commands

```bash
# Start all services
pnpm dev

# Start individual services
pnpm dev:server   # API on port 4000
pnpm dev:web      # Admin on port 3000
pnpm dev:webapp   # Web-app on port 3001

# Database commands
pnpm db:studio    # Open Prisma Studio
pnpm db:migrate   # Create migration
pnpm db:push      # Push schema changes
pnpm db:seed      # Seed database

# Build
pnpm build        # Build all apps
pnpm build:server
pnpm build:web
pnpm build:webapp
```

---

## 🚢 Production Deployment

### Initial Deployment

```bash
cd /opt/sawa

# Pull latest code
git pull

# Install dependencies
pnpm install --frozen-lockfile

# Run migrations
pnpm db:migrate:deploy

# Build
pnpm build

# Start services
sudo systemctl start sawa-api sawa-admin
sudo systemctl status sawa-api sawa-admin
```

### Automated Deployment

Use the deployment script:

```bash
cd /opt/sawa
sudo bash scripts/deploy.sh
```

The deploy script will:
1. ✅ Create automatic backup
2. ✅ Pull latest code
3. ✅ Install dependencies
4. ✅ Run migrations
5. ✅ Build applications
6. ✅ Restart services
7. ✅ Run health checks
8. ✅ Rollback on failure

### Service Management

```bash
# Start services
sudo systemctl start sawa-api sawa-admin

# Stop services
sudo systemctl stop sawa-api sawa-admin

# Restart services
sudo systemctl restart sawa-api sawa-admin

# View status
sudo systemctl status sawa-api
sudo systemctl status sawa-admin

# View logs
sudo journalctl -u sawa-api -f
sudo journalctl -u sawa-admin -f

# Enable auto-start on boot
sudo systemctl enable sawa-api sawa-admin
```

---

## ⚙️ Configuration

### Environment Variables

Key environment variables in `.env`:

```bash
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/sawa"

# API Server
PORT=4000
NODE_ENV="production"
JWT_SECRET="your_secret_here"
CORS_ORIGIN="https://yourdomain.com"

# Admin Dashboard
NEXT_PUBLIC_API_URL="https://yourdomain.com/api"
NEXTAUTH_URL="https://yourdomain.com/admin"

# Web-app
VITE_API_URL="https://yourdomain.com/api"

# Email (SMTP)
SMTP_HOST="smtp.gmail.com"
SMTP_USER="your_email@gmail.com"
SMTP_PASSWORD="your_app_password"

# Storage
STORAGE_PROVIDER="local"
UPLOAD_PATH="/opt/sawa/uploads"
```

### Nginx Configuration

Default configuration in `/etc/nginx/sites-available/sawa` (Ubuntu) or `/etc/nginx/conf.d/sawa.conf` (CentOS):

- API: `https://yourdomain.com/api` → `http://localhost:4000`
- Admin: `https://yourdomain.com/admin` → `http://localhost:3000`
- Web-app: `https://yourdomain.com/` → Static files from `/opt/sawa/web-app/dist`

---

## 🔍 Troubleshooting

### Services Not Starting

```bash
# Check service status
sudo systemctl status sawa-api sawa-admin

# View detailed logs
sudo journalctl -u sawa-api -n 100 --no-pager
sudo journalctl -u sawa-admin -n 100 --no-pager

# Check if ports are in use
sudo netstat -tuln | grep -E ':(3000|4000)'

# Restart services
sudo systemctl restart sawa-api sawa-admin
```

### Database Connection Issues

```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Test database connection
sudo -u sawa psql -d sawa -c "SELECT version();"

# Check database credentials in .env
cat /opt/sawa/.env | grep DATABASE_URL
```

### Build Failures

```bash
# Clear node_modules and rebuild
cd /opt/sawa
sudo -u sawa pnpm clean
sudo -u sawa pnpm install
sudo -u sawa pnpm build

# Check disk space
df -h
```

### Permission Issues

```bash
# Fix ownership
sudo chown -R sawa:sawa /opt/sawa

# Fix permissions
sudo chmod -R 755 /opt/sawa
sudo chmod 600 /opt/sawa/.env
```

### Health Check

Run the automated health check:

```bash
bash setup.sh health
# or
node scripts/health-check.js
```

---

## 📊 Monitoring

### View System Status

```bash
bash setup.sh status
```

### Log Locations

- API logs: `/var/log/sawa/api.log`
- Admin logs: `/var/log/sawa/admin.log`
- Nginx access: `/var/log/nginx/access.log`
- Nginx errors: `/var/log/nginx/error.log`

### Backup

Database credentials are stored securely in:
```
/opt/sawa/.db_credentials
```

Create manual backup:
```bash
sudo -u postgres pg_dump sawa > backup-$(date +%Y%m%d).sql
```

---

## 🔐 Security

The installation script configures:

1. **Firewall**: UFW (Ubuntu) / firewalld (CentOS)
   - Only ports 22, 80, 443 open
2. **fail2ban**: Protection against brute-force attacks
3. **SSL/TLS**: Let's Encrypt certificates via certbot
4. **Rate Limiting**: Nginx rate limits on API endpoints
5. **Process Isolation**: Services run as dedicated `sawa` user
6. **Security Headers**: X-Frame-Options, X-Content-Type-Options, etc.

---

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review logs: `sudo journalctl -u sawa-api -f`
3. Run health check: `bash setup.sh health`
4. Check system status: `bash setup.sh status`

---

## 📝 License

[Your License Here]
