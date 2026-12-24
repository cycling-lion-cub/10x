import type { TypedDocumentString } from "./generated/graphql";

/** server에 GraphQL 요청을 보내고 결과를 돌려줍니다. 실패하면 오류를 던집니다. */
export async function request<TResult, TVariables>(
  query: TypedDocumentString<TResult, TVariables>,
  variables: TVariables,
): Promise<TResult> {
  const response = await fetch("/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  if (!response.ok) {
    throw new Error(`GraphQL 요청 실패 (${response.status})`);
  }

  // GraphQL은 실패해도 200으로 응답할 수 있어, errors가 있는지도 확인합니다.
  const { data, errors } = await response.json();
  if (errors) {
    throw new Error(errors[0].message);
  }
  return data;
}
