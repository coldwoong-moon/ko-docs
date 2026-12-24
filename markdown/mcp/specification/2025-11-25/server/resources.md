<!-- 원문: https://modelcontextprotocol.io/specification/2025-11-25/server/resources | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 리소스

Model Context Protocol(MCP)은 서버가 리소스를 클라이언트에 노출하는 표준화된 방법을 제공합니다. 리소스를 사용하면 서버가 파일, 데이터베이스 스키마, 애플리케이션별 정보처럼 언어 모델에 컨텍스트를 제공하는 데이터를 공유할 수 있습니다. 각 리소스는 [URI](https://datatracker.ietf.org/doc/html/rfc3986)로 고유하게 식별됩니다.

## 사용자 상호작용 모델

MCP의 리소스는 **애플리케이션이 주도**하도록 설계되었으며, 호스트 애플리케이션이 필요에 따라 컨텍스트를 통합하는 방법을 결정합니다.

예를 들어 애플리케이션은 다음을 수행할 수 있습니다.

- 트리나 목록 보기에서 명시적으로 선택할 수 있도록 UI 요소로 리소스를 노출합니다
- 사용자가 사용 가능한 리소스를 검색하고 필터링할 수 있게 합니다
- 휴리스틱이나 AI 모델의 선택을 기반으로 자동 컨텍스트 포함을 구현합니다

![리소스 컨텍스트 선택기의 예](../../../../../mcp/specification/2025-11-25/server/resource-picker.png.webp)

하지만 구현은 필요에 맞는 어떤 인터페이스 패턴으로든 자유롭게 리소스를 노출할 수 있습니다. 프로토콜 자체는 특정 사용자 상호작용 모델을 강제하지 않습니다.

## 지원 기능

리소스를 지원하는 서버는 `resources` 지원 기능을 반드시 선언해야 합니다(**MUST**).

```json
{
  "capabilities": {
    "resources": {
      "subscribe": true,
      "listChanged": true
    }
  }
}
```

이 지원 기능은 두 가지 선택적 기능을 지원합니다.

- `subscribe`: 클라이언트가 개별 리소스의 변경 알림을 구독할 수 있는지를 나타냅니다.
- `listChanged`: 사용 가능한 리소스 목록이 변경될 때 서버가 알림을 내보내는지를 나타냅니다.

`subscribe`와 `listChanged`는 모두 선택 사항입니다. 서버는 둘 다 지원하지 않거나, 하나만 지원하거나, 둘 다 지원할 수 있습니다.

```json
{
  "capabilities": {
    "resources": {} // Neither feature supported
  }
}
```

```json
{
  "capabilities": {
    "resources": {
      "subscribe": true // Only subscriptions supported
    }
  }
}
```

```json
{
  "capabilities": {
    "resources": {
      "listChanged": true // Only list change notifications supported
    }
  }
}
```

## 프로토콜 메시지

### 리소스 목록 가져오기

사용 가능한 리소스를 탐색하려면 클라이언트가 `resources/list` 요청을 보냅니다. 이 작업은 [페이지네이션](utilities/pagination.md)을 지원합니다.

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
    "nextCursor": "next-page-cursor"
  }
}
```

### 리소스 읽기

리소스 내용을 가져오려면 클라이언트가 `resources/read` 요청을 보냅니다.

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
    "contents": [
      {
        "uri": "file:///project/src/main.rs",
        "mimeType": "text/x-rust",
        "text": "fn main() {\n    println!(\"Hello world!\");\n}"
      }
    ]
  }
}
```

### 리소스 템플릿

리소스 템플릿을 사용하면 서버가 [URI 템플릿](https://datatracker.ietf.org/doc/html/rfc6570)으로 매개변수화된 리소스를 노출할 수 있습니다. 인수는 [자동 완성 API](utilities/completion.md)를 통해 자동 완성할 수 있습니다.

**요청:**

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "resources/templates/list"
}
```

**응답:**

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "result": {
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
    ]
  }
}
```

### 목록 변경 알림

사용 가능한 리소스 목록이 변경되면 `listChanged` 지원 기능을 선언한 서버는 알림을 보내는 것이 좋습니다(**SHOULD**).

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/resources/list_changed"
}
```

### 구독

프로토콜은 리소스 변경에 대한 선택적 구독을 지원합니다. 클라이언트는 특정 리소스를 구독하고 리소스가 변경될 때 알림을 받을 수 있습니다.

**구독 요청:**

```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "method": "resources/subscribe",
  "params": {
    "uri": "file:///project/src/main.rs"
  }
}
```

**업데이트 알림:**

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/resources/updated",
  "params": {
    "uri": "file:///project/src/main.rs"
  }
}
```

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

    Note over Client,Server: Subscriptions
    Client->>Server: resources/subscribe
    Server-->>Client: Subscription confirmed

    Note over Client,Server: Updates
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
- `size`: 바이트 단위의 선택적 크기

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

서버는 일반적인 실패 사례에 표준 JSON-RPC 오류를 반환하는 것이 좋습니다(**SHOULD**).

- 리소스를 찾을 수 없음: `-32002`
- 내부 오류: `-32603`

오류 예는 다음과 같습니다.

```json
{
  "jsonrpc": "2.0",
  "id": 5,
  "error": {
    "code": -32002,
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
