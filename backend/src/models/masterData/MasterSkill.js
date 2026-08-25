import { DataTypes } from 'sequelize';
import sequelize from '../../config/db.js';

const MasterSkill = sequelize.define(
  'MasterSkill',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
  },
  {
    tableName: 'master_skills',
    timestamps: true,
  }
);

export default MasterSkill;
