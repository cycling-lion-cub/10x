import type { Logger } from "@nestjs/common";
import type { TourApiContent } from "../tour-api/tour-api.service.js";

export type SaveResult = { added: number; updated: number };

/** 한 페이지를 받을 때마다 칸을 맞춰 저장하고, 전체 결과를 셉니다. */
export async function collectPages<Item extends TourApiContent, Content>({
  pages,
  convert,
  save,
  logger,
}: {
  pages: AsyncIterable<Item[]>;
  convert: (item: Item) => Content;
  save: (contents: Content[]) => Promise<SaveResult>;
  logger: Logger;
}) {
  const result = {
    received: 0,
    added: 0,
    updated: 0,
    unchanged: 0,
    skipped: 0,
  };
  for await (const items of pages) {
    const contents: Content[] = [];
    for (const item of items) {
      try {
        contents.push(convert(item));
      } catch (error) {
        // 하나의 값이 잘못되어도 나머지는 저장합니다.
        logger.warn(
          `"${item.title}"(ID: ${item.contentid || "없음"})을(를) 건너뜁니다. ${(error as Error).message}`,
        );
      }
    }
    const { added, updated } = await save(contents);
    result.received += items.length;
    result.added += added;
    result.updated += updated;
    result.unchanged += contents.length - added - updated;
    result.skipped += items.length - contents.length;
  }
  return result;
}

/** 예: 70건을 받았습니다. 추가 3, 갱신 1, 그대로 66, 건너뜀 0 */
export function describeResult(
  result: Awaited<ReturnType<typeof collectPages>>,
) {
  return `${result.received}건을 받았습니다. 추가 ${result.added}, 갱신 ${result.updated}, 그대로 ${result.unchanged}, 건너뜀 ${result.skipped}`;
}
