#!/bin/bash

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

AWS_PROFILE=${AWS_PROFILE_NAME:-default}
FUNCTION_NAME="${FUNCTION_NAME:-lambda-boilerplate}"

print_section "Lambda Invocation"
print_info "AWS Profile: ${BWhite}$AWS_PROFILE${Color_Off}"
print_info "Function Name: ${BWhite}$FUNCTION_NAME${Color_Off}"

if ! aws lambda get-function --function-name $FUNCTION_NAME --profile $AWS_PROFILE &>/dev/null; then
    print_error "Lambda function '$FUNCTION_NAME' not found!\nHave you deployed the function? Try running: ${BWhite}./scripts/deploy.sh${Color_Off}"
fi

if [ ! -f "events/event.json" ]; then
    mkdir -p events
    echo '{}' > events/event.json
    print_success "Created events/event.json template"
fi

print_section "Invoking Remote Lambda"
print_info "Invoking ${BWhite}$FUNCTION_NAME${Color_Off}..."
RESPONSE_FILE="response.json"
if aws lambda invoke \
    --function-name $FUNCTION_NAME \
    --payload fileb://events/event.json \
    --cli-binary-format raw-in-base64-out \
    --profile $AWS_PROFILE \
    $RESPONSE_FILE > /dev/null; then
    print_success "Lambda invoked successfully"
    echo -e "\n${BBlue}=== Response ===${Color_Off}\n"
    cat $RESPONSE_FILE
    rm $RESPONSE_FILE
else
    print_error "Failed to invoke Lambda"
fi
