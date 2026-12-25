/* eslint-disable */
import type { DocumentTypeDecoration } from '@graphql-typed-document-node/core';
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
/** 행사의 진행 상태. 한국 날짜로 판정합니다 */
export type EventStatus =
  /** 종료 */
  | 'ENDED'
  /** 진행 중 */
  | 'ONGOING'
  /** 예정 */
  | 'UPCOMING';

/** 공공누리 유형 */
export type ImageLicense =
  /** 출처 표시 */
  | 'Type1'
  /** 출처 표시, 변경 금지 */
  | 'Type3';

/** 응답 언어 */
export type Lang =
  /** 영어 번역. 번역이 없는 콘텐츠는 빠집니다 */
  | 'EN'
  /** 국문 원본 */
  | 'KO';

export type EventQueryVariables = Exact<{
  id: string | number;
  lang: Lang;
}>;


export type EventQuery = { event: { id: string, title: string, address: string | null, addressDetail: string | null, latitude: number | null, longitude: number | null, imageUrl: string | null, startDate: string, endDate: string | null, status: EventStatus, overview: string | null, venue: string | null, hours: string | null, fee: string | null, program: string | null, ageLimit: string | null, duration: string | null, phone: string | null, homepage: string | null, images: Array<{ url: string }> } | null };

export type EventsQueryVariables = Exact<{
  lang: Lang;
  after?: string | null | undefined;
  search?: string | null | undefined;
  includeEnded: boolean;
}>;


export type EventsQuery = { events: { edges: Array<{ node: { id: string, title: string, address: string | null, thumbnailUrl: string | null, imageLicense: ImageLicense | null, startDate: string, endDate: string | null, status: EventStatus } }>, pageInfo: { hasNextPage: boolean, endCursor: string | null } } };

export type PlacesQueryVariables = Exact<{
  lang: Lang;
  after?: string | null | undefined;
  search?: string | null | undefined;
}>;


export type PlacesQuery = { places: { edges: Array<{ node: { id: string, title: string, address: string | null, thumbnailUrl: string | null, imageLicense: ImageLicense | null } }>, pageInfo: { hasNextPage: boolean, endCursor: string | null } } };

export class TypedDocumentString<TResult, TVariables>
  extends String
  implements DocumentTypeDecoration<TResult, TVariables>
{
  __apiType?: NonNullable<DocumentTypeDecoration<TResult, TVariables>['__apiType']>;
  private value: string;
  public __meta__?: Record<string, any> | undefined;

  constructor(value: string, __meta__?: Record<string, any> | undefined) {
    super(value);
    this.value = value;
    this.__meta__ = __meta__;
  }

  override toString(): string & DocumentTypeDecoration<TResult, TVariables> {
    return this.value;
  }
}

export const EventDocument = new TypedDocumentString(`
    query Event($id: ID!, $lang: Lang!) {
  event(id: $id, lang: $lang) {
    id
    title
    address
    addressDetail
    latitude
    longitude
    imageUrl
    images {
      url
    }
    startDate
    endDate
    status
    overview
    venue
    hours
    fee
    program
    ageLimit
    duration
    phone
    homepage
  }
}
    `) as unknown as TypedDocumentString<EventQuery, EventQueryVariables>;
export const EventsDocument = new TypedDocumentString(`
    query Events($lang: Lang!, $after: String, $search: String, $includeEnded: Boolean!) {
  events(lang: $lang, after: $after, search: $search, includeEnded: $includeEnded) {
    edges {
      node {
        id
        title
        address
        thumbnailUrl
        imageLicense
        startDate
        endDate
        status
      }
    }
    pageInfo {
      hasNextPage
      endCursor
    }
  }
}
    `) as unknown as TypedDocumentString<EventsQuery, EventsQueryVariables>;
export const PlacesDocument = new TypedDocumentString(`
    query Places($lang: Lang!, $after: String, $search: String) {
  places(lang: $lang, after: $after, search: $search) {
    edges {
      node {
        id
        title
        address
        thumbnailUrl
        imageLicense
      }
    }
    pageInfo {
      hasNextPage
      endCursor
    }
  }
}
    `) as unknown as TypedDocumentString<PlacesQuery, PlacesQueryVariables>;