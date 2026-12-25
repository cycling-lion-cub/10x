/* eslint-disable */
import * as types from './graphql';



/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "query Event($id: ID!, $lang: Lang!) {\n  event(id: $id, lang: $lang) {\n    id\n    title\n    address\n    addressDetail\n    latitude\n    longitude\n    imageUrl\n    images {\n      url\n    }\n    startDate\n    endDate\n    status\n    overview\n    venue\n    hours\n    fee\n    program\n    ageLimit\n    duration\n    phone\n    homepage\n  }\n}": typeof types.EventDocument,
    "query Events($lang: Lang!, $after: String, $search: String, $includeEnded: Boolean!) {\n  events(lang: $lang, after: $after, search: $search, includeEnded: $includeEnded) {\n    edges {\n      node {\n        id\n        title\n        address\n        thumbnailUrl\n        imageLicense\n        startDate\n        endDate\n        status\n      }\n    }\n    pageInfo {\n      hasNextPage\n      endCursor\n    }\n  }\n}": typeof types.EventsDocument,
    "query Places($lang: Lang!, $after: String, $search: String) {\n  places(lang: $lang, after: $after, search: $search) {\n    edges {\n      node {\n        id\n        title\n        address\n        thumbnailUrl\n        imageLicense\n      }\n    }\n    pageInfo {\n      hasNextPage\n      endCursor\n    }\n  }\n}": typeof types.PlacesDocument,
};
const documents: Documents = {
    "query Event($id: ID!, $lang: Lang!) {\n  event(id: $id, lang: $lang) {\n    id\n    title\n    address\n    addressDetail\n    latitude\n    longitude\n    imageUrl\n    images {\n      url\n    }\n    startDate\n    endDate\n    status\n    overview\n    venue\n    hours\n    fee\n    program\n    ageLimit\n    duration\n    phone\n    homepage\n  }\n}": types.EventDocument,
    "query Events($lang: Lang!, $after: String, $search: String, $includeEnded: Boolean!) {\n  events(lang: $lang, after: $after, search: $search, includeEnded: $includeEnded) {\n    edges {\n      node {\n        id\n        title\n        address\n        thumbnailUrl\n        imageLicense\n        startDate\n        endDate\n        status\n      }\n    }\n    pageInfo {\n      hasNextPage\n      endCursor\n    }\n  }\n}": types.EventsDocument,
    "query Places($lang: Lang!, $after: String, $search: String) {\n  places(lang: $lang, after: $after, search: $search) {\n    edges {\n      node {\n        id\n        title\n        address\n        thumbnailUrl\n        imageLicense\n      }\n    }\n    pageInfo {\n      hasNextPage\n      endCursor\n    }\n  }\n}": types.PlacesDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query Event($id: ID!, $lang: Lang!) {\n  event(id: $id, lang: $lang) {\n    id\n    title\n    address\n    addressDetail\n    latitude\n    longitude\n    imageUrl\n    images {\n      url\n    }\n    startDate\n    endDate\n    status\n    overview\n    venue\n    hours\n    fee\n    program\n    ageLimit\n    duration\n    phone\n    homepage\n  }\n}"): typeof import('./graphql').EventDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query Events($lang: Lang!, $after: String, $search: String, $includeEnded: Boolean!) {\n  events(lang: $lang, after: $after, search: $search, includeEnded: $includeEnded) {\n    edges {\n      node {\n        id\n        title\n        address\n        thumbnailUrl\n        imageLicense\n        startDate\n        endDate\n        status\n      }\n    }\n    pageInfo {\n      hasNextPage\n      endCursor\n    }\n  }\n}"): typeof import('./graphql').EventsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query Places($lang: Lang!, $after: String, $search: String) {\n  places(lang: $lang, after: $after, search: $search) {\n    edges {\n      node {\n        id\n        title\n        address\n        thumbnailUrl\n        imageLicense\n      }\n    }\n    pageInfo {\n      hasNextPage\n      endCursor\n    }\n  }\n}"): typeof import('./graphql').PlacesDocument;


export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}
