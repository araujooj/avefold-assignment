import type { mountPlate } from './renderer.ts';
import type { createOverview } from './overview.ts';

export interface Sheet {
  id: string;
  code: string;
  name: string;
  art: string;
}

export interface Preview extends Sheet {
  title: string;
  summary: string;
}

export type Plate = ReturnType<typeof mountPlate>;
export type GetPlate = () => Plate;
export type Overview = ReturnType<typeof createOverview>;
