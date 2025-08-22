const EmailService = require('./src/services/email-service');
const logger = require('./src/utils/logger');
require('dotenv').config();

(async () => {
    try {
        logger.info('Starting Email test...');
        const email = new EmailService();
        await email.sendEmail('Lambda Boilerplate Email Test', 'This is a test email from lambda-boilerplate!', []);
        logger.info('Email test message sent.');
    } catch (err) {
        logger.error('Email test failed:', err);
    }
})();
