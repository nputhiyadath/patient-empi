const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  dateOfBirth: {
    type: String,
    required: true,
    index: true
  },
  ssn: {
    type: String,
    sparse: true,
    index: true
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other', 'unknown']
  },
  phoneNumber: {
    type: String,
    trim: true
  },
  email: {
    type: String,
    trim: true,
    lowercase: true
  },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String
  },
  medicalRecordNumber: {
    type: String,
    sparse: true,
    index: true
  }
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      ret.id = ret._id.toString();
      delete ret._id;
      delete ret.__v;
      return ret;
    }
  }
});

// Compound index for common searches
memberSchema.index({ lastName: 1, dateOfBirth: 1 });
memberSchema.index({ firstName: 1, lastName: 1, dateOfBirth: 1 });

const Member = mongoose.model('Member', memberSchema);

module.exports = Member;
