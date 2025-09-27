import mongoose, { Document, Schema } from 'mongoose';

export interface ICategory extends Document {
  id: string;
  name: string;
  displayName: string;
  icon: string;
  description?: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const CategorySchema = new Schema<ICategory>({
  id: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    maxlength: 50,
  },
  displayName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100,
  },
  icon: {
    type: String,
    required: true,
    maxlength: 10,
  },
  description: {
    type: String,
    trim: true,
    maxlength: 500,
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

// Indexes for performance
CategorySchema.index({ name: 1 }, { unique: true });
CategorySchema.index({ sortOrder: 1 });
CategorySchema.index({ isActive: 1, sortOrder: 1 });

// Pre-save middleware to ensure sortOrder is set
CategorySchema.pre('save', async function(next) {
  if (this.isNew && this.sortOrder === 0) {
    const maxSortOrder = await Category.findOne({}, {}, { sort: { sortOrder: -1 } });
    this.sortOrder = maxSortOrder ? maxSortOrder.sortOrder + 1 : 1;
  }
  next();
});

// Static methods
CategorySchema.statics.getActiveCategories = function() {
  return this.find({ isActive: true }).sort({ sortOrder: 1 });
};

CategorySchema.statics.getByName = function(name: string) {
  return this.findOne({ name: name.toLowerCase() });
};

export const Category = mongoose.model<ICategory>('Category', CategorySchema);
