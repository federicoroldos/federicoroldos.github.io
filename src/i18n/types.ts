export type Lang = 'en' | 'es';

export interface Job {
  role: string;
  org: string;
  place: string;
  dates: string;
  current: boolean;
  points: string[];
  links?: { label: string; href: string }[];
}

export interface Track {
  id: 'backend' | 'fullstack' | 'devops' | 'it';
  name: string;
  line: string;
  skills: string[];
}

export interface TandemStep {
  title: string;
  text: string;
}

export interface Metric {
  value: string;
  /** numeric target for the counter; omitted when the value is not countable */
  count?: number;
  prefix?: string;
  suffix?: string;
  label: string;
}

export interface Project {
  id: 'asur' | 'clarifi' | 'sofull' | 'selfhosted' | 'site';
  name: string;
  kind: string;
  year: string;
  summary: string;
  details: { title: string; text: string }[];
  facts?: string[];
  links: { label: string; href: string }[];
  note?: string;
}

export interface Dict {
  lang: Lang;
  locale: string;
  meta: { title: string; description: string; ogAlt: string };
  skip: string;
  nav: { work: string; skills: string; tandem: string; projects: string; about: string; contact: string; menu: string; close: string; home: string };
  langSwitch: { label: string; aria: string };
  hero: {
    role: string;
    pitch: string;
    location: string;
    availability: string;
    ctaWork: string;
    ctaCv: string;
    cvMenuTitle: string;
    facts: { label: string; value: string }[];
  };
  work: { title: string; lead: string; now: string; jobs: Job[] };
  skills: { title: string; lead: string; tracks: Track[]; coursework: string };
  tandem: {
    tagline: string;
    role: string;
    status: string;
    playAlt: string;
    webApp: string;
    site: string;
    stepsTitle: string;
    steps: TandemStep[];
    screenAlts: Record<string, string>;
    builtTitle: string;
    built: string[];
    metricsTitle: string;
    metrics: Metric[];
    metricsNote: string;
  };
  projects: { title: string; lead: string; items: Project[]; asurDiagramLabel: string; clarifiLabel: string; sofullAlt: string; dragHint: string };
  about: {
    title: string;
    bio: string;
    factsTitle: string;
    facts: { label: string; value: string }[];
    educationTitle: string;
    education: { school: string; place: string; dates: string; title: string; text: string }[];
    certsTitle: string;
    certs: { name: string; issuer: string; date: string }[];
    languagesTitle: string;
    languages: { name: string; level: string; width: number }[];
  };
  cv: { title: string; lead: string; tracks: { id: string; name: string }[]; pdfIn: Record<Lang, string>; fileNote: string };
  contact: {
    title: string;
    lead: string;
    form: {
      name: string;
      email: string;
      subject: string;
      message: string;
      send: string;
      sending: string;
      sent: string;
      error: string;
      errName: string;
      errEmail: string;
      errMessage: string;
      honey: string;
    };
    direct: string;
  };
  footer: { built: string; source: string; top: string };
  newTab: string;
}
