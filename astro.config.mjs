import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  // Set SITE_URL to the production Pages URL after its first deployment.
  site: process.env.SITE_URL || undefined,
  output: 'static',
  integrations: [
    starlight({
      title: 'HardFault',
      description: 'Free embedded systems and firmware learning, bit by bit.',
      favicon: '/hardfault-chip.svg',
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/KaranBajaj08/hardfault' }],
      editLink: { baseUrl: 'https://github.com/KaranBajaj08/hardfault/edit/main/' },
      customCss: ['./src/styles/custom.css'],
      components: {
        SiteTitle: './src/components/LessonSidebarToggle.astro',
        PageTitle: './src/components/HomeMasthead.astro',
      },
      sidebar: [
        { label: 'Home', slug: 'index' },
        { label: 'For beginners', items: [
          { label: '1. What is an embedded system?', slug: 'beginners/embedded-systems' },
        ] },
        { label: 'C & C++ fundamentals', items: [
          { label: 'Bit manipulation', slug: 'c-and-cpp/bit-manipulation' },
          { label: 'Arrays and pointers', slug: 'c-and-cpp/arrays-and-pointers' },
          { label: 'Pointer arithmetic', slug: 'c-and-cpp/pointer-arithmetic' },
        ] },
        { label: 'Interactive tools', items: [
          { label: 'Compiler playground', slug: 'c-and-cpp/compiler-playground' },
          { label: 'Memory addressing & alignment', slug: 'c-and-cpp/memory-addressing' },
          { label: 'Mock interview with ChatGPT', slug: 'mock-interview' },
        ] },
      ],
    }),
  ],
});
