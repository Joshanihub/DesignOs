import { NextraThemeDocs } from 'nextra-theme-docs'

export default {
  useFlexsearch: true,
  theme: NextraThemeDocs({
    logo: <span>DesignOS Docs</span>,
    logoLink: 'https://designos.app',
    project: {
      link: 'https://github.com/designos/designos',
    },
    docsRepositoryBase: 'https://github.com/designos/designos/tree/main/apps/docs',
    footer: {
      text: 'DesignOS Documentation',
    },
    sidebar: {
      defaultMenuCollapseLevel: 1,
    },
    toc: {
      backToTop: true,
    },
    chat: {
      link: 'https://discord.gg/designos',
    },
    editLink: {
      text: 'Edit this page on GitHub',
    },
    feedback: {
      content: 'Question? Give us feedback →',
    },
  }),
  i18n: [
    {
      locale: 'en-US',
      text: 'English',
    },
  ],
}
