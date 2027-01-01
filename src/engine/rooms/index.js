// Which factory furnishes which room on the plan. Add a room here and in floorPlan.js.
import { mainWorkstationHall } from './mainWorkstationHall.js';
import { bossCabin } from './bossCabin.js';
import { accounts } from './accounts.js';
import { staffRoom } from './staffRoom.js';
import { centreHead } from './centreHead.js';
import { counsellorRoom } from './counsellorRoom.js';
import { lounge } from './lounge.js';
import { reception } from './reception.js';

export const FURNISH = { hall: mainWorkstationHall, boss: bossCabin, accounts, staff: staffRoom, centre: centreHead, counsellor: counsellorRoom, lounge, reception };
