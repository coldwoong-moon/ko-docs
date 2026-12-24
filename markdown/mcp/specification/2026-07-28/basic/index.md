<!-- 원문: https://modelcontextprotocol.io/specification/2026-07-28/basic/ | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 개요

Model Context Protocol은 함께 동작하는 몇 가지 핵심 구성 요소로 이루어집니다.

- **기본 프로토콜**: 핵심 JSON-RPC 메시지 타입
- **버전 관리와 호환성**: 프로토콜 버전 협상, 확장 협상, 이전 프로토콜 리비전과의 상호 운용성
- **메시지 패턴**: 요청과 응답, 다중 왕복 요청(MRTR), 구독과 알림을 포함해 핵심 프로토콜이 지원하는 메시징 패턴
- **인가**: HTTP 기반 트랜스포트를 위한 인증 및 인가 프레임워크
- **서버 기능**: 서버가 노출하는 리소스, 프롬프트, 도구
- **클라이언트 기능**: 클라이언트가 제공하는 사용자 입력 요청. 샘플링과 루트 디렉터리 목록은 [사용 중단](../deprecated.md)되었습니다
- **유틸리티**: 인수 자동 완성과 페이지네이션 같은 공통 관심사. 로깅은 [사용 중단](../deprecated.md)되었습니다

모든 구현은 기본 프로토콜, 버전 관리, 메시지 패턴을 반드시 지원해야 합니다(**MUST**). 다른 구성 요소는 애플리케이션의 구체적인 필요에 따라 구현할 수 있습니다(**MAY**).

이러한 프로토콜 계층은 관심사를 명확히 분리하면서 클라이언트와 서버 사이의 풍부한 상호작용을 가능하게 합니다. 모듈식 설계 덕분에 구현은 필요한 기능만 정확히 지원할 수 있습니다.

## 메시지

