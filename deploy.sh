#!/bin/bash

# HenAi Backend Cloud Run Deployment Script
# Region: South Asia (asia-south1)
# Auto-scaling: 0-10 instances

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
PROJECT_ID="henai-473304"
SERVICE_NAME="henai-backend"
REGION="asia-south1"
IMAGE_NAME="gcr.io/${PROJECT_ID}/${SERVICE_NAME}"

echo -e "${BLUE}🚀 Starting HenAi Backend deployment to Cloud Run${NC}"
echo -e "${YELLOW}📍 Region: ${REGION}${NC}"
echo -e "${YELLOW}🔧 Project: ${PROJECT_ID}${NC}"

# Check if gcloud is installed and authenticated
if ! command -v gcloud &> /dev/null; then
    echo -e "${RED}❌ gcloud CLI is not installed. Please install it first.${NC}"
    exit 1
fi

# Check if user is authenticated
if ! gcloud auth list --filter=status:ACTIVE --format="value(account)" | grep -q .; then
    echo -e "${RED}❌ Not authenticated with gcloud. Please run 'gcloud auth login'${NC}"
    exit 1
fi

# Set the project
echo -e "${BLUE}🔧 Setting project to ${PROJECT_ID}${NC}"
gcloud config set project ${PROJECT_ID}

# Enable required APIs
echo -e "${BLUE}🔌 Enabling required APIs${NC}"
gcloud services enable cloudbuild.googleapis.com
gcloud services enable run.googleapis.com
gcloud services enable containerregistry.googleapis.com
gcloud services enable secretmanager.googleapis.com

# Build and deploy using Cloud Build
echo -e "${BLUE}🏗️ Building and deploying with Cloud Build${NC}"
gcloud builds submit --config cloudbuild.yaml .

# Get the service URL
SERVICE_URL=$(gcloud run services describe ${SERVICE_NAME} --region=${REGION} --format='value(status.url)')

echo -e "${GREEN}✅ Deployment completed successfully!${NC}"
echo -e "${GREEN}🌐 Service URL: ${SERVICE_URL}${NC}"
echo -e "${GREEN}🔧 Admin Panel: ${SERVICE_URL}/admin/${NC}"
echo -e "${GREEN}🩺 Health Check: ${SERVICE_URL}/api/v1/health${NC}"

# Test the health endpoint
echo -e "${BLUE}🩺 Testing health endpoint...${NC}"
if curl -f "${SERVICE_URL}/api/v1/health" > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Health check passed!${NC}"
else
    echo -e "${YELLOW}⚠️ Health check failed. Service might still be starting up.${NC}"
fi

echo -e "${BLUE}📊 Service configuration:${NC}"
echo -e "  • Region: ${REGION}"
echo -e "  • Min instances: 0 (scales to zero)"
echo -e "  • Max instances: 10"
echo -e "  • Memory: 1Gi"
echo -e "  • CPU: 1000m"
echo -e "  • Concurrency: 80"
echo -e "  • Timeout: 300s"

echo -e "${GREEN}🎉 HenAi Backend is now live in South Asia!${NC}"
