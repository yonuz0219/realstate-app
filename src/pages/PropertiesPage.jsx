// 物件一覧画面 — Supabase との CRUD 操作を管理する
import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import {
  fetchProperties,
  createProperty,
  updateProperty,
  deleteProperty,
} from '../services/propertyService'
import PropertyCard from '../components/PropertyCard'
import PropertyForm from '../components/PropertyForm'

export default function PropertiesPage() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  // ---- 物件一覧の状態 ----
  const [properties, setProperties]   = useState([])
  const [fetchLoading, setFetchLoading] = useState(true)
  const [fetchError, setFetchError]     = useState(null)

  // ---- モーダル制御の状態 ----
  // editingProperty が null → 新規登録モード、オブジェクト → 編集モード
  const [isModalOpen, setIsModalOpen]       = useState(false)
  const [editingProperty, setEditingProperty] = useState(null)
  const [saveLoading, setSaveLoading]         = useState(false)
  const [saveError, setSaveError]             = useState(null)

  // ---- 削除確認ダイアログの状態 ----
  const [deletingId, setDeletingId]   = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  // 物件一覧を Supabase から取得する
  const loadProperties = useCallback(async () => {
    setFetchLoading(true)
    setFetchError(null)
    try {
      const data = await fetchProperties()
      setProperties(data)
    } catch (err) {
      setFetchError('物件の取得に失敗しました。')
      console.error(err)
    } finally {
      setFetchLoading(false)
    }
  }, [])

  // マウント時に物件一覧を取得
  useEffect(() => {
    loadProperties()
  }, [loadProperties])

  // ---- ログアウト処理 ----
  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  // ---- 新規登録モーダルを開く ----
  const openAddModal = () => {
    setEditingProperty(null)
    setSaveError(null)
    setIsModalOpen(true)
  }

  // ---- 編集モーダルを開く ----
  const openEditModal = (property) => {
    setEditingProperty(property)
    setSaveError(null)
    setIsModalOpen(true)
  }

  // ---- モーダルを閉じる ----
  const closeModal = () => {
    setIsModalOpen(false)
    setEditingProperty(null)
    setSaveError(null)
  }

  // ---- 保存処理（新規登録 or 更新） ----
  const handleSave = async (formData) => {
    setSaveLoading(true)
    setSaveError(null)
    try {
      if (editingProperty) {
        // 既存物件を更新（user_id はそのまま変えない）
        const updated = await updateProperty(editingProperty.id, formData)
        setProperties((prev) =>
          prev.map((p) => (p.id === updated.id ? updated : p))
        )
      } else {
        // 新規登録: user_id に現在のユーザー ID をセット
        const created = await createProperty({ ...formData, user_id: user.id })
        setProperties((prev) => [created, ...prev])
      }
      closeModal()
    } catch (err) {
      setSaveError('保存に失敗しました。入力内容を確認してください。')
      console.error(err)
    } finally {
      setSaveLoading(false)
    }
  }

  // ---- 削除確認ダイアログを開く ----
  const openDeleteConfirm = (id) => {
    setDeletingId(id)
  }

  // ---- 削除処理 ----
  const handleDelete = async () => {
    if (!deletingId) return
    setDeleteLoading(true)
    try {
      await deleteProperty(deletingId)
      setProperties((prev) => prev.filter((p) => p.id !== deletingId))
    } catch (err) {
      console.error('削除に失敗しました:', err)
    } finally {
      setDeleteLoading(false)
      setDeletingId(null)
    }
  }

  return (
    <div className="properties-page">
      {/* ヘッダー */}
      <header className="page-header">
        <div className="header-inner">
          <h1 className="site-title">不動産管理アプリ</h1>
          <div className="header-right">
            <span className="user-email">{user?.email}</span>
            <button onClick={handleSignOut} className="btn-logout">
              ログアウト
            </button>
          </div>
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="main-content">
        <div className="section-bar">
          <div>
            <h2 className="section-title">物件一覧</h2>
            {!fetchLoading && (
              <p className="property-count">{properties.length} 件の物件</p>
            )}
          </div>
          {/* 新規登録ボタン */}
          <button className="btn-add" onClick={openAddModal}>
            ＋ 物件を追加
          </button>
        </div>

        {/* 取得エラー */}
        {fetchError && (
          <div className="error-message">
            {fetchError}
            <button className="retry-btn" onClick={loadProperties}>再読み込み</button>
          </div>
        )}

        {/* 保存エラー（モーダル外での表示用） */}
        {saveError && <p className="error-message">{saveError}</p>}

        {/* ローディング */}
        {fetchLoading ? (
          <div className="loading-state">
            <p>読み込み中...</p>
          </div>
        ) : properties.length === 0 ? (
          // 物件が 0 件のとき
          <div className="empty-state">
            <p className="empty-icon">🏠</p>
            <p className="empty-text">登録された物件がありません</p>
            <button className="btn-add" onClick={openAddModal}>
              最初の物件を追加する
            </button>
          </div>
        ) : (
          // 物件カード一覧
          <div className="property-grid">
            {properties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                onEdit={openEditModal}
                onDelete={openDeleteConfirm}
              />
            ))}
          </div>
        )}
      </main>

      {/* 新規登録・編集モーダル */}
      {isModalOpen && (
        <PropertyForm
          initialData={editingProperty}
          onSave={handleSave}
          onClose={closeModal}
          loading={saveLoading}
        />
      )}

      {/* 削除確認ダイアログ */}
      {deletingId && (
        <div className="modal-overlay" onClick={() => setDeletingId(null)}>
          <div className="modal-content modal-confirm" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">削除の確認</h2>
            <p className="confirm-text">この物件を削除しますか？この操作は取り消せません。</p>
            <div className="modal-actions">
              <button
                className="btn-secondary"
                onClick={() => setDeletingId(null)}
                disabled={deleteLoading}
              >
                キャンセル
              </button>
              <button
                className="btn-danger"
                onClick={handleDelete}
                disabled={deleteLoading}
              >
                {deleteLoading ? '削除中...' : '削除する'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
