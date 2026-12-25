type Saved = { tourApiId: string; tourApiModifiedAt: Date };

/**
 * 받은 콘텐츠를 이미 저장된 것과 비교해, 처음 보는 것(added)과 TourAPI 수정일이 바뀐 것(updated)으로 나눕니다.
 */
export function findChanges<Content extends Saved>(
  contents: Content[],
  saved: Saved[],
) {
  const savedTimes = new Map(
    saved.map((content) => [
      content.tourApiId,
      content.tourApiModifiedAt.getTime(),
    ]),
  );
  const added: Content[] = [];
  const updated: Content[] = [];
  for (const content of contents) {
    const savedTime = savedTimes.get(content.tourApiId);
    if (savedTime === undefined) added.push(content);
    else if (savedTime !== content.tourApiModifiedAt.getTime())
      updated.push(content);
  }
  return { added, updated };
}
