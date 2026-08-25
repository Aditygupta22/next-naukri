import { Op } from 'sequelize';
import ApiError from '../utils/ApiError.js';
import { getSeekerCompletion } from '../utils/profileCompletion.js';
import {
  Job,
  Internship,
  JobApplication,
  InternshipApplication,
  User,
  SeekerProfile,
  EmployerProfile,
} from '../models/index.js';
import { APPLICATION_STATUSES } from '../constants/applicationStatus.js';
import { parseMaybeArray } from '../utils/parseFields.js';
import { parsePagination, buildPaginatedResult, idsOrNone } from '../utils/pagination.js';

const SHORTLISTED_STATUSES = ['shortlisted', 'interview_scheduled', 'hired'];

const seekerInclude = {
  model: User,
  as: 'seeker',
  attributes: ['id', 'email'],
  include: [
    {
      model: SeekerProfile,
      as: 'seekerProfile',
      attributes: ['firstName', 'lastName', 'phone', 'resumeUrl', 'skills', 'profilePicture'],
    },
  ],
};

const employerInclude = {
  model: User,
  as: 'employer',
  attributes: ['id', 'email'],
  include: [
    {
      model: EmployerProfile,
      as: 'employerProfile',
      attributes: ['companyName', 'companyLogo', 'industry', 'headquarters', 'website'],
    },
  ],
};

const ensureSeekerCanApply = async (userId) => {
  const profile = await SeekerProfile.findOne({ where: { userId } });
  if (!profile) {
    throw new ApiError(400, 'Complete your seeker profile before applying');
  }

  const completion = getSeekerCompletion(profile);
  if (!completion.isComplete) {
    throw new ApiError(400, `Complete your profile before applying. Missing: ${completion.missing.join(', ')}`);
  }

  return profile;
};

const resolveSeekerIdsBySearch = async (search) => {
  const term = `%${search.trim()}%`;
  const [profiles, users] = await Promise.all([
    SeekerProfile.findAll({
      where: { [Op.or]: [{ firstName: { [Op.iLike]: term } }, { lastName: { [Op.iLike]: term } }] },
      attributes: ['userId'],
      raw: true,
    }),
    User.findAll({ where: { email: { [Op.iLike]: term }, role: 'seeker' }, attributes: ['id'], raw: true }),
  ]);
  return [...new Set([...profiles.map((p) => p.userId), ...users.map((u) => u.id)])];
};

const getStatusCounts = async (Model, whereBase) => {
  const [total, shortlisted, rejected] = await Promise.all([
    Model.count({ where: whereBase }),
    Model.count({ where: { ...whereBase, status: { [Op.in]: SHORTLISTED_STATUSES } } }),
    Model.count({ where: { ...whereBase, status: 'rejected' } }),
  ]);
  return { total, shortlisted, rejected };
};

export const applyToJob = async (seekerId, jobId, body) => {
  await ensureSeekerCanApply(seekerId);

  const job = await Job.findOne({ where: { id: jobId, status: 'published' } });
  if (!job) {
    throw new ApiError(404, 'Published job not found');
  }

  const existing = await JobApplication.findOne({ where: { jobId, seekerId } });
  if (existing) {
    throw new ApiError(409, 'You have already applied to this job');
  }

  const application = await JobApplication.create({
    jobId,
    seekerId,
    screeningAnswers: parseMaybeArray(body.screeningAnswers, []),
    status: 'applied',
  });

  return JobApplication.findByPk(application.id, {
    include: [{ model: Job, as: 'job' }, seekerInclude],
  });
};

export const applyToInternship = async (seekerId, internshipId, body) => {
  await ensureSeekerCanApply(seekerId);

  const internship = await Internship.findOne({ where: { id: internshipId, status: 'published' } });
  if (!internship) {
    throw new ApiError(404, 'Published internship not found');
  }

  const existing = await InternshipApplication.findOne({ where: { internshipId, seekerId } });
  if (existing) {
    throw new ApiError(409, 'You have already applied to this internship');
  }

  const application = await InternshipApplication.create({
    internshipId,
    seekerId,
    screeningAnswers: parseMaybeArray(body.screeningAnswers, []),
    status: 'applied',
  });

  return InternshipApplication.findByPk(application.id, {
    include: [{ model: Internship, as: 'internship' }, seekerInclude],
  });
};

