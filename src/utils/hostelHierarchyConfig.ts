/**
 * Smart Hostel Management System - Scalable Hostel Hierarchy & Configuration Engine
 * 
 * Provides a scalable, data-driven architecture for university hostels:
 * Hostel -> Block (A, B, C, D, E) -> Floor (Ground, 1st, 2nd, 3rd) -> Room (20/floor) -> Beds -> Students
 * 
 * Numbering convention is fully data/configuration-driven and can be adjusted without
 * hardcoding individual room components.
 */

import {
  Hostel,
  HostelBlock,
  HostelFloor,
  HostelHierarchy,
  HostelNumberingConfig,
  HostelType,
  Room,
  RoomType,
  RoomStatus,
  Bed,
  BedStatus,
} from '../types';

export interface BlockConfig {
  blockId: string;
  name: string;
  code: string;
  totalFloors: number;
  roomsPerFloor: number;
  wardenName?: string;
  wardenPhone?: string;
  caretakerName?: string;
  caretakerPhone?: string;
  numberingConfig?: HostelNumberingConfig;
}

export interface HostelComplexConfig {
  id: string;
  name: string;
  code: string;
  type: HostelType;
  address: string;
  wardenName: string;
  wardenPhone: string;
  caretakerName: string;
  caretakerPhone: string;
  blocks: BlockConfig[];
  defaultNumberingConfig?: HostelNumberingConfig;
}

/**
 * PROVISIONAL TEST NUMBERING CONFIGURATION (Development / Architecture Testing):
 * 
 * IMPORTANT COMPLIANCE NOTICE:
 * The room numbering ranges below:
 *   - Ground Floor (0): Rooms 101 to 120
 *   - First Floor (1):  Rooms 201 to 220
 *   - Second Floor (2): Rooms 301 to 320
 *   - Third Floor (3):  Rooms 401 to 420
 * are PROVISIONAL ASSUMPTIONS configured for application development, layout, and testing.
 * They are NOT confirmed real room numbers for the physical hostel blocks.
 * When verified physical room numbers and floor distribution are supplied by the hostel
 * administration, this configuration must be replaced with the confirmed data.
 */
export const PROVISIONAL_NUMBERING_CONFIG: HostelNumberingConfig = {
  isProvisional: true,
  numberingStatus: 'provisional',
  floorNumberMultiplier: 100,
  floorOffset: 1, // floor 0 -> 100 series (101, 102...)
  prefix: '',
  startRoomIndex: 1,
  roomsPerFloor: 20,
  formatRoomNumber: (_blockId: string, floor: number, roomIndex: number) => {
    // Floor 0 -> 100 + roomIndex (101..120) [PROVISIONAL]
    // Floor 1 -> 200 + roomIndex (201..220) [PROVISIONAL]
    // Floor 2 -> 300 + roomIndex (301..320) [PROVISIONAL]
    // Floor 3 -> 400 + roomIndex (401..420) [PROVISIONAL]
    const base = (floor + 1) * 100;
    const num = base + roomIndex;
    return `${num}`;
  },
};

// Aliased as DEFAULT_NUMBERING_CONFIG for backward compatibility
export const DEFAULT_NUMBERING_CONFIG: HostelNumberingConfig = PROVISIONAL_NUMBERING_CONFIG;

/**
 * Configuration for the Real-Scale Girls Hostel Complex:
 * 5 Residential Blocks: Block A, Block B, Block C, Block D, Block E
 * 4 Floors each: Ground Floor (0), First Floor (1), Second Floor (2), Third Floor (3)
 * 20 Rooms per floor -> 80 rooms per block -> 400 rooms total
 */
