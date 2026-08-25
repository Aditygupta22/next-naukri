import { Op } from 'sequelize';
import ApiError from '../utils/ApiError.js';
import { Job, User, EmployerProfile, JobApplication } from '../models/index.js';
import { getEmployerCompletion } from '../utils/profileCompletion.js';
import { parseMaybeArray, toNullableInt } from '../utils/parseFields.js';
import { parsePagination, buildPaginatedResult } from '../utils/pagination.js';

const SHORTLISTED_STATUSES = ['shortlisted', 'interview_scheduled', 'hired'];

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

const ensureEmployerCanPost = async (userId) => {
  const profile = await EmployerProfile.findOne({ where: { userId } });
  if (!profile) {
    throw new ApiError(400, 'Create your company profile before posting jobs');
  }

  const completion = getEmployerCompletion(profile);
  if (!completion.isComplete) {
    throw new ApiError(400, `Complete company profile first. Missing: ${completion.missing.join(', ')}`);
  }

  return profile;
};

const mapJobPayload = (body) => ({
  title: body.title,
  description: body.description,
  rolesResponsibilities: body.rolesResponsibilities || null,
  requiredSkills: parseMaybeArray(body.requiredSkills, []),
  industry: body.industry || null,
  category: body.category || null,
  location: body.location || null,
  salaryFrom: toNullableInt(body.salaryFrom),
  salaryTo: toNullableInt(body.salaryTo),
  vacancies: toNullableInt(body.vacancies) || 1,
  expectedJoiningDate: body.expectedJoiningDate || null,
  screeningQuestions: parseMaybeArray(body.screeningQuestions, []),
  status: ['draft', 'published', 'closed'].includes(body.status) ? body.status : 'draft',
});

export const createJob = async (employerId, body) => {
  await ensureEmployerCanPost(employerId);
  const job = await Job.create({
    employerId,
    ...mapJobPayload(body),
  });
  return Job.findByPk(job.id, { include: [employerInclude] });
};

export const updateJob = async (employerId, jobId, body) => {
  const job = await Job.findOne({ where: { id: jobId, employerId } });
  if (!job) {
    throw new ApiError(404, 'Job not found');
  }

  await job.update(mapJobPayload({ ...job.toJSON(), ...body }));
  return Job.findByPk(job.id, { include: [employerInclude] });
};

export const updateJobStatus = async (employerId, jobId, status) => {
  if (!['draft', 'published', 'closed'].includes(status)) {
    throw new ApiError(400, 'Invalid status');
  }

  if (status === 'published') {
    await ensureEmployerCanPost(employerId);
  }

  const job = await Job.findOne({ where: { id: jobId, employerId } });
  if (!job) {
    throw new ApiError(404, 'Job not found');
  }

  await job.update({ status });
  return job;
};

export const deleteJob = async (employerId, jobId) => {
  const job = await Job.findOne({ where: { id: jobId, employerId } });
  if (!job) {
    throw new ApiError(404, 'Job not found');
  }
  await job.destroy();
  return { id: jobId };
};

export const listEmployerJobs = async (employerId, query = {}) => {
  const { limit, page, dbOffset } = parsePagination(query);
  const where = { employerId };
  if (query.q) where.title = { [Op.iLike]: `%${query.q}%` };
  if (query.status) where.status = query.status;

  const { rows, count } = await Job.findAndCountAll({
    where,
    order: [['createdAt', 'DESC']],
    limit,
    offset: dbOffset,
  });

  const items = await Promise.all(
    rows.map(async (job) => {
      const [totalApplied, shortlisted, rejected] = await Promise.all([
        JobApplication.count({ where: { jobId: job.id } }),
        JobApplication.count({ where: { jobId: job.id, status: { [Op.in]: SHORTLISTED_STATUSES } } }),
        JobApplication.count({ where: { jobId: job.id, status: 'rejected' } }),
      ]);
      return { ...job.toJSON(), totalApplied, shortlisted, rejected };
    })
  );

  return buildPaginatedResult(items, count, { limit, page });
};

export const getJobById = async (jobId, { publicOnly = false } = {}) => {
  const where = { id: jobId };
  if (publicOnly) where.status = 'published';

  const job = await Job.findOne({ where, include: [employerInclude] });
  if (!job) {
    throw new ApiError(404, 'Job not found');
  }
  return job;
};

export const listPublicJobs = async (query = {}) => {
  const where = { status: 'published' };
  const and = [];

  if (query.q) {
    and.push({
      [Op.or]: [
        { title: { [Op.iLike]: `%${query.q}%` } },
        { description: { [Op.iLike]: `%${query.q}%` } },
        { location: { [Op.iLike]: `%${query.q}%` } },
        { category: { [Op.iLike]: `%${query.q}%` } },
      ],
    });
  }

  if (query.location) and.push({ location: { [Op.iLike]: `%${query.location}%` } });
  if (query.category) and.push({ category: { [Op.iLike]: `%${query.category}%` } });
  if (query.industry) and.push({ industry: { [Op.iLike]: `%${query.industry}%` } });

  if (query.workMode) {
    const mode = String(query.workMode).toLowerCase();
    if (mode === 'remote') and.push({ location: { [Op.iLike]: '%remote%' } });
    if (mode === 'hybrid') and.push({ location: { [Op.iLike]: '%hybrid%' } });
    if (mode === 'onsite') {
      and.push({
        [Op.and]: [
          { location: { [Op.notILike]: '%remote%' } },
          { location: { [Op.notILike]: '%hybrid%' } },
        ],
      });
    }
  }

  const salaryMin = Number(query.salaryMin);
  const salaryMax = Number(query.salaryMax);
  if (!Number.isNaN(salaryMin) && query.salaryMin !== undefined && query.salaryMin !== '') {
    and.push({
      [Op.or]: [{ salaryTo: { [Op.gte]: salaryMin } }, { salaryFrom: { [Op.gte]: salaryMin } }],
    });
  }
  if (!Number.isNaN(salaryMax) && query.salaryMax !== undefined && query.salaryMax !== '') {
    and.push({
      [Op.or]: [{ salaryFrom: { [Op.lte]: salaryMax } }, { salaryTo: { [Op.lte]: salaryMax } }],
    });
  }

  if (and.length) where[Op.and] = and;

  return Job.findAll({
    where,
    include: [employerInclude],
    order: [['createdAt', 'DESC']],
  });
};
