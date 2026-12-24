<!-- 원문: https://modelcontextprotocol.io/specification/2026-07-28/server/utilities/completion | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 자동 완성

Model Context Protocol(MCP)은 서버가 프롬프트와 리소스 템플릿의 인수에 대한 자동 완성 제안을 제공하는 표준화된 방법을 제공합니다. 사용자가 특정 프롬프트(이름으로 식별됨)나 리소스 템플릿(URI로 식별됨)의 인수 값을 채울 때 서버는 상황에 맞는 제안을 제공할 수 있습니다.

!!! note "Note"

    간결함을 위해 이 페이지의 요청 예제에서는 `_meta` 요청 메타데이터(`io.modelcontextprotocol/protocolVersion`, `io.modelcontextprotocol/clientInfo`, `io.modelcontextprotocol/clientCapabilities`)를 생략합니다. 모든 요청에는 필수 `_meta` 필드가 반드시 포함되어야 합니다(**MUST**). [`_meta`](../../basic/index.md#_meta)를 참고하세요.

## 사용자 상호작용 모델

MCP의 자동 완성은 IDE 코드 완성과 비슷한 대화형 사용자 경험을 지원하도록 설계되었습니다.

예를 들어 애플리케이션은 사용자가 입력하는 동안 드롭다운이나 팝업 메뉴에 자동 완성 제안을 표시하고, 사용 가능한 옵션을 필터링하고 선택할 수 있게 할 수 있습니다.

하지만 구현은 필요에 맞는 어떤 인터페이스 패턴으로든 자유롭게 자동 완성을 노출할 수 있습니다. 프로토콜 자체는 특정 사용자 상호작용 모델을 강제하지 않습니다.

## 지원 기능

자동 완성을 지원하는 서버는 `completions` 지원 기능을 반드시 선언해야 합니다(**MUST**).

```json
{
  "capabilities": {
    "completions": {}
  }
}
```

## 프로토콜 메시지

### 자동 완성 요청하기

자동 완성 제안을 받으려면 클라이언트가 참조 타입으로 무엇을 완성하는지 지정하는 `completion/complete` 요청을 보냅니다.

**요청:**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "completion/complete",
  "params": {
    "ref": {
      "type": "ref/prompt",
      "name": "code_review"
    },
    "argument": {
      "name": "language",
      "value": "py"
    }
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
    "completion": {
      "values": ["python", "pytorch", "pyside"],
      "total": 10,
      "hasMore": true
    }
  }
}
```

인수가 여러 개인 프롬프트나 URI 템플릿의 경우, 클라이언트는 이후 요청에 컨텍스트를 제공하기 위해 `context.arguments` 객체에 이전 완성 값을 포함하는 것이 좋습니다.

**요청:**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "completion/complete",
  "params": {
    "ref": {
      "type": "ref/prompt",
      "name": "code_review"
    },
    "argument": {
      "name": "framework",
      "value": "fla"
    },
    "context": {
      "arguments": {
        "language": "python"
      }
    }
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
    "completion": {
      "values": ["flask"],
      "total": 1,
      "hasMore": false
    }
  }
}
```

### 참조 타입

프로토콜은 두 가지 타입의 자동 완성 참조를 지원합니다.

| 타입 | 설명 | 예 |
| --- | --- | --- |
| `ref/prompt` | 이름으로 프롬프트를 참조합니다 | `{"type": "ref/prompt", "name": "code_review"}` |
| `ref/resource` | 리소스 URI나 URI 템플릿을 참조합니다 | `{"type": "ref/resource", "uri": "file:///{path}"}` |

### 자동 완성 결과

서버는 관련성 순으로 정렬된 완성 값의 배열을 다음과 함께 반환합니다.

- 응답당 최대 100개 항목
- 일치하는 사용 가능한 항목의 선택적 총수
- 추가 결과가 있는지 나타내는 불리언

## 메시지 흐름

```mermaid
sequenceDiagram
    participant Client
    participant Server

    Note over Client: User types argument
    Client->>Server: completion/complete
    Server-->>Client: Completion suggestions

    Note over Client: User continues typing
    Client->>Server: completion/complete
    Server-->>Client: Refined suggestions
```

## 데이터 타입

### CompleteRequest

- `ref`: `PromptReference` 또는 `ResourceTemplateReference`입니다. `ResourceTemplateReference`의 경우 `uri`는 URI나 URI 템플릿입니다.
- `argument`: 다음을 포함하는 객체입니다.
    - `name`: 인수 이름
    - `value`: 현재 값
- `context`: 다음을 포함하는 선택적 객체입니다.
    - `arguments`: 이미 결정된 인수 이름과 값의 선택적 매핑

### CompleteResult

- `completion`: 다음을 포함하는 객체입니다.
    - `values`: 제안의 배열(최대 100개)
    - `total`: 일치 항목의 선택적 총수
    - `hasMore`: 추가 결과를 나타내는 선택적 플래그

## 오류 처리

서버는 일반적인 실패 사례에 표준 JSON-RPC 오류를 반환하는 것이 좋습니다(**SHOULD**).

- 메서드를 찾을 수 없음: `-32601`(Capability not supported)
- 유효하지 않은 프롬프트 이름: `-32602`(Invalid params)
- 필수 인수 누락: `-32602`(Invalid params)
- 내부 오류: `-32603`(Internal error)

## 구현 고려 사항

1. 서버는 다음을 수행하는 것이 좋습니다(**SHOULD**).
    - 관련성 순으로 정렬된 제안을 반환합니다
    - 적절한 경우 퍼지 매칭을 구현합니다
    - 자동 완성 요청의 속도를 제한합니다
    - 모든 입력의 유효성을 검사합니다

2. 클라이언트는 다음을 수행하는 것이 좋습니다(**SHOULD**).
    - 빠르게 이어지는 자동 완성 요청을 디바운스합니다
    - 적절한 경우 자동 완성 결과를 캐시합니다
    - 누락되거나 부분적인 결과를 매끄럽게 처리합니다

## 보안

구현은 반드시 다음을 수행해야 합니다(**MUST**).

- 모든 자동 완성 입력의 유효성을 검사합니다
- 적절한 속도 제한을 구현합니다
- 민감한 제안에 대한 접근을 제어합니다
- 자동 완성을 통한 정보 노출을 방지합니다
