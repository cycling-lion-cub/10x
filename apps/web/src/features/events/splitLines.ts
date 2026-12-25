/**
 * 붙어서 온 요금과 시간을 "- ", "※", "[" 앞에서 줄로 나눕니다. 글자는 바꾸지 않습니다.
 * "18:00 - 21:00"처럼 숫자 사이에 있는 "-"는 나누지 않습니다.
 */
export function splitLines(text: string) {
  return text.replace(/\s*(※|\[|(?<!\d\s?)-\s|-\s(?!\d))/g, "\n$1").trim();
}
