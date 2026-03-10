/**
 * Single source of truth for known client slugs and display names.
 * Import this instead of defining KNOWN_CLIENTS locally.
 */
const KNOWN_CLIENTS = {
  syska_hennessy: 'Syska Hennessy',
  gpd_group:      'GPD Group',
  auld_white:     'Auld & White',
  '4creeks':      '4Creeks',
  sjb:            'SJB',
  general:        'General',
};

/** Array of valid client slugs (excludes 'general') */
const clientSlugs = Object.keys(KNOWN_CLIENTS).filter(s => s !== 'general');

/** All valid slugs including 'general' */
const validSlugs = Object.keys(KNOWN_CLIENTS);

module.exports = { KNOWN_CLIENTS, clientSlugs, validSlugs };
