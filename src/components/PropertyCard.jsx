// 物件情報を表示するカードコンポーネント
// 編集・削除ボタンを持ち、親から操作ハンドラを受け取る
export default function PropertyCard({ property, onEdit, onDelete }) {
  const { name, rent, area, rooms } = property

  return (
    <div className="property-card">
      <div className="property-card-header">
        <span className="property-type">{rooms}</span>
      </div>

      <div className="property-card-body">
        <h2 className="property-name">{name}</h2>
        <p className="property-area">
          <span className="label">エリア</span>
          <span>{area}</span>
        </p>
        <p className="property-rooms">
          <span className="label">間取り</span>
          <span>{rooms}</span>
        </p>
      </div>

      <div className="property-card-footer">
        <span className="property-rent">
          月額 <strong>{rent.toLocaleString()}</strong> 円
        </span>
        <div className="card-actions">
          {/* 編集ボタン */}
          <button
            className="btn-edit"
            onClick={() => onEdit(property)}
            aria-label="編集"
          >
            編集
          </button>
          {/* 削除ボタン */}
          <button
            className="btn-delete"
            onClick={() => onDelete(property.id)}
            aria-label="削除"
          >
            削除
          </button>
        </div>
      </div>
    </div>
  )
}
