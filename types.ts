
export enum PlantType {
  SUCCULENT = 'Succulent',
  FERN = 'Fern',
  MONEY_PLANT = 'Money Plant',
  SNAKE_PLANT = 'Snake Plant',
  FICUS = 'Ficus',
  OTHER = 'Other',
}

export enum SunlightPreference {
  LOW = 'Low Light',
  MEDIUM = 'Medium Light',
  BRIGHT = 'Bright, Indirect Light',
  DIRECT = 'Direct Sunlight',
}

export interface Plant {
  id: string;
  name: string;
  type: PlantType;
  wateringFrequency: number; // in days
  sunlight: SunlightPreference;
  lastWatered: Date;
}

export interface Reminder {
  plantId: string;
  dueDate: Date;
}

export enum View {
  DASHBOARD,
  ADD_PLANT,
}
