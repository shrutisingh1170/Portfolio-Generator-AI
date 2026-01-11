/**
 * Utility functions for portfolio-related operations
 */

/**
 * Creates a sample portfolio data structure for template previews
 * @param {Object} template - Template object with placeholders and structure
 * @returns {Object} Sample portfolio data
 */
export const getSamplePortfolio = (template) => {
  return {
    profile: {
      fullName: 'John Doe',
      headline: template.placeholders?.headline || 'Your Professional Title',
      email: 'john.doe@example.com',
      phone: '+1 (555) 123-4567',
      location: template.placeholders?.location || 'City, Country',
      website: 'https://johndoe.com',
      linkedin: 'https://linkedin.com/in/johndoe',
      github: 'https://github.com/johndoe'
    },
    about: {
      summary: template.placeholders?.summary || 'Professional summary goes here.'
    },
    skills: ['React', 'Node.js', 'TypeScript', 'MongoDB', 'AWS', 'Docker'],
    experience: [
      {
        company: 'Tech Company',
        position: 'Senior Developer',
        startDate: '2020-01',
        endDate: 'Present',
        current: true,
        bullets: [
          'Led development of key features',
          'Improved performance by 40%',
          'Mentored junior developers'
        ]
      }
    ],
    projects: [
      {
        name: 'Project Name',
        description: 'A description of the project and its impact.',
        tech: ['React', 'Node.js'],
        links: { live: 'https://project.com', repo: 'https://github.com/project' }
      }
    ],
    education: [
      {
        institution: 'University Name',
        degree: 'Bachelor of Science',
        field: 'Computer Science',
        startDate: '2016',
        endDate: '2020',
        current: false
      }
    ],
    certifications: [],
    links: [
      { label: 'Website', url: 'https://johndoe.com' },
      { label: 'LinkedIn', url: 'https://linkedin.com/in/johndoe' },
      { label: 'GitHub', url: 'https://github.com/johndoe' }
    ],
    settings: {
      sectionOrder: template.structure?.sectionOrder || [],
      templateId: template.id,
      atsMode: template.isATS || false
    }
  };
};

/**
 * Gets display name by removing timestamp pattern from portfolio name
 * @param {string} name - Portfolio name (may include timestamp)
 * @returns {string} Cleaned display name
 */
export const getDisplayName = (name) => {
  if (!name) return 'Untitled Portfolio';
  const timestampPattern = /_\d{4}_\d{2}_\d{2}--\d{2}-\d{2}-\d{2}$/;
  if (timestampPattern.test(name)) {
    const cleaned = name.replace(timestampPattern, '').trim();
    if (!cleaned || cleaned === 'Portfolio') {
      return 'Untitled Portfolio';
    }
    return cleaned;
  }
  return name;
};

/**
 * Formats date for display (relative time or date string)
 * @param {string|Date} date - Date to format
 * @returns {string} Formatted date string
 */
export const formatDate = (date) => {
  if (!date) return 'Recently';
  const d = new Date(date);
  const now = new Date();
  const diffMs = now - d;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};
