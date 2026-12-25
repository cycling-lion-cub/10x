"use client";

import Link from "next/link";

import { Card, CardList } from "../../components/Card";
import { LoadError } from "../../components/LoadError";
import { LoadMore } from "../../components/LoadMore";
import { API_LANG } from "../../lang/lang";
import { useLang } from "../../lang/useLang";
import { usePlaces } from "./usePlaces";

export function PlaceList({ search }: { search: string }) {
  const lang = useLang();
  const query = usePlaces(API_LANG[lang], search);

  if (query.isPending) return <p>Loading places…</p>;

  // 한 번도 받지 못했을 때입니다. "더 보기"에서 실패하면 이미 받은 카드를 남깁니다.
  if (!query.data) return <LoadError query={query} name="places" />;

  const places = query.data.pages.flatMap((page) => page.places.edges);

  if (places.length === 0) {
    return (
      <div role="status">
        <p>{search ? `No places match “${search}”.` : "No places yet."}</p>
        {search && <Link href={`/${lang}/places`}>Show all places</Link>}
      </div>
    );
  }

  return (
    <>
      <CardList>
        {places.map(({ node }) => (
          <Card
            key={node.id}
            title={node.title}
            address={node.address}
            thumbnailUrl={node.thumbnailUrl}
          />
        ))}
      </CardList>
      <LoadMore query={query} name="places" />
    </>
  );
}
