// Hardcoded categories for HenAi - Objects, Female, Male only
export interface HardcodedCategory {
  id: string;
  name: string;
  displayName: string;
  icon: string;
  description: string;
  isActive: boolean;
  sortOrder: number;
}

export class CategoryService {
  private static categories: HardcodedCategory[] = [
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
    {
      id: 'kid',
      name: 'kid',
      displayName: 'Kid (0-6)',
      icon: '👶',
      description: 'Kid portrait styles and transformations for ages 0-6',
      isActive: true,
      sortOrder: 4,
    },
    {
      id: 'twez',
      name: 'twez',
      displayName: 'Twez (7-16)',
      icon: '🧒',
      description: 'Tween portrait styles and transformations for ages 7-16',
      isActive: true,
      sortOrder: 5,
    },
    {
      id: 'teen',
      name: 'teen',
      displayName: 'Teen (13-18)',
      icon: '🧑',
      description: 'Teen portrait styles and transformations for ages 13-18',
      isActive: true,
      sortOrder: 6,
    },
  ];

  /**
   * Get all hardcoded categories
   */
  static getAllCategories(): HardcodedCategory[] {
    return this.categories.filter(cat => cat.isActive);
  }

  /**
   * Get category by ID
   */
  static getCategoryById(id: string): HardcodedCategory | undefined {
    return this.categories.find(cat => cat.id === id && cat.isActive);
  }

  /**
   * Get category by name
   */
  static getCategoryByName(name: string): HardcodedCategory | undefined {
    return this.categories.find(cat => cat.name === name.toLowerCase() && cat.isActive);
  }

  /**
   * Validate if category exists
   */
  static isValidCategory(categoryName: string): boolean {
    return this.categories.some(cat => cat.name === categoryName.toLowerCase() && cat.isActive);
  }

  /**
   * Get category names only
   */
  static getCategoryNames(): string[] {
    return this.categories.filter(cat => cat.isActive).map(cat => cat.name);
  }

  /**
   * Get categories with style counts
   */
  static async getCategoriesWithStyleCounts(): Promise<Array<HardcodedCategory & { styleCount: number }>> {
    try {
      // Import Style model directly to avoid dynamic import issues
      const mongoose = await import('mongoose');
      const Style = mongoose.default.models.Style || (await import('../models/Style')).Style;
      
      const categoriesWithCounts = await Promise.all(
        this.categories.map(async (category) => {
          try {
            const styleCount = await Style.countDocuments({ 
              category: category.name,
              isActive: true 
            });
            
            return {
              ...category,
              styleCount,
            };
          } catch (error) {
            console.error(`Error counting styles for category ${category.name}:`, error);
            return {
              ...category,
              styleCount: 0,
            };
          }
        })
      );

      return categoriesWithCounts.filter(cat => cat.isActive);
    } catch (error) {
      console.error('Error in getCategoriesWithStyleCounts:', error);
      // Return categories without style counts if there's an error
      return this.categories.filter(cat => cat.isActive).map(cat => ({
        ...cat,
        styleCount: 0,
      }));
    }
  }
}

// Export hardcoded categories for use in other parts of the app
export const HARDCODED_CATEGORIES = CategoryService.getAllCategories();
