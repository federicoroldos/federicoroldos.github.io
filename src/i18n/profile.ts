/** Facts and URLs that are identical in every language. Copy lives in en.ts / es.ts. */
export const profile = {
  name: 'Federico Roldós',
  email: 'federicoroldos1@gmail.com',
  linkedin: 'https://www.linkedin.com/in/federicoroldos/',
  github: 'https://github.com/federicoroldos',
  site: 'https://federicoroldos.github.io',
  tandem: {
    site: 'https://tandemapp.uy',
    webApp: 'https://tandemapp.uy/app',
    play: 'https://play.google.com/store/apps/details?id=uy.tandem',
  },
  repos: {
    clarifi: 'https://github.com/federicoroldos/clarifi',
    sofull: 'https://github.com/federicoroldos/sofull-site',
    site: 'https://github.com/federicoroldos/federicoroldos.github.io',
  },
  sofullLive: 'https://sofull.site',
  formEndpoint: 'https://formsubmit.co/ajax/federicoroldos1@gmail.com',
} as const;

/** CV file names in /public/cv, by track and language. */
export const cvFiles = {
  backend: { en: 'Federico_Roldos_CV_Backend_EN.pdf', es: 'Federico_Roldos_CV_Backend_ES.pdf' },
  devops: { en: 'Federico_Roldos_CV_DevOps_EN.pdf', es: 'Federico_Roldos_CV_DevOps_ES.pdf' },
  fullstack: { en: 'Federico_Roldos_CV_FullStack_EN.pdf', es: 'Federico_Roldos_CV_FullStack_ES.pdf' },
  it: { en: 'Federico_Roldos_CV_DataCenter_EN.pdf', es: 'Federico_Roldos_CV_DataCenter_ES.pdf' },
} as const;

/** Stack tickers in "What I do" (proper nouns, not translated). */
export const tickers = [
  ['Java', 'Spring Boot', 'Python', 'FastAPI', 'Next.js', 'React', 'Kotlin', 'Docker'],
  ['Linux', 'GitHub Actions', 'Proxmox', 'PostgreSQL', 'TypeScript', 'Cloudflare Tunnel', 'Zabbix', 'Tailscale'],
] as const;

/** Tandem phone screens in display order, grouped by the step they illustrate. */
export const tandemScreens = [
  { key: 'app-buses', step: 0, localized: false },
  { key: 'app-viaje', step: 1, localized: true },
  { key: 'app-ruta', step: 1, localized: true },
  { key: 'app-guia', step: 2, localized: true },
  { key: 'app-recorrido', step: 3, localized: true },
  { key: 'app-linea', step: 3, localized: true },
  { key: 'app-parada', step: 3, localized: true },
  { key: 'app-stm', step: 4, localized: true },
  { key: 'app-recarga', step: 4, localized: true },
] as const;

export const watchScreens = ['app-relojparada', 'app-relojbajar'] as const;
