/** 대표 이미지를 맨 앞에 두고 이미지 목록을 잇습니다. 겹치는 사진은 한 번만 넣습니다. */
export function getPhotos(imageUrl: string | null, images: { url: string }[]) {
  const urls = images.map((image) => image.url);
  return [...new Set(imageUrl ? [imageUrl, ...urls] : urls)];
}
