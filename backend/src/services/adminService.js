import { Op } from 'sequelize';
import ApiError from '../utils/ApiError.js';
import { parsePagination, buildPaginatedResult, idsOrNone } from '../utils/pagination.js';
import {
  User,
  SeekerProfile,
  EmployerProfile,
  Job,
  Internship,
  JobApplication,
  InternshipApplication,
} from '../models/index.js';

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

export const listUsers = async (query = {}) => {
  const { limit, page, dbOffset } = parsePagination(query);
  const where = { role: 'seeker' };
  const and = [];

  if (query.status) and.push({ status: query.status });

  if (query.q) {
    const term = `%${query.q.trim()}%`;
    const matchingProfiles = await SeekerProfile.findAll({
      where: {
        [Op.or]: [{ firstName: { [Op.iLike]: term } }, { lastName: { [Op.iLike]: term } }],
      },
      attributes: ['userId'],
      raw: true,
    });
    const matchingIds = matchingProfiles.map((p) => p.userId);
    and.push({
      [Op.or]: [
        { email: { [Op.iLike]: term } },
        ...(matchingIds.length ? [{ id: { [Op.in]: matchingIds } }] : []),
      ],
    });
  }

  if (and.length) where[Op.and] = and;

  const { rows, count } = await User.findAndCountAll({
    where,
    include: [{ model: SeekerProfile, as: 'seekerProfile' }],
    order: [['createdAt', 'DESC']],
    limit,
    offset: dbOffset,
  });

  const items = await Promise.all(
    rows.map(async (user) => {
      const [jobApplicationCount, internshipApplicationCount] = await Promise.all([
        JobApplication.count({ where: { seekerId: user.id } }),
        InternshipApplication.count({ where: { seekerId: user.id } }),
      ]);
      return {
        ...user.toJSON(),
        jobApplicationCount,
        internshipApplicationCount,
        applicationCount: jobApplicationCount + internshipApplicationCount,
      };
    })
  );

  return buildPaginatedResult(items, count, { limit, page });
};

export const listEmployers = async (query = {}) => {
  const { limit, page, dbOffset } = parsePagination(query);
  const where = { role: 'employer' };
  const and = [];

  if (query.status) and.push({ status: query.status });

  if (query.q) {
    const term = `%${query.q.trim()}%`;
    const matchingProfiles = await EmployerProfile.findAll({
      where: { companyName: { [Op.iLike]: term } },
      attributes: ['userId'],
      raw: true,
    });
    const matchingIds = matchingProfiles.map((p) => p.userId);
    and.push({
      [Op.or]: [
        { email: { [Op.iLike]: term } },
        ...(matchingIds.length ? [{ id: { [Op.in]: matchingIds } }] : []),
      ],
    });
  }

  if (query.approvalStatus) {
    const matchingProfiles = await EmployerProfile.findAll({
      where: { approvalStatus: query.approvalStatus },
      attributes: ['userId'],
      raw: true,
    });
    and.push({ id: { [Op.in]: idsOrNone(matchingProfiles.map((p) => p.userId)) } });
  }

  if (and.length) where[Op.and] = and;

  const { rows, count } = await User.findAndCountAll({
    where,
    include: [{ model: EmployerProfile, as: 'employerProfile' }],
    order: [['createdAt', 'DESC']],
    limit,
    offset: dbOffset,
  });

  const items = await Promise.all(
    rows.map(async (user) => {
      const [jobCount, internshipCount] = await Promise.all([
        Job.count({ where: { employerId: user.id } }),
        Internship.count({ where: { employerId: user.id } }),
      ]);
      return { ...user.toJSON(), jobCount, internshipCount };
    })
  );

  return buildPaginatedResult(items, count, { limit, page });
};

export const updateUserStatus = async (userId, status) => {
  if (!['active', 'pending', 'blocked'].includes(status)) {
    throw new ApiError(400, 'Invalid user status');
  }

  const user = await User.findByPk(userId);
  if (!user || user.role === 'admin') {
    throw new ApiError(404, 'User not found');
  }

  await user.update({ status });
  return user;
};

export const updateEmployerApproval = async (userId, approvalStatus) => {
  if (!['pending', 'approved', 'rejected'].includes(approvalStatus)) {
    throw new ApiError(400, 'Invalid approval status');
  }

  const profile = await EmployerProfile.findOne({ where: { userId } });
  if (!profile) {
    throw new ApiError(404, 'Employer profile not found');
  }

  await profile.update({ approvalStatus });

  const user = await User.findByPk(userId);
  if (user) {
    await user.update({
      status: approvalStatus === 'approved' ? 'active' : approvalStatus === 'rejected' ? 'blocked' : 'pending',
    });
  }

  return EmployerProfile.findOne({
    where: { userId },
    include: [{ model: User, as: 'user', attributes: ['id', 'email', 'status'] }],
  });
};