export const GIRLS_HOSTEL_CONFIG: HostelComplexConfig = {
  id: 'HOSTEL_GIRLS',
  name: 'Sarojini Naidu Girls Hostel Complex',
  code: 'GIRLS-RES',
  type: 'Girls',
  address: 'South-East Campus, Academic Ring Road, Sector 4',
  wardenName: 'Prof. Sunita Deshmukh',
  wardenPhone: '+91 98765 43220',
  caretakerName: 'Mrs. Anjali Roy',
  caretakerPhone: '+91 98765 43221',
  defaultNumberingConfig: DEFAULT_NUMBERING_CONFIG,
  blocks: [
    {
      blockId: 'A',
      name: 'Block A (Gargi Hall)',
      code: 'GIRLS-A',
      totalFloors: 4,
      roomsPerFloor: 20,
      wardenName: 'Dr. Meenakshi Sundaram',
      wardenPhone: '+91 98765 43222',
      caretakerName: 'Mrs. Sunita Verma',
      caretakerPhone: '+91 98765 43223',
    },
    {
      blockId: 'B',
      name: 'Block B (Kalpana Chawla Hall)',
      code: 'GIRLS-B',
      totalFloors: 4,
      roomsPerFloor: 20,
      wardenName: 'Prof. Sunita Deshmukh',
      wardenPhone: '+91 98765 43220',
      caretakerName: 'Mrs. Anjali Roy',
      caretakerPhone: '+91 98765 43221',
    },
    {
      blockId: 'C',
      name: 'Block C (Maitreyi Hall)',
      code: 'GIRLS-C',
      totalFloors: 4,
      roomsPerFloor: 20,
      wardenName: 'Dr. Rachna Sen',
      wardenPhone: '+91 98765 43224',
      caretakerName: 'Mrs. Kavita Joshi',
      caretakerPhone: '+91 98765 43225',
    },
    {
      blockId: 'D',
      name: 'Block D (Kasturba Hall)',
      code: 'GIRLS-D',
      totalFloors: 4,
      roomsPerFloor: 20,
      wardenName: 'Dr. Pratibha Patil',
      wardenPhone: '+91 98765 43226',
      caretakerName: 'Mrs. Rekha Sharma',
      caretakerPhone: '+91 98765 43227',
    },
    {
      blockId: 'E',
      name: 'Block E (Rani Laxmibai Hall)',
      code: 'GIRLS-E',
      totalFloors: 4,
      roomsPerFloor: 20,
      wardenName: 'Dr. Vandana Shiva',
      wardenPhone: '+91 98765 43228',
      caretakerName: 'Mrs. Shanti Devi',
      caretakerPhone: '+91 98765 43229',
    },
  ],
};

export const BOYS_NUMBERING_CONFIG: HostelNumberingConfig = {
  floorNumberMultiplier: 100,
  floorOffset: 0,
  startRoomIndex: 1,
  roomsPerFloor: 20,
  formatRoomNumber: (_blockId: string, floor: number, roomIndex: number) => {
    if (floor === 0) {
      return `G${roomIndex < 10 ? '0' + roomIndex : roomIndex}`;
    }
    const num = floor * 100 + roomIndex;
    return `${num}`;
  },
};

/**
 * Boys Hostel Configuration (Aryabhata Hall - Block A)
 * Maintained for backward compatibility with Rahul Sharma (STU-1021) demo student.
 */
export const BOYS_HOSTEL_CONFIG: HostelComplexConfig = {
  id: 'HOSTEL_A',
  name: 'Aryabhata Hall of Residence (Block A)',
  code: 'BLK-A',
  type: 'Boys',
  address: 'North Campus, Engineering Enclave, Sector 4',
  wardenName: 'Dr. K. Ramanathan',
  wardenPhone: '+91 98765 43210',
  caretakerName: 'Mr. Ramesh Kumar',
  caretakerPhone: '+91 98765 43211',
  defaultNumberingConfig: BOYS_NUMBERING_CONFIG,
  blocks: [
    {
      blockId: 'A',
      name: 'Block A (Aryabhata)',
      code: 'BLK-A',
      totalFloors: 4,
      roomsPerFloor: 20,
      wardenName: 'Dr. K. Ramanathan',
      wardenPhone: '+91 98765 43210',
      caretakerName: 'Mr. Ramesh Kumar',
      caretakerPhone: '+91 98765 43211',
    },
  ],
};

/**
 * Floor Names generator helper
 */
export const getFloorName = (floorNumber: number): string => {
  switch (floorNumber) {
    case 0:
      return 'Ground Floor';
    case 1:
      return 'First Floor';
    case 2:
      return 'Second Floor';
    case 3:
      return 'Third Floor';
    default:
      return `Floor ${floorNumber}`;
  }
};

/**
 * Generates a stable, unique room identifier combining hostelId, blockId, floor, and roomNumber.
 * Ensures every room receives a unique ID combining hostelId, blockId, floor, and roomNumber to maintain stability.
 * e.g., 'HOSTEL_GIRLS_A_F0_R101'
 */
