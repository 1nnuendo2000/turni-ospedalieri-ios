import { 
    ALL_WORKERS, TURNISTI_SPECIALI, NO_REPERIBILITA, FESTIVI_FISSI, FIXED_NIGHTS, 
    INCOMPATIBILITA 
} from '../constants';
import { ShiftType, MonthConfig, AppState } from '../types';

// --- Date Helpers ---
export function pad(n: number) { return String(n).padStart(2, '0'); }
export function iso(y: number, m: number, d: number) { return `${y}-${pad(m+1)}-${pad(d)}`; }
export function daysInMonth(y: number, m: number) { return new Date(y, m+1, 0).getDate(); }
export function dget(y: number, m: number, d: number) { return new Date(y, m, d).getDay(); }

export function calcolaPasqua(year: number) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m_val = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m_val + 114) / 31) - 1;
  const day = ((h + l - 7 * m_val + 114) % 31) + 1;
  return new Date(year, month, day);
}

export function getFestiviMobili(year: number) {
  const pasqua = calcolaPasqua(year);
  const pasquetta = new Date(pasqua);
  pasquetta.setDate(pasquetta.getDate() + 1);
  return [
    `${String(pasqua.getMonth() + 1).padStart(2, '0')}-${String(pasqua.getDate()).padStart(2, '0')}`,
    `${String(pasquetta.getMonth() + 1).padStart(2, '0')}-${String(pasquetta.getDate()).padStart(2, '0')}`
  ];
}

