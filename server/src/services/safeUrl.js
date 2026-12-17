import { lookup } from 'node:dns/promises';
import { BlockList, isIP } from 'node:net';

// blocks private addresses so users cannot make our server call internal systems (SSRF)
const blocked = new BlockList();
[['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16],
 ['172.16.0.0', 12], ['192.168.0.0', 16]].forEach(([ip, bits]) => blocked.addSubnet(ip, bits));

export const isPrivate = (ip) =>
  isIP(ip) === 4 ? blocked.check(ip) : !/^[23]/.test(ip); // IPv6: allow public range only

export async function assertSafeUrl(value) {
  const fail = () => Object.assign(new Error('Enter a public http or https URL'), { status: 400 });
  let url, addresses;
  try {
    url = new URL(value);
    addresses = await lookup(url.hostname.replace(/[[\]]/g, ''), { all: true });
  } catch { throw fail(); }
  if (!['http:', 'https:'].includes(url.protocol) || addresses.some((a) => isPrivate(a.address))) throw fail();
}
