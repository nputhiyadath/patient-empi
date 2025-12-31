#!/bin/bash

# Patient EMPI - GitHub Repository Setup Script
# This script helps you initialize and push the project to GitHub

echo "🏥 Patient EMPI - GitHub Repository Setup"
echo "=========================================="
echo ""

# Check if git is installed
if ! command -v git &> /dev/null; then
    echo "❌ Git is not installed. Please install Git first."
    exit 1
fi

# Check if we're already in a git repository
if [ -d .git ]; then
    echo "⚠️  This directory is already a git repository."
    read -p "Do you want to continue and update the remote? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 0
    fi
else
    # Initialize git repository
    echo "📦 Initializing Git repository..."
    git init
    echo "✅ Git repository initialized"
fi

# Create .gitignore if it doesn't exist
if [ ! -f .gitignore ]; then
    echo "📝 Creating .gitignore..."
    cat > .gitignore << 'EOF'
node_modules/
coverage/
.env
*.log
.DS_Store
dist/
build/
data/*.json
!data/sample-data.json
EOF
    echo "✅ .gitignore created"
fi

# Get GitHub repository URL
echo ""
echo "Please create a new repository on GitHub first if you haven't already."
echo "Repository name suggestion: patient-empi"
echo ""
read -p "Enter your GitHub repository URL (e.g., https://github.com/username/patient-empi.git): " REPO_URL

if [ -z "$REPO_URL" ]; then
    echo "❌ No repository URL provided. Exiting."
    exit 1
fi

# Add remote if it doesn't exist
if git remote | grep -q "^origin$"; then
    echo "🔄 Updating remote origin..."
    git remote set-url origin "$REPO_URL"
else
    echo "🔗 Adding remote origin..."
    git remote add origin "$REPO_URL"
fi

echo "✅ Remote added: $REPO_URL"

# Stage all files
echo ""
echo "📦 Staging files..."
git add .

# Create initial commit if needed
if ! git rev-parse HEAD &> /dev/null; then
    echo "💾 Creating initial commit..."
    git commit -m "Initial commit: Patient EMPI system

- Configurable member schema
- Smart fuzzy matching algorithm
- RESTful API with full CRUD operations
- Comprehensive tests
- Docker support
- Complete documentation"
    echo "✅ Initial commit created"
else
    echo "📝 Creating commit..."
    git commit -m "Update: Patient EMPI system" || echo "No changes to commit"
fi

# Push to GitHub
echo ""
read -p "Do you want to push to GitHub now? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "🚀 Pushing to GitHub..."
    
    # Get the current branch name
    BRANCH=$(git rev-parse --abbrev-ref HEAD)
    
    # Push with upstream
    if git push -u origin "$BRANCH"; then
        echo "✅ Successfully pushed to GitHub!"
        echo ""
        echo "🎉 Your repository is now live at:"
        echo "   ${REPO_URL%.git}"
    else
        echo "❌ Failed to push to GitHub. Please check:"
        echo "   1. Your GitHub credentials"
        echo "   2. Repository exists and you have access"
        echo "   3. Try: git push -u origin main (or master)"
    fi
fi

echo ""
echo "=========================================="
echo "✅ Setup Complete!"
echo ""
echo "Next steps:"
echo "  1. Visit your repository on GitHub"
echo "  2. Add a description and topics"
echo "  3. Enable GitHub Actions (if using CI/CD)"
echo "  4. Share your repository!"
echo ""
echo "Quick commands:"
echo "  npm install      - Install dependencies"
echo "  npm start        - Start the server"
echo "  npm test         - Run tests"
echo "  node examples/demo.js - Run interactive demo"
echo ""
echo "Documentation:"
echo "  README.md        - Full documentation"
echo "  QUICKSTART.md    - Quick start guide"
echo "  API_EXAMPLES.md  - API usage examples"
echo ""
