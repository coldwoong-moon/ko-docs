<!-- 원문: https://modelcontextprotocol.io/seps/2575-stateless-mcp | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# SEP-2575: MCP를 무상태로 만들기

MCP를 무상태로 만들기

Final

Standards Track

!!! note "Note"

    이 SEP는 Final 상태에 도달했으며, 승인된 설계의 역사적 기록으로 보존됩니다. 확정 이후 프로토콜에 이루어진 변경은 여기에 반영되지 않습니다. 권위 있는 요구 사항은 [현재 명세](../specification/2026-07-28/index.md)와 그 변경 로그를 참고하세요.

| 항목         | 값                                                                                                                                                                                                                                                                                                  |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **SEP**       | 2575                                                                                                                                                                                                                                                                                                   |
| **제목**     | MCP를 무상태로 만들기 |
| **상태**    | Final                                                                                                                                                                                                                                                                                                  |
| **유형**      | Standards Track                                                                                                                                                                                                                                                                                        |
| **작성일**   | 2025-06-18                                                                                                                                                                                                                                                                                             |
| **작성자** | Jonathan Hefner ([@jonathanhefner](https://github.com/jonathanhefner)), Mark Roth ([@markdroth](https://github.com/markdroth)), Shaun Smith ([@evalstate](https://github.com/evalstate)), Harvey Tuch ([@htuch](https://github.com/htuch)), Kurtis Van Gent ([@kurtisvg](https://github.com/kurtisvg)) |
| **후원자**   | Kurtis Van Gent ([@kurtisvg](https://github.com/kurtisvg))                                                                                                                                                                                                                                             |
| **PR**        | [#2575](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2575)                                                                                                                                                                                                                        |

---

## 초록

모든 요청이 자기 완결적이고 따로 떼어 놓아도 이해할 수 있는 진정한 무상태 프로토콜은 본질적인 단순성, 확장성, 신뢰성 덕분에 매우 바람직합니다. 현재 Model Context Protocol(MCP)은 기본적으로 무상태가 아닙니다. 명세는 클라이언트와 서버 사이에 세션 상태를 수립하는 초기화 핸드셰이크를 요구하며, 이 상태는 연결이 지속되는 동안 유지됩니다.

이러한 본질적인 상태 유지 특성 때문에 MCP를 대규모로 운영하기가 어렵습니다. 예를 들어 클라이언트의 세션이 그 상태를 보유한 특정 서버 인스턴스에 결합되므로, MCP 서버를 표준 로드 밸런서 뒤에 두기가 까다롭습니다.

이 제안은 프로토콜의 복잡성과 상태에 대해 "쓴 만큼 지불하는(pay as you go)" 모델을 채택하여 **무상태 MCP를 기본으로 만들기** 위한 일련의 변경을 설명합니다. 이 모델에서는 단순한 무상태 기능을 기본으로 제공하고, 상태를 유지하는 오래 지속되는 연결의 오버헤드는 그 기능이 실제로 필요한 경우에만 도입합니다.

구체적으로 이 SEP는 상태를 수립하는 초기화 핸드셰이크를 제거하고 이를 개별적인 무상태 대안으로 대체할 것을 제안합니다. 이 첫 단계를 통해 각 요청을 독립적으로 처리할 수 있게 되어, 서버 측 로직이 단순해지고 견고하고 확장 가능한 배포의 길이 열립니다.

## 동기

현재 Model Context Protocol(MCP) 명세는 상태를 유지하는 초기화 핸드셰이크를 의무화합니다. 이 설계 선택은 확장성, 신뢰성, 구현 단순성에 상당한 어려움을 만듭니다. 이 SEP의 동기는 이러한 단점을 해결할 필요성에 있습니다.

### 상태 유지의 문제

핵심 문제는 서버가 이후 요청을 이해하려면 이전 요청의 세션 상태를 보유해야 한다는 것입니다. 이는 복원력과 확장성 때문에 무상태 서비스를 선호하는 현대적인 클라우드 네이티브 시스템의 설계와 정면으로 배치됩니다.

1. **확장성의 장애물:** 가장 중대한 문제는 상태를 유지하는 MCP의 부하를 분산하기 어렵다는 것입니다. 단순한 무상태 로드 밸런서(예: L4/L7 라운드 로빈)는 클라이언트의 요청을 서로 다른 백엔드 서버로 라우팅하는데, 그중 어느 서버도 올바른 세션 상태를 갖고 있지 않으므로 사용할 수 없습니다. 운영자는 클라이언트를 특정 서버에 묶는 스티키 세션처럼 복잡하고 깨지기 쉬운 해결책을 구현할 수밖에 없습니다. 이는 인프라를 복잡하게 하고, 부하가 고르지 않게 분산되게 할 수 있으며, 서비스의 수평 확장을 까다롭게 만듭니다.
2. **낮은 복원력과 내결함성:** 상태 유지 모델에서는 클라이언트 세션을 처리하는 특정 서버 인스턴스에 장애가 생기면 그 세션 상태를 잃습니다. 클라이언트는 연결 실패를 감지하고, 연결을 다시 수립하고(로드 밸런서를 통해 새 서버 인스턴스에 연결될 가능성이 높습니다), 초기화 핸드셰이크 전체를 다시 수행해야 합니다. 이 과정은 중단을 일으키고 비효율적이며, "재개 가능성"과 관련한 복잡성을 더합니다.
3. **구현 복잡성 증가:** 현재 모델은 개발자에게 상당한 부담을 줍니다.
    - **서버 측:** 개발자는 클라이언트별 세션 상태를 생성하고, 관리하고, 결국 가비지 컬렉션하는 로직을 구현해야 합니다. 이는 버그와 메모리 누수의 흔한 원인입니다.
    - **클라이언트 측:** 개발자는 지속적인 연결을 관리하고 불가피한 네트워크 장애와 재연결을 처리하는 복잡한 코드를 작성해야 하며, 여기에는 연결이 끊긴 뒤 상태를 다시 동기화하는 로직도 포함됩니다.

## 설계 원칙

이 제안은 프로토콜 복잡성에 대한 "쓴 만큼 지불하는" 모델을 확립하며, 선호하는 순서대로 다음 원칙을 따릅니다.

1. **무상태성을 우선한다:** 가능하면 언제나 요청은 자기 완결적이어야 하며, 서버가 이전 요청의 상태에 의존하지 않고 요청을 처리하는 데 필요한 모든 정보를 제공해야 합니다.
2. **상태에 대한 참조를 선호한다:** 완전히 무상태인 교환이 현실적이지 않다면, 상태에 대한 참조를 모든 요청에 전달해야 합니다.
3. **상태 유지는 최후의 수단으로 취급한다:** 상태를 유지하는 로직과 오래 지속되는 스트리밍 연결의 복잡성은 중요한 사용 사례를 해결할 더 단순한 대안이 없을 때만 받아들여야 합니다.

### 트랜스포트 일관성

이러한 무상태 원칙은 모든 트랜스포트에 일관되게 적용되어야 합니다. `stdio`와 `http` 구현을 서로 맞춰 두면 **통일된 개발자 경험**이 보장되어, 핵심 프로토콜 의미 체계를 한 번 배워 어디에나 적용할 수 있습니다. 이 일관성은 트랜스포트에 종속되지 않는 라이브러리와 도구를 만드는 일을 단순하게 하고, 트랜스포트마다 근본적으로 다르게 동작하는 프로토콜 파편화를 막습니다. 일관된 단일 프로토콜 모델은 건강한 생태계에 필수적입니다.

## 명세

### 개요

이 명세는 MCP 상호작용 모델을 **무상태 우선**이 되도록 근본적으로 리팩터링합니다. 현재 MCP는 리소스를 교환하기 전에 필수적인 3방향 초기화 핸드셰이크를 요구합니다. 이 핸드셰이크는 다음과 같은 몇 가지 핵심 정보를 협상하고 확립합니다.

1. MCP 프로토콜 버전
2. 서버 지원 기능과 `serverInfo`
3. 클라이언트 지원 기능과 `clientInfo`

이 초기화 핸드셰이크 요구 사항은 이후 클라이언트와 서버 사이의 통신 동안 유지될 것으로 기대되는 **상태의 수립을 강제합니다**. 게다가 명세는 이러한 협상들을 하나의 초기화 단계로 묶음으로써 그 사이에, 특히 지원 기능의 교환과 필수적인 연결 수명 주기 사이에 암묵적인 연결을 만듭니다.

이 제안은 **초기화 핸드셰이크를 제거하고** 그 기능을 개별적인 무상태 구성 요소로 "분리"하는 것입니다. 클라이언트와 서버가 상태를 만드는 필수 주기 없이 이 정보를 교환할 수 있도록, 더 명확하게 정의된 새 메커니즘을 제공합니다.

> **참고:** 세션 관리(트랜스포트 수준과 애플리케이션 수준 모두)는 [SEP-2322][SEP-2322]와 [SEP-2567][SEP-2567]에서 별도로 다룹니다. 이 SEP는 초기화 핸드셰이크를 제거하고 버전 협상, 탐색, 지원 기능에 대한 무상태 대안을 제공하는 데에만 집중합니다.

### 프로토콜 버전

요청을 자기 완결적으로 만들려면, 이전에 핸드셰이크 중에 협상하던 메타데이터를 이제 **모든 요청**에 포함해야 합니다.

#### HTTP

HTTP 트랜스포트에서 프로토콜 버전은 반드시 **HTTP 헤더**로 전달해야 합니다(MUST). 헤더 값은 요청 페이로드의 `_meta` 필드에 제공된 값과 반드시 일치해야 합니다(MUST). 일치하지 않으면 서버는 반드시 `400 Bad Request`를 반환해야 합니다(MUST)([SEP-2243][SEP-2243] 참고).

- `MCP-Protocol-Version: 2025-06-18`
    - **목적**: 클라이언트가 이 특정 요청에 사용하는 MCP 명세 버전을 서버에 알립니다.
    - **요구 사항**: 이 헤더는 **필수입니다(MANDATORY)**. 서버는 버전이 없거나 지원하지 않는 버전인 요청을 거부해야 합니다.
    - 이 헤더는 아래에 명시된 대로 요청에 제공된 값과 반드시 일치해야 합니다(MUST).

#### 요청별 버전

`protocol-version`은 반드시 요청 페이로드의 `_meta` 필드 안에 직접 포함해야 합니다(MUST). HTTP에서는 이 \_meta가 관련 HTTP 헤더와 반드시 일치해야 하며(MUST), 그렇지 않으면 서버는 400 Bad Request를 반환해야 합니다.

다음 diff는 `RequestMetaObject`에 필요한 변경을 보여 줍니다.

```ts
export interface RequestMetaObject extends MetaObject {
  progressToken?: ProgressToken;
+ /**
+  * The MCP Protocol Version being used for this request.
+  */
+ "io.modelcontextprotocol/protocolVersion": string;
  // Additional per-request fields (clientInfo, clientCapabilities, logLevel)
  // are introduced in the Per-Request Client Capabilities section below.
}
```

#### 지원하지 않는 프로토콜 버전

서버가 구현하지 않는 프로토콜 버전의 요청을 받으면(서버가 모르는 버전이든, 실험 버전이나 초안 버전처럼 알고는 있지만 지원하지 않기로 선택한 버전이든) 반드시 JSON-RPC 오류 응답을 반환해야 합니다(MUST). HTTP에서는 응답 상태 코드가 반드시 `400 Bad Request`여야 합니다(MUST). 오류는 반드시 다음 구조를 따라야 합니다(MUST).

```ts
export const UNSUPPORTED_PROTOCOL_VERSION = -32022;

export interface UnsupportedProtocolVersionError extends Omit<
  JSONRPCErrorResponse,
  "error"
> {
  error: Error & {
    code: typeof UNSUPPORTED_PROTOCOL_VERSION;
    data: {
      /**
       * An array of protocol version strings that the server supports.
       */
      supported: string[];
      /**
       * The protocol version that was requested by the client.
       */
      requested: string;
    };
  };
}
```

#### 버전 협상 흐름

초기화 핸드셰이크가 없으므로 버전 협상은 인라인으로 이루어집니다.

1. 클라이언트는 `MCP-Protocol-Version` 헤더와 `io.modelcontextprotocol/protocolVersion` `_meta` 필드에 선호하는 프로토콜 버전을 담아 요청을 보냅니다.
2. 서버가 그 버전을 지원하면 요청을 정상적으로 처리합니다.
3. 서버가 요청된 버전을 지원하지 않으면 `supported` 버전 목록을 담은 `UnsupportedProtocolVersionError`를 반환합니다.
4. 클라이언트는 목록에서 서로 지원하는 버전을 선택해 재시도합니다.

또는 클라이언트가 다른 요청을 보내기 전에 먼저 `server/discover`를 호출해 서버가 지원하는 버전을 알아낼 수도 있습니다(**MAY**).

### 서버 지원 기능 탐색

클라이언트가 다양한 서버 구현에 적응할 수 있도록, 이 명세는 **탐색 RPC**를 도입합니다. 이는 서버가 지원하는 프로토콜 버전과 지원 기능을 알리는 표준 메커니즘을 제공합니다.

서버는 반드시 `server/discover`를 구현해야 합니다(**MUST**). 클라이언트는 이를 호출할 수 있지만(**MAY**) 필수는 아닙니다. 클라이언트는 탐색 엔드포인트를 먼저 호출하지 않고도 어떤 RPC든 자유롭게 호출할 수 있습니다. 클라이언트가 지원되지 않는 RPC를 호출하면 서버는 반드시 `Method not found` JSON-RPC 오류(`-32601`)를 반환해야 합니다(**MUST**). HTTP에서는 응답 상태 코드가 반드시 `404 Not Found`여야 합니다(MUST).

#### `server/discover` RPC

- **목적**: 클라이언트가 서버에 지원하는 프로토콜 버전, 지원 기능, 기타 메타데이터를 조회할 수 있게 합니다.

**요청 스키마:**

```ts
export interface DiscoverRequest extends Request {
  method: "server/discover";
  params?: {};
}
```

**응답 스키마:**

```ts
export interface DiscoverResult extends Result {
  /**
   * A list of MCP Protocol Version strings that this server supports.
   * The client should choose a version from this list for use in
   * subsequent requests.
   */
  supportedVersions: string[];

  /**
   * An object detailing the capabilities of the server.
   */
  capabilities: ServerCapabilities;

  /**
   * Information about the server software implementation.
   */
  serverInfo: Implementation;

  /**
   * Natural language instructions describing how to use the server and
   * its features. This can be used by clients to improve an LLM's
   * understanding of available tools (e.g., by including it in a system prompt).
   */
  instructions?: string;
}
```

### 요청별 클라이언트 지원 기능

초기 핸드셰이크와의 분리를 완성하기 위해, 클라이언트 지원 기능은 더 이상 초기화 때 한 번 협상하지 않습니다. 대신 클라이언트는 반드시 모든 요청에 자신의 지원 기능을 명시해야 합니다(**MUST**). 이렇게 하면 서버는 해당 트랜잭션에서 클라이언트가 어떤 선택적 기능을 처리할 수 있는지 항상 완전히 알 수 있습니다. 빈 지원 기능 객체는 클라이언트가 선택적 지원 기능을 하나도 지원하지 않는다는 뜻이며, 서버는 이전 요청에서 지원 기능을 추론해서는 안 됩니다(**MUST NOT**).

#### 요청별 메타데이터 스키마

모든 요청의 `_meta`는 이전에 초기화 핸드셰이크에 있던 소수의 필드를 담습니다. 전체 `RequestMetaObject`의 형태는 다음과 같습니다.

```ts
export interface RequestMetaObject extends MetaObject {
  progressToken?: ProgressToken;
  /**
   * The MCP Protocol Version being used for this request.
   */
  "io.modelcontextprotocol/protocolVersion": string;
  /**
   * Identifies the client software.
   */
  "io.modelcontextprotocol/clientInfo": Implementation;
  /**
   * Capabilities of the client for this specific request.
   */
  "io.modelcontextprotocol/clientCapabilities": ClientCapabilities;
  /**
   * The desired log level for this request.
   */
  "io.modelcontextprotocol/logLevel"?: LoggingLevel;
}
```

필드의 의미는 다음과 같습니다.

- `"io.modelcontextprotocol/protocolVersion"`: `string` 타입의 MCP 프로토콜 버전입니다. **필수입니다.** 협상에 관한 자세한 내용은 위의 프로토콜 버전 절을 참고하세요.
- `"io.modelcontextprotocol/clientInfo"`: `Implementation` 타입이며 클라이언트 소프트웨어를 식별합니다. **필수입니다.** `Implementation` 스키마는 `name`과 `version`을 요구하며, 다른 필드는 선택 사항입니다.
- `"io.modelcontextprotocol/clientCapabilities"`: `ClientCapabilities` 타입이며 이 요청에 대한 클라이언트의 지원 기능입니다. **필수입니다.**
- `"io.modelcontextprotocol/logLevel"`: `LoggingLevel` 타입이며 이 요청에 원하는 로그 수준입니다. **선택 사항입니다.** 없으면 서버는 이 요청에 대한 로그 알림을 보내서는 안 됩니다(**MUST NOT**). 클라이언트는 수준을 명시적으로 설정하여 로그 메시지 수신을 선택합니다. `logging/setLevel` RPC를 대체합니다.

루트는 의도적으로 요청별 `_meta` 필드로 포함하지 않습니다. 클라이언트의 루트가 필요한 서버는 반드시 MRTR `ListRootsRequest` 메커니즘으로 요청해야 합니다(**MUST**)([SEP-2322][SEP-2322] 참고). 이렇게 하면 커질 수 있는 루트 목록을 모든 요청에 넣지 않아도 되며, "쓴 만큼 지불하는" 원칙을 따르게 됩니다.

필수 필드가 하나라도 없는 요청은 형식이 잘못된 것이며, 서버는 반드시 `INVALID_PARAMS`로(HTTP에서는 `400 Bad Request`와 함께) 거부해야 합니다(**MUST**).

#### 응답 스트리밍

이렇게 선언한 지원 기능은 서버가 응답 스트림에 무엇을 포함할 수 있는지를 결정합니다. [SEP-2322][SEP-2322] (MRTR)는 서버에서 클라이언트로의 상호작용을 `IncompleteResult`를 통해 응답 안에 인라인으로 포함하는 방법을 정의합니다. 이 SEP는 그러한 상호작용이 `RequestMetaObject`에 선언된 요청별 `clientCapabilities`의 적용을 받는다고 명시합니다.

HTTP에서는 모든 요청의 응답을 단일 JSON 객체 대신 SSE 스트림(`Content-Type: text/event-stream`)으로 전달할 수 있습니다(**MAY**). 이 스트림에서는 알림(예: `notifications/progress`, `notifications/message`)만 독립적인 메시지로 흐르며, 그 뒤에 최종 결과가 이어집니다. 서버에서 클라이언트로의 상호작용(샘플링, 사용자 입력 요청, listRoots)은 독립적인 요청으로 보내지 **않습니다**. 대신 특정 요청 경로(예: `CallTool`, `GetPrompt`, `ListResources`)에서 반환되는 `IncompleteResult` 안에 입력 요청으로 포함됩니다. 클라이언트는 입력 요청을 충족한 뒤 원래 요청을 재시도합니다.

#### 요청 취소

클라이언트가 진행 중인 요청을 취소하는 방법은 트랜스포트에 따라 다릅니다.

- **HTTP.** 서버는 SSE 응답 스트림이 닫히는 것을 반드시 해당 요청의 취소로 취급해야 합니다(**MUST**). 각 요청에는 자체 응답 스트림이 있으므로 트랜스포트 수준의 연결 끊김은 의미가 명확합니다.
- **STDIO.** 클라이언트는 반드시 요청 ID를 참조하는 `notifications/cancelled` 알림을 보내야 합니다(**MUST**). STDIO에는 공유 채널이 하나뿐이므로 닫을 수 있는 요청별 스트림이 없습니다.

서버는 취소된 요청에 대한 작업을 가능한 한 빨리 중단해야 하며(**SHOULD**), 그 요청에 대해 더 이상 메시지를 보내서는 안 됩니다(**MUST NOT**).

##### 재개 가능한 스트림 제거

이제 연결이 끊어지면 요청이 암묵적으로 취소되므로, (`Last-Event-ID` 재연결을 통한) 재개 가능한 SSE 스트림은 제거됩니다. 이는 무상태가 기본이라는 패러다임과 모순됩니다. 재개하려면 서버가 연결 실패를 넘어 요청별 상태를 보유해야 하기 때문입니다.

내구성이나 재개 가능성이 필요한 워크로드는 반드시 대신 작업(tasks) 프리미티브를 사용해야 합니다(**MUST**). 작업은 연결이 끊어진 뒤 결과를 가져오는 명시적인 메커니즘을 제공합니다.

#### 필요한 지원 기능 누락

서버는 클라이언트가 선언하지 않은 지원 기능에 의존해서는 안 됩니다(**MUST NOT**). 요청을 처리하는 데 클라이언트가 `clientCapabilities`에 선언하지 않은 지원 기능이 필요하면, 서버는 반드시 누락된 지원 기능을 명시한 JSON-RPC 오류를 반환해야 합니다(**MUST**). HTTP에서는 응답 상태 코드가 반드시 `400 Bad Request`여야 합니다(MUST).

```ts
export const MISSING_REQUIRED_CLIENT_CAPABILITY = -32021;

export interface MissingRequiredClientCapabilityError extends Omit<
  JSONRPCErrorResponse,
  "error"
> {
  error: Error & {
    code: typeof MISSING_REQUIRED_CLIENT_CAPABILITY;
    data: {
      /**
       * The capabilities the server requires from the client
       * to process this request.
       */
      requiredCapabilities: ClientCapabilities;
    };
  };
}
```

### `subscriptions/listen` RPC

이 SEP는 이전의 HTTP GET 엔드포인트를 대체하고 HTTP와 STDIO 사이의 일관된 동작을 보장하는 새로운 `subscriptions/listen` RPC를 도입합니다. 클라이언트는 이를 사용해 특정 요청의 컨텍스트 밖에서 알림을 받기 위한 오래 지속되는 채널을 엽니다.

Streamable HTTP가 서버에서 클라이언트로의 메시지에 사용하던 HTTP GET 엔드포인트는 이 버전의 프로토콜에서 **제거됩니다**. 모든 통신은 POST를 사용합니다.

[SEP-2260][SEP-2260]에 따라 이 채널에는 알림만 흐르고 요청은 흐르지 않습니다. 서버가 시작하는 요청은 MRTR(위의 응답 스트리밍 참고)을 사용하며 특정 클라이언트 요청으로 범위가 한정됩니다.

#### 요청 스키마

```ts
export interface SubscriptionsListenRequest extends Request {
  method: "subscriptions/listen";
  params: {
    _meta: {
      "io.modelcontextprotocol/protocolVersion": string;
      "io.modelcontextprotocol/clientInfo": Implementation;
      "io.modelcontextprotocol/clientCapabilities": ClientCapabilities;
      // ... other meta fields
    };

    /**
     * The notifications the client wants to receive on this stream.
     * Each notification type is opt-in; the server **MUST NOT** send
     * notification types the client has not explicitly requested here.
     */
    notifications: {
      /**
       * If true, receive notifications/tools/list_changed.
       */
      toolsListChanged?: boolean;

      /**
       * If true, receive notifications/prompts/list_changed.
       */
      promptsListChanged?: boolean;

      /**
       * If true, receive notifications/resources/list_changed.
       */
      resourcesListChanged?: boolean;

      /**
       * Subscribe to notifications/resources/updated for specific
       * resource URIs. Replaces the resources/subscribe RPC.
       */
      resourceSubscriptions?: string[];
    };
  };
}
```

`notifications` 필드는 **필수**이며, 클라이언트는 받고자 하는 각 알림 유형을 반드시 명시적으로 선택해야 합니다(**MUST**). `notifications` 안의 필드가 생략되었거나 `false`로 설정되어 있으면, 서버는 해당 유형의 알림을 보내서는 안 됩니다(**MUST NOT**).

#### 확인 알림

서버는 구독이 수립되었음을 확인하기 위해 이 알림을 가장 먼저 보냅니다. 구독은 오래 지속되며 자연스러운 "완료 결과"가 없습니다. 구독은 다음 경우에 종료됩니다.

- 클라이언트가 명시적으로 취소하는 경우(HTTP에서는 SSE 스트림 닫기, STDIO에서는 `notifications/cancelled` 전송)
- 기반 연결이 닫히는 경우(HTTP 타임아웃, TCP 연결 끊김, STDIO 프로세스 종료)
- 서버가 구독을 해체하는 경우(예: 종료). 이때 서버는 반드시 SSE 스트림을 닫거나(HTTP) 구독의 요청 ID를 참조하는 `notifications/cancelled`를 보내야 합니다(STDIO)(**MUST**).

```ts
export interface SubscriptionsAcknowledgedNotification extends Notification {
  method: "notifications/subscriptions/acknowledged";
  params: {
    /**
     * The notification subscriptions the server has agreed to honor.
     * Only includes notification types the server actually supports.
     * If the client requested an unsupported notification type
     * (e.g., promptsListChanged when the server has no prompts),
     * it is omitted from this set.
     */
    notifications: {
      toolsListChanged?: boolean;
      promptsListChanged?: boolean;
      resourcesListChanged?: boolean;
      resourceSubscriptions?: string[];
    };
  };
}
```

#### 여러 동시 구독

클라이언트는 여러 활성 구독을 동시에 가질 수 있습니다(**MAY**)(예: 하나는 도구 목록 변경을, 다른 하나는 리소스 업데이트를 수신). 각 구독은 해당 `SubscriptionsListenRequest`의 JSON-RPC 요청 ID로 식별합니다.

STDIO 클라이언트가 하나의 공유 채널에서 서로 다른 구독에 속하는 알림을 역다중화할 수 있도록, 활성 구독의 일부로 전달되는 모든 알림은 반드시 `_meta`에 구독의 요청 ID를 포함해야 합니다(**MUST**).

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/tools/list_changed",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/subscriptionId": "<original listen request id>"
    }
  }
}
```

같은 상관관계 패턴은 특정 요청과 연관되어야 하는 서버에서 클라이언트로의 다른 알림에도 적용됩니다. 예를 들어 `notifications/progress`는 원래 요청의 ID를 사용합니다.

#### 구독 중지

- **HTTP.** SSE 응답 스트림을 닫으면 구독이 중지됩니다.
- **STDIO.** 클라이언트는 listen 요청의 ID를 참조하는 `notifications/cancelled`를 보냅니다. 서버는 반드시 해당 구독에 대한 알림 전송을 중지해야 합니다(**MUST**).

#### 트랜스포트 동작

**HTTP.** 클라이언트는 `POST`로 `SubscriptionsListenRequest`를 보냅니다. 서버의 응답은 열린 SSE 스트림(`Content-Type: text/event-stream`)이며, 이 스트림의 첫 번째 JSON-RPC 메시지는 반드시 `SubscriptionsAcknowledgedNotification`이어야 합니다(**MUST**).

**STDIO.** 클라이언트는 언제든지 `SubscriptionsListenRequest`를 보냅니다. 서버는 반드시 `SubscriptionsAcknowledgedNotification`을 보내 이를 확인해야 합니다(**MUST**). 이후의 알림은 양방향 STDIO 채널로 흐르며, 각 알림에는 위에서 설명한 대로 구독의 요청 ID가 태그로 붙습니다. 연결이 종료되면(예: 서버가 비정상 종료한 뒤 다시 시작) 클라이언트는 구독을 다시 수립하기 위해 반드시 `SubscriptionsListenRequest`를 다시 보내야 합니다(**MUST**).

### 사용 중단 및 제거된 RPC

프로토콜을 단순화하고 요청별 지원 기능으로의 전환에 맞추기 위해 다음 RPC 메서드와 알림을 제거합니다.

- `initialize` / `notifications/initialized`: 초기화 핸드셰이크를 제거합니다. 버전 협상은 `MCP-Protocol-Version` 헤더와 `_meta` 필드로 요청마다 처리합니다. 지원 기능 탐색은 `server/discover`가 처리합니다.
- `logging/setLevel`: 제거합니다. 이제 로그 수준은 `'io.modelcontextprotocol/logLevel'` `_meta` 필드로 요청마다 지정합니다. 대체 RPC는 없습니다.
- `roots/list`: 최상위 서버에서 클라이언트로의 RPC로서는 제거합니다. 클라이언트의 루트가 필요한 서버는 반드시 MRTR `ListRootsRequest` 메커니즘으로 요청해야 합니다(**MUST**)(SEP-2322 참고).
- `notifications/roots/list_changed`: 제거합니다. 루트는 MRTR을 통해 필요할 때 가져오므로 변경 알림이 필요하지 않습니다.
- `resources/subscribe` / `resources/unsubscribe`: 이 메서드들을 제거합니다. 리소스 구독은 각 클라이언트가 어떤 리소스를 구독했는지 서버가 기억해야 하므로 본질적으로 상태를 유지합니다. 대신 클라이언트는 `subscriptions/listen` 요청의 `notifications` 매개변수에 업데이트를 받고자 하는 리소스를 선언합니다. 서버는 일치하는 리소스에 대해 listen 스트림으로 `notifications/resources/updated`를 보냅니다.
- `ping`: **양방향 모두** 제거합니다. 서버가 더 이상 독립적으로 요청을 보낼 수 없으므로 서버에서 클라이언트로의 ping을 제거합니다. 클라이언트에서 서버로의 ping도 제거하는데, 일반적인 RPC 호출이면 이미 서버가 살아 있음이 증명되고, 트랜스포트 계층의 메커니즘(HTTP keep-alive, SSE 주석, STDIO 프로세스 상태)이 연결 상태 확인을 더 적절하게 처리하기 때문입니다.

## 근거

### 기본적으로 무상태 우선

이 SEP의 주된 설계 결정은 필수 초기화 핸드셰이크를 제거하여 무상태 상호작용을 프로토콜의 기본 모델로 만드는 것입니다. 이 선택은 "쓴 만큼 지불하는" 원칙과 MCP를 현대적인 클라우드 네이티브 아키텍처에 맞추려는 바람에 뿌리를 둡니다. 가장 단순한 상호작용 모델을 기본으로 삼음으로써 진입 장벽을 낮추고, 가장 흔한 사용 사례의 구현 복잡성을 줄입니다. 어떤 요청이든 어떤 서버 인스턴스에서나 처리할 수 있으므로, 곧바로 간단한 수평 확장이 가능해지고 복원력이 향상됩니다.

#### 고려한 대안: 선택적 핸드셰이크

고려한 대안 하나는 기존의 상태 유지 핸드셰이크를 유지하되 선택 사항으로 만드는 것이었습니다. 이 모델에서 클라이언트는 핸드셰이크를 수행해 지속적인 세션을 수립하거나, 이를 건너뛰고 자기 완결적인 요청을 보내는 것 중에서 선택할 수 있습니다.

#### 거부한 이유

두 가지 병렬 상호작용 모델을 지원하면 프로토콜과 모든 구현의 복잡성이 크게 늘어났을 것입니다. 서버와 클라이언트는 별개의 로직 경로 두 개를 만들고, 테스트하고, 유지 관리해야 하므로 버그가 생길 수 있는 표면적이 커집니다. 또한 핵심 기능을 수행하는 분명하고 명백한 방법은 하나여야 한다는 설계 원칙에도 어긋납니다. 과거와 깔끔하게 단절함으로써, 생태계 전체가 앞으로 나아가며 더 단순하고 확장 가능하며 견고한 기반의 혜택을 누릴 수 있게 합니다.

### 명시적 세션 관리

이 제안에는 원래 논리적 세션의 수명 주기를 관리하기 위한 전용 `sessions/create` 및 `sessions/delete` RPC가 포함되어 있었습니다.

이제 세션 관리는 [SEP-2567][SEP-2567]에서 별도로 다룹니다. 이 SEP는 세션을 완전히 제거하고 명시적인 상태 핸들로 대체할 것을 제안합니다. 이는 코어 메인테이너가 내린 [세션 대 무세션 결정][sessions-decision]과 일치합니다.

### 관심사의 분리

이 제안의 핵심 원칙은 단일체인 초기화 핸드셰이크를 개별적인 단일 목적 RPC 모음으로 "분리"하는 것입니다. 원래의 핸드셰이크는 프로토콜 협상과 지원 기능 탐색이라는 관심사를 하나의 복잡한 상호작용으로 섞었습니다. 새 설계는 이를 명시적으로 분리합니다.

- **탐색**: `server/discover`가 전담합니다.
- **지원 기능**: `_meta` 필드나 `subscriptions/listen` RPC를 통해 요청별로 처리합니다.

이렇게 하는 근거는 더 모듈화되고 유연하며 이해하기 쉬운 프로토콜을 만드는 것입니다. 이제 각 구성 요소는 잘 정의된 단일 책임을 집니다. 덕분에 클라이언트는 프로토콜에서 필요한 부분만 사용할 수 있으며, 이는 "쓴 만큼 지불하는" 원칙에 부합합니다.

#### 고려한 대안: 단일체 핸드셰이크

하나의 단일체 핸드셰이크 RPC를 유지하고, 무상태 우선 모델을 지원하기 위해 매개변수와 복잡한 로직을 더 추가할 수도 있었습니다.

#### 거부한 이유

모든 것을 하는 단일 RPC는 구현하고, 테스트하고, 발전시키기가 어렵습니다. 가장 단순한 클라이언트를 포함한 모든 클라이언트가 프로토콜의 가장 복잡한 기능을 알아야만 합니다. 이러한 관심사를 분리함으로써 프로토콜을 배우고 올바르게 구현하기 쉽게 만드는 동시에, 앞으로 더 유연하고 확장 가능하게 만들었습니다.

## 하위 호환성

이 제안은 기존 기능과 사용 사례를 보존하려고 하지만, **근본적이고 하위 호환되지 않는 변경**을 도입합니다. 따라서 프로토콜의 새 버전이 필요합니다.

### 여러 버전 지원하기

이 SEP는 `initialize` 핸드셰이크를 제거하지만, 이전 클라이언트와 새 클라이언트를 모두 지원하려는 서버는 그렇게 할 수 있습니다(**MAY**). 그러한 서버는 레거시 클라이언트를 처리하기 위해 이전 `initialize` RPC를 계속 구현하면서, 업데이트된 클라이언트를 위해 새로운 무상태 RPC(`server/discover` 등)도 노출할 수 있습니다.

서버와 클라이언트 모두 버전 변경을 적절히 처리할 수 있어야 합니다. 아래에 두 가지 예시 시나리오를 설명합니다. 여기서 vPrev는 이 SEP 이전 버전을, vAfter는 이후 버전을 나타냅니다.

#### 클라이언트(vPrev 지원) → 서버(vPrev, vPost)

1. 클라이언트가 초기화를 보냅니다
2. 서버가 vPrev를 지원하므로 명세에 따라 초기화를 반환합니다
3. 클라이언트와 서버가 `vPrev`에 따라 통신합니다.

#### 클라이언트(vPrev, vPost 지원) → 서버(vPrev)

HTTP에서 클라이언트는 어떤 vPost 요청이든(예: MCP 프로토콜 버전 헤더가 있는 `tools/list`) 시도할 수 있습니다. 서버는 `400 Bad Request`(또는 `Unsupported protocol version`)를 반환하고, 클라이언트는 이후 요청에 대해 vPrev로 되돌아가 초기화를 수행합니다.

STDIO에서는 클라이언트가 요청별 오류에 의존해 서버의 버전을 감지할 수 없습니다. 초기화가 필요 없는 vPost와 `initialize`가 필요한 레거시 버전을 **모두** 지원하는 클라이언트는 어느 것을 사용할지 판단하기 위해 먼저 `server/discover`로 프로브해야 합니다(**SHOULD**).

1. 클라이언트는 MCP 프로토콜 버전 `_meta` 필드를 선호하는 vPost로 설정하여 `server/discover`를 보냅니다.
2. 서버가 vPost(또는 클라이언트도 지원하는 vPost 방식의 버전)를 지원하면, 클라이언트는 이후 요청에 탐색한 버전을 사용합니다.
3. 서버가 `Unsupported protocol version`이나 `Method not found`를 반환하면, 클라이언트는 자신이 지원하는 레거시 버전으로 되돌아가 `initialize` 핸드셰이크를 수행합니다.

vPost 방식의 버전만 지원하는 클라이언트는 프로브할 필요가 없습니다. 선호하는 버전을 사용하고 `Unsupported protocol version` 오류를 정상적으로 처리하기만 하면 됩니다.

## 보안 영향

세션 핸드셰이크가 없으므로 모든 요청을 독립적으로 인증하고 인가해야 합니다. 구현은 초기화 단계가 제거되었다고 해서 인증이 우회되지 않도록 반드시 보장해야 합니다(**MUST**).

요청별 인증 외에 이 제안이 추가로 일으키는 보안 문제는 없습니다.

## 참조 구현

// TODO

## FAQ

### 프로토콜 수준의 무상태성이란 무엇입니까?

[Wikipedia](https://en.wikipedia.org/wiki/Stateless_protocol)는 무상태 프로토콜을 다음과 같이 정의합니다.

> 무상태 프로토콜은 수신자가 이전 요청의 세션 상태를 보유해서는 안 되는 통신 프로토콜입니다. 송신자는 모든 요청을 따로 떼어 놓아도 이해할 수 있도록, 즉 수신자가 보유한 이전 요청의 세션 상태를 참조하지 않고도 이해할 수 있도록 관련 세션 상태를 수신자에게 전송합니다.

이는 무상태 프로토콜 위에 상태를 유지하는 애플리케이션을 만들 수 없다는 뜻이 아닙니다. HTTP는 무상태 프로토콜의 한 예이며, 오늘날 웹의 대부분이 그 위에 만들어져 있습니다. 다만 상태가 *프로토콜 자체에* 존재할 수 없고, 대신 요청에 상태를(그것이 안 되면 서버나 클라이언트가 추적할 상태에 대한 참조를) 명시해야 한다는 뜻입니다.

### 이로써 MCP는 완전한 무상태 프로토콜이 됩니까?

완전히 그렇지는 않습니다(그래서 '기본적으로'라고 합니다). "요청"을 어떻게 해석하느냐에 따라 다르지만, 앞서 언급한 SSE 스트림(클라이언트가 시작한 것과 서버가 시작한 것 모두)은 한 스트림의 컨텍스트 안에 여러 요청이 있는 경향이 있습니다. 그러나 이러한 스트림은 하나의 HTTP 요청으로 제한되고 사용 여부도 선택할 수 있습니다. 즉, 복잡성이 제한되어 있으며 상황이 요구할 때 선택적으로 사용할 수 있습니다.

### STDIO도 무상태인 것이 왜 중요합니까?

MCP가 사용하는 트랜스포트는 구현 세부 사항에 그쳐야 합니다. 프로토콜의 한 버전이 다른 버전에 깔끔하게 대응되지 않는 기능을 지원한다면, 그 둘은 실제로는 서로 다른 두 프로토콜입니다.

이렇게 하면 개발자가 애플리케이션의 동작을 크게 바꾸지 않고도 서비스를 한 트랜스포트에서 다른 트랜스포트로 쉽게 전환할 수 있고, 서로 다른 트랜스포트 사이를 올바르게 프록시하기도 쉬워집니다. 그렇지 않으면 이러한 서로 다른 구현 사이에 기능 격차와 분열이 계속되어 혼란과 비호환성을 모두 낳을 것입니다.

### `server/discover`는 MCP 서버 카드와 어떤 관계입니까?

`server/discover` RPC는 HTTP 기반 탐색을 위한 `.well-known/mcp.json` 문서를 정의하는 [MCP 서버 카드][SEP-2127] 제안과 겹칩니다. 두 메커니즘은 의도적으로 모두 유지됩니다. 서버 카드는 HTTP에 잘 맞고(인증 불필요, 캐시 가능, 색인 가능), `server/discover`는 HTTP와 STDIO 트랜스포트에서 일관되게 동작하는 통합 RPC 인터페이스를 제공합니다. 해당하는 경우 둘의 내용을 서로 맞춰야 합니다.

## 미해결 질문

### 무엇이 `_meta`에 속하고 무엇이 최상위 프로토콜 필드에 속합니까?

이 SEP는 이전에 핸드셰이크로 협상하던 여러 값(`protocolVersion`, `clientInfo`, `roots`, `logLevel`, `clientCapabilities`)을 `io.modelcontextprotocol/` 네임스페이스 아래의 요청별 `_meta` 필드에 둡니다. 이는 스키마의 정의가 예약하는 "특정 목적의 메타데이터"를 허용하는 명세의 규정을 따릅니다.

그러나 이렇게 하면 시간이 지나면서 `_meta`에 과부하가 걸릴 위험이 있습니다. 어느 시점에 다시 최상위 필드를 추가해야 할까요? 가능한 구분 방법 하나는, 필수 프로토콜 수준 필드(예: `protocolVersion`)는 최상위 필드로 두는 편이 더 나을 수 있고, 선택적이거나 확장이 제공하는 값은 `_meta`에 두는 것입니다. 이 질문은 이 SEP가 확정되기 전에 더 폭넓게 논의할 가치가 있습니다.

### `clientInfo`는 `ClientCapabilities`의 일부여야 합니까?

현재 `clientInfo`(`Implementation` 타입)와 `clientCapabilities`(`ClientCapabilities` 타입)는 별개의 필드입니다. 요청별 모델에서는 모든 클라이언트 메타데이터를 하나의 필드에 담으면 오버헤드가 줄어들 것입니다. 그러나 `clientInfo`는 지원 기능(기능 협상)과는 다른 목적(신원/UI)을 수행합니다. `clientInfo`를 `ClientCapabilities`에 통합해야 할까요, 별개의 요청별 `_meta` 필드로 남겨야 할까요, 아니면 완전히 다른 메커니즘으로 처리해야 할까요(예: `subscriptions/listen`으로만 전송)?

## SEP가 Final이 된 이후의 변경 사항

이 SEP는 승인된 내용에 대한 역사적 기록으로 보존됩니다. 아래 목록은 이 SEP가 Final 상태에 도달한 이후 명세에 이루어진 변경을 추적합니다. 권위 있는 최신 요구 사항은 현재 [명세](https://modelcontextprotocol.io/specification)를 참고하세요.

- **클라이언트 신원이 선택적 요청 메타데이터가 되었습니다.** [#3002](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/3002)에서 `io.modelcontextprotocol/clientInfo`를 선택 사항으로 만들었습니다. 클라이언트는 그렇게 하지 않도록 특별히 설정된 경우가 아니라면 모든 요청에 이를 포함해야 합니다(**SHOULD**).
- **서버 신원이 선택적 결과 메타데이터로 옮겨졌습니다.** [#3002](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/3002)에서 결과 `_meta`에 `io.modelcontextprotocol/serverInfo`를 도입하고, 중복 표현을 피하기 위해 최상위 `DiscoverResult.serverInfo` 필드를 제거했습니다. 서버는 그렇게 하지 않도록 특별히 설정된 경우가 아니라면 모든 결과에 이 메타데이터를 포함해야 합니다(**SHOULD**).
- **구독에 정상 완료 결과가 생겼습니다.** [#2953](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2953)에서 서버가 시작하는 정상 종료를 위한 `subscriptions/listen` 결과를 정의하여, 구독에는 자연스러운 완료 결과가 없다는 이 SEP의 서술을 대체했습니다. 서버는 스트림을 닫기 전에 이 결과를 보내야 합니다(**SHOULD**).

[SEP-2127]: https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2127
[SEP-2243]: https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2243
[SEP-2260]: https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2260
[SEP-2322]: https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2322
[SEP-2567]: https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2567
[sessions-decision]: https://github.com/modelcontextprotocol/transports-wg/blob/main/proposals/stateless/session-removal-decision.md
