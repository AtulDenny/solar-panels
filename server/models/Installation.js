const mongoose = require('mongoose');

const InstallationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  installer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  address: {
    street: String,
    city: String,
    state: String,
    country: String,
    postalCode: String,
    coordinates: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number],
        required: true,
      },
    },
  },
  systemDetails: {
    panelCount: {
      type: Number,
      required: true,
    },
    panelType: {
      type: String,
      enum: ['monocrystalline', 'polycrystalline', 'thin-film', 'other'],
      required: true,
    },
    panelCapacity: {
      type: Number, // in watts
      required: true,
    },
    totalCapacity: {
      type: Number, // in watts
      required: true,
    },
    inverterType: {
      type: String,
      enum: ['string', 'micro', 'central', 'hybrid', 'other'],
      required: true,
    },
    installationDate: {
      type: Date,
      default: Date.now,
    },
    orientation: {
      type: String,
      enum: ['north', 'south', 'east', 'west', 'northeast', 'northwest', 'southeast', 'southwest'],
      required: true,
    },
    tiltAngle: {
      type: Number, // in degrees
      required: true,
    },
  },
  verification: {
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'verified', 'rejected'],
      default: 'pending',
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    verifiedAt: Date,
    confidenceScore: Number, // AI confidence score (0-100)
    notes: String,
    images: [{
      url: String,
      type: {
        type: String,
        enum: ['satellite', 'drone', 'rooftop', 'other'],
      },
      timestamp: {
        type: Date,
        default: Date.now,
      },
      metadata: mongoose.Schema.Types.Mixed,
    }],
  },
  subsidy: {
    status: {
      type: String,
      enum: ['not_applied', 'pending', 'approved', 'rejected', 'disbursed'],
      default: 'not_applied',
    },
    amount: Number,
    currency: {
      type: String,
      default: 'USD',
    },
    appliedAt: Date,
    approvedAt: Date,
    disbursedAt: Date,
    transactionHash: String, // Blockchain transaction hash
  },
  documents: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
  }],
  isActive: {
    type: Boolean,
    default: true,
  },
  metadata: mongoose.Schema.Types.Mixed,
}, {
  timestamps: true,
});

// Create index for geospatial queries
InstallationSchema.index({ 'address.coordinates': '2dsphere' });

// Index for common queries
InstallationSchema.index({ user: 1 });
InstallationSchema.index({ 'verification.status': 1 });
InstallationSchema.index({ 'subsidy.status': 1 });

// Virtual for estimated annual production (kWh)
InstallationSchema.virtual('estimatedAnnualProduction').get(function() {
  // Simple estimation: capacity (kW) * sun hours * performance ratio * 365
  const sunHours = 4.5; // average sun hours per day (this should be calculated based on location)
  const performanceRatio = 0.75; // typical performance ratio
  return (this.systemDetails.totalCapacity / 1000) * sunHours * performanceRatio * 365;
});

// Method to update verification status
InstallationSchema.methods.updateVerification = async function(status, userId, notes = '') {
  this.verification.status = status;
  this.verification.verifiedBy = userId;
  this.verification.verifiedAt = Date.now();
  this.verification.notes = notes;
  
  // If verified, update user's verification status if needed
  if (status === 'verified') {
    const user = await mongoose.model('User').findById(this.user);
    if (user && !user.isVerified) {
      user.isVerified = true;
      user.verificationStatus = 'verified';
      await user.save();
    }
  }
  
  return this.save();
};

// Pre-save hook to calculate total capacity
InstallationSchema.pre('save', function(next) {
  if (this.isModified('systemDetails.panelCount') || this.isModified('systemDetails.panelCapacity')) {
    this.systemDetails.totalCapacity = this.systemDetails.panelCount * this.systemDetails.panelCapacity;
  }
  next();
});

module.exports = mongoose.model('Installation', InstallationSchema);
