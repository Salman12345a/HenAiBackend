import { database } from '../config/database';
import { Category, Style } from '../models';
import { v4 as uuidv4 } from 'uuid';

// Migration data from the original HenAi app
const migrationData = {
  categories: [
    {
      id: 'objects',
      name: 'objects',
      displayName: 'Objects',
      icon: '🎨',
      description: 'Creative object transformations and artistic renderings',
      isActive: true,
      sortOrder: 1,
    },
    {
      id: 'female',
      name: 'female',
      displayName: 'Female',
      icon: '👩',
      description: 'Female portrait styles and transformations',
      isActive: true,
      sortOrder: 2,
    },
    {
      id: 'male',
      name: 'male',
      displayName: 'Male',
      icon: '👨',
      description: 'Male portrait styles and transformations',
      isActive: true,
      sortOrder: 3,
    },
  ],
  styles: [
    // Objects Category
    {
      id: '1',
      title: 'The Collectible Figurine',
      description: 'Transform into a detailed 1/7 scale collectible figurine with packaging',
      prompt: 'If no image is provided, please ask the user to upload an image first. Once an image is uploaded, create a 1/7 scale commercialized figurine of the subject from the uploaded image, in a realistic style, in a real environment. The figurine is placed on a computer desk. The figurine has a round transparent acrylic base, with no text on the base. The content on the computer screen is a 3D modeling process of this figurine. Next to the computer screen is a toy packaging box, designed in a style reminiscent of high-quality collectible figures, printed with original artwork. The packaging features two-dimensional flat illustrations.',
      category: 'objects',
      imageUrl: '',
      isActive: true,
      sortOrder: 1,
      metadata: {
        tags: ['figurine', 'collectible', '3d', 'packaging'],
        difficulty: 'Medium',
        estimatedTime: 15,
      },
    },
    {
      id: '2',
      title: 'The Blueprint Statue',
      description: 'Create a life-size concrete statue with architectural blueprints',
      prompt: 'If no image is provided, please ask the user to upload an image first. Once an image is uploaded, create a full-scale, life-size statue of the subject from the uploaded image, made of concrete. The statue stands in a serene art gallery setting. Next to the statue, a large architectural blueprint is unrolled on a drafting table. The blueprint, drawn with technical precision, is a detailed plan for the statue itself, showing cross-sections and material specifications. A single photorealistic rendering of the finished statue is pinned to the wall, revealing the exact scene the viewer is looking at.',
      category: 'objects',
      imageUrl: '',
      isActive: true,
      sortOrder: 2,
      metadata: {
        tags: ['statue', 'blueprint', 'architecture', 'concrete'],
        difficulty: 'Hard',
        estimatedTime: 20,
      },
    },
    {
      id: '3',
      title: 'The Painter\'s Studio',
      description: 'Oil painting in an artist\'s studio with recursive elements',
      prompt: 'If no image is provided, please ask the user to upload an image first. Once an image is uploaded, render a highly detailed, realistic oil painting of the subject from the uploaded image, sitting on an easel in a cluttered artists studio. The painting depicts the very studio its in, including the easel and the unfinished painting itself. Scattered on a nearby table are the artists tools—brushes, a palette with dabs of paint, and a reference photograph. The photograph is the exact scene you are viewing, but in a raw, unedited form, showing the initial setup before the painting began.',
      category: 'objects',
      imageUrl: '',
      isActive: true,
      sortOrder: 3,
      metadata: {
        tags: ['painting', 'studio', 'oil', 'recursive'],
        difficulty: 'Hard',
        estimatedTime: 25,
      },
    },
    {
      id: '4',
      title: 'Harry Potter Transformation',
      description: 'Transform into a Hogwarts student with magical elements',
      prompt: 'If no image is provided, please ask the user to upload an image first. Once an image is uploaded, transform the subject from the uploaded image into a Harry Potter–themed student, dressed in Hogwarts attire and holding a wand. The background should be mysterious, featuring Hogwarts castle in the distance with glowing fireflies and magical components floating in the air. The entire scene should look ultra realistic, cinematic, and immersive.',
      category: 'objects',
      imageUrl: '',
      isActive: true,
      sortOrder: 4,
      metadata: {
        tags: ['harry potter', 'hogwarts', 'magic', 'fantasy'],
        difficulty: 'Medium',
        estimatedTime: 12,
      },
    },
    {
      id: '5',
      title: 'The Passport Portrait',
      description: 'Professional passport-style photo with formal attire',
      prompt: 'If no image is provided, please ask the user to upload an image first. Once an image is uploaded, turn the subject from the uploaded image into a formal passport-size photo. The subject should be dressed in a formal black suit with a red tie and a white inner shirt. The background must be plain sky blue. The photo should be 51x51mm in size, square orientation, and the subject\'s face must remain unchanged.',
      category: 'objects',
      imageUrl: '',
      isActive: true,
      sortOrder: 5,
      metadata: {
        tags: ['passport', 'formal', 'portrait', 'official'],
        difficulty: 'Easy',
        estimatedTime: 8,
      },
    },
    {
      id: '6',
      title: 'The Collector\'s Showcase',
      description: 'Detailed figurine with life-size subject cleaning it',
      prompt: 'If no image is provided, please ask the user to upload an image first. Once an image is uploaded, create a highly detailed, 1/7 scale collectible figurine of the subject from the uploaded image, in a realistic style. The figurine should be placed on a sleek computer desk with a round transparent acrylic stand. The scene is set in a modern, well-lit studio room with soft ambient lighting, where shelves in the background are filled with various action figures and collectibles. Next to the desk, include the same subject from the uploaded image in life-size, dressed identically, gently cleaning the figurine with a fine brush. The environment should look natural and professional, showcasing the craftsmanship of the figure while giving a clear sense of scale and attention to detail. Render the entire image to look exactly like a photograph taken with an iPhone: wide-angle framing, natural depth of field, soft lighting, realistic reflections, and subtle contrast characteristic of iPhone captures.',
      category: 'objects',
      imageUrl: '',
      isActive: true,
      sortOrder: 6,
      metadata: {
        tags: ['figurine', 'collector', 'showcase', 'iphone'],
        difficulty: 'Hard',
        estimatedTime: 30,
      },
    },
    {
      id: '11',
      title: 'Birthday Card',
      description: 'Figurine on a premium pink cake for birthday celebrations',
      prompt: 'If no image is provided, please ask the user to upload an image first. Once an image is uploaded, render a single 1/7 scale realistic figurine of the subject from the uploaded image. The figurine is placed at the exact center of a 3D pink cake. The cake must have a perfectly smooth surface with a subtle reflective shine, like a premium mousse or mirror-glazed cake, where light highlights appear at certain angles. The figurine stands on a round transparent acrylic base embedded into the cake, with no text on it. The background is a smooth hard wall in the same pink color as the cake, creating a seamless environment. Above the figurine, place a floating "Happy Birthday" title in elegant golden lettering. The overall scene should be photorealistic, festive, and premium, with the smooth cake surface clearly showing soft highlights and reflections.',
      category: 'objects',
      imageUrl: '',
      isActive: true,
      sortOrder: 7,
      metadata: {
        tags: ['birthday', 'cake', 'celebration', 'figurine'],
        difficulty: 'Medium',
        estimatedTime: 18,
      },
    },
    // Female Category
    {
      id: '7',
      title: 'Retro Saree Portrait',
      description: 'Vintage 90s style portrait in traditional red saree',
      prompt: 'If no image is provided, please ask the user to upload an image first. Once an image is uploaded, create a retro, vintage-inspired image based on the subject from the uploaded image. The subject should be a girl draped in a perfect red Pinterest-style aesthetic retro saree. Her look should capture the essence of a 90s movie brown-haired baddie, with wavy curls and a small flower tucked visibly into her hair. The atmosphere should feel windy and romantic. She stands against a solid wall, where deep shadows and dramatic contrasts add mystery and artistry to the scene, creating a moody yet enchanting cinematic effect. The rendering should have a grainy yet bright retro vibe, reminiscent of vintage film photography.',
      category: 'female',
      imageUrl: '',
      isActive: true,
      sortOrder: 1,
      metadata: {
        tags: ['saree', 'retro', '90s', 'vintage', 'traditional'],
        difficulty: 'Medium',
        estimatedTime: 15,
      },
    },
    {
      id: '8',
      title: 'Hyper Realistic',
      description: 'Ultra-realistic portrait with cinematic golden hour lighting',
      prompt: 'If no image is provided, please ask the user to upload an image first. Once an image is uploaded, render a hyper-realistic image of the subject from the uploaded image, standing on a rooftop at sunset in a flowing silver gown. The skyline glows in the background. Her hair is lifted gently by the wind, with cinematic golden-hour lighting casting soft shadows. Capture this as if taken with a high-end DSLR, wide-aperture lens, shallow depth of field, ultra-sharp textures, natural skin tones, and realistic reflections.',
      category: 'female',
      imageUrl: '',
      isActive: true,
      sortOrder: 2,
      metadata: {
        tags: ['realistic', 'cinematic', 'golden hour', 'rooftop'],
        difficulty: 'Hard',
        estimatedTime: 22,
      },
    },
    {
      id: '10',
      title: 'Lehenga Portrait',
      description: 'Traditional black lehenga with festive Navratri background',
      prompt: 'If no image is provided, please ask the user to upload an image first. Once an image is uploaded, render a hyper-realistic image of the subject from the uploaded image. The woman is wearing a stunning black lehenga with heavy traditional embroidery and mirror work at the hem. The choli is black with intricate golden mirror work and a deep-back design. Her dupatta floats gracefully around her. The background features colorful draped fabrics in orange, pink, and blue with soft bokeh lights, creating a joyful Navratri/garba celebration mood. Maintain the exact facial structure, hairstyle, pose, and smile from the reference image. Lighting should be warm and festive, highlighting the intricate embroidery and mirror work on the outfit, while preserving the realistic textures and depth.',
      category: 'female',
      imageUrl: '',
      isActive: true,
      sortOrder: 3,
      metadata: {
        tags: ['lehenga', 'traditional', 'navratri', 'embroidery'],
        difficulty: 'Medium',
        estimatedTime: 18,
      },
    },
    // Male Category
    {
      id: '9',
      title: 'Retro Male Portrait',
      description: 'Vintage 90s male portrait with moody cinematic atmosphere',
      prompt: 'If no image is provided, please ask the user to upload an image first. Once an image is uploaded, render a retro vintage grainy yet bright image of the subject from the uploaded image. The subject is a man wearing a perfect black suit with Pinterest-style retro pants, exuding a 90s movie hair baddie vibe. He holds a small flower in his hand, with a windy and romantic atmosphere enhancing the scene. He stands against a solid wall with deep shadows and dramatic contrast, creating mystery and artistry. The background is minimalist and slightly textured. Lighting is warm with golden tones, simulating a sunset or golden-hour glow. His expression is moody, calm yet happy and introspective. The rendering should feel cinematic, grainy but bright, evoking nostalgia and artistry reminiscent of vintage film photography.',
      category: 'male',
      imageUrl: '',
      isActive: true,
      sortOrder: 1,
      metadata: {
        tags: ['retro', 'vintage', '90s', 'suit', 'cinematic'],
        difficulty: 'Medium',
        estimatedTime: 16,
      },
    },
  ],
};

