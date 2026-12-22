import {
  ApolloServerErrorCode,
  unwrapResolverError,
} from "@apollo/server/errors";
import { HttpException, Logger } from "@nestjs/common";
import type { GraphQLFormattedError } from "graphql";

const logger = new Logger("GraphQL");

/**
 * 예상하지 못한 오류는 원래 내용을 서버 기록에만 남기고, 응답에는 정해진 문구만 보냅니다.
 * 잘못된 인자처럼 요청한 쪽이 고칠 수 있는 오류는 그대로 응답합니다.
 */
export function formatError(
  formatted: GraphQLFormattedError,
  error: unknown,
): GraphQLFormattedError {
  const original = unwrapResolverError(error);
  const isClientError =
    original instanceof HttpException && original.getStatus() < 500;
  if (
    isClientError ||
    formatted.extensions?.code !== ApolloServerErrorCode.INTERNAL_SERVER_ERROR
  ) {
    return formatted;
  }

  // 리졸버 오류의 자세한 위치는 NestJS가 따로 기록하므로, 여기서는 한 줄만 남깁니다.
  logger.error(
    `${formatted.path?.join(".") ?? "요청"} 처리 중 오류: ${String(original)}`,
  );
  return {
    message: "서버에 문제가 생겼습니다. 잠시 후 다시 시도해 주세요.",
    locations: formatted.locations,
    path: formatted.path,
    extensions: { code: ApolloServerErrorCode.INTERNAL_SERVER_ERROR },
  };
}
