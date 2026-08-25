import { body } from 'express-validator';

export const jobRules = [
  body('title').trim().notEmpty().withMessage('Job title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('status').optional().isIn(['draft', 'published', 'closed']).withMessage('Invalid status'),
  body('salaryFrom').optional({ nullable: true, checkFalsy: true }).isInt({ min: 0 }),
  body('salaryTo').optional({ nullable: true, checkFalsy: true }).isInt({ min: 0 }),
  body('vacancies').optional({ nullable: true, checkFalsy: true }).isInt({ min: 1 }),
];

export const internshipRules = [
  body('title').trim().notEmpty().withMessage('Internship title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('status').optional().isIn(['draft', 'published', 'closed']).withMessage('Invalid status'),
  body('stipendFrom').optional({ nullable: true, checkFalsy: true }).isInt({ min: 0 }),
  body('stipendTo').optional({ nullable: true, checkFalsy: true }).isInt({ min: 0 }),
  body('vacancies').optional({ nullable: true, checkFalsy: true }).isInt({ min: 1 }),
];

export const statusRules = [
  body('status').isIn(['draft', 'published', 'closed']).withMessage('Invalid status'),
];
