const logger = require('../utils/logger');

class SlackService {
    constructor() {
        this.webhookUrl = process.env.SLACK_WEBHOOK_URL;
        if (!this.webhookUrl) {
            logger.warn('SLACK_WEBHOOK_URL not configured, Slack notifications will be disabled');
        }
    }

    async sendMessage(message, blocks = null) {
        if (!this.webhookUrl) {
            logger.info('Skipping Slack notification - webhook URL not configured');
            return;
        }
        try {
            const payload = {
                text: message,
                ...(blocks && { blocks })
            };
            const response = await fetch(this.webhookUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            logger.info('Slack notification sent successfully');
        } catch (error) {
            logger.error('Failed to send Slack notification:', error);
            throw new Error(`Failed to send Slack notification: ${error.message}`);
        }
    }
}

module.exports = SlackService;
