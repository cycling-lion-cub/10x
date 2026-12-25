import { useRef, useState } from "react";

import { CardImage } from "../../components/CardImage";
import { MESSAGES } from "../../lang/messages";
import { useLang } from "../../lang/useLang";
import * as styles from "./EventPhotos.css";

type Props = { photos: string[]; title: string };

/**
 * 행사 사진입니다. 한 장씩 옆으로 넘겨 봅니다.
 * 다섯 장 이상이면 넓은 화면에서는 다섯 장을 모아 보여 주고, 버튼을 누르면 모두 보여 줍니다.
 */
export function EventPhotos({ photos, title }: Props) {
  if (photos.length < 2) {
    return (
      <div className={styles.carousel}>
        <CardImage url={photos[0] ?? null} />
      </div>
    );
  }
  if (photos.length < 5) return <Carousel photos={photos} title={title} />;

  // 화면 너비에 따라 CSS로 하나를 숨깁니다. 숨긴 쪽의 사진은 받지 않습니다(loading="lazy").
  return (
    <>
      <div className={styles.narrowOnly}>
        <Carousel photos={photos} title={title} />
      </div>
      <PhotoGrid photos={photos} title={title} />
    </>
  );
}

function Carousel({ photos, title }: Props) {
  const messages = MESSAGES[useLang()].eventDetail;
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  // 손으로 밀 때와 버튼을 누를 때 모두, 실제로 움직인 위치를 보고 번호를 바꿉니다.
  const move = (step: number) => {
    const track = trackRef.current;
    track?.scrollTo({ left: (index + step) * track.clientWidth });
  };

  return (
    <div className={styles.carousel}>
      {/* tabIndex가 있어야 키보드의 왼쪽, 오른쪽 화살표로도 넘길 수 있습니다. */}
      <div
        ref={trackRef}
        className={styles.track}
        role="group"
        aria-label={messages.photos}
        tabIndex={0}
        onScroll={({ currentTarget: { scrollLeft, clientWidth } }) =>
          setIndex(Math.round(scrollLeft / clientWidth))
        }
      >
        {photos.map((url, photoIndex) => (
          <div key={url} className={styles.slide}>
            <CardImage
              url={url}
              alt={messages.photoAlt(title, photoIndex + 1)}
            />
          </div>
        ))}
      </div>
      <button
        type="button"
        className={styles.previous}
        aria-label={messages.previousPhoto}
        disabled={index === 0}
        onClick={() => move(-1)}
      >
        ‹
      </button>
      <button
        type="button"
        className={styles.next}
        aria-label={messages.nextPhoto}
        disabled={index === photos.length - 1}
        onClick={() => move(1)}
      >
        ›
      </button>
      <span className={styles.counter}>
        {index + 1} / {photos.length}
      </span>
    </div>
  );
}

function PhotoGrid({ photos, title }: Props) {
  const messages = MESSAGES[useLang()].eventDetail;
  // 브라우저의 dialog가 Esc로 닫기와, 닫은 뒤 버튼으로 포커스를 돌려놓는 일을 맡습니다.
  const dialogRef = useRef<HTMLDialogElement>(null);
  const allPhotosRef = useRef<HTMLDivElement>(null);

  /** 전체 보기를 열고, 누른 사진이 보이는 곳으로 옮깁니다. */
  const openAt = (index: number) => {
    dialogRef.current?.showModal();
    allPhotosRef.current?.children[index]?.scrollIntoView();
  };

  return (
    <>
      <div className={styles.grid}>
        {photos.slice(0, 5).map((url, index) => (
          <button
            key={url}
            type="button"
            className={styles.gridPhoto}
            aria-haspopup="dialog"
            onClick={() => openAt(index)}
          >
            <CardImage
              className={styles.gridImage}
              url={url}
              alt={messages.photoAlt(title, index + 1)}
            />
          </button>
        ))}
        <button
          type="button"
          className={styles.showAll}
          aria-haspopup="dialog"
          onClick={() => openAt(0)}
        >
          {messages.showAllPhotos}
        </button>
      </div>
      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-label={messages.photos}
      >
        <div className={styles.dialogHeader}>
          <button type="button" onClick={() => dialogRef.current?.close()}>
            {messages.close}
          </button>
        </div>
        <div ref={allPhotosRef} className={styles.allPhotos}>
          {photos.map((url, index) => (
            <CardImage
              key={url}
              className={styles.fullImage}
              url={url}
              alt={messages.photoAlt(title, index + 1)}
            />
          ))}
        </div>
      </dialog>
    </>
  );
}
