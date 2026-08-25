import { DataTypes } from 'sequelize';
import sequelize from '../../config/db.js';

const MasterState = sequelize.define(
  'MasterState',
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
    tableName: 'master_states',
    timestamps: true,
  }
);

export default MasterState;
