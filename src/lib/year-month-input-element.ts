import stylesheet from './year-month-input-element.css';
import { MOD_DOM_SAFE_PREFIX } from '../constants';

export class HTMLYearMonthInputElement extends HTMLElement {
  static tag = `${MOD_DOM_SAFE_PREFIX}-year-month-input`;

  #year: number = 0;
  #month: number = 1;

  #setYearValue: (newYear: number) => void;
  #setMonthValue: (newYear: number) => void;

  get value() {
    return [this.#year, this.#month];
  }
  set value(value) {
    const [yearStr, monthStr] = Array.isArray(value)
      ? value.slice(0, 2)
      : String(value).split('-', 2);

    this.year = yearStr;
    this.month = monthStr;
  }

  get year(): number {
    return this.#year;
  }
  set year(newYear: unknown) {
    const validNewYear = Number.parseInt(String(newYear));

    if (Number.isNaN(validNewYear)) {
      return;
    }

    this.#year = validNewYear;
    this.#setYearValue?.(validNewYear);
  }

  get month(): number {
    return this.#month;
  }
  set month(newMonth: unknown) {
    const validNewMonth = Number.parseInt(String(newMonth));

    if (Number.isNaN(validNewMonth)) {
      return;
    }

    this.#month = validNewMonth;
    this.#setMonthValue?.(validNewMonth);
  }

  constructor() {
    super();
  }

  #createDatePartElement({
    defaultValue,
    minValue = 0,
    maxValue,
    onChange = (() => {})
  }: {
    defaultValue: number,
    minValue: number,
    maxValue: number,
    onChange: (newValue: number) => void
  }) {
    let value: number = defaultValue;
    const length = maxValue.toString().length;

    const el = document.createElement('div');
    el.setAttribute('tabindex', '0');
    el.classList.add('part');

    const clampValue = () => {
      value = Math.min(Math.max(minValue, value), maxValue);
    };
    const rerender = () => {
      el.textContent = value.toString().padStart(length, '0');
    };

    let wasJustFocused = false;
    el.addEventListener('focus', () => {
      wasJustFocused = true;

      if (navigator.virtualKeyboard) {
        navigator.virtualKeyboard.show();
      }
    });
    el.addEventListener('blur', () => {
      wasJustFocused = false;
    });

    el.addEventListener('keydown', (event) => {
      if (!(['ArrowUp', 'ArrowDown'].includes(event.key))) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();

      if (event.key === 'ArrowUp') {
        value = (value + 1) % (maxValue + 1);
      } else if (event.key === 'ArrowDown') {
        value = value - 1;
        if (value < minValue) {
          value = (maxValue + 1) + value;
        }
      }
      clampValue();
      rerender();

      onChange(value);
    }, { capture: true });

    el.addEventListener('keypress', (event) => {
      if (!(/^[0-9]$/.test(event.key))) {
        return;
      }

      event.preventDefault();

      const currentValueLength = value.toString().length;
      if (wasJustFocused || currentValueLength === length) {
        value = 0;
        wasJustFocused = false;
      }

      value = (value * 10) + Number.parseInt(event.key, 10);
      clampValue();
      rerender();

      onChange(value);
    });

    el.addEventListener('keydown', (event) => {
      if (event.key !== 'Backspace') {
        return;
      }

      event.preventDefault();

      value = Math.floor(value / 10);
      clampValue();
      rerender();

      onChange(value);
    });

    el.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') {
        return;
      }

      event.preventDefault();

      value = minValue > 0 ? minValue : 0;
      clampValue();
      rerender();

      onChange(value);
    });

    rerender();

    return {
      el,
      setValue: (newValue) => {
        value = newValue;
        clampValue();
        rerender();

        onChange(value);
      }
    };
  }

  connectedCallback() {
    if (this.shadowRoot) {
      return;
    }

    const shadowRoot = this.attachShadow({ mode: 'open' });

    const styleEl = document.createElement('style');
    styleEl.textContent = stylesheet;

    const { el: yearEl, setValue: setYearValue } = this.#createDatePartElement({
      defaultValue: this.#year,
      minValue: 0,
      maxValue: 9999,
      onChange: (newYear) => {
        this.#year = newYear;
        this.dispatchEvent(new Event('change'));
      }
    });
    this.#setYearValue = setYearValue;
    yearEl.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        event.stopPropagation();

        monthEl.focus();
      }
    });

    const { el: monthEl, setValue: setMonthValue } = this.#createDatePartElement({
      defaultValue: this.#month,
      minValue: 1,
      maxValue: 12,
      onChange: (newMonth) => {
        this.#month = newMonth;
        this.dispatchEvent(new Event('change'));
      }
    });
    this.#setMonthValue = setMonthValue;
    monthEl.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        event.stopPropagation();

        yearEl.focus();
      }
    });

    const separatorEl = document.createElement('span');
    separatorEl.classList.add('separator');
    separatorEl.textContent = '-';

    shadowRoot.append(
      styleEl,
      yearEl,
      separatorEl,
      monthEl
    );
  }
}

window.customElements.define(HTMLYearMonthInputElement.tag, HTMLYearMonthInputElement);
