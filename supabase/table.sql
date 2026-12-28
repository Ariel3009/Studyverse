create table public.studyverse(user_id uuid primary key references auth.users on delete cascade, data jsonb not null);
alter table public.studyverse enable row level security;
create policy "moi seul" on public.studyverse for all to authenticated using (auth.uid()=user_id) with check (auth.uid()=user_id);
