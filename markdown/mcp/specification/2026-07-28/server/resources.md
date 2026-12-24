<!-- 원문: https://modelcontextprotocol.io/specification/2026-07-28/server/resources | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 리소스

Model Context Protocol(MCP)은 서버가 리소스를 클라이언트에 노출하는 표준화된 방법을 제공합니다. 리소스를 사용하면 서버가 파일, 데이터베이스 스키마, 애플리케이션별 정보처럼 언어 모델에 컨텍스트를 제공하는 데이터를 공유할 수 있습니다. 각 리소스는 [URI](https://datatracker.ietf.org/doc/html/rfc3986)로 고유하게 식별됩니다.

!!! note "Note"

    간결함을 위해 이 페이지의 요청 예제에서는 `_meta` 요청 메타데이터(`io.modelcontextprotocol/protocolVersion`, `io.modelcontextprotocol/clientInfo`, `io.modelcontextprotocol/clientCapabilities`)를 생략합니다. 모든 요청에는 필수 `_meta` 필드가 반드시 포함되어야 합니다(**MUST**). [`_meta`](../basic/index.md#_meta)를 참고하세요.

## 사용자 상호작용 모델

MCP의 리소스는 **애플리케이션이 주도**하도록 설계되었으며, 호스트 애플리케이션이 필요에 따라 컨텍스트를 통합하는 방법을 결정합니다.

예를 들어 애플리케이션은 다음을 수행할 수 있습니다.

- 트리나 목록 보기에서 명시적으로 선택할 수 있도록 UI 요소로 리소스를 노출합니다
- 사용자가 사용 가능한 리소스를 검색하고 필터링할 수 있게 합니다
- 휴리스틱이나 AI 모델의 선택을 기반으로 자동 컨텍스트 포함을 구현합니다

![리소스 컨텍스트 선택기의 예](../../../../../mcp/specification/2026-07-28/server/resource-picker.png.webp)

하지만 구현은 필요에 맞는 어떤 인터페이스 패턴으로든 자유롭게 리소스를 노출할 수 있습니다. 프로토콜 자체는 특정 사용자 상호작용 모델을 강제하지 않습니다.

## 지원 기능

리소스를 지원하는 서버는 `resources` 지원 기능을 반드시 선언해야 합니다(**MUST**).

```json
{
  "capabilities": {
    "resources": {
      "listChanged": true,
      "subscribe": true
    }
  }
}
```

이 지원 기능은 두 가지 선택적 기능을 지원합니다.

- `listChanged`: 사용 가능한 리소스 목록이 변경될 때 서버가 알림을 내보내는지를 나타냅니다.
- `subscribe`: `resourceSubscriptions` 필터를 사용하는 `subscriptions/listen`으로 요청된 리소스에 대해 서버가 리소스별 업데이트 알림을 지원하는지를 나타냅니다.

서버는 두 기능을 각각 독립적으로 알리거나, 함께 알리거나, 둘 다 알리지 않을 수 있습니다.

`listChanged`와 `subscribe`를 모두 지원하지 않는 서버는 두 필드를 모두 생략할 수 있습니다.

```json
{
  "capabilities": {
    "resources": {}
  }
}
```

`resources` 지원 기능을 선언한 서버는 `resources/list` 요청에 반드시 요청하는 클라이언트가 현재 사용할 수 있는 리소스 집합으로 응답해야 합니다(**MUST**). 이 집합은 비어 있을 수 있고(**MAY**) 시간이 지남에 따라 변경될 수 있지만(**MAY**)([목록 변경 알림](#list-changed-notification) 참고), 연결별로 또는 연결의 다른 요청에 따른 부작용으로 달라져서는 안 됩니다(**MUST NOT**). 자격 증명은 연결 상태가 아니라 요청별 입력이므로, 집합은 요청에 제시된 인가에 따라 달라질 수 있습니다(**MAY**). 예를 들어 호출자에게 부여된 스코프가 허용하는 리소스만 반환할 수 있습니다.

## 프로토콜 메시지

### 리소스 목록 가져오기

사용 가능한 리소스를 탐색하려면 클라이언트가 `resources/list` 요청을 보냅니다. 이 작업은 [페이지네이션](utilities/pagination.md)과 [캐싱](utilities/caching.md)을 지원합니다.

**요청:**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "resources/list",
  "params": {
    "cursor": "optional-cursor-value"
  }
}
```

**응답:**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "resultType": "complete",
    "resources": [
      {
        "uri": "file:///project/src/main.rs",
        "name": "main.rs",
        "title": "Rust Software Application Main File",
        "description": "Primary application entry point",
        "mimeType": "text/x-rust",
        "icons": [
          {
            "src": "https://example.com/rust-file-icon.png",
            "mimeType": "image/png",
            "sizes": ["48x48"]
          }
        ]
      }
    ],
    "nextCursor": "next-page-cursor",
    "ttlMs": 300000,
    "cacheScope": "public"
  }
}
```

### 리소스 읽기

리소스 내용을 가져오려면 클라이언트가 `resources/read` 요청을 보냅니다. 이 작업은 [캐싱](utilities/caching.md)을 지원합니다.

**요청:**

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "resources/read",
  "params": {
    "uri": "file:///project/src/main.rs"
  }
}
```

**응답:**

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "resultType": "complete",
    "contents": [
      {
        "uri": "file:///project/src/main.rs",
        "mimeType": "text/x-rust",
        "text": "fn main() {\n    println!(\"Hello world!\");\n}"
      }
    ],
    "ttlMs": 60000,
    "cacheScope": "private"
  }
}
```

서버는 하나의 `resources/read` 요청에 대한 응답으로 여러 리소스 내용을 반환할 수 있습니다(**MAY**). 예를 들어 디렉터리 리소스를 읽으면 서버는 여러 파일의 내용을 반환할 수 있습니다.

서버는 리소스를 읽기 전에 추가 입력이 필요함을 나타내기 위해 `resources/read`에 [`InputRequiredResult`](../basic/patterns/mrtr.md#inputrequiredresult)로 응답할 수도 있습니다(**MAY**). 이는 [다중 왕복 요청](../basic/patterns/mrtr.md#multi-round-trip-requests) 메커니즘을 따릅니다. 요청을 재시도할 때 클라이언트는 요청 매개변수에 `inputResponses`와, 서버가 제공한 경우 `requestState`를 포함합니다.

또는 `uri`의 스킴이 `https://`이면 클라이언트가 웹에서 직접 리소스를 가져올 수 있습니다. 자세한 내용은 [일반적인 URI 스킴 섹션](#https)을 참고하세요.

### 리소스 템플릿

리소스 템플릿을 사용하면 서버가 [URI 템플릿](https://datatracker.ietf.org/doc/html/rfc6570)으로 매개변수화된 리소스를 노출할 수 있습니다. 인수는 [자동 완성 API](utilities/completion.md)를 통해 자동 완성할 수 있습니다. 이 작업은 [페이지네이션](utilities/pagination.md)과 [캐싱](utilities/caching.md)을 지원합니다.

**요청:**

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "resources/templates/list",
  "params": {
    "cursor": "optional-cursor-value"
  }
}
```

**응답:**

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "result": {
    "resultType": "complete",
    "resourceTemplates": [
      {
        "uriTemplate": "file:///{path}",
        "name": "Project Files",
        "title": "📁 Project Files",
        "description": "Access files in the project directory",
        "mimeType": "application/octet-stream",
        "icons": [
          {
            "src": "https://example.com/folder-icon.png",
            "mimeType": "image/png",
            "sizes": ["48x48"]
          }
        ]
      }
    ],
    "nextCursor": "next-page-cursor",
    "ttlMs": 300000,
    "cacheScope": "public"
  }
}
```

### 목록 변경 알림

사용 가능한 리소스 목록이 변경되면 `listChanged` 지원 기능을 선언한 서버는 `resourcesListChanged: true`로 [`subscriptions/listen`][subscriptions] 스트림을 연 클라이언트에 알림을 보내는 것이 좋습니다(**SHOULD**).

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/resources/list_changed",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/subscriptionId": "listen-1"
    }
  }
}
```

### 구독

클라이언트는 `notifications.resourceSubscriptions`에 리소스 URI를 나열한 [`subscriptions/listen`][subscriptions-listen] 요청을 보내 특정 리소스의 변경 알림을 구독합니다. 감시 중인 리소스가 변경될 때마다 서버는 결과 스트림으로 `notifications/resources/updated`를 전달합니다.

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/resources/updated",
  "params": {
    "_meta": { "io.modelcontextprotocol/subscriptionId": 4 },
    "uri": "file:///project/src/main.rs"
  }
}
```

전체 프로토콜 메커니즘(확인, `subscriptionId` 연관, 취소)은 [구독][subscriptions]을 참고하세요.

[subscriptions-listen]: https://modelcontextprotocol.io/specification/2026-07-28/schema#subscriptionslistenrequest
[subscriptions]: ../basic/patterns/subscriptions.md

## 메시지 흐름

```mermaid
sequenceDiagram
    participant Client
    participant Server

    Note over Client,Server: Resource Discovery
    Client->>Server: resources/list
    Server-->>Client: List of resources

    Note over Client,Server: Resource Template Discovery
    Client->>Server: resources/templates/list
    Server-->>Client: List of resource templates

    Note over Client,Server: Resource Access
    Client->>Server: resources/read
    Server-->>Client: Resource contents

    Note over Client,Server: Subscribe to changes
    Client->>Server: subscriptions/listen (resourceSubscriptions)
    Server--)Client: notifications/subscriptions/acknowledged

    Note over Client,Server: Resource updated
    Server--)Client: notifications/resources/updated
    Client->>Server: resources/read
    Server-->>Client: Updated contents
```

## 데이터 타입

### 리소스

리소스 정의에는 다음이 포함됩니다.

- `uri`: 리소스의 고유 식별자
- `name`: 리소스의 이름
- `title`: 표시 목적으로 사용하는, 사람이 읽을 수 있는 선택적 리소스 이름
- `description`: 선택적 설명
- `icons`: 사용자 인터페이스에 표시할 선택적 아이콘 배열
- `mimeType`: 선택적 MIME 타입
- `annotations`: 선택적 [어노테이션](#annotations)
- `size`: 바이트 단위의 선택적 크기

### 리소스 템플릿 정의

리소스 템플릿 정의에는 다음이 포함됩니다.

- `uriTemplate`: 리소스 URI를 구성하는 [URI 템플릿](https://datatracker.ietf.org/doc/html/rfc6570)
- `name`: 리소스 템플릿의 이름
- `title`: 표시 목적으로 사용하는, 사람이 읽을 수 있는 선택적 리소스 템플릿 이름
- `description`: 선택적 설명
- `icons`: 사용자 인터페이스에 표시할 선택적 아이콘 배열
- `mimeType`: 선택적 MIME 타입. 템플릿과 일치하는 모든 리소스의 타입이 같은 경우에만 포함됨
- `annotations`: 선택적 [어노테이션](#annotations)

### 리소스 내용

리소스는 텍스트나 바이너리 데이터를 포함할 수 있습니다.

#### 텍스트 콘텐츠

```json
{
  "uri": "file:///example.txt",
  "mimeType": "text/plain",
  "text": "Resource content"
}
```

#### 바이너리 콘텐츠

```json
{
  "uri": "file:///example.png",
  "mimeType": "image/png",
  "blob": "base64-encoded-data"
}
```

### 어노테이션

리소스, 리소스 템플릿, 콘텐츠 블록은 리소스를 사용하거나 표시하는 방법에 관한 힌트를 클라이언트에 제공하는 선택적 어노테이션을 지원합니다.

- **`audience`**: 이 리소스의 의도된 대상을 나타내는 배열입니다. 유효한 값은 `"user"`와 `"assistant"`입니다. 예를 들어 `["user", "assistant"]`는 둘 다에 유용한 콘텐츠를 나타냅니다.
- **`priority`**: 이 리소스의 중요도를 나타내는 0.0에서 1.0 사이의 숫자입니다. 값 1은 "가장 중요함"(사실상 필수)을, 0은 "가장 중요하지 않음"(완전히 선택 사항)을 의미합니다.
- **`lastModified`**: 리소스가 마지막으로 수정된 시간을 나타내는 ISO 8601 형식의 타임스탬프입니다(예: `"2025-01-12T15:00:58Z"`).

어노테이션이 있는 리소스의 예는 다음과 같습니다.

```json
{
  "uri": "file:///project/README.md",
  "name": "README.md",
  "title": "Project Documentation",
  "mimeType": "text/markdown",
  "annotations": {
    "audience": ["user"],
    "priority": 0.8,
    "lastModified": "2025-01-12T15:00:58Z"
  }
}
```

클라이언트는 이러한 어노테이션을 사용해 다음을 수행할 수 있습니다.

- 의도된 대상을 기준으로 리소스를 필터링합니다
- 컨텍스트에 포함할 리소스의 우선순위를 정합니다
- 수정 시간을 표시하거나 최신순으로 정렬합니다

## 일반적인 URI 스킴

프로토콜은 여러 표준 URI 스킴을 정의합니다. 이 목록이 전부는 아니며, 구현은 언제든지 추가적인 사용자 정의 URI 스킴을 자유롭게 사용할 수 있습니다.

### https://

웹에서 사용할 수 있는 리소스를 나타내는 데 사용합니다.

서버는 클라이언트가 스스로 웹에서 직접 리소스를 가져와 로드할 수 있을 때에만, 즉 MCP 서버를 통해 리소스를 읽을 필요가 없을 때에만 이 스킴을 사용하는 것이 좋습니다(**SHOULD**).

다른 사용 사례의 경우, 서버 자체가 인터넷으로 리소스 내용을 다운로드하더라도 서버는 다른 URI 스킴을 우선 사용하거나 사용자 정의 스킴을 정의하는 것이 좋습니다(**SHOULD**).

### file://

파일 시스템처럼 동작하는 리소스를 식별하는 데 사용합니다. 하지만 리소스가 실제 물리적 파일 시스템에 대응할 필요는 없습니다.

MCP 서버는 표준 MIME 타입이 따로 없는 일반 파일이 아닌 파일(예: 디렉터리)을 나타내기 위해 `inode/directory` 같은 [XDG MIME 타입](https://specifications.freedesktop.org/shared-mime-info-spec/0.14/ar01s02.html#id-1.3.14)으로 file:// 리소스를 식별할 수 있습니다(**MAY**).

### git://

Git 버전 관리 통합입니다.

### 사용자 정의 URI 스킴

사용자 정의 URI 스킴은 위의 지침을 고려하면서 반드시 [RFC3986](https://datatracker.ietf.org/doc/html/rfc3986)을 따라야 합니다(**MUST**).

## 오류 처리

요청된 리소스가 존재하지 않으면 서버는 반드시 코드가 `-32602`(Invalid Params)인 JSON-RPC 오류를 반환해야 합니다(**MUST**). 내부 오류에는 `-32603`을 반환하는 것이 좋습니다(**SHOULD**).

이전 프로토콜 버전에서 이 코드를 사용했으므로, 하위 호환성을 위해 클라이언트는 `-32002`도 리소스를 찾을 수 없음 오류로 받아들이는 것이 좋습니다(**SHOULD**).

서버는 존재하지 않는 리소스에 대해 빈 `contents` 배열을 반환해서는 안 됩니다(**MUST NOT**). 빈 배열은 모호합니다. 리소스가 존재하지만 내용이 없다는 의미일 수도 있고, 아예 존재하지 않는다는 의미일 수도 있습니다.

오류 예는 다음과 같습니다.

```json
{
  "jsonrpc": "2.0",
  "id": 5,
  "error": {
    "code": -32602,
    "message": "Resource not found",
    "data": {
      "uri": "file:///nonexistent.txt"
    }
  }
}
```

## 보안 고려 사항

1. 서버는 모든 리소스 URI의 유효성을 반드시 검사해야 합니다(**MUST**)
2. 민감한 리소스에는 접근 제어를 구현하는 것이 좋습니다(**SHOULD**)
3. 바이너리 데이터는 반드시 올바르게 인코딩해야 합니다(**MUST**)
4. 작업 전에 리소스 권한을 확인하는 것이 좋습니다(**SHOULD**)
5. 서버는 `file://` 리소스를 제공할 때 디렉터리 순회 공격을 방지하기 위해 파일 경로를 반드시 정제해야 합니다(**MUST**)
