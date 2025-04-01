/*
This file contains reusable constants throughout our frontend application

Sources:
- https://vite.dev/guide/env-and-mode -> reading environment variables into client side with Vite projects
*/

export const KEY_GROUPS = {
  QWERTYUIOP: 'QWERTYUIOP',
  ASDFGHJKL: 'ASDFGHJKL',
  ZXCVBNM: 'ZXCVBNM',
  numbers: '1234567890',
  punctuation: '!@#$%^&,.?',
};

export const CARE_CATEGORIES = [
  'general',
  'geriatrics',
  'pediatrics',
  'intensive_care',
  'oncology',
  'palliative_care',
  'neurology',
  'rehabilitation',
  'mental_health',
  'emergency',
  'obstetrics',
];

export const MAXIMUM_TOKEN_SUGGESTIONS = 5;

export const BACKEND_API_URL = import.meta.env.VITE_BACKEND_API_BASE_URL ?? 'http://localhost:8000';

// define speech recognition language settings
export const SPEECH_LANGUAGE = 'en-US';
export const IS_SPEECH_CONTINIOUS = false;
export const IS_SPEECH_INTERIM_RESULTS = true;
export const MAXIMUM_WHISPER_AUDIO_TRACK_LENGTH_SECONDS = 10;
export const SPEECH_CAPTURE_POLLING_INTERVAL_MS = 250;
