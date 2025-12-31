#!/bin/bash

# MongoDB Setup Helper Script
# This script helps you get MongoDB running quickly

echo "🏥 Patient EMPI - MongoDB Setup"
echo "================================"
echo ""

# Check if MongoDB is already running
if command -v mongosh &> /dev/null; then
    if mongosh --eval "db.adminCommand('ping')" --quiet &> /dev/null; then
        echo "✅ MongoDB is already running!"
        mongosh --eval "print('Database: ' + db.getName())" --quiet
        echo ""
        read -p "MongoDB is ready. Press Enter to continue or Ctrl+C to exit..."
        exit 0
    fi
fi

echo "MongoDB is not running. Let's get it set up!"
echo ""
echo "Choose an option:"
echo "1) Use Docker (easiest, recommended)"
echo "2) Install MongoDB locally (macOS)"
echo "3) Install MongoDB locally (Ubuntu/Debian)"
echo "4) Use MongoDB Atlas (cloud, free)"
echo "5) Skip - I'll set it up myself"
echo ""
read -p "Enter your choice (1-5): " choice

case $choice in
    1)
        echo ""
        echo "🐳 Setting up MongoDB with Docker..."
        echo ""
        
        if ! command -v docker &> /dev/null; then
            echo "❌ Docker is not installed."
            echo "Please install Docker from: https://www.docker.com/get-started"
            exit 1
        fi
        
        # Check if container already exists
        if docker ps -a | grep -q patient-empi-mongodb; then
            echo "Container already exists. Starting it..."
            docker start patient-empi-mongodb
        else
            echo "Creating and starting MongoDB container..."
            docker run -d \
                --name patient-empi-mongodb \
                -p 27017:27017 \
                -e MONGO_INITDB_DATABASE=patient-empi \
                -v patient-empi-data:/data/db \
                mongo:7.0
        fi
        
        echo ""
        echo "Waiting for MongoDB to start..."
        sleep 5
        
        if docker ps | grep -q patient-empi-mongodb; then
            echo "✅ MongoDB is running in Docker!"
            echo ""
            echo "Connection string: mongodb://localhost:27017/patient-empi"
            echo ""
            echo "Useful commands:"
            echo "  docker ps                          # View running containers"
            echo "  docker logs patient-empi-mongodb   # View MongoDB logs"
            echo "  docker stop patient-empi-mongodb   # Stop MongoDB"
            echo "  docker start patient-empi-mongodb  # Start MongoDB"
        else
            echo "❌ Failed to start MongoDB container"
            exit 1
        fi
        ;;
        
    2)
        echo ""
        echo "🍎 Installing MongoDB on macOS..."
        echo ""
        
        if ! command -v brew &> /dev/null; then
            echo "❌ Homebrew is not installed."
            echo "Install it from: https://brew.sh"
            exit 1
        fi
        
        echo "Installing MongoDB..."
        brew tap mongodb/brew
        brew install mongodb-community@7.0
        
        echo ""
        echo "Starting MongoDB service..."
        brew services start mongodb-community@7.0
        
        sleep 3
        
        if mongosh --eval "db.adminCommand('ping')" --quiet &> /dev/null; then
            echo "✅ MongoDB installed and running!"
            echo ""
            echo "Connection string: mongodb://localhost:27017/patient-empi"
        else
            echo "⚠️  MongoDB installed but may need manual start"
            echo "Try: brew services start mongodb-community@7.0"
        fi
        ;;
        
    3)
        echo ""
        echo "🐧 Installing MongoDB on Ubuntu/Debian..."
        echo ""
        
        echo "This requires sudo privileges..."
        
        # Import MongoDB public GPG key
        wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -
        
        # Add MongoDB repository
        echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu $(lsb_release -cs)/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
        
        # Update package database
        sudo apt-get update
        
        # Install MongoDB
        sudo apt-get install -y mongodb-org
        
        # Start MongoDB
        sudo systemctl start mongod
        sudo systemctl enable mongod
        
        sleep 3
        
        if mongosh --eval "db.adminCommand('ping')" --quiet &> /dev/null; then
            echo "✅ MongoDB installed and running!"
            echo ""
            echo "Connection string: mongodb://localhost:27017/patient-empi"
        else
            echo "⚠️  MongoDB installed but may need manual start"
            echo "Try: sudo systemctl start mongod"
        fi
        ;;
        
    4)
        echo ""
        echo "☁️  Setting up MongoDB Atlas (Cloud)..."
        echo ""
        echo "Follow these steps:"
        echo ""
        echo "1. Go to: https://www.mongodb.com/cloud/atlas"
        echo "2. Sign up for a free account"
        echo "3. Create a new cluster (M0 Free tier)"
        echo "4. Create a database user"
        echo "5. Whitelist your IP (or 0.0.0.0/0 for development)"
        echo "6. Get your connection string"
        echo "7. Add it to your .env file:"
        echo ""
        echo "   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/patient-empi?retryWrites=true&w=majority"
        echo ""
        echo "For detailed instructions, see: DATABASE_SETUP.md"
        echo ""
        ;;
        
    5)
        echo ""
        echo "📚 Manual setup selected."
        echo ""
        echo "See DATABASE_SETUP.md for detailed instructions:"
        echo "  - Local MongoDB installation"
        echo "  - Docker setup"
        echo "  - MongoDB Atlas setup"
        echo ""
        ;;
        
    *)
        echo "Invalid choice. Exiting."
        exit 1
        ;;
esac

echo ""
echo "================================"
echo "📝 Next Steps:"
echo ""
echo "1. Make sure your .env file has the correct MONGODB_URI"
echo "2. Run: npm install"
echo "3. Run: npm start"
echo ""
echo "For more help, see:"
echo "  - DATABASE_SETUP.md (detailed setup guide)"
echo "  - QUICKSTART.md (quick start guide)"
echo "  - README.md (full documentation)"
echo ""
