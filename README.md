# Lambda Boilerplate

A simple AWS Lambda boilerplate based on the structure of the `wpeplugins` project, but focused on providing reusable email and Slack notification services.

## Features
- Email sending via AWS SES
- Slack notifications via webhook
- Simple logger utility
- Environment variable support via `.env`

## Getting Started

### 1. Install dependencies

```sh
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in the required values:

```
USE_EMAIL=true
SES_FROM_ADDRESS=your@email.com
NOTIFY_EMAILS=recipient@email.com
AWS_SES_REGION=ap-southeast-2
AWS_PROFILE_NAME=your-aws-profile
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/...
```

### 3. Test Slack notifications

```sh
node slackTest.js
```

### 4. Test Email notifications

Make sure `USE_EMAIL=true` in your `.env` file.

```sh
node emailTest.js
```

## Project Structure

```
/ (root)
  |-- src/
      |-- services/
          |-- email-service.js
          |-- slack-service.js
      |-- utils/
          |-- logger.js
  |-- slackTest.js
  |-- emailTest.js
  |-- .env
  |-- package.json
  |-- README.md
```

## Deployment

This project supports AWS Lambda deployment using CloudFormation and S3. Deployment is managed via scripts and environment-specific profiles.

### 1. Prepare a deployment profile

Copy the example profile:

```sh
cp -r deploymentprofiles/example deploymentprofiles/<your-profile>
```

Edit `deploymentprofiles/<your-profile>/.env` and `cloudformation.yaml` as needed.

### 2. Deploy to AWS

```sh
./scripts/deploy.sh <your-profile>
```

This will:
- Package your Lambda code
- Upload to S3
- Generate and validate a CloudFormation template
- Deploy the stack to AWS

### 3. Invoke the Lambda remotely

Edit `events/event.json` with your test event, then run:

```sh
./scripts/invoke-lambda.sh
```

## Notes
- The email service uses AWS SES and requires valid AWS credentials and permissions.
- The Slack service requires a valid Slack webhook URL.
- Logging is always output to the console.

## License
ISC
