/**
 * Data loaders over the generated Tina client. Results go through
 * requestWithMetadata() so the editor overlay and tinaField() metadata flow in
 * when a page renders inside the Tina admin iframe.
 */
import { AsyncLocalStorage } from 'node:async_hooks';
import { requestWithMetadata } from '@tinacms/astro/data';
import client from '../../tina/__generated__/client';

// Slugs reach the /tina-island endpoint from the URL: never let one leave the content directory.
const assertSafePath = (value: string) => {
  if (value.includes('..') || value.includes('\\') || value.startsWith('/')) {
    throw new Error(`Unsafe content path: ${value}`);
  }
};

const fetchConfig = () => requestWithMetadata(client.queries.config({ relativePath: 'config.json' }));
type ConfigCache = { value?: ReturnType<typeof fetchConfig> };
const buildConfigCache: ConfigCache = {};
const requestConfigCache = new AsyncLocalStorage<ConfigCache>();

/** Give an island render and its nested loaders a fresh, isolated config cache. */
export function withFreshConfig<T>(render: () => T): T {
  return requestConfigCache.run({}, render);
}

export function getConfig() {
  const cache = requestConfigCache.getStore() ?? buildConfigCache;
  cache.value ??= fetchConfig();
  return cache.value;
}

export const getPage = (slug: string) => {
  assertSafePath(slug);
  return requestWithMetadata(client.queries.page({ relativePath: `${slug}.json` }), { priority: 'primary' });
};

export async function listPages() {
  const result = await client.queries.pageConnection();
  return (result.data.pageConnection.edges ?? []).flatMap((edge) => (edge?.node ? [edge.node] : []));
}

export type CmsPage = NonNullable<Awaited<ReturnType<typeof getPage>>['data']['page']>;
export type CmsConfig = NonNullable<Awaited<ReturnType<typeof getConfig>>['data']['config']>;
export type CmsBlock = NonNullable<NonNullable<CmsPage['blocks']>[number]>;
