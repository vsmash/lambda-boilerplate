const EmailService = require('./services/email-service');
const SlackService = require('./services/slack-service');
const logger = require('./utils/logger');

// Example usage
(async () => {
    logger.info('Lambda boilerplate started');

    // Email example
    // const emailService = new EmailService();
    // await emailService.sendEmail('Test Subject', 'Test body', []);

    // Slack example
    // const slackService = new SlackService();
    // await slackService.sendMessage('Hello from Lambda boilerplate!');

    logger.info('Lambda boilerplate finished');
})();
