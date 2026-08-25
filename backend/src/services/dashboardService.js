import { Op } from 'sequelize';
import {
  User,
  Job,
  Internship,
  JobApplication,
  InternshipApplication,
  EmployerProfile,
  SeekerProfile,
} from '../models/index.js';
import { getSeekerCompletion } from '../utils/profileCompletion.js';

export const getSeekerDashboard = async (userId) => {
  const [jobApps, internshipApps, profile] = await Promise.all([
    JobApplication.count({ where: { seekerId: userId } }),
    InternshipApplication.count({ where: { seekerId: userId } }),
    SeekerProfile.findOne({ where: { userId } }),
  ]);

  const recentJobs = await JobApplication.findAll({
    where: { seekerId: userId },
    include: [{ model: Job, as: 'job', attributes: ['id', 'title', 'status'] }],
    order: [['createdAt', 'DESC']],
    limit: 5,
  });

  const recentInternships = await InternshipApplication.findAll({
    where: { seekerId: userId },
    include: [{ model: Internship, as: 'internship', attributes: ['id', 'title', 'status'] }],
    order: [['createdAt', 'DESC']],
    limit: 5,
  });

  return {
    stats: {
      appliedJobs: jobApps,
      appliedInternships: internshipApps,
      profileCompletion: getSeekerCompletion(profile),
    },
    recentJobs,
    recentInternships,
  };
};

export const getEmployerDashboard = async (userId) => {
  const [activeJobs, activeInternships, jobs, internships] = await Promise.all([
    Job.count({ where: { employerId: userId, status: 'published' } }),
    Internship.count({ where: { employerId: userId, status: 'published' } }),
    Job.findAll({ where: { employerId: userId }, attributes: ['id'] }),
    Internship.findAll({ where: { employerId: userId }, attributes: ['id'] }),
  ]);

  const jobIds = jobs.map((j) => j.id);
  const internshipIds = internships.map((i) => i.id);

  const [totalApplicantsJobs, totalApplicantsInternships, hiredJobs, hiredInternships] =
    await Promise.all([
      jobIds.length ? JobApplication.count({ where: { jobId: { [Op.in]: jobIds } } }) : 0,
      internshipIds.length
        ? InternshipApplication.count({ where: { internshipId: { [Op.in]: internshipIds } } })
        : 0,
      jobIds.length
        ? JobApplication.count({ where: { jobId: { [Op.in]: jobIds }, status: 'hired' } })
        : 0,
      internshipIds.length
        ? InternshipApplication.count({
            where: { internshipId: { [Op.in]: internshipIds }, status: 'hired' },
          })
        : 0,
    ]);

  const recentJobApps = jobIds.length
    ? await JobApplication.findAll({
        where: { jobId: { [Op.in]: jobIds } },
        include: [
          { model: Job, as: 'job', attributes: ['id', 'title'] },
          {
            model: User,
            as: 'seeker',
            attributes: ['id', 'email'],
            include: [{ model: SeekerProfile, as: 'seekerProfile', attributes: ['firstName', 'lastName'] }],
          },
        ],
        order: [['createdAt', 'DESC']],
        limit: 5,
      })
    : [];

  return {
    stats: {
      activeJobs,
      activeInternships,
      totalApplicants: totalApplicantsJobs + totalApplicantsInternships,
      hiredCandidates: hiredJobs + hiredInternships,
    },
    recentApplications: recentJobApps,
  };
};

export const getAdminDashboard = async () => {
  const [
    totalUsers,
    totalEmployers,
    totalJobs,
    totalInternships,
    totalJobApplications,
    totalInternshipApplications,
    pendingEmployers,
  ] = await Promise.all([
    User.count({ where: { role: 'seeker' } }),
    User.count({ where: { role: 'employer' } }),
    Job.count(),
    Internship.count(),
    JobApplication.count(),
    InternshipApplication.count(),
    EmployerProfile.count({ where: { approvalStatus: 'pending' } }),
  ]);

  return {
    stats: {
      totalUsers,
      totalEmployers,
      totalJobs,
      totalInternships,
      totalApplications: totalJobApplications + totalInternshipApplications,
      pendingEmployers,
    },
  };
};
