import pino from 'pino';
import { config } from '../config.js';

/** Структурированный лог. Персональные данные (телефон, e-mail) в лог не пишутся. */
export const logger = pino({
  level: config.env === 'test' ? 'silent' : config.logLevel,
  redact: { paths: ['req.headers.cookie', 'req.headers.authorization', '*.phone', '*.email'], remove: true },
});
