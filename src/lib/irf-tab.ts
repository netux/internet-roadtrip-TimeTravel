import IRF from 'internet-roadtrip-framework';
import styles, { stylesheet } from './irf-tab.module.css';
import { MOD_DOM_SAFE_PREFIX, MOD_NAME } from '../constants';
import { HTMLYearMonthInputElement } from './year-month-input-element';
import { settings } from '../settings';
import { panoThumbnailSrc } from '../util';

const tab = IRF.ui.panel.createTabFor(
  {
    ...GM.info,
    script: {
      ...GM.info.script,
      name: MOD_NAME,
      icon: null,
    },
  },
  {
    tabName: MOD_NAME,
    style: stylesheet,
    className: styles['tab-content'],
  },
);

function makeFieldGroup({ id, label, labelSubtext = null }, renderInput) {
  const fieldGroupEl = document.createElement('div');
  fieldGroupEl.className = styles['field-group'];

  const labelContainerEl = document.createElement('div');
  labelContainerEl.className = styles['field-group__label-container'];
  fieldGroupEl.append(labelContainerEl);

  const labelEl = document.createElement('label');
  labelEl.textContent = label;
  labelContainerEl.append(labelEl);

  if (labelSubtext != null) {
    const labelSubtextEl = document.createElement('small');
    labelSubtextEl.textContent = labelSubtext;
    labelEl.append(labelSubtextEl);
  }

  const inputContainerEl = document.createElement('div');
  inputContainerEl.className = styles['field-group__input-container'];
  fieldGroupEl.append(inputContainerEl);

  const renderInputOutput = renderInput({ id });
  inputContainerEl.append(
    ...(Array.isArray(renderInputOutput)
      ? renderInputOutput
      : [renderInputOutput]),
  );

  return {
    fieldGroupEl,
    renderInputOutput,
  };
}

const {
  fieldGroupEl: dateFieldGroupEl,
  renderInputOutput: [
    _alwaysLatestButtonEl,
    _alwaysEarliestButtonEl,
    dateInputEl,
  ],
} = makeFieldGroup(
  {
    id: `${MOD_DOM_SAFE_PREFIX}date`,
    label: 'Date',
  },
  ({ id }) => {
    const yearMonthInputEl = new HTMLYearMonthInputElement();
    yearMonthInputEl.id = id;
    yearMonthInputEl.style.width = 'fit-content';
    yearMonthInputEl.year = settings.year;
    yearMonthInputEl.month = settings.month;

    yearMonthInputEl.addEventListener('change', () => {
      const [year, month] = yearMonthInputEl.value;
      settings.year = year;
      settings.month = month;
    });

    const alwaysLatestButtonEl = document.createElement('button');
    alwaysLatestButtonEl.textContent = 'Always latest';
    alwaysLatestButtonEl.addEventListener('click', () => {
      settings.year = 9999;
      settings.month = 12;
      yearMonthInputEl.value = [settings.year, settings.month];
    });

    const alwaysEarliestButtonEl = document.createElement('button');
    alwaysEarliestButtonEl.textContent = 'Always earliest';
    alwaysEarliestButtonEl.addEventListener('click', () => {
      settings.year = 0;
      settings.month = 1;
      yearMonthInputEl.value = [settings.year, settings.month];
    });

    return [alwaysLatestButtonEl, alwaysEarliestButtonEl, yearMonthInputEl];
  },
);

const alternativeDatesContainerEl = document.createElement('div');
alternativeDatesContainerEl.classList.add(
  styles['alternative-dates-container'],
);

export function clearAlternativeDatesInIrfTab() {
  while (alternativeDatesContainerEl.firstChild) {
    alternativeDatesContainerEl.firstChild.remove();
  }
}

export async function renderAlternativeDatesInIrfTab(panoDates, chosenPano) {
  const containerVDOM = await IRF.vdom.container;

  clearAlternativeDatesInIrfTab();

  for (const { pano, date } of panoDates) {
    const thumbnailEl = document.createElement('img');
    thumbnailEl.classList.add(styles['alternative-date__thumbnail']);
    thumbnailEl.src = panoThumbnailSrc(pano, containerVDOM.state.currentHeading);

    const infoEl = document.createElement('div');
    infoEl.classList.add(styles['alternative-date__info']);
    infoEl.textContent = `${date.year.toString().padStart(4, '0')}-${date.month.toString().padStart(2, '0')}`;

    const alternativeDateEl = document.createElement('div');
    alternativeDateEl.classList.add(styles['alternative-date']);
    if (pano === chosenPano) {
      alternativeDateEl.classList.add(styles['alternative-date--chosen']);
    }

    alternativeDateEl.addEventListener('click', () => {
      settings.year = date.year;
      settings.month = date.month;
      dateInputEl.value = [date.year, date.month];
    });

    alternativeDateEl.append(
      thumbnailEl,
      infoEl
    );

    alternativeDatesContainerEl.append(alternativeDateEl);
  }
}

tab.container.append(
  document.createTextNode(
    `The mod will try to find the panorama closest to this date. This will apply after the next panorama change.`,
  ),
  dateFieldGroupEl,
  alternativeDatesContainerEl,
);

export {
  dateInputEl as yearMonthInputEl
};
