/**
 * Maintenance type lists all maintenances available for any category of the bike
 */
export type MaintenanceType = {
  id: number;
  name: string;
  description: string;
  // Either this maintenance is mandatory for the bike's life
  isCritical: boolean;
};

export type CreateMaintenanceType = {
  name: string;
  description: string;
  isCritical: boolean;
};
