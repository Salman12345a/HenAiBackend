// MongoDB initialization script for Docker
// This script runs when the MongoDB container starts for the first time

// Switch to the henai database
db = db.getSiblingDB('henai');

// Create collections with indexes
db.createCollection('categories');
db.createCollection('styles');

// Create indexes for categories
db.categories.createIndex({ "name": 1 }, { unique: true });
db.categories.createIndex({ "sortOrder": 1 });
db.categories.createIndex({ "id": 1 }, { unique: true });
db.categories.createIndex({ "isActive": 1, "sortOrder": 1 });

// Create indexes for styles
db.styles.createIndex({ "category": 1, "sortOrder": 1 });
db.styles.createIndex({ "isActive": 1, "category": 1, "sortOrder": 1 });
db.styles.createIndex({ "title": "text", "description": "text", "prompt": "text" });
db.styles.createIndex({ "id": 1 }, { unique: true });
db.styles.createIndex({ "metadata.tags": 1 });
db.styles.createIndex({ "metadata.difficulty": 1 });

print('✅ HenAi database initialized with collections and indexes');

// Insert initial data (optional - can also be done via migration script)
const initialCategories = [
  {
    id: 'objects',
    name: 'objects',
    displayName: 'Objects',
    icon: '🎨',
    description: 'Creative object transformations and artistic renderings',
    isActive: true,
    sortOrder: 1,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'female',
    name: 'female',
    displayName: 'Female',
    icon: '👩',
    description: 'Female portrait styles and transformations',
    isActive: true,
    sortOrder: 2,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'male',
    name: 'male',
    displayName: 'Male',
    icon: '👨',
    description: 'Male portrait styles and transformations',
    isActive: true,
    sortOrder: 3,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'kid',
    name: 'kid',
    displayName: 'Kid (0-6)',
    icon: '👶',
    description: 'Kid portrait styles and transformations for ages 0-6',
    isActive: true,
    sortOrder: 4,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'twez',
    name: 'twez',
    displayName: 'Twez (7-16)',
    icon: '🧒',
    description: 'Tween portrait styles and transformations for ages 7-16',
    isActive: true,
    sortOrder: 5,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'teen',
    name: 'teen',
    displayName: 'Teen (13-18)',
    icon: '🧑',
    description: 'Teen portrait styles and transformations for ages 13-18',
    isActive: true,
    sortOrder: 6,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

try {
  db.categories.insertMany(initialCategories);
  print('✅ Initial categories inserted');
} catch (error) {
  print('⚠️ Categories may already exist:', error.message);
}

print('🎉 MongoDB initialization completed for HenAi backend');
