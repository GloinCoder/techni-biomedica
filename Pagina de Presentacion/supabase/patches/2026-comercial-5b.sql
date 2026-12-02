-- Fase 5B: CRM follow-ups + ciudad en accounts
-- Idempotente.

alter table public.accounts
  add column if not exists city text;

alter table public.opportunities
  add column if not exists next_followup_date date;

create index if not exists opportunities_next_followup_idx
  on public.opportunities (next_followup_date);

create index if not exists opportunities_stage_idx
  on public.opportunities (stage);

create index if not exists quotes_share_token_idx
  on public.quotes (share_token);

create index if not exists quotes_viewed_at_idx
  on public.quotes (viewed_at);

-- Normalizar etapas legacy hacia el Kanban 5B
update public.opportunities set stage = 'prospecto' where stage in ('lead', 'prospect');
update public.opportunities set stage = 'ganado' where stage in ('ganada', 'won', 'cerrada');
update public.opportunities set stage = 'perdido' where stage in ('perdida', 'lost');
update public.opportunities set stage = 'cotizado' where stage in ('propuesta', 'quoted');

-- Estados de quotes hacia español operativo
update public.quotes set status = 'borrador' where status = 'draft';
update public.quotes set status = 'enviado' where status in ('sent', 'enviada');
update public.quotes set status = 'visto' where status in ('viewed', 'vista');
update public.quotes set status = 'aceptado' where status in ('accepted', 'aceptada');
update public.quotes set status = 'vencido' where status in ('expired', 'vencida');
