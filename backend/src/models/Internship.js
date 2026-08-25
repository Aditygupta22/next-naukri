import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const Internship = sequelize.define(
  'Internship',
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
    stipendFrom: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'stipend_from',
    },
    stipendTo: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'stipend_to',
    },
    duration: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    ppoAvailable: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'ppo_available',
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
    tableName: 'internships',
  }
);

export default Internship;
