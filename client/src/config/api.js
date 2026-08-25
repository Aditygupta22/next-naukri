const isProd = process.env.NODE_ENV === 'production';
const fallback = isProd ? '' : 'http://localhost:8005/api/v1';

export const API_URL = (process.env.NEXT_PUBLIC_API_URL || fallback).replace(/\/$/, '');
