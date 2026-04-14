import { defineConfig } from 'umi';

export default defineConfig({
  npmClient: 'npm',

  routes: [
    { path: '/', component: '@/pages/index' },
    { path: '/TH06', component: '@/pages/TH06/index' },
    { path: '/TH07', component: '@/pages/TH07/index' },
  ],

  fastRefresh: true,
});