MCP 클라이언트와 서버 사이의 모든 메시지는 반드시 [JSON-RPC 2.0](https://www.jsonrpc.org/specification) 명세를 따라야 합니다(**MUST**). 프로토콜은 다음과 같은 타입의 메시지를 정의합니다.

### 요청

[요청](https://modelcontextprotocol.io/specification/2026-07-28/schema#jsonrpcrequest)은 작업을 시작하기 위해 클라이언트에서 서버로 보냅니다.

```typescript
{
  jsonrpc: "2.0";
  id: string | number;
  method: string;
  params?: {
    [key: string]: unknown;
  };
}
```

- 요청에는 문자열이나 정수 ID가 반드시 포함되어야 합니다(**MUST**).
- 기본 JSON-RPC와 달리 ID는 `null`이어서는 안 됩니다(**MUST NOT**).
- 요청 ID는 발신자가 보냈지만 아직 응답을 받지 못한 다른 요청의 ID와 일치해서는 안 됩니다(**MUST NOT**).

### 응답

응답은 요청에 대한 답으로 전송되며, 작업의 결과나 오류를 담습니다.

#### 결과 응답

[결과 응답](https://modelcontextprotocol.io/specification/2026-07-28/schema#jsonrpcresultresponse)은 작업이 성공적으로 완료되면 전송됩니다.

```typescript
{
  jsonrpc: "2.0";
  id: string | number;
  result: {
    resultType: string;
    [key: string]: unknown;
  };
}
```

- 결과 응답에는 대응하는 요청과 같은 ID가 반드시 포함되어야 합니다(**MUST**).
- 결과 응답에는 `result` 필드가 반드시 포함되어야 합니다(**MUST**).
- `result`는 어떤 JSON 객체 구조든 따를 수 있습니다(**MAY**).
- `result`에는 결과의 타입을 나타내는 `resultType` 필드가 반드시 포함되어야 합니다(**MUST**).

##### ResultType

결과의 `resultType` 필드는 반환되는 결과의 타입을 나타냅니다. MCP는 다형적 결과 타입을 지원하므로, 서버는 요청의 결과에 따라 서로 다른 구조를 반환할 수 있습니다. `resultType` 필드는 클라이언트가 `result` 객체를 파싱하고 처리하는 방법을 결정하는 데 사용할 수 있는 문자열입니다.

- `resultType`이 `"complete"`이면 요청이 성공적으로 완료되었고 결과에 최종 콘텐츠가 있음을 나타냅니다.
- `resultType`이 `"input_required"`이면 요청이 완료되지 않았고 요청을 처리하는 데 더 많은 정보가 필요함을 나타냅니다. 결과에는 필요한 추가 정보를 담은 [`InputRequiredResult`](patterns/mrtr.md#inputrequiredresult) 객체가 있습니다.
- 확장은 `ResultType` 값을 추가할 수 있습니다(**MAY**). 지원되는 `ResultType` 값의 집합은 반드시 핵심 프로토콜에 정의된 집합으로 만들고, 지원 기능을 통해 알린 지원 확장의 추가 값을 포함해야 합니다(**MUST**).
- 클라이언트가 인식하지 못하는 값의 `resultType`은 반드시 유효하지 않은 것으로 간주해야 합니다(**MUST**).
- `resultType`을 포함하지 않는 이전 프로토콜 버전을 구현한 서버와의 하위 호환성을 위해, 클라이언트는 `resultType`이 없으면 반드시 `"complete"`로 취급해야 합니다(**MUST**).

#### 오류 응답

[오류 응답](https://modelcontextprotocol.io/specification/2026-07-28/schema#jsonrpcerrorresponse)은 작업이 실패하거나 오류가 발생하면 전송됩니다.

```typescript
{
  jsonrpc: "2.0";
  id?: string | number;
  error: {
    code: number;
    message: string;
    data?: unknown;
  }
}
```

- 오류 응답에는 대응하는 요청과 같은 ID가 반드시 포함되어야 합니다(**MUST**)(형식이 잘못된 요청 때문에 ID를 읽을 수 없는 오류의 경우는 제외).
- 오류 응답에는 `code`와 `message`가 있는 `error` 필드가 반드시 포함되어야 합니다(**MUST**).
- 오류 코드는 반드시 정수여야 합니다(**MUST**).
- 오류 응답에는 중첩된 오류처럼 모든 타입의 추가 정보를 담은 `data` 멤버를 포함할 수 있습니다(**MAY**).

#### 오류 코드

MCP는 일반적인 프로토콜 실패에 표준 JSON-RPC 2.0 오류 코드(`-32700`, `-32600`부터 `-32603`까지)를 사용합니다.

JSON-RPC 2.0은 `-32000`부터 `-32099`까지의 범위를 구현에서 정의하는 서버 오류용으로 예약합니다. MCP는 이 범위를 다음과 같이 나눕니다.

- **`-32000`부터 `-32019`까지: 레거시.** 이 하위 범위의 코드는 이 정책이 도입되기 전에 구현들이 할당한 것입니다. 이 하위 범위에 새 코드를 할당해서는 안 되며(**MUST NOT**), 새 구현에서는 이 하위 범위의 코드를 아예 사용하지 않는 것이 좋습니다(**SHOULD NOT**). `-32002`(아래 참고)를 제외하고, 수신자는 이 코드들에 특정한 의미를 가정해서는 안 됩니다(**MUST NOT**).
- **`-32020`부터 `-32099`까지: MCP 명세용으로 예약됨.** 이 하위 범위의 오류 코드는 MCP 명세만이 정의하며 [스키마](https://modelcontextprotocol.io/specification/2026-07-28/schema)에 기록됩니다. 구현은 이 명세에서 정의하지 않은 이 하위 범위의 코드를 내보내서는 안 되며(**MUST NOT**), 정의된 코드는 반드시 지정된 의미로만 사용해야 합니다(**MUST**).

MCP는 다음 오류 코드를 정의합니다.

| 코드 | 이름 |
| --- | --- |
| `-32020` | [`HeaderMismatch`](https://modelcontextprotocol.io/specification/2026-07-28/schema#headermismatcherror) |
| `-32021` | [`MissingRequiredClientCapability`](https://modelcontextprotocol.io/specification/2026-07-28/schema#missingrequiredclientcapabilityerror) |
| `-32022` | [`UnsupportedProtocolVersion`](https://modelcontextprotocol.io/specification/2026-07-28/schema#unsupportedprotocolversionerror) |

이전 프로토콜 버전에서 정의한 코드는 계속 예약되며 재사용되지 않습니다. 이 프로토콜 버전의 구현은 다음 코드를 내보내서는 안 됩니다(**MUST NOT**).

- `-32002`: 리소스를 찾을 수 없음(2025-11-25 이하. `-32602`로 대체됨). 클라이언트는 이전 버전을 구현한 서버가 보낸 [`-32002`를 여전히 받아들이는 것이 좋습니다(**SHOULD**)](../server/resources.md#error-handling).
- `-32042`: URL 사용자 입력 요청 필요(2025-11-25 전용).

순전히 구현 내부의 오류(예: SDK 안에서 발생한 요청 타임아웃)에는 현재 이 명세가 코드를 할당하지 않습니다. 로컬 오류를 JSON-RPC 형태의 구조로 표시하는 구현은 이를 상대방에게서 받은 오류로 오인할 수 없게 하는 것이 좋습니다. 명세의 향후 버전에서는 예약된 하위 범위에 일반적인 로컬 오류 상황의 표준 코드를 정의할 수 있습니다.

이 명세에서 정의하지 않은 용도의 새 오류 코드는 JSON-RPC 예약 범위(`-32768`부터 `-32000`까지) 밖에서 할당하는 것이 좋습니다(**SHOULD**). 나머지 정수 공간은 애플리케이션 정의 오류에 사용할 수 있습니다.

### 알림

[알림](https://modelcontextprotocol.io/specification/2026-07-28/schema#jsonrpcnotification)은 클라이언트에서 서버로 또는 그 반대로 보내는 단방향 메시지입니다. 수신자는 응답을 보내서는 안 됩니다(**MUST NOT**).

```typescript
{
  jsonrpc: "2.0";
  method: string;
  params?: {
    [key: string]: unknown;
  };
}
```

- 알림에는 ID가 포함되어서는 안 됩니다(**MUST NOT**).

### 메시지 패턴

Model Context Protocol(MCP)은 클라이언트와 서버가 상호작용하는 방식을 정의하는 여러 [메시지 패턴](patterns/index.md)을 지원합니다.

1. **[요청과 응답](patterns/index.md#request-and-response)**: 클라이언트가 서버에 요청을 보내고, 서버가 결과나 오류로 응답합니다.
2. **[다중 왕복 요청(MRTR)](patterns/index.md#multi-round-trip-requests)**: 서버가 요청을 완료하려면 추가 클라이언트 입력(예: 사용자 입력 요청)이 필요합니다.
3. **[구독과 알림](patterns/index.md#subscribe-and-notify)**: 클라이언트가 서버의 알림 스트림을 구독하고, 알림은 발생하는 대로 전송됩니다.

## 무상태성

Model Context Protocol(MCP)은 **무상태 프로토콜**입니다. 요청을 처리하는 데 필요한 모든 정보가 요청 자체에 들어 있습니다. 서버는 각 요청을 독립적으로 처리하며, 같은 연결이나 스트림에 있더라도 이전 요청에서 상태를 추론하지 않아야 합니다.

구체적으로는 다음과 같습니다.

- 서버는 컨텍스트(예: 지원 기능, 프로토콜 버전, 클라이언트 신원)를 설정하기 위해 같은 연결의 이전 요청에 의존해서는 안 됩니다(**MUST NOT**). 모든 요청은 [`_meta`](#_meta) 필드에 이 메타데이터를 제공합니다.
- 서버는 여러 작업, 스레드, 대화와 연관된 요청을 처리할 준비가 되어 있는 것이 좋습니다(**SHOULD**).
- 서버는 관련 작업을 수행하기 위해 클라이언트가 같은 연결이나 프로세스를 재사용하도록 요구하지 않는 것이 좋습니다(**SHOULD NOT**).
- 클라이언트는 개별 작업, 스레드, 대화를 stdio 프로세스의 수명 경계로 사용하지 않는 것이 좋습니다(**SHOULD NOT**).
- 여러 요청에 걸쳐야 하는 상태(예: 오래 실행되는 작업, 애플리케이션 수준 핸들)는 반드시 클라이언트가 각 요청에서 전달하는 명시적인 식별자로 참조해야 합니다(**MUST**).

!!! note "Note"

    이는 STDIO 프로세스 같은 열린 연결이 대화나 세션이 아님을 의미합니다. 클라이언트는 같은 트랜스포트에서 관련 없는 요청을 섞어 보낼 수 있으며, 서버는 연결이나 프로세스의 동일성을 대화나 세션 연속성의 대용으로 취급해서는 안 됩니다.

[`subscriptions/listen`](patterns/subscriptions.md) 같은 오래 유지되는 요청도 여전히 요청/응답입니다. 응답이 알림의 열린 스트림일 뿐입니다. 그 상태의 범위는 아래의 연결이 아니라 요청 자체입니다.

!!! info "Info"

    요청별 모델이 SDK 코드에 어떻게 대응하는지는 [아키텍처 가이드](../../../docs/2026-07-28/learn/architecture.md#example)를 참고하세요.

## 인증

MCP는 HTTP에서 사용하는 [인가](authorization/index.md) 프레임워크를 제공합니다. HTTP 기반 트랜스포트를 사용하는 구현은 이 명세를 따르는 것이 좋습니다(**SHOULD**). 반면 STDIO 트랜스포트를 사용하는 구현은 이 명세를 따르지 말고(**SHOULD NOT**) 대신 환경에서 자격 증명을 가져오는 것이 좋습니다.

또한 클라이언트와 서버는 자체적인 사용자 정의 인증 및 인가 전략을 협상할 수 있습니다(**MAY**).

MCP 인증 메커니즘의 발전에 관해 더 논의하고 기여하려면 [GitHub 토론](https://github.com/modelcontextprotocol/specification/discussions)에 참여해 프로토콜의 미래를 함께 만들어 주세요!

## 스키마

프로토콜의 전체 명세는 [TypeScript 스키마](https://github.com/modelcontextprotocol/specification/blob/main/schema/2026-07-28/schema.ts)로 정의되어 있습니다. 이것이 모든 프로토콜 메시지와 구조의 신뢰할 수 있는 원천입니다.

다양한 자동화 도구에서 사용할 수 있도록 TypeScript 원천에서 자동으로 생성되는 [JSON Schema](https://github.com/modelcontextprotocol/specification/blob/main/schema/2026-07-28/schema.json)도 있습니다.

## JSON Schema 사용법

Model Context Protocol은 프로토콜 전반에서 유효성 검사에 JSON Schema를 사용합니다. 이 섹션에서는 MCP 메시지 안에서 JSON Schema를 어떻게 사용해야 하는지 명확히 설명합니다.

### 스키마 방언

MCP는 다음 규칙에 따라 JSON Schema를 지원합니다.

1. **기본 방언**: 스키마에 `$schema` 필드가 없으면 기본값은 [JSON Schema 2020-12](https://json-schema.org/draft/2020-12/schema)입니다
1. **명시적 방언**: 스키마는 다른 방언을 지정하기 위해 `$schema` 필드를 포함할 수 있습니다(MAY)
1. **지원되는 방언**: 구현은 반드시 최소한 2020-12를 지원해야 하며(MUST), 추가로 지원하는 방언을 문서화하는 것이 좋습니다(SHOULD)
1. **권장 사항**: 구현자는 JSON Schema 2020-12를 사용하는 것이 권장됩니다(RECOMMENDED).

### 사용 예

#### 기본 방언(2020-12):

```json
{
  "type": "object",
  "properties": {
    "name": { "type": "string" },
    "age": { "type": "integer", "minimum": 0 }
  },
  "required": ["name"]
}
```

#### 명시적 방언(draft-07):

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "properties": {
    "name": { "type": "string" },
    "age": { "type": "integer", "minimum": 0 }
  },
  "required": ["name"]
}
```

### 구현 요구 사항

- 클라이언트와 서버는 명시적인 `$schema` 필드가 없는 스키마에 대해 반드시 JSON Schema 2020-12를 지원해야 합니다(**MUST**)
- 클라이언트와 서버는 반드시 선언된 방언이나 기본 방언에 따라 스키마의 유효성을 검사해야 합니다(**MUST**). 지원하지 않는 방언은 해당 방언이 지원되지 않음을 나타내는 적절한 오류를 반환해 반드시 매끄럽게 처리해야 합니다(**MUST**).
- 클라이언트와 서버는 지원하는 스키마 방언을 문서화하는 것이 좋습니다(**SHOULD**)

### 스키마 유효성 검사

- 스키마는 반드시 선언된 방언이나 기본 방언에 따라 유효해야 합니다(**MUST**)

### `$ref` 해석

JSON Schema 2020-12는 `$ref`가 절대 URI를 가리키는 것을 허용합니다. 구현은 네트워크 URI로 해석되는 `$ref` 값을 자동으로 역참조해서는 안 됩니다(**MUST NOT**).

구현은 로컬이 아닌 `$ref`를 가져오는 선택적 모드를 제공할 수 있습니다(**MAY**). 하지만 이 모드는 반드시 기본적으로 비활성화되어 있어야 하며(**MUST**), 호스트 허용 목록을 강제하거나 최소한 루프백, 링크 로컬, 사설 네트워크 주소를 거부하고, 타임아웃과 크기 한도를 적용하고, 역참조한 URI를 로그에 기록하는 것이 좋습니다(**SHOULD**).

해석되지 않은 외부 `$ref` 때문에 유효성 검사에 실패한 스키마는 조용히 허용적인 것으로 취급하지 말고 거부하는 것이 좋습니다(**SHOULD**).

### 조합 키워드의 리소스 사용

조합 키워드(`anyOf`, `oneOf`, `allOf`, `if`/`then`/`else`)와 `$defs`는 표현력이 풍부한 스키마를 가능하게 하지만 유효성 검사 비용이 클 수 있습니다. 구현은 악의적인 스키마가 검증기에 대한 서비스 거부 벡터로 작용하지 못하도록 최대 스키마 깊이, 하위 스키마 총수의 상한, 유효성 검사별 시간 한도 같은 합리적인 제한을 적용하는 것이 좋습니다(**SHOULD**).

## 공통 필드

### `_meta`

`_meta` 프로퍼티/매개변수는 MCP에서 클라이언트와 서버가 상호작용에 추가 메타데이터를 첨부하는 데 사용합니다.

아래에 명시된 것처럼 일부 키 이름은 프로토콜 수준 메타데이터용으로 MCP가 예약합니다. 구현은 이러한 키의 값에 대해 가정해서는 안 됩니다(**MUST NOT**).

**키 이름 형식:** 유효한 `_meta` 키 이름은 선택적인 **접두사**와 **이름**이라는 두 부분으로 이루어집니다.

**접두사:**

- 지정한다면 반드시 점(`.`)으로 구분한 일련의 레이블 뒤에 슬래시(`/`)가 와야 합니다(MUST).
    - 레이블은 반드시 문자로 시작하고 문자나 숫자로 끝나야 합니다(MUST). 내부 문자는 문자, 숫자, 하이픈(`-`)일 수 있습니다.
    - 구현은 역방향 DNS 표기법을 사용하는 것이 좋습니다(SHOULD)(예: `example.com/`이 아니라 `com.example/`).
- 두 번째 레이블이 `modelcontextprotocol`이나 `mcp`인 접두사는 모두 MCP용으로 **예약**됩니다.
    - 예를 들어 `io.modelcontextprotocol/`, `dev.mcp/`, `org.modelcontextprotocol.api/`, `com.mcp.tools/`는 모두 예약됩니다.
    - 하지만 `com.example.mcp/`는 두 번째 레이블이 `example`이므로 예약되지 않습니다(NOT).

**이름:**

- 비어 있지 않다면 반드시 영숫자 문자(`[a-z0-9A-Z]`)로 시작하고 끝나야 합니다(MUST).
- 그 사이에 하이픈(`-`), 밑줄(`_`), 점(`.`), 영숫자를 포함할 수 있습니다(MAY).

**예약된 키:**

이 명세는 다음 `_meta` 키를 예약합니다.

| 키 | 설명 | 정의된 곳 |
| --- | --- | --- |
| `progressToken` | 요청에서 진행 상황 알림을 선택합니다 | [진행 상황](patterns/progress.md) |
| `io.modelcontextprotocol/protocolVersion` | 요청의 프로토콜 버전입니다 | 요청별 프로토콜 필드(아래) |
| `io.modelcontextprotocol/clientInfo` | 클라이언트 이름과 버전입니다 | 요청별 프로토콜 필드(아래) |
| `io.modelcontextprotocol/clientCapabilities` | 요청과 관련된 클라이언트 지원 기능입니다 | 요청별 프로토콜 필드(아래) |
| `io.modelcontextprotocol/logLevel` | 서버가 요청에 대해 내보내야 하는 최소 로그 수준입니다 | [로깅](../server/utilities/logging.md) |
| `io.modelcontextprotocol/serverInfo` | 서버 이름과 버전입니다 | 응답별 프로토콜 필드(아래) |
| `io.modelcontextprotocol/subscriptionId` | 알림을 원래 구독과 연관시킵니다 | [구독](patterns/subscriptions.md) |
| `traceparent`, `tracestate`, `baggage` | OpenTelemetry 추적 컨텍스트 전파입니다 | OpenTelemetry 추적 컨텍스트(아래) |

공식 [확장](versioning.md#extension-negotiation)은 `io.modelcontextprotocol/` 접두사 아래에 추가 `_meta` 키를 정의하고, 서드파티 확장은 자체 벤더 접두사를 사용합니다. 두 경우 모두 키는 확장의 문서에 명시됩니다.

**요청별 프로토콜 필드:**

클라이언트 요청은 `_meta`에 다음 `io.modelcontextprotocol/*` 필드를 담습니다. 필수로 표시된 필드는 모든 요청에 반드시 포함해야 합니다(**MUST**). 서버는 이전 연결 상태에 의존하지 않고 이를 사용해 사용 중인 프로토콜 버전과 지원 기능을 식별합니다. 버전 협상 규칙은 [버전 관리와 호환성][lifecycle]을 참고하세요.

| 키 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| `io.modelcontextprotocol/protocolVersion` | `string` | 예 | 이 요청의 프로토콜 버전입니다(예: `"2026-07-28"`) |
| `io.modelcontextprotocol/clientInfo` | `Implementation` | 아니요 | 클라이언트 이름과 버전입니다 |
| `io.modelcontextprotocol/clientCapabilities` | `ClientCapabilities` | 예 | 이 요청과 관련된 클라이언트 지원 기능입니다 |
| `io.modelcontextprotocol/logLevel` | `LoggingLevel` | 아니요 | 서버가 이 요청에 대해 내보내야 하는 최소 로그 수준입니다 |

필수 필드가 하나라도 없는 요청은 형식이 잘못된 것이며, 서버는 반드시 JSON-RPC 오류 코드 `-32602`(Invalid params)로 거부해야 합니다(**MUST**). HTTP에서 응답 상태는 반드시 `400 Bad Request`여야 합니다(**MUST**).

클라이언트는 그렇게 하지 않도록 특별히 설정된 경우가 아니라면 모든 요청에 `io.modelcontextprotocol/clientInfo`를 포함하는 것이 좋습니다(**SHOULD**).

서버는 클라이언트가 선언하지 않은 지원 기능에 의존해서는 안 됩니다(**MUST NOT**). 요청을 처리하는 데 클라이언트가 `io.modelcontextprotocol/clientCapabilities`에 포함하지 않은 지원 기능이 필요하면, 서버는 반드시 `data.requiredCapabilities`에 누락된 지원 기능을 나열한 [`MissingRequiredClientCapabilityError`](https://modelcontextprotocol.io/specification/2026-07-28/schema#missingrequiredclientcapabilityerror)(`-32021`)를 반환해야 합니다(**MUST**). HTTP에서 응답 상태는 반드시 `400 Bad Request`여야 합니다(**MUST**).

**응답별 프로토콜 필드:**

서버는 그렇게 하지 않도록 특별히 설정된 경우가 아니라면, 이전 연결 상태에 의존하지 않고 자신을 식별하기 위해 모든 결과의 `_meta`에 다음 `io.modelcontextprotocol/*` 필드를 포함하는 것이 좋습니다(**SHOULD**).

| 키 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| `io.modelcontextprotocol/serverInfo` | `Implementation` | 아니요 | 서버 이름과 버전입니다 |

!!! note "Note"

    `io.modelcontextprotocol/clientInfo`와 `io.modelcontextprotocol/serverInfo`는 발신자가 스스로 보고한 것이며 프로토콜이 검증하지 않습니다. 표시, 로깅, 디버깅을 위한 것입니다. 구현은 이를 사용해 클라이언트나 서버의 동작을 바꾸지 않는 것이 좋으며(**SHOULD NOT**), 보안 결정에 의존하지 않는 것이 좋습니다(**SHOULD NOT**).

[`subscriptions/listen`][subscriptions-listen] 스트림을 통해 전달되는 알림에는, 클라이언트가 알림을 원래 구독 요청과 연관시킬 수 있도록 서버가 반드시 `_meta`에 `io.modelcontextprotocol/subscriptionId`를 포함해야 합니다(**MUST**).

[lifecycle]: versioning.md
[subscriptions-listen]: patterns/subscriptions.md

**OpenTelemetry 추적 컨텍스트:**

위의 접두사 요구 사항에 대한 예외로, `traceparent`, `tracestate`, `baggage` 키는 [OpenTelemetry](https://opentelemetry.io/) 추적 컨텍스트 전파용으로 예약됩니다. 이 키가 있으면 그 값은 반드시 각각 [W3C Trace Context](https://www.w3.org/TR/trace-context/)와 [W3C Baggage](https://www.w3.org/TR/baggage/) 형식을 따라야 합니다(MUST).

이 예외는 기존 구현 및 [MCP용 OpenTelemetry 시맨틱 규약](https://opentelemetry.io/docs/specs/semconv/gen-ai/mcp/)과의 호환성을 유지하기 위해 존재합니다.

`_meta`에 있는 추적 컨텍스트의 비규범적 예는 다음과 같습니다.

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/call",
  "params": {
    "name": "get_weather",
    "arguments": {
      "location": "New York"
    },
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "ExampleClient",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": {},
      "traceparent": "00-0af7651916cd43dd8448eb211c80319c-00f067aa0ba902b7-01"
    }
  }
}
```

### `icons`

`icons` 프로퍼티는 서버가 리소스, 도구, 프롬프트, 구현의 시각적 식별자를 노출하는 표준화된 방법을 제공합니다. 아이콘은 시각적 맥락을 제공하고 사용 가능한 기능을 더 쉽게 찾게 해 사용자 인터페이스를 개선합니다.

아이콘은 `Icon` 객체의 배열로 표현되며, 각 아이콘에는 다음이 포함됩니다.

- `src`: 아이콘 리소스를 가리키는 URI(필수)입니다. 다음 중 하나일 수 있습니다.
    - 이미지 파일을 가리키는 HTTP/HTTPS URL
    - base64로 인코딩된 이미지 데이터가 있는 데이터 URI
- `mimeType`: 서버의 타입이 없거나 일반적인 경우에 사용하는 선택적 MIME 타입입니다
- `sizes`: 크기 지정의 선택적 배열입니다(예: `["48x48"]`, SVG 같은 확장 가능한 형식의 `["any"]`, 여러 크기의 `["48x48", "96x96"]`)
- `theme`: 아이콘 배경에 대한 선택적 테마 기본 설정(`light` 또는 `dark`)입니다

**필수 MIME 타입 지원:**

아이콘 렌더링을 지원하는 클라이언트는 반드시 최소한 다음 MIME 타입을 지원해야 합니다(**MUST**).

- `image/png` - PNG 이미지(안전하고 보편적으로 호환됨)
- `image/jpeg`(및 `image/jpg`) - JPEG 이미지(안전하고 보편적으로 호환됨)

아이콘 렌더링을 지원하는 클라이언트는 다음도 지원하는 것이 좋습니다(**SHOULD**).

- `image/svg+xml` - SVG 이미지(확장 가능하지만 아래에 언급된 보안 예방 조치가 필요함)
- `image/webp` - WebP 이미지(현대적이고 효율적인 형식)

**보안 고려 사항:**

아이콘 메타데이터의 소비자는 침해를 방지하기 위해 아이콘을 다룰 때 반드시 적절한 보안 예방 조치를 취해야 합니다(**MUST**).

- 아이콘 메타데이터와 아이콘 바이트를 신뢰할 수 없는 입력으로 취급하고 네트워크, 개인 정보, 파싱 위험을 방어합니다.
- 아이콘 URI가 HTTPS URI나 `data:` URI인지 확인합니다. 클라이언트는 `javascript:`, `file:`, `ftp:`, `ws:`, 로컬 앱 URI 스킴처럼 안전하지 않은 스킴과 리디렉션을 사용하는 아이콘 URI를 반드시 거부해야 합니다(**MUST**).
    - 스킴 변경과 다른 origin의 호스트로 향하는 리디렉션을 허용하지 않습니다.
- 지나치게 큰 이미지, 큰 치수, 과도한 프레임(예: GIF)에서 비롯되는 리소스 고갈 공격에 대비합니다.
    - 소비자는 이미지와 콘텐츠 크기에 한도를 설정할 수 있습니다(**MAY**).
- 자격 증명 없이 아이콘을 가져옵니다. 쿠키, `Authorization` 헤더, 클라이언트 자격 증명을 보내지 않습니다.
- 아이콘 URI가 서버와 같은 origin에 있는지 확인합니다. 이렇게 하면 데이터나 추적 정보가 서드파티에 노출될 위험이 최소화됩니다.
- 페이로드에 실행 가능한 콘텐츠(예: [포함된 JavaScript](https://www.w3.org/TR/SVG11/script.html)나 [확장 기능](https://www.w3.org/TR/SVG11/extend.html)이 있는 SVG)가 포함될 수 있으므로(**MAY**) 아이콘을 가져오고 렌더링할 때 주의합니다.
    - 소비자는 특정 파일 타입을 허용하지 않거나 렌더링 전에 아이콘 파일을 정제하기로 선택할 수 있습니다(**MAY**).
- 렌더링하기 전에 MIME 타입과 파일 내용의 유효성을 검사합니다. MIME 타입 정보는 참고용으로 취급합니다. 매직 바이트로 콘텐츠 타입을 감지하고, 일치하지 않거나 알 수 없는 타입이면 거부합니다.
    - 이미지 타입의 엄격한 허용 목록을 유지합니다.

**사용법:**

아이콘은 다음에 첨부할 수 있습니다.

- `Implementation`: MCP 서버/클라이언트 구현의 시각적 식별자
- `Tool`: 도구 기능의 시각적 표현
- `Prompt`: 프롬프트 템플릿 옆에 표시할 아이콘
- `Resource`: 서로 다른 리소스 타입의 시각적 표시기

서로 다른 표시 상황과 해상도를 지원하기 위해 여러 아이콘을 제공할 수 있습니다. 클라이언트는 UI 요구 사항에 따라 가장 적절한 아이콘을 선택하는 것이 좋습니다.
