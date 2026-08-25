import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const InternshipApplication = sequelize.define(
  'InternshipApplication',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    internshipId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'internship_id',
    },
    seekerId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'seeker_id',
    },
    screeningAnswers: {
      type: DataTypes.JSONB,
      defaultValue: [],
      field: 'screening_answers',
    },
    status: {
      type: DataTypes.ENUM(
        'applied',
        'seen',
        'under_review',
        'shortlisted',
        'interview_scheduled',
        'hired',
        'rejected'
      ),
      defaultValue: 'applied',
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: 'internship_applications',
    indexes: [
      {
        unique: true,
        fields: ['internship_id', 'seeker_id'],
      },
    ],
  }
);

export default InternshipApplication;
