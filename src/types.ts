/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ExtractedIP {
  id: string;
  ip: string;
  version: 'IPv4' | 'IPv6';
  classification: 'Public' | 'Private';
  timestamp: string;
}

export interface DNSRecord {
  name: string;
  type: string;
  ttl: number;
  data: string;
}

export interface DNSProviderResult {
  provider: 'Cloudflare (1.1.1.1)' | 'Google (8.8.8.8)';
  latency: number | null;
  records: DNSRecord[];
  loading: boolean;
  error: string | null;
}

export interface V2RayParsedConfig {
  protocol: 'vmess' | 'vless' | 'trojan' | 'unknown';
  id: string; // uuid or username
  address: string;
  port: number;
  remarks: string; // alias/ps
  network: string; // tcp, ws, grpc etc.
  security: string; // tls, none, xtls etc.
  sni: string;
  path: string;
  raw: string;
}

export interface HistoryItem {
  id: string;
  type: 'extract' | 'dns' | 'v2ray' | 'bulk';
  title: string;
  titleFa: string;
  description: string;
  descriptionFa: string;
  timestamp: string;
  payloadCount?: number;
}

export interface RecentActivity {
  target: string;
  action: string;
  actionFa: string;
  time: string;
  status: 'success' | 'blocked' | 'warning';
}

export interface MetricData {
  timeLabel: string;
  value: number;
}
