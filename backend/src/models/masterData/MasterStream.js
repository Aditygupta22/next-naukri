import { DataTypes } from 'sequelize';
import sequelize from '../../config/db.js';

const MasterStream = sequelize.define(
  'MasterStream',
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
    tableName: 'master_streams',
    timestamps: true,
  }
);

export default MasterStream;
