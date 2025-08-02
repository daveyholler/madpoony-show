#!/bin/bash

# MicroPony Daemon Management Script using PM2

DAEMON_NAME="micropony-daemon"

case "$1" in
    start)
        echo "🚀 Starting MicroPony daemon with PM2..."
        
        # Build if needed
        if [ ! -d "dist" ]; then
            echo "🔨 Building project..."
            npm run build
        fi
        
        # Create logs directory
        mkdir -p logs
        
        # Start with PM2
        npm run daemon
        echo "✅ MicroPony daemon started with PM2"
        echo "📊 Use 'npm run logs' to view logs"
        ;;
    
    stop)
        echo "🛑 Stopping MicroPony daemon..."
        npm run stop
        echo "✅ MicroPony daemon stopped"
        ;;
    
    restart)
        echo "🔄 Restarting MicroPony daemon..."
        npm run restart
        echo "✅ MicroPony daemon restarted"
        ;;
    
    status)
        echo "📊 MicroPony daemon status:"
        pm2 status $DAEMON_NAME
        ;;
    
    logs)
        echo "📋 MicroPony daemon logs:"
        pm2 logs $DAEMON_NAME
        ;;
    
    install)
        echo "📦 Installing MicroPony daemon..."
        
        # Install dependencies
        npm install
        
        # Install PM2 globally if not installed
        if ! command -v pm2 &> /dev/null; then
            echo "📦 Installing PM2 globally..."
            npm install -g pm2
        fi
        
        # Build project
        npm run build
        
        # Create required directories
        mkdir -p logs watch
        
        echo "✅ MicroPony daemon installed successfully!"
        echo "⚙️  Please configure your .env file before starting"
        ;;
    
    uninstall)
        echo "🗑️  Uninstalling MicroPony daemon..."
        npm run stop 2>/dev/null || true
        pm2 delete $DAEMON_NAME 2>/dev/null || true
        rm -rf dist logs node_modules
        echo "✅ MicroPony daemon uninstalled"
        ;;
    
    *)
        echo "🎙️  MicroPony Daemon Management"
        echo ""
        echo "Usage: $0 {install|start|stop|restart|status|logs|uninstall}"
        echo ""
        echo "Commands:"
        echo "  install   - Install dependencies and setup daemon"
        echo "  start     - Start the daemon with PM2"
        echo "  stop      - Stop the daemon"
        echo "  restart   - Restart the daemon"
        echo "  status    - Show daemon status"
        echo "  logs      - Show daemon logs"
        echo "  uninstall - Remove daemon and cleanup"
        echo ""
        exit 1
        ;;
esac