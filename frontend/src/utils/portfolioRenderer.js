import { getTemplateById } from '../data/templates';

export function escapeHTML(text) {
  if (!text) return '';
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return String(text).replace(/[&<>"']/g, m => map[m]);
}

/**
 * Normalizes URL to ensure it has http:// or https:// prefix
 * @param {string} url - URL to normalize
 * @returns {string} - Normalized URL
 */
export function normalizeURL(url) {
  if (!url || typeof url !== 'string') return '';
  
  const trimmed = url.trim();
  if (!trimmed) return '';
  
  // If already has protocol, return as is
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  
  // If starts with //, add https:
  if (trimmed.startsWith('//')) {
    return 'https:' + trimmed;
  }
  
  // Otherwise, add https://
  return 'https://' + trimmed;
}

export function renderPortfolio(portfolio) {
  const atsMode = portfolio.settings?.atsMode || false;
  const templateId = portfolio.settings?.templateId;
  
  // Get template configuration
  let template = null;
  if (templateId) {
    try {
      template = getTemplateById(templateId);
    } catch (e) {
      // Template not found, continue with defaults
    }
  }

  // Check if template has ATS-optimized export profile
  let useATSFormat = atsMode;
  if (template?.exportProfile?.atsOptimized) {
    useATSFormat = true;
  }

  if (useATSFormat) {
    return renderATSPortfolio(portfolio, template);
  }

  return renderBootstrapPortfolio(portfolio, template);
}

function renderBootstrapPortfolio(portfolio, template = null) {
  const profile = portfolio.profile || {};
  const about = portfolio.about || {};
  const skills = portfolio.skills || [];
  const experience = portfolio.experience || [];
  const projects = portfolio.projects || [];
  const education = portfolio.education || [];
  const certifications = portfolio.certifications || [];
  const links = portfolio.links || {};

  // Get template configuration or use defaults
  const theme = template?.theme || { primary: '#2563eb', secondary: '#3b82f6', accent: '#60a5fa', text: '#1e293b', bg: '#ffffff', border: '#e2e8f0' };
  const layout = template?.layout || 'left';
  const variants = template?.variants || { skills: 'pill', sections: 'plain', experience: 'bullets', projects: 'cards' };
  const styling = template?.styling || { spacing: 12, borderRadius: 'lg', headerStyle: 'left' };
  const sectionOrder = template?.structure?.sectionOrder || ['profile', 'about', 'skills', 'experience', 'projects', 'education', 'certifications', 'links'];
  
  // Convert spacing to Tailwind classes
  const spacingMap = { 6: 'mb-6', 8: 'mb-8', 10: 'mb-10', 12: 'mb-12', 14: 'mb-14', 16: 'mb-16' };
  const sectionSpacing = spacingMap[styling.spacing] || 'mb-8';
  
  // Border radius classes
  const radiusMap = { none: 'rounded-none', sm: 'rounded-sm', md: 'rounded-md', lg: 'rounded-lg', xl: 'rounded-xl', full: 'rounded-full' };
  const borderRadius = radiusMap[styling.borderRadius] || 'rounded-lg';

  // Header styles based on layout
  const getHeaderHTML = () => {
    const headerStyle = styling.headerStyle || layout;
    const primaryColor = theme.primary;
    
    if (headerStyle === 'centered' || layout === 'centered') {
      return `
        <header class="${sectionSpacing} pb-6 border-b" style="border-color: ${theme.border}; text-align: center;">
          <h1 class="text-4xl font-bold mb-2" style="color: ${primaryColor};">${escapeHTML(profile.fullName || 'Your Name')}</h1>
          <p class="text-xl mb-4" style="color: ${theme.text};">${escapeHTML(profile.headline || 'Your Professional Title')}</p>
          <div class="flex flex-wrap gap-4 text-sm justify-center" style="color: ${theme.text};">
            ${profile.email ? `<a href="mailto:${escapeHTML(profile.email)}" style="color: ${primaryColor};" class="hover:underline">📧 ${escapeHTML(profile.email)}</a>` : '<span>📧 your.email@example.com</span>'}
            ${profile.phone ? `<a href="tel:${escapeHTML(profile.phone)}" style="color: ${primaryColor};" class="hover:underline">📱 ${escapeHTML(profile.phone)}</a>` : '<span>📱 +91</span>'}
            <span>📍 ${escapeHTML(profile.location || 'City, Country')}</span>
            ${profile.website ? `<a href="${escapeHTML(normalizeURL(profile.website))}" target="_blank" rel="noopener noreferrer" style="color: ${primaryColor};" class="hover:underline">🌐 Website</a>` : '<span style="opacity: 0.5;">🌐 Website</span>'}
            ${profile.linkedin ? `<a href="${escapeHTML(normalizeURL(profile.linkedin))}" target="_blank" rel="noopener noreferrer" style="color: ${primaryColor};" class="hover:underline">💼 LinkedIn</a>` : '<span style="opacity: 0.5;">💼 LinkedIn</span>'}
            ${profile.github ? `<a href="${escapeHTML(normalizeURL(profile.github))}" target="_blank" rel="noopener noreferrer" style="color: ${primaryColor};" class="hover:underline">💻 GitHub</a>` : '<span style="opacity: 0.5;">💻 GitHub</span>'}
          </div>
        </header>
      `;
    } else if (headerStyle === 'split' || layout === 'split') {
      return `
        <header class="${sectionSpacing} pb-6 border-b flex justify-between items-start" style="border-color: ${theme.border};">
          <div>
            <h1 class="text-4xl font-bold mb-2" style="color: ${primaryColor};">${escapeHTML(profile.fullName || 'Your Name')}</h1>
            <p class="text-xl mb-2" style="color: ${theme.text};">${escapeHTML(profile.headline || 'Your Professional Title')}</p>
          </div>
          <div class="text-right text-sm" style="color: ${theme.text};">
            ${profile.email ? `<div><a href="mailto:${escapeHTML(profile.email)}" style="color: ${primaryColor};" class="hover:underline">📧 ${escapeHTML(profile.email)}</a></div>` : '<div>📧 your.email@example.com</div>'}
            ${profile.phone ? `<div><a href="tel:${escapeHTML(profile.phone)}" style="color: ${primaryColor};" class="hover:underline">📱 ${escapeHTML(profile.phone)}</a></div>` : '<div>📱 +91</div>'}
            <div>📍 ${escapeHTML(profile.location || 'City, Country')}</div>
            <div class="flex gap-2 justify-end mt-2">
              ${profile.website ? `<a href="${escapeHTML(normalizeURL(profile.website))}" target="_blank" rel="noopener noreferrer" style="color: ${primaryColor};" class="hover:underline">🌐</a>` : '<span style="opacity: 0.5;">🌐</span>'}
              ${profile.linkedin ? `<a href="${escapeHTML(normalizeURL(profile.linkedin))}" target="_blank" rel="noopener noreferrer" style="color: ${primaryColor};" class="hover:underline">💼</a>` : '<span style="opacity: 0.5;">💼</span>'}
              ${profile.github ? `<a href="${escapeHTML(normalizeURL(profile.github))}" target="_blank" rel="noopener noreferrer" style="color: ${primaryColor};" class="hover:underline">💻</a>` : '<span style="opacity: 0.5;">💻</span>'}
            </div>
          </div>
        </header>
      `;
    } else {
      // Left aligned (default)
      return `
        <header class="${sectionSpacing} pb-6 border-b" style="border-color: ${theme.border};">
          <h1 class="text-4xl font-bold mb-2" style="color: ${primaryColor};">${escapeHTML(profile.fullName || 'Your Name')}</h1>
          <p class="text-xl mb-4" style="color: ${theme.text};">${escapeHTML(profile.headline || 'Your Professional Title')}</p>
          <div class="flex flex-wrap gap-4 text-sm" style="color: ${theme.text};">
            ${profile.email ? `<a href="mailto:${escapeHTML(profile.email)}" style="color: ${primaryColor};" class="hover:underline">📧 ${escapeHTML(profile.email)}</a>` : '<span>📧 your.email@example.com</span>'}
            ${profile.phone ? `<a href="tel:${escapeHTML(profile.phone)}" style="color: ${primaryColor};" class="hover:underline">📱 ${escapeHTML(profile.phone)}</a>` : '<span>📱 +91</span>'}
            <span>📍 ${escapeHTML(profile.location || 'City, Country')}</span>
            ${profile.website ? `<a href="${escapeHTML(normalizeURL(profile.website))}" target="_blank" rel="noopener noreferrer" style="color: ${primaryColor};" class="hover:underline">🌐 Website</a>` : '<span style="opacity: 0.5;">🌐 Website</span>'}
            ${profile.linkedin ? `<a href="${escapeHTML(normalizeURL(profile.linkedin))}" target="_blank" rel="noopener noreferrer" style="color: ${primaryColor};" class="hover:underline">💼 LinkedIn</a>` : '<span style="opacity: 0.5;">💼 LinkedIn</span>'}
            ${profile.github ? `<a href="${escapeHTML(normalizeURL(profile.github))}" target="_blank" rel="noopener noreferrer" style="color: ${primaryColor};" class="hover:underline">💻 GitHub</a>` : '<span style="opacity: 0.5;">💻 GitHub</span>'}
          </div>
        </header>
      `;
    }
  };

  // Section title rendering based on variant
  const getSectionTitle = (title, variant = variants.sections) => {
    if (variant === 'underline') {
      return `<h2 class="text-2xl font-bold ${sectionSpacing} pb-2 border-b-2" style="border-color: ${theme.primary};">${escapeHTML(title)}</h2>`;
    } else if (variant === 'icon') {
      const icons = { 'About': '📝', 'Skills': '🛠️', 'Experience': '💼', 'Projects': '🚀', 'Education': '🎓', 'Certifications': '🏆', 'Links': '🔗' };
      return `<h2 class="text-2xl font-bold ${sectionSpacing} flex items-center gap-2"><span>${icons[title] || '•'}</span>${escapeHTML(title)}</h2>`;
    } else {
      return `<h2 class="text-2xl font-bold ${sectionSpacing}" style="color: ${theme.primary};">${escapeHTML(title)}</h2>`;
    }
  };

  // Skills rendering based on variant
  const renderSkills = () => {
    if (skills.length === 0) return '';
    
    let skillsHTML = '';
    if (variants.skills === 'pill') {
      skillsHTML = skills.map(skill => 
        `<span class="px-3 py-1 ${borderRadius} text-sm font-medium" style="background-color: ${theme.primary}20; color: ${theme.primary};">${escapeHTML(skill)}</span>`
      ).join('');
    } else if (variants.skills === 'tag') {
      skillsHTML = skills.map(skill => 
        `<span class="px-2 py-1 ${borderRadius} text-xs border" style="border-color: ${theme.primary}; color: ${theme.primary};">${escapeHTML(skill)}</span>`
      ).join('');
    } else {
      skillsHTML = `<p style="color: ${theme.text};">${skills.map(skill => escapeHTML(skill)).join(', ')}</p>`;
    }
    
    return `
      <section class="${sectionSpacing}">
        ${getSectionTitle('Skills')}
        <div class="flex flex-wrap gap-2">${skillsHTML}</div>
      </section>
    `;
  };

  // Experience rendering based on variant
  const renderExperience = () => {
    if (experience.length === 0) return '';
    
    let expHTML = '';
    if (variants.experience === 'timeline') {
      expHTML = experience.map((exp, idx) => `
        <div class="relative ${idx < experience.length - 1 ? 'pb-8' : ''}">
          ${idx < experience.length - 1 ? `<div class="absolute left-0 top-8 w-0.5 h-full" style="background-color: ${theme.primary};"></div>` : ''}
          <div class="flex gap-4">
            <div class="w-4 h-4 ${borderRadius} flex-shrink-0 mt-1" style="background-color: ${theme.primary};"></div>
            <div class="flex-1">
              <h3 class="text-xl font-semibold" style="color: ${theme.primary};">${escapeHTML(exp.position || '')}</h3>
              <p class="text-lg" style="color: ${theme.text};">${escapeHTML(exp.company || '')}</p>
              <p class="text-sm" style="color: ${theme.text}80;">${escapeHTML(exp.startDate || '')} - ${exp.current ? 'Present' : escapeHTML(exp.endDate || '')}</p>
              ${exp.bullets && exp.bullets.length > 0 ? `
                <ul class="mt-2 space-y-1 list-disc list-inside">
                  ${exp.bullets.map(bullet => `<li style="color: ${theme.text};">${escapeHTML(bullet)}</li>`).join('')}
                </ul>
              ` : ''}
            </div>
          </div>
        </div>
      `).join('');
    } else {
      expHTML = experience.map(exp => `
        <div class="border-l-4 pl-4" style="border-color: ${theme.primary};">
          <h3 class="text-xl font-semibold" style="color: ${theme.primary};">${escapeHTML(exp.position || '')}</h3>
          <p class="text-lg" style="color: ${theme.text};">${escapeHTML(exp.company || '')}</p>
          <p class="text-sm" style="color: ${theme.text}80;">${escapeHTML(exp.startDate || '')} - ${exp.current ? 'Present' : escapeHTML(exp.endDate || '')}</p>
          ${exp.bullets && exp.bullets.length > 0 ? `
            <ul class="mt-2 space-y-1 list-disc list-inside">
              ${exp.bullets.map(bullet => `<li style="color: ${theme.text};">${escapeHTML(bullet)}</li>`).join('')}
            </ul>
          ` : ''}
        </div>
      `).join('');
    }
    
    return `
      <section class="${sectionSpacing}">
        ${getSectionTitle('Work Experience')}
        <div class="space-y-6">${expHTML}</div>
      </section>
    `;
  };

  // Projects rendering based on variant
  const renderProjects = () => {
    if (projects.length === 0) return '';
    
    let projHTML = '';
    if (variants.projects === 'cards') {
      projHTML = projects.map(proj => `
        <div class="p-4 border ${borderRadius}" style="border-color: ${theme.border};">
          <h3 class="text-lg font-semibold mb-2" style="color: ${theme.primary};">${escapeHTML(proj.name || '')}</h3>
          <p class="mb-2" style="color: ${theme.text};">${escapeHTML(proj.description || '').replace(/\n/g, '<br>')}</p>
          ${proj.tech && proj.tech.length > 0 ? `
            <div class="flex flex-wrap gap-1 mb-2">
              ${proj.tech.map(tech => `<span class="px-2 py-1 ${borderRadius} text-xs" style="background-color: ${theme.accent}20; color: ${theme.primary};">${escapeHTML(tech)}</span>`).join('')}
            </div>
          ` : ''}
          <div class="flex gap-2">
            ${proj.links?.live ? `<a href="${escapeHTML(normalizeURL(proj.links.live))}" target="_blank" rel="noopener noreferrer" style="color: ${theme.primary};" class="hover:underline text-sm">Live</a>` : ''}
            ${proj.links?.repo ? `<a href="${escapeHTML(normalizeURL(proj.links.repo))}" target="_blank" rel="noopener noreferrer" style="color: ${theme.primary};" class="hover:underline text-sm">Repo</a>` : ''}
          </div>
        </div>
      `).join('');
      
      return `
        <section class="${sectionSpacing}">
          ${getSectionTitle('Projects')}
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">${projHTML}</div>
        </section>
      `;
    } else {
      projHTML = projects.map(proj => `
        <div class="${sectionSpacing}">
          <h3 class="text-lg font-semibold" style="color: ${theme.primary};">${escapeHTML(proj.name || '')}</h3>
          <p class="mt-1" style="color: ${theme.text};">${escapeHTML(proj.description || '').replace(/\n/g, '<br>')}</p>
          ${proj.tech && proj.tech.length > 0 ? `
            <p class="mt-1 text-sm" style="color: ${theme.text}80;"><strong>Technologies:</strong> ${proj.tech.map(tech => escapeHTML(tech)).join(', ')}</p>
          ` : ''}
        </div>
      `).join('');
      
      return `
        <section class="${sectionSpacing}">
          ${getSectionTitle('Projects')}
          <div>${projHTML}</div>
        </section>
      `;
    }
  };

  // Render sections based on sectionOrder
  const renderSection = (sectionId) => {
    switch(sectionId) {
      case 'profile':
        return getHeaderHTML();
      case 'about':
        return `
          <section class="${sectionSpacing}">
            ${getSectionTitle('Summary')}
            <p style="color: ${theme.text}; line-height: 1.6; ${!about.summary ? 'opacity: 0.6; font-style: italic;' : ''}">${escapeHTML(about.summary || 'Write a brief summary about yourself, your experience, and what you bring to the table.')}</p>
          </section>
        `;
      case 'skills':
        return renderSkills();
      case 'experience':
        return renderExperience();
      case 'projects':
        return renderProjects();
      case 'education':
        return education.length > 0 ? `
          <section class="${sectionSpacing}">
            ${getSectionTitle('Education')}
            <div class="space-y-4">
              ${education.map(edu => `
                <div>
                  <h3 class="text-lg font-semibold" style="color: ${theme.primary};">${escapeHTML(edu.degree || '')} in ${escapeHTML(edu.field || '')}</h3>
                  <p style="color: ${theme.text};">${escapeHTML(edu.institution || '')}</p>
                  <p class="text-sm" style="color: ${theme.text}80;">${escapeHTML(edu.startDate || '')} - ${edu.current ? 'Present' : escapeHTML(edu.endDate || '')}</p>
                </div>
              `).join('')}
            </div>
          </section>
        ` : '';
      case 'certifications':
        return certifications.length > 0 ? `
          <section class="${sectionSpacing}">
            ${getSectionTitle('Certifications')}
            <div class="space-y-4">
              ${certifications.map(cert => `
                <div class="p-4 border ${borderRadius}" style="border-color: ${theme.border};">
                  <h3 class="text-lg font-semibold mb-1" style="color: ${theme.primary};">${escapeHTML(cert.name || '')}</h3>
                  <p class="mb-1" style="color: ${theme.text};">${escapeHTML(cert.issuer || '')}</p>
                  <div class="flex flex-wrap gap-2 text-sm" style="color: ${theme.text}80;">
                    ${cert.issueDate ? `<span>Issued: ${escapeHTML(cert.issueDate)}</span>` : ''}
                    ${cert.hasExpiry && cert.expiryDate ? `<span>Expires: ${escapeHTML(cert.expiryDate)}</span>` : ''}
                    ${cert.credentialId ? `<span>ID: ${escapeHTML(cert.credentialId)}</span>` : ''}
                  </div>
                  ${cert.credentialUrl ? `<a href="${escapeHTML(cert.credentialUrl)}" target="_blank" style="color: ${theme.primary};" class="hover:underline text-sm mt-1 inline-block">Verify Credential</a>` : ''}
                </div>
              `).join('')}
            </div>
          </section>
        ` : '';
      case 'links':
        // Support both old format (object) and new format (array)
        const linksArray = Array.isArray(links) ? links : 
          (links && typeof links === 'object' && (links.website || links.linkedin || links.github) ? [
            links.website ? { label: 'Website', url: links.website } : null,
            links.linkedin ? { label: 'LinkedIn', url: links.linkedin } : null,
            links.github ? { label: 'GitHub', url: links.github } : null
          ].filter(Boolean) : []);
        
        // Always render links section, even if empty (for preview purposes)
        return `
          <section class="${sectionSpacing}">
            ${getSectionTitle('Links')}
            <div class="flex flex-wrap gap-4">
              ${linksArray.length > 0 ? linksArray.map(link => {
                if (!link || !link.url) return '';
                const normalizedUrl = normalizeURL(link.url);
                return normalizedUrl ? `<a href="${escapeHTML(normalizedUrl)}" target="_blank" rel="noopener noreferrer" style="color: ${theme.primary};" class="hover:underline">${escapeHTML(link.label || 'Link')}</a>` : '';
              }).join('') : `<span style="color: ${theme.text}80; font-style: italic;">Add your social media and other links</span>`}
            </div>
          </section>
        `;
      default:
        return '';
    }
  };

  // Determine container class based on layout
  const containerClass = layout === 'sidebar' || layout === 'two-column' 
    ? 'max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8' 
    : 'max-w-4xl mx-auto';

  return `
    <div class="min-h-screen p-8" style="background-color: ${theme.bg}; color: ${theme.text};">
      <div class="${containerClass}">
        ${sectionOrder.map(sectionId => renderSection(sectionId)).join('')}
      </div>
    </div>
  `;
}

function renderATSPortfolio(portfolio, template = null) {
  const profile = portfolio.profile || {};
  const about = portfolio.about || {};
  const skills = portfolio.skills || [];
  const experience = portfolio.experience || [];
  const projects = portfolio.projects || [];
  const education = portfolio.education || [];
  const certifications = portfolio.certifications || [];

  return `
    <div class="min-h-screen bg-white text-gray-900 p-8" style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto;">
      <!-- Header -->
      <header style="margin-bottom: 24px; padding-bottom: 16px; border-bottom: 2px solid #000;">
        <h1 style="font-size: 24px; font-weight: bold; margin-bottom: 8px;">${escapeHTML(profile.fullName || 'Your Name')}</h1>
        <p style="font-size: 16px; margin-bottom: 8px;">${escapeHTML(profile.headline || 'Your Professional Title')}</p>
        <div style="font-size: 12px;">
          ${profile.email ? `<div><a href="mailto:${escapeHTML(profile.email)}" style="color: #2563eb; text-decoration: underline;">${escapeHTML(profile.email)}</a></div>` : '<div>your.email@example.com</div>'}
          ${profile.phone ? `<div><a href="tel:${escapeHTML(profile.phone)}" style="color: #2563eb; text-decoration: underline;">${escapeHTML(profile.phone)}</a></div>` : '<div>+91</div>'}
          <div>${escapeHTML(profile.location || 'City, Country')}</div>
        </div>
      </header>

      <!-- Summary -->
      <section style="margin-bottom: 24px;">
        <h2 style="font-size: 18px; font-weight: bold; margin-bottom: 8px; text-transform: uppercase;">Summary</h2>
        <p style="line-height: 1.6; ${!about.summary ? 'opacity: 0.6; font-style: italic;' : ''}">${escapeHTML(about.summary || 'Write a brief summary about yourself, your experience, and what you bring to the table.')}</p>
      </section>

      <!-- Skills -->
      ${skills.length > 0 ? `
        <section style="margin-bottom: 24px;">
          <h2 style="font-size: 18px; font-weight: bold; margin-bottom: 8px; text-transform: uppercase;">Skills</h2>
          <p>${skills.map(skill => escapeHTML(skill)).join(', ')}</p>
        </section>
      ` : ''}

      <!-- Experience -->
      ${experience.length > 0 ? `
        <section style="margin-bottom: 24px;">
          <h2 style="font-size: 18px; font-weight: bold; margin-bottom: 12px; text-transform: uppercase;">Work Experience</h2>
          ${experience.map(exp => `
            <div style="margin-bottom: 16px;">
              <h3 style="font-size: 16px; font-weight: bold;">${escapeHTML(exp.position || '')}</h3>
              <p style="font-size: 14px;">${escapeHTML(exp.company || '')} | ${escapeHTML(exp.startDate || '')} - ${exp.current ? 'Present' : escapeHTML(exp.endDate || '')}</p>
              ${exp.bullets && exp.bullets.length > 0 ? `
                <ul style="margin-top: 8px; padding-left: 20px;">
                  ${exp.bullets.map(bullet => `<li style="margin-bottom: 4px;">${escapeHTML(bullet)}</li>`).join('')}
                </ul>
              ` : ''}
            </div>
          `).join('')}
        </section>
      ` : ''}

      <!-- Projects -->
      ${projects.length > 0 ? `
        <section style="margin-bottom: 24px;">
          <h2 style="font-size: 18px; font-weight: bold; margin-bottom: 12px; text-transform: uppercase;">Projects</h2>
          ${projects.map(proj => `
            <div style="margin-bottom: 16px;">
              <h3 style="font-size: 16px; font-weight: bold;">${escapeHTML(proj.name || '')}</h3>
              <p style="margin-top: 4px; line-height: 1.6;">${escapeHTML(proj.description || '').replace(/\n/g, '<br>')}</p>
              ${proj.tech && proj.tech.length > 0 ? `
                <p style="margin-top: 4px; font-size: 12px;"><strong>Technologies:</strong> ${proj.tech.map(tech => escapeHTML(tech)).join(', ')}</p>
              ` : ''}
            </div>
          `).join('')}
        </section>
      ` : ''}

      <!-- Education -->
      ${education.length > 0 ? `
        <section style="margin-bottom: 24px;">
          <h2 style="font-size: 18px; font-weight: bold; margin-bottom: 12px; text-transform: uppercase;">Education</h2>
          ${education.map(edu => `
            <div style="margin-bottom: 12px;">
              <h3 style="font-size: 16px; font-weight: bold;">${escapeHTML(edu.degree || '')} in ${escapeHTML(edu.field || '')}</h3>
              <p style="font-size: 14px;">${escapeHTML(edu.institution || '')} | ${escapeHTML(edu.startDate || '')} - ${edu.current ? 'Present' : escapeHTML(edu.endDate || '')}</p>
            </div>
          `).join('')}
        </section>
      ` : ''}

      <!-- Certifications -->
      ${certifications.length > 0 ? `
        <section style="margin-bottom: 24px;">
          <h2 style="font-size: 18px; font-weight: bold; margin-bottom: 12px; text-transform: uppercase;">Certifications</h2>
          ${certifications.map(cert => `
            <div style="margin-bottom: 12px;">
              <h3 style="font-size: 16px; font-weight: bold;">${escapeHTML(cert.name || '')}</h3>
              <p style="font-size: 14px;">${escapeHTML(cert.issuer || '')} | ${cert.issueDate ? `Issued: ${escapeHTML(cert.issueDate)}` : ''}${cert.hasExpiry && cert.expiryDate ? ` | Expires: ${escapeHTML(cert.expiryDate)}` : ''}${cert.credentialId ? ` | ID: ${escapeHTML(cert.credentialId)}` : ''}</p>
            </div>
          `).join('')}
        </section>
      ` : ''}
    </div>
  `;
}

export function renderPortfolioHTML(portfolio, standalone = false) {
  const html = renderPortfolio(portfolio);
  const atsMode = portfolio.settings?.atsMode || false;

  if (!standalone) {
    return html;
  }

  const bootstrapCDN = atsMode ? '' : `
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
  `;

  const tailwindCDN = atsMode ? '' : `
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
      tailwind.config = { darkMode: 'class' }
    </script>
  `;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHTML(portfolio.profile?.fullName || 'Portfolio')}</title>
  ${bootstrapCDN}
  ${tailwindCDN}
  <style>
    ${atsMode ? `
      body { font-family: Arial, sans-serif; }
      h1, h2, h3 { font-weight: bold; }
      h2 { text-transform: uppercase; font-size: 18px; }
      ul { list-style-type: disc; }
    ` : ''}
    @media print {
      body { margin: 0; padding: 20px; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  ${html}
</body>
</html>`;
}

