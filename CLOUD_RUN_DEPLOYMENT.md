# 🚀 HenAi Backend - Cloud Run Deployment Guide

Deploy your HenAi backend to Google Cloud Run in **South Asia (asia-south1)** with auto-scaling to **0 instances**.

## 📋 Prerequisites

### 1. Google Cloud Setup
```bash
# Install Google Cloud CLI
# Download from: https://cloud.google.com/sdk/docs/install

# Authenticate
gcloud auth login

# Set project
gcloud config set project henai-473304
```

### 2. Required APIs
The deployment script will enable these automatically:
- Cloud Build API
- Cloud Run API
- Container Registry API
- Secret Manager API

### 3. Secrets Setup
Create these secrets in Google Cloud Secret Manager:

```bash
# MongoDB URI
gcloud secrets create mongodb-uri --data-file=- <<< "your-mongodb-connection-string"

# Admin Password
gcloud secrets create admin-password --data-file=- <<< "your-secure-admin-password"
```

## 🚀 Deployment Options

### Option 1: Automated Deployment (Recommended)

#### Windows (PowerShell):
```powershell
.\deploy.ps1
```

#### Linux/Mac (Bash):
```bash
chmod +x deploy.sh
./deploy.sh
```

### Option 2: Manual Deployment

#### Step 1: Build and Push Image
```bash
# Build the Docker image
docker build -t gcr.io/henai-473304/henai-backend:latest .

# Push to Container Registry
docker push gcr.io/henai-473304/henai-backend:latest
```

#### Step 2: Deploy to Cloud Run
```bash
gcloud run deploy henai-backend \
  --image gcr.io/henai-473304/henai-backend:latest \
  --region asia-south1 \
  --platform managed \
  --allow-unauthenticated \
  --port 3000 \
  --memory 1Gi \
  --cpu 1000m \
  --max-instances 10 \
  --min-instances 0 \
  --concurrency 80 \
  --timeout 300s \
  --cpu-throttling \
  --execution-environment gen2 \
  --set-env-vars NODE_ENV=production,PORT=3000,GCP_PROJECT_ID=henai-473304,GCP_STORAGE_BUCKET=henaiofficial,API_VERSION=v1,LOG_LEVEL=info \
  --set-secrets MONGODB_URI=mongodb-uri:latest,ADMIN_PASSWORD=admin-password:latest
```

### Option 3: Cloud Build (CI/CD)
```bash
# Deploy using Cloud Build configuration
gcloud builds submit --config cloudbuild.yaml .
```

## ⚙️ Configuration Details

### 🌏 Region & Scaling
- **Region**: `asia-south1` (Mumbai, India)
- **Min Instances**: `0` (scales to zero when not in use)
- **Max Instances**: `10` (scales up based on demand)
- **Auto-scaling**: Automatic based on CPU and request load

### 💾 Resources
- **Memory**: `1Gi`
- **CPU**: `1000m` (1 vCPU)
- **Concurrency**: `80` requests per instance
- **Timeout**: `300s` (5 minutes)

### 🔐 Environment Variables
```
NODE_ENV=production
PORT=3000
GCP_PROJECT_ID=henai-473304
GCP_STORAGE_BUCKET=henaiofficial
API_VERSION=v1
LOG_LEVEL=info
```

### 🔑 Secrets (from Secret Manager)
```
MONGODB_URI=mongodb-uri:latest
ADMIN_PASSWORD=admin-password:latest
```

## 🔗 Service URLs

After deployment, your service will be available at:
- **API Base**: `https://henai-backend-[hash]-uc.a.run.app/api/v1`
- **Admin Panel**: `https://henai-backend-[hash]-uc.a.run.app/admin/`
- **Health Check**: `https://henai-backend-[hash]-uc.a.run.app/api/v1/health`

## 🧪 Testing Deployment

### Health Check
```bash
curl https://your-service-url/api/v1/health
```

### API Test
```bash
curl https://your-service-url/api/v1/styles
```

### Admin Panel
Open `https://your-service-url/admin/` in your browser

## 📊 Monitoring & Logs

### View Logs
```bash
gcloud logging read "resource.type=cloud_run_revision AND resource.labels.service_name=henai-backend" --limit 50
```

### Service Status
```bash
gcloud run services describe henai-backend --region=asia-south1
```

### Metrics
- Visit [Cloud Run Console](https://console.cloud.google.com/run)
- Select your service to view metrics, logs, and configuration

## 🔧 Updating Deployment

### Update Environment Variables
```bash
gcloud run services update henai-backend \
  --region asia-south1 \
  --set-env-vars NEW_VAR=value
```

### Update Secrets
```bash
gcloud run services update henai-backend \
  --region asia-south1 \
  --set-secrets NEW_SECRET=secret-name:latest
```

### Scale Configuration
```bash
gcloud run services update henai-backend \
  --region asia-south1 \
  --max-instances 20 \
  --min-instances 1
```

## 💰 Cost Optimization

### Scale-to-Zero Benefits
- **No cost when idle**: With `min-instances=0`, you only pay when requests are being processed
- **Fast cold starts**: Node.js with Alpine Linux starts quickly
- **Efficient resource usage**: 1Gi memory and 1 vCPU for optimal performance/cost ratio

### Estimated Costs (South Asia pricing)
- **CPU**: ~$0.000024 per vCPU-second
- **Memory**: ~$0.0000025 per GiB-second
- **Requests**: ~$0.0000004 per request
- **Scale-to-zero**: $0 when no traffic

## 🚨 Troubleshooting

### Common Issues

#### 1. Build Fails
```bash
# Check build logs
gcloud builds log [BUILD_ID]
```

#### 2. Service Won't Start
```bash
# Check service logs
gcloud logging read "resource.type=cloud_run_revision" --limit 10
```

#### 3. Permission Issues
```bash
# Ensure proper IAM roles
gcloud projects add-iam-policy-binding henai-473304 \
  --member="user:your-email@gmail.com" \
  --role="roles/run.admin"
```

#### 4. Secret Access Issues
```bash
# Grant Cloud Run access to secrets
gcloud projects add-iam-policy-binding henai-473304 \
  --member="serviceAccount:your-compute-sa@henai-473304.iam.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"
```

## 🎯 Next Steps

1. **Custom Domain**: Set up a custom domain for your API
2. **CDN**: Configure Cloud CDN for better performance
3. **Monitoring**: Set up Cloud Monitoring alerts
4. **Backup**: Implement automated database backups
5. **CI/CD**: Set up automated deployments from GitHub

## 📞 Support

If you encounter any issues:
1. Check the troubleshooting section above
2. Review Cloud Run logs in the console
3. Verify all secrets are properly configured
4. Ensure MongoDB connection is accessible from Cloud Run

---

**🎉 Your HenAi backend is now running on Google Cloud Run in South Asia with auto-scaling to zero!**
