# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-12-29

### Added
- Initial release of Patient EMPI system
- Configurable member schema via JSON configuration
- RESTful API with full CRUD operations
- Smart fuzzy matching algorithm using Levenshtein distance
- Weighted scoring system for patient matching
- Duplicate detection during member creation
- Top-5 closest matches when exact match not found
- Comprehensive unit and integration tests
- Sample data and interactive demo scripts
- Complete API documentation
- Docker support
- Environment-based configuration
- Security headers with Helmet.js
- CORS support
- Request logging with Morgan
- Input validation with express-validator

### Features
- Create new members with validation
- Search members with minimum required fields
- Smart matching with typo tolerance
- Automatic duplicate detection
- Force create option to bypass duplicate check
- Update and delete operations
- Health check endpoint
- Configurable matching thresholds
- Date similarity scoring
- String similarity using Levenshtein distance
- Field weighting for importance

### Testing
- Unit tests for matching service
- Unit tests for configuration manager
- Integration tests for all API endpoints
- Test coverage reporting

### Documentation
- Comprehensive README
- API usage examples
- Configuration guide
- Contributing guidelines
- MIT License

### Examples
- Sample patient data
- Data loading script
- Interactive demo script
- cURL examples
