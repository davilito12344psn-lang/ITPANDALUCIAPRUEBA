-- The legacy history RPC is superseded by mis_compras_modulos(). Keep it non-executable.
revoke all on function public.mis_solicitudes_compra_modulo() from public, anon, authenticated;
