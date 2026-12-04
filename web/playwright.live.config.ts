import {defineConfig} from '@playwright/test';
export default defineConfig({
 testDir:'./tests',timeout:45000,workers:1,reporter:'list',
 use:{baseURL:'http://localhost:3000',headless:true,actionTimeout:15000},
});
