const BLOCKED_EXTENSIONS = /\.(env|log|yml|yaml|toml|ini|cfg|conf|bak|old|orig|save|swp|dist|map|sql|sqlite|db|php|asp|aspx|jsp|cgi)$/i;

const BLOCKED_PREFIXES = [
  "/wp-",
  "/wordpress",
  "/admin",
  "/config",
  "/secrets",
  "/storage",
  "/laravel",
  "/vendor",
  "/node_modules",
  "/.git",
  "/.svn",
  "/.hg",
  "/.vscode",
  "/.idea",
  "/.docker",
  "/api/",
  "/rest/",
  "/graphql",
  "/debug",
  "/server",
  "/backup",
  "/dump",
  "/cgi-bin",
  "/phpmyadmin",
  "/phpinfo",
  "/xmlrpc",
];

const BLOCKED_FILENAMES = [
  "/asset-manifest.json",
  "/composer.json",
  "/composer.lock",
  "/package.json",
  "/package-lock.json",
  "/yarn.lock",
  "/Gemfile",
  "/Gemfile.lock",
  "/Makefile",
  "/Dockerfile",
  "/docker-compose.yml",
  "/app.js",
  "/server.js",
  "/credentials.json",
  "/tsconfig.json",
  "/webpack.config.js",
  "/.htaccess",
  "/.htpasswd",
  "/.DS_Store",
  "/Thumbs.db",
  "/web.config",
];

// Valid SPA routes that should pass through to index.html
const VALID_SPA_ROUTES = /^\/($|topic\/[\w-]+\/?$|terminology\/?$|quiz\/?$|coding-humor\/?$)/;

// Known static asset paths served from the build output
const STATIC_ASSET = /^\/(assets\/|favicon\.svg$|robots\.txt$|sitemap\.xml$|_redirects$)/;

function isBlocked(pathname: string): boolean {
  const lower = pathname.toLowerCase();

  if (BLOCKED_EXTENSIONS.test(lower)) return true;
  if (BLOCKED_PREFIXES.some((p) => lower.startsWith(p))) return true;
  if (BLOCKED_FILENAMES.includes(lower)) return true;

  // Block any dotfile path segment (e.g. /.env, /foo/.env)
  if (/\/\./.test(pathname)) return true;

  return false;
}

export const onRequest: PagesFunction = async (context) => {
  const url = new URL(context.request.url);
  const pathname = url.pathname;

  if (isBlocked(pathname)) {
    return new Response("Not Found", { status: 404 });
  }

  // Let valid SPA routes and static assets through
  if (VALID_SPA_ROUTES.test(pathname) || STATIC_ASSET.test(pathname)) {
    return context.next();
  }

  // Anything else that isn't a known route gets a 404
  return new Response("Not Found", { status: 404 });
};
