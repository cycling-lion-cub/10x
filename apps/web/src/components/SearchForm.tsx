"use client";

import Form from "next/form";
import { useRouter } from "next/navigation";
import type { SubmitEvent } from "react";

import { MESSAGES } from "../lang/messages";
import { useLang } from "../lang/useLang";
import * as styles from "./SearchForm.css";

/** 여행지와 행사가 함께 쓰는 검색창입니다. 검색하면 검색어를 주소에 붙입니다. 예: /en/places?search=palace */
export function SearchForm({
  path,
  kind,
  search,
}: {
  /** 검색 결과를 보여 줄 주소. 예: /en/places */
  path: string;
  /** 어느 목록의 문구를 쓸지 정합니다. */
  kind: "places" | "events";
  search: string;
}) {
  const messages = MESSAGES[useLang()];
  const router = useRouter();

  // 검색어가 비어 있으면 주소에 search를 붙이지 않고 전체 목록으로 갑니다.
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    const input = event.currentTarget.search as HTMLInputElement;
    if (input.value.trim()) return;

    event.preventDefault();
    input.value = "";
    router.push(path);
  }

  return (
    <Form
      action={path}
      role="search"
      className={styles.form}
      onSubmit={handleSubmit}
    >
      {/* key가 바뀌면 입력창을 새로 만들어, 입력창의 글자를 주소의 검색어와 맞춥니다. */}
      <input
        key={search}
        className={styles.input}
        type="search"
        name="search"
        aria-label={messages[kind].searchLabel}
        placeholder={messages[kind].searchPlaceholder}
        defaultValue={search}
      />
      <button type="submit">{messages.search}</button>
    </Form>
  );
}
