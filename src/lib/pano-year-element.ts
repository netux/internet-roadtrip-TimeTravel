import styles from '../index.module.css';

let panoYearEl: HTMLElement;

export function setPanoYearText(text) {
  if (!panoYearEl) {
    const roadEl = document.querySelector('.place .road');
    panoYearEl = roadEl.cloneNode() as HTMLElement;
    panoYearEl.classList.add(styles['pano-year']);
    roadEl.parentElement.appendChild(panoYearEl);
  }

  if (text == null) {
    panoYearEl.style.display = 'none';
  } else {
    panoYearEl.textContent = text;
    panoYearEl.style.display = '';
  }
}
