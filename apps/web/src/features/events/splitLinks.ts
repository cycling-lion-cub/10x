const URL_PATTERN = /((?:https?:\/\/)?(?:[\w-]+\.)+[a-z]{2,}(?:[/?][^\s]*)?)/gi;

/** 글을 주소와 나머지로 나눕니다. 주소에는 href가 있고, https://가 없는 주소에는 붙입니다. */
export function splitLinks(text: string): { text: string; href?: string }[] {
  // 괄호로 묶은 식으로 나누면, 홀수 번째에 주소가 옵니다.
  return text
    .split(URL_PATTERN)
    .map((part, index) =>
      index % 2 === 0
        ? { text: part }
        : {
            text: part,
            href: /^https?:/i.test(part) ? part : `https://${part}`,
          },
    )
    .filter((part) => part.text !== "");
}