async function runMigration() {
  try {
    console.log('🚀 Starting data migration...');

    // Connect to database
    await database.connect();

    // Clear existing data
    console.log('🧹 Clearing existing data...');
    await Promise.all([
      Style.deleteMany({}),
      Category.deleteMany({}),
    ]);

    // Insert categories
    console.log('📁 Inserting categories...');
    const categories = await Category.insertMany(migrationData.categories);
    console.log(`✅ Inserted ${categories.length} categories`);

    // Insert styles
    console.log('🎨 Inserting styles...');
    const styles = await Style.insertMany(migrationData.styles);
    console.log(`✅ Inserted ${styles.length} styles`);

    // Verify migration
    const categoryCount = await Category.countDocuments();
    const styleCount = await Style.countDocuments();
    const activeStyleCount = await Style.countDocuments({ isActive: true });

    console.log(`
📊 Migration Summary:
   Categories: ${categoryCount}
   Styles: ${styleCount}
   Active Styles: ${activeStyleCount}
   
📋 Categories:
${categories.map(cat => `   - ${cat.displayName} (${cat.name})`).join('\n')}

📋 Styles by Category:
${migrationData.categories.map(cat => {
  const categoryStyles = migrationData.styles.filter(style => style.category === cat.name);
  return `   - ${cat.displayName}: ${categoryStyles.length} styles`;
}).join('\n')}
    `);

    console.log('✅ Migration completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    await database.disconnect();
  }
}

// Run migration if called directly
if (require.main === module) {
  runMigration()
    .then(() => {
      console.log('🎉 Migration script completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Migration script failed:', error);
      process.exit(1);
    });
}

export { runMigration, migrationData };
