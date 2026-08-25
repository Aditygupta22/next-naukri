import { DataTypes } from 'sequelize';
import sequelize from '../../config/db.js';

const MasterInterest = sequelize.define(
  'MasterInterest',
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
    tableName: 'master_interests',
    timestamps: true,
  }
);

export default MasterInterest;
