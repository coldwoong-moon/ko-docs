<!-- 원문: https://modelcontextprotocol.io/specification/2025-03-26/changelog | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 주요 변경 사항

이 문서는 이전 리비전인 [2024-11-05](../2024-11-05/index.md) 이후 Model Context Protocol(MCP) 명세의 변경 사항을 나열합니다.

## 주요 변경

1. OAuth 2.1을 기반으로 하는 포괄적인 **[인가 프레임워크](basic/authorization.md)**를 추가했습니다(PR [#133](https://github.com/modelcontextprotocol/specification/pull/133))
1. 이전 HTTP+SSE 트랜스포트를 더 유연한 **[Streamable HTTP 트랜스포트](basic/transports.md#streamable-http)**로 대체했습니다(PR [#206](https://github.com/modelcontextprotocol/specification/pull/206))
1. JSON-RPC **[배치 처리](https://www.jsonrpc.org/specification#batch)** 지원을 추가했습니다(PR [#228](https://github.com/modelcontextprotocol/specification/pull/228))
1. 읽기 전용인지 파괴적인지 등 도구 동작을 더 잘 설명하기 위한 포괄적인 **도구 어노테이션**을 추가했습니다(PR [#185](https://github.com/modelcontextprotocol/specification/pull/185))

## 그 밖의 스키마 변경

- 설명이 담긴 상태 업데이트를 제공하기 위해 `ProgressNotification`에 `message` 필드를 추가했습니다
- 기존 텍스트와 이미지 콘텐츠 타입에 더해 오디오 데이터 지원을 추가했습니다
- 인수 자동 완성 제안 지원을 명시적으로 나타내기 위해 `completions` 지원 기능을 추가했습니다

자세한 내용은 [업데이트된 스키마](http://github.com/modelcontextprotocol/specification/tree/main/schema/2025-03-26/schema.ts)를 참고하세요.

## 전체 변경 로그

마지막 프로토콜 리비전 이후의 모든 변경 사항의 전체 목록은 [GitHub](https://github.com/modelcontextprotocol/specification/compare/2024-11-05...2025-03-26)에서 확인하세요.
