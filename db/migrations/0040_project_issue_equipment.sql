-- #921: preserve selection rules, never materialize dynamic type/all membership.
ALTER TABLE project_issues ADD COLUMN equipment_scope TEXT NOT NULL DEFAULT 'none'
  CHECK (equipment_scope IN ('none', 'selected', 'all'));
CREATE UNIQUE INDEX project_issues_project_public_idx ON project_issues(project_id, public_id);
CREATE UNIQUE INDEX project_equipment_project_public_idx ON project_equipment(project_id, public_id);
CREATE TABLE project_issue_equipment (
  project_id INTEGER NOT NULL,
  issue_public_id TEXT NOT NULL,
  equipment_public_id TEXT NOT NULL,
  PRIMARY KEY (project_id, issue_public_id, equipment_public_id),
  FOREIGN KEY (project_id, issue_public_id) REFERENCES project_issues(project_id, public_id) ON DELETE CASCADE,
  FOREIGN KEY (project_id, equipment_public_id) REFERENCES project_equipment(project_id, public_id)
    ON UPDATE RESTRICT ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED
) STRICT;
CREATE INDEX project_issue_equipment_reference_idx ON project_issue_equipment(project_id, equipment_public_id);
CREATE TABLE project_issue_equipment_types (
  project_id INTEGER NOT NULL,
  issue_public_id TEXT NOT NULL,
  equipment_type_code TEXT NOT NULL REFERENCES logistics_equipment_types(code) ON UPDATE RESTRICT ON DELETE RESTRICT,
  PRIMARY KEY (project_id, issue_public_id, equipment_type_code),
  FOREIGN KEY (project_id, issue_public_id) REFERENCES project_issues(project_id, public_id) ON DELETE CASCADE
) STRICT;
CREATE INDEX project_issue_equipment_types_reference_idx ON project_issue_equipment_types(equipment_type_code);
CREATE TRIGGER project_issue_equipment_scope_insert BEFORE INSERT ON project_issue_equipment
WHEN (SELECT equipment_scope FROM project_issues WHERE project_id=NEW.project_id AND public_id=NEW.issue_public_id) <> 'selected'
BEGIN SELECT RAISE(ABORT,'ISSUE_EQUIPMENT_SCOPE'); END;
CREATE TRIGGER project_issue_equipment_type_scope_insert BEFORE INSERT ON project_issue_equipment_types
WHEN (SELECT equipment_scope FROM project_issues WHERE project_id=NEW.project_id AND public_id=NEW.issue_public_id) <> 'selected'
BEGIN SELECT RAISE(ABORT,'ISSUE_EQUIPMENT_SCOPE'); END;
CREATE TRIGGER project_issue_equipment_scope_update BEFORE UPDATE OF equipment_scope ON project_issues
WHEN NEW.equipment_scope <> 'selected' AND (
 EXISTS(SELECT 1 FROM project_issue_equipment WHERE project_id=OLD.project_id AND issue_public_id=OLD.public_id) OR
 EXISTS(SELECT 1 FROM project_issue_equipment_types WHERE project_id=OLD.project_id AND issue_public_id=OLD.public_id))
BEGIN SELECT RAISE(ABORT,'ISSUE_EQUIPMENT_SCOPE'); END;
CREATE TRIGGER project_issue_equipment_scope_relation_update BEFORE UPDATE ON project_issue_equipment
WHEN (SELECT equipment_scope FROM project_issues WHERE project_id=NEW.project_id AND public_id=NEW.issue_public_id) <> 'selected'
BEGIN SELECT RAISE(ABORT,'ISSUE_EQUIPMENT_SCOPE'); END;
CREATE TRIGGER project_issue_equipment_type_scope_relation_update BEFORE UPDATE ON project_issue_equipment_types
WHEN (SELECT equipment_scope FROM project_issues WHERE project_id=NEW.project_id AND public_id=NEW.issue_public_id) <> 'selected'
BEGIN SELECT RAISE(ABORT,'ISSUE_EQUIPMENT_SCOPE'); END;
