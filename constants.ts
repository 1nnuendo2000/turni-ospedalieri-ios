export const TURNISTI_REGOLARI = ['Amodio','Cardelia','Didonna','Fummo','Ferrari','Fusco','Genova','Imperatore','MaffeiA','MaffeiV','Piscitiello','Sorrentino','Spadera'];
export const TURNISTI_SPECIALI = ['De Filippis','Gallo','Amodeo'];
export const ALL_WORKERS = [...TURNISTI_REGOLARI, ...TURNISTI_SPECIALI];
export const NO_REPERIBILITA = ['Sorrentino', 'MaffeiV'];
export const INCOMPATIBILITA: [string, string][] = [['Cardelia','Imperatore'], ['Piscitiello','Amodio']];

export const FESTIVI_FISSI = [
  '01-01', '01-06', '04-25', '05-01', '06-02',
  '08-15', '11-01', '12-08', '12-25', '12-26'
];

export const FIXED_NIGHTS: Record<number, string[]> = {
  1: ['Sorrentino','MaffeiV'],
  2: ['Fusco','Ferrari'],
  3: ['Imperatore','Spadera'],
  4: ['Cardelia','Piscitiello']
};

export const DAY_NAMES = ['Dom','Lun','Mar','Mer','Gio','Ven','Sab'];
export const MONTH_NAMES = ['Gennaio','Febbraio','Marzo','Aprile','Maggio','Giugno',
'Luglio','Agosto','Settembre','Ottobre','Novembre','Dicembre'];

export const STORAGE_KEY = 'turniOspedalieriState_v2';