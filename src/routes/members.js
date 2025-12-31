const express = require('express');
const memberService = require('../services/memberService');
const { body, query, validationResult } = require('express-validator');

const router = express.Router();

/**
 * @route   POST /api/members
 * @desc    Create a new member
 * @access  Public
 */
router.post('/',
  [
    body('firstName').notEmpty().withMessage('First name is required'),
    body('lastName').notEmpty().withMessage('Last name is required'),
    body('dateOfBirth').notEmpty().isDate().withMessage('Valid date of birth is required (YYYY-MM-DD)')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await memberService.createMember(req.body);
      
      if (result.created) {
        return res.status(201).json({
          success: true,
          message: 'Member created successfully',
          data: result.member
        });
      } else {
        return res.status(409).json({
          success: false,
          message: result.message,
          potentialDuplicate: result.potentialDuplicate
        });
      }
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }
);

/**
 * @route   POST /api/members/force
 * @desc    Force create a new member (skip duplicate check)
 * @access  Public
 */
router.post('/force',
  [
    body('firstName').notEmpty().withMessage('First name is required'),
    body('lastName').notEmpty().withMessage('Last name is required'),
    body('dateOfBirth').notEmpty().isDate().withMessage('Valid date of birth is required (YYYY-MM-DD)')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const member = await memberService.forceCreateMember(req.body);
      
      return res.status(201).json({
        success: true,
        message: 'Member created successfully',
        data: member
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }
);

/**
 * @route   GET /api/members/search
 * @desc    Search for members
 * @access  Public
 */
router.get('/search', async (req, res) => {
  try {
    const searchCriteria = req.query;
    const result = await memberService.searchMembers(searchCriteria);

    return res.status(200).json({
      success: true,
      exactMatch: result.exactMatch,
      count: result.matches.length,
      data: result.matches
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * @route   GET /api/members/:id
 * @desc    Get member by ID
 * @access  Public
 */
router.get('/:id', async (req, res) => {
  try {
    const member = await memberService.getMemberById(req.params.id);
    return res.status(200).json({
      success: true,
      data: member
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * @route   GET /api/members
 * @desc    Get all members
 * @access  Public
 */
router.get('/', async (req, res) => {
  try {
    const members = await memberService.getAllMembers();
    return res.status(200).json({
      success: true,
      count: members.length,
      data: members
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * @route   PUT /api/members/:id
 * @desc    Update member
 * @access  Public
 */
router.put('/:id',
  [
    body('firstName').optional().notEmpty().withMessage('First name cannot be empty'),
    body('lastName').optional().notEmpty().withMessage('Last name cannot be empty'),
    body('dateOfBirth').optional().isDate().withMessage('Valid date of birth is required (YYYY-MM-DD)')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const member = await memberService.updateMember(req.params.id, req.body);
      return res.status(200).json({
        success: true,
        message: 'Member updated successfully',
        data: member
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }
);

/**
 * @route   DELETE /api/members/:id
 * @desc    Delete member
 * @access  Public
 */
router.delete('/:id', async (req, res) => {
  try {
    await memberService.deleteMember(req.params.id);
    return res.status(200).json({
      success: true,
      message: 'Member deleted successfully'
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
