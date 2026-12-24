<!-- 원문: https://modelcontextprotocol.io/specification/2024-11-05/server/utilities/logging | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 로깅

Model Context Protocol(MCP)은 서버가 구조화된 로그 메시지를 클라이언트에 보내는 표준화된 방법을 제공합니다. 클라이언트는 최소 로그 수준을 설정해 로깅의 상세 정도를 제어할 수 있으며, 서버는 심각도 수준, 선택적 로거 이름, JSON으로 직렬화할 수 있는 임의의 데이터를 담은 알림을 보냅니다.

## 사용자 상호작용 모델

구현은 필요에 맞는 어떤 인터페이스 패턴으로든 자유롭게 로깅을 노출할 수 있습니다. 프로토콜 자체는 특정 사용자 상호작용 모델을 강제하지 않습니다.

## 지원 기능

로그 메시지 알림을 내보내는 서버는 `logging` 지원 기능을 반드시 선언해야 합니다(**MUST**).

```json
{
  "capabilities": {
    "logging": {}
  }
}
```

## 로그 수준

프로토콜은 [RFC 5424](https://datatracker.ietf.org/doc/html/rfc5424#section-6.2.1)에 명시된 표준 syslog 심각도 수준을 따릅니다.

| 수준 | 설명 | 사용 사례 예 |
| --- | --- | --- |
| debug | 자세한 디버깅 정보 | 함수 진입/종료 지점 |
| info | 일반적인 정보 메시지 | 작업 진행 상황 업데이트 |
| notice | 정상이지만 중요한 이벤트 | 설정 변경 |
| warning | 경고 상황 | 사용 중단된 기능 사용 |
| error | 오류 상황 | 작업 실패 |
| critical | 심각한 상황 | 시스템 구성 요소 장애 |
| alert | 즉시 조치가 필요함 | 데이터 손상 감지 |
| emergency | 시스템을 사용할 수 없음 | 전체 시스템 장애 |

## 프로토콜 메시지

### 로그 수준 설정하기

최소 로그 수준을 설정하려면 클라이언트가 `logging/setLevel` 요청을 보낼 수 있습니다(**MAY**).

**요청:**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "logging/setLevel",
  "params": {
    "level": "info"
  }
}
```

### 로그 메시지 알림

서버는 `notifications/message` 알림으로 로그 메시지를 보냅니다.

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/message",
  "params": {
    "level": "error",
    "logger": "database",
    "data": {
      "error": "Connection failed",
      "details": {
        "host": "localhost",
        "port": 5432
      }
    }
  }
}
```

## 메시지 흐름

```mermaid
sequenceDiagram
    participant Client
    participant Server

    Note over Client,Server: Configure Logging
    Client->>Server: logging/setLevel (info)
    Server-->>Client: Empty Result

    Note over Client,Server: Server Activity
    Server--)Client: notifications/message (info)
    Server--)Client: notifications/message (warning)
    Server--)Client: notifications/message (error)

    Note over Client,Server: Level Change
    Client->>Server: logging/setLevel (error)
    Server-->>Client: Empty Result
    Note over Server: Only sends error level<br/>and above
```

## 오류 처리

서버는 일반적인 실패 사례에 표준 JSON-RPC 오류를 반환하는 것이 좋습니다(**SHOULD**).

- 유효하지 않은 로그 수준: `-32602`(Invalid params)
- 설정 오류: `-32603`(Internal error)

## 구현 고려 사항

1. 서버는 다음을 수행하는 것이 좋습니다(**SHOULD**).
    - 로그 메시지의 속도를 제한합니다
    - data 필드에 관련 컨텍스트를 포함합니다
    - 일관된 로거 이름을 사용합니다
    - 민감한 정보를 제거합니다

2. 클라이언트는 다음을 수행할 수 있습니다(**MAY**).
    - UI에 로그 메시지를 표시합니다
    - 로그 필터링/검색을 구현합니다
    - 심각도를 시각적으로 표시합니다
    - 로그 메시지를 영구 저장합니다

## 보안

1. 로그 메시지에는 다음이 포함되어서는 안 됩니다(**MUST NOT**).
    - 자격 증명이나 시크릿
    - 개인 식별 정보
    - 공격에 도움이 될 수 있는 내부 시스템 세부 정보

2. 구현은 다음을 수행하는 것이 좋습니다(**SHOULD**).
    - 메시지의 속도를 제한합니다
    - 모든 데이터 필드의 유효성을 검사합니다
    - 로그 접근을 제어합니다
    - 민감한 콘텐츠를 모니터링합니다
