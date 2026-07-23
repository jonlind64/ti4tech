export interface FactionOption {
  id: string;
  name: string;
}

/** Base Game factions represented by the bundled Base Game source data. */
export const FACTIONS: FactionOption[] = [
  ['arborec', 'The Arborec'],
  ['barony-of-letnev', 'Barony of Letnev'],
  ['clan-of-saar', 'Clan of Saar'],
  ['embers-of-muaat', 'Embers of Muaat'],
  ['emirates-of-hacan', 'Emirates of Hacan'],
  ['federation-of-sol', 'Federation of Sol'],
  ['ghosts-of-creuss', 'Ghosts of Creuss'],
  ['l1z1x-mindnet', 'L1Z1X Mindnet'],
  ['mentak-coalition', 'Mentak Coalition'],
  ['naalu-collective', 'Naalu Collective'],
  ['nekro-virus', 'Nekro Virus'],
  ['sardakk-norr', "Sardakk N'orr"],
  ['universities-of-jol-nar', 'Universities of Jol-Nar'],
  ['winnu', 'The Winnu'],
  ['xxcha-kingdom', 'Xxcha Kingdom'],
  ['yin-brotherhood', 'Yin Brotherhood'],
  ['yssaril-tribes', 'Yssaril Tribes'],
].map(([id, name]) => ({ id, name }));

export const factionName = (id: string | null) =>
  FACTIONS.find((faction) => faction.id === id)?.name ?? id ?? 'Generic technologies only';
