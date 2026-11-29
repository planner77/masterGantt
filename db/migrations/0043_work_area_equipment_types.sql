-- Issue #931. Preserve type placement after the last equipment link is removed.
CREATE TABLE work_area_equipment_types (
  project_id INTEGER NOT NULL,
  process_id INTEGER NOT NULL,
  work_area_id INTEGER NOT NULL,
  equipment_type TEXT NOT NULL REFERENCES logistics_equipment_types(code) ON DELETE RESTRICT,
  PRIMARY KEY (project_id, work_area_id, equipment_type),
  FOREIGN KEY (project_id, process_id, work_area_id)
    REFERENCES project_work_areas(project_id, process_id, id) ON DELETE CASCADE
) STRICT;

CREATE INDEX work_area_equipment_types_catalog_idx ON work_area_equipment_types(equipment_type);

INSERT INTO work_area_equipment_types(project_id, process_id, work_area_id, equipment_type)
SELECT DISTINCT l.project_id, l.process_id, l.work_area_id, e.equipment_type
FROM equipment_project_work_areas l
JOIN project_equipment e ON e.project_id = l.project_id AND e.id = l.equipment_id;

CREATE TRIGGER work_area_equipment_types_link_insert
AFTER INSERT ON equipment_project_work_areas
BEGIN
  INSERT INTO work_area_equipment_types(project_id, process_id, work_area_id, equipment_type)
  SELECT NEW.project_id, NEW.process_id, NEW.work_area_id, equipment_type
  FROM project_equipment WHERE project_id = NEW.project_id AND id = NEW.equipment_id
  ON CONFLICT(project_id, work_area_id, equipment_type) DO NOTHING;
END;

CREATE TRIGGER work_area_equipment_types_type_update
AFTER UPDATE OF equipment_type ON project_equipment
WHEN NEW.equipment_type <> OLD.equipment_type
BEGIN
  INSERT INTO work_area_equipment_types(project_id, process_id, work_area_id, equipment_type)
  SELECT project_id, process_id, work_area_id, NEW.equipment_type
  FROM equipment_project_work_areas WHERE project_id = NEW.project_id AND equipment_id = NEW.id
  ON CONFLICT(project_id, work_area_id, equipment_type) DO NOTHING;
END;

CREATE TRIGGER work_area_equipment_types_remove_guard
BEFORE DELETE ON work_area_equipment_types
WHEN EXISTS (
  SELECT 1 FROM equipment_project_work_areas l
  JOIN project_equipment e ON e.project_id = l.project_id AND e.id = l.equipment_id
  WHERE l.project_id = OLD.project_id AND l.work_area_id = OLD.work_area_id
    AND e.equipment_type = OLD.equipment_type
)
BEGIN
  SELECT RAISE(ABORT, 'WORK_AREA_EQUIPMENT_TYPE_IN_USE');
END;
