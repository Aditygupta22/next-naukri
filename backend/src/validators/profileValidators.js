import { body } from 'express-validator';

export const seekerProfileRules = [
  body('firstName').optional().trim().notEmpty().withMessage('First name cannot be empty'),
  body('lastName').optional().trim().notEmpty().withMessage('Last name cannot be empty'),
  body('phone').optional().trim().isLength({ min: 8, max: 20 }).withMessage('Enter a valid phone number'),
  body('gender')
    .optional({ nullable: true })
    .isIn(['male', 'female', 'other', 'prefer_not_to_say'])
    .withMessage('Invalid gender'),
  body('bio').optional().isLength({ max: 2000 }).withMessage('Bio is too long'),
];

export const employerProfileRules = [
  body('companyName').optional().trim().notEmpty().withMessage('Company name cannot be empty'),
  body('website').optional({ nullable: true, checkFalsy: true }).isURL().withMessage('Website must be a valid URL'),
  body('industry').optional().trim().isLength({ max: 150 }),
  body('description').optional().isLength({ max: 5000 }),
  body('contactEmail').optional({ nullable: true, checkFalsy: true }).isEmail().withMessage('Invalid contact email'),
];
