import { GM_fetch } from '../util';

export async function fetchAlternativePanoDates(pano) {
  const responseJson = await GM_fetch({
    url: `https://www.google.com/maps/photometa/v1?authuser=0&hl=en&gl=ar&pb=!1m4!1smaps_sv.tactile!11m2!2m1!1b1!2m2!1sen!2sar!3m3!1m2!1e2!2s${pano}!4m61!1e1!1e2!1e3!1e4!1e5!1e6!1e8!1e12!1e17!2m1!1e1!4m1!1i48!5m1!1e1!5m1!1e2!6m1!1e1!6m1!1e2!9m36!1m3!1e2!2b1!3e2!1m3!1e2!2b0!3e3!1m3!1e3!2b1!3e2!1m3!1e3!2b0!3e3!1m3!1e8!2b0!3e3!1m3!1e1!2b0!3e3!1m3!1e4!2b0!3e3!1m3!1e10!2b1!3e2!1m3!1e10!2b0!3e3!11m2!3m1!4b1`,
    headers: {
      'content-type': 'application/json',
    },
  }).then((res) => JSON.parse(res.response.substring(`)]}'\n`.length)));

  const thisPanoDate = {
    pano,
    date: (() => {
      const [year, month] = responseJson?.[1]?.[0]?.[6]?.[7] ?? [];
      return { year, month };
    })()
  };

  const otherPanoDates = responseJson?.[1]?.[0]?.[5]?.[0]?.[8]?.map((panoDate) => {
    const [index, [year, month] = []] = panoDate;
    const panoRef = responseJson[1][0][5][0][3][0][index];
    const [_unk, pano] = panoRef[0];
    return {
      pano,
      date: { year, month }
    };
  }) ?? [];

  const panoDates = [
    thisPanoDate,
    ... otherPanoDates
  ];

  // Sort newest first
  panoDates.sort(({ date: dateA }, { date: dateB }) => {
    if (!dateA) {
      return -1;
    } else if (!dateB) {
      return 1;
    }

    let rank = dateB.year - dateA.year;
    if (rank !== 0) {
      return rank;
    }

    rank = dateB.month - dateA.month;
    return rank;
  });

  return panoDates;
}
