/** One dynamic endpoint answers every island refresh the Tina bridge sends. */
import type { APIRoute } from 'astro';
import { experimental_createIslandRoute } from '@tinacms/astro/experimental';
import { withFreshConfig } from '../../lib/data';
import { islands } from '../../lib/islands';

export const prerender = false;
const renderIsland = experimental_createIslandRoute(islands);
export const ALL: APIRoute = (context) => withFreshConfig(() => renderIsland(context));
