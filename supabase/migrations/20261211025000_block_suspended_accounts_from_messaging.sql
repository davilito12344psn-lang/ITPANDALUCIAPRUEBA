-- Apply the same restrictive suspension gate to every messaging surface.
-- This blocks both reads and writes for suspended authenticated accounts.
CREATE POLICY account_suspension_gate
ON public.expediente_mensajes
AS RESTRICTIVE
FOR ALL
TO authenticated
USING (NOT private.mi_cuenta_suspendida())
WITH CHECK (NOT private.mi_cuenta_suspendida());

CREATE POLICY account_suspension_gate
ON public.priority_conversations
AS RESTRICTIVE
FOR ALL
TO authenticated
USING (NOT private.mi_cuenta_suspendida())
WITH CHECK (NOT private.mi_cuenta_suspendida());

CREATE POLICY account_suspension_gate
ON public.priority_messages
AS RESTRICTIVE
FOR ALL
TO authenticated
USING (NOT private.mi_cuenta_suspendida())
WITH CHECK (NOT private.mi_cuenta_suspendida());
