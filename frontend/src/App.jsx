// App.js
import React, { useState, useEffect } from 'react';
import { Link2, Copy, ExternalLink, BarChart3, Eye, Calendar, Trash2 } from 'lucide-react';
import { apiService } from './services/api';
import './App.css';

function App() {
  const [longUrl, setLongUrl] = useState('');
  const [shortUrl, setShortUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [currentView, setCurrentView] = useState('shortener');
  const [urls, setUrls] = useState([]);
  const [loadingUrls, setLoadingUrls] = useState(false);
  const [stats, setStats] = useState({
    totalUrls: 0,
    totalClicks: 0,
    avgClicks: 0
  });

  // Load URLs for admin dashboard
  useEffect(() => {
    if (currentView === 'admin') {
      loadUrls();
    }
  }, [currentView]);

  const loadUrls = async () => {
    setLoadingUrls(true);
    try {
      const response = await apiService.getAllUrls();
      setUrls(response.data);
      
      // Calculate stats
      const totalUrls = response.data.length;
      const totalClicks = response.data.reduce((sum, url) => sum + url.clicks, 0);
      const avgClicks = totalUrls > 0 ? Math.round(totalClicks / totalUrls) : 0;
      
      setStats({ totalUrls, totalClicks, avgClicks });
    } catch (err) {
      setError('Failed to load URLs');
    } finally {
      setLoadingUrls(false);
    }
  };

  const isValidUrl = (string) => {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setShortUrl('');
    
    if (!longUrl.trim()) {
      setError('Please enter a URL');
      return;
    }

    if (!isValidUrl(longUrl)) {
      setError('Please enter a valid URL');
      return;
    }

    setLoading(true);

    try {
      const response = await apiService.shortenUrl(longUrl);
      setShortUrl(response.data.shortUrl);
      setLongUrl(''); // Clear the input
    } catch (err) {
      setError(err.message || 'Failed to shorten URL. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const deleteUrl = async (urlId) => {
    if (!window.confirm('Are you sure you want to delete this URL?')) {
      return;
    }

    try {
      await apiService.deleteUrl(urlId);
      await loadUrls(); // Reload the list
    } catch (err) {
      alert('Failed to delete URL: ' + err.message);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const truncateUrl = (url, maxLength = 50) => {
    return url.length > maxLength ? url.substring(0, maxLength) + '...' : url;
  };

  return (
    <div className="app">
      <div className="container">
        {/* Header */}
        <div className="header">
          <div className="header-content">
            <Link2 className="header-icon" />
            <h1>URL Shortener</h1>
          </div>
          <p className="header-subtitle">Transform long URLs into short, shareable links</p>
        </div>

        {/* Navigation */}
        <div className="navigation">
          <div className="nav-buttons">
            <button
              onClick={() => setCurrentView('shortener')}
              className={`nav-button ${currentView === 'shortener' ? 'nav-button-active' : ''}`}
            >
              URL Shortener
            </button>
            <button
              onClick={() => setCurrentView('admin')}
              className={`nav-button ${currentView === 'admin' ? 'nav-button-active' : ''}`}
            >
              Admin Dashboard
            </button>
          </div>
        </div>

        {currentView === 'shortener' ? (
          /* URL Shortener View */
          <div className="shortener-container">
            <div className="shortener-card">
              <div className="form-container">
                <div className="input-group">
                  <label htmlFor="longUrl" className="input-label">
                    Enter your long URL
                  </label>
                  <input
                    type="url"
                    id="longUrl"
                    value={longUrl}
                    onChange={(e) => setLongUrl(e.target.value)}
                    placeholder="https://www.example.com/some/very/long/path"
                    className="url-input"
                    onKeyPress={(e) => e.key === 'Enter' && handleSubmit(e)}
                  />
                </div>

                {error && (
                  <div className="error-message">
                    {error}
                  </div>
                )}

                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="submit-button"
                >
                  {loading ? (
                    <>
                      <div className="spinner"></div>
                      <span>Shortening...</span>
                    </>
                  ) : (
                    <>
                      <Link2 className="button-icon" />
                      <span>Shorten URL</span>
                    </>
                  )}
                </button>
              </div>

              {shortUrl && (
                <div className="success-card">
                  <h3 className="success-title">
                    Your shortened URL is ready! 🎉
                  </h3>
                  <div className="url-display">
                    <div className="url-box" >
                      <code className="short-url" onClick={()=>{window.open(`${shortUrl}`)}}>{shortUrl}</code>
                    </div>
                    <button
                      onClick={copyToClipboard}
                      className="copy-button"
                      title="Copy to clipboard"
                    >
                      <Copy className="button-icon" />
                    </button>
                  </div>
                  {copied && (
                    <p className="copied-message">✅ Copied to clipboard!</p>
                  )}
                  <p className="success-info">
                    Click the short URL to be redirected to your original link
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Admin Dashboard View */
          <div className="dashboard-container">
            <div className="dashboard-card">
              <div className="dashboard-header">
                <div className="dashboard-title">
                  <BarChart3 className="dashboard-icon" />
                  <h2>Admin Dashboard</h2>
                </div>
                <button
                  onClick={loadUrls}
                  disabled={loadingUrls}
                  className="refresh-button"
                >
                  {loadingUrls ? 'Refreshing...' : 'Refresh'}
                </button>
              </div>

              {/* Stats Cards */}
              <div className="stats-grid">
                <div className="stat-card stat-card-blue">
                  <div className="stat-content">
                    <div className="stat-info">
                      <p className="stat-label">Total URLs</p>
                      <p className="stat-value">{stats.totalUrls}</p>
                    </div>
                    <Link2 className="stat-icon" />
                  </div>
                </div>
                <div className="stat-card stat-card-green">
                  <div className="stat-content">
                    <div className="stat-info">
                      <p className="stat-label">Total Clicks</p>
                      <p className="stat-value">{stats.totalClicks}</p>
                    </div>
                    <Eye className="stat-icon" />
                  </div>
                </div>
                <div className="stat-card stat-card-purple">
                  <div className="stat-content">
                    <div className="stat-info">
                      <p className="stat-label">Avg. Clicks</p>
                      <p className="stat-value">{stats.avgClicks}</p>
                    </div>
                    <BarChart3 className="stat-icon" />
                  </div>
                </div>
              </div>

              {loadingUrls ? (
                <div className="loading-container">
                  <div className="loading-spinner"></div>
                  <p className="loading-text">Loading URLs...</p>
                </div>
              ) : (
                <>
                  {/* URLs Table */}
                  <div className="table-container">
                    <table className="urls-table">
                      <thead>
                        <tr className="table-header">
                          <th>Original URL</th>
                          <th>Short Code</th>
                          <th>Clicks</th>
                          <th>Created</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {urls.map((url) => (
                          <tr key={url._id} className="table-row">
                            <td className="table-cell">
                              <span title={url.originalUrl}>
                                {truncateUrl(url.originalUrl)}
                              </span>
                            </td>
                            <td className="table-cell">
                              <code className="short-code">{url.shortCode}</code>
                            </td>
                            <td className="table-cell">
                              <div className="click-count">
                                <Eye className="small-icon" />
                                <span>{url.clicks}</span>
                              </div>
                            </td>
                            <td className="table-cell">
                              <div className="date-info">
                                <Calendar className="small-icon" />
                                <span className="date-text">{formatDate(url.createdAt)}</span>
                              </div>
                            </td>
                            <td className="table-cell">
                              <div className="action-buttons">
                                <button
                                  onClick={() => window.open(url.originalUrl, '_blank')}
                                  className="action-button action-button-blue"
                                  title="Visit original URL"
                                >
                                  <ExternalLink className="small-icon" />
                                </button>
                                <button
                                  onClick={() => deleteUrl(url._id)}
                                  className="action-button action-button-red"
                                  title="Delete URL"
                                >
                                  <Trash2 className="small-icon" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {urls.length === 0 && (
                    <div className="empty-state">
                      <Link2 className="empty-icon" />
                      <p>No URLs shortened yet. Go to the URL Shortener to create some!</p>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;