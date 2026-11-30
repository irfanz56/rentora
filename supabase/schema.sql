-- ==============================================================================
-- Rentora P2P Rental Marketplace: Supabase Production Schema & RLS Policies
-- ==============================================================================

-- 1. Profiles Table (Extends Supabase auth.users)
create table if not exists public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  email text not null,
  full_name text not null,
  avatar_url text default 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100',
  role text not null check (role in ('RENTER', 'OWNER', 'ADMIN')) default 'RENTER',
  phone text,
  bio text,
  identity_verified boolean default false,
  email_verified boolean default false,
  phone_verified boolean default false,
  stripe_account_id text,
  rating numeric(3,2) default 5.0,
  review_count integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on profiles
alter table public.profiles enable row level security;

-- Profiles RLS Policies:
-- Allow anyone to read basic profile information for equipment listings & reviews
create policy "Public profiles are viewable by everyone"
  on public.profiles
  for select
  using (true);

-- Allow authenticated users to insert their own profile
create policy "Users can insert their own profile"
  on public.profiles
  for insert
  with check (auth.uid() = id);

-- Allow authenticated users to update only their own profile
create policy "Users can update their own profile"
  on public.profiles
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Allow users to delete their own profile
create policy "Users can delete their own profile"
  on public.profiles
  for delete
  using (auth.uid() = id);


-- 2. Automatically sync new users from auth.users to public.profiles
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (
    id,
    email,
    full_name,
    role,
    phone,
    avatar_url,
    email_verified
  )
  values (
    new.id,
    new.email,
    coalesce(
      new.raw_user_meta_data->>'full_name',
      new.raw_user_meta_data->>'name',
      split_part(new.email, '@', 1)
    ),
    coalesce(new.raw_user_meta_data->>'role', 'RENTER'),
    new.raw_user_meta_data->>'phone',
    coalesce(
      new.raw_user_meta_data->>'avatar_url',
      'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'
    ),
    case when new.email_confirmed_at is not null then true else false end
  )
  on conflict (id) do update set
    email = excluded.email,
    email_verified = case when new.email_confirmed_at is not null then true else excluded.email_verified end,
    updated_at = timezone('utc'::text, now());
  return new;
end;
$$ language plpgsql security definer;

-- Trigger execution on auth.users insert
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- 3. Listings Table
create table if not exists public.listings (
  id text primary key,
  title text not null,
  category text not null,
  description text,
  price_per_day numeric(10,2) not null,
  replacement_value numeric(10,2) not null,
  deposit_amount numeric(10,2) not null,
  images text[] default '{}',
  city text not null,
  state text not null,
  owner_id uuid references public.profiles(id) on delete cascade not null,
  available boolean default true,
  rating numeric(3,2) default 5.0,
  review_count integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on listings
alter table public.listings enable row level security;

-- Listings RLS Policies:
-- Anyone can view available listings
create policy "Anyone can view active listings"
  on public.listings
  for select
  using (available = true or auth.uid() = owner_id);

-- Only verified equipment owners can create new listings
create policy "Owners can create listings"
  on public.listings
  for insert
  with check (
    auth.uid() = owner_id
    and exists (
      select 1 from public.profiles
      where id = auth.uid() and (role = 'OWNER' or role = 'ADMIN')
    )
  );

-- Only the equipment owner can update their own listings
create policy "Owners can update their own listings"
  on public.listings
  for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

-- Only the equipment owner can delete their own listings
create policy "Owners can delete their own listings"
  on public.listings
  for delete
  using (auth.uid() = owner_id);


-- 4. Bookings Table (P2P Rental Lifecycles & Security Deposits)
create table if not exists public.bookings (
  id text primary key,
  listing_id text references public.listings(id) on delete cascade not null,
  renter_id uuid references public.profiles(id) on delete cascade not null,
  owner_id uuid references public.profiles(id) on delete cascade not null,
  start_date date not null,
  end_date date not null,
  status text not null check (
    status in ('REQUESTED', 'APPROVED', 'PICKUP_READY', 'ACTIVE', 'RETURNED', 'COMPLETED', 'DISPUTED', 'CANCELLED')
  ) default 'REQUESTED',
  total_price numeric(10,2) not null,
  deposit_hold_amount numeric(10,2) not null,
  deposit_status text not null check (
    deposit_status in ('HELD', 'RELEASED', 'CLAIMED', 'PARTIAL_REFUND')
  ) default 'HELD',
  pickup_handover_photos text[] default '{}',
  return_handover_photos text[] default '{}',
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on bookings
alter table public.bookings enable row level security;

-- Bookings RLS Policies:
-- Only renter, owner, or admin can view the booking details
create policy "Participants can view their bookings"
  on public.bookings
  for select
  using (
    auth.uid() = renter_id
    or auth.uid() = owner_id
    or exists (
      select 1 from public.profiles where id = auth.uid() and role = 'ADMIN'
    )
  );

-- Renters can create a booking request
create policy "Renters can create booking requests"
  on public.bookings
  for insert
  with check (auth.uid() = renter_id);

-- Involved renter or owner can update booking lifecycle
create policy "Involved parties can update booking"
  on public.bookings
  for update
  using (
    auth.uid() = renter_id
    or auth.uid() = owner_id
    or exists (
      select 1 from public.profiles where id = auth.uid() and role = 'ADMIN'
    )
  )
  with check (
    auth.uid() = renter_id
    or auth.uid() = owner_id
    or exists (
      select 1 from public.profiles where id = auth.uid() and role = 'ADMIN'
    )
  );


-- 5. In-App Messaging Table
create table if not exists public.messages (
  id text primary key,
  booking_id text references public.bookings(id) on delete cascade,
  sender_id uuid references public.profiles(id) on delete cascade not null,
  recipient_id uuid references public.profiles(id) on delete cascade not null,
  content text not null,
  read boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on messages
alter table public.messages enable row level security;

-- Messages RLS Policies:
-- Only sender and recipient can read their private conversation
create policy "Users can read their own messages"
  on public.messages
  for select
  using (auth.uid() = sender_id or auth.uid() = recipient_id);

-- Users can send messages where sender_id matches their authenticated id
create policy "Users can send messages"
  on public.messages
  for insert
  with check (auth.uid() = sender_id);
