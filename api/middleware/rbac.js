/**
 * Role-Based Access Control middleware for DS-OS API.
 *
 * - Checks req.user.role against endpointAccess from role config.
 * - Returns 403 with a clear message on access denied.
 * - Exports filterClientFields() for stripping fields the role shouldn't see.
 */

const { endpointAccess, routeMap, clientFieldVisibility } = require('../config/roles');

/**
 * Pre-compile routeMap entries into regex matchers.
 * Express-style :param segments become [^/]+ capture groups.
 * This lets RBAC resolve parameterised routes (e.g. /api/assets/:id/html)
 * at app-level middleware where req.route is not yet available.
 */
const compiledRoutes = Object.entries(routeMap).map(([pattern, key]) => {
  const [method, routePath] = pattern.split(' ', 2);
  // Convert :param segments to regex, anchor start and end
  const regexStr = '^' + routePath.replace(/:[^/]+/g, '[^/]+') + '$';
  return { method, regex: new RegExp(regexStr), key };
});

/**
 * Build the endpoint key for a given request.
 * Tries exact match first, then falls back to compiled regex patterns.
 */
function resolveEndpointKey(req) {
  // Try exact match first (e.g. "GET /api/overview")
  const exact = `${req.method} ${req.path}`;
  if (routeMap[exact]) return routeMap[exact];

  // Match against compiled route patterns (handles :param segments)
  for (const { method, regex, key } of compiledRoutes) {
    if (req.method === method && regex.test(req.path)) return key;
  }

  return null;
}

/**
 * Express middleware — enforces role-based endpoint access.
 * Must run AFTER authMiddleware (requires req.user).
 */
function rbacMiddleware(req, res, next) {
  // Unauthenticated requests (public routes) pass through — auth.js handles gating.
  if (!req.user) return next();

  // Preview-scoped tokens can only access asset_html and asset_pdf endpoints.
  // The route handler itself verifies the assetId matches.
  if (req.user.scope === 'preview') {
    const endpointKey = resolveEndpointKey(req);
    if (endpointKey === 'asset_html' || endpointKey === 'asset_pdf') return next();
    return res.status(403).json({ error: 'Preview tokens can only access asset preview endpoints.' });
  }

  const role = req.user.role;
  const endpointKey = resolveEndpointKey(req);

  // Deny-by-default: unmapped routes are blocked, not passed through
  if (!endpointKey) {
    return res.status(403).json({ error: 'Access denied.' });
  }

  const allowed = endpointAccess[role] || [];
  if (!allowed.includes(endpointKey)) {
    return res.status(403).json({
      error: `Access denied. The '${role}' role does not have permission for this endpoint.`,
    });
  }

  next();
}

/**
 * Filter a client detail object to only include fields visible to the given role.
 * DS sees everything. Other roles get a subset defined in clientFieldVisibility.
 *
 * @param {Object} client - Full parsed client object
 * @param {string} role - User's role
 * @returns {Object} Filtered client object
 */
function filterClientFields(client, role) {
  const visibility = clientFieldVisibility[role];

  // DS gets everything
  if (visibility === '*') return client;

  // No visibility defined — return only name and slug
  if (!visibility || visibility.length === 0) {
    return { name: client.name, slug: client.slug };
  }

  const filtered = {};
  for (const field of visibility) {
    if (client[field] !== undefined) {
      filtered[field] = client[field];
    }
  }
  return filtered;
}

module.exports = { rbacMiddleware, filterClientFields };
