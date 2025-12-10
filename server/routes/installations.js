const express = require('express');
const router = express.Router();
const { check, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const Installation = require('../models/Installation');
const User = require('../models/User');

// @route   GET api/installations
// @desc    Get all installations for the authenticated user
// @access  Private
router.get('/', auth.verifyToken, async (req, res) => {
  try {
    const installations = await Installation.find({ user: req.user.id })
      .populate('installer', ['name', 'email', 'phone'])
      .sort({ createdAt: -1 });
    res.json(installations);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/installations/:id
// @desc    Get installation by ID
// @access  Private
router.get('/:id', auth.verifyToken, async (req, res) => {
  try {
    const installation = await Installation.findById(req.params.id)
      .populate('user', ['name', 'email', 'phone'])
      .populate('installer', ['name', 'email', 'phone'])
      .populate('documents');
    
    if (!installation) {
      return res.status(404).json({ msg: 'Installation not found' });
    }

    // Check if user is authorized to view this installation
    if (installation.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ msg: 'User not authorized' });
    }

    res.json(installation);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Installation not found' });
    }
    res.status(500).send('Server Error');
  }
});

// @route   POST api/installations
// @desc    Create a new installation
// @access  Private
router.post(
  '/',
  [
    auth.verifyToken,
    [
      check('address', 'Address is required').not().isEmpty(),
      check('systemDetails.panelCount', 'Panel count is required').isInt({ min: 1 }),
      check('systemDetails.panelType', 'Panel type is required').not().isEmpty(),
      check('systemDetails.panelCapacity', 'Panel capacity is required').isFloat({ min: 0 }),
      check('systemDetails.inverterType', 'Inverter type is required').not().isEmpty(),
      check('systemDetails.orientation', 'Orientation is required').not().isEmpty(),
      check('systemDetails.tiltAngle', 'Tilt angle is required').isFloat({ min: 0, max: 90 }),
    ],
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      address,
      systemDetails,
      installer,
      documents = [],
      metadata = {},
    } = req.body;

    try {
      // Create new installation
      const newInstallation = new Installation({
        user: req.user.id,
        installer,
        address: {
          ...address,
          coordinates: [
            parseFloat(address.coordinates[0]),
            parseFloat(address.coordinates[1]),
          ],
        },
        systemDetails: {
          ...systemDetails,
          totalCapacity: systemDetails.panelCount * systemDetails.panelCapacity,
        },
        documents,
        metadata,
      });

      const installation = await newInstallation.save();
      
      // Add installation to user's installations array
      await User.findByIdAndUpdate(
        req.user.id,
        { $push: { installations: installation._id } },
        { new: true }
      );

      res.json(installation);
    } catch (err) {
      console.error(err.message);
      res.status(500).send('Server Error');
    }
  }
);

// @route   PUT api/installations/:id
// @desc    Update an installation
// @access  Private
router.put('/:id', auth.verifyToken, async (req, res) => {
  const {
    address,
    systemDetails,
    installer,
    documents,
    metadata,
  } = req.body;

  // Build installation object
  const installationFields = {};
  
  if (address) installationFields.address = address;
  if (systemDetails) installationFields.systemDetails = systemDetails;
  if (installer) installationFields.installer = installer;
  if (documents) installationFields.documents = documents;
  if (metadata) installationFields.metadata = metadata;

  try {
    let installation = await Installation.findById(req.params.id);

    if (!installation) {
      return res.status(404).json({ msg: 'Installation not found' });
    }

    // Check if user owns the installation or is admin
    if (installation.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ msg: 'User not authorized' });
    }

    // Update installation
    installation = await Installation.findByIdAndUpdate(
      req.params.id,
      { $set: installationFields },
      { new: true }
    );

    res.json(installation);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   DELETE api/installations/:id
// @desc    Delete an installation
// @access  Private
router.delete('/:id', auth.verifyToken, async (req, res) => {
  try {
    const installation = await Installation.findById(req.params.id);

    if (!installation) {
      return res.status(404).json({ msg: 'Installation not found' });
    }

    // Check if user owns the installation or is admin
    if (installation.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ msg: 'User not authorized' });
    }

    await installation.remove();

    // Remove installation from user's installations array
    await User.findByIdAndUpdate(
      req.user.id,
      { $pull: { installations: installation._id } },
      { new: true }
    );

    res.json({ msg: 'Installation removed' });
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Installation not found' });
    }
    res.status(500).send('Server Error');
  }
});

