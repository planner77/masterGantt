-- Issue #925: retire relationship-only storage. No FK toggle or parent-table rebuild is requested.
-- The 0041→0042 upgrade retains FK ON. Older pending rebuilds use the existing runner.
-- DROP COLUMN preserves the parent table and all surviving child IDs/references.
DROP TABLE project_equipment_systems;
DROP TABLE project_system_links;
ALTER TABLE project_logistics_systems DROP COLUMN layer;
