# HenAi Backend Deployment Guide

## 🚀 Quick Start

### Prerequisites Checklist
- [ ] Node.js 18+ installed
- [ ] MongoDB 7.0+ running
- [ ] Google Cloud Platform account setup
- [ ] GCP Service Account with Storage permissions
- [ ] Docker installed (optional)

### 1. Environment Setup

1. **Copy environment file**
   ```bash
   cp .env.development .env
   ```

2. **Update .env with your values**
   ```env
   MONGODB_URI=mongodb://localhost:27017/henai
   GCP_PROJECT_ID=your-actual-project-id
   GCP_STORAGE_BUCKET=your-actual-bucket-name
   GOOGLE_APPLICATION_CREDENTIALS=./path-to-service-account.json
   ```

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup Database
```bash
# Database will be automatically initialized when you start the server
# Create styles manually through the API or admin interface
```

### 4. Start Development Server
```bash
npm run dev
```

### 5. Verify Installation
- API: http://localhost:3000
- Docs: http://localhost:3000/docs
- Admin: http://localhost:3000/admin
- Health: http://localhost:3000/api/v1/health

## 🐳 Docker Development

### Quick Docker Setup
```bash
# Start all services
docker-compose up -d

# Database will be automatically initialized
# Create styles through the API

# View logs
docker-compose logs -f henai-backend
```

### Services Available
- **Backend API**: http://localhost:3000
- **MongoDB**: localhost:27017
- **Mongo Express**: http://localhost:8081

## ☁️ Google Cloud Platform Setup

### 1. Set GCP Project
```bash
gcloud config set project henai-473304
```

### 2. Enable Required APIs
```bash
gcloud services enable run.googleapis.com
gcloud services enable cloudbuild.googleapis.com
gcloud services enable storage.googleapis.com
```

### 3. Configure Cloud Storage Bucket
```bash
# Your bucket 'henaiofficial' should already exist
# Make it publicly readable for images
gsutil iam ch allUsers:objectViewer gs://henaiofficial
```

### 4. Create Service Account
```bash
gcloud iam service-accounts create henai-backend \
    --display-name="HenAi Backend Service Account"

gcloud projects add-iam-policy-binding henai-473304 \
    --member="serviceAccount:henai-backend@henai-473304.iam.gserviceaccount.com" \
    --role="roles/storage.admin"

gcloud iam service-accounts keys create ./gcp-service-account.json \
    --iam-account=henai-backend@henai-473304.iam.gserviceaccount.com
```

### 5. Setup Secrets Manager
```bash
# MongoDB URI (only secret needed - GCP details are in env vars)
echo "your-mongodb-atlas-connection-string" | gcloud secrets create mongodb-uri --data-file=-
```

### 6. Deploy to Cloud Run
```bash
gcloud builds submit --config cloudbuild.yaml
```

## 🗄️ MongoDB Setup Options

### Option 1: MongoDB Atlas (Recommended)
1. Create account at https://cloud.mongodb.com
2. Create cluster
3. Get connection string
4. Update MONGODB_URI in .env

### Option 2: Local MongoDB
```bash
# Install MongoDB
# macOS
brew install mongodb-community

# Ubuntu
sudo apt install mongodb

# Start MongoDB
mongod --dbpath ./data/db
```

### Option 3: Docker MongoDB
```bash
docker run -d \
  --name henai-mongodb \
  -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=password123 \
  mongo:7.0
```

## 🔧 Configuration Options

### Environment Variables
| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `MONGODB_URI` | MongoDB connection string | Yes | - |
| `GCP_PROJECT_ID` | Google Cloud Project ID | Yes | - |
| `GCP_STORAGE_BUCKET` | GCS bucket name | Yes | - |
| `PORT` | Server port | No | 3000 |
| `NODE_ENV` | Environment | No | development |
| `CORS_ORIGIN` | Allowed origins | No | localhost:3000 |
| `ADMIN_EMAIL` | Admin panel email | No | admin@henai.com |
| `ADMIN_PASSWORD` | Admin panel password | No | admin123 |

### Performance Tuning
```env
# Production optimizations
NODE_ENV=production
RATE_LIMIT_MAX=100
RATE_LIMIT_WINDOW=900000
LOG_LEVEL=info
```

## 📊 Monitoring & Maintenance

### Health Monitoring
```bash
# Check API health
curl http://localhost:3000/api/v1/health

# Check system stats
curl http://localhost:3000/api/v1/stats
```

### Database Maintenance
```bash
# Backup data
npm run seed -- export > backup.json

# Reset database (development only)
npm run seed -- reset

# View database stats
npm run seed -- stats
```

### Log Management
```bash
# View application logs
docker-compose logs -f henai-backend

# Cloud Run logs
gcloud logging read "resource.type=cloud_run_revision"
```

## 🚨 Troubleshooting

### Common Issues

**1. MongoDB Connection Failed**
```bash
# Check MongoDB status
mongosh --eval "db.adminCommand('ping')"

# Verify connection string
echo $MONGODB_URI
```

**2. GCP Storage Access Denied**
```bash
# Verify service account permissions
gcloud iam service-accounts get-iam-policy henai-backend@PROJECT_ID.iam.gserviceaccount.com

# Test bucket access
gsutil ls gs://your-bucket-name
```

**3. Port Already in Use**
```bash
# Find process using port 3000
lsof -i :3000

# Kill process
kill -9 PID
```

**4. Docker Issues**
```bash
# Clean Docker cache
docker system prune -a

# Rebuild containers
docker-compose down
docker-compose up --build
```

### Debug Mode
```bash
# Enable debug logging
export LOG_LEVEL=debug
npm run dev
```

## 🔒 Security Checklist

- [ ] Change default admin credentials
- [ ] Use strong MongoDB passwords
- [ ] Secure GCP service account keys
- [ ] Enable HTTPS in production
- [ ] Configure proper CORS origins
- [ ] Set up rate limiting
- [ ] Enable request logging
- [ ] Regular security updates

## 📈 Performance Optimization

### Database Optimization
- Ensure proper indexes are created
- Monitor query performance
- Use connection pooling
- Regular database maintenance

### API Optimization
- Enable response compression
- Implement caching strategies
- Monitor response times
- Use CDN for static assets

### Cloud Run Optimization
```yaml
# cloudbuild.yaml optimizations
--memory: 1Gi
--cpu: 1
--max-instances: 10
--concurrency: 80
```

## 🆘 Support

For issues and support:
- Check logs first: `docker-compose logs henai-backend`
- Review health endpoint: `/api/v1/health`
- Check system stats: `/api/v1/stats`
- Verify environment variables
- Test database connectivity

---

**🎉 Your HenAi Backend is ready to power the mobile app!**
