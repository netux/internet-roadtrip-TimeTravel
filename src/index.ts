import './meta.js?userscript-metadata';
import IRF from 'internet-roadtrip-framework';
import { stylesheet } from './index.module.css';
import { fetchAlternativePanoDates } from './lib/api';
import { setPanoYearText } from './lib/pano-year-element';
import { clearAlternativeDatesInIrfTab, renderAlternativeDatesInIrfTab } from './lib/irf-tab';
import { MOD_LOG_PREFIX, MOD_NAME } from './constants';
import { isPanoDefinitelyUgc } from './util';
import { settings } from './settings';

GM_addStyle(stylesheet);

let lastStopNum = null;

const containerVDOM = await IRF.vdom.container;
containerVDOM.state.changeStop = new Proxy(containerVDOM.state.changeStop, {
  apply(ogChangeStop, thisArg, args) {
    const runOriginal = () => ogChangeStop.apply(thisArg, args);

    // During stop changes, this function runs twice. Once with this flag unset, and another with this flag set.
    // We just care about the first case.
    if (containerVDOM.state.isChangingStop) {
      return runOriginal();
    }

    const stopNum = args[0];
    if (lastStopNum === stopNum) {
      return runOriginal();
    }
    lastStopNum = stopNum;

    const pano = args[2];
    const currentDate = new Date();
    const doAttemptToOverwritePano =
      !isPanoDefinitelyUgc(pano) && settings.year <= currentDate.getFullYear();

    if (!isPanoDefinitelyUgc(pano)) {
      fetchAlternativePanoDates(pano)
        .then((panoDates) => {
          console.debug(`[${MOD_LOG_PREFIX}] Alternative pano dates:`, panoDates);

          const closestPanoToDesiredDate = panoDates.reduce(
            (closestSoFar, current) => {
              const yearDiff = Math.abs(settings.year - current.date.year);
              const monthDiff = Math.abs(settings.month - current.date.month);

              if (
                !closestSoFar ||
                yearDiff < closestSoFar.yearDiff ||
                (yearDiff === closestSoFar.yearDiff &&
                  monthDiff < closestSoFar.monthDiff)
              ) {
                return {
                  panoDate: current,
                  yearDiff,
                  monthDiff,
                };
              }

              return closestSoFar;
            },
            null,
          )?.panoDate;

          if (doAttemptToOverwritePano) {
            args[2] = closestPanoToDesiredDate.pano;
            runOriginal();
          }

          setPanoYearText(
            `${closestPanoToDesiredDate.date.year}-${closestPanoToDesiredDate.date.month}`,
          );

          renderAlternativeDatesInIrfTab(
            panoDates,
            closestPanoToDesiredDate.pano,
          );
        })
        .catch((error) => {
          console.error(
            `[${MOD_NAME}] Could not fetch alternative pano dates:`,
            error,
          );

          if (doAttemptToOverwritePano) {
            runOriginal();
          }

          clearAlternativeDatesInIrfTab();
          setPanoYearText(null);
        });
    } else {
      clearAlternativeDatesInIrfTab();
      setPanoYearText(null);
    }

    if (!doAttemptToOverwritePano) {
      runOriginal();
    }
  },
});
