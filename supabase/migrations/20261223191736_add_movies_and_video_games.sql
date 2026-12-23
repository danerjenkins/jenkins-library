-- Movies and video games share library.books with books and board games.
alter table library.books
  add column if not exists platform text null,
  add column if not exists content_rating text null;

alter table library.books
  drop constraint if exists books_media_type_check,
  add constraint books_media_type_check check (
    media_type in ('book', 'board_game', 'movie', 'video_game')
  );

-- Existing columns keep their order; the new ones go last.
create or replace view library.books_with_series
with (security_invoker = true) as
select
  b.id,
  b.title,
  b.author,
  b.genre,
  b.finished,
  b.cover_url,
  b.created_at,
  b.updated_at,
  b.isbn,
  b.read_by_dane,
  b.read_by_emma,
  b.description,
  b.format,
  b.deleted_at,
  b.ownership_status,
  s.id as series_id,
  s.name as series_name,
  bs.series_label,
  bs.series_sort,
  b.most_wanted,
  b.published_year,
  b.cover_drive_file_id,
  b.pages,
  b.library_id,
  b.media_type,
  b.publisher,
  b.min_players,
  b.max_players,
  b.play_time_minutes,
  b.min_age,
  b.complexity,
  b.category,
  b.platform,
  b.content_rating
from library.books b
left join library.book_series bs
  on bs.book_id = b.id
left join library.series s
  on s.id = bs.series_id;

notify pgrst, 'reload schema';
