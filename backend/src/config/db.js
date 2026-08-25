import { Sequelize } from 'sequelize';
import env from './env.js';

const commonOptions = {
  dialect: 'postgres',
  logging: false,
  dialectOptions: env.db.ssl
    ? { ssl: { require: true, rejectUnauthorized: false } }
    : {},
  define: {
    underscored: true,
    timestamps: true,
    paranoid: true,
  },
};

const sequelize = env.db.url
  ? new Sequelize(env.db.url, commonOptions)
  : new Sequelize(env.db.name, env.db.user, env.db.password, {
      host: env.db.host,
      port: env.db.port,
      ...commonOptions,
    });

export const connectDB = async () => {
  await sequelize.authenticate();
  console.log(`PostgreSQL connected (ssl=${env.db.ssl ? 'on' : 'off'})`);
};

export default sequelize;
