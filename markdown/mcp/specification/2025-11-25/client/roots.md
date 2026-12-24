<!-- 원문: https://modelcontextprotocol.io/specification/2025-11-25/client/roots | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 루트

Model Context Protocol(MCP)은 클라이언트가 파일 시스템 "루트"를 서버에 노출하는 표준화된 방법을 제공합니다. 루트는 서버가 파일 시스템 안에서 동작할 수 있는 경계를 정의해, 서버가 어떤 디렉터리와 파일에 접근할 수 있는지 이해할 수 있게 합니다. 서버는 이를 지원하는 클라이언트에 루트 목록을 요청하고 그 목록이 변경될 때 알림을 받을 수 있습니다.

## 사용자 상호작용 모델

MCP의 루트는 일반적으로 작업 공간이나 프로젝트 설정 인터페이스를 통해 노출됩니다.

예를 들어 구현은 서버가 접근해야 하는 디렉터리와 파일을 사용자가 선택할 수 있는 작업 공간/프로젝트 선택기를 제공할 수 있습니다. 이를 버전 관리 시스템이나 프로젝트 파일에서 작업 공간을 자동으로 감지하는 기능과 결합할 수 있습니다.

하지만 구현은 필요에 맞는 어떤 인터페이스 패턴으로든 자유롭게 루트를 노출할 수 있습니다. 프로토콜 자체는 특정 사용자 상호작용 모델을 강제하지 않습니다.

## 지원 기능

루트를 지원하는 클라이언트는 [초기화](../basic/lifecycle.md#initialization) 중에 `roots` 지원 기능을 반드시 선언해야 합니다(**MUST**).

```json
{
  "capabilities": {
    "roots": {
      "listChanged": true
    }
  }
}
```

`listChanged`는 루트 목록이 변경될 때 클라이언트가 알림을 내보내는지를 나타냅니다.

## 프로토콜 메시지

### 루트 목록 가져오기

루트를 가져오려면 서버가 `roots/list` 요청을 보냅니다.

**요청:**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "roots/list"
}
```

**응답:**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "roots": [
      {
        "uri": "file:///home/user/projects/myproject",
        "name": "My Project"
      }
    ]
  }
}
```

### 루트 목록 변경

루트가 변경되면 `listChanged`를 지원하는 클라이언트는 반드시 알림을 보내야 합니다(**MUST**).

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/roots/list_changed"
}
```

## 메시지 흐름

```mermaid
sequenceDiagram
    participant Server
    participant Client

    Note over Server,Client: Discovery
    Server->>Client: roots/list
    Client-->>Server: Available roots

    Note over Server,Client: Changes
    Client--)Server: notifications/roots/list_changed
    Server->>Client: roots/list
    Client-->>Server: Updated roots
```

## 데이터 타입

### 루트

루트 정의에는 다음이 포함됩니다.

- `uri`: 루트의 고유 식별자입니다. 현재 명세에서는 반드시 `file://` URI여야 합니다(**MUST**).
- `name`: 표시 목적으로 사용하는, 사람이 읽을 수 있는 선택적 이름입니다.

여러 사용 사례의 루트 예는 다음과 같습니다.

#### 프로젝트 디렉터리

```json
{
  "uri": "file:///home/user/projects/myproject",
  "name": "My Project"
}
```

#### 여러 저장소

```json
[
  {
    "uri": "file:///home/user/repos/frontend",
    "name": "Frontend Repository"
  },
  {
    "uri": "file:///home/user/repos/backend",
    "name": "Backend Repository"
  }
]
```

## 오류 처리

클라이언트는 일반적인 실패 사례에 표준 JSON-RPC 오류를 반환하는 것이 좋습니다(**SHOULD**).

- 클라이언트가 루트를 지원하지 않음: `-32601`(Method not found)
- 내부 오류: `-32603`

오류 예는 다음과 같습니다.

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "error": {
    "code": -32601,
    "message": "Roots not supported",
    "data": {
      "reason": "Client does not have roots capability"
    }
  }
}
```

## 보안 고려 사항

1. 클라이언트는 반드시 다음을 수행해야 합니다(**MUST**).
    - 적절한 권한이 있는 루트만 노출합니다
    - 경로 순회를 방지하기 위해 모든 루트 URI의 유효성을 검사합니다
    - 적절한 접근 제어를 구현합니다
    - 루트의 접근 가능성을 모니터링합니다

2. 서버는 다음을 수행하는 것이 좋습니다(**SHOULD**).
    - 루트를 사용할 수 없게 되는 경우를 처리합니다
    - 작업 중에 루트 경계를 준수합니다
    - 제공된 루트를 기준으로 모든 경로의 유효성을 검사합니다

## 구현 지침

1. 클라이언트는 다음을 수행하는 것이 좋습니다(**SHOULD**).
    - 서버에 루트를 노출하기 전에 사용자에게 동의를 요청합니다
    - 루트 관리를 위한 명확한 사용자 인터페이스를 제공합니다
    - 노출하기 전에 루트의 접근 가능성을 확인합니다
    - 루트 변경을 모니터링합니다

2. 서버는 다음을 수행하는 것이 좋습니다(**SHOULD**).
    - 사용하기 전에 루트 지원 기능을 확인합니다
    - 루트 목록 변경을 매끄럽게 처리합니다
    - 작업에서 루트 경계를 준수합니다
    - 루트 정보를 적절히 캐시합니다
