-- С 30 мая 2026 новые проекты Supabase не открывают таблицы через API сами, права нужны явные.
-- Доступ только у сервера (secret key), браузеру таблицы закрыты.
grant usage on schema public to service_role;
grant select, insert, update, delete on table
  public.profiles, public.otp_codes, public.telegram_links,
  public.saved_unis, public.notification_log, public.feedback
  to service_role;
revoke all on table
  public.profiles, public.otp_codes, public.telegram_links,
  public.saved_unis, public.notification_log, public.feedback
  from anon, authenticated;
