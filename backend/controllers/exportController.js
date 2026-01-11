import puppeteer from 'puppeteer';

export async function exportPDF(htmlContent) {
  try {
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
    
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '18mm',
        bottom: '18mm',
        left: '14mm',
        right: '14mm'
      }
    });
    
    await browser.close();
    
    return pdfBuffer;
  } catch (error) {
    if (error.message.includes('puppeteer') || error.message.includes('browser')) {
      throw new Error('PDF generation failed. Make sure Puppeteer is properly installed.');
    }
    throw error;
  }
}

export async function fetchGitHub(githubUrl, fetchType = 'profile') {
  try {
    // Check if URL is a repository URL or profile URL
    const isRepoUrl = githubUrl.includes('github.com/') && githubUrl.split('github.com/')[1].split('/').length >= 2;
    
    if (isRepoUrl && fetchType === 'repo') {
      // Fetch single repository
      return await fetchSingleRepository(githubUrl);
    } else {
      // Fetch profile and repositories
      return await fetchGitHubProfile(githubUrl, fetchType === 'repos');
    }
  } catch (error) {
    return { ok: false, error: error.message };
  }
}

async function fetchSingleRepository(repoUrl) {
  try {
    // Extract owner and repo name from URL
    // Format: https://github.com/owner/repo
    const parts = repoUrl.split('github.com/');
    if (parts.length < 2) {
      return { ok: false, error: 'Invalid repository URL' };
    }
    
    const pathParts = parts[1].split('/').filter(p => p && !p.includes('?') && !p.includes('#'));
    if (pathParts.length < 2) {
      return { ok: false, error: 'Invalid repository URL format' };
    }
    
    const owner = pathParts[0];
    const repoName = pathParts[1];
    
    // Fetch repository details
    const apiUrl = `https://api.github.com/repos/${owner}/${repoName}`;
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);
    
    const repoResponse = await fetch(apiUrl, { signal: controller.signal });
    
    clearTimeout(timeoutId);
    
    if (repoResponse.status !== 200) {
      return { ok: false, error: 'Repository not found or not accessible' };
    }
    
    const repo = await repoResponse.json();
    
    return {
      ok: true,
      data: {
        repo: {
          name: repo.name || '',
          description: repo.description || '',
          url: repo.html_url || '',
          language: repo.language || '',
          topics: repo.topics || [],
          homepage: repo.homepage || '',
          stars: repo.stargazers_count || 0,
          forks: repo.forks_count || 0
        }
      }
    };
  } catch (error) {
    return { ok: false, error: error.message };
  }
}

async function fetchGitHubProfile(githubUrl, includeRepos = true) {
  try {
    // Extract username from URL
    let username = null;
    if (githubUrl.includes('github.com/')) {
      const parts = githubUrl.split('github.com/');
      if (parts.length > 1) {
        username = parts[1].split('/')[0].split('?')[0].trim();
      }
    }
    
    if (!username) {
      return { ok: false, error: 'Invalid GitHub URL' };
    }
    
    // Fetch from GitHub API (using native fetch in Node 18+)
    const apiUrl = `https://api.github.com/users/${username}`;
    const reposUrl = includeRepos ? `https://api.github.com/users/${username}/repos?sort=updated&per_page=5` : null;
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);
    
    const fetchPromises = [fetch(apiUrl, { signal: controller.signal })];
    if (reposUrl) {
      fetchPromises.push(fetch(reposUrl, { signal: controller.signal }));
    }
    
    const responses = await Promise.all(fetchPromises);
    
    clearTimeout(timeoutId);
    
    if (responses[0].status !== 200) {
      return { ok: false, error: 'GitHub profile not found' };
    }
    
    const profile = await responses[0].json();
    const repos = includeRepos && responses[1]?.status === 200 ? await responses[1].json() : [];
    
    return {
      ok: true,
      data: {
        name: profile.name || '',
        bio: profile.bio || '',
        location: profile.location || '',
        company: profile.company || '',
        website: profile.blog || '',
        github: profile.html_url || '',
        repos: includeRepos ? repos.slice(0, 5).map(repo => ({
          name: repo.name || '',
          description: repo.description || '',
          url: repo.html_url || '',
          language: repo.language || ''
        })) : []
      }
    };
  } catch (error) {
    return { ok: false, error: error.message };
  }
}

