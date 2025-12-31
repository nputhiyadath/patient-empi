const fs = require('fs');
const path = require('path');

class ConfigManager {
  constructor() {
    this.schemaPath = path.join(__dirname, '../../config/memberSchema.json');
    this.schema = null;
  }

  loadSchema() {
    try {
      const data = fs.readFileSync(this.schemaPath, 'utf8');
      this.schema = JSON.parse(data);
      return this.schema;
    } catch (error) {
      throw new Error(`Failed to load schema: ${error.message}`);
    }
  }

  getSchema() {
    if (!this.schema) {
      this.loadSchema();
    }
    return this.schema;
  }

  getRequiredFields() {
    const schema = this.getSchema();
    return schema.fields.filter(field => field.required).map(field => field.name);
  }

  getSearchableFields() {
    const schema = this.getSchema();
    return schema.fields.filter(field => field.searchable);
  }

  getMinimumSearchFields() {
    const schema = this.getSchema();
    return schema.searchCriteria.minimumFields;
  }

  getMatchingThreshold() {
    const schema = this.getSchema();
    return schema.matchingThreshold || 0.75;
  }

  getTopMatchesCount() {
    const schema = this.getSchema();
    return schema.topMatchesCount || 5;
  }

  validateMemberData(data) {
    const schema = this.getSchema();
    const errors = [];

    // Check required fields
    const requiredFields = this.getRequiredFields();
    for (const fieldName of requiredFields) {
      if (!data[fieldName] || data[fieldName] === '') {
        errors.push(`Required field '${fieldName}' is missing`);
      }
    }

    // Validate field types and enums
    schema.fields.forEach(field => {
      if (data[field.name] !== undefined && data[field.name] !== null && data[field.name] !== '') {
        // Check enum values
        if (field.enum && !field.enum.includes(data[field.name])) {
          errors.push(`Field '${field.name}' must be one of: ${field.enum.join(', ')}`);
        }

        // Basic type validation
        if (field.type === 'date') {
          const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
          if (!dateRegex.test(data[field.name])) {
            errors.push(`Field '${field.name}' must be a valid date (YYYY-MM-DD)`);
          }
        }
      }
    });

    return {
      valid: errors.length === 0,
      errors
    };
  }

  validateSearchCriteria(criteria) {
    const minimumFields = this.getMinimumSearchFields();
    const errors = [];

    // Check if minimum required search fields are present
    const hasMinimumFields = minimumFields.every(field => 
      criteria[field] !== undefined && criteria[field] !== null && criteria[field] !== ''
    );

    if (!hasMinimumFields) {
      errors.push(`Search must include at least these fields: ${minimumFields.join(', ')}`);
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}

module.exports = new ConfigManager();
