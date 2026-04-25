-- ============================================================
-- 不動産管理アプリ用テーブルセットアップ
-- Supabase の SQL Editor に貼り付けて実行してください
-- ============================================================

-- ① properties テーブルを作成
CREATE TABLE IF NOT EXISTS properties (
  id         UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id    UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name       TEXT        NOT NULL,
  rent       INTEGER     NOT NULL CHECK (rent > 0),
  area       TEXT        NOT NULL,
  rooms      TEXT        NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ② Row Level Security を有効化
--    （有効化しないとすべてのユーザーが全レコードを操作できてしまう）
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;

-- ③ SELECT ポリシー: 自分が登録した物件のみ取得可能
CREATE POLICY "自分の物件のみ参照可能"
  ON properties
  FOR SELECT
  USING (auth.uid() = user_id);

-- ④ INSERT ポリシー: user_id が自分の UID と一致する場合のみ登録可能
CREATE POLICY "自分の物件のみ登録可能"
  ON properties
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ⑤ UPDATE ポリシー: 既存行が自分のもの、かつ更新後も自分のものである場合のみ変更可能
CREATE POLICY "自分の物件のみ更新可能"
  ON properties
  FOR UPDATE
  USING     (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ⑥ DELETE ポリシー: 自分が登録した物件のみ削除可能
CREATE POLICY "自分の物件のみ削除可能"
  ON properties
  FOR DELETE
  USING (auth.uid() = user_id);
