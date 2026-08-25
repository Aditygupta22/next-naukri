import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const Job = sequelize.define(
  'Job',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    employerId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'employer_id',
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    rolesResponsibilities: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'roles_responsibilities',
    },
    requiredSkills: {
      type: DataTypes.JSONB,
      defaultValue: [],
      field: 'required_skills',
    },
    industry: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },
    category: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },
    location: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    salaryFrom: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'salary_from',
    },
    salaryTo: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'salary_to',
    },
    vacancies: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
    },
    expectedJoiningDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      field: 'expected_joining_date',
    },
    screeningQuestions: {
      type: DataTypes.JSONB,
      defaultValue: [],
      field: 'screening_questions',
    },
    status: {
      type: DataTypes.ENUM('draft', 'published', 'closed'),
      defaultValue: 'draft',
    },
  },
  {
    tableName: 'jobs',
  }
);

export default Job;
