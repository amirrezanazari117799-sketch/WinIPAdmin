/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Language } from './translations';

export function formatTimestamp(isoString: string, lang: Language, format: 'full' | 'timeOnly' = 'full') {
  try {
    const date = new Date(isoString);
    if (isNaN(date.getTime())) {
      // Fallback for any legacy timestamps pre-dating this helper
      if (format === 'timeOnly') {
        return isoString.split(' - ')[0];
      }
      return isoString;
    }

    if (lang === 'fa') {
      if (format === 'timeOnly') {
        return date.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      }
      const timeStr = date.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const dateStr = date.toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' });
      return `${timeStr} - ${dateStr}`;
    } else {
      if (format === 'timeOnly') {
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
      }
      const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
      const dateStr = date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
      return `${timeStr} - ${dateStr}`;
    }
  } catch (e) {
    return isoString;
  }
}
