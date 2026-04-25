// Supabase の properties テーブルに対する CRUD 操作
// RLS が有効なので、すべての操作は自動的にログインユーザーの物件のみに絞り込まれる
import { supabase } from '../lib/supabase'

/**
 * 物件一覧を取得する（SELECT）
 * 登録日時の降順で返す
 */
export async function fetchProperties() {
  const { data, error } = await supabase
    .from('properties')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

/**
 * 物件を新規登録する（INSERT）
 * user_id は呼び出し元で現在のユーザー ID を渡す
 * @param {{ user_id: string, name: string, rent: number, area: string, rooms: string }} property
 */
export async function createProperty(property) {
  const { data, error } = await supabase
    .from('properties')
    .insert(property)
    .select()
    .single()

  if (error) throw error
  return data
}

/**
 * 物件情報を更新する（UPDATE）
 * RLS により自分の物件以外は更新できない
 * @param {string} id - 更新対象の物件 ID
 * @param {{ name?: string, rent?: number, area?: string, rooms?: string }} updates
 */
export async function updateProperty(id, updates) {
  const { data, error } = await supabase
    .from('properties')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}

/**
 * 物件を削除する（DELETE）
 * RLS により自分の物件以外は削除できない
 * @param {string} id - 削除対象の物件 ID
 */
export async function deleteProperty(id) {
  const { error } = await supabase
    .from('properties')
    .delete()
    .eq('id', id)

  if (error) throw error
}
