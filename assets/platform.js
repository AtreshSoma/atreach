/**
 * Which installer suits this visitor's computer. A guess from what the
 * browser says about itself, never a fingerprint: no canvas, no WebGL, no
 * fonts. Safari reports an Intel Mac even on Apple silicon, so a Mac with an
 * unknown chip is offered Apple silicon (every Mac sold since 2021), and the
 * Intel download sits one row below.
 */

/**
 * @param {string} ua navigator.userAgent
 * @param {{platform?: string, mobile?: boolean}|undefined} uaData navigator.userAgentData
 * @param {number} [touchPoints] navigator.maxTouchPoints: an iPad's Safari says "Macintosh", but a Mac has no touch screen
 * @returns {{os: 'mac'|'windows'|'linux'|'ios'|'android'|'other', arch: 'arm64'|'x64'|'unknown'}}
 */
export function detectPlatform(ua = '', uaData = undefined, touchPoints = 0) {
  const text = String(ua);
  const hinted = String(uaData?.platform ?? '').toLowerCase();
  let os = 'other';
  if (/iphone|ipad|ipod/i.test(text) || (/macintosh/i.test(text) && (/mobile\//i.test(text) || Number(touchPoints) > 1))) os = 'ios';
  else if (/android/i.test(text) || hinted === 'android') os = 'android';
  else if (hinted === 'macos' || /mac os x|macintosh/i.test(text)) os = 'mac';
  else if (hinted === 'windows' || /windows nt/i.test(text)) os = 'windows';
  else if (hinted === 'linux' || hinted === 'chrome os' || /linux|cros/i.test(text)) os = 'linux';
  let arch = 'unknown';
  if (os === 'windows') arch = /arm64|aarch64/i.test(text) ? 'arm64' : 'x64';
  return { os, arch };
}

/**
 * Chromium browsers say the chip when asked (a "high entropy" hint the
 * visitor's browser may refuse). Anything else keeps the first guess.
 */
export async function refineArch(platform, uaData) {
  if (platform.os !== 'mac' || typeof uaData?.getHighEntropyValues !== 'function') return platform;
  try {
    const { architecture } = await uaData.getHighEntropyValues(['architecture']);
    if (architecture === 'arm') return { ...platform, arch: 'arm64' };
    if (architecture === 'x86') return { ...platform, arch: 'x64' };
  } catch { /* the browser declined */ }
  return platform;
}

/** The installer row for a platform: macOS defaults to Apple silicon. */
export function installerFor({ os, arch }) {
  if (os === 'mac') return arch === 'x64' ? 'mac-x64' : 'mac-arm64';
  if (os === 'windows') return 'win-x64';
  return null;
}
