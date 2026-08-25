import { DataTypes } from 'sequelize';
import sequelize from '../../config/db.js';

const MasterCourse = sequelize.define(
  'MasterCourse',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true,
    },
  },
  {
    tableName: 'master_courses',
    timestamps: true,
  }
);

export default MasterCourse;