export function buildRoomId(
  hostelId: string,
  blockId: string,
  floor: number,
  roomNumber: string
): string {
  const baseHostelId = hostelId.endsWith(`_${blockId}`)
    ? hostelId.replace(`_${blockId}`, '')
    : hostelId;
  return `${baseHostelId}_${blockId}_F${floor}_R${roomNumber}`;
}

/**
 * Generates room type, capacity, fee and wing based on room index on a 20-room floor
 */
const getRoomSpecifications = (
  roomIndex: number
): {
  roomType: RoomType;
  capacity: number;
  baseFee: number;
  wing: 'East Wing' | 'West Wing' | 'Central';
  amenities: string[];
} => {
  // Rooms 1-8: Double sharing in East Wing
  if (roomIndex <= 8) {
    return {
      roomType: 'Double',
      capacity: 2,
      baseFee: 22000,
      wing: 'East Wing',
      amenities: ['High-speed Wi-Fi', 'Study Table & Lamp', 'Ceiling Fan', 'Attached Wardrobe', 'Balcony View'],
    };
  }
  // Rooms 9-14: Triple sharing in Central Atrium Wing
  if (roomIndex <= 14) {
    return {
      roomType: 'Triple',
      capacity: 3,
      baseFee: 18000,
      wing: 'Central',
      amenities: ['High-speed Wi-Fi', 'Dual Ceiling Fans', 'Study Tables', 'Attached Wardrobes', 'Atrium View'],
    };
  }
  // Rooms 15-18: Four-Sharing in West Wing
  if (roomIndex <= 18) {
    return {
      roomType: 'Four-Sharing',
      capacity: 4,
      baseFee: 15000,
      wing: 'West Wing',
      amenities: ['High-speed Wi-Fi', 'Dual Ceiling Fans', 'Study Cubicles', 'Spacious Lockers'],
    };
  }
  // Rooms 19-20: Premium Single in West Wing
  return {
    roomType: 'Single',
    capacity: 1,
    baseFee: 28000,
    wing: 'West Wing',
    amenities: ['High-speed Wi-Fi', 'Air Cooler', 'Study Table & Ergonomic Chair', 'Attached Wardrobe', 'Private Balcony'],
  };
};

/**
 * Scalable Generator: Generates all Blocks, Floors, Rooms, and Beds from configuration
 */
