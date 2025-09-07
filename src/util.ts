interface GM_fetchResponse {
  status: number;
  response: string;
}

export function GM_fetch(
  details: Parameters<typeof GM.xmlHttpRequest>[0],
): Promise<GM_fetchResponse> {
  return new Promise((resolve, reject) => {
    GM.xmlHttpRequest({
      ...details,
      onload: (response) => resolve(response as GM_fetchResponse),
      onerror: (err) => reject(err),
    });
  });
}

export const panoThumbnailSrc = (pano: string, heading: number) =>
  `https://streetviewpixels-pa.googleapis.com/v1/thumbnail?cb_client=maps_sv.tactile&w=156&h=100&pitch=0&panoid=${pano}&yaw=${heading}`;

/**
 * Doesn't catch all, but it does catch most.
 */
export const isPanoDefinitelyUgc = (pano: string) => pano.startsWith('CAoS');
