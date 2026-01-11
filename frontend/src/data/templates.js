// Template System: Layout + Theme Tokens + Component Variants
// 6-8 Base Layouts × 2-3 Theme Presets = 15+ Diverse Templates

// ===== LAYOUT VARIANTS =====
const LAYOUTS = {
  CENTERED_HEADER: 'centered',      // Centered header with balanced sections
  LEFT_ALIGNED: 'left',            // Left-aligned header, clean sections
  SPLIT_HEADER: 'split',           // Name left, contact right
  SIDEBAR: 'sidebar',              // Sidebar with main content
  TIMELINE: 'timeline',            // Timeline-style experience
  CARD_GRID: 'card-grid',          // Projects in card grid
  MINIMAL_ATS: 'minimal-ats',      // Single column, ATS-optimized
  TWO_COLUMN: 'two-column'         // Two-column layout
};

// ===== THEME TOKENS =====
const THEMES = {
  BLUE: {
    primary: '#2563eb',
    secondary: '#3b82f6',
    accent: '#60a5fa',
    text: '#1e293b',
    bg: '#ffffff',
    border: '#e2e8f0'
  },
  PURPLE: {
    primary: '#7c3aed',
    secondary: '#8b5cf6',
    accent: '#a78bfa',
    text: '#1e293b',
    bg: '#ffffff',
    border: '#e2e8f0'
  },
  GREEN: {
    primary: '#059669',
    secondary: '#10b981',
    accent: '#34d399',
    text: '#1e293b',
    bg: '#ffffff',
    border: '#e2e8f0'
  },
  ORANGE: {
    primary: '#ea580c',
    secondary: '#f97316',
    accent: '#fb923c',
    text: '#1e293b',
    bg: '#ffffff',
    border: '#e2e8f0'
  },
  GRAY: {
    primary: '#475569',
    secondary: '#64748b',
    accent: '#94a3b8',
    text: '#1e293b',
    bg: '#ffffff',
    border: '#e2e8f0'
  },
  PINK: {
    primary: '#db2777',
    secondary: '#ec4899',
    accent: '#f472b6',
    text: '#1e293b',
    bg: '#ffffff',
    border: '#e2e8f0'
  },
  CYAN: {
    primary: '#0891b2',
    secondary: '#06b6d4',
    accent: '#22d3ee',
    text: '#1e293b',
    bg: '#ffffff',
    border: '#e2e8f0'
  },
  DARK: {
    primary: '#6366f1',
    secondary: '#818cf8',
    accent: '#a5b4fc',
    text: '#f1f5f9',
    bg: '#0f172a',
    border: '#1e293b'
  }
};

// ===== COMPONENT VARIANTS =====
const VARIANTS = {
  SKILLS_PILL: 'pill',           // Rounded pill chips
  SKILLS_TAG: 'tag',             // Minimal tags
  SKILLS_LIST: 'list',           // Comma-separated list
  SECTION_UNDERLINE: 'underline', // Underlined titles
  SECTION_ICON: 'icon',          // Icon + title
  SECTION_PLAIN: 'plain',        // Plain title
  EXPERIENCE_TIMELINE: 'timeline', // Timeline format
  EXPERIENCE_BULLETS: 'bullets',  // Clean bullet points
  PROJECTS_CARDS: 'cards',       // Card grid
  PROJECTS_LIST: 'list'          // Simple list
};

