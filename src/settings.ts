export interface Settings {
  year: number;
  month: number;
}

export const DEFAULT_SETTINGS: Settings = {
  year: 9999,
  month: 12
}

export const settings = new Proxy<Settings>(DEFAULT_SETTINGS, {
  get(_target, propertyName) {
    return GM_getValue(propertyName.toString(), DEFAULT_SETTINGS[propertyName]);
  },
  set(_target, propertyName, newValue) {
    GM_setValue(propertyName.toString(), newValue);
    return true;
  },
});
