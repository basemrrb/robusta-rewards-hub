DO $migration$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgrelid = 'auth.users'::regclass
      AND tgname = 'on_auth_user_created'
      AND NOT tgisinternal
  ) THEN
    IF NOT EXISTS (
      SELECT 1 FROM pg_trigger
      WHERE tgrelid = 'auth.users'::regclass
        AND tgname = 'on_auth_user_created'
        AND tgfoid = 'public.handle_new_user()'::regprocedure
        AND tgtype = 5
        AND tgnargs = 0
        AND tgqual IS NULL
        AND tgenabled IN ('O','A')
    ) THEN
      RAISE EXCEPTION 'Existing signup trigger differs or is disabled; inspect before replacing';
    END IF;
  ELSE
    IF EXISTS (
      SELECT 1 FROM pg_trigger
      WHERE tgrelid = 'auth.users'::regclass
        AND tgfoid = 'public.handle_new_user()'::regprocedure
        AND NOT tgisinternal
    ) THEN
      RAISE EXCEPTION 'Another signup trigger already calls handle_new_user; inspect to avoid duplicates';
    END IF;
    CREATE TRIGGER on_auth_user_created
      AFTER INSERT ON auth.users
      FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
  END IF;
END
$migration$;

INSERT INTO public.settings (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.rewards
  (id, name, description, kind, points_cost, discount_value, validity_days, active)
VALUES
  ('53544700-0000-4000-8000-000000000001', '[STAGING TEST] قهوة مجانية', 'مكافأة وهمية لاختبار منتج مجاني؛ ليست عرضاً تجارياً.', 'free_product', 50, NULL, 30, true),
  ('53544700-0000-4000-8000-000000000002', '[STAGING TEST] خصم 10%', 'مكافأة وهمية لاختبار الخصم النسبي؛ ليست عرضاً تجارياً.', 'percentage', 75, 10, 30, true),
  ('53544700-0000-4000-8000-000000000003', '[STAGING TEST] خصم 10 شيكل', 'مكافأة وهمية لاختبار الخصم الثابت؛ ليست عرضاً تجارياً.', 'fixed', 100, 10, 30, true)
ON CONFLICT (id) DO NOTHING;