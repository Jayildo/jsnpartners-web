-- Expose the jsn schema through the Data API (same setting as Dashboard → API → Exposed schemas).
-- Keep every schema that was already exposed in this shared project.
alter role authenticator set pgrst.db_schemas = 'public, graphql_public, church_erp, bid, jwls, jsn';
notify pgrst, 'reload config';
notify pgrst, 'reload schema';
