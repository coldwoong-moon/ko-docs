<!-- 원문: https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 버전 관리와 호환성

이 페이지에서는 클라이언트와 서버가 무엇으로 통신할지 합의하는 방법을 정의합니다. 모든 요청에 선언되는 프로토콜 버전, 지원 기능을 통해 협상하는 선택적 확장, 핸드셰이크 기반의 이전 프로토콜 리비전과의 상호 운용성을 다룹니다.

협상 핸드셰이크는 없습니다. 모든 요청이 프로토콜 버전을 담고 있으며, 서버는 각 요청을 독립적으로 수락하거나 거부합니다.

```mermaid
sequenceDiagram
    participant Client
    participant Server

    Client->>Server: request (with `_meta`)
    alt server supports requested version
        Server-->>Client: result
    else version unsupported
        Server-->>Client: UnsupportedProtocolVersionError
        Note over Client,Server: Client retries with a mutually supported version
    end
```

## 용어

이 페이지에서는 프로토콜 리비전 간의 상호 운용성에 대해 다음 용어를 사용합니다.

- **모던(Modern)**: 버전, 신원, 지원 기능을 요청별 메타데이터로 전달하는 프로토콜 버전(리비전 `2026-07-28` 이상)입니다.
- **레거시(Legacy)**: `initialize` 핸드셰이크로 세션을 설정하는 프로토콜 버전(`2025-11-25` 이하)입니다.
- **이중 세대(Dual-era)**: 모던 버전과 레거시 버전을 모두 지원하는 구현입니다.

## 프로토콜 버전 협상

