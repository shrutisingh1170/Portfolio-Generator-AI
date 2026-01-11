import axios from 'axios';
import { callGeminiAPI } from './aiController.js';

/**
 * Validates if a URL is a valid GitHub repository URL
 * @param {string} url - URL to validate
 * @returns {boolean} - True if valid GitHub repo URL
 */
function isValidGitHubRepoUrl(url) {
  if (!url || typeof url !== 'string') return false;
  
  // Match patterns like:
  // https://github.com/owner/repo
  // http://github.com/owner/repo
  // github.com/owner/repo
  const githubRepoPattern = /^(https?:\/\/)?(www\.)?github\.com\/[\w.-]+\/[\w.-]+(?:\/)?$/;
  return githubRepoPattern.test(url.trim());
}

/**
 * Extracts owner and repo name from GitHub URL
 * @param {string} url - GitHub repository URL
 * @returns {{owner: string, repo: string} | null} - Owner and repo name, or null if invalid
 */
function extractOwnerAndRepo(url) {
  try {
    // Remove protocol and www if present
    let cleanUrl = url.trim();
    if (cleanUrl.startsWith('http://') || cleanUrl.startsWith('https://')) {
      cleanUrl = cleanUrl.replace(/^https?:\/\//, '');
    }
    if (cleanUrl.startsWith('www.')) {
      cleanUrl = cleanUrl.replace(/^www\./, '');
    }
    
    // Extract path after github.com/
    const parts = cleanUrl.split('github.com/');
    if (parts.length < 2) return null;
    
    const pathParts = parts[1].split('/').filter(p => p && !p.includes('?') && !p.includes('#'));
    if (pathParts.length < 2) return null;
    
    return {
      owner: pathParts[0],
      repo: pathParts[1]
    };
  } catch (error) {
    return null;
  }
}

/**
 * Fetches README.md content from a GitHub repository
 * @param {string} owner - Repository owner
 * @param {string} repo - Repository name
 * @returns {Promise<string>} - README content or empty string
 */
async function fetchReadme(owner, repo) {
  const branches = ['main', 'master', 'develop']; // Try common branch names
  
  for (const branch of branches) {
    try {
      const readmeUrl = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/README.md`;
      const response = await axios.get(readmeUrl, {
        timeout: 10000,
        validateStatus: (status) => status === 200
      });
      
      if (response.data && typeof response.data === 'string') {
        return response.data;
      }
    } catch (error) {
      // Try next branch
      continue;
    }
  }
  
  // If no README found in common branches, try to get from GitHub API
  try {
    const apiUrl = `https://api.github.com/repos/${owner}/${repo}/readme`;
    const response = await axios.get(apiUrl, {
      timeout: 10000,
      headers: {
        'Accept': 'application/vnd.github.v3.raw'
      }
    });
    
    if (response.data && typeof response.data === 'string') {
      return response.data;
    }
  } catch (error) {
    console.error('Error fetching README from GitHub API:', error.message);
  }
  
  return '';
}

/**
 * Uses AI to extract project details from README content
 * @param {string} readmeContent - README.md content
 * @returns {Promise<{title: string, description: string, stack: string[]}>} - Extracted project details
 */
async function extractProjectDetailsWithAI(readmeContent) {
  if (!readmeContent || readmeContent.trim().length === 0) {
    return {
      title: '',
      description: '',
      stack: []
    };
  }

  const prompt = `You are a resume editor. Extract project information from the following README.md content.

README Content:
${readmeContent.substring(0, 8000)} ${readmeContent.length > 8000 ? '...(truncated)' : ''}

CRITICAL RULES:
- Extract the project TITLE (name) - usually in the first heading or repository name
- Extract a concise DESCRIPTION (2-3 sentences, max 200 words) that explains what the project does
- Extract the TECH STACK (technologies, frameworks, libraries used) as an array
- Do NOT invent information that is not in the README
- If information is missing, use empty string for title/description and empty array for stack
- Return ONLY valid JSON, no markdown formatting

Return JSON format:
{
    "title": "<project title or name>",
    "description": "<concise 2-3 sentence description>",
    "stack": ["Technology1", "Technology2", "Technology3"]
}`;

  try {
    const result = await callGeminiAPI('github-import', readmeContent);
    
    if (result.ok && result.text) {
      // Try to parse the response as JSON
      let parsed;
      try {
        // Clean the response text
        let cleanedText = result.text.trim();
        // Remove markdown code blocks if present
        cleanedText = cleanedText.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
        
        // Try to extract JSON from the response
        const jsonMatch = cleanedText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          parsed = JSON.parse(jsonMatch[0]);
        } else {
          parsed = JSON.parse(cleanedText);
        }
      } catch (parseError) {
        console.error('Error parsing AI response:', parseError);
        // Fallback: try to extract basic info from README manually
        return extractBasicInfoFromReadme(readmeContent);
      }
      
      return {
        title: parsed.title || '',
        description: parsed.description || '',
        stack: Array.isArray(parsed.stack) ? parsed.stack : []
      };
    } else {
      // If AI fails, try basic extraction
      return extractBasicInfoFromReadme(readmeContent);
    }
  } catch (error) {
    console.error('Error in AI extraction:', error);
    // Fallback to basic extraction
    return extractBasicInfoFromReadme(readmeContent);
  }
}

/**
 * Basic fallback extraction if AI fails
 * @param {string} readmeContent - README.md content
 * @returns {{title: string, description: string, stack: string[]}} - Basic extracted info
 */
function extractBasicInfoFromReadme(readmeContent) {
  let title = '';
  let description = '';
  const stack = [];
  
  // Try to extract title from first heading
  const titleMatch = readmeContent.match(/^#\s+(.+)$/m) || readmeContent.match(/^##\s+(.+)$/m);
  if (titleMatch) {
    title = titleMatch[1].trim();
  }
  
  // Try to extract description from first paragraph
  const lines = readmeContent.split('\n').filter(line => line.trim());
  for (let i = 0; i < Math.min(10, lines.length); i++) {
    const line = lines[i].trim();
    if (line && !line.startsWith('#') && !line.startsWith('![') && line.length > 20) {
      description = line.substring(0, 200);
      break;
    }
  }
  
  // Try to find tech stack mentions
  const techKeywords = [
    'React', 'Vue', 'Angular', 'Node.js', 'Express', 'Python', 'Django', 'Flask',
    'Java', 'Spring', 'C#', '.NET', 'PHP', 'Laravel', 'Ruby', 'Rails',
    'MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'Firebase',
    'AWS', 'Docker', 'Kubernetes', 'TypeScript', 'JavaScript', 'HTML', 'CSS',
    'Tailwind', 'Bootstrap', 'Material-UI', 'Next.js', 'Nuxt.js', 'Gatsby'
  ];
  
  const contentLower = readmeContent.toLowerCase();
  techKeywords.forEach(tech => {
    if (contentLower.includes(tech.toLowerCase())) {
      stack.push(tech);
    }
  });
  
  return {
    title: title || '',
    description: description || '',
    stack: [...new Set(stack)] // Remove duplicates
  };
}

/**
 * Main function to import project details from GitHub repository
 * @param {string} repoUrl - GitHub repository URL
 * @returns {Promise<{ok: boolean, data?: {title: string, description: string, stack: string[]}, error?: string}>}
 */
export async function importFromGitHub(repoUrl) {
  try {
    // Validate URL
    if (!isValidGitHubRepoUrl(repoUrl)) {
      return {
        ok: false,
        error: 'Invalid GitHub repository URL. Please provide a valid URL (e.g., https://github.com/owner/repo)'
      };
    }
    
    // Extract owner and repo
    const { owner, repo } = extractOwnerAndRepo(repoUrl);
    if (!owner || !repo) {
      return {
        ok: false,
        error: 'Could not extract owner and repository name from URL'
      };
    }
    
    // Fetch README
    const readmeContent = await fetchReadme(owner, repo);
    if (!readmeContent || readmeContent.trim().length === 0) {
      return {
        ok: false,
        error: 'Please enter details manually. This project doesn\'t have a README file.'
      };
    }
    
    // Extract details using AI
    const extractedData = await extractProjectDetailsWithAI(readmeContent);
    
    return {
      ok: true,
      data: extractedData
    };
  } catch (error) {
    console.error('Error importing from GitHub:', error);
    return {
      ok: false,
      error: error.message || 'Failed to import from GitHub'
    };
  }
}
