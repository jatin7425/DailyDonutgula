import type { Config } from 'tailwindcss';
const config: Config = { content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'], theme: { extend: { colors: { ink: '#14231f', muted: '#66716d', paper: '#faf9f6', accent: '#bf5235', sage: '#e7eee9' }, fontFamily: { serif: ['Georgia', 'serif'] } } }, plugins: [] };
export default config;
