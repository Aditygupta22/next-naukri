import { DataTypes } from 'sequelize';
import sequelize from '../../config/db.js';

const MasterIndustry = sequelize.define(
  'MasterIndustry',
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
    tableName: 'master_industries',
    timestamps: true,
  }
);

export default MasterIndustry;
