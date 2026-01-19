#!/bin/bash

#######################################
# Sawa Platform - Master Setup Script
# Description: Auto-detects OS and manages installation, configuration, deployment
# Supports: Ubuntu 20.04/22.04, CentOS 8, Rocky Linux 8, AlmaLinux 8
#######################################

set -e

# Script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
MAGENTA='\033[0;35m'
NC='\033[0m' # No Color

# Banner
show_banner() {
    echo -e "${CYAN}"
    cat << "EOF"
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║       ███████╗ █████╗ ██╗    ██╗ █████╗                 ║
║       ██╔════╝██╔══██╗██║    ██║██╔══██╗                 ║
║       ███████╗███████║██║ █╗ ██║███████║                 ║
║       ╚════██║██╔══██║██║███╗██║██╔══██║                 ║
║       ███████║██║  ██║╚███╔███╔╝██║  ██║                 ║
║       ╚══════╝╚═╝  ╚═╝ ╚══╝╚══╝ ╚═╝  ╚═╝                 ║
║                                                           ║
║       Umrah, Tourism & Visa Services Platform            ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
EOF
    echo -e "${NC}"
}

# Logging functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[✓]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[⚠]${NC} $1"
}

log_error() {
    echo -e "${RED}[✗]${NC} $1"
}

error_exit() {
    log_error "$1"
    exit 1
}

# Detect OS
detect_os() {
    if [ -f /etc/os-release ]; then
        . /etc/os-release
        OS_ID="$ID"
        OS_VERSION="$VERSION_ID"
        OS_NAME="$NAME"
    else
        error_exit "Cannot detect operating system"
    fi
    
    case "$OS_ID" in
        ubuntu)
            if [[ "$OS_VERSION" != "20.04" && "$OS_VERSION" != "22.04" ]]; then
                log_warning "Untested Ubuntu version: $OS_VERSION (recommended: 20.04 or 22.04)"
            fi
            OS_TYPE="ubuntu"
            ;;
        centos|rocky|almalinux)
            if [[ ! "$OS_VERSION" =~ ^8 ]]; then
                log_warning "Untested version: $OS_VERSION (recommended: 8.x)"
            fi
            OS_TYPE="centos"
            ;;
        *)
            error_exit "Unsupported OS: $OS_NAME. Supported: Ubuntu 20.04/22.04, CentOS/Rocky/AlmaLinux 8"
            ;;
    esac
}

# Check if script is run with sudo/root
check_privileges() {
    if [ "$1" != "dev" ]; then
        if [ "$EUID" -ne 0 ]; then 
            error_exit "Please run with sudo or as root user"
        fi
    fi
}

