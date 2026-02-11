-- RPC function to increment witness count on activities
create or replace function increment_witness(activity_id uuid)
returns void
language plpgsql
security definer
as $$
begin
  update activities
  set witness_count = witness_count + 1
  where id = activity_id;
end;
$$;

-- RPC function to increment witness count on user profiles
create or replace function increment_user_witness(p_user_id uuid)
returns void
language plpgsql
security definer
as $$
begin
  update profiles
  set witnesses = witnesses + 1
  where id = p_user_id;
end;
$$;
