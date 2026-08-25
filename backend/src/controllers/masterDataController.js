import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import * as masterDataService from '../services/masterDataService.js';

export const search = asyncHandler(async (req, res) => {
  const data = await masterDataService.search(req.params.entity, req.query);
  sendSuccess(res, { message: 'Results fetched', data });
});

export const list = asyncHandler(async (req, res) => {
  const data = await masterDataService.list(req.params.entity, req.query);
  sendSuccess(res, { message: 'Records fetched', data });
});

export const create = asyncHandler(async (req, res) => {
  const data = await masterDataService.create(req.params.entity, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Record created', data });
});

export const update = asyncHandler(async (req, res) => {
  const data = await masterDataService.update(req.params.entity, req.params.id, req.body);
  sendSuccess(res, { message: 'Record updated', data });
});

export const remove = asyncHandler(async (req, res) => {
  const data = await masterDataService.remove(req.params.entity, req.params.id);
  sendSuccess(res, { message: 'Record deleted', data });
});
