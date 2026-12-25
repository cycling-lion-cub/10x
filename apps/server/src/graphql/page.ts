import { BadRequestException } from "@nestjs/common";

const MAX_PAGE_SIZE = 50;

/** 목록 쿼리의 first와 after를 확인하고, after를 커서로 풀어 돌려줍니다. */
export function parsePageArgs<Cursor>(
  first: number,
  after: string | null | undefined,
  decode: (value: string) => Cursor | null,
): Cursor | null {
  if (first < 1 || first > MAX_PAGE_SIZE) {
    throw new BadRequestException(
      `first는 1부터 ${MAX_PAGE_SIZE}까지 쓸 수 있습니다.`,
    );
  }
  const cursor = after ? decode(after) : null;
  if (after && !cursor) {
    throw new BadRequestException("after가 올바른 커서가 아닙니다.");
  }
  return cursor;
}

/** first보다 하나 더 가져온 항목으로 한 페이지를 만듭니다. 하나 더 있으면 다음 페이지가 있습니다. */
export function toConnection<Node>(
  nodes: Node[],
  first: number,
  encode: (node: Node) => string,
) {
  const edges = nodes
    .slice(0, first)
    .map((node) => ({ cursor: encode(node), node }));

  return {
    edges,
    pageInfo: {
      hasNextPage: nodes.length > first,
      endCursor: edges.at(-1)?.cursor ?? null,
    },
  };
}
