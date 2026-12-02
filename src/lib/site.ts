/** Search engines are kept out until PUBLIC_ALLOW_INDEXING=true is set at build time. */
export const allowIndexing = import.meta.env.PUBLIC_ALLOW_INDEXING === 'true';
