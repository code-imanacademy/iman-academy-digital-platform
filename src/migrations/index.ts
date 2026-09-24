import * as migration_20260924_063629_initial from './20260924_063629_initial';
import * as migration_20260924_070555_staff_sign_in from './20260924_070555_staff_sign_in';
import * as migration_20260924_072200_system_administrator_flag from './20260924_072200_system_administrator_flag';
import * as migration_20260924_082217_roles_sites_audit from './20260924_082217_roles_sites_audit';

export const migrations = [
  {
    up: migration_20260924_063629_initial.up,
    down: migration_20260924_063629_initial.down,
    name: '20260924_063629_initial',
  },
  {
    up: migration_20260924_070555_staff_sign_in.up,
    down: migration_20260924_070555_staff_sign_in.down,
    name: '20260924_070555_staff_sign_in',
  },
  {
    up: migration_20260924_072200_system_administrator_flag.up,
    down: migration_20260924_072200_system_administrator_flag.down,
    name: '20260924_072200_system_administrator_flag',
  },
  {
    up: migration_20260924_082217_roles_sites_audit.up,
    down: migration_20260924_082217_roles_sites_audit.down,
    name: '20260924_082217_roles_sites_audit'
  },
];
