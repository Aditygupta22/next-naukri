import { DataTypes } from 'sequelize';
import sequelize from '../../config/db.js';

const MasterCity = sequelize.define(
  'MasterCity',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    stateId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'state_id',
    },
  },
  {
    tableName: 'master_cities',
    timestamps: true,
    indexes: [{ unique: true, fields: ['name', 'state_id'] }],
  }
);

export default MasterCity;
