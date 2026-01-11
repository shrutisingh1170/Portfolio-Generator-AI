import mongoose from 'mongoose';

const portfolioSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    default: 'Untitled Portfolio'
  },
  templateId: {
    type: String,
    default: null
  },
  slug: {
    type: String,
    unique: true,
    sparse: true // Allow null values but ensure uniqueness when present
  },
  thumbnail: {
    type: String,
    default: null
  },
  isPublished: {
    type: Boolean,
    default: false
  },
  data: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  userId: {
    type: String,
    default: 'default'
  }
}, {
  timestamps: true
});

// Index for faster queries
portfolioSchema.index({ userId: 1, updatedAt: -1 });
// slug already has unique: true which creates an index automatically
// No need for duplicate index

// Generate slug from name before saving
portfolioSchema.pre('save', async function(next) {
  if (this.isModified('name') && this.name && !this.slug) {
    // Generate slug from name: lowercase, replace spaces with hyphens, remove special chars
    let baseSlug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    
    // Ensure uniqueness by appending a number if needed
    let slug = baseSlug;
    let counter = 1;
    const Portfolio = this.constructor;
    
    while (await Portfolio.findOne({ slug, _id: { $ne: this._id } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }
    
    this.slug = slug;
  }
  next();
});

const Portfolio = mongoose.model('Portfolio', portfolioSchema);

export default Portfolio;

