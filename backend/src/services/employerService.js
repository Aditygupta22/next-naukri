import ApiError from '../utils/ApiError.js';
import { EmployerProfile } from '../models/index.js';
import { getEmployerCompletion } from '../utils/profileCompletion.js';
import { toPublicUploadPath } from '../config/multer.js';

export const getEmployerProfile = async (userId) => {
  const profile = await EmployerProfile.findOne({ where: { userId } });
  if (!profile) {
    throw new ApiError(404, 'Employer profile not found');
  }

  return {
    profile,
    completion: getEmployerCompletion(profile),
  };
};

export const updateEmployerProfile = async (userId, body) => {
  const profile = await EmployerProfile.findOne({ where: { userId } });
  if (!profile) {
    throw new ApiError(404, 'Employer profile not found');
  }

  await profile.update({
    companyName: body.companyName ?? profile.companyName,
    website: body.website ?? profile.website,
    industry: body.industry ?? profile.industry,
    description: body.description ?? profile.description,
    headquarters: body.headquarters ?? profile.headquarters,
    contactEmail: body.contactEmail ?? profile.contactEmail,
    contactPhone: body.contactPhone ?? profile.contactPhone,
  });

  return {
    profile,
    completion: getEmployerCompletion(profile),
  };
};

export const uploadCompanyLogo = async (userId, file) => {
  if (!file) {
    throw new ApiError(400, 'Company logo is required');
  }

  const profile = await EmployerProfile.findOne({ where: { userId } });
  if (!profile) {
    throw new ApiError(404, 'Employer profile not found');
  }

  const companyLogo = toPublicUploadPath('logos', file.filename);
  await profile.update({ companyLogo });

  return {
    profile,
    completion: getEmployerCompletion(profile),
  };
};
