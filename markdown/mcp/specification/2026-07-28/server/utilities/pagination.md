<!-- 원문: https://modelcontextprotocol.io/specification/2026-07-28/server/utilities/pagination | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 페이지네이션

Model Context Protocol(MCP)은 큰 결과 집합을 반환할 수 있는 목록 작업의 페이지네이션을 지원합니다. 페이지네이션을 사용하면 서버가 모든 결과를 한꺼번에 반환하지 않고 더 작은 묶음으로 나누어 제공할 수 있습니다.

페이지네이션은 인터넷으로 외부 서비스에 연결할 때 특히 중요하지만, 큰 데이터 집합으로 인한 성능 문제를 피하기 위해 로컬 통합에서도 유용합니다.

!!! note "Note"

    간결함을 위해 이 페이지의 요청 예제에서는 `_meta` 요청 메타데이터(`io.modelcontextprotocol/protocolVersion`, `io.modelcontextprotocol/clientInfo`, `io.modelcontextprotocol/clientCapabilities`)를 생략합니다. 모든 요청에는 필수 `_meta` 필드가 반드시 포함되어야 합니다(**MUST**). [`_meta`](../../basic/index.md#_meta)를 참고하세요.

## 페이지네이션 모델

MCP의 페이지네이션은 번호가 매겨진 페이지 대신 불투명한 커서 기반 방식을 사용합니다.

- **커서**는 결과 집합의 위치를 나타내는 불투명한 문자열 토큰입니다
- **페이지 크기**는 서버가 결정하며, 클라이언트는 고정된 페이지 크기를 가정해서는 안 됩니다(**MUST NOT**)

## 응답 형식

페이지네이션은 서버가 다음을 포함하는 **응답**을 보내면 시작됩니다.

- 결과의 현재 페이지
- 결과가 더 있으면 선택적 `nextCursor` 필드

```json
{
  "jsonrpc": "2.0",
  "id": "123",
  "result": {
    "resultType": "complete",
    "resources": [...],
    "nextCursor": "eyJwYWdlIjogM30=",
    "ttlMs": 300000,
    "cacheScope": "public"
  }
}
```

## 요청 형식

커서를 받은 뒤 클라이언트는 해당 커서를 포함한 요청을 보내 페이지네이션을 *계속할* 수 있습니다.

```json
{
  "jsonrpc": "2.0",
  "id": "124",
  "method": "resources/list",
  "params": {
    "cursor": "eyJwYWdlIjogM30="
  }
}
```

## 페이지네이션 흐름

```mermaid
sequenceDiagram
    participant Client
    participant Server

    Client->>Server: List Request (no cursor)
    loop Pagination Loop
      Server-->>Client: Page of results + nextCursor
      Client->>Server: List Request (with cursor)
    end
```

## 페이지네이션을 지원하는 작업

다음 MCP 작업이 페이지네이션을 지원합니다.

- `resources/list` - 사용 가능한 리소스 목록을 가져옵니다
- `resources/templates/list` - 리소스 템플릿 목록을 가져옵니다
- `prompts/list` - 사용 가능한 프롬프트 목록을 가져옵니다
- `tools/list` - 사용 가능한 도구 목록을 가져옵니다

## 구현 지침

1. 서버는 다음을 수행하는 것이 좋습니다(**SHOULD**).
    - 안정적인 커서를 제공합니다
    - 유효하지 않은 커서를 매끄럽게 처리합니다

2. 클라이언트는 다음을 수행하는 것이 좋습니다(**SHOULD**).
    - `nextCursor`가 없으면 결과의 끝으로 취급합니다
    - 페이지네이션된 흐름과 페이지네이션되지 않은 흐름을 모두 지원합니다

3. 클라이언트는 커서를 반드시 불투명한 토큰으로 취급해야 합니다(**MUST**).
    - 커서 형식에 대해 가정하지 않습니다
    - 커서를 파싱하거나 수정하려고 시도하지 않습니다
    - null이 아닌 값이 제공되었는지 여부 외에는 커서 값을 기준으로 어떤 판단도 하지 않습니다(예: 빈 문자열은 유효한 커서이므로 결과의 끝으로 취급해서는 안 됩니다(**MUST NOT**))

## 오류 처리

유효하지 않은 커서는 코드가 -32602(Invalid params)인 오류로 이어지는 것이 좋습니다(**SHOULD**).
