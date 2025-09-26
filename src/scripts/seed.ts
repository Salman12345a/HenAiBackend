import { database } from '../config/database';
import { Category, Style } from '../models';
import { runMigration } from './migrate';

// Additional seed data for development/testing
const additionalSeedData = {
  categories: [
    {
      id: 'animals',
      name: 'animals',
      displayName: 'Animals',
      icon: '🐾',
      description: 'Animal transformations and pet portraits',
      isActive: false, // Inactive for testing
      sortOrder: 4,
    },
    {
      id: 'fantasy',
      name: 'fantasy',
      displayName: 'Fantasy',
      icon: '🧙‍♂️',
      description: 'Fantasy and mythical transformations',
      isActive: true,
      sortOrder: 5,
    },
  ],
  styles: [
    {
      id: 'test-1',
      title: 'Dragon Transformation',
      description: 'Transform into a majestic dragon in a fantasy setting',
      prompt: 'Transform the subject into a powerful dragon with scales, wings, and magical aura in a mystical landscape.',
      category: 'fantasy',
      imageUrl: '',
      isActive: true,
      sortOrder: 1,
      metadata: {
        tags: ['dragon', 'fantasy', 'mythical', 'transformation'],
        difficulty: 'Hard',
        estimatedTime: 25,
      },
    },
    {
      id: 'test-2',
      title: 'Pet Portrait Style',
      description: 'Transform into a cute pet with artistic background',
      prompt: 'Transform the subject into an adorable pet (dog or cat) with artistic watercolor background.',
      category: 'animals',
      imageUrl: '',
      isActive: false, // Inactive for testing
      sortOrder: 1,
      metadata: {
        tags: ['pet', 'cute', 'watercolor', 'artistic'],
        difficulty: 'Easy',
        estimatedTime: 10,
      },
    },
    {
      id: 'test-3',
      title: 'Wizard Portrait',
      description: 'Transform into a wise wizard with magical elements',
      prompt: 'Transform the subject into a wise wizard with robes, staff, and magical sparkles in an ancient library setting.',
      category: 'fantasy',
      imageUrl: '',
      isActive: true,
      sortOrder: 2,
      metadata: {
        tags: ['wizard', 'magic', 'library', 'ancient'],
        difficulty: 'Medium',
        estimatedTime: 18,
      },
    },
  ],
};

async function runSeed() {
  try {
    console.log('🌱 Starting seed process...');

    // Connect to database
    await database.connect();

    // Run base migration first
    console.log('📦 Running base migration...');
    await runMigration();

    // Add additional seed data
    console.log('🌱 Adding additional seed data...');

    // Insert additional categories
    console.log('📁 Inserting additional categories...');
    const additionalCategories = await Category.insertMany(additionalSeedData.categories);
    console.log(`✅ Inserted ${additionalCategories.length} additional categories`);

    // Insert additional styles
    console.log('🎨 Inserting additional styles...');
    const additionalStyles = await Style.insertMany(additionalSeedData.styles);
    console.log(`✅ Inserted ${additionalStyles.length} additional styles`);

    // Generate final statistics
    const stats = await generateStats();
    
    console.log(`
🌱 Seed Process Complete!

📊 Final Database Statistics:
   Total Categories: ${stats.totalCategories}
   Active Categories: ${stats.activeCategories}
   Inactive Categories: ${stats.inactiveCategories}
   
   Total Styles: ${stats.totalStyles}
   Active Styles: ${stats.activeStyles}
   Inactive Styles: ${stats.inactiveStyles}

📋 Categories Overview:
${stats.categoriesOverview.map(cat => 
  `   - ${cat.displayName} (${cat.name}): ${cat.styleCount} styles ${cat.isActive ? '✅' : '❌'}`
).join('\n')}

📋 Styles by Difficulty:
${stats.difficultyBreakdown.map(diff => 
  `   - ${diff._id || 'Unspecified'}: ${diff.count} styles`
).join('\n')}
    `);

    console.log('✅ Seed process completed successfully!');
  } catch (error) {
    console.error('❌ Seed process failed:', error);
    throw error;
  } finally {
    await database.disconnect();
  }
}

async function generateStats() {
  const [
    totalCategories,
    activeCategories,
    totalStyles,
    activeStyles,
    categoriesWithCounts,
    difficultyBreakdown,
  ] = await Promise.all([
    Category.countDocuments(),
    Category.countDocuments({ isActive: true }),
    Style.countDocuments(),
    Style.countDocuments({ isActive: true }),
    Category.aggregate([
      {
        $lookup: {
          from: 'styles',
          localField: 'name',
          foreignField: 'category',
          as: 'styles'
        }
      },
      {
        $project: {
          name: 1,
          displayName: 1,
          isActive: 1,
          sortOrder: 1,
          styleCount: { $size: '$styles' }
        }
      },
      { $sort: { sortOrder: 1 } }
    ]),
    Style.aggregate([
      { $group: { _id: '$metadata.difficulty', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]),
  ]);

  return {
    totalCategories,
    activeCategories,
    inactiveCategories: totalCategories - activeCategories,
    totalStyles,
    activeStyles,
    inactiveStyles: totalStyles - activeStyles,
    categoriesOverview: categoriesWithCounts,
    difficultyBreakdown,
  };
}

// Utility function to reset database (development only)
async function resetDatabase() {
  try {
    console.log('🗑️ Resetting database...');
    
    await database.connect();
    
    await Promise.all([
      Style.deleteMany({}),
      Category.deleteMany({}),
    ]);
    
    console.log('✅ Database reset completed');
  } catch (error) {
    console.error('❌ Database reset failed:', error);
    throw error;
  } finally {
    await database.disconnect();
  }
}

// CLI interface
async function main() {
  const command = process.argv[2];
  
  switch (command) {
    case 'seed':
      await runSeed();
      break;
    case 'reset':
      await resetDatabase();
      break;
    case 'stats':
      await database.connect();
      const stats = await generateStats();
      console.log('📊 Database Statistics:', JSON.stringify(stats, null, 2));
      await database.disconnect();
      break;
    default:
      console.log(`
🌱 HenAi Backend Seed Script

Usage:
  npm run seed           # Run full seed process (migration + additional data)
  tsx src/scripts/seed.ts seed    # Same as above
  tsx src/scripts/seed.ts reset   # Reset database (delete all data)
  tsx src/scripts/seed.ts stats   # Show database statistics

Available commands:
  seed   - Run complete seeding process
  reset  - Reset database (development only)
  stats  - Show current database statistics
      `);
      process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main()
    .then(() => {
      console.log('🎉 Seed script completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Seed script failed:', error);
      process.exit(1);
    });
}

export { runSeed, resetDatabase, generateStats };
