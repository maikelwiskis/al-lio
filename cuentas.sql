-- Apartado «Cuentas» (gastos entre colegas). Pegar entero en Supabase > SQL Editor y pulsar Run.
-- Se puede ejecutar más de una vez sin romper nada.

-- 1) Gastos: cada gasto es una fila. Solo lo ven quien lo apuntó, quien pagó y los que están dentro.
create table if not exists public.gastos (
  id uuid primary key default gen_random_uuid(),
  creado timestamptz not null default now(),
  autor uuid not null default auth.uid() references auth.users(id) on delete cascade,
  pagador uuid not null references auth.users(id) on delete cascade,
  concepto text not null check (char_length(concepto) between 1 and 80),
  modo text not null default 'igual' check (modo in ('igual','desigual')),
  total numeric(10,2) not null default 0 check (total >= 0),
  miembros uuid[] not null,
  partes jsonb not null default '{}'::jsonb,   -- { id de usuario: lo que le debe al que pagó }
  recibo text                                   -- ruta de la foto en el bucket «recibos»
);
alter table public.gastos enable row level security;

drop policy if exists gastos_ver on public.gastos;
create policy gastos_ver on public.gastos for select to authenticated
  using (auth.uid() = autor or auth.uid() = pagador or auth.uid() = any (miembros));

drop policy if exists gastos_crear on public.gastos;
create policy gastos_crear on public.gastos for insert to authenticated
  with check (autor = auth.uid() and (pagador = auth.uid() or auth.uid() = any (miembros)));

drop policy if exists gastos_cambiar on public.gastos;
create policy gastos_cambiar on public.gastos for update to authenticated
  using (auth.uid() = autor or auth.uid() = pagador)
  with check (auth.uid() = autor or auth.uid() = pagador);

drop policy if exists gastos_borrar on public.gastos;
create policy gastos_borrar on public.gastos for delete to authenticated
  using (auth.uid() = autor or auth.uid() = pagador);

-- 2) Pagos: cuando alguien pulsa «Pagado». Solo los ven los dos implicados.
create table if not exists public.gastos_pagos (
  id uuid primary key default gen_random_uuid(),
  creado timestamptz not null default now(),
  autor uuid not null default auth.uid() references auth.users(id) on delete cascade,
  de uuid not null references auth.users(id) on delete cascade,   -- quien paga
  a uuid not null references auth.users(id) on delete cascade,    -- quien cobra
  importe numeric(10,2) not null check (importe > 0),
  check (de <> a)
);
alter table public.gastos_pagos enable row level security;

drop policy if exists gastos_pagos_ver on public.gastos_pagos;
create policy gastos_pagos_ver on public.gastos_pagos for select to authenticated
  using (auth.uid() = de or auth.uid() = a);

drop policy if exists gastos_pagos_crear on public.gastos_pagos;
create policy gastos_pagos_crear on public.gastos_pagos for insert to authenticated
  with check (autor = auth.uid() and (auth.uid() = de or auth.uid() = a));

drop policy if exists gastos_pagos_borrar on public.gastos_pagos;
create policy gastos_pagos_borrar on public.gastos_pagos for delete to authenticated
  using (auth.uid() = de or auth.uid() = a);   -- cualquiera de los dos puede deshacer un «Pagado»

-- 3) Fotos de los recibos: carpeta privada. Cada uno sube a su carpeta; la ven los que están en ese gasto.
insert into storage.buckets (id, name, public) values ('recibos', 'recibos', false)
  on conflict (id) do nothing;

drop policy if exists recibos_subir on storage.objects;
create policy recibos_subir on storage.objects for insert to authenticated
  with check (bucket_id = 'recibos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists recibos_ver on storage.objects;
create policy recibos_ver on storage.objects for select to authenticated
  using (bucket_id = 'recibos' and (
    (storage.foldername(name))[1] = auth.uid()::text
    or exists (select 1 from public.gastos g where g.recibo = name
               and (auth.uid() = g.autor or auth.uid() = g.pagador or auth.uid() = any (g.miembros)))
  ));

drop policy if exists recibos_borrar on storage.objects;
create policy recibos_borrar on storage.objects for delete to authenticated
  using (bucket_id = 'recibos' and (storage.foldername(name))[1] = auth.uid()::text);

-- 4) Aviso al móvil al crear un gasto: mismo disparador que bebidas, likes y comentarios.
--    (La función edge «avisos» tiene que tener el caso tipo === "gastos".) Esta línea solo se ejecuta una vez.
-- create trigger gastos_avisar after insert on public.gastos for each row execute function public.avisar();

-- 5) Tope de la carpeta de recibos: solo JPG de 5 MB como máximo.
update storage.buckets set file_size_limit = 5242880, allowed_mime_types = array['image/jpeg'] where id = 'recibos';