// @route   GET api/installations/nearby
// @desc    Get installations near a location
// @access  Private
router.get('/nearby', auth.verifyToken, async (req, res) => {
  try {
    const { longitude, latitude, maxDistance = 10000 } = req.query; // maxDistance in meters

    if (!longitude || !latitude) {
      return res.status(400).json({ msg: 'Longitude and latitude are required' });
    }

    const installations = await Installation.find({
      'address.coordinates': {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)],
          },
          $maxDistance: parseInt(maxDistance),
        },
      },
      'verification.status': 'verified',
    })
      .select('-user -documents -metadata')
      .limit(50);

    res.json(installations);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST api/installations/:id/verify
// @desc    Verify an installation
// @access  Private/Admin/Verifier
router.post(
  '/:id/verify',
  [
    auth.verifyToken,
    auth.checkRole(['admin', 'verifier']),
    [
      check('status', 'Status is required')
        .isIn(['verified', 'rejected', 'pending', 'in_progress']),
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

    const { status, confidenceScore, notes, images } = req.body;

    try {
      const installation = await Installation.findById(req.params.id);

      if (!installation) {
        return res.status(404).json({ msg: 'Installation not found' });
      }

      // Update verification status
      installation.verification.status = status;
      installation.verification.verifiedBy = req.user.id;
      installation.verification.verifiedAt = Date.now();
      
      if (confidenceScore) installation.verification.confidenceScore = confidenceScore;
      if (notes) installation.verification.notes = notes;
      if (images && Array.isArray(images)) {
        installation.verification.images = [
          ...installation.verification.images,
          ...images.map(img => ({
            url: img.url,
            type: img.type || 'other',
            metadata: img.metadata || {},
          })),
        ];
      }

      // If verified, update user's verification status if needed
      if (status === 'verified') {
        const user = await User.findById(installation.user);
        if (user && !user.isVerified) {
          user.isVerified = true;
          user.verificationStatus = 'verified';
          await user.save();
        }
      }

      await installation.save();
      
      // TODO: Emit blockchain event for verification
      
      res.json(installation);
    } catch (err) {
      console.error(err.message);
      res.status(500).send('Server Error');
    }
  }
);

// @route   POST api/installations/:id/apply-subsidy
// @desc    Apply for subsidy for an installation
// @access  Private
router.post(
  '/:id/apply-subsidy',
  [
    auth.verifyToken,
    [
      check('amount', 'Amount is required').isFloat({ min: 0 }),
      check('currency', 'Currency is required').isString(),
    ],
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { amount, currency } = req.body;

    try {
      const installation = await Installation.findById(req.params.id);

      if (!installation) {
        return res.status(404).json({ msg: 'Installation not found' });
      }

      // Check if user owns the installation
      if (installation.user.toString() !== req.user.id) {
        return res.status(401).json({ msg: 'User not authorized' });
      }

      // Check if installation is verified
      if (installation.verification.status !== 'verified') {
        return res.status(400).json({ 
          msg: 'Installation must be verified before applying for subsidy' 
        });
      }

      // Check if subsidy is already applied for
      if (installation.subsidy.status !== 'not_applied') {
        return res.status(400).json({ 
          msg: 'Subsidy already applied for this installation' 
        });
      }

      // Update subsidy status
      installation.subsidy = {
        status: 'pending',
        amount,
        currency,
        appliedAt: Date.now(),
      };

      await installation.save();
      
      // TODO: Emit blockchain event for subsidy application
      
      res.json(installation);
    } catch (err) {
      console.error(err.message);
      res.status(500).send('Server Error');
    }
  }
);

module.exports = router;