# Check prerequisites for development mode
check_dev_prerequisites() {
    log_info "Checking development prerequisites..."
    
    local missing=()
    
    # Check Node.js
    if ! command -v node &> /dev/null; then
        missing+=("Node.js (v18 or higher)")
    else
        local node_version=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
        if [ "$node_version" -lt 18 ]; then
            missing+=("Node.js v18+ (current: v$node_version)")
        fi
    fi
    
    # Check pnpm
    if ! command -v pnpm &> /dev/null; then
        missing+=("pnpm")
    fi
    
    # Check PostgreSQL
    if ! command -v psql &> /dev/null; then
        missing+=("PostgreSQL")
    fi
    
    if [ ${#missing[@]} -gt 0 ]; then
        log_error "Missing prerequisites:"
        for item in "${missing[@]}"; do
            echo "  - $item"
        done
        echo ""
        log_info "Install them manually or run 'sudo $0 install' for full system setup"
        exit 1
    fi
    
    log_success "All prerequisites met"
}

# Install system (calls appropriate installer)
install_system() {
    log_info "Starting system installation for $OS_NAME..."
    
    local installer="$SCRIPT_DIR/install-${OS_TYPE}.sh"
    
    if [ ! -f "$installer" ]; then
        error_exit "Installer not found: $installer"
    fi
    
    log_info "Running installer: $installer"
    bash "$installer"
    
    log_success "System installation completed"
}

# Setup development environment
setup_dev() {
    log_info "Setting up development environment..."
    
    cd "$PROJECT_ROOT"
    
    # Install dependencies
    log_info "Installing dependencies..."
    pnpm install
    
    # Generate Prisma client
    log_info "Generating Prisma client..."
    pnpm db:generate
    
    # Check if database exists
    log_info "Checking database connection..."
    if pnpm -C server exec prisma db push --accept-data-loss 2>/dev/null; then
        log_success "Database schema synchronized"
    else
        log_warning "Database setup failed. Make sure PostgreSQL is running and configured"
        log_info "Check your .env file and run: pnpm db:push"
    fi
    
    log_success "Development environment ready"
    echo ""
    log_info "To start development servers:"
    echo "  pnpm dev          # Start all services"
    echo "  pnpm dev:server   # Start API only"
    echo "  pnpm dev:web      # Start admin dashboard only"
    echo "  pnpm dev:webapp   # Start web-app only"
}

# Build for production
build_production() {
    log_info "Building for production..."
    
    cd "$PROJECT_ROOT"
    
    # Install dependencies
    log_info "Installing dependencies..."
    pnpm install --frozen-lockfile
    
    # Generate Prisma client
    log_info "Generating Prisma client..."
    pnpm db:generate
    
    # Build all applications
    log_info "Building applications..."
    pnpm build
    
    log_success "Production build completed"
    echo ""
    log_info "Build outputs:"
    echo "  server/dist       # API server"
    echo "  web/.next         # Admin dashboard"
    echo "  web-app/dist      # Web application"
}

# Deploy to production
deploy_production() {
    log_info "Deploying to production..."
    
    local deploy_script="$SCRIPT_DIR/deploy.sh"
    
    if [ ! -f "$deploy_script" ]; then
        error_exit "Deploy script not found: $deploy_script"
    fi
    
    bash "$deploy_script"
    
    log_success "Deployment completed"
}

# Run health checks
run_health_check() {
    log_info "Running health checks..."
    
    cd "$PROJECT_ROOT"
    
    if [ -f "$SCRIPT_DIR/health-check.js" ]; then
        node "$SCRIPT_DIR/health-check.js"
    else
        log_warning "Health check script not found"
    fi
}

# Show system status
show_status() {
    log_info "System Status"
    echo ""
    
    # Check services
    if command -v systemctl &> /dev/null; then
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        echo "Services Status:"
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        
        for service in sawa-api sawa-admin postgresql nginx; do
            if systemctl list-unit-files | grep -q "^${service}"; then
                status=$(systemctl is-active $service 2>/dev/null || echo "inactive")
                if [ "$status" = "active" ]; then
                    echo -e "  ${GREEN}●${NC} $service: ${GREEN}running${NC}"
                else
                    echo -e "  ${RED}●${NC} $service: ${RED}$status${NC}"
                fi
            fi
        done
        echo ""
    fi
    
    # Check ports
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "Port Status:"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    
    for port in 4000:API 3000:Admin 80:HTTP 443:HTTPS 5432:PostgreSQL; do
        IFS=':' read -r num name <<< "$port"
        if netstat -tuln 2>/dev/null | grep -q ":$num "; then
            echo -e "  ${GREEN}●${NC} Port $num ($name): ${GREEN}listening${NC}"
        else
            echo -e "  ${RED}●${NC} Port $num ($name): ${RED}not listening${NC}"
        fi
    done
    echo ""
    
    # Check disk space
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "Disk Usage:"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    df -h / 2>/dev/null | tail -n 1 | awk '{print "  Used: " $3 " / " $2 " (" $5 ")"}'
    echo ""
}

# Interactive menu
show_menu() {
    clear
    show_banner
    
    echo -e "${CYAN}Detected OS:${NC} $OS_NAME $OS_VERSION"
    echo ""
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo -e "${MAGENTA}  Main Menu${NC}"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""
    echo "  ${GREEN}1${NC}. Full System Installation (Ubuntu/CentOS)"
    echo "  ${GREEN}2${NC}. Setup Development Environment"
    echo "  ${GREEN}3${NC}. Build for Production"
    echo "  ${GREEN}4${NC}. Deploy to Production"
    echo "  ${GREEN}5${NC}. Run Health Checks"
    echo "  ${GREEN}6${NC}. Show System Status"
    echo "  ${GREEN}7${NC}. View Logs"
    echo "  ${GREEN}0${NC}. Exit"
    echo ""
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""
}

# View logs
view_logs() {
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "  Select Log to View"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""
    echo "  1. API Server Logs"
    echo "  2. Admin Dashboard Logs"
    echo "  3. Nginx Access Logs"
    echo "  4. Nginx Error Logs"
    echo "  0. Back to Main Menu"
    echo ""
    read -p "Select option: " log_choice
    
    case $log_choice in
        1)
            if command -v journalctl &> /dev/null; then
                sudo journalctl -u sawa-api -f
            else
                tail -f /var/log/sawa/api.log
            fi
            ;;
        2)
            if command -v journalctl &> /dev/null; then
                sudo journalctl -u sawa-admin -f
            else
                tail -f /var/log/sawa/admin.log
            fi
            ;;
        3)
            tail -f /var/log/nginx/access.log
            ;;
        4)
            tail -f /var/log/nginx/error.log
            ;;
        0)
            return
            ;;
        *)
            log_error "Invalid option"
            ;;
    esac
}

# Main function
main() {
    # Detect OS first
    detect_os
    
    # If arguments provided, use command-line mode
    if [ $# -gt 0 ]; then
        case "$1" in
            install)
                check_privileges "install"
                install_system
                ;;
            dev|development)
                check_dev_prerequisites
                setup_dev
                ;;
            build)
                build_production
                ;;
            deploy)
                deploy_production
                ;;
            health|health-check)
                run_health_check
                ;;
            status)
                show_status
                ;;
            *)
                echo "Usage: $0 {install|dev|build|deploy|health|status}"
                echo ""
                echo "Commands:"
                echo "  install    - Full system installation (requires sudo)"
                echo "  dev        - Setup development environment"
                echo "  build      - Build for production"
                echo "  deploy     - Deploy to production"
                echo "  health     - Run health checks"
                echo "  status     - Show system status"
                echo ""
                echo "Or run without arguments for interactive menu"
                exit 1
                ;;
        esac
    else
        # Interactive mode
        while true; do
            show_menu
            read -p "Select option: " choice
            echo ""
            
            case $choice in
                1)
                    check_privileges "install"
                    install_system
                    read -p "Press Enter to continue..."
                    ;;
                2)
                    check_dev_prerequisites
                    setup_dev
                    read -p "Press Enter to continue..."
                    ;;
                3)
                    build_production
                    read -p "Press Enter to continue..."
                    ;;
                4)
                    deploy_production
                    read -p "Press Enter to continue..."
                    ;;
                5)
                    run_health_check
                    read -p "Press Enter to continue..."
                    ;;
                6)
                    show_status
                    read -p "Press Enter to continue..."
                    ;;
                7)
                    view_logs
                    ;;
                0)
                    log_info "Goodbye!"
                    exit 0
                    ;;
                *)
                    log_error "Invalid option. Please try again."
                    sleep 2
                    ;;
            esac
        done
    fi
}

# Run main function
main "$@"
