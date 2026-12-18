import type { APIRoute } from 'astro';
import { companyDrawing, companyIds } from '../../lib/figures';

export const getStaticPaths = () => companyIds.map((id) => ({ params: { id } }));

export const GET: APIRoute = ({ params }) =>
  new Response(companyDrawing(params.id!), {
    headers: { 'Content-Type': 'image/svg+xml' },
  });
