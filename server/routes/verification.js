const express = require('express');
const router = express.Router();
const { check, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const Installation = require('../models/Installation');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/verification/';
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|gif/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Only image files are allowed (jpeg, jpg, png, gif)'));
  },
});

// @route   POST api/verification/analyze-image
// @desc    Analyze an image for solar panel verification
// @access  Private
router.post(
  '/analyze-image',
  [
    auth.verifyToken,
    upload.single('image'),
    [
      check('installationId', 'Installation ID is required').not().isEmpty(),
      check('imageType', 'Image type is required').isIn(['satellite', 'drone', 'rooftop', 'other']),
    ],
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      // Clean up uploaded file if validation fails
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { installationId, imageType, metadata } = req.body;
      const imagePath = req.file.path;

      // Find the installation
      const installation = await Installation.findById(installationId);
      if (!installation) {
        fs.unlinkSync(imagePath); // Clean up file
        return res.status(404).json({ msg: 'Installation not found' });
      }

      // Check if user is authorized
      if (
        installation.user.toString() !== req.user.id &&
        !['admin', 'verifier'].includes(req.user.role)
      ) {
        fs.unlinkSync(imagePath); // Clean up file
        return res.status(401).json({ msg: 'Not authorized' });
      }

      // TODO: Integrate with computer vision model for analysis
      // This is a placeholder for the actual implementation
      const analysisResult = {
        hasSolarPanels: true,
        confidence: 0.92,
        panelCount: installation.systemDetails?.panelCount || 0,
        detectedPanels: installation.systemDetails?.panelCount || 0,
        orientation: installation.systemDetails?.orientation || 'south',
        tiltAngle: installation.systemDetails?.tiltAngle || 30,
        anomalies: [],
        metadata: {}
      };

      // Save the image reference to the installation
      installation.verification.images.push({
        url: `/api/verification/images/${path.basename(imagePath)}`,
        type: imageType,
        timestamp: new Date(),
        metadata: {
          ...JSON.parse(metadata || '{}'),
          analysis: analysisResult,
        },
      });

      // Update verification status if needed
      if (installation.verification.status === 'pending') {
        installation.verification.status = 'in_progress';
      }

      await installation.save();

      res.json({
        success: true,
        imageUrl: `/api/verification/images/${path.basename(imagePath)}`,
        analysis: analysisResult,
      });
    } catch (err) {
      console.error('Error in image analysis:', err);
      // Clean up file in case of error
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      res.status(500).json({ 
        success: false, 
        error: 'Failed to process image',
        details: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  }
);

// @route   GET api/verification/images/:filename
// @desc    Get verification image
// @access  Private
router.get('/images/:filename', auth.verifyToken, (req, res) => {
  const filePath = path.join(__dirname, '..', 'uploads', 'verification', req.params.filename);
  
  // Check if file exists
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ msg: 'Image not found' });
  }

  // TODO: Add authorization check to ensure user has access to this image
  
  res.sendFile(filePath);
});

// @route   POST api/verification/analyze-satellite
// @desc    Analyze satellite imagery for a location
// @access  Private
router.post(
  '/analyze-satellite',
  [
    auth.verifyToken,
    [
      check('latitude', 'Latitude is required').isFloat({ min: -90, max: 90 }),
      check('longitude', 'Longitude is required').isFloat({ min: -180, max: 180 }),
      check('installationId', 'Installation ID is required').not().isEmpty(),
    ],
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { latitude, longitude, installationId, dateRange } = req.body;

      // Find the installation
      const installation = await Installation.findById(installationId);
      if (!installation) {
        return res.status(404).json({ msg: 'Installation not found' });
      }

      // Check if user is authorized
      if (
        installation.user.toString() !== req.user.id &&
        !['admin', 'verifier'].includes(req.user.role)
      ) {
        return res.status(401).json({ msg: 'Not authorized' });
      }

      // TODO: Integrate with satellite imagery API (e.g., Google Earth Engine)
      // This is a placeholder for the actual implementation
      const satelliteData = {
        coordinates: [parseFloat(longitude), parseFloat(latitude)],
        dateRange: dateRange || { start: '2023-01-01', end: new Date().toISOString().split('T')[0] },
        imageAvailable: true,
        cloudCoverage: 0.1,
        resolution: '0.5m',
        source: 'simulated_data',
      };

      // Simulate analysis
      const analysisResult = {
        hasSolarPanels: true,
        confidence: 0.88,
        detectedArea: 25.5, // in square meters
        estimatedCapacity: installation.systemDetails?.totalCapacity || 5000, // in watts
        installationDate: installation.systemDetails?.installationDate || new Date(),
        anomalies: [],
        metadata: {
          ...satelliteData,
          analysisDate: new Date(),
        },
      };

      // Save the analysis to the installation
      installation.verification.satelliteAnalysis = analysisResult;
      
      if (installation.verification.status === 'pending') {
        installation.verification.status = 'in_progress';
      }

      await installation.save();

      res.json({
        success: true,
        analysis: analysisResult,
      });
    } catch (err) {
      console.error('Error in satellite analysis:', err);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to analyze satellite imagery',
        details: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  }
);

// @route   POST api/verification/verify-installation/:id
// @desc    Verify an installation based on collected evidence
// @access  Private/Admin/Verifier
router.post(
  '/verify-installation/:id',
  [
    auth.verifyToken,
    auth.checkRole(['admin', 'verifier']),
    [
      check('status', 'Status is required').isIn(['verified', 'rejected']),
      check('confidenceScore', 'Confidence score must be a number between 0 and 100')
        .optional()
        .isFloat({ min: 0, max: 100 }),
    ],
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { status, confidenceScore, notes } = req.body;
      const installation = await Installation.findById(req.params.id);

      if (!installation) {
        return res.status(404).json({ msg: 'Installation not found' });
      }

      // Update verification status
      installation.verification = {
        ...installation.verification.toObject(),
        status,
        verifiedBy: req.user.id,
        verifiedAt: new Date(),
        confidenceScore: confidenceScore || installation.verification.confidenceScore || null,
        notes: notes || installation.verification.notes || '',
      };

      await installation.save();

      // If verified, update user's verification status
      if (status === 'verified') {
        const user = await User.findById(installation.user);
        if (user) {
          user.isVerified = true;
          user.verificationStatus = 'verified';
          await user.save();
        }

        // TODO: Emit blockchain event for successful verification
        // await emitVerificationEvent(installation, req.user);
      }

      res.json({
        success: true,
        installation,
      });
    } catch (err) {
      console.error('Error in verification:', err);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to verify installation',
        details: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  }
);

// @route   GET api/verification/status/:id
// @desc    Get verification status for an installation
// @access  Private
router.get('/status/:id', auth.verifyToken, async (req, res) => {
  try {
    const installation = await Installation.findById(req.params.id)
      .select('verification user')
      .populate('verifiedBy', ['name', 'email']);

    if (!installation) {
      return res.status(404).json({ msg: 'Installation not found' });
    }

    // Check if user is authorized
    if (
      installation.user.toString() !== req.user.id &&
      !['admin', 'verifier'].includes(req.user.role)
    ) {
      return res.status(401).json({ msg: 'Not authorized' });
    }

    res.json({
      success: true,
      verification: installation.verification,
    });
  } catch (err) {
    console.error('Error getting verification status:', err);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to get verification status',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
});

module.exports = router;