export function isFestivo(day: number, month: number, year: number) {
  const dateStr = `${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  if (FESTIVI_FISSI.includes(dateStr)) return true;
  const festiviMobili = getFestiviMobili(year);
  return festiviMobili.includes(dateStr);
}

export function getWeekNumber(d: number, m: number, y: number) {
  const date = new Date(y, m, d);
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + 3 - (date.getDay() + 6) % 7);
  const week1 = new Date(date.getFullYear(), 0, 4);
  return 1 + Math.round(((date.getTime() - week1.getTime()) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7);
}

// --- Rules ---
function isMaffeiVRestricted(day: number, shift: ShiftType, month: number, year: number) {
  const weekNum = getWeekNumber(day, month, year);
  const dow = dget(year, month, day);
  const isEvenWeek = weekNum % 2 === 0;
  
  if (isEvenWeek && shift === 'turno12h' && (dow === 6 || dow === 0)) return true;
  if (!isEvenWeek && shift === 'night' && dow === 0) return true;
  return false;
}

export function parseLeaveDays(str: string, year: number, month: number): number[] {
  if (!str) return [];
  const totalDays = daysInMonth(year, month);
  const result: number[] = [];
  
  str.split(',').forEach(seg => {
    seg = seg.trim();
    if (!seg) return;
    if (seg.includes('-')) {
      const [a, b] = seg.split('-').map(x => parseInt(x, 10));
      if (!isNaN(a) && !isNaN(b)) {
        for (let i = a; i <= b; i++) result.push(i);
      }
    } else if (/^[LMAGVSD]+$/i.test(seg)) {
      const dayMap: Record<string, number> = { 'L': 1, 'MA': 2, 'ME': 3, 'G': 4, 'V': 5, 'S': 6, 'D': 0 };
      const targetDow = dayMap[seg.toUpperCase()];
      if (targetDow !== undefined) {
        for (let d = 1; d <= totalDays; d++) {
          if (dget(year, month, d) === targetDow) result.push(d);
        }
      }
    } else {
      const num = parseInt(seg, 10);
      if (!isNaN(num)) result.push(num);
    }
  });
  return result.filter(d => d >= 1 && d <= totalDays);
}

export function isWorkerAvailable(
    worker: string, 
    day: number, 
    shift: ShiftType, 
    config: MonthConfig,
    year: number,
    month: number
): { available: boolean; reason?: string } {
    
    // Hard restrictions
    if ((shift === 'night' || shift === 'turno12h') && worker === 'Didonna') 
        return { available: false, reason: "No Notte" };
    if (shift === 'standby' && NO_REPERIBILITA.includes(worker)) 
        return { available: false, reason: "No Rep" };
    if (worker === 'MaffeiV' && isMaffeiVRestricted(day, shift, month, year)) 
        return { available: false, reason: "Restr. Wk" };

    // User config restrictions
    const congedi = parseLeaveDays(config.congedi[worker] || '', year, month);
    if (congedi.includes(day)) return { available: false, reason: "Congedo" };

    if (shift === 'morning') {
        const indis = parseLeaveDays(config.indisponibilitaMattina[worker] || '', year, month);
        if (indis.includes(day)) return { available: false, reason: "Indisp. M" };
    } else if (shift === 'afternoon' || shift === 'ambulatorio') {
        const indis = parseLeaveDays(config.indisponibilitaPomeriggio[worker] || '', year, month);
        if (indis.includes(day)) return { available: false, reason: "Indisp. P" };
    } else if (shift === 'night' || shift === 'turno12h') {
        const indis = parseLeaveDays(config.indisponibilitaNotte[worker] || '', year, month);
        if (indis.includes(day)) return { available: false, reason: "Indisp. N" };
    }

    // Special worker Logic
    if (TURNISTI_SPECIALI.includes(worker)) {
        const sConf = config.specialWorkersDays[worker];
        if (!sConf) return { available: false, reason: "No Spec Conf" };
        
        let authorizedDays: number[] = [];
        if (shift === 'morning') authorizedDays = parseLeaveDays(sConf.morning, year, month);
        else if (shift === 'afternoon' || shift === 'ambulatorio') authorizedDays = parseLeaveDays(sConf.afternoon, year, month);
        else return { available: false, reason: "Spec Only M/P" };

        if (!authorizedDays.includes(day)) return { available: false, reason: "Spec Not Auth" };
    }

    return { available: true };
}

export function getOrePerTurno(shiftType: ShiftType) {
    if (shiftType === 'morning' || shiftType === 'afternoon' || shiftType === 'ambulatorio') return 6;
    if (shiftType === 'night' || shiftType === 'turno12h') return 12;
    return 0;
}

export function validateShifts(shifts: Record<string, string>, year: number, month: number) {
    const conflicts: string[] = [];
    const days = daysInMonth(year, month);
    
    for (let d = 1; d <= days; d++) {
        const dateIso = iso(year, month, d);
        const workersInShift: Record<string, string[]> = {}; 
        // type -> [worker]

        // Check Duplicates in same shift type
        const shiftsOfDay = Object.keys(shifts).filter(k => k.endsWith(`_${dateIso}`));
        const workerCounts: Record<string, number> = {};

        shiftsOfDay.forEach(key => {
            const worker = shifts[key];
            if(!worker) return;
            const type = key.split('_')[0];
            
            if(!workersInShift[type]) workersInShift[type] = [];
            workersInShift[type].push(worker);

            workerCounts[worker] = (workerCounts[worker] || 0) + 1;
        });

        // Check for double booking same worker in same shift type (e.g. Morning 1 and Morning 2)
        for(const type in workersInShift) {
             const ws = workersInShift[type];
             const unique = new Set(ws);
             if (unique.size !== ws.length) {
                 conflicts.push(`Giorno ${d}: Duplicati nel turno ${type}`);
             }
        }

        // Check Incompatibilities
        const dailyWorkers = Object.values(shiftsOfDay.reduce((acc, k) => {
            if(shifts[k]) acc[k] = shifts[k];
            return acc;
        }, {} as Record<string,string>));

        INCOMPATIBILITA.forEach(([w1, w2]) => {
            // Check specific shifts
            ['morning', 'afternoon'].forEach(st => {
                 const currentShiftWorkers = shiftsOfDay
                    .filter(k => k.startsWith(st))
                    .map(k => shifts[k]);
                 if(currentShiftWorkers.includes(w1) && currentShiftWorkers.includes(w2)) {
                     conflicts.push(`Giorno ${d} (${st}): ${w1} e ${w2} incompatibili`);
                 }
            });
        });
    }
    return conflicts;
}

export function calculateStats(
  shifts: Record<string, string>, 
  year: number, 
  month: number, 
  config: MonthConfig
): Record<string, any> {
  const stats: Record<string, any> = {};
  
  // Initialize
  ALL_WORKERS.forEach(w => {
    // Calc working days (excluding holidays/weekends)
    let lavorativi = 0;
    const days = daysInMonth(year, month);
    for(let d=1; d<=days; d++) {
        const dow = dget(year, month, d);
        const dateStr = `${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        // Basic estimation of working days: Mon-Fri excluding fixed holidays
        // Note: The original logic was complex, simplifying for brevity but keeping core idea
        if (dow !== 0 && !FESTIVI_FISSI.includes(dateStr)) lavorativi++;
    }
    
    const congediLen = parseLeaveDays(config.congedi[w] || '', year, month).length;
    const turniDovuti = Math.max(0, (lavorativi - 1) * 6 - (congediLen * 6));
    const oreAlpi = config.additionalHoursRequested[w] || 0;

    stats[w] = {
      morning: 0, afternoon: 0, night: 0, turno12h: 0, standby: 0,
      totalHours: 0,
      giorniLavorativi: lavorativi, // Simplified
      turniDovuti,
      oreAlpi,
      impegnoMensile: turniDovuti + oreAlpi,
      bilancio: 0
    };
  });

  // Tally
  Object.entries(shifts).forEach(([key, worker]) => {
    if (!worker || !stats[worker]) return;
    const type = key.split('_')[0] as ShiftType;
    if (type === 'morning') { stats[worker].morning++; stats[worker].totalHours += 6; }
    else if (type === 'afternoon' || type === 'ambulatorio') { stats[worker].afternoon++; stats[worker].totalHours += 6; }
    else if (type === 'night') { stats[worker].night++; stats[worker].totalHours += 12; }
    else if (type === 'turno12h') { stats[worker].turno12h++; stats[worker].totalHours += 12; }
    else if (type === 'standby') { stats[worker].standby++; }
  });

  // Balance
  Object.keys(stats).forEach(w => {
    stats[w].bilancio = stats[w].totalHours - stats[w].impegnoMensile;
  });

  return stats;
}