export function generateHostelDataFromConfig(config: HostelComplexConfig): {
  hostel: Hostel;
  blocks: HostelBlock[];
  floors: HostelFloor[];
  rooms: Room[];
  beds: Bed[];
} {
  const allBlocks: HostelBlock[] = [];
  const allFloors: HostelFloor[] = [];
  const allRooms: Room[] = [];
  const allBeds: Bed[] = [];

  let totalHostelCapacity = 0;
  let totalHostelRooms = 0;

  const numberingCfg = config.defaultNumberingConfig || DEFAULT_NUMBERING_CONFIG;

  config.blocks.forEach((blockCfg) => {
    let blockCapacity = 0;
    let blockRoomsCount = 0;
    const blockFloors: HostelFloor[] = [];

    // Specific hostel ID for this block (e.g. 'GIRLS_BLOCK_A' or 'HOSTEL_GIRLS_A')
    const blockHostelId = `${config.id}_${blockCfg.blockId}`;

    for (let f = 0; f < blockCfg.totalFloors; f++) {
      const floorName = getFloorName(f);
      let floorCapacity = 0;
      const floorRooms: Room[] = [];

      for (let rIdx = 1; rIdx <= blockCfg.roomsPerFloor; rIdx++) {
        const roomNumber = numberingCfg.formatRoomNumber
          ? numberingCfg.formatRoomNumber(blockCfg.blockId, f, rIdx)
          : `${(f + 1) * 100 + rIdx}`;

        const specs = getRoomSpecifications(rIdx);
        // Unique, stable roomId combining hostelId, blockId, floor, and roomNumber
        const roomId = buildRoomId(config.id, blockCfg.blockId, f, roomNumber);

        // Initial maintenance status (flag a couple of rooms for realism)
        let status: RoomStatus = 'Available';
        let maintenanceStatus: Room['maintenanceStatus'] = 'Good';

        if (rIdx === 6 && f === 0) {
          status = 'Maintenance';
          maintenanceStatus = 'Under Repair';
        } else if (rIdx === 18 && f === 3) {
          maintenanceStatus = 'Routine Inspection';
        }

        const roomBeds: Bed[] = [];
        for (let b = 1; b <= specs.capacity; b++) {
          const bed: Bed = {
            bedId: `${roomId}_B${b}`,
            roomId,
            bedNumber: b,
            isOccupied: false,
            status: status === 'Maintenance' ? 'Maintenance' : 'Available',
          };
          roomBeds.push(bed);
          allBeds.push(bed);
        }

        const room: Room = {
          roomId,
          hostelId: blockHostelId,
          blockId: blockCfg.blockId,
          floor: f,
          roomNumber,
          roomType: specs.roomType,
          capacity: specs.capacity,
          currentOccupancy: 0,
          occupiedBeds: 0,
          availableBeds: specs.capacity,
          status,
          maintenanceStatus,
          baseFee: specs.baseFee,
          amenities: specs.amenities,
          wing: specs.wing,
          hostelType: config.type,
          isProvisional: numberingCfg.isProvisional ?? true,
          numberingStatus: numberingCfg.numberingStatus ?? 'provisional',
          beds: roomBeds,
        };

        floorRooms.push(room);
        allRooms.push(room);
        floorCapacity += specs.capacity;
        blockCapacity += specs.capacity;
        blockRoomsCount += 1;
      }

      const floorObj: HostelFloor = {
        floorNumber: f,
        floorName,
        blockId: blockCfg.blockId,
        hostelId: blockHostelId,
        totalRooms: blockCfg.roomsPerFloor,
        totalCapacity: floorCapacity,
        currentOccupancy: 0,
        rooms: floorRooms,
      };

      blockFloors.push(floorObj);
      allFloors.push(floorObj);
    }

    const blockObj: HostelBlock = {
      blockId: blockCfg.blockId,
      name: blockCfg.name,
      hostelId: blockHostelId,
      totalFloors: blockCfg.totalFloors,
      totalRooms: blockRoomsCount,
      totalCapacity: blockCapacity,
      currentOccupancy: 0,
      wardenName: blockCfg.wardenName,
      caretakerName: blockCfg.caretakerName,
      floors: blockFloors,
    };

    allBlocks.push(blockObj);
    totalHostelCapacity += blockCapacity;
    totalHostelRooms += blockRoomsCount;
  });

  const hostelObj: Hostel = {
    id: config.id,
    code: config.code,
    name: config.name,
    type: config.type,
    totalFloors: 4,
    totalRooms: totalHostelRooms,
    totalCapacity: totalHostelCapacity,
    currentOccupancy: 0,
    wardenName: config.wardenName,
    wardenPhone: config.wardenPhone,
    address: config.address,
    caretakerName: config.caretakerName,
    caretakerPhone: config.caretakerPhone,
    wings: ['East Wing', 'Central', 'West Wing'],
    blocks: allBlocks,
  };

  return {
    hostel: hostelObj,
    blocks: allBlocks,
    floors: allFloors,
    rooms: allRooms,
    beds: allBeds,
  };
}

/**
 * Builds the complete conceptual hierarchy tree:
 * Hostel -> Blocks -> Floors -> Rooms -> Beds -> Resident
 */
export function buildHostelHierarchyTree(
  hostel: Hostel,
  blocks: HostelBlock[],
  floors: HostelFloor[],
  rooms: Room[],
  beds: Bed[]
): HostelHierarchy {
  return {
    hostelId: hostel.id,
    name: hostel.name,
    type: hostel.type,
    totalCapacity: hostel.totalCapacity || rooms.reduce((acc, r) => acc + r.capacity, 0),
    currentOccupancy: hostel.currentOccupancy || rooms.reduce((acc, r) => acc + r.currentOccupancy, 0),
    blocks: blocks.map((blk) => {
      const blkFloors = floors
        .filter((f) => f.blockId === blk.blockId && (f.hostelId === blk.hostelId || f.hostelId.includes(blk.blockId)))
        .map((flr) => {
          const flrRooms = rooms
            .filter((r) => r.floor === flr.floorNumber && r.blockId === blk.blockId)
            .map((rm) => {
              const rmBeds = beds.filter((b) => b.roomId === rm.roomId);
              return {
                ...rm,
                beds: rmBeds,
              };
            });
          return {
            ...flr,
            rooms: flrRooms,
          };
        });
      return {
        ...blk,
        floors: blkFloors,
      };
    }),
  };
}
