import { useState } from "react";

import * as styles from "./PlaceImage.css";

const NO_IMAGE = "/images/no-image.svg";

export function PlaceImage({ url }: { url: string | null }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  // 이미지가 없거나 열리지 않으면 기본 이미지를 보여 줍니다.
  const src = url && url !== failedUrl ? url : NO_IMAGE;

  // 바로 아래에 제목이 있어서 화면 낭독기가 읽지 않도록 alt를 비웁니다.
  return (
    <img
      className={styles.image}
      src={src}
      alt=""
      loading="lazy"
      onError={() => setFailedUrl(url)}
    />
  );
}