// ===== TEMPLATE DEFINITIONS =====
export const templates = [
  // ===== LAYOUT 1: CENTERED HEADER =====
  {
    id: 'centered-blue',
    name: 'Modern Professional CV',
    description: '2026 best practice: Centered header, balanced sections, perfect for multi-page CV',
    category: 'modern',
    isATS: false,
    recommended: true,
    layout: LAYOUTS.CENTERED_HEADER,
    theme: THEMES.BLUE,
    variants: {
      skills: VARIANTS.SKILLS_PILL,
      sections: VARIANTS.SECTION_UNDERLINE,
      experience: VARIANTS.EXPERIENCE_BULLETS,
      projects: VARIANTS.PROJECTS_CARDS
    },
    structure: {
      sectionOrder: ['profile', 'about', 'experience', 'projects', 'skills', 'education', 'certifications', 'links'],
      sectionVisibility: {
        profile: true, about: true, skills: true, experience: true,
        projects: true, education: true, certifications: true, links: true
      }
    },
    styling: {
      primaryColor: THEMES.BLUE.primary,
      spacing: 12,
      borderRadius: 'lg',
      headerStyle: 'centered'
    },
    placeholders: {
      headline: 'Senior Software Engineer',
      summary: 'Passionate developer with 5+ years of experience building scalable applications.',
      location: 'City, Country'
    },
    exportProfile: { atsOptimized: false, pageType: 'cv' } // CV = multi-page, resume = 1 page
  },
  {
    id: 'centered-purple',
    name: 'Centered Creative',
    description: 'Centered header with purple theme, creative style',
    category: 'creative',
    isATS: false,
    recommended: false,
    layout: LAYOUTS.CENTERED_HEADER,
    theme: THEMES.PURPLE,
    variants: {
      skills: VARIANTS.SKILLS_PILL,
      sections: VARIANTS.SECTION_ICON,
      experience: VARIANTS.EXPERIENCE_BULLETS,
      projects: VARIANTS.PROJECTS_CARDS
    },
    structure: {
      sectionOrder: ['profile', 'projects', 'experience', 'skills', 'about', 'education', 'certifications', 'links'],
      sectionVisibility: {
        profile: true, about: true, skills: true, experience: true,
        projects: true, education: true, certifications: true, links: true
      }
    },
    styling: {
      primaryColor: THEMES.PURPLE.primary,
      spacing: 14,
      borderRadius: 'xl',
      headerStyle: 'centered'
    },
    placeholders: {
      headline: 'Creative Developer & Designer',
      summary: 'Building beautiful and functional digital experiences.',
      location: 'City, Country'
    },
    exportProfile: { atsOptimized: false, pageType: 'cv' } // CV = multi-page, resume = 1 page
  },

  // ===== LAYOUT 2: LEFT ALIGNED =====
  {
    id: 'left-green',
    name: 'Left Aligned Tech',
    description: 'Left-aligned header, green theme, tech-focused',
    category: 'modern',
    isATS: false,
    recommended: true,
    layout: LAYOUTS.LEFT_ALIGNED,
    theme: THEMES.GREEN,
    variants: {
      skills: VARIANTS.SKILLS_TAG,
      sections: VARIANTS.SECTION_PLAIN,
      experience: VARIANTS.EXPERIENCE_BULLETS,
      projects: VARIANTS.PROJECTS_LIST
    },
    structure: {
      sectionOrder: ['profile', 'about', 'skills', 'projects', 'experience', 'education', 'certifications', 'links'],
      sectionVisibility: {
        profile: true, about: true, skills: true, experience: true,
        projects: true, education: true, certifications: true, links: true
      }
    },
    styling: {
      primaryColor: THEMES.GREEN.primary,
      spacing: 10,
      borderRadius: 'md',
      headerStyle: 'left'
    },
    placeholders: {
      headline: 'Full Stack Developer | React | Node.js',
      summary: 'Full stack developer specializing in modern JavaScript frameworks and cloud technologies.',
      location: 'City, Country'
    },
    exportProfile: { atsOptimized: false, pageType: 'cv' } // CV = multi-page, resume = 1 page
  },
  {
    id: 'left-cyan',
    name: 'Left Aligned Data',
    description: 'Left-aligned layout, cyan theme, data science focus',
    category: 'modern',
    isATS: false,
    recommended: false,
    layout: LAYOUTS.LEFT_ALIGNED,
    theme: THEMES.CYAN,
    variants: {
      skills: VARIANTS.SKILLS_LIST,
      sections: VARIANTS.SECTION_UNDERLINE,
      experience: VARIANTS.EXPERIENCE_BULLETS,
      projects: VARIANTS.PROJECTS_LIST
    },
    structure: {
      sectionOrder: ['profile', 'about', 'skills', 'projects', 'experience', 'education', 'certifications', 'links'],
      sectionVisibility: {
        profile: true, about: true, skills: true, experience: true,
        projects: true, education: true, certifications: true, links: true
      }
    },
    styling: {
      primaryColor: THEMES.CYAN.primary,
      spacing: 10,
      borderRadius: 'md',
      headerStyle: 'left'
    },
    placeholders: {
      headline: 'Data Scientist | Machine Learning Engineer',
      summary: 'Data scientist specializing in machine learning, statistical analysis, and data visualization.',
      location: 'City, Country'
    },
    exportProfile: { atsOptimized: false, pageType: 'cv' } // CV = multi-page, resume = 1 page
  },

  // ===== LAYOUT 3: SPLIT HEADER =====
  {
    id: 'split-orange',
    name: 'Split Header Marketing',
    description: 'Split header layout, orange theme, marketing focus',
    category: 'modern',
    isATS: false,
    recommended: false,
    layout: LAYOUTS.SPLIT_HEADER,
    theme: THEMES.ORANGE,
    variants: {
      skills: VARIANTS.SKILLS_PILL,
      sections: VARIANTS.SECTION_UNDERLINE,
      experience: VARIANTS.EXPERIENCE_BULLETS,
      projects: VARIANTS.PROJECTS_CARDS
    },
    structure: {
      sectionOrder: ['profile', 'about', 'experience', 'projects', 'skills', 'education', 'certifications', 'links'],
      sectionVisibility: {
        profile: true, about: true, skills: true, experience: true,
        projects: true, education: true, certifications: true, links: true
      }
    },
    styling: {
      primaryColor: THEMES.ORANGE.primary,
      spacing: 12,
      borderRadius: 'lg',
      headerStyle: 'split'
    },
    placeholders: {
      headline: 'Marketing Manager | Growth Strategist',
      summary: 'Results-driven marketing professional with expertise in digital marketing and brand strategy.',
      location: 'City, Country'
    },
    exportProfile: { atsOptimized: false, pageType: 'cv' } // CV = multi-page, resume = 1 page
  },

  // ===== LAYOUT 4: SIDEBAR =====
  {
    id: 'sidebar-pink',
    name: 'Sidebar Designer',
    description: 'Sidebar layout, pink theme, designer portfolio',
    category: 'creative',
    isATS: false,
    recommended: false,
    layout: LAYOUTS.SIDEBAR,
    theme: THEMES.PINK,
    variants: {
      skills: VARIANTS.SKILLS_PILL,
      sections: VARIANTS.SECTION_ICON,
      experience: VARIANTS.EXPERIENCE_BULLETS,
      projects: VARIANTS.PROJECTS_CARDS
    },
    structure: {
      sectionOrder: ['profile', 'projects', 'skills', 'about', 'experience', 'education', 'certifications', 'links'],
      sectionVisibility: {
        profile: true, about: true, skills: true, experience: true,
        projects: true, education: false, certifications: true, links: true
      }
    },
    styling: {
      primaryColor: THEMES.PINK.primary,
      spacing: 14,
      borderRadius: 'xl',
      headerStyle: 'sidebar'
    },
    placeholders: {
      headline: 'UI/UX Designer | Creative Professional',
      summary: 'Passionate designer creating intuitive and beautiful user experiences.',
      location: 'City, Country'
    },
    exportProfile: { atsOptimized: false, pageType: 'cv' } // CV = multi-page, resume = 1 page
  },

  // ===== LAYOUT 5: TIMELINE =====
  {
    id: 'timeline-gray',
    name: 'Timeline Executive',
    description: 'Timeline layout, gray theme, executive style',
    category: 'modern',
    isATS: false,
    recommended: false,
    layout: LAYOUTS.TIMELINE,
    theme: THEMES.GRAY,
    variants: {
      skills: VARIANTS.SKILLS_TAG,
      sections: VARIANTS.SECTION_PLAIN,
      experience: VARIANTS.EXPERIENCE_TIMELINE,
      projects: VARIANTS.PROJECTS_LIST
    },
    structure: {
      sectionOrder: ['profile', 'about', 'experience', 'education', 'certifications', 'skills', 'projects', 'links'],
      sectionVisibility: {
        profile: true, about: true, skills: true, experience: true,
        projects: false, education: true, certifications: true, links: true
      }
    },
    styling: {
      primaryColor: THEMES.GRAY.primary,
      spacing: 12,
      borderRadius: 'md',
      headerStyle: 'left'
    },
    placeholders: {
      headline: 'Senior Executive | Technology Leader',
      summary: 'Strategic technology leader with 10+ years of experience driving innovation and growth.',
      location: 'City, Country'
    },
    exportProfile: { atsOptimized: false, pageType: 'cv' } // CV = multi-page, resume = 1 page
  },
  {
    id: 'timeline-green',
    name: 'Timeline Career',
    description: 'Timeline layout, green theme, career progression focus',
    category: 'modern',
    isATS: false,
    recommended: false,
    layout: LAYOUTS.TIMELINE,
    theme: THEMES.GREEN,
    variants: {
      skills: VARIANTS.SKILLS_LIST,
      sections: VARIANTS.SECTION_UNDERLINE,
      experience: VARIANTS.EXPERIENCE_TIMELINE,
      projects: VARIANTS.PROJECTS_LIST
    },
    structure: {
      sectionOrder: ['profile', 'experience', 'education', 'certifications', 'projects', 'skills', 'about', 'links'],
      sectionVisibility: {
        profile: true, about: true, skills: true, experience: true,
        projects: true, education: true, certifications: true, links: true
      }
    },
    styling: {
      primaryColor: THEMES.GREEN.primary,
      spacing: 12,
      borderRadius: 'md',
      headerStyle: 'left'
    },
    placeholders: {
      headline: 'Professional Title',
      summary: 'Career-focused professional with progressive experience and achievements.',
      location: 'City, Country'
    },
    exportProfile: { atsOptimized: false, pageType: 'cv' } // CV = multi-page, resume = 1 page
  },

  // ===== LAYOUT 6: CARD GRID =====
  {
    id: 'card-grid-purple',
    name: 'Card Grid Portfolio',
    description: 'Card grid layout, purple theme, project-focused',
    category: 'creative',
    isATS: false,
    recommended: true,
    layout: LAYOUTS.CARD_GRID,
    theme: THEMES.PURPLE,
    variants: {
      skills: VARIANTS.SKILLS_PILL,
      sections: VARIANTS.SECTION_ICON,
      experience: VARIANTS.EXPERIENCE_BULLETS,
      projects: VARIANTS.PROJECTS_CARDS
    },
    structure: {
      sectionOrder: ['profile', 'projects', 'experience', 'skills', 'about', 'education', 'certifications', 'links'],
      sectionVisibility: {
        profile: true, about: true, skills: true, experience: true,
        projects: true, education: true, certifications: true, links: true
      }
    },
    styling: {
      primaryColor: THEMES.PURPLE.primary,
      spacing: 16,
      borderRadius: 'xl',
      headerStyle: 'centered'
    },
    placeholders: {
      headline: 'Full Stack Developer | Portfolio',
      summary: 'Showcasing innovative projects and technical expertise.',
      location: 'City, Country'
    },
    exportProfile: { atsOptimized: false, pageType: 'cv' } // CV = multi-page, resume = 1 page
  },

  // ===== LAYOUT 7: MINIMAL ATS =====
  {
    id: 'minimal-ats-blue',
    name: 'ATS Resume (1-Page)',
    description: '2026 ATS-optimized: Single column, clean format, perfect for 1-page resume',
    category: 'ats',
    isATS: true,
    recommended: true,
    layout: LAYOUTS.MINIMAL_ATS,
    theme: THEMES.BLUE,
    variants: {
      skills: VARIANTS.SKILLS_LIST,
      sections: VARIANTS.SECTION_PLAIN,
      experience: VARIANTS.EXPERIENCE_BULLETS,
      projects: VARIANTS.PROJECTS_LIST
    },
    structure: {
      sectionOrder: ['profile', 'about', 'skills', 'experience', 'education', 'certifications', 'projects', 'links'],
      sectionVisibility: {
        profile: true, about: true, skills: true, experience: true,
        projects: true, education: true, certifications: true, links: true
      }
    },
    styling: {
      primaryColor: THEMES.BLUE.primary,
      spacing: 8,
      borderRadius: 'none',
      headerStyle: 'left'
    },
    placeholders: {
      headline: 'Software Engineer | Full Stack Developer',
      summary: 'Experienced software developer with expertise in web technologies. Proven track record of delivering high-quality applications.',
      location: 'City, Country'
    },
    exportProfile: { atsOptimized: true, pageType: 'resume' } // Resume = 1 page optimized
  },
  {
    id: 'minimal-ats-gray',
    name: 'Classic ATS',
    description: 'ATS-optimized, gray theme, traditional format',
    category: 'ats',
    isATS: true,
    recommended: false,
    layout: LAYOUTS.MINIMAL_ATS,
    theme: THEMES.GRAY,
    variants: {
      skills: VARIANTS.SKILLS_LIST,
      sections: VARIANTS.SECTION_PLAIN,
      experience: VARIANTS.EXPERIENCE_BULLETS,
      projects: VARIANTS.PROJECTS_LIST
    },
    structure: {
      sectionOrder: ['profile', 'experience', 'education', 'certifications', 'skills', 'about', 'links'],
      sectionVisibility: {
        profile: true, about: true, skills: true, experience: true,
        projects: false, education: true, certifications: true, links: true
      }
    },
    styling: {
      primaryColor: THEMES.GRAY.primary,
      spacing: 10,
      borderRadius: 'none',
      headerStyle: 'left'
    },
    placeholders: {
      headline: 'Professional Title',
      summary: 'Experienced professional with strong background in [your field].',
      location: 'City, Country'
    },
    exportProfile: { atsOptimized: true, pageType: 'resume' } // Resume = 1 page optimized
  },
  {
    id: 'modern-ats',
    name: 'Modern ATS Resume',
    description: '2026 ATS-friendly with modern styling: Best for 1-page resume applications',
    category: 'ats',
    isATS: true,
    recommended: true,
    layout: LAYOUTS.MINIMAL_ATS,
    theme: THEMES.BLUE,
    variants: {
      skills: VARIANTS.SKILLS_TAG,
      sections: VARIANTS.SECTION_UNDERLINE,
      experience: VARIANTS.EXPERIENCE_BULLETS,
      projects: VARIANTS.PROJECTS_LIST
    },
    structure: {
      sectionOrder: ['profile', 'about', 'experience', 'skills', 'education', 'certifications', 'projects', 'links'],
      sectionVisibility: {
        profile: true, about: true, skills: true, experience: true,
        projects: true, education: true, certifications: true, links: true
      }
    },
    styling: {
      primaryColor: THEMES.BLUE.primary,
      spacing: 10,
      borderRadius: 'sm',
      headerStyle: 'left'
    },
    placeholders: {
      headline: 'Software Engineer | Full Stack Developer',
      summary: 'Experienced software engineer with expertise in modern web technologies and cloud platforms.',
      location: 'City, Country'
    },
    exportProfile: { atsOptimized: true, pageType: 'resume' } // Resume = 1 page optimized
  },

  // ===== LAYOUT 8: TWO COLUMN =====
  {
    id: 'two-column-purple',
    name: 'Two-Column Layout',
    description: 'Sidebar layout with main content, purple theme',
    category: 'modern',
    isATS: false,
    recommended: false,
    layout: LAYOUTS.TWO_COLUMN,
    theme: THEMES.PURPLE,
    variants: {
      skills: VARIANTS.SKILLS_PILL,
      sections: VARIANTS.SECTION_ICON,
      experience: VARIANTS.EXPERIENCE_BULLETS,
      projects: VARIANTS.PROJECTS_CARDS
    },
    structure: {
      sectionOrder: ['profile', 'about', 'experience', 'projects', 'skills', 'education', 'certifications', 'links'],
      sectionVisibility: {
        profile: true, about: true, skills: true, experience: true,
        projects: true, education: true, certifications: true, links: true
      }
    },
    styling: {
      primaryColor: THEMES.PURPLE.primary,
      spacing: 12,
      borderRadius: 'lg',
      headerStyle: 'split'
    },
    placeholders: {
      headline: 'Your Professional Title',
      summary: 'Comprehensive professional summary covering experience, skills, and achievements.',
      location: 'City, Country'
    },
    exportProfile: { atsOptimized: false, pageType: 'cv' } // CV = multi-page, resume = 1 page
  },

  // ===== SPECIAL: MINIMALIST =====
  {
    id: 'minimalist-gray',
    name: 'Ultra Minimalist',
    description: 'Ultra-clean and simple design, gray theme',
    category: 'minimal',
    isATS: false,
    recommended: false,
    layout: LAYOUTS.LEFT_ALIGNED,
    theme: THEMES.GRAY,
    variants: {
      skills: VARIANTS.SKILLS_LIST,
      sections: VARIANTS.SECTION_PLAIN,
      experience: VARIANTS.EXPERIENCE_BULLETS,
      projects: VARIANTS.PROJECTS_LIST
    },
    structure: {
      sectionOrder: ['profile', 'about', 'experience', 'education', 'certifications', 'skills', 'links'],
      sectionVisibility: {
        profile: true, about: true, skills: true, experience: true,
        projects: false, education: true, certifications: true, links: true
      }
    },
    styling: {
      primaryColor: THEMES.GRAY.primary,
      spacing: 8,
      borderRadius: 'none',
      headerStyle: 'left'
    },
    placeholders: {
      headline: 'Software Developer',
      summary: 'Building software with focus on simplicity and efficiency.',
      location: 'City, Country'
    },
    exportProfile: { atsOptimized: false, pageType: 'cv' } // CV = multi-page, resume = 1 page
  },

  // ===== SPECIAL: FRESHER =====
  {
    id: 'fresher-orange',
    name: 'Entry-Level Resume',
    description: '2026 format: Perfect for new graduates - highlights education, projects, and certifications',
    category: 'modern',
    isATS: false,
    recommended: false,
    layout: LAYOUTS.CENTERED_HEADER,
    theme: THEMES.ORANGE,
    variants: {
      skills: VARIANTS.SKILLS_PILL,
      sections: VARIANTS.SECTION_UNDERLINE,
      experience: VARIANTS.EXPERIENCE_BULLETS,
      projects: VARIANTS.PROJECTS_CARDS
    },
    structure: {
      sectionOrder: ['profile', 'education', 'certifications', 'projects', 'skills', 'experience', 'about', 'links'],
      sectionVisibility: {
        profile: true, about: true, skills: true, experience: false,
        projects: true, education: true, certifications: true, links: true
      }
    },
    styling: {
      primaryColor: THEMES.ORANGE.primary,
      spacing: 10,
      borderRadius: 'lg',
      headerStyle: 'centered'
    },
    placeholders: {
      headline: 'Recent Graduate | Software Developer',
      summary: 'Recent computer science graduate with strong foundation in programming and software development.',
      location: 'City, Country'
    },
    exportProfile: { atsOptimized: false, pageType: 'cv' } // CV = multi-page, resume = 1 page
  },

  // ===== SPECIAL: ONE PAGE =====
  {
    id: 'one-page-blue',
    name: 'One-Page Resume',
    description: 'Compact 1-page resume layout - perfect for job applications',
    category: 'minimal',
    isATS: false,
    recommended: false,
    layout: LAYOUTS.LEFT_ALIGNED,
    theme: THEMES.BLUE,
    variants: {
      skills: VARIANTS.SKILLS_LIST,
      sections: VARIANTS.SECTION_PLAIN,
      experience: VARIANTS.EXPERIENCE_BULLETS,
      projects: VARIANTS.PROJECTS_LIST
    },
    structure: {
      sectionOrder: ['profile', 'about', 'experience', 'skills', 'education', 'certifications', 'links'],
      sectionVisibility: {
        profile: true, about: true, skills: true, experience: true,
        projects: false, education: true, certifications: true, links: true
      }
    },
    styling: {
      primaryColor: THEMES.BLUE.primary,
      spacing: 6,
      borderRadius: 'sm',
      headerStyle: 'left'
    },
    placeholders: {
      headline: 'Professional Title',
      summary: 'Concise professional summary highlighting key achievements and skills.',
      location: 'City, Country'
    },
    exportProfile: { atsOptimized: false, pageType: 'resume' } // Resume = 1 page
  }
];

// Helper function to get template by ID
export function getTemplateById(id) {
  return templates.find(t => t.id === id);
}

// Helper function to get templates by category
export function getTemplatesByCategory(category) {
  return templates.filter(t => t.category === category);
}

// Helper function to get recommended templates
export function getRecommendedTemplates() {
  return templates.filter(t => t.recommended);
}
