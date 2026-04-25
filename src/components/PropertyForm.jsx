// 物件の新規登録・編集に使う共通モーダルフォーム
// initialData が null → 新規登録モード、値あり → 編集モード
import { useState, useEffect } from 'react'

// フォームの初期値（新規登録時の空フォーム）
const EMPTY_FORM = { name: '', rent: '', area: '', rooms: '' }

export default function PropertyForm({ initialData, onSave, onClose, loading }) {
  const [form, setForm] = useState(EMPTY_FORM)

  // 編集モードの場合は既存データをフォームに反映する
  useEffect(() => {
    if (initialData) {
      setForm({
        name:  initialData.name,
        rent:  String(initialData.rent),
        area:  initialData.area,
        rooms: initialData.rooms,
      })
    } else {
      setForm(EMPTY_FORM)
    }
  }, [initialData])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    // rent は数値に変換して渡す
    onSave({
      name:  form.name.trim(),
      rent:  Number(form.rent),
      area:  form.area.trim(),
      rooms: form.rooms.trim(),
    })
  }

  const isEdit = Boolean(initialData)

  return (
    // オーバーレイクリックで閉じる
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        // モーダル本体のクリックはオーバーレイに伝播させない
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2 className="modal-title">{isEdit ? '物件を編集' : '物件を新規登録'}</h2>
          <button className="modal-close" onClick={onClose} aria-label="閉じる">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label htmlFor="name">物件名</label>
            <input
              id="name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              placeholder="例: サンシャインマンション渋谷"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="rent">家賃（円）</label>
            <input
              id="rent"
              name="rent"
              type="number"
              value={form.rent}
              onChange={handleChange}
              placeholder="例: 80000"
              min="1"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="area">エリア名</label>
            <input
              id="area"
              name="area"
              type="text"
              value={form.area}
              onChange={handleChange}
              placeholder="例: 東京都渋谷区"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="rooms">間取り</label>
            <input
              id="rooms"
              name="rooms"
              type="text"
              value={form.rooms}
              onChange={handleChange}
              placeholder="例: 1LDK"
              required
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              キャンセル
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? '保存中...' : isEdit ? '更新する' : '登録する'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
