import ApiError from '../utils/ApiError.js';
import { SeekerProfile } from '../models/index.js';
import { getSeekerCompletion } from '../utils/profileCompletion.js';
import { toPublicUploadPath } from '../config/multer.js';

const parseMaybeJson = (value, fallback) => {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch {
      if (Array.isArray(fallback)) {
        return value
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean);
      }
      return fallback;
    }
  }
  return value;
};

export const getSeekerProfile = async (userId) => {
  const profile = await SeekerProfile.findOne({ where: { userId } });
  if (!profile) {
    throw new ApiError(404, 'Seeker profile not found');
  }

  return {
    profile,
    completion: getSeekerCompletion(profile),
  };
};

export const updateSeekerProfile = async (userId, body) => {
  const profile = await SeekerProfile.findOne({ where: { userId } });
  if (!profile) {
    throw new ApiError(404, 'Seeker profile not found');
  }

  const payload = {
    firstName: body.firstName ?? profile.firstName,
    lastName: body.lastName ?? profile.lastName,
    phone: body.phone ?? profile.phone,
    dateOfBirth: body.dateOfBirth ?? profile.dateOfBirth,
    gender: body.gender || profile.gender,
    bio: body.bio ?? profile.bio,
    location: body.location ?? profile.location,
    institute: body.institute ?? profile.institute,
    linkedIn: body.linkedIn ?? profile.linkedIn,
    github: body.github ?? profile.github,
    portfolio: body.portfolio ?? profile.portfolio,
    skills: parseMaybeJson(body.skills, profile.skills || []),
    education: parseMaybeJson(body.education, profile.education || []),
    experience: parseMaybeJson(body.experience, profile.experience || []),
    projects: parseMaybeJson(body.projects, profile.projects || []),
  };

  await profile.update(payload);

  return {
    profile,
    completion: getSeekerCompletion(profile),
  };
};

export const uploadSeekerResume = async (userId, file) => {
  if (!file) {
    throw new ApiError(400, 'Resume file is required');
  }

  const profile = await SeekerProfile.findOne({ where: { userId } });
  if (!profile) {
    throw new ApiError(404, 'Seeker profile not found');
  }

  const resumeUrl = toPublicUploadPath('resumes', file.filename);
  await profile.update({ resumeUrl });

  return {
    profile,
    completion: getSeekerCompletion(profile),
  };
};

export const uploadSeekerAvatar = async (userId, file) => {
  if (!file) {
    throw new ApiError(400, 'Profile picture is required');
  }

  const profile = await SeekerProfile.findOne({ where: { userId } });
  if (!profile) {
    throw new ApiError(404, 'Seeker profile not found');
  }

  const profilePicture = toPublicUploadPath('avatars', file.filename);
  await profile.update({ profilePicture });

  return {
    profile,
    completion: getSeekerCompletion(profile),
  };
};
