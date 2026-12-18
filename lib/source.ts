import { createElement } from 'react';
import { llms, loader, type LoaderPlugin } from 'fumadocs-core/source';
import { lucideIconsPlugin } from 'fumadocs-core/source/lucide-icons';
import { appName, docsContentRoute, docsRoute, getPageMarkdownUrl } from './shared';
import { defineDocs } from 'fumadocs-mdx/macro';
import { applyMdxPreset } from 'fumadocs-mdx/config';
import { remarkStructureDefaultOptions } from 'fumadocs-core/mdx-plugins';

// `<ForAgents note="…" />` is for agents only: the site renders nothing for it and the page's Markdown keeps it,
// but search would index it as written, note included. Leave it out of the search records.
const isForAgents = (node: { type: string; name?: string | null }) =>
  (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') && node.name === 'ForAgents';

const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    mdxOptions: applyMdxPreset({
      remarkStructureOptions: {
        types: (node) => remarkStructureDefaultOptions.types.includes(node.type) && !isForAgents(node),
      },
    }),
  },
});

const stackSectionDir = '(stack)';

export function getPageMeta(page: { path: string; slugs: string[]; url: string; data: { title: string; description?: string } }) {
  const isHome = page.slugs.length === 0;
  const sectionDir = page.path.split('/')[0];
  const sectionTitle = docs.getMeta(`${sectionDir}/meta.json`)?.title;
  const isSubSection = Boolean(sectionTitle && sectionDir !== stackSectionDir);

  // Each project's landing page is titled "Overview" in the sidebar; for browser
  // tabs and social link previews, show the project (or site) name instead.
  const isSectionOverview = !isHome && page.data.title === 'Overview' && isSubSection;

  const displayTitle = isHome
    ? appName
    : isSectionOverview
      ? sectionTitle!
      : page.data.title;

  const sectionLabel = isHome || isSectionOverview ? undefined : sectionTitle;

  const fullTitle = isHome
    ? appName
    : isSubSection && !isSectionOverview
      ? `${displayTitle} · ${sectionTitle} · ${appName}`
      : `${displayTitle} · ${appName}`;

  const pageTitle = isHome
    ? { absolute: appName }
    : isSubSection && !isSectionOverview
      ? `${displayTitle} · ${sectionTitle}`
      : displayTitle;

  return {
    isHome,
    displayTitle,
    sectionLabel,
    fullTitle,
    pageTitle,
    description: page.data.description,
  };
}

// Command pages are named after the command they document (`lc init`, …), so the
// navigation shows those names as code: monospace, and clear of the interface's small capitals.
const commandNamesAsCode: LoaderPlugin = {
  name: 'command-names-as-code',
  transformPageTree: {
    file(node, filePath) {
      if (!filePath?.startsWith('lightcone-cli/commands/')) return node;
      return { ...node, name: createElement('code', { key: 'name' }, node.name) };
    },
  },
};

// See https://fumadocs.dev/docs/headless/source-api for more info
export const source = loader({
  baseUrl: docsRoute,
  source: docs.toFumadocsSource(),
  // Resolves `icon` names in frontmatter and meta.json, such as each project's icon in the selector.
  plugins: [lucideIconsPlugin(), commandNamesAsCode],
});

export const docsLlms = llms(source, {
  renderPage: async (page) => `# ${page.data.title} (${page.url})

${await page.data.getText('processed')}`,
});

// For llms.txt: the same pages, linked to their Markdown, for agents that don't ask for Markdown.
export const markdownLlms = llms(
  loader({
    baseUrl: docsContentRoute,
    source: docs.toFumadocsSource(),
    url: (slugs) => getPageMarkdownUrl({ slugs }).url,
  }),
);
