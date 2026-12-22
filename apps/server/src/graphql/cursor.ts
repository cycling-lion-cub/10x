/** 목록에서 한 항목의 위치입니다. 저장 시각이 같으면 ID로 순서를 정합니다. */
export type Cursor = { createdAt: Date; id: string };

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export function encodeCursor({ createdAt, id }: Cursor): string {
  return Buffer.from(`${createdAt.toISOString()}|${id}`).toString("base64url");
}

/** 우리가 만든 커서가 아니면 null을 돌려줍니다. */
export function decodeCursor(value: string): Cursor | null {
  const [time = "", id = ""] = Buffer.from(value, "base64url")
    .toString()
    .split("|");
  const createdAt = new Date(time);
  if (Number.isNaN(createdAt.getTime()) || !UUID.test(id)) return null;
  return { createdAt, id };
}
