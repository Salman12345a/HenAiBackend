import mongoose, { Document, Schema } from 'mongoose';

export interface IStyleMetadata {
  tags?: string[];
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  estimatedTime?: number; // in minutes
}

export interface IStyle extends Document {
  id: string;
  title: string;
  description?: string;
  prompt: string;
  category: string;
  imageUrl: string;
  isActive: boolean;
  sortOrder: number;
  metadata?: IStyleMetadata;
  createdAt: Date;
  updatedAt: Date;
}

const StyleMetadataSchema = new Schema<IStyleMetadata>({
  tags: [{
    type: String,
    trim: true,
    maxlength: 50,
  }],
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium',
  },
  estimatedTime: {
    type: Number,
    min: 1,
    max: 120, // max 2 hours
  },
}, { _id: false });

const StyleSchema = new Schema<IStyle>({
  id: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200,
  },
  description: {
    type: String,
    trim: true,
    maxlength: 1000,
  },
  prompt: {
    type: String,
    required: true,
    trim: true,
    maxlength: 5000,
  },
  category: {
    type: String,
    required: true,
    index: true,
  },
  imageUrl: {
    type: String,
    required: false,
    default: '',
    trim: true,
  },
  isActive: {
    type: Boolean,
    default: true,
    index: true,
  },
  sortOrder: {
    type: Number,
    required: true,
    default: 0,
    index: true,
  },
  metadata: {
    type: StyleMetadataSchema,
    default: {},
  },
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc: any, ret: any) {
      ret.id = ret._id;
      delete ret._id;
      delete ret.__v;
      return ret;
    }
  }
});

// Compound indexes for performance
StyleSchema.index({ category: 1, sortOrder: 1 });
StyleSchema.index({ isActive: 1, category: 1, sortOrder: 1 });
StyleSchema.index({ title: 'text', description: 'text', prompt: 'text' });
StyleSchema.index({ 'metadata.tags': 1 });
StyleSchema.index({ 'metadata.difficulty': 1 });

// Pre-save middleware to ensure sortOrder is set
StyleSchema.pre('save', async function(next) {
  if (this.isNew && this.sortOrder === 0) {
    const maxSortOrder = await Style.findOne(
      { category: this.category }, 
      {}, 
      { sort: { sortOrder: -1 } }
    );
    this.sortOrder = maxSortOrder ? maxSortOrder.sortOrder + 1 : 1;
  }
  next();
});

// Static methods
StyleSchema.statics.getActiveStyles = function() {
  return this.find({ isActive: true }).sort({ category: 1, sortOrder: 1 });
};

StyleSchema.statics.getByCategory = function(category: string, activeOnly = true) {
  const query = activeOnly ? { category, isActive: true } : { category };
  return this.find(query).sort({ sortOrder: 1 });
};

StyleSchema.statics.searchStyles = function(searchTerm: string, activeOnly = true) {
  const baseQuery = activeOnly ? { isActive: true } : {};
  return this.find({
    ...baseQuery,
    $text: { $search: searchTerm }
  }, {
    score: { $meta: 'textScore' }
  }).sort({
    score: { $meta: 'textScore' },
    sortOrder: 1
  });
};

StyleSchema.statics.getByDifficulty = function(difficulty: string, activeOnly = true) {
  const baseQuery = activeOnly ? { isActive: true } : {};
  return this.find({
    ...baseQuery,
    'metadata.difficulty': difficulty
  }).sort({ category: 1, sortOrder: 1 });
};

export const Style = mongoose.model<IStyle>('Style', StyleSchema);