모든 요청은 [`_meta`](index.md#_meta) 필드에 사용하는 프로토콜 버전을 선언합니다. HTTP에서는 [`MCP-Protocol-Version` 헤더](transports/streamable-http.md#protocol-version-header)에도 담깁니다.

서버가 요청된 버전을 구현하지 않으면(서버가 모르는 버전이든, 서버가 지원하지 않기로 한 알려진 버전이든), 반드시 자신이 지원하는 버전을 나열한 [`UnsupportedProtocolVersionError`](https://modelcontextprotocol.io/specification/2026-07-28/schema#unsupportedprotocolversionerror)로 응답해야 합니다(**MUST**).

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "error": {
    "code": -32022,
    "message": "Unsupported protocol version",
    "data": {
      "supported": ["2026-07-28", "2025-11-25"],
      "requested": "1900-01-01"
    }
  }
}
```

클라이언트는 `supported` 목록에서 서로 지원하는 버전을 선택해 요청을 재시도하거나, 호환되는 버전이 없으면 사용자에게 오류를 표시하는 것이 좋습니다(**SHOULD**).

서버는 반드시 [`server/discover`](../server/discover.md)를 구현해야 합니다(**MUST**). 클라이언트는 서버가 지원하는 버전을 미리 알기 위해 다른 요청을 보내기 전에 이를 호출할 수 있지만(**MAY**) 필수는 아닙니다. 클라이언트는 자유롭게 어떤 RPC든 바로 호출하고, 선호하는 버전이 지원되지 않으면 `UnsupportedProtocolVersionError`를 처리할 수 있습니다.

## 확장 협상

클라이언트와 서버는 핵심 프로토콜을 넘어서는 선택적 [확장](../../../extensions/overview.md)의 지원을 협상할 수 있습니다. 확장은 지원 기능의 `extensions` 필드로 알리며, 이 필드는 확장 식별자를 확장별 설정 객체에 대응시키는 맵입니다. 확장 식별자는 반드시 필수 접두사를 포함해 [`_meta` 키 이름 규칙](index.md#_meta)을 따라야 합니다(**MUST**).

다음은 `io.modelcontextprotocol/ui`로 식별되는 [MCP Apps 확장](../../../extensions/apps/overview.md)을 알리는 클라이언트의 예입니다.

```json
{
  "_meta": {
    "io.modelcontextprotocol/clientCapabilities": {
      "extensions": {
        "io.modelcontextprotocol/ui": {
          "mimeTypes": ["text/html;profile=mcp-app"]
        }
      }
    }
  }
}
```

다음은 `server/discover` 결과에서 `io.modelcontextprotocol/tasks`로 식별되는 [Tasks 확장](../../../extensions/tasks/overview.md)을 알리는 서버의 예입니다.

```json
{
  "capabilities": {
    "tools": {},
    "extensions": {
      "io.modelcontextprotocol/tasks": {}
    }
  }
}
```

각 확장은 자체 설정 객체의 스키마를 명시합니다. 빈 객체는 추가 설정 없이 지원함을 나타냅니다.

한쪽은 확장을 지원하지만 다른 쪽은 지원하지 않으면, 지원하는 쪽은 반드시 핵심 프로토콜 동작으로 되돌아가거나 적절한 오류로 요청을 거부해야 합니다(**MUST**). 확장은 예상되는 대체 동작을 문서화하는 것이 좋습니다(**SHOULD**).

## 초기화 기반 버전과의 하위 호환성

[레거시](#terminology) 클라이언트(`initialize` 핸드셰이크를 기대함)와 [모던](#terminology) 클라이언트(요청별 메타데이터를 사용함)를 모두 지원하려는 서버는 두 동작을 모두 구현할 수 있습니다(**MAY**).

두 종류의 서버와 모두 상호 운용해야 하는 클라이언트는 바인딩 페이지에 명시된 트랜스포트별 메커니즘으로 서버의 세대를 감지합니다.

- [stdio](transports/stdio.md#backward-compatibility): `server/discover`로 프로브하고, 인식된 모던 오류가 아닌 모든 오류에서 대체합니다.
- [Streamable HTTP](transports/streamable-http.md#backward-compatibility): 모던 요청을 시도하고, 대체하기 전에 `400 Bad Request`의 본문을 검사합니다.

두 경우 모두 인식된 모던 JSON-RPC 오류([`UnsupportedProtocolVersionError`](https://modelcontextprotocol.io/specification/2026-07-28/schema#unsupportedprotocolversionerror) 등)는 모던 서버를 나타내므로, 클라이언트는 대체하지 않고 지원되는 버전으로 재시도합니다. 그 밖의 모든 것은 레거시 서버를 나타냅니다.

세대 판정은 개별 요청이 아니라 서버의 속성입니다. 클라이언트는 서버 프로세스(stdio)나 origin(HTTP)의 수명 동안 결과를 캐시하는 것이 좋습니다(**SHOULD**). 같은 서버 설정을 다시 시작할 때에도 결과를 유지할 수 있으며(**MAY**), 나중에 캐시된 가정이 틀리면 다시 프로브합니다.

[모던](#terminology) 버전만 지원하는 서버는 어떤 트랜스포트에서든 `initialize` 요청에 반환하는 모든 오류에 자신이 지원하는 프로토콜 버전을 밝히는 것이 좋습니다(**SHOULD**). 레거시 클라이언트에는 새 버전으로 넘어가는 메커니즘이 없으며, 이 메시지가 사용자에게 보여 줄 수 있는 유일한 진단 정보일 수 있습니다.

### 호환성 매트릭스

다음 매트릭스는 클라이언트와 서버 세대의 모든 조합에서 예상되는 결과를 요약합니다.

| 클라이언트 | 서버 | 결과 |
| --- | --- | --- |
| 모던 | 모던 | 동작합니다. `server/discover`는 선택 사항입니다. 버전 불일치는 `UnsupportedProtocolVersionError`로 나타나며 클라이언트는 서로 지원하는 버전으로 재시도합니다. |
| 모던 | 레거시 | 실패합니다. 서버는 구현에서 정의한 오류로 요청을 거부하거나, 응답하지 않거나, 세대가 모호한 메서드를 레거시 의미로 처리할 수도 있습니다. stdio에서 클라이언트는 결정적으로 실패하도록 `server/discover`를 먼저 보내는 것이 좋습니다(**SHOULD**). 그러면 클라이언트가 사용자에게 조치할 수 있는 오류를 표시합니다. |
| 모던 | 이중 세대 | 동작합니다. `server/discover`는 선택 사항입니다. 버전 불일치는 `UnsupportedProtocolVersionError`로 나타나며 클라이언트는 서로 지원하는 버전으로 재시도합니다. 서버는 그 버전에 따라 클라이언트를 무상태로 처리합니다. |
| 이중 세대 | 모던 | 동작합니다. stdio 프로브는 `DiscoverResult`(또는 `UnsupportedProtocolVersionError`)를 반환하고, HTTP에서는 첫 번째 모던 요청이 성공하거나 모던 오류를 반환합니다. 클라이언트는 모던을 유지합니다. |
| 이중 세대 | 레거시 | 동작합니다. stdio: 프로브가 모던이 아닌 오류를 반환하거나 타임아웃되고, 클라이언트는 `initialize`로 대체합니다. HTTP: 모던 요청이 인식된 모던 오류 본문 없이 `4xx`를 반환하고, 클라이언트는 `initialize`로 대체합니다(필요하면 사용 중단된 HTTP+SSE 트랜스포트로 한 번 더 대체). |
| 이중 세대 | 이중 세대 | 동작합니다. stdio 프로브는 `DiscoverResult`(또는 `UnsupportedProtocolVersionError`)를 반환하고, HTTP에서는 첫 번째 모던 요청이 성공하거나 모던 오류를 반환합니다. 서로 지원하는 모던 버전이 있으면 클라이언트는 모던을 유지합니다. |
| 레거시 | 모던 | 실패합니다. stdio: 서버가 JSON-RPC 오류로 `initialize`를 거부합니다. 정확한 코드는 구현에서 정의합니다(`initialize`는 알 수 없는 메서드이고 요청에 필수 `_meta` 필드도 없음). HTTP: 요청에 필수 헤더가 없으므로 [서버 유효성 검사](transports/streamable-http.md#server-validation)에 따라 `400 Bad Request`로 거부됩니다(사용 중단된 HTTP+SSE 트랜스포트를 사용하는 클라이언트는 대신 처음의 `GET`에서 실패함). 레거시 클라이언트에는 새 버전으로 넘어가는 메커니즘이 없습니다. |
| 레거시 | 이중 세대 | 동작합니다. 서버는 `initialize`에 응답하고 협상된 레거시 리비전에 따라 클라이언트를 처리합니다. |
| 레거시 | 레거시 | 레거시 리비전에 따라 동작하며, 이 문서의 범위에 포함되지 않습니다. |

이중 세대 **서버**는 클라이언트가 시작하는 방식에 따라 동작을 선택합니다.

- 모던 요청별 `_meta`가 있는 요청은 이 리비전에 따라 무상태로 처리됩니다.
- `initialize` 요청은 협상된 레거시 프로토콜 버전에 명시된 대로, 범위가 stdio 프로세스(stdio)나 세션(HTTP)인 레거시 의미를 선택합니다.

이중 세대 서버는 같은 엔드포인트나 프로세스에서 두 세대를 동시에 처리할 수 있습니다(**MAY**).
