/**
 * Role configuration for DS-OS API.
 * Maps the 5 roles to endpoint access and field visibility.
 *
 * Roles:
 *   ds            — Deployment Strategist (full access)
 *   fde           — Forward Deployed Engineer (technical scope)
 *   ae            — Account Executive (commercial scope)
 *   leadership    — Leadership (overview + playbook)
 *   view_only     — View Only (dashboard only)
 */

// --- Endpoint access by role ---
// Each role lists the endpoint keys it can reach.
const endpointAccess = {
  ds: [
    'health', 'overview', 'clients', 'client_detail',
    'playbook', 'methods', 'system_log', 'audit',
    'assets', 'asset_detail', 'asset_generate', 'asset_regenerate',
    'asset_approve', 'asset_delete', 'asset_generate_brief',
    'asset_html', 'asset_pdf', 'asset_outputs', 'asset_preview_token',
    'knowledge', 'knowledge_section',
    'ingest_interaction', 'ingest_issue', 'ingest_issue_update',
    'intake', 'intake_patterns',
    'inputs_upload', 'inputs_capture', 'inputs_list', 'inputs_summary',
    'inputs_translations_all', 'inputs_coverage',
    'inputs_brief_list', 'inputs_brief_detail', 'inputs_brief_update',
    'inputs_brief_create', 'inputs_brief_push',
    'inputs_analyse_all', 'inputs_analyse_coverage',
    'inputs_client_analyse', 'inputs_client_analyse_list', 'inputs_client_analyse_detail',
    'inputs_client_file', 'inputs_client',
    'inputs_client_translate', 'inputs_client_translations',
    'inputs_client_translation_detail', 'inputs_client_translation_update',
    'inputs_client_translation_polish',
    'deployments', 'deployments_reprioritize', 'deployments_flag_risk',
    'deployments_action_status', 'deployments_advance',
    'deployments_assign', 'deployments_mark_ready',
    'feedback',
  ],
  fde: [
    'health', 'overview', 'clients', 'client_detail',
    'methods', 'system_log',
    'assets', 'asset_detail', 'asset_generate', 'asset_regenerate',
    'asset_html', 'asset_pdf', 'asset_outputs', 'asset_preview_token',
    'knowledge', 'knowledge_section',
    'ingest_interaction', 'ingest_issue', 'ingest_issue_update',
    'intake', 'intake_patterns',
    'inputs_list', 'inputs_summary', 'inputs_translations_all', 'inputs_coverage',
    'inputs_client_file', 'inputs_client',
    'inputs_client_translate', 'inputs_client_translations',
    'inputs_client_translation_detail',
    'inputs_client_analyse', 'inputs_client_analyse_list', 'inputs_client_analyse_detail',
    'inputs_analyse_all', 'inputs_analyse_coverage',
    'deployments',
  ],
  ae: [
    'health', 'overview', 'clients', 'client_detail',
    'assets', 'asset_detail', 'asset_html', 'asset_pdf', 'asset_preview_token',
    'knowledge', 'knowledge_section',
    'deployments',
    'inputs_list', 'inputs_summary', 'inputs_client', 'inputs_client_file',
  ],
  leadership: [
    'health', 'overview', 'clients', 'playbook',
    'assets', 'asset_detail', 'asset_html', 'asset_pdf', 'asset_preview_token',
    'knowledge', 'knowledge_section',
    'deployments',
    'inputs_brief_list', 'inputs_brief_detail',
  ],
  view_only: [
    'health', 'overview',
    'knowledge', 'knowledge_section',
  ],
};

