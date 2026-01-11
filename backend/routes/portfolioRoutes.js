import express from 'express';
import Portfolio from '../models/Portfolio.js';

const router = express.Router();

// Get all portfolios (for list view - only essential fields)
// Filter by userId from request header
router.get('/', async (req, res) => {
  try {
    const userId = req.headers['x-user-id'] || req.query.userId || 'default';
    
    const portfolios = await Portfolio.find({ userId })
      .select('_id name templateId thumbnail updatedAt createdAt isPublished')
      .sort({ updatedAt: -1 });
    
    res.json(portfolios.map(p => ({
      id: p._id,
      _id: p._id,
      name: p.name,
      templateId: p.templateId,
      thumbnail: p.thumbnail,
      updatedAt: p.updatedAt,
      updated_at: p.updatedAt,
      createdAt: p.createdAt,
      created_at: p.createdAt,
      isPublished: p.isPublished
    })));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get public portfolio by slug (for sharing)
router.get('/public/:slug', async (req, res) => {
  try {
    const portfolio = await Portfolio.findOne({ 
      slug: req.params.slug,
      isPublished: true 
    });
    
    if (!portfolio) {
      return res.status(404).json({ error: 'Portfolio not found or not published' });
    }
    
    res.json({
      id: portfolio._id,
      name: portfolio.name,
      templateId: portfolio.templateId,
      portfolio: portfolio.data,
      isPublished: portfolio.isPublished,
      slug: portfolio.slug
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single portfolio
// Verify userId matches before returning
router.get('/:id', async (req, res) => {
  try {
    const userId = req.headers['x-user-id'] || req.query.userId || 'default';
    const portfolio = await Portfolio.findById(req.params.id);
    
    if (!portfolio) {
      return res.status(404).json({ error: 'Portfolio not found' });
    }
    
    // Check if portfolio belongs to user (or user is admin)
    if (portfolio.userId !== userId && userId !== 'admin_001') {
      return res.status(403).json({ error: 'Access denied. This portfolio does not belong to you.' });
    }
    
    res.json({
      id: portfolio._id,
      name: portfolio.name,
      templateId: portfolio.templateId,
      portfolio: portfolio.data,
      isPublished: portfolio.isPublished,
      slug: portfolio.slug
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Helper function to initialize portfolio data from template
const initializePortfolioFromTemplate = (templateId) => {
  // Basic portfolio structure - frontend will apply full template when loading
  return {
    profile: {
      fullName: '',
      headline: '',
      email: '',
      phone: '',
      location: '',
      website: '',
      linkedin: '',
      github: ''
    },
    about: {
      summary: ''
    },
    skills: [],
    experience: [],
    projects: [],
    education: [],
    certifications: [],
    links: {
      website: '',
      linkedin: '',
      github: ''
    },
    settings: {
      atsMode: false,
      theme: 'bootstrap',
      templateId: templateId || null,
      sectionOrder: ['profile', 'about', 'skills', 'experience', 'projects', 'education', 'certifications', 'links']
    }
  };
};

// Create portfolio
// Use userId from request header
router.post('/', async (req, res) => {
  try {
    const userId = req.headers['x-user-id'] || req.body.userId || 'default';
    const { name, templateId, portfolio } = req.body;
    
    // Validate templateId if provided
    if (templateId && typeof templateId !== 'string') {
      return res.status(400).json({ error: 'Invalid templateId' });
    }
    
    // Use provided portfolio data or initialize from template
    const portfolioData = portfolio || initializePortfolioFromTemplate(templateId);
    
    // Ensure templateId is set in settings
    if (templateId && portfolioData.settings) {
      portfolioData.settings.templateId = templateId;
    }
    
    const newPortfolio = new Portfolio({
      name: name || 'Untitled Portfolio',
      templateId: templateId || null,
      data: portfolioData,
      userId: userId, // Use userId from request
      isPublished: false
    });
    
    await newPortfolio.save();
    
    res.status(201).json({
      id: newPortfolio._id,
      name: newPortfolio.name,
      templateId: newPortfolio.templateId,
      message: 'Portfolio created successfully'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update portfolio
// Verify userId matches before updating
router.put('/:id', async (req, res) => {
  try {
    const userId = req.headers['x-user-id'] || req.body.userId || 'default';
    const { name, portfolio } = req.body;
    
    if (!portfolio) {
      return res.status(400).json({ error: 'Portfolio data is required' });
    }
    
    // First check if portfolio exists and belongs to user
    const existingPortfolio = await Portfolio.findById(req.params.id);
    if (!existingPortfolio) {
      return res.status(404).json({ error: 'Portfolio not found' });
    }
    
    // Check ownership (admin can update any portfolio)
    if (existingPortfolio.userId !== userId && userId !== 'admin_001') {
      return res.status(403).json({ error: 'Access denied. This portfolio does not belong to you.' });
    }
    
    const updatedPortfolio = await Portfolio.findByIdAndUpdate(
      req.params.id,
      {
        name: name || 'Untitled Portfolio',
        data: portfolio
      },
      { new: true, runValidators: true }
    );
    
    res.json({
      id: updatedPortfolio._id,
      name: updatedPortfolio.name,
      message: 'Portfolio updated successfully'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Toggle publish status
// Verify userId matches before toggling
router.patch('/:id/publish', async (req, res) => {
  try {
    const userId = req.headers['x-user-id'] || req.query.userId || 'default';
    const { isPublished } = req.body;
    
    // First check if portfolio exists and belongs to user
    const portfolio = await Portfolio.findById(req.params.id);
    if (!portfolio) {
      return res.status(404).json({ error: 'Portfolio not found' });
    }
    
    // Check ownership (admin can publish any portfolio)
    if (portfolio.userId !== userId && userId !== 'admin_001') {
      return res.status(403).json({ error: 'Access denied. This portfolio does not belong to you.' });
    }
    
    // Update publish status
    portfolio.isPublished = isPublished !== undefined ? isPublished : !portfolio.isPublished;
    
    // Ensure slug exists when publishing
    if (portfolio.isPublished && !portfolio.slug) {
      // Generate slug if it doesn't exist
      let baseSlug = portfolio.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
      
      let slug = baseSlug;
      let counter = 1;
      while (await Portfolio.findOne({ slug, _id: { $ne: portfolio._id } })) {
        slug = `${baseSlug}-${counter}`;
        counter++;
      }
      
      portfolio.slug = slug;
    }
    
    await portfolio.save();
    
    res.json({ 
      id: portfolio._id,
      isPublished: portfolio.isPublished,
      slug: portfolio.slug,
      message: portfolio.isPublished ? 'Portfolio published successfully' : 'Portfolio unpublished successfully'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete portfolio
// Verify userId matches before deleting
router.delete('/:id', async (req, res) => {
  try {
    const userId = req.headers['x-user-id'] || req.query.userId || 'default';
    
    // First check if portfolio exists and belongs to user
    const portfolio = await Portfolio.findById(req.params.id);
    if (!portfolio) {
      return res.status(404).json({ error: 'Portfolio not found' });
    }
    
    // Check ownership (admin can delete any portfolio)
    if (portfolio.userId !== userId && userId !== 'admin_001') {
      return res.status(403).json({ error: 'Access denied. This portfolio does not belong to you.' });
    }
    
    await Portfolio.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Portfolio deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

