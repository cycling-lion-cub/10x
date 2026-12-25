import { useState } from "react";

import * as styles from "./CardImage.css";

const NO_IMAGE = "/images/no-image.svg";

/** 이미지가 없거나 열리지 않으면 기본 이미지를 보여 줍니다. */
export function CardImage({
  url,
  alt = "",
  className = styles.image,
}: {
  url: string | null;
  /** 카드처럼 바로 아래에 제목이 있으면, 화면 낭독기가 두 번 읽지 않도록 비워 둡니다. */
  alt?: string;
  className?: string;
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  const src = url && url !== failedUrl ? url : NO_IMAGE;

  return (
    <img
      className={className}
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailedUrl(url)}
    />
  );
}
