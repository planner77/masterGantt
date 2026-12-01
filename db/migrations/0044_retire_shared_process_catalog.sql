-- Issue #933: remove shared process data only under the approved zero-reference gate.
-- requires-foreign-keys-off: referenced-table-rebuild

CREATE TEMP TABLE process_catalog_retirement_guard (
  blocked INTEGER NOT NULL CONSTRAINT legacy_process_references_present CHECK(blocked = 0)
);
INSERT INTO process_catalog_retirement_guard
SELECT 1
WHERE EXISTS (SELECT 1 FROM process_types)
   OR EXISTS (SELECT 1 FROM product_standard_processes)
   OR EXISTS (SELECT 1 FROM site_product_processes)
   OR EXISTS (SELECT 1 FROM work_areas)
   OR EXISTS (SELECT 1 FROM project_process_occurrence_mappings)
   OR EXISTS (SELECT 1 FROM equipment_work_areas)
   OR EXISTS (SELECT 1 FROM task_work_area_links)
   OR EXISTS (SELECT 1 FROM process_types_translations)
   OR EXISTS (SELECT 1 FROM product_standard_processes_translations)
   OR EXISTS (SELECT 1 FROM site_product_processes_translations)
   OR EXISTS (SELECT 1 FROM work_areas_translations)
   OR EXISTS (SELECT 1 FROM logistics_targets WHERE occurrence_id IS NOT NULL OR work_area_id IS NOT NULL)
   OR EXISTS (SELECT 1 FROM project_templates WHERE NOT json_valid(content_json));

-- Check legacy identifiers and unknown WorkArea references in persisted transfers.
INSERT INTO process_catalog_retirement_guard
SELECT 1 FROM project_templates template
WHERE EXISTS (
  SELECT 1 FROM json_tree(template.content_json) item
  WHERE (item.key IN ('occurrenceId','occurrence_id') AND item.type <> 'null')
     OR (item.key IN ('processMappings','process_mappings') AND item.type <> 'null'
         AND (item.type <> 'array' OR json_array_length(item.value) > 0))
     OR (item.key = 'workAreaId' AND item.type <> 'null' AND NOT EXISTS (
       SELECT 1 FROM json_each(template.content_json, '$.logistics.projectWorkAreas') area
       WHERE json_extract(area.value, '$.workAreaId') = item.atom
         AND json_extract(area.value, '$.processCode') IS
             json_extract(template.content_json, item.path || '.processCode')
     ))
);
DROP TABLE process_catalog_retirement_guard;

-- Keep the public Target IDs, member anchors, binding references and scope guards.
CREATE TEMP TABLE retained_logistics_targets AS
SELECT id, public_id, project_id, anchor_member_id, code, name, scope,
       project_process_id, work_area_id, active, description, created_at, updated_at
FROM logistics_targets;
DROP TABLE logistics_targets;
CREATE TABLE logistics_targets (
  id INTEGER PRIMARY KEY,
  public_id TEXT NOT NULL UNIQUE,
  project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  -- Deferred composite FK makes an empty persisted Target impossible, while
  -- permitting an atomic reparent + replacement within a single transaction.
  anchor_member_id INTEGER NOT NULL DEFAULT -1,
  code TEXT NOT NULL CHECK(length(trim(code)) BETWEEN 1 AND 64),
  name TEXT NOT NULL CHECK(length(trim(name)) BETWEEN 1 AND 200),
  scope TEXT NOT NULL CHECK(scope IN ('process','project_common')),
  project_process_id INTEGER,
  work_area_id INTEGER,
  active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)),
  description TEXT NOT NULL DEFAULT '' CHECK(length(description) <= 4000),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(project_id,id),
  UNIQUE(project_id,code),
  FOREIGN KEY(project_id,id,anchor_member_id)
    REFERENCES logistics_target_members(project_id,target_id,id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(project_id,project_process_id) REFERENCES project_processes(project_id,id) ON DELETE RESTRICT,
  FOREIGN KEY(project_id,project_process_id,work_area_id)
    REFERENCES project_work_areas(project_id,process_id,id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  CHECK(
    (scope='process' AND project_process_id IS NOT NULL)
    OR (scope='project_common' AND project_process_id IS NULL AND work_area_id IS NULL)
  )
) STRICT;
CREATE INDEX logistics_targets_project_scope_idx ON logistics_targets(project_id,scope,active,code);
CREATE INDEX logistics_targets_process_idx ON logistics_targets(project_id,project_process_id);
CREATE INDEX logistics_targets_work_area_idx ON logistics_targets(work_area_id);

INSERT INTO logistics_targets (
  id, public_id, project_id, anchor_member_id, code, name, scope,
  project_process_id, work_area_id, active, description, created_at, updated_at
)
SELECT * FROM retained_logistics_targets;
DROP TABLE retained_logistics_targets;
CREATE TRIGGER target_process_guard BEFORE UPDATE OF scope,project_process_id ON logistics_targets
WHEN EXISTS(SELECT 1 FROM logistics_target_members m JOIN project_equipment e
  ON e.project_id=m.project_id AND e.id=m.equipment_id
  WHERE m.project_id=OLD.project_id AND m.target_id=OLD.id
  AND (NEW.scope<>'process' OR NEW.project_process_id<>e.process_id))
BEGIN SELECT RAISE(ABORT,'TARGET_EQUIPMENT_PROCESS_MISMATCH'); END;

DROP TRIGGER projects_process_mapping_triple_guard;
DROP TRIGGER projects_process_context_delete;
DROP TRIGGER task_process_links_work_area_scope_guard;
DROP TRIGGER tasks_process_context_type_guard;
DROP TRIGGER projects_project_work_area_delete;

CREATE TRIGGER tasks_process_context_type_guard BEFORE UPDATE OF type ON tasks
WHEN NEW.type <> 'summary' AND EXISTS (
  SELECT 1 FROM task_process_links WHERE project_id=OLD.project_id AND task_id=OLD.id AND scope='subtree'
)
BEGIN SELECT RAISE(ABORT, 'PROCESS_CONTEXT_SUBTREE_REQUIRES_SUMMARY'); END;

CREATE TRIGGER projects_project_work_area_delete BEFORE DELETE ON projects
BEGIN
  DELETE FROM task_target_bindings WHERE project_id=OLD.id;
  DELETE FROM logistics_targets WHERE project_id=OLD.id;
  DELETE FROM equipment_project_work_areas WHERE project_id=OLD.id;
  DELETE FROM task_project_work_area_links WHERE project_id=OLD.id;
  DELETE FROM task_process_contexts WHERE project_id=OLD.id;
  DELETE FROM project_work_areas WHERE project_id=OLD.id;
END;

DROP TABLE work_areas_translations;
DROP TABLE site_product_processes_translations;
DROP TABLE product_standard_processes_translations;
DROP TABLE process_types_translations;
DROP TABLE task_work_area_links;
DROP TABLE equipment_work_areas;
DROP TABLE project_process_occurrence_mappings;
DROP TABLE work_areas;
DROP TABLE site_product_processes;
DROP TABLE product_standard_processes;
DROP TABLE process_types;

-- Retain the revision value for compatible direct-context clients.
ALTER TABLE process_catalog_state RENAME TO project_work_area_context_state;
