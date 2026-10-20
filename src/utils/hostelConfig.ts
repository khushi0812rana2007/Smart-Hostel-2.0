/**
 * Smart Hostel Management System - Hostel Configuration Entry
 * 
 * Configures the data-driven architecture for the university hostel complexes.
 * Exposes the Girls Hostel complex configuration (Blocks A-E, 4 floors, 20 rooms/floor = 400 rooms).
 * Re-exports the hierarchy generator, provisional test numbering config, and room ID builders.
 */

export * from './hostelHierarchyConfig';
export {
  GIRLS_HOSTEL_CONFIG,
  PROVISIONAL_NUMBERING_CONFIG,
  DEFAULT_NUMBERING_CONFIG,
  generateHostelDataFromConfig,
  buildHostelHierarchyTree,
  buildRoomId,
  getFloorName,
} from './hostelHierarchyConfig';
