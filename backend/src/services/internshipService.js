import { Op } from 'sequelize';
import ApiError from '../utils/ApiError.js';
import { Internship, User, EmployerProfile, InternshipApplication } from '../models/index.js';
import { getEmployerCompletion } from '../utils/profileCompletion.js';
import { parseMaybeArray, toNullableInt, toBoolean } from '../utils/parseFields.js';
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
    throw new ApiError(400, 'Create your company profile before posting internships');
  }

  const completion = getEmployerCompletion(profile);
  if (!completion.isComplete) {
    throw new ApiError(400, `Complete company profile first. Missing: ${completion.missing.join(', ')}`);
  }

  return profile;
};

const mapInternshipPayload = (body) => ({
  title: body.title,
  description: body.description,
  rolesResponsibilities: body.rolesResponsibilities || null,
  requiredSkills: parseMaybeArray(body.requiredSkills, []),
  industry: body.industry || null,
  category: body.category || null,
  location: body.location || null,
  stipendFrom: toNullableInt(body.stipendFrom),
  stipendTo: toNullableInt(body.stipendTo),
  duration: body.duration || null,
  ppoAvailable: toBoolean(body.ppoAvailable, false),
  vacancies: toNullableInt(body.vacancies) || 1,
  expectedJoiningDate: body.expectedJoiningDate || null,
  screeningQuestions: parseMaybeArray(body.screeningQuestions, []),
  status: ['draft', 'published', 'closed'].includes(body.status) ? body.status : 'draft',
});

export const createInternship = async (employerId, body) => {
  await ensureEmployerCanPost(employerId);
  const internship = await Internship.create({
    employerId,
    ...mapInternshipPayload(body),
  });
  return Internship.findByPk(internship.id, { include: [employerInclude] });
};

export const updateInternship = async (employerId, internshipId, body) => {
  const internship = await Internship.findOne({ where: { id: internshipId, employerId } });
  if (!internship) {
    throw new ApiError(404, 'Internship not found');
  }

  await internship.update(mapInternshipPayload({ ...internship.toJSON(), ...body }));
  return Internship.findByPk(internship.id, { include: [employerInclude] });
};

export const updateInternshipStatus = async (employerId, internshipId, status) => {
  if (!['draft', 'published', 'closed'].includes(status)) {
    throw new ApiError(400, 'Invalid status');
  }

  if (status === 'published') {
    await ensureEmployerCanPost(employerId);
  }

  const internship = await Internship.findOne({ where: { id: internshipId, employerId } });
  if (!internship) {
    throw new ApiError(404, 'Internship not found');
  }

  await internship.update({ status });
  return internship;
};

export const deleteInternship = async (employerId, internshipId) => {
  const internship = await Internship.findOne({ where: { id: internshipId, employerId } });
  if (!internship) {
    throw new ApiError(404, 'Internship not found');
  }
  await internship.destroy();
  return { id: internshipId };
};

export const listEmployerInternships = async (employerId, query = {}) => {
  const { limit, page, dbOffset } = parsePagination(query);
  const where = { employerId };
  if (query.q) where.title = { [Op.iLike]: `%${query.q}%` };
  if (query.status) where.status = query.status;

  const { rows, count } = await Internship.findAndCountAll({
    where,
    order: [['createdAt', 'DESC']],
    limit,
    offset: dbOffset,
  });

  const items = await Promise.all(
    rows.map(async (internship) => {
      const [totalApplied, shortlisted, rejected] = await Promise.all([
        InternshipApplication.count({ where: { internshipId: internship.id } }),
        InternshipApplication.count({
          where: { internshipId: internship.id, status: { [Op.in]: SHORTLISTED_STATUSES } },
        }),
        InternshipApplication.count({ where: { internshipId: internship.id, status: 'rejected' } }),
      ]);
      return { ...internship.toJSON(), totalApplied, shortlisted, rejected };
    })
  );

  return buildPaginatedResult(items, count, { limit, page });
};

export const getInternshipById = async (internshipId, { publicOnly = false } = {}) => {
  const where = { id: internshipId };
  if (publicOnly) where.status = 'published';

  const internship = await Internship.findOne({ where, include: [employerInclude] });
  if (!internship) {
    throw new ApiError(404, 'Internship not found');
  }
  return internship;
};

export const listPublicInternships = async (query = {}) => {
  const where = { status: 'published' };
  const and = [];

  if (query.q) {
    and.push({
      [Op.or]: [
        { title: { [Op.iLike]: `%${query.q}%` } },
        { description: { [Op.iLike]: `%${query.q}%` } },
        { location: { [Op.iLike]: `%${query.q}%` } },
      ],
    });
  }

  if (query.location) and.push({ location: { [Op.iLike]: `%${query.location}%` } });
  if (query.category) and.push({ category: { [Op.iLike]: `%${query.category}%` } });
  if (query.industry) and.push({ industry: { [Op.iLike]: `%${query.industry}%` } });
  if (query.duration) and.push({ duration: { [Op.iLike]: `%${query.duration}%` } });

  if (query.ppo === 'true' || query.ppo === true) {
    and.push({ ppoAvailable: true });
  }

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

  const stipendMin = Number(query.stipendMin);
  const stipendMax = Number(query.stipendMax);
  if (!Number.isNaN(stipendMin) && query.stipendMin !== undefined && query.stipendMin !== '') {
    and.push({
      [Op.or]: [{ stipendTo: { [Op.gte]: stipendMin } }, { stipendFrom: { [Op.gte]: stipendMin } }],
    });
  }
  if (!Number.isNaN(stipendMax) && query.stipendMax !== undefined && query.stipendMax !== '') {
    and.push({
      [Op.or]: [{ stipendFrom: { [Op.lte]: stipendMax } }, { stipendTo: { [Op.lte]: stipendMax } }],
    });
  }

  if (and.length) where[Op.and] = and;

  return Internship.findAll({
    where,
    include: [employerInclude],
    order: [['createdAt', 'DESC']],
  });
};
