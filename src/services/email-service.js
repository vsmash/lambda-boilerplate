const { SESClient, SendRawEmailCommand } = require('@aws-sdk/client-ses');
const logger = require('../utils/logger');
const fs = require('fs').promises;
const path = require('path');
const mime = require('mime-types');

class EmailService {
    constructor() {
        if (!process.env.AWS_LAMBDA_FUNCTION_NAME) {
            process.env.AWS_PROFILE = process.env.AWS_PROFILE_NAME;
            logger.info(`Using AWS profile: ${process.env.AWS_PROFILE}`);
        }
        this.sesClient = new SESClient({
            region: process.env.AWS_SES_REGION || 'ap-southeast-2'
        });
        this.fromAddress = process.env.SES_FROM_ADDRESS;
        this.notifyEmails = (process.env.NOTIFY_EMAILS || '').split(',').map(email => email.trim()).filter(Boolean);
        logger.info('Email service initialized', {
            region: process.env.AWS_SES_REGION,
            fromAddress: this.fromAddress,
            notifyEmails: this.notifyEmails,
            awsProfile: process.env.AWS_PROFILE || 'default'
        });
    }
    async sendEmail(subject, body, attachments = []) {
        if (process.env.USE_EMAIL !== 'true') {
            logger.info('Email notifications are disabled (USE_EMAIL != true)');
            return;
        }
        if (!this.notifyEmails || this.notifyEmails.length === 0) {
            logger.info('No notify emails configured, skipping email notification');
            return;
        }
        try {
            const boundary = `boundary_${Date.now().toString(16)}`;
            const rawEmail = await this.createRawEmail(subject, body, attachments, boundary);
            const command = new SendRawEmailCommand({
                RawMessage: { Data: Buffer.from(rawEmail) },
                Destinations: this.notifyEmails,
                Source: this.fromAddress
            });
            logger.info(`Sending email to ${this.notifyEmails.join(', ')} with ${attachments.length} attachment(s)`);
            await this.sesClient.send(command);
            logger.info('Email sent successfully');
        } catch (error) {
            logger.error('Failed to send email:', error);
            throw new Error(`Failed to send email: ${error.message}`);
        }
    }
    async createRawEmail(subject, body, attachments = [], boundary) {
        const message = [];
        message.push('MIME-Version: 1.0');
        message.push(`From: ${this.fromAddress}`);
        message.push(`To: ${this.notifyEmails.join(', ')}`);
        message.push(`Subject: ${subject}`);
        message.push(`Content-Type: multipart/mixed; boundary="${boundary}"`);
        message.push('');
        message.push(`--${boundary}`);
        message.push('Content-Type: text/plain; charset=UTF-8');
        message.push('Content-Transfer-Encoding: 7bit');
        message.push('');
        message.push(body);
        message.push('');
        for (const attachment of attachments) {
            try {
                const content = await fs.readFile(attachment);
                const filename = path.basename(attachment);
                const now = new Date();
                const dateStr = now.toISOString().replace(/[-:]/g, '').replace(/T/, '_').slice(0, 13);
                const filenameWithDate = filename.replace(/\.xlsx$/, `_${dateStr}.xlsx`);
                const mimeType = mime.lookup(filename) || 'application/octet-stream';
                message.push(`--${boundary}`);
                message.push(`Content-Type: ${mimeType}`);
                message.push('Content-Transfer-Encoding: base64');
                message.push(`Content-Disposition: attachment; filename="${filenameWithDate}"`);
                message.push('');
                message.push(content.toString('base64').match(/.{1,76}/g).join('\n'));
                message.push('');
            } catch (error) {
                logger.error(`Failed to attach file ${attachment}:`, error);
                throw new Error(`Failed to attach file ${attachment}: ${error.message}`);
            }
        }
        message.push(`--${boundary}--`);
        message.push('');
        return message.join('\r\n');
    }
}

module.exports = EmailService;
