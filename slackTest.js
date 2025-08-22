const SlackService = require('./src/services/slack-service');
const logger = require('./src/utils/logger');
require('dotenv').config();

(async () => {
    try {
        logger.info('Starting Slack test...');
        const slack = new SlackService();
        await slack.sendMessage('This is a test message from lambda-boilerplate!');
        logger.info('Slack test message sent.');
    } catch (err) {
        logger.error('Slack test failed:', err);
    }
})();
