
export const C = {
  bg:        '#f4f4f4',
  surface:   '#ffffff',
  up:        '#e8e8e8',
  border:    '#cccccc',
  copper:    '#222222',
  copperDim: '#eeeeee',
  blue:      '#222222',
  blueDim:   '#eeeeee',
  cyan:      '#444444',
  cyanDim:   '#eeeeee',
  green:     '#444444',
  greenDim:  '#eeeeee',
  text:      '#333333',
  muted:     '#666666',
  dim:       '#e8e8e8',
  ok:        '#444444',
  okDim:     '#eeeeee',
  err:       '#111111',
  errDim:    '#f0f0f0',
  warn:      '#444444',
  warnDim:   '#eeeeee',
  info:      '#444444',
  infoDim:   '#eeeeee',
  purple:    '#444444',
  purpleDim: '#eeeeee',
  orange:    '#555555',
};

export const ROLE_CFG: Record<string, { label: string; color: string; dim: string }> = {
  public:  { label: 'Public User',    color: C.green,  dim: C.greenDim  },
  officer: { label: 'Police Officer', color: C.blue,   dim: C.blueDim   },
  admin:   { label: 'Administrator',  color: C.copper, dim: C.copperDim },
};

export const STATUS_COLORS: Record<string, { color: string; bg: string }> = {
  Reported:         { color: C.warn,   bg: C.warnDim   },
  Matched:          { color: C.ok,     bg: C.okDim     },
  'Owner Notified': { color: C.info,   bg: C.infoDim   },
  Recovered:        { color: C.purple, bg: C.purpleDim },
  Logged:           { color: C.info,   bg: C.infoDim   },
  Pending:          { color: C.warn,   bg: C.warnDim   },
  Confirmed:        { color: C.ok,     bg: C.okDim     },
  Rejected:         { color: C.muted,  bg: C.up        },
  Released:         { color: C.purple, bg: C.purpleDim },
};
