import { useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { useToast } from '../../context/ToastContext';

export default function ProjectsSection() {
  const { portfolio, updatePortfolio, improveWithAI, isAILoading, fetchGitHub, importFromGitHub } = usePortfolio();
  const { showToast } = useToast();
  const [isImproving, setIsImproving] = useState({});
  const [isFetchingGitHub, setIsFetchingGitHub] = useState(false);
  const [githubImportUrl, setGithubImportUrl] = useState({}); // Store GitHub URL for each project
  const [isImporting, setIsImporting] = useState({}); // Track importing state per project

  const projects = portfolio.projects || [];

  const handleAddProject = () => {
    updatePortfolio({
      projects: [...projects, {
        name: '',
        description: '',
        tech: [],
        links: { live: '', repo: '' }
      }]
    });
  };

  const handleUpdateProject = (index, field, value) => {
    const updated = [...projects];
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      updated[index] = {
        ...updated[index],
        [parent]: { ...updated[index][parent], [child]: value }
      };
    } else {
      updated[index] = { ...updated[index], [field]: value };
    }
    updatePortfolio({ projects: updated });
  };

  const handleAddTech = (projIndex, tech) => {
    if (!tech.trim()) return;
    const updated = [...projects];
    updated[projIndex].tech = [...(updated[projIndex].tech || []), tech.trim()];
    updatePortfolio({ projects: updated });
  };

  const handleRemoveTech = (projIndex, techIndex) => {
    const updated = [...projects];
    updated[projIndex].tech = updated[projIndex].tech.filter((_, i) => i !== techIndex);
    updatePortfolio({ projects: updated });
  };

  const handleRemoveProject = (index) => {
    updatePortfolio({
      projects: projects.filter((_, i) => i !== index)
    });
  };

  const handleFetchFromGitHub = async (projIndex) => {
    // Fetch single repository for specific project
    const repoUrl = projects[projIndex]?.links?.repo;
    if (!repoUrl || !repoUrl.includes('github.com')) {
      showToast('Please enter a valid GitHub repository URL in Repo URL field', 'error');
      return;
    }
    
    setIsFetchingGitHub(true);
    try {
      showToast('Fetching repository from GitHub...', 'info');
      const result = await fetchGitHub(repoUrl, 'repo');
      if (result.ok && result.data.repo) {
        const repo = result.data.repo;
        const updated = [...projects];
        updated[projIndex] = {
          ...updated[projIndex],
          name: repo.name || updated[projIndex].name || '',
          description: repo.description || updated[projIndex].description || '',
          links: {
            ...updated[projIndex].links,
            repo: repo.url || updated[projIndex].links?.repo || '',
            live: repo.homepage || updated[projIndex].links?.live || ''
          },
          tech: repo.language ? [...new Set([...(updated[projIndex].tech || []), repo.language])] : updated[projIndex].tech || []
        };
        updatePortfolio({ projects: updated });
        showToast('Repository data fetched from GitHub!', 'success');
      } else {
        showToast(result.error || 'Failed to fetch repository', 'error');
      }
    } catch (error) {
      showToast('Error fetching from GitHub', 'error');
    } finally {
      setIsFetchingGitHub(false);
    }
  };

  const handleImproveDescription = async (projIndex) => {
    const description = projects[projIndex].description;
    if (!description) return;
    
    setIsImproving({ [projIndex]: true });
    try {
      const result = await improveWithAI('project', description);
      if (result.ok) {
        handleUpdateProject(projIndex, 'description', result.text);
        showToast('Description improved!', 'success');
      } else {
        showToast(result.error || 'Failed to improve description', 'error');
      }
    } catch (error) {
      showToast('Error improving description', 'error');
    } finally {
      setIsImproving({ [projIndex]: false });
    }
  };

  return (
    <div className="space-y-4">
      {projects.map((project, projIndex) => (
        <div key={projIndex} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
          <div className="flex justify-between items-start mb-3">
            <h4 className="font-medium text-gray-900 dark:text-white">Project {projIndex + 1}</h4>
            <button
              onClick={() => handleRemoveProject(projIndex)}
              className="text-red-500 hover:text-red-700 text-sm"
            >
              Remove
            </button>
          </div>

          <div className="space-y-3">
            <input
              type="text"
              value={project.name || ''}
              onChange={(e) => handleUpdateProject(projIndex, 'name', e.target.value)}
              placeholder="Project Name"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <div className="flex gap-2">
              <textarea
                value={project.description || ''}
                onChange={(e) => handleUpdateProject(projIndex, 'description', e.target.value)}
                placeholder="Project description..."
                rows={3}
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />
              <button
                onClick={() => handleImproveDescription(projIndex)}
                disabled={isImproving[projIndex] || isAILoading}
                className="px-2 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600 disabled:opacity-50 self-start"
                title="Improve with AI"
              >
                {isImproving[projIndex] ? '⏳' : '✨'}
              </button>
            </div>
            <div className="space-y-2">
              <input
                type="url"
                value={project.links?.live || ''}
                onChange={(e) => handleUpdateProject(projIndex, 'links.live', e.target.value)}
                placeholder="Live URL (optional)"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <input
                type="url"
                value={project.links?.repo || ''}
                onChange={(e) => handleUpdateProject(projIndex, 'links.repo', e.target.value)}
                placeholder="Repo URL (optional)"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {/* Auto-Fill Details from GitHub - Just below Repo URL */}
              <div className="space-y-2">
                <input
                  type="url"
                  value={githubImportUrl[projIndex] || ''}
                  onChange={(e) => setGithubImportUrl({ ...githubImportUrl, [projIndex]: e.target.value })}
                  placeholder="GitHub Repository URL (for auto-fill)"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                />
                <button
                  onClick={async () => {
                    const repoUrl = githubImportUrl[projIndex];
                    if (!repoUrl || !repoUrl.includes('github.com')) {
                      showToast('Please enter a valid GitHub repository URL', 'error');
                      return;
                    }
                    
                    setIsImporting({ ...isImporting, [projIndex]: true });
                    try {
                      showToast('Fetching and analyzing repository...', 'info');
                      const result = await importFromGitHub(repoUrl);
                      
                      if (result.ok && result.data) {
                        const { title, description, stack } = result.data;
                        const updated = [...projects];
                        updated[projIndex] = {
                          ...updated[projIndex],
                          name: title || updated[projIndex].name || '',
                          description: description || updated[projIndex].description || '',
                          tech: stack && stack.length > 0 ? [...new Set([...(updated[projIndex].tech || []), ...stack])] : updated[projIndex].tech || [],
                          links: {
                            ...updated[projIndex].links,
                            repo: repoUrl
                          }
                        };
                        updatePortfolio({ projects: updated });
                        setGithubImportUrl({ ...githubImportUrl, [projIndex]: '' }); // Clear input
                        showToast('Project details imported successfully! You can edit them if needed.', 'success');
                      } else {
                        // Check if error is about README not found
                        if (result.error && result.error.includes('README')) {
                          showToast('Please enter details manually. This project doesn\'t have a README file.', 'warning');
                        } else {
                          showToast(result.error || 'Failed to import from GitHub', 'error');
                        }
                      }
                    } catch (error) {
                      showToast('Error importing from GitHub', 'error');
                    } finally {
                      setIsImporting({ ...isImporting, [projIndex]: false });
                    }
                  }}
                  disabled={isImporting[projIndex] || !githubImportUrl[projIndex] || !githubImportUrl[projIndex].includes('github.com')}
                  className="w-full px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm font-medium flex items-center justify-center gap-2"
                  title="Auto-Fill Details from GitHub"
                >
                  {isImporting[projIndex] ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Importing...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      Auto-Fill Details from GitHub
                    </>
                  )}
                </button>
              </div>
            </div>
            <div>
              <input
                type="text"
                placeholder="Add tech stack (e.g., React, Node.js)"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleAddTech(projIndex, e.target.value);
                    e.target.value = '';
                  }
                }}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <div className="flex flex-wrap gap-2 mt-2">
                {(project.tech || []).map((tech, techIndex) => (
                  <span
                    key={techIndex}
                    className="px-2 py-1 bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 rounded text-xs flex items-center gap-1"
                  >
                    {tech}
                    <button
                      onClick={() => handleRemoveTech(projIndex, techIndex)}
                      className="text-purple-600 dark:text-purple-300"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      ))}

      <button
        onClick={handleAddProject}
        className="w-full px-4 py-2 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-gray-600 dark:text-gray-400 hover:border-blue-500 hover:text-blue-500 transition-colors"
      >
        + Add Project
      </button>
    </div>
  );
}

