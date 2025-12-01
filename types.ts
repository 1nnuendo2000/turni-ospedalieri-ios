export type ShiftType = 'morning' | 'afternoon' | 'night' | 'turno12h' | 'standby' | 'ambulatorio';

export interface MonthConfig {
  congedi: Record<string, string>;
  indisponibilitaMattina: Record<string, string>;
  indisponibilitaPomeriggio: Record<string, string>;
  indisponibilitaNotte: Record<string, string>;
  additionalHoursRequested: Record<string, number>;
  specialWorkersDays: Record<string, { morning: string; afternoon: string }>;
  dictatedShifts: Record<string, { 
    weekDays: Record<string, { morning: boolean; afternoon: boolean; night: boolean }>;
    specificDays: string;
  }>;
}

export interface AppState {
  year: number;
  month: number;
  shifts: Record<string, string>; // Key: "type_pos_isoDate", Value: "WorkerName"
  monthConfig: MonthConfig;
  includeSpecials: boolean;
  customTitle: string;
}

export interface WorkerStats {
  morning: number;
  afternoon: number;
  night: number;
  turno12h: number;
  standby: number;
  totalHours: number;
  giorniLavorativi: number;
  turniDovuti: number;
  oreAlpi: number;
  impegnoMensile: number;
  bilancio: number;
}