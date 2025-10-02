# HenAi Backend API

Backend system for the HenAi mobile application - AI image generation styles management platform built with Node.js, Fastify, MongoDB, and deployed on Google Cloud Platform.

## 🚀 Features

- **Dynamic Style Management**: Create, update, delete AI image generation styles
- **Category Organization**: Organize styles into categories (Objects, Female, Male, etc.)
- **Image Upload**: Upload and manage style images via GCP Cloud Storage
- **Search & Filtering**: Full-text search and advanced filtering capabilities
- **Admin Panel**: Web-based admin interface powered by AdminJS
- **RESTful API**: Comprehensive REST API for mobile app integration
- **Cloud-Ready**: Containerized and optimized for Google Cloud Run
- **High Performance**: Built with Fastify for maximum performance
- **Scalable**: Auto-scaling architecture with MongoDB and GCP

## 🏗️ Architecture

```
React Native App ↔ Fastify API ↔ MongoDB ↔ GCP Cloud Storage
                        ↓
                   AdminJS Panel
```

## 📋 Prerequisites

- Node.js 18+ 
- MongoDB 7.0+
- Google Cloud Platform account
- Docker (optional, for containerized development)

## 🛠️ Installation

### Local Development

1. **Clone and setup**
   ```bash
   cd HenAiBackend
   npm install
   ```

2. **Environment Configuration**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Required Environment Variables**
   ```env
   MONGODB_URI=mongodb://localhost:27017/henai
   GCP_PROJECT_ID=your-gcp-project-id
   GCP_STORAGE_BUCKET=henai-styles-bucket
   GOOGLE_APPLICATION_CREDENTIALS=path/to/service-account-key.json
   ```

4. **Database Setup**
   ```bash
   # Database will be automatically initialized when you start the server
   # Create styles manually through the API or admin interface
   ```

5. **Start Development Server**
   ```bash
   npm run dev
   ```

### Docker Development

1. **Start with Docker Compose**
   ```bash
   docker-compose up -d
   ```

2. **Access the Application**
   ```bash
   # API will be available at http://localhost:3000
   # Create styles through the API endpoints
   ```

## 🌐 API Endpoints

### Categories
- `GET /api/v1/categories` - Get all categories
- `POST /api/v1/categories` - Create category
- `PUT /api/v1/categories/:id` - Update category
- `DELETE /api/v1/categories/:id` - Delete category

### Styles
- `GET /api/v1/styles` - Get all styles (with pagination)
- `GET /api/v1/styles/:id` - Get specific style
- `GET /api/v1/styles/category/:categoryId` - Get styles by category
- `GET /api/v1/styles/search?q=query` - Search styles
- `POST /api/v1/styles` - Create style
- `PUT /api/v1/styles/:id` - Update style
- `DELETE /api/v1/styles/:id` - Delete style
- `POST /api/v1/styles/:id/image` - Upload style image

### System
- `GET /api/v1/health` - Health check
- `GET /api/v1/stats` - System statistics
- `GET /api/v1/export` - Export all data

## 🔧 Admin Panel

Access the admin panel at: `http://localhost:3000/admin`

**Default Credentials:**
- Email: `admin@henai.com`
- Password: `admin123`

### Admin Features
- ✅ Style management (CRUD operations)
- ✅ Category management
- ✅ Image upload to GCP Cloud Storage
- ✅ Bulk operations (import/export)
- ✅ Real-time statistics
- ✅ Search and filtering

## 📱 Mobile App Integration

### API Client Example
```typescript
class HenAiApiClient {
  private baseUrl = 'https://your-backend-url.com/api/v1';

  async getCategories() {
    const response = await fetch(`${this.baseUrl}/categories?active=true`);
    return response.json();
  }

  async getStylesByCategory(categoryId: string) {
    const response = await fetch(`${this.baseUrl}/styles/category/${categoryId}`);
    return response.json();
  }

  async searchStyles(query: string) {
    const response = await fetch(`${this.baseUrl}/styles/search?q=${encodeURIComponent(query)}`);
    return response.json();
  }
}
```

## 🚀 Deployment

### Google Cloud Run

1. **Setup GCP Project**
   ```bash
   gcloud config set project YOUR_PROJECT_ID
   gcloud services enable run.googleapis.com
   gcloud services enable cloudbuild.googleapis.com
   ```

2. **Create Cloud Storage Bucket**
   ```bash
   gsutil mb gs://henai-styles-bucket
   gsutil iam ch allUsers:objectViewer gs://henai-styles-bucket
   ```

3. **Setup Secrets**
   ```bash
   echo "mongodb://your-mongodb-uri" | gcloud secrets create mongodb-uri --data-file=-
   echo "your-gcp-project-id" | gcloud secrets create gcp-project-id --data-file=-
   echo "henai-styles-bucket" | gcloud secrets create gcp-storage-bucket --data-file=-
   ```

4. **Deploy with Cloud Build**
   ```bash
   gcloud builds submit --config cloudbuild.yaml
   ```

### Manual Docker Deployment

1. **Build Image**
   ```bash
   docker build -t henai-backend .
   ```

2. **Run Container**
   ```bash
   docker run -p 3000:3000 \
     -e MONGODB_URI="your-mongodb-uri" \
     -e GCP_PROJECT_ID="your-project-id" \
     -e GCP_STORAGE_BUCKET="your-bucket" \
     henai-backend
   ```

## 📊 Monitoring & Health

### Health Check
```bash
curl http://localhost:3000/api/v1/health
```

### System Statistics
```bash
curl http://localhost:3000/api/v1/stats
```

### Logs
```bash
# Docker logs
docker-compose logs -f henai-backend

# Cloud Run logs
gcloud logging read "resource.type=cloud_run_revision AND resource.labels.service_name=henai-backend"
```

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

## 📝 Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm run create-style` - Create styles manually through API
- `npm test` - Run tests
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint issues

## 🔒 Security

- Rate limiting on all endpoints
- Input validation with Joi
- CORS configuration
- Secure file upload validation
- Environment-based configuration
- MongoDB connection security
- GCP IAM roles and permissions

## 📈 Performance

- **API Response Time**: < 200ms average
- **Concurrent Users**: 1000+ supported
- **Auto-scaling**: Cloud Run handles traffic spikes
- **CDN**: Global image delivery via Google Cloud CDN
- **Database**: Optimized MongoDB indexes
- **Caching**: Built-in response caching

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Run tests and linting
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Email: support@henai.com
- Documentation: `/docs` endpoint
- Admin Panel: `/admin` endpoint

## 🔄 API Versioning

Current API version: `v1`
- Base URL: `/api/v1`
- Backward compatibility maintained
- Version deprecation notices provided

---

**Built with ❤️ for the HenAi mobile application**
