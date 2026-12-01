'use client';
import { useSyncExternalStore } from 'react';

export type Interest = 'services' | 'velocity';
type State = {
  active: number; explored: boolean; ready: boolean; indexOpen: boolean; caseOpen: boolean; workCase: number; atIndex: boolean; moving: boolean;
  service: string; enquiry: { interest: Interest; topic: string };
};
let state: State = { active: 0, explored: false, ready: false, indexOpen: false, caseOpen: false, workCase: 0, atIndex: false, moving: false, service: 'automation', enquiry: { interest: 'services', topic: '' } };
const subs = new Set<() => void>();
export function setState(patch: Partial<State>) {
  const next = { ...state, ...patch };
  if ((Object.keys(patch) as (keyof State)[]).every(k => next[k] === state[k])) return;
  state = next; subs.forEach(f => f());
}
export const getState = () => state;
export function useStore<T>(pick: (s: State) => T): T {
  return useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f); }, () => pick(state), () => pick(state));
}
