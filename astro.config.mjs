import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  // Keep canonical links and sitemap entries on the public domain across deployments.
  site: 'https://learnhardfault.com',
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
        { label: 'C foundations', collapsed: true, items: [
          { label: 'Bit manipulation', slug: 'c-and-cpp/bit-manipulation' },
          { label: 'Arrays and pointers', slug: 'c-and-cpp/arrays-and-pointers' },
          { label: 'Pointer arithmetic', slug: 'c-and-cpp/pointer-arithmetic' },
          { label: 'Strings in C', slug: 'c-and-cpp/strings' },
          { label: '2D arrays and matrices', slug: 'c-and-cpp/matrix' },
          { label: 'Structs', slug: 'c-and-cpp/structs' },
          { label: 'Linked lists', slug: 'c-and-cpp/lists' },
          { label: 'Trees', slug: 'c-and-cpp/trees' },
        ] },
        { label: 'Memory & hardware', collapsed: true, items: [
          { label: 'Function calls & stack frames', slug: 'hardware/frames' },
          { label: 'Boot & startup', slug: 'hardware/boot' },
          { label: 'Registers & peripherals', slug: 'hardware/regs' },
          { label: 'Interrupts', slug: 'hardware/irq' },
          { label: 'Hardware timers', slug: 'hardware/hw-timer' },
        ] },
        { label: 'OS & concurrency', collapsed: true, items: [
          { label: 'FreeRTOS tasks & scheduling', slug: 'concurrency/tasks' },
          { label: 'Queues', slug: 'concurrency/queues' },
          { label: 'Synchronization', slug: 'concurrency/sync' },
          { label: 'Mutexes', slug: 'concurrency/mutex' },
          { label: 'Semaphores', slug: 'concurrency/semaphore' },
          { label: 'Condition variables', slug: 'concurrency/condition-variable' },
          { label: 'Spinlocks', slug: 'concurrency/spinlock' },
          { label: 'Out-of-order execution & memory ordering', slug: 'concurrency/memory-ordering' },
          { label: 'Memory barriers', slug: 'concurrency/memory-barriers' },
          { label: 'Interrupt race conditions', slug: 'concurrency/race' },
          { label: 'Ring buffers', slug: 'concurrency/ring' },
          { label: 'Lock-free SPSC ring buffer', slug: 'concurrency/spsc' },
          { label: 'MPMC ring buffer', slug: 'concurrency/mpmc' },
          { label: 'Publish/subscribe', slug: 'concurrency/pubsub' },
        ] },
        { label: 'Design labs', collapsed: true, items: [
          { label: 'Memory pool allocation', slug: 'labs/allocator' },
          { label: 'Software timers', slug: 'labs/timers' },
          { label: 'Cooperative scheduler', slug: 'labs/scheduler' },
          { label: 'UART packet parser', slug: 'labs/uart' },
          { label: 'memcpy in C', slug: 'labs/write-memcpy' },
          { label: 'memmove in C', slug: 'labs/write-memmove' },
          { label: 'atoi in C', slug: 'labs/write-atoi' },
        ] },
        { label: 'Protocols', collapsed: true, items: [
          { label: 'I²C (I2C)', slug: 'protocols/i2c' },
          { label: 'SPI', slug: 'protocols/spi' },
          { label: 'UART', slug: 'protocols/uart-protocol' },
          { label: 'I²C, SPI and UART comparison', slug: 'protocols/choose-protocol' },
        ] },
        { label: 'ARM Cortex-M', collapsed: true, items: [
          { label: 'Cortex-M programmer’s model', slug: 'cortex-m/cortex-registers' },
          { label: 'Cortex-M memory map', slug: 'cortex-m/cortex-memory' },
          { label: 'Vector table, exceptions & NVIC', slug: 'cortex-m/cortex-exceptions' },
          { label: 'Interrupt service routines', slug: 'cortex-m/write-isr' },
        ] },
        { label: 'Assembly basics', collapsed: true, items: [
          { label: 'Thumb assembly', slug: 'assembly/thumb-basics' },
          { label: 'Branches & loops', slug: 'assembly/assembly-branches' },
          { label: 'Function calls & returns in assembly', slug: 'assembly/assembly-calls' },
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
