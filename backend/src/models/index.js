import sequelize from '../config/db.js';
import env from '../config/env.js';
import User from './User.js';
import SeekerProfile from './SeekerProfile.js';
import EmployerProfile from './EmployerProfile.js';
import Job from './Job.js';
import Internship from './Internship.js';
import JobApplication from './JobApplication.js';
import InternshipApplication from './InternshipApplication.js';
import MasterState from './masterData/MasterState.js';
import MasterCity from './masterData/MasterCity.js';
import MasterSkill from './masterData/MasterSkill.js';
import MasterIndustry from './masterData/MasterIndustry.js';
import MasterStream from './masterData/MasterStream.js';
import MasterCourse from './masterData/MasterCourse.js';
import MasterInterest from './masterData/MasterInterest.js';

User.hasOne(SeekerProfile, { foreignKey: 'userId', as: 'seekerProfile', onDelete: 'CASCADE' });
SeekerProfile.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasOne(EmployerProfile, { foreignKey: 'userId', as: 'employerProfile', onDelete: 'CASCADE' });
EmployerProfile.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasMany(Job, { foreignKey: 'employerId', as: 'jobs', onDelete: 'CASCADE' });
Job.belongsTo(User, { foreignKey: 'employerId', as: 'employer' });

User.hasMany(Internship, { foreignKey: 'employerId', as: 'internships', onDelete: 'CASCADE' });
Internship.belongsTo(User, { foreignKey: 'employerId', as: 'employer' });

User.hasMany(JobApplication, { foreignKey: 'seekerId', as: 'jobApplications', onDelete: 'CASCADE' });
JobApplication.belongsTo(User, { foreignKey: 'seekerId', as: 'seeker' });
Job.hasMany(JobApplication, { foreignKey: 'jobId', as: 'applications', onDelete: 'CASCADE' });
JobApplication.belongsTo(Job, { foreignKey: 'jobId', as: 'job' });

User.hasMany(InternshipApplication, {
  foreignKey: 'seekerId',
  as: 'internshipApplications',
  onDelete: 'CASCADE',
});
InternshipApplication.belongsTo(User, { foreignKey: 'seekerId', as: 'seeker' });
Internship.hasMany(InternshipApplication, {
  foreignKey: 'internshipId',
  as: 'applications',
  onDelete: 'CASCADE',
});
InternshipApplication.belongsTo(Internship, { foreignKey: 'internshipId', as: 'internship' });

MasterState.hasMany(MasterCity, { foreignKey: 'stateId', as: 'cities', onDelete: 'CASCADE' });
MasterCity.belongsTo(MasterState, { foreignKey: 'stateId', as: 'state' });

export const syncModels = async () => {
  await sequelize.sync({ alter: !env.isProd });
  console.log(`Database models synced${env.isProd ? '' : ' (alter)'}`);
};

export {
  sequelize,
  User,
  SeekerProfile,
  EmployerProfile,
  Job,
  Internship,
  JobApplication,
  InternshipApplication,
  MasterState,
  MasterCity,
  MasterSkill,
  MasterIndustry,
  MasterStream,
  MasterCourse,
  MasterInterest,
};
