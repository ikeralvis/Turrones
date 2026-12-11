-- Pega todo esto en Supabase > SQL Editor > Run

create table if not exists people (
  id text primary key,
  name text not null
);
insert into people (id, name) values
  ('iker','Iker'), ('mikel','Mikel'), ('lierni','Lierni'), ('maider','Maider')
on conflict (id) do nothing;

create table if not exists turrones (
  owner text primary key references people(id),
  name text,
  photo text,            -- foto reducida en base64
  updated_at timestamptz default now()
);

create table if not exists votes (
  voter text not null references people(id),
  target text not null references people(id),
  sabor int not null check (sabor between 1 and 5),
  originalidad int not null check (originalidad between 1 and 5),
  crujintuz int not null check (crujintuz between 1 and 5),
  presentacion int not null check (presentacion between 1 and 5),
  navidad int not null check (navidad between 1 and 5),
  updated_at timestamptz default now(),
  primary key (voter, target),
  check (voter <> target)   -- nadie vota el suyo
);

create table if not exists config (
  id int primary key default 1,
  revealed boolean not null default false,
  check (id = 1)
);
insert into config (id, revealed) values (1, false) on conflict (id) do nothing;

-- Solo se puede revelar cuando hay 12 votaciones (4 personas x 3 turrones ajenos)
create or replace function check_reveal() returns trigger as $$
begin
  if new.revealed and not old.revealed then
    if (select count(*) from votes) < 12 then
      raise exception 'Faltan votos para revelar';
    end if;
  end if;
  return new;
end; $$ language plpgsql;

drop trigger if exists trg_check_reveal on config;
create trigger trg_check_reveal before update on config
for each row execute function check_reveal();

-- Permisos: abierto para los amigos (sin login)
alter table people enable row level security;
alter table turrones enable row level security;
alter table votes enable row level security;
alter table config enable row level security;

create policy "people read" on people for select using (true);
create policy "turrones all" on turrones for all using (true) with check (true);
create policy "votes all" on votes for all using (true) with check (true);
create policy "config read" on config for select using (true);
create policy "config update" on config for update using (true) with check (true);
