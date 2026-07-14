// Resolve a raw scenario (content/scenarios/*.json, all text as locale keys)
// into a plain, fully-localised object the client sim can render directly.
// Done at build time so the shipped island stays tiny and carries no lookups.
import { t, tree } from './i18n';

export interface RawScenario {
  id: string;
  titleKey: string;
  hotspot: { x: number; y: number; scale: number; labelKey: string };
  art: string;
  brand?: string;
  loginTarget?: string;
  steps: any[];
  redFlags: { id: string; titleKey: string; whyKey: string; ruleKey: string }[];
  reveal?: { resourceSet: string; summaryKey?: string };
}

// public/foo -> /foo  (art paths in the manifest keep the public/ prefix)
export const assetUrl = (p: string) => '/' + p.replace(/^public\//, '');

export function buildSim(s: RawScenario, lang: string) {
  const steps = s.steps.map((st) => ({
    type: st.type,
    from: st.from ?? null,
    screen: st.screen ?? null,
    flag: st.flag ?? null,
    id: st.id ?? null,
    text: st.textKey ? t(lang, st.textKey) : null,
    options: (st.options ?? []).map((o: any) => ({
      text: t(lang, o.textKey),
      next: o.next,
      flag: o.flag ?? null,
    })),
    // resolve reveal here too if it's a step
    resourceSet: st.resourceSet ?? null,
  }));

  const redFlags = s.redFlags.map((f) => ({
    id: f.id,
    title: t(lang, f.titleKey),
    why: t(lang, f.whyKey),
    rule: t(lang, f.ruleKey),
  }));

  const resourceSet = s.reveal?.resourceSet ?? steps.find((x) => x.type === 'reveal')?.resourceSet ?? 'banking';
  const res = tree(lang, `resources.${resourceSet}`);
  const { heading, ...items } = res;

  return {
    id: s.id,
    title: t(lang, s.titleKey),
    brand: s.brand ?? null,
    loginTarget: s.loginTarget ?? null,
    simLabel: t(lang, 'site.simLabel'),
    steps,
    redFlags,
    reveal: {
      summary: s.reveal?.summaryKey ? t(lang, s.reveal.summaryKey) : '',
      heading: heading ?? '',
      items: Object.values(items) as string[],
    },
    ui: {
      start: t(lang, 'site.start'),
      next: t(lang, 'site.next'),
      back: t(lang, 'site.back'),
      close: t(lang, 'site.close'),
      share: t(lang, 'site.shareFamily'),
      shareTitle: t(lang, 'site.name'),
      shareText: t(lang, 'site.shareText'),
      copied: t(lang, 'site.copied'),
      // phone-simulator app-UI chrome (fictional app patterns, never real brands)
      online: t(lang, 'sim.online'),
      unknownSource: t(lang, 'sim.unknownSource'),
      install: t(lang, 'sim.install'),
      cancel: t(lang, 'sim.cancel'),
      allow: t(lang, 'sim.allow'),
      deny: t(lang, 'sim.deny'),
      login: t(lang, 'sim.login'),
      userId: t(lang, 'sim.userId'),
      password: t(lang, 'sim.password'),
      verify: t(lang, 'sim.verify'),
      permSms: t(lang, 'sim.permSms'),
      permScreen: t(lang, 'sim.permScreen'),
      feelsWrong: t(lang, 'sim.feelsWrong'),
      // Shown in the reveal only when the user reached it by a positive route
      // (spotting the scam and stopping) — congratulate + motivate.
      wellDoneTitle: t(lang, 'sim.wellDone.title'),
      wellDoneBody: t(lang, 'sim.wellDone.body'),
    },
  };
}

export type SimData = ReturnType<typeof buildSim>;
