import rawFactions from './base-game-factions.json';
import type { FactionSetup } from '../types';

export interface FactionOption {
  id: string;
  name: string;
}

/** Base Game factions represented by the bundled Base Game source data. */
export const BASE_GAME_FACTIONS = rawFactions as FactionSetup[];
export const FACTIONS: FactionOption[] = BASE_GAME_FACTIONS.map(({ id, name }) => ({ id, name }));

export const factionName = (id: string | null) =>
  FACTIONS.find((faction) => faction.id === id)?.name ?? id ?? 'Generic technologies only';

export const factionSetup = (id: string | null) => BASE_GAME_FACTIONS.find((faction) => faction.id === id) ?? null;
