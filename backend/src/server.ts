import { config } from './config.js';
import { createApp } from './app.js';
import { logger } from './lib/logger.js';

const notConfigured = !config.telegram.token && !config.smtp.host;
if (notConfigured) logger.warn('Уведомления не настроены (TELEGRAM_* / SMTP_*): заявки только записываются в файл ' + config.leadsFile);

const server = createApp(config).listen(config.port, () => logger.info(`API заявок: http://localhost:${config.port}/api`));
const stop = () => server.close(() => process.exit(0));
process.on('SIGTERM', stop);
process.on('SIGINT', stop);