export const listJobs = async (query = {}) => {
  const { limit, page, dbOffset } = parsePagination(query);
  const where = {};
  const and = [];

  if (query.q) {
    and.push({
      [Op.or]: [
        { title: { [Op.iLike]: `%${query.q}%` } },
        { location: { [Op.iLike]: `%${query.q}%` } },
      ],
    });
  }
  if (query.status) and.push({ status: query.status });
  if (and.length) where[Op.and] = and;

  const { rows, count } = await Job.findAndCountAll({
    where,
    include: [employerInclude],
    order: [['createdAt', 'DESC']],
    limit,
    offset: dbOffset,
  });

  const items = await Promise.all(
    rows.map(async (job) => {
      const totalApplied = await JobApplication.count({ where: { jobId: job.id } });
      return { ...job.toJSON(), totalApplied };
    })
  );

  return buildPaginatedResult(items, count, { limit, page });
};

export const listInternships = async (query = {}) => {
  const { limit, page, dbOffset } = parsePagination(query);
  const where = {};
  const and = [];

  if (query.q) {
    and.push({
      [Op.or]: [
        { title: { [Op.iLike]: `%${query.q}%` } },
        { location: { [Op.iLike]: `%${query.q}%` } },
      ],
    });
  }
  if (query.status) and.push({ status: query.status });
  if (and.length) where[Op.and] = and;

  const { rows, count } = await Internship.findAndCountAll({
    where,
    include: [employerInclude],
    order: [['createdAt', 'DESC']],
    limit,
    offset: dbOffset,
  });

  const items = await Promise.all(
    rows.map(async (internship) => {
      const totalApplied = await InternshipApplication.count({ where: { internshipId: internship.id } });
      return { ...internship.toJSON(), totalApplied };
    })
  );

  return buildPaginatedResult(items, count, { limit, page });
};

export const updateJobStatus = async (jobId, status) => {
  if (!['draft', 'published', 'closed'].includes(status)) {
    throw new ApiError(400, 'Invalid status');
  }
  const job = await Job.findByPk(jobId);
  if (!job) throw new ApiError(404, 'Job not found');
  await job.update({ status });
  return job;
};

export const updateInternshipStatus = async (internshipId, status) => {
  if (!['draft', 'published', 'closed'].includes(status)) {
    throw new ApiError(400, 'Invalid status');
  }
  const internship = await Internship.findByPk(internshipId);
  if (!internship) throw new ApiError(404, 'Internship not found');
  await internship.update({ status });
  return internship;
};

export const deleteJob = async (jobId) => {
  const job = await Job.findByPk(jobId);
  if (!job) throw new ApiError(404, 'Job not found');
  await job.destroy();
  return { id: jobId };
};

export const deleteInternship = async (internshipId) => {
  const internship = await Internship.findByPk(internshipId);
  if (!internship) throw new ApiError(404, 'Internship not found');
  await internship.destroy();
  return { id: internshipId };
};

export const getSeekerApplications = async (seekerId, query = {}) => {
  const seeker = await User.findOne({
    where: { id: seekerId, role: 'seeker' },
    include: [{ model: SeekerProfile, as: 'seekerProfile' }],
  });
  if (!seeker) throw new ApiError(404, 'Seeker not found');

  const { limit, page, dbOffset } = parsePagination(query);
  const type = query.type === 'internship' ? 'internship' : 'job';

  if (type === 'internship') {
    const { rows, count } = await InternshipApplication.findAndCountAll({
      where: { seekerId },
      include: [{ model: Internship, as: 'internship', include: [employerInclude] }],
      order: [['createdAt', 'DESC']],
      limit,
      offset: dbOffset,
    });
    return { seeker, ...buildPaginatedResult(rows, count, { limit, page }) };
  }

  const { rows, count } = await JobApplication.findAndCountAll({
    where: { seekerId },
    include: [{ model: Job, as: 'job', include: [employerInclude] }],
    order: [['createdAt', 'DESC']],
    limit,
    offset: dbOffset,
  });
  return { seeker, ...buildPaginatedResult(rows, count, { limit, page }) };
};
