import { Op } from 'sequelize';
import ApiError from '../utils/ApiError.js';
import { parsePagination, buildPaginatedResult } from '../utils/pagination.js';
import {
  MasterState,
  MasterCity,
  MasterSkill,
  MasterIndustry,
  MasterStream,
  MasterCourse,
  MasterInterest,
} from '../models/index.js';

const REGISTRY = {
  states: { model: MasterState, label: 'State' },
  cities: {
    model: MasterCity,
    label: 'City',
    include: () => [{ model: MasterState, as: 'state' }],
  },
  skills: { model: MasterSkill, label: 'Skill' },
  industries: { model: MasterIndustry, label: 'Industry' },
  streams: { model: MasterStream, label: 'Stream' },
  courses: { model: MasterCourse, label: 'Course' },
  interests: { model: MasterInterest, label: 'Interest' },
};

export const ENTITY_KEYS = Object.keys(REGISTRY);

const getEntity = (entity) => {
  const config = REGISTRY[entity];
  if (!config) throw new ApiError(404, 'Unknown master data entity');
  return config;
};

export const search = async (entity, query = {}) => {
  const { model, include } = getEntity(entity);
  const term = (query.q || '').trim();
  const where = term ? { name: { [Op.iLike]: `%${term}%` } } : {};

  if (entity === 'cities' && query.stateId) {
    where.stateId = query.stateId;
  }

  return model.findAll({
    where,
    include: include ? include() : undefined,
    order: [['name', 'ASC']],
    limit: Math.min(20, parseInt(query.limit, 10) || 10),
  });
};

export const list = async (entity, query = {}) => {
  const { model, include } = getEntity(entity);
  const { limit, page, dbOffset } = parsePagination(query, { defaultLimit: 20 });
  const term = (query.q || '').trim();
  const where = term ? { name: { [Op.iLike]: `%${term}%` } } : {};

  const { rows, count } = await model.findAndCountAll({
    where,
    include: include ? include() : undefined,
    order: [['name', 'ASC']],
    limit,
    offset: dbOffset,
  });

  return buildPaginatedResult(rows, count, { limit, page });
};

export const create = async (entity, body) => {
  const { model, label } = getEntity(entity);
  const name = (body.name || '').trim();
  if (!name) throw new ApiError(400, `${label} name is required`);

  if (entity === 'cities') {
    if (!body.stateId) throw new ApiError(400, 'State is required for a city');
    const [record, created] = await model.findOrCreate({
      where: { name, stateId: body.stateId },
      defaults: { name, stateId: body.stateId },
    });
    if (!created) throw new ApiError(409, `"${name}" already exists in this state`);
    return model.findByPk(record.id, { include: [{ model: MasterState, as: 'state' }] });
  }

  const [record, created] = await model.findOrCreate({ where: { name }, defaults: { name } });
  if (!created) throw new ApiError(409, `${label} "${name}" already exists`);
  return record;
};

export const update = async (entity, id, body) => {
  const { model, label } = getEntity(entity);
  const record = await model.findByPk(id);
  if (!record) throw new ApiError(404, `${label} not found`);

  const payload = {};
  if (body.name?.trim()) payload.name = body.name.trim();
  if (entity === 'cities' && body.stateId) payload.stateId = body.stateId;

  await record.update(payload);
  return entity === 'cities'
    ? model.findByPk(record.id, { include: [{ model: MasterState, as: 'state' }] })
    : record;
};

export const remove = async (entity, id) => {
  const { model, label } = getEntity(entity);
  const record = await model.findByPk(id);
  if (!record) throw new ApiError(404, `${label} not found`);
  await record.destroy();
  return { id };
};
