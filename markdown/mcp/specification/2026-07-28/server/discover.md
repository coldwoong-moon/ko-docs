<!-- 원문: https://modelcontextprotocol.io/specification/2026-07-28/server/discover | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 탐색

`server/discover`를 사용하면 클라이언트가 다른 요청을 보내기 전에 서버가 지원하는 프로토콜 버전, 지원 기능, 신원을 조회할 수 있습니다. 서버는 이를 반드시 구현해야 합니다(**MUST**).

## 요청

요청은 표준 `_meta` 외에 본문 매개변수를 담지 않습니다.

```json
{
  "jsonrpc": "2.0",
  "id": "discover-1",
  "method": "server/discover",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "ExampleClient",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": {}
    }
  }
}
```

## 응답

서버는 지원하는 프로토콜 버전, 지원 기능, 신원으로 응답합니다. 이 작업은 [캐싱](utilities/caching.md)을 지원합니다.

```json
{
  "jsonrpc": "2.0",
  "id": "discover-1",
  "result": {
    "resultType": "complete",
    "supportedVersions": ["2026-07-28"],
    "capabilities": {
      "tools": {},
      "resources": {}
    },
    "_meta": {
      "io.modelcontextprotocol/serverInfo": {
        "name": "ExampleServer",
        "version": "1.0.0"
      }
    },
    "instructions": "This server provides weather and resource utilities.",
    "ttlMs": 3600000,
    "cacheScope": "public"
  }
}
```

## 호출 시점

`server/discover` 호출은 클라이언트에 선택 사항입니다. 클라이언트는 어떤 RPC든 바로 호출하고, 서버가 요청된 버전을 지원하지 않으면 [`UnsupportedProtocolVersionError`](https://modelcontextprotocol.io/specification/2026-07-28/schema#unsupportedprotocolversionerror)를 처리할 수 있습니다. 하지만 `server/discover`는 다음 두 시나리오에서 유용합니다.

- **서버 정보 표시.** 클라이언트가 서버를 사용하기 위해 `server/discover`를 호출할 필요는 없지만, 이는 하나의 요청으로 서버의 신원, 지원 기능, 지원하는 버전을 가져오는 편리한 방법입니다. 예를 들어 클라이언트는 별도의 `tools/list`, `prompts/list`, `resources/list` 요청으로 프로브하는 대신 하나의 `server/discover` 응답으로 서버가 지원하는 기능을 표시할 수 있습니다.
- **stdio 하위 호환성 프로브.** stdio에는 대체를 결정할 요청별 HTTP 상태 코드가 없습니다. 모던(요청별 `_meta`) 서버와 레거시(`initialize` 핸드셰이크) 서버를 모두 지원하는 클라이언트는 `server/discover`를 먼저 보내는 것이 좋습니다(**SHOULD**). 대체 규칙은 [stdio: 하위 호환성](../basic/transports/stdio.md#backward-compatibility)을 참고하세요.

전체 버전 선택 흐름은 [프로토콜 버전 협상](../basic/versioning.md#protocol-version-negotiation)을 참고하세요. 알 수 없는 메서드에 대해 반환되는 HTTP별 상태 코드는 트랜스포트의 [프로토콜 버전 헤더](../basic/transports/streamable-http.md#protocol-version-header) 섹션을 참고하세요.

## 데이터 타입

### DiscoverResult

탐색 결과에는 다음이 포함됩니다.

- `supportedVersions`: 서버가 지원하는 프로토콜 버전입니다. 클라이언트는 이후 요청에 이 중 하나를 선택하는 것이 좋습니다.
- `capabilities`: 서버가 지원하는 기능입니다(도구, 리소스, 프롬프트 등)
- `_meta['io.modelcontextprotocol/serverInfo']`: 서버 소프트웨어의 이름과 버전입니다. 서버는 이 필드를 포함하는 것이 좋습니다(**SHOULD**).
- `instructions`: 이 서버를 효과적으로 사용하는 방법에 관한, LLM을 위한 선택적 자연어 안내입니다

!!! note "Note"

    `serverInfo`는 서버가 스스로 보고한 것이며 프로토콜이 검증하지 않습니다. 표시, 로깅, 디버깅을 위한 것입니다. 클라이언트는 이를 사용해 동작을 바꾸지 않는 것이 좋으며(**SHOULD NOT**), 보안 결정에 의존하지 않는 것이 좋습니다(**SHOULD NOT**).
