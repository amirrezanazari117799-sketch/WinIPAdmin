/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface DetectedLocation {
  countryCode: string;
  flag: string;
  nameEn: string;
  nameFa: string;
}

const countriesData = [
  { pattern: /\b(ir|iran|mci|irancell|mobinnet|shatel|parspack|arvan|همراه اول|ایرانسل|شاتل|پارس پک|آروان)\b/i, code: 'IR', flag: '🇮🇷', nameEn: 'Iran', nameFa: 'ایران' },
  { pattern: /(\.ir\b|\.ir$)/i, code: 'IR', flag: '🇮🇷', nameEn: 'Iran', nameFa: 'ایران' },

  { pattern: /\b(de|germany|deutschland|hetzner|dus|fra|frankfurt|dusseldorf|آلمان)\b/i, code: 'DE', flag: '🇩🇪', nameEn: 'Germany', nameFa: 'آلمان' },
  { pattern: /(\.de\b|\.de$)/i, code: 'DE', flag: '🇩🇪', nameEn: 'Germany', nameFa: 'آلمان' },

  { pattern: /\b(us|usa|america|united states|ny|new york|la|los angeles|sf|san francisco|california|digitalocean|vultr|linode|aws|آمریکا)\b/i, code: 'US', flag: '🇺🇸', nameEn: 'United States', nameFa: 'آمریکا' },
  { pattern: /(\.us\b|\.us$)/i, code: 'US', flag: '🇺🇸', nameEn: 'United States', nameFa: 'آمریکا' },

  { pattern: /\b(nl|netherlands|holland|amsterdam|ams|هلند)\b/i, code: 'NL', flag: '🇳🇱', nameEn: 'Netherlands', nameFa: 'هلند' },
  { pattern: /(\.nl\b|\.nl$)/i, code: 'NL', flag: '🇳🇱', nameEn: 'Netherlands', nameFa: 'هلند' },

  { pattern: /\b(gb|uk|united kingdom|england|london|britain|انگلیس|بریتانیا)\b/i, code: 'GB', flag: '🇬🇧', nameEn: 'United Kingdom', nameFa: 'انگلیس' },
  { pattern: /(\.uk\b|\.uk$)/i, code: 'GB', flag: '🇬🇧', nameEn: 'United Kingdom', nameFa: 'انگلیس' },

  { pattern: /\b(fr|france|paris|ovh|فرانسه)\b/i, code: 'FR', flag: '🇫🇷', nameEn: 'France', nameFa: 'فرانسه' },
  { pattern: /(\.fr\b|\.fr$)/i, code: 'FR', flag: '🇫🇷', nameEn: 'France', nameFa: 'فرانسه' },

  { pattern: /\b(fi|finland|helsinki|hel|فنلاند)\b/i, code: 'FI', flag: '🇫🇮', nameEn: 'Finland', nameFa: 'فنلاند' },
  { pattern: /(\.fi\b|\.fi$)/i, code: 'FI', flag: '🇫🇮', nameEn: 'Finland', nameFa: 'فنلاند' },

  { pattern: /\b(tr|turkey|istanbul|ist|ترکیه|استانبول)\b/i, code: 'TR', flag: '🇹🇷', nameEn: 'Turkey', nameFa: 'ترکیه' },
  { pattern: /(\.tr\b|\.tr$)/i, code: 'TR', flag: '🇹🇷', nameEn: 'Turkey', nameFa: 'ترکیه' },

  { pattern: /\b(sg|singapore|sin|سنگاپور)\b/i, code: 'SG', flag: '🇸🇬', nameEn: 'Singapore', nameFa: 'سنگاپور' },
  { pattern: /(\.sg\b|\.sg$)/i, code: 'SG', flag: '🇸🇬', nameEn: 'Singapore', nameFa: 'سنگاپور' },

  { pattern: /\b(ae|uae|dubai|emirates|امارات|دبی)\b/i, code: 'AE', flag: '🇦🇪', nameEn: 'United Arab Emirates', nameFa: 'امارات' },
  { pattern: /(\.ae\b|\.ae$)/i, code: 'AE', flag: '🇦🇪', nameEn: 'United Arab Emirates', nameFa: 'امارات' },

  { pattern: /\b(ca|canada|toronto|کانادا)\b/i, code: 'CA', flag: '🇨🇦', nameEn: 'Canada', nameFa: 'کانادا' },
  { pattern: /(\.ca\b|\.ca$)/i, code: 'CA', flag: '🇨🇦', nameEn: 'Canada', nameFa: 'کانادا' },

  { pattern: /\b(jp|japan|tokyo|ژاپن|توکیو)\b/i, code: 'JP', flag: '🇯🇵', nameEn: 'Japan', nameFa: 'ژاپن' },
  { pattern: /(\.jp\b|\.jp$)/i, code: 'JP', flag: '🇯🇵', nameEn: 'Japan', nameFa: 'ژاپن' },

  { pattern: /\b(ru|russia|moscow|روسیه|مسکو)\b/i, code: 'RU', flag: '🇷🇺', nameEn: 'Russia', nameFa: 'روسیه' },
  { pattern: /(\.ru\b|\.ru$)/i, code: 'RU', flag: '🇷🇺', nameEn: 'Russia', nameFa: 'روسیه' },
];

export function detectLocation(address: string = '', sni: string = '', remarks: string = ''): DetectedLocation {
  const combined = `${address} ${sni} ${remarks}`.toLowerCase();
  
  for (const item of countriesData) {
    if (item.pattern.test(combined)) {
      return {
        countryCode: item.code,
        flag: item.flag,
        nameEn: item.nameEn,
        nameFa: item.nameFa
      };
    }
  }

  // Cloudflare checking
  if (address.includes('workers.dev') || address.includes('pages.dev') || address.includes('cloudflare') || sni.includes('workers.dev')) {
    return {
      countryCode: 'CF',
      flag: '☁️',
      nameEn: 'Cloudflare CDN',
      nameFa: 'کلودفلر CDN'
    };
  }

  return {
    countryCode: 'GL',
    flag: '🌎',
    nameEn: 'Global Server',
    nameFa: 'سرور بین‌المللی'
  };
}

export function formatConfigRemarks(
  config: { protocol: string; address: string; port: number; remarks: string; sni?: string },
  style: 'flag-country-protocol' | 'original-with-flag' | 'minimal-flag-protocol' | 'keep-original',
  lang: 'en' | 'fa'
): string {
  const loc = detectLocation(config.address || '', config.sni || '', config.remarks || '');
  
  const countryName = lang === 'en' ? loc.nameEn : loc.nameFa;
  const protocolUpper = (config.protocol || 'VLESS').toUpperCase();
  const portLabel = config.port ? `:${config.port}` : '';
  
  switch (style) {
    case 'flag-country-protocol':
      return `${loc.flag} ${countryName} | ${protocolUpper}${portLabel}`;
    case 'original-with-flag':
      // Prepend flag to original remarks if not already present
      const cleanedOriginal = (config.remarks || '').trim();
      if (cleanedOriginal.startsWith(loc.flag) || /^[^\w\s]{1,4}\s/.test(cleanedOriginal)) {
        return cleanedOriginal; // Avoid double stacking icons/flags if already there
      }
      return `${loc.flag} ${cleanedOriginal}`;
    case 'minimal-flag-protocol':
      return `${loc.flag} [${loc.countryCode}] ${protocolUpper}${portLabel}`;
    case 'keep-original':
    default:
      return config.remarks || 'V2Ray Remote';
  }
}
