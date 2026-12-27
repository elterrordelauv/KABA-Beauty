-- Ofertas, etiquetas y colores o variantes. Solo agrega columnas opcionales:
-- los productos que ya existen quedan igual.
alter table public.products
  -- Precio normal, cuando "price" es un precio de oferta.
  add column if not exists compare_at_price integer check (compare_at_price > 0),
  add column if not exists label text check (label in ('nuevo', 'ultimas')),
  -- Los colores de un mismo producto comparten este valor: el id del primero.
  add column if not exists variant_group uuid,
  add column if not exists variant_name text,
  add column if not exists variant_color text
    check (variant_color ~ '^#[0-9a-fA-F]{6}$');

-- Avisa a la API de Supabase que hay columnas nuevas.
notify pgrst, 'reload schema';
