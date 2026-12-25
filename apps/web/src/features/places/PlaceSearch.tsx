"use client";

import Form from "next/form";
import { useRouter } from "next/navigation";
import type { SubmitEvent } from "react";

import * as styles from "./PlaceSearch.css";

/** 검색하면 검색어를 주소에 붙입니다. 예: /places?search=palace */
export function PlaceSearch({ search }: { search: string }) {
  const router = useRouter();

  // 검색어가 비어 있으면 주소에 search를 붙이지 않고 전체 목록으로 갑니다.
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    const input = event.currentTarget.search as HTMLInputElement;
    if (input.value.trim()) return;

    event.preventDefault();
    input.value = "";
    router.push("/places");
  }

  return (
    <Form
      action="/places"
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
        aria-label="Search places by name"
        placeholder="Search places"
        defaultValue={search}
      />
      <button type="submit">Search</button>
    </Form>
  );
}