export const listSeekerJobApplications = async (seekerId, query = {}) => {
  const { limit, page, dbOffset } = parsePagination(query);
  const where = { seekerId };
  if (query.status) where.status = query.status;

  if (query.q) {
    const matchingJobs = await Job.findAll({
      where: { title: { [Op.iLike]: `%${query.q}%` } },
      attributes: ['id'],
      raw: true,
    });
    where.jobId = { [Op.in]: idsOrNone(matchingJobs.map((j) => j.id)) };
  }

  const { rows, count } = await JobApplication.findAndCountAll({
    where,
    include: [{ model: Job, as: 'job', include: [employerInclude] }],
    order: [['createdAt', 'DESC']],
    limit,
    offset: dbOffset,
  });

  return buildPaginatedResult(rows, count, { limit, page });
};

export const listSeekerInternshipApplications = async (seekerId, query = {}) => {
  const { limit, page, dbOffset } = parsePagination(query);
  const where = { seekerId };
  if (query.status) where.status = query.status;

  if (query.q) {
    const matchingInternships = await Internship.findAll({
      where: { title: { [Op.iLike]: `%${query.q}%` } },
      attributes: ['id'],
      raw: true,
    });
    where.internshipId = { [Op.in]: idsOrNone(matchingInternships.map((i) => i.id)) };
  }

  const { rows, count } = await InternshipApplication.findAndCountAll({
    where,
    include: [{ model: Internship, as: 'internship', include: [employerInclude] }],
    order: [['createdAt', 'DESC']],
    limit,
    offset: dbOffset,
  });

  return buildPaginatedResult(rows, count, { limit, page });
};

export const listJobApplicants = async (employerId, jobId, query = {}) => {
  const job = await Job.findOne({ where: { id: jobId, employerId } });
  if (!job) {
    throw new ApiError(404, 'Job not found');
  }

  const { limit, page, dbOffset } = parsePagination(query);
  const where = { jobId };
  if (query.status) where.status = query.status;

  if (query.q) {
    const ids = await resolveSeekerIdsBySearch(query.q);
    where.seekerId = { [Op.in]: idsOrNone(ids) };
  }

  const [{ rows, count }, statusCounts] = await Promise.all([
    JobApplication.findAndCountAll({
      where,
      include: [seekerInclude],
      order: [['createdAt', 'DESC']],
      limit,
      offset: dbOffset,
    }),
    getStatusCounts(JobApplication, { jobId }),
  ]);

  return { job, ...buildPaginatedResult(rows, count, { limit, page }), statusCounts };
};

export const listInternshipApplicants = async (employerId, internshipId, query = {}) => {
  const internship = await Internship.findOne({ where: { id: internshipId, employerId } });
  if (!internship) {
    throw new ApiError(404, 'Internship not found');
  }

  const { limit, page, dbOffset } = parsePagination(query);
  const where = { internshipId };
  if (query.status) where.status = query.status;

  if (query.q) {
    const ids = await resolveSeekerIdsBySearch(query.q);
    where.seekerId = { [Op.in]: idsOrNone(ids) };
  }

  const [{ rows, count }, statusCounts] = await Promise.all([
    InternshipApplication.findAndCountAll({
      where,
      include: [seekerInclude],
      order: [['createdAt', 'DESC']],
      limit,
      offset: dbOffset,
    }),
    getStatusCounts(InternshipApplication, { internshipId }),
  ]);

  return { internship, ...buildPaginatedResult(rows, count, { limit, page }), statusCounts };
};

export const updateJobApplicationStatus = async (employerId, applicationId, status, notes) => {
  if (!APPLICATION_STATUSES.includes(status)) {
    throw new ApiError(400, 'Invalid application status');
  }

  const application = await JobApplication.findByPk(applicationId, {
    include: [{ model: Job, as: 'job' }],
  });

  if (!application || application.job.employerId !== employerId) {
    throw new ApiError(404, 'Application not found');
  }

  await application.update({
    status,
    notes: notes ?? application.notes,
  });

  return JobApplication.findByPk(application.id, {
    include: [{ model: Job, as: 'job' }, seekerInclude],
  });
};

export const updateInternshipApplicationStatus = async (employerId, applicationId, status, notes) => {
  if (!APPLICATION_STATUSES.includes(status)) {
    throw new ApiError(400, 'Invalid application status');
  }

  const application = await InternshipApplication.findByPk(applicationId, {
    include: [{ model: Internship, as: 'internship' }],
  });

  if (!application || application.internship.employerId !== employerId) {
    throw new ApiError(404, 'Application not found');
  }

  await application.update({
    status,
    notes: notes ?? application.notes,
  });

  return InternshipApplication.findByPk(application.id, {
    include: [{ model: Internship, as: 'internship' }, seekerInclude],
  });
};
