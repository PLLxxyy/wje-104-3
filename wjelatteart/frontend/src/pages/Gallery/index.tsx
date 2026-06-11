import dayjs from "dayjs";
import { ArrowLeft, Filter, SortAsc } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArtworkCard } from "../../components/common/ArtworkCard";
import { ConfirmDialog } from "../../components/common/ConfirmDialog";
import { ThemeToggle } from "../../components/common/ThemeToggle";
import { GALLERY_FILTER, GALLERY_SORT, ROUTES, UI_TEXT } from "../../constants/app";
import { useArtworkStore } from "../../stores/useArtworkStore";
import { Artwork } from "../../types/artwork";
import styles from "./styles.module.css";

type GalleryFilter = (typeof GALLERY_FILTER)[keyof typeof GALLERY_FILTER];
type GallerySort = (typeof GALLERY_SORT)[keyof typeof GALLERY_SORT];

const sortComparators: Record<GallerySort, (left: Artwork, right: Artwork) => number> = {
  [GALLERY_SORT.updatedAt]: (left, right) =>
    dayjs(right.updatedAt).valueOf() - dayjs(left.updatedAt).valueOf(),
  [GALLERY_SORT.createdAt]: (left, right) =>
    dayjs(right.createdAt).valueOf() - dayjs(left.createdAt).valueOf(),
  [GALLERY_SORT.favoriteFirst]: (left, right) => {
    if (left.isFavorite !== right.isFavorite) {
      return left.isFavorite ? -1 : 1;
    }
    return dayjs(right.updatedAt).valueOf() - dayjs(left.updatedAt).valueOf();
  }
};

const filterPredicates: Record<GalleryFilter, (artwork: Artwork) => boolean> = {
  [GALLERY_FILTER.all]: () => true,
  [GALLERY_FILTER.favorites]: (artwork) => artwork.isFavorite,
  [GALLERY_FILTER.nonFavorites]: (artwork) => !artwork.isFavorite
};

export const Gallery = (): JSX.Element => {
  const navigate = useNavigate();
  const artworks = useArtworkStore((state) => state.artworks);
  const deleteArtwork = useArtworkStore((state) => state.deleteArtwork);
  const toggleFavorite = useArtworkStore((state) => state.toggleFavorite);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | undefined>();
  const [filter, setFilter] = useState<GalleryFilter>(GALLERY_FILTER.all);
  const [sort, setSort] = useState<GallerySort>(GALLERY_SORT.favoriteFirst);

  const filteredAndSortedArtworks = useMemo(() => {
    const filtered = artworks.filter(filterPredicates[filter]);
    return [...filtered].sort(sortComparators[sort]);
  }, [artworks, filter, sort]);

  const confirmDelete = (): void => {
    if (pendingDeleteId) {
      deleteArtwork(pendingDeleteId);
      setPendingDeleteId(undefined);
    }
  };

  return (
    <main className={styles.gallery}>
      <header className={styles.header}>
        <button type="button" onClick={() => navigate(ROUTES.home)}>
          <ArrowLeft size={18} aria-hidden="true" />
          首页
        </button>
        <div>
          <p>Gallery</p>
          <h1>我的作品</h1>
        </div>
        <ThemeToggle />
      </header>

      <div className={styles.toolbar} role="toolbar" aria-label="筛选和排序">
        <div className={styles.filterGroup} role="group" aria-label="筛选">
          <Filter size={16} aria-hidden="true" />
          <button
            type="button"
            className={filter === GALLERY_FILTER.all ? styles.activeButton : undefined}
            onClick={() => setFilter(GALLERY_FILTER.all)}
            aria-pressed={filter === GALLERY_FILTER.all}
          >
            {UI_TEXT.filterAll}
          </button>
          <button
            type="button"
            className={filter === GALLERY_FILTER.favorites ? styles.activeButton : undefined}
            onClick={() => setFilter(GALLERY_FILTER.favorites)}
            aria-pressed={filter === GALLERY_FILTER.favorites}
          >
            {UI_TEXT.filterFavorites}
          </button>
          <button
            type="button"
            className={filter === GALLERY_FILTER.nonFavorites ? styles.activeButton : undefined}
            onClick={() => setFilter(GALLERY_FILTER.nonFavorites)}
            aria-pressed={filter === GALLERY_FILTER.nonFavorites}
          >
            {UI_TEXT.filterNonFavorites}
          </button>
        </div>
        <div className={styles.sortGroup} role="group" aria-label="排序">
          <SortAsc size={16} aria-hidden="true" />
          <select value={sort} onChange={(event) => setSort(event.target.value as GallerySort)}>
            <option value={GALLERY_SORT.favoriteFirst}>{UI_TEXT.sortByFavorite}</option>
            <option value={GALLERY_SORT.updatedAt}>{UI_TEXT.sortByUpdated}</option>
            <option value={GALLERY_SORT.createdAt}>{UI_TEXT.sortByCreated}</option>
          </select>
        </div>
      </div>

      <section className={styles.grid} aria-label="作品列表">
        {filteredAndSortedArtworks.map((artwork) => (
          <ArtworkCard
            key={artwork.id}
            artwork={artwork}
            onEdit={(artworkId) => navigate(`${ROUTES.editor}/${artworkId}`)}
            onDelete={setPendingDeleteId}
            onFavorite={toggleFavorite}
          />
        ))}
      </section>

      {filteredAndSortedArtworks.length === 0 ? (
        <p className={styles.emptyState}>暂无作品</p>
      ) : null}

      <ConfirmDialog
        open={pendingDeleteId !== undefined}
        title="删除作品"
        description="删除后该作品会从本地作品集中移除。"
        confirmLabel="删除作品"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDeleteId(undefined)}
      />
    </main>
  );
};

