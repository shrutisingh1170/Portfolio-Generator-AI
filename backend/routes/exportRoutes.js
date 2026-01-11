import express from 'express';
import { exportPDF, fetchGitHub } from '../controllers/exportController.js';
import { importFromGitHub } from '../controllers/githubImportController.js';

const router = express.Router();

// Export PDF
router.post('/pdf', async (req, res) => {
  try {
    const { html } = req.body;
    
    if (!html) {
      return res.status(400).json({ ok: false, error: 'HTML content is required' });
    }
    
    if (html.length > 5000000) {
      return res.status(400).json({ ok: false, error: 'HTML too large' });
    }
    
    const pdfBuffer = await exportPDF(html);
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="portfolio.pdf"');
    res.send(pdfBuffer);
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

// Fetch GitHub profile or repository
router.post('/github', async (req, res) => {
  try {
    const { url, type = 'profile' } = req.body;
    
    if (!url) {
      return res.status(400).json({ ok: false, error: 'GitHub URL is required' });
    }
    
    // type can be: 'profile' (profile only, no repos), 'repos' (profile + repos), 'repo' (single repository)
    const result = await fetchGitHub(url, type);
    res.json(result);
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

// Smart GitHub Import - Extract project details from README
router.post('/import/github', async (req, res) => {
  try {
    const { repoUrl } = req.body;
    
    if (!repoUrl) {
      return res.status(400).json({ ok: false, error: 'GitHub repository URL is required' });
    }
    
    const result = await importFromGitHub(repoUrl);
    
    if (result.ok) {
      res.json(result);
    } else {
      res.status(400).json(result);
    }
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

export default router;

