<!-- 원문: https://modelcontextprotocol.io/specification/2025-06-18/changelog | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 주요 변경 사항

이 문서는 이전 리비전인 [2025-03-26](../2025-03-26/index.md) 이후 Model Context Protocol(MCP) 명세의 변경 사항을 나열합니다.

## 주요 변경

1. JSON-RPC **[배치 처리](https://www.jsonrpc.org/specification#batch)** 지원을 제거합니다(PR [#416](https://github.com/modelcontextprotocol/specification/pull/416))
2. [구조화된 도구 출력](server/tools.md#structured-content) 지원을 추가합니다(PR [#371](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/371))
3. MCP 서버를 [OAuth 리소스 서버](basic/authorization.md#authorization-server-discovery)로 분류하고, 대응하는 인가 서버를 탐색하기 위한 보호된 리소스 메타데이터를 추가합니다. (PR [#338](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/338))
4. 악의적인 서버가 액세스 토큰을 얻는 것을 방지하기 위해 [RFC 8707](https://www.rfc-editor.org/rfc/rfc8707.html)에 설명된 리소스 지시자를 구현하도록 MCP 클라이언트에 요구합니다. (PR [#734](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/734))
5. 인가 명세와 새로운 [보안 모범 사례 페이지](https://modelcontextprotocol.io/docs/2025-11-25/tutorials/security/security_best_practices)에서 [보안 고려 사항](basic/authorization.md#security-considerations)과 모범 사례를 명확히 합니다.
6. 상호작용 중에 서버가 사용자에게 추가 정보를 요청할 수 있게 하는 **[사용자 입력 요청(elicitation)](client/elicitation.md)** 지원을 추가합니다. (PR [#382](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/382))
7. 도구 호출 결과의 **[리소스 링크](server/tools.md#resource-links)** 지원을 추가합니다. (PR [#603](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/603))
8. HTTP를 사용할 때 이후 요청에서 `MCP-Protocol-Version` 헤더로 [협상된 프로토콜 버전을 지정](basic/transports.md#protocol-version-header)하도록 요구합니다(PR [#548](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/548)).
9. [수명 주기의 운영](basic/lifecycle.md#operation)에서 **SHOULD**를 **MUST**로 변경합니다

## 그 밖의 스키마 변경

1. 추가 인터페이스 타입에 `_meta` 필드를 추가하고(PR [#710](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/710)) [올바른 사용법](basic/index.md#meta)을 명시합니다.
2. 자동 완성 요청이 이전에 결정된 변수를 포함할 수 있도록 `CompletionRequest`에 `context` 필드를 추가합니다(PR [#598](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/598)).
3. `name`을 프로그래밍용 식별자로 사용할 수 있도록, 사람이 읽기 쉬운 표시 이름을 위한 `title` 필드를 추가합니다(PR [#663](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/663))

## 전체 변경 로그

마지막 프로토콜 리비전 이후의 모든 변경 사항의 전체 목록은 [GitHub](https://github.com/modelcontextprotocol/specification/compare/2025-03-26...2025-06-18)에서 확인하세요.
