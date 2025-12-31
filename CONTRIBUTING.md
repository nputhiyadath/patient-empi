# Contributing to Patient EMPI

Thank you for considering contributing to Patient EMPI! This document provides guidelines for contributing to the project.

## Code of Conduct

Be respectful and inclusive in all interactions within this project.

## How to Contribute

### Reporting Bugs

Before creating bug reports, please check existing issues. When creating a bug report, include:

- Clear description of the issue
- Steps to reproduce
- Expected behavior
- Actual behavior
- Environment details (OS, Node.js version, etc.)

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion, include:

- Clear description of the enhancement
- Rationale for the enhancement
- Possible implementation approach

### Pull Requests

1. Fork the repository
2. Create a new branch from `main` (`git checkout -b feature/your-feature`)
3. Make your changes
4. Add or update tests as needed
5. Ensure all tests pass (`npm test`)
6. Commit your changes with clear commit messages
7. Push to your fork
8. Submit a pull request

### Coding Standards

- Follow the existing code style
- Use meaningful variable and function names
- Add comments for complex logic
- Write tests for new features
- Keep functions small and focused
- Follow ESLint rules

### Testing

- Write unit tests for new functions
- Write integration tests for new endpoints
- Ensure all tests pass before submitting PR
- Aim for high code coverage

### Commit Messages

- Use present tense ("Add feature" not "Added feature")
- Use imperative mood ("Move cursor to..." not "Moves cursor to...")
- Reference issues and pull requests when relevant

## Development Setup

```bash
# Clone your fork
git clone https://github.com/your-username/patient-empi.git
cd patient-empi

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Run tests
npm test

# Start development server
npm run dev
```

## Project Structure

- `src/` - Source code
  - `routes/` - API routes
  - `services/` - Business logic
  - `repositories/` - Data access
  - `utils/` - Utility functions
- `tests/` - Test files
- `config/` - Configuration files
- `examples/` - Usage examples

## Questions?

Feel free to open an issue for any questions about contributing.
