/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { V2RayParsedConfig } from '../types';

// Safe Base64 decoding Supporting UTF-8 Farsi remarks
export function decodeB64(str: string): string {
  try {
    // Clean string from whitespace or bad characters
    const sanitized = str.replace(/\s/g, '').replace(/-/g, '+').replace(/_/g, '/');
    // Pad base64 if needed
    const padded = sanitized.padEnd(sanitized.length + (4 - sanitized.length % 4) % 4, '=');
    return decodeURIComponent(
      Array.prototype.map.call(atob(padded), (c: string) => {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join('')
    );
  } catch (error) {
    console.error('B64 Decoding error:', error);
    // Fallback simple decode
    try {
      return atob(str);
    } catch {
      return '';
    }
  }
}

// Safe Base64 encoding Supporting UTF-8 Farsi remarks
export function encodeB64(str: string): string {
  try {
    return btoa(
      encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (_, p1) => {
        return String.fromCharCode(parseInt(p1, 16));
      })
    );
  } catch (error) {
    console.error('B64 Encoding error:', error);
    return btoa(str);
  }
}

/**
 * Parses VMess, VLess, and Trojan URIs into a standard config object.
 */
export function parseProxyUri(uri: string): V2RayParsedConfig {
  const trimmed = uri.trim();
  const fallback: V2RayParsedConfig = {
    protocol: 'unknown',
    id: '',
    address: '',
    port: 443,
    remarks: 'Imported Proxy',
    network: 'tcp',
    security: 'none',
    sni: '',
    path: '',
    raw: trimmed,
  };

  if (!trimmed) return fallback;

  try {
    if (trimmed.startsWith('vmess://')) {
      const base64Part = trimmed.substring(8);
      const decodedJsonStr = decodeB64(base64Part);
      if (!decodedJsonStr) return fallback;

      const obj = JSON.parse(decodedJsonStr);
      return {
        protocol: 'vmess',
        id: obj.id || '',
        address: obj.add || '',
        port: Number(obj.port) || 443,
        remarks: obj.ps || 'VMess Proxy',
        network: obj.net || 'tcp',
        security: obj.tls === 'tls' ? 'tls' : 'none',
        sni: obj.sni || obj.host || '',
        path: obj.path || '',
        raw: trimmed,
      };
    } else if (trimmed.startsWith('vless://') || trimmed.startsWith('trojan://')) {
      const protocol = trimmed.startsWith('vless://') ? 'vless' : 'trojan';
      
      // Separate remarks first by splitting at last '#'
      let mainPart = trimmed;
      let remarks = protocol === 'vless' ? 'VLess Proxy' : 'Trojan Proxy';
      
      const hashIndex = trimmed.lastIndexOf('#');
      if (hashIndex !== -1) {
        mainPart = trimmed.substring(0, hashIndex);
        try {
          remarks = decodeURIComponent(trimmed.substring(hashIndex + 1));
        } catch {
          remarks = trimmed.substring(hashIndex + 1);
        }
      }

      // Remove protocol prefix
      const stripped = mainPart.replace(`${protocol}://`, '');
      
      // Find UUID / Password separator
      const atIndex = stripped.indexOf('@');
      if (atIndex === -1) return fallback;

      const id = stripped.substring(0, atIndex);
      const remaining = stripped.substring(atIndex + 1);

      // Parse Port and Host/Address
      let addressWithPort = remaining;
      let queryStr = '';
      
      const questionIndex = remaining.indexOf('?');
      if (questionIndex !== -1) {
        addressWithPort = remaining.substring(0, questionIndex);
        queryStr = remaining.substring(questionIndex + 1);
      }

      let address = addressWithPort;
      let port = 443;
      
      const colonIndex = addressWithPort.lastIndexOf(':');
      if (colonIndex !== -1) {
        address = addressWithPort.substring(0, colonIndex);
        port = Number(addressWithPort.substring(colonIndex + 1)) || 443;
      }

      // Parse Query string parameters
      const urlParams = new URLSearchParams(queryStr);
      const network = urlParams.get('type') || urlParams.get('net') || 'tcp';
      const security = urlParams.get('security') || 'none';
      const sni = urlParams.get('sni') || urlParams.get('peer') || urlParams.get('host') || '';
      const path = urlParams.get('path') || '';

      return {
        protocol,
        id,
        address,
        port,
        remarks,
        network,
        security,
        sni,
        path,
        raw: trimmed,
      };
    }
  } catch (err) {
    console.error('Failed to parse proxy URI:', err);
  }

  return fallback;
}

/**
 * Encodes a standard config object back into VMess, VLess, or Trojan URIs.
 */
export function buildProxyUri(config: V2RayParsedConfig): string {
  try {
    if (config.protocol === 'vmess') {
      const vmessMeta = {
        v: "2",
        ps: config.remarks,
        add: config.address,
        port: Number(config.port),
        id: config.id,
        aid: "0",
        scy: "auto",
        net: config.network,
        type: "none",
        host: config.sni,
        path: config.path,
        tls: config.security === 'tls' ? 'tls' : 'none',
        sni: config.sni,
      };
      const jsonStr = JSON.stringify(vmessMeta, null, 2);
      const base64 = encodeB64(jsonStr);
      return `vmess://${base64}`;
    } else if (config.protocol === 'vless' || config.protocol === 'trojan') {
      const params = new URLSearchParams();
      
      if (config.network && config.network !== 'tcp') {
        params.set('type', config.network);
      }
      if (config.security && config.security !== 'none') {
        params.set('security', config.security);
      }
      if (config.sni) {
        params.set('sni', config.sni);
      }
      if (config.path) {
        params.set('path', config.path);
      }

      const paramString = params.toString();
      const queryPart = paramString ? `?${paramString}` : '';
      const remarksPart = config.remarks ? `#${encodeURIComponent(config.remarks)}` : '';

      return `${config.protocol}://${config.id}@${config.address}:${config.port}${queryPart}${remarksPart}`;
    }
  } catch (err) {
    console.error('Failed to encode configuration to URI:', err);
  }
  return '';
}
