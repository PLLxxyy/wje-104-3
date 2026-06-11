import dayjs from "dayjs";
import { Edit3, Star, Trash2 } from "lucide-react";
import { Artwork } from "../../../types/artwork";
import styles from "./styles.module.css";

interface ArtworkCardProps {
  artwork: Artwork;
  onEdit: (artworkId: string) => void;
  onDelete?: (artworkId: string) => void;
  onFavorite?: (artworkId: string) => void;
}

export const ArtworkCard = ({
  artwork,
  onEdit,
  onDelete,
  onFavorite
}: ArtworkCardProps): JSX.Element => (
  <article className={styles.card}>
    <div className={styles.previewContainer}>
      <button
        className={styles.previewButton}
        type="button"
        onClick={() => onEdit(artwork.id)}
        aria-label={`编辑作品 ${artwork.name}`}
      >
        <img src={artwork.thumbnail} alt={`${artwork.name} 缩略图`} />
      </button>
      {artwork.isFavorite ? (
        <span className={styles.favoriteBadge} aria-label="已收藏">
          <Star size={14} fill="currentColor" aria-hidden="true" />
        </span>
      ) : null}
    </div>
    <div className={styles.body}>
      <div>
        <h3>{artwork.name}</h3>
        <p>{dayjs(artwork.createdAt).format("YYYY-MM-DD HH:mm")}</p>
      </div>
      <div className={styles.actions}>
        {onFavorite ? (
          <button
            className={artwork.isFavorite ? styles.favoriteButtonActive : styles.favoriteButton}
            type="button"
            onClick={() => onFavorite(artwork.id)}
            aria-label={artwork.isFavorite ? "取消收藏" : "收藏"}
          >
            <Star size={16} fill={artwork.isFavorite ? "currentColor" : "none"} aria-hidden="true" />
            {artwork.isFavorite ? "已收藏" : "收藏"}
          </button>
        ) : null}
        <button type="button" onClick={() => onEdit(artwork.id)}>
          <Edit3 size={16} aria-hidden="true" />
          编辑
        </button>
        {onDelete ? (
          <button className={styles.deleteButton} type="button" onClick={() => onDelete(artwork.id)}>
            <Trash2 size={16} aria-hidden="true" />
            删除
          </button>
        ) : null}
      </div>
    </div>
  </article>
);

