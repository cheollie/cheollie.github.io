// Public API address only. Passwords are stored in Cloudflare secrets.
window.PORTFOLIO_API_URL = ['localhost','127.0.0.1'].includes(location.hostname)
  ? 'http://127.0.0.1:8787'
  : 'https://cheollie-portfolio-api.cheollie-portfolio-api.workers.dev';
