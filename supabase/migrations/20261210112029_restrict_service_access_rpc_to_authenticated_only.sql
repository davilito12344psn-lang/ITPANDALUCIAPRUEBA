-- The public site serves guest-safe pages directly. The detailed service authorization RPC is authenticated-only.
revoke execute on function public.puede_usar_servicio(text,text) from anon;
grant execute on function public.puede_usar_servicio(text,text) to authenticated, service_role;
