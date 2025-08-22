#!/bin/bash

# Colors for output
BGreen='\033[1;32m'
BRed='\033[1;31m'
BBlue='\033[1;34m'
BCyan='\033[1;36m'
BWhite='\033[1;37m'
Color_Off='\033[0m'

print_section() {
    echo -e "\n${BBlue}=== $1 ===${Color_Off}\n"
}
print_success() {
    echo -e "${BGreen}✓ $1${Color_Off}"
}
print_error() {
    echo -e "${BRed}✗ $1${Color_Off}"
    exit 1
}
print_info() {
    echo -e "${BCyan}ℹ $1${Color_Off}"
}

# Check for required arguments
if [ $# -ne 1 ]; then
    print_error "Usage: $0 <profile>"
fi
profile=$1

# Source environment variables
if [ ! -f "deploymentprofiles/$profile/.env" ]; then
    print_error "deploymentprofiles/$profile/.env not found!"
fi
set -a
source "deploymentprofiles/$profile/.env"
set +a

AWS_PROFILE=${AWS_PROFILE_NAME:-default}
STACK_NAME="${FUNCTION_NAME:-lambda-boilerplate}"
BUCKET_NAME="$(aws sts get-caller-identity --query 'Account' --output text --profile $AWS_PROFILE)-lambda-deployments"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
S3_KEY="${STACK_NAME}/${TIMESTAMP}/lambda-${STACK_NAME}.zip"

print_info "AWS Profile: ${BWhite}$AWS_PROFILE${Color_Off}"
print_info "Stack Name: ${BWhite}$STACK_NAME${Color_Off}"
print_info "Bucket: ${BWhite}$BUCKET_NAME${Color_Off}"
print_info "S3 Key: ${BWhite}$S3_KEY${Color_Off}"

# Create deployment package
print_section "Creating Deployment Package"
rm -rf dist
mkdir -p dist
cp -r src/* dist/
cp package.json dist/
[ -f package-lock.json ] && cp package-lock.json dist/
cd dist
npm ci --production
rm -rf node_modules/aws-sdk
cd ..

# Create ZIP file
print_section "Creating ZIP Archive"
cd dist
zip -r ../deployment.zip .
cd ..

# Create S3 bucket if it doesn't exist
print_section "Checking S3 Bucket"
if ! aws s3 ls "s3://$BUCKET_NAME" --profile $AWS_PROFILE 2>&1 > /dev/null; then
    print_info "Creating bucket ${BWhite}$BUCKET_NAME${Color_Off}"
    aws s3 mb "s3://$BUCKET_NAME" --profile $AWS_PROFILE
fi

# Upload to S3
print_section "Uploading to S3"
aws s3 cp ./deployment.zip "s3://${BUCKET_NAME}/${S3_KEY}" --profile $AWS_PROFILE
print_success "Uploaded deployment package to S3"

# Generate CloudFormation template
print_section "Generating CloudFormation Template"
envsubst < "deploymentprofiles/$profile/cloudformation.yaml" > cloudformation.yaml
print_success "Generated cloudformation.yaml"

# Validate CloudFormation template
print_section "Validating CloudFormation Template"
if ! aws cloudformation validate-template --template-body file://cloudformation.yaml --profile "$AWS_PROFILE"; then
    print_error "Template validation failed."
    cat cloudformation.yaml
    exit 1
fi
print_success "Template validation passed"

# Deploy CloudFormation stack
print_section "Deploying CloudFormation Stack"
if ! aws cloudformation deploy \
    --template-file cloudformation.yaml \
    --stack-name "$STACK_NAME" \
    --capabilities CAPABILITY_IAM \
    --parameter-overrides \
        Environment=production \
        CodeS3Bucket="$BUCKET_NAME" \
        CodeS3Key="$S3_KEY" \
    --profile "$AWS_PROFILE"; then
    print_error "Deployment failed."
    aws cloudformation describe-stack-events --stack-name "$STACK_NAME" --profile "$AWS_PROFILE" --query 'StackEvents[0:5]'
    cat cloudformation.yaml
    exit 1
fi

# Clean up
print_section "Cleaning Up"
rm -rf dist deployment.zip
rm -f cloudformation.yaml
print_success "Deployment complete!"
