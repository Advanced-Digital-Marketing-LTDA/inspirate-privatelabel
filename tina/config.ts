import { defineConfig } from 'tinacms';
import { PageCollection } from './collections/page';
import { ConfigCollection } from './collections/config';

try {
  process.loadEnvFile();
} catch {
  // No .env file (CI, Coolify): rely on the process environment.
}

// Tina Cloud edits the branch the site was built from. Coolify injects
// COOLIFY_BRANCH into builds; fall back to main only when nothing is set.
const branch =
  process.env.GITHUB_BRANCH ||
  process.env.COOLIFY_BRANCH ||
  'main';

export default defineConfig({
  branch,
  clientId: process.env.PUBLIC_TINA_CLIENT_ID,
  token: process.env.TINA_TOKEN,
  build: { outputFolder: 'admin', publicFolder: 'public' },
  media: { tina: { mediaRoot: 'uploads', publicFolder: 'public' } },
  schema: { collections: [PageCollection, ConfigCollection] },
});