// --- Route-to-endpoint key mapping ---
// Maps Express route paths to the endpoint keys used in endpointAccess.
// RBAC is deny-by-default: any route NOT in this map returns 403.
const routeMap = {
  // Core
  'GET /api/health':                          'health',
  'GET /api/overview':                        'overview',
  'GET /api/clients':                         'clients',
  'GET /api/clients/:slug':                   'client_detail',
  'GET /api/playbook':                        'playbook',
  'GET /api/methods':                         'methods',
  'GET /api/system/log':                      'system_log',
  'GET /api/audit':                           'audit',
  'GET /api/knowledge':                       'knowledge',
  'GET /api/knowledge/:section':              'knowledge_section',

  // Assets
  'GET /api/assets':                          'assets',
  'GET /api/assets/:id':                      'asset_detail',
  'GET /api/assets/:id/html':                 'asset_html',
  'GET /api/assets/:id/pdf':                  'asset_pdf',
  'GET /api/assets/:id/preview-token':        'asset_preview_token',
  'POST /api/assets/generate':                'asset_generate',
  'POST /api/assets/:id/regenerate':          'asset_regenerate',
  'POST /api/assets/:id/approve':             'asset_approve',
  'DELETE /api/assets/:id':                   'asset_delete',
  'POST /api/assets/generate-brief':          'asset_generate_brief',

  // Ingest
  'POST /api/ingest/interaction':             'ingest_interaction',
  'POST /api/ingest/issue':                   'ingest_issue',
  'PATCH /api/ingest/issue':                  'ingest_issue_update',

  // Intake
  'GET /api/intake':                          'intake',
  'GET /api/intake/patterns':                 'intake_patterns',

  // Inputs
  'POST /api/inputs/upload':                  'inputs_upload',
  'POST /api/inputs/capture':                 'inputs_capture',
  'GET /api/inputs':                          'inputs_list',
  'GET /api/inputs/_summary':                 'inputs_summary',
  'GET /api/inputs/translations':             'inputs_translations_all',
  'GET /api/inputs/coverage':                 'inputs_coverage',
  'GET /api/inputs/brief':                    'inputs_brief_list',
  'GET /api/inputs/brief/:id':                'inputs_brief_detail',
  'PUT /api/inputs/brief/:id':                'inputs_brief_update',
  'POST /api/inputs/brief':                   'inputs_brief_create',
  'POST /api/inputs/brief/:id/push':          'inputs_brief_push',
  'GET /api/inputs/analyse':                  'inputs_analyse_all',
  'GET /api/inputs/analyse/coverage':         'inputs_analyse_coverage',
  'POST /api/inputs/:client/analyse':         'inputs_client_analyse',
  'GET /api/inputs/:client/analyse':          'inputs_client_analyse_list',
  'GET /api/inputs/:client/analyse/:filename': 'inputs_client_analyse_detail',
  'GET /api/inputs/:client/:filename':        'inputs_client_file',
  'GET /api/inputs/:client':                  'inputs_client',
  'POST /api/inputs/:client/translations':    'inputs_client_translate',
  'GET /api/inputs/:client/translations':     'inputs_client_translations',
  'GET /api/inputs/:client/translations/:filename': 'inputs_client_translation_detail',
  'PUT /api/inputs/:client/translations/:filename': 'inputs_client_translation_update',
  'POST /api/inputs/:client/translations/:filename/polish': 'inputs_client_translation_polish',

  // Deployments
  'GET /api/deployments':                     'deployments',
  'POST /api/deployments/reprioritize':       'deployments_reprioritize',
  'POST /api/deployments/flag-risk':          'deployments_flag_risk',
  'POST /api/deployments/action-plans/status': 'deployments_action_status',
  'POST /api/deployments/advance-phase':      'deployments_advance',
  'POST /api/deployments/assign-feature':     'deployments_assign',
  'POST /api/deployments/mark-ready':         'deployments_mark_ready',

  // Other
  'POST /api/feedback':                       'feedback',
};

// --- Per-role field visibility for client detail ---
// DS sees everything. Other roles get a filtered view.
const clientFieldVisibility = {
  ds: '*',  // all fields
  fde: [
    'name', 'slug', 'profile', 'deploymentState',
    'constraintMap', 'issueLog', 'interactionHistory', 'champions',
  ],
  ae: [
    'name', 'slug', 'profile', 'commercial',
    'deploymentState', 'interactionHistory', 'stakeholderMap',
  ],
  leadership: [
    'name', 'slug', 'profile', 'commercial',
    'deploymentState', 'playbookContributions',
  ],
  view_only: [],  // no client detail access (blocked at endpoint level)
};

// --- Valid role names ---
const validRoles = Object.keys(endpointAccess);

module.exports = {
  endpointAccess,
  routeMap,
  clientFieldVisibility,
  validRoles,
};
