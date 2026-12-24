<!-- 원문: https://modelcontextprotocol.io/seps/3415-events-extension | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# SEP-3415: 이벤트 확장

이벤트 확장

Final

Extensions Track

!!! note "Note"

    이 SEP는 Final 상태에 도달했으며, 승인된 설계의 역사적 기록으로 보존됩니다. 확정 이후 프로토콜에 이루어진 변경은 여기에 반영되지 않습니다. 권위 있는 요구 사항은 [현재 명세](../specification/2026-07-28/index.md)와 그 변경 로그를 참고하세요.

| 항목 | 값 |
| --- | --- |
| **SEP** | 3415 |
| **제목** | 이벤트 확장 |
| **상태** | Final |
| **유형** | Extensions Track |
| **작성일** | 2026-10-05 |
| **작성자** | Peter Alexander ([@poita](https://github.com/poita)) |
| **후원자** | Peter Alexander ([@poita](https://github.com/poita)) |
| **PR** | [#3415](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/3415) |

---

## 초록

이 SEP은 이벤트(Events)를 정의합니다. 이벤트는 Slack 메시지, GitHub 푸시, PagerDuty 장애처럼 업스트림 시스템에서 일어나는 일을 MCP 클라이언트가 구독하고, 그런 일이 발생했을 때 사용자가 없어도 에이전트가 반응하게 하는 확장입니다.

서버는 `events/list`로 자신의 이벤트 유형을 나열합니다. 각 이벤트 유형에는 이름, 구독 인수를 위한 `inputSchema`, `payloadSchema`, 지원하는 전달 모드가 있습니다. 클라이언트는 `(name, arguments)`로 구독하고 `{eventId, name, timestamp, data, cursor}` 형태의 이벤트 발생 항목을 받습니다.

전달 모드는 세 가지이며 이벤트 유형별로 알립니다. 필수인 모드는 없습니다. 폴링(`events/poll`)은 요청/응답 방식입니다. 푸시(`events/stream`)는 이벤트를 알림으로 전달하는, 오래 유지되는 요청입니다. 웹훅(`events/subscribe`)은 `https` 콜백 URL을 등록하며, 서버는 클라이언트가 갱신하는 TTL 동안 서명된 이벤트를 그 URL로 POST합니다. 클라이언트는 서버가 정의하는 불투명한 커서를 사용해 연결이 끊긴 뒤 재개할 수 있습니다. 재생은 이벤트 유형별로 선택 사항이며, `truncated: true`는 건너뛴 이벤트가 있음을 알립니다.

정식 구독 목록은 클라이언트가 소유합니다. 인가에는 도구와 같은 MCP 주체를 사용하며, 이벤트 페이로드는 도구 결과와 마찬가지로 신뢰할 수 없는 데이터입니다.

## 동기

MCP는 요청 중심입니다. 사용자나 모델이 요청하면 서버가 응답합니다. 에이전트는 새 이메일, 저장소 푸시, 프로덕션 장애처럼 아무도 요청하지 않을 때 일어나는 일에 대응해야 하는 경우가 점점 늘고 있습니다. 현재 클라이언트가 서버 측 변경을 알아내는 방법은 폴링하거나 연결을 열어 두는 것뿐이며, 무엇을 지켜볼 수 있는지, 어떤 매개변수를 쓰는지, 무엇이 전달되는지를 서버가 알리는 표준 방법은 없습니다.

MCP에 이미 있는 알림으로는 이를 다룰 수 없습니다.

- **콘텐츠 주소 방식이며 매개변수가 없습니다.** `notifications/resources/updated`는 URI가 변경되었다고 알리고, `list_changed` 계열은 목록이 변경되었다고 알립니다. 구독 인수도, 페이로드 스키마도, 페이로드도 없으므로 둘 다 "서비스 X에 P1 장애가 생성되었다"는 내용을 표현할 수 없습니다.
- **활성 연결이 필요합니다.** 알림은 열려 있는 `subscriptions/listen` 스트림으로만 전달됩니다. 연결되지 않은 클라이언트는 아무것도 받지 못하며, 스트림을 열어 둘 수 없는 클라이언트에 전달할 방법도 없습니다.
- **재개할 수 없습니다.** 커서가 없으므로 연결이 끊긴 동안 일어난 일은 모두 사라지며, 클라이언트는 놓친 것이 있다는 사실도 알 수 없습니다.

이벤트가 필요한 배포 환경도 서로 겹치지 않습니다. 무상태 또는 서버리스 서버는 구독자마다 연결을 유지할 수 없습니다. NAT 뒤에 있는 클라이언트에는 콜백을 받을 공개 엔드포인트가 없습니다. 배터리나 비용에 민감한 클라이언트는 폴링하지 않아야 합니다. 전달 메커니즘이 하나뿐이면 이 중 적어도 하나는 소외됩니다. 이 확장이 세 가지를 정의하는 이유가 여기에 있습니다([근거](#rationale) 참고).

[SEP-1686](https://modelcontextprotocol.io/seps/1686-tasks.md)은 웹훅 방식의 완료 알림을 작업(Tasks)의 향후 고려 사항으로 꼽았습니다. 현재 [작업 및 이벤트 워킹 그룹](https://modelcontextprotocol.io/community/working-groups/tasks-events)인 트리거 및 이벤트 워킹 그룹(Triggers & Events Working Group)은 그 메커니즘을 일반적인 형태로 정의하기 위해 설립되었습니다. 즉 서버가 클라이언트에 어떤 일이 일어났음을 알리는 방법을, 정의된 구독 수명 주기, 전달 시맨틱, 그리고 여러 트랜스포트에서 똑같이 성립하는 순서 보장과 함께 정의하는 것입니다. 이 SEP이 바로 그 정의입니다.

## 명세

이 확장은 프로토콜 리비전 `2026-07-28` 이상에 대해 정의됩니다. 이전 리비전에는 없는 요청별 클라이언트 지원 기능, `server/discover`, `subscriptions/listen`에 의존합니다.

문서 전체에 다음 두 가지 규칙이 적용됩니다.

- 이 확장이 정의하는 모든 결과는 표준 `Result`이며 `resultType: "complete"`를 담습니다.
- 오류 코드는 이름으로 가리킵니다. 숫자 코드는 [오류 처리](#error-handling)에 있습니다.

### 확장 식별자

이 확장은 `io.modelcontextprotocol/events`로 식별됩니다.

### 워킹 그룹과 확장 메인테이너

이 확장은 [작업 및 이벤트 워킹 그룹](https://modelcontextprotocol.io/community/working-groups/tasks-events)이 소유합니다. 확장 메인테이너는 워킹 그룹 리드이며, 현재 Clare Liguori (@clareliguori), Peter Alexander (@poita), Luca Chang (@LucaButBoring), Caitie McCaffrey (@CaitieM20)입니다.

이 확장은 [`experimental-ext-triggers-events`](https://github.com/modelcontextprotocol/experimental-ext-triggers-events)에서 인큐베이션됩니다. 명세는 [SEP-2133](https://modelcontextprotocol.io/seps/2133-extensions.md)과 [SEP-3392](https://modelcontextprotocol.io/seps/3392-extension-lifecycle.md)에서 설명하는 대로 공식 확장 저장소인 [`ext-events`](https://github.com/modelcontextprotocol/ext-events)의 `specification/beta/events/` 아래에 게시됩니다.

### 지원 기능 협상

이벤트는 [확장 협상](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning#extension-negotiation)을 통해 선언합니다. 식별자는 지원 기능의 `extensions` 필드에 키로 나타나며, 확장의 설정 객체에 매핑됩니다.

서버는 `server/discover`에서 반환하는 지원 기능으로 이벤트 지원을 알립니다.

```jsonc
{
  "result": {
    // Other response fields...
    "capabilities": {
      "extensions": {
        "io.modelcontextprotocol/events": {
          "listChanged": true,
        },
      },
    },
  },
}
```

서버의 설정 객체에는 멤버가 하나 있습니다. `listChanged`(불리언, 선택 사항, 기본값 `false`)는 서버가 `notifications/events/list_changed`를 보내는지를 나타냅니다([동적 이벤트 유형](#dynamic-event-types) 참고). 빈 설정 객체는 목록 변경 알림 없이 이벤트를 지원한다고 선언합니다.

클라이언트는 이 확장을 이해한다는 것을 나타내기 위해, 요청별 지원 기능에 같은 식별자를 빈 설정 객체와 함께 선언할 수 있습니다(MAY).

```jsonc
{
  // Other request fields...
  "params": {
    "_meta": {
      "io.modelcontextprotocol/clientCapabilities": {
        "extensions": {
          "io.modelcontextprotocol/events": {},
        },
      },
    },
  },
}
```

**폴백.** 모든 `events/*` 요청은 클라이언트가 시작합니다. 클라이언트는 이 확장을 알리지 않은 서버에 이 요청을 보내서는 안 되며(MUST NOT), 확장을 제공하지 않는 서버는 모든 `events/*` 요청에 `-32601`(Method not found)로 응답합니다. 이 확장이 `events/*` 요청 밖에 추가하는 메시지는 `notifications/events/list_changed`뿐이며, 클라이언트는 `subscriptions/listen` 스트림에서 명시적으로 선택한 경우에만 이를 받습니다. 상대가 이벤트를 지원하지 않더라도 어느 쪽도 핵심 프로토콜 동작을 바꾸지 않습니다.

### 전달 모드

전달 모드는 세 가지이며 구독 메커니즘이 서로 다릅니다. 이벤트 유형은 그중 비어 있지 않은 임의의 부분 집합을 알립니다.

- **폴링.** 클라이언트가 이벤트 이름, 인수, 커서로 `events/poll`을 호출합니다. 별도의 구독 단계는 없습니다. `null` 커서를 사용한 첫 폴링이 구독을 시작합니다. 서버는 프로토콜이 요구하는 상태를 유지하지 않습니다.
- **푸시.** 클라이언트가 구독마다 오래 유지되는 `events/stream` 요청을 엽니다. 서버는 그 요청의 응답 스트림(Streamable HTTP) 또는 stdout의 알림(stdio)으로 이벤트를 전달합니다. 요청을 닫거나 취소하면 구독이 끝납니다. 서버 상태의 범위는 요청의 수명으로 한정됩니다.
- **웹훅.** 클라이언트가 `events/subscribe`를 호출해 콜백 URL을 등록하면, 서버는 이벤트가 발생할 때마다 그 URL로 POST합니다. 구독에는 구독 시점에 협상한 TTL이 있습니다. 클라이언트가 수명을 제안하고 서버가 수명을 부여하며, 만료가 없을 수도 있습니다([구독 TTL](#subscription-ttl) 참고). 만료 없음을 부여받지 않았다면 클라이언트는 TTL이 만료되기 전에 `events/subscribe`를 다시 호출해 갱신합니다. 갱신을 멈추면 구독이 만료되고 서버는 리소스를 회수합니다. 웹훅은 오래 유지되는 연결이 현실적이지 않은 원격 서버를 위해 설계되었습니다.

클라이언트 SDK가 모드를 선택하고 루프를 실행합니다. 모델은 도착한 이벤트만 봅니다.

### 사용할 수 있는 이벤트 나열하기

#### 요청: `events/list`

```jsonc
// params (optional)
{ "cursor": "..." } // pagination
```

#### 응답

```jsonc
{
  "resultType": "complete",
  "events": [
    {
      "name": "email.received",
      "description": "Fires when a new email arrives in the inbox",
      "delivery": ["poll"],
      "inputSchema": {
        "type": "object",
        "properties": {
          "from": {
            "type": "string",
            "description": "Glob pattern for sender address",
          },
          "subject_contains": { "type": "string" },
          "redact_pii": {
            "type": "boolean",
            "default": false,
            "description": "Strip PII from event payloads",
          },
          "include_body_preview": {
            "type": "boolean",
            "default": true,
            "description": "Include a snippet of the email body",
          },
        },
      },
      "payloadSchema": {
        "type": "object",
        "properties": {
          "messageId": { "type": "string" },
          "from": { "type": "string" },
          "subject": { "type": "string" },
          "receivedAt": { "type": "string", "format": "date-time" },
        },
      },
    },
    {
      "name": "incident.created",
      "description": "Fires when a new PagerDuty incident is created",
      "delivery": ["webhook", "push", "poll"],
      "inputSchema": {
        "type": "object",
        "properties": {
          "severity": { "type": "string", "enum": ["P1", "P2", "P3", "P4"] },
          "service": { "type": "string" },
          "deduplicate_window_seconds": {
            "type": "integer",
            "default": 0,
            "description": "Suppress duplicate alerts within this window",
          },
        },
      },
      "payloadSchema": { "...": "..." },
      "_meta": { "...": "..." }, // optional; same semantics as on Tool/Resource/Prompt
    },
  ],
  "nextCursor": "...", // present when more pages are available; same semantics as tools/list
}
```

- `delivery`는 이벤트 유형이 지원하는 전달 모드를 나열합니다. `"poll"`, `"push"`, `"webhook"`의 비어 있지 않은 임의의 부분 집합입니다. 필수인 모드는 없습니다. 나열된 모드를 하나도 사용할 수 없는 클라이언트는 그 이벤트 유형을 구독할 수 없습니다.
- `inputSchema`는 유효한 구독 인수에 대한 JSON Schema입니다. 인수는 필터(이벤트 스트림을 좁힘), 변환(페이로드를 수정함) 또는 서버가 정의하는 그 밖의 구성일 수 있습니다. 이는 도구의 `inputSchema`/`arguments` 짝과 같은 구조입니다. 도구와 마찬가지로 프로퍼티에는 해당 인수를 HTTP 헤더로 미러링하는 `x-mcp-header` 어노테이션을 붙일 수 있습니다(MAY)([구독 인수의 사용자 지정 헤더](#custom-headers-from-subscription-arguments) 참고).
- `payloadSchema`는 전달되는 이벤트의 `data`에 대한 JSON Schema입니다.

**스키마 발전.** 구독은 그 구독을 만든 근거인 `events/list` 응답보다 오래 살아남을 수 있습니다. 따라서 서버는 `name`이 존재하는 동안 이벤트 유형의 `inputSchema`와 `payloadSchema`를 추가하는 방식으로 발전시켜야 합니다(SHOULD).

- 새로운 선택적 필드는 추가할 수 있습니다(MAY).
- 기존 필드는 제거하거나, 이름을 바꾸거나, 타입을 바꾸지 않아야 합니다(SHOULD NOT).
- 열거형은 좁히지 않아야 합니다(SHOULD NOT).
- 이전에 받아들여진 `arguments`가 무효가 되도록 `inputSchema`를 엄격하게 만들지 않아야 합니다(SHOULD NOT). 웹훅 갱신은 이 인수를 다시 보내므로 `InvalidParams`로 실패하게 됩니다.

호환성이 깨지는 변경은 그 대신 새 이벤트 이름으로 게시하고, 마이그레이션 기간 동안 기존 이벤트와 나란히 제공해야 합니다(SHOULD). 기간이 끝나면 기존 이름을 제거합니다([이벤트 유형 제거와 호환성이 깨지는 변경](#event-type-removal-and-breaking-changes) 참고).

#### 동적 이벤트 유형

사용할 수 있는 이벤트 유형의 집합이 런타임에 변경되거나 그중 어느 하나의 디스크립터(`description`, `delivery`, `inputSchema`, `payloadSchema`)가 변경되면, `listChanged: true`를 선언한 서버는 `notifications/events/list_changed`를 보냅니다. 플러그인 로드, 데이터 소스 연결, 스키마에 필드 추가가 그 예입니다. 클라이언트는 `events/list`를 다시 호출해 이벤트 유형 레지스트리를 새로 고쳐야 합니다(SHOULD). 이는 `notifications/tools/list_changed`, `notifications/resources/list_changed`와 일관됩니다.

핵심 `list_changed` 알림과 마찬가지로 `subscriptions/listen` 스트림에서만, 그리고 클라이언트가 명시적으로 선택한 경우에만 전달됩니다. 이 확장은 `subscriptions/listen`의 `notifications` 필터에 필드 하나를 추가합니다.

```typescript
export interface SubscriptionFilter {
  // Other existing fields...
  /**
   * If true, receive notifications/events/list_changed.
   */
  eventsListChanged?: boolean;
}
```

서버는 이를 따르기로 동의하면 `notifications/subscriptions/acknowledged`에 `eventsListChanged`를 그대로 되돌려 보냅니다. `listChanged: true`를 선언하지 않은 서버는 확인된 필터에서 이를 생략합니다.

#### 이벤트 유형 제거와 호환성이 깨지는 변경

서버가 이벤트 유형 제공을 중단하거나 (위의 *스키마 발전*과 달리) `inputSchema` 또는 `payloadSchema`를 호환되지 않게 그 자리에서 변경하면, 그 이름에 대한 기존 구독은 더 이상 유효한 계약을 갖지 않습니다. 서버는 각 모드의 종료 신호로 이런 구독을 끝내야 합니다(SHOULD)([구독 종료](#subscription-termination) 참고). 푸시 스트림에는 `notifications/events/terminated`를, 웹훅 구독에는 `terminated` 엔벌로프를 보냅니다.

`error`는 다음과 같습니다.

- 유형이 제거된 경우 `data: {"kind": "event"}`를 담은 `NotFound`.
- 그 자리에서 변경된 경우 `data: {"feature": "payloadSchema" | "inputSchema", "reason": "schema_changed"}`를 담은 `Unsupported`.

주체의 접근 권한은 변하지 않았으므로 `Forbidden`이 아닙니다. 따라서 클라이언트 SDK는 `events/list`를 다시 가져와 현재 디스크립터를 기준으로 다시 구독하며, 이 종료를 인가 실패로 취급하지 않습니다. 순수하게 추가만 하는 변경으로 구독을 종료해서는 안 됩니다(MUST NOT).

폴링에는 종료할 서버 측 구독이 없습니다. 제거된 이름에 대한 폴링은 이미 `NotFound`를 반환합니다. 그 자리에서 이루어진 변경의 경우, 재탐색을 강제하려는 서버는 스키마 에포크를 인코딩한 커서를 발급하고 오래된 커서에는 같은 `Unsupported` 오류로 응답할 수 있습니다(MAY). 그렇지 않으면 폴링 클라이언트는 다음 `events/list`에서 변경을 알게 됩니다.

### 이벤트 발생 항목

폴링 결과의 `events[]`에 있는 각 항목, `notifications/events/event`의 params, 웹훅 이벤트 전달의 본문은 `EventOccurrence`입니다. 푸시 알림은 추가로 스트림의 구독 ID를 `_meta`에 담습니다([푸시 기반 전달](#push-based-delivery) 참고). 웹훅 전달에서는 이벤트가 아닌 제어 본문도 보냅니다([이벤트가 아닌 웹훅 본문](#non-event-webhook-bodies) 참고).

| 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| `eventId` | string | 예 | 구독 안에서 중복을 제거하기 위한, 업스트림 이벤트의 안정적인 식별자입니다. |
| `name` | string | 예 | 이벤트 유형 이름입니다. |
| `timestamp` | string (ISO 8601) | 예 | 이벤트가 발생한 시각입니다. |
| `data` | object | 예 | 이벤트 유형의 `payloadSchema`를 따르는 페이로드입니다. |
| `cursor` | string \| null | 아니요 | 이 이벤트 다음의 구독 위치입니다. 푸시와 웹훅에만 있으며, 폴링은 응답 수준에서 커서를 전달합니다. 이벤트 유형이 재생을 지원하지 않으면 `null`입니다([커서 수명 주기](#cursor-lifecycle) 참고). |
| `_meta` | object | 아니요 | 다른 MCP 타입의 `_meta`와 마찬가지로 프로토콜과 확장 메타데이터를 위해 예약되어 있습니다. `payloadSchema`의 적용을 받지 않습니다. |

`eventId`는 업스트림 이벤트를 식별하며, 예를 들어 비정상 종료 후 재시작한 다음의 여러 폴링에 걸쳐 구독 안에서 클라이언트 측 중복 제거를 가능하게 합니다. 서버가 할당합니다. 업스트림 소스가 안정적인 이벤트 식별자(Stripe `evt_*`, GitHub 전달 GUID, Kafka 오프셋, Gmail 메시지 ID)를 제공하면 서버는 그 값을 `eventId`로 사용해야 합니다(SHOULD). 그러면 웹훅 발행과 폴링 백필처럼 둘 이상의 경로로 나타난 같은 업스트림 이벤트가 같은 `eventId`를 가지므로 중복 제거가 동작합니다. 중복 제거의 범위는 어떤 전달 모드로 전달되든 구독(그 `name`과 `arguments`)으로 한정됩니다. 하나의 업스트림 이벤트가 "이 채널의 메시지"와 "이 사람이 보낸 메시지"처럼 여러 구독과 일치할 수 있으며, 이때 각 구독에 같은 `eventId`로 도착합니다. 각 구독이 모두 이벤트를 받습니다. 서로 다른 두 구독에 있는 같은 `eventId`는 중복이 아닙니다. 서버 SDK는 작성자가 `eventId`를 제공하지 않은 경우에만 생성합니다.

### 폴링 기반 전달

클라이언트 SDK는 서버가 권장하는 간격으로 `events/poll`을 호출합니다. 이는 LLM 도구 호출이 아니라 프로토콜 수준의 작업입니다.

```mermaid
sequenceDiagram
    autonumber
    participant SDK as Client SDK
    participant Server as MCP Server

    loop every nextPollMs
        SDK->>Server: events/poll {name, arguments, cursor}
        Server-->>SDK: {events[], cursor, truncated, hasMore, nextPollMs}
    end
    Note over SDK: LLM invoked only when<br/>events[] is non-empty
```

#### 요청: `events/poll`

각 `events/poll` 요청은 구독 하나를 담습니다. 구독이 여러 개인 클라이언트는 구독마다 폴링 루프를 하나씩 실행합니다.

```jsonc
{
  "name": "email.received",
  "arguments": {
    "from": "*@anthropic.com",
    "redact_pii": true,
  },
  "cursor": null, // null = start from now
  "maxAgeMs": 300000, // optional; do not replay events older than this many milliseconds (see Cursor Lifecycle)
  "maxEvents": 50, // optional; cap events returned
}
```

#### 응답

```jsonc
{
  "resultType": "complete",
  "events": [
    {
      "eventId": "evt_001",
      "name": "email.received",
      "timestamp": "2026-02-19T15:30:00Z",
      "data": {
        "messageId": "msg_xyz",
        "from": "dsp@anthropic.com",
        "subject": "MCP spec review",
        "receivedAt": "2026-02-19T15:29:58Z",
      },
    },
  ],
  "cursor": "historyId_99842",
  "truncated": false,
  "hasMore": false,
  "nextPollMs": 30000,
}
```

- `cursor`는 클라이언트에 불투명합니다. 클라이언트는 이를 저장했다가 다음 폴링에서 다시 전달합니다. 요청에서 `null`은 "지금부터 시작"을 뜻합니다. 서버는 이벤트 없이 이후 폴링에 쓸 새 커서를 반환합니다. 응답에서 서버는 재생을 지원하지 않는 이벤트 유형에 `cursor: null`을 반환할 수 있습니다(MAY). 이 경우 클라이언트는 저장할 것이 없으며 항상 `null`로 폴링합니다([커서 수명 주기](#cursor-lifecycle) 참고).
- `maxEvents`는 반환하는 이벤트 수에 대한 선택적 상한입니다. 사용할 수 있는 이벤트가 상한보다 많으면 서버는 중간 커서와 함께 일부만 담은 배치를 반환하고 `hasMore: true`를 설정합니다. 생략하면 서버가 자체 기본값을 사용합니다.
- `hasMore`는 반환된 배치 외에 이벤트가 더 있는지를 나타냅니다. `true`이면 클라이언트는 밀린 이벤트를 비우기 위해 `nextPollMs`를 무시하고 갱신된 커서로 즉시 다시 폴링해야 합니다(SHOULD). `false`이면 클라이언트는 `nextPollMs`만큼 기다린 뒤 다음 폴링을 합니다.
- `nextPollMs`를 사용하면 서버가 폴링 빈도를 조정할 수 있습니다. 예를 들어 업스트림에서 속도 제한을 받으면 늦추고, 활동이 보이면 빠르게 할 수 있습니다. `hasMore`가 `true`이면 무시됩니다. 이 값은 권장 사항입니다. 클라이언트는 자체 스케줄링 제한 등의 이유로 더 드물게 폴링할 수 있습니다(MAY). 폴링에는 서버 상태가 없으므로 느린 폴링의 유일한 위험은 커서가 업스트림의 보존 기간을 벗어나는 것이며, 서버는 이를 `truncated: true`로 알립니다. 잘못 동작하는 서버가 쉴 틈 없는 루프를 유발하지 못하도록 클라이언트는 구성 가능한 하한(기본값 1000 ms)을 적용해야 합니다(SHOULD).
- 빈 `events` 배열은 아무 일도 일어나지 않았다는 뜻입니다. 이것이 일반적인 경우이며 비용이 적어야 합니다.
- 서버는 프로토콜이 요구하는 클라이언트별 상태를 유지하지 않습니다. 각 폴링 요청은 자체 완결적입니다. 클라이언트가 이벤트 이름, 인수, 커서를 제공하므로 서버는 응답하기 위해 이전 폴링을 기억할 필요가 없습니다. 서버 SDK는 수명 주기 훅을 구동하기 위한 폴링 임대 테이블이나 발행 전용 이벤트 유형을 위한 최근 이벤트 링 버퍼 같은 일시적인 파생 상태를 유지할 수 있습니다(MAY). 둘 다 폴링에 응답하는 데 필수가 아니고, 다시 만들 수 있으며, 특정 클라이언트에 보장해야 하는 것도 아닙니다([부록 A](#appendix-a-sdk-guidance-non-normative) 참고).
- 오류(`NotFound`, `Forbidden`, `InvalidParams`, `Unsupported`)는 표준 JSON-RPC 오류 응답으로 반환됩니다. 각 요청이 구독 하나를 담으므로 부분 성공 모델은 없습니다.

### 푸시 기반 전달

푸시 전달은 구독마다 하나씩, 오래 유지되는 `events/stream` 요청을 사용합니다. 클라이언트는 각 구독에 대해 스트림을 열고, 서버는 이벤트가 발생할 때마다 전달합니다. 이 요청은 `id`가 있는 표준 JSON-RPC 요청입니다. `id`는 `notifications/cancelled`를 통한 취소를 가능하게 하며, 클라이언트가 stdio에서 동시 스트림을 역다중화할 수 있도록 이 스트림의 모든 `notifications/events/*` 메시지의 `_meta`에 그대로 담깁니다.

이 스트림은 핵심 `subscriptions/listen` 스트림과 같은 규칙을 따릅니다. 확인 알림이 가장 먼저 오고, 모든 알림이 `_meta`에 구독 ID를 담으며, 빈 결과가 스트림을 정상적으로 닫습니다. 메커니즘은 트랜스포트에 따라 다릅니다.

- **Streamable HTTP.** `events/stream` 요청은 SSE 응답 스트림을 반환하는 POST입니다. 클라이언트는 요청 스트림을 중단해 취소합니다(HTTP/1.1에서는 TCP 닫기, HTTP/2에서는 `RST_STREAM`). 명시적인 취소 메시지는 필요하지 않습니다.
- **stdio.** `events/stream` 요청은 stdin에 쓰고, 서버는 stdout의 JSON-RPC 알림으로 이벤트를 전달합니다. 닫을 연결이 없으므로 클라이언트는 요청의 `id`를 담은 `notifications/cancelled`를 보내 취소합니다.

스트림은 논리적인 것으로, 이 구독의 ID가 태그된 메시지의 순서열입니다. stdio에서는 다른 모든 서버 메시지와 stdout을 공유합니다. 이 스트림은 이 구독의 `notifications/events/*` 메시지만 전달합니다. 서버에서 클라이언트로 가는 범용 채널이 아닙니다. 다른 알림(`notifications/tools/list_changed`, `notifications/resources/updated`, 진행 상황, 로깅)은 핵심 프로토콜이 제공하는 메커니즘을 계속 사용하며 이 확장의 영향을 받지 않습니다.

```mermaid
sequenceDiagram
    autonumber
    participant SDK as Client SDK
    participant Server as MCP Server

    SDK->>Server: events/stream {name, arguments, cursor}
    activate Server
    Server-->>SDK: notifications/events/active {cursor, truncated, heartbeatMs, _meta.subscriptionId}
    loop as events occur
        Server-->>SDK: notifications/events/event {eventId, name, timestamp, data, cursor, _meta.subscriptionId}
    end
    SDK->>Server: notifications/cancelled {requestId} (stdio)<br/>or connection close (Streamable HTTP)
    Server-->>SDK: StreamEventsResult (final frame)
    deactivate Server
```

#### 요청: `events/stream`

```jsonc
// Streamable HTTP: POST to the MCP endpoint
// stdio: written to stdin
{
  "jsonrpc": "2.0",
  "method": "events/stream",
  "id": 1,
  "params": {
    "name": "email.received",
    "arguments": { "from": "*@anthropic.com", "redact_pii": true },
    "cursor": null,
    "maxAgeMs": 300000,
    "heartbeatMs": 15000, // optional; suggested heartbeat interval (see Lifecycle)
  },
}
```

#### 이벤트 전달

구독이 유효하지 않으면(`NotFound`, `Forbidden`, `InvalidParams`, `Unsupported`) 서버는 즉시 JSON-RPC 오류로 응답하고 스트림은 열리지 않습니다. 그렇지 않으면 서버는 부여한 하트비트 간격을 담은 `notifications/events/active`로 구독을 확인한 다음 이벤트를 알림으로 전달합니다.

모든 `notifications/events/*` 메시지는 상위 `events/stream` 요청의 JSON-RPC `id`를 `params._meta["io.modelcontextprotocol/subscriptionId"]`에 담습니다. 이는 핵심 프로토콜이 구독 스트림을 위해 정의하는 상관관계 키입니다. 동시 스트림이 여러 개인 클라이언트는, 특히 모든 스트림이 하나의 stdout을 공유하는 stdio에서, 이 키를 사용해 알림을 올바른 스트림으로 라우팅합니다.

```jsonc
// Confirmation
{"jsonrpc":"2.0","method":"notifications/events/active","params":{"cursor":"historyId_99840","truncated":false,"heartbeatMs":15000,"_meta":{"io.modelcontextprotocol/subscriptionId":1}}}

// Events as they occur
{"jsonrpc":"2.0","method":"notifications/events/event","params":{"eventId":"evt_001","name":"email.received","timestamp":"2026-02-19T15:30:00Z","data":{"messageId":"msg_xyz","from":"dsp@anthropic.com","subject":"MCP spec review"},"cursor":"historyId_99842","_meta":{"io.modelcontextprotocol/subscriptionId":1}}}

// Transient per-occurrence error (stream stays open)
{"jsonrpc":"2.0","method":"notifications/events/error","params":{"error":{"code":-32603,"message":"UpstreamError","data":{"reason":"Gmail API 503"}},"_meta":{"io.modelcontextprotocol/subscriptionId":1}}}

// Final frame when the server closes the stream (StreamEventsResult)
{"jsonrpc":"2.0","id":1,"result":{"resultType":"complete","_meta":{"io.modelcontextprotocol/subscriptionId":1}}}
```

`notifications/events/error`는 한 번의 업스트림 가져오기 실패처럼 복구할 수 있는 실패를 보고합니다. 구독은 활성 상태로 유지되며 서버가 재시도하고 재개합니다. `notifications/events/terminated`만 구독을 끝냅니다([구독 종료](#subscription-termination) 참고).

커서가 업스트림의 보존 기간을 벗어난 경우와 같은 공백은 오류가 아닙니다. 서버는 `truncated: true`와 새 커서를 담은 `notifications/events/active`를 새로 보내고 전달을 계속합니다([커서 수명 주기](#cursor-lifecycle) 참고).

Streamable HTTP에서 알림은 SSE `data:` 프레임입니다. 서버가 스트림을 끝낼 때는 마지막 `data:` 프레임으로 `StreamEventsResult`를 보냅니다. 클라이언트가 요청 스트림을 중단해 끝낼 때는 결과를 보낼 수 없습니다. stdio에서 알림은 stdout의 줄바꿈으로 구분된 JSON 메시지입니다.

#### 수명 주기

- **스트림 종료.** `StreamEventsResult`는 `SubscriptionsListenResult`와 마찬가지로 `resultType`과 `_meta`의 구독 ID만 담은 빈 결과입니다. 아무런 정보도 담지 않습니다. 모든 요청이 응답을 받아야 한다는 JSON-RPC 요구 사항을 충족하기 위한 것이며, 의미 있는 내용은 모두 그 앞의 알림에 있습니다. 서버가 마지막 프레임을 쓸 수 있을 때마다 보냅니다. Streamable HTTP에서는 서버가 닫기를 시작한 경우에만, stdio에서는 서버의 재량에 따라 보냅니다. 클라이언트는 이 결과를 받는 것에 의존해서는 안 됩니다(MUST NOT).
- **하트비트.** 서버는 클라이언트가 "보낼 것이 없음"과 "연결이 끊어짐"을 구별할 수 있도록 푸시 스트림에서 연결 유지 메시지를 반드시 주기적으로 보내야 합니다(MUST). 하트비트는 `{"jsonrpc":"2.0","method":"notifications/events/heartbeat","params":{"cursor":"historyId_99850","_meta":{"io.modelcontextprotocol/subscriptionId":1}}}`입니다. `cursor`는 서버가 확인을 마친 위치이므로, 일치하는 이벤트가 없어도 클라이언트가 저장한 커서가 앞으로 나아갑니다([커서 수명 주기](#cursor-lifecycle) 참고). 재생을 지원하지 않는 이벤트 유형에서는 `null`입니다. Streamable HTTP에서 하트비트는 SSE `data:` 프레임입니다. SSE 주석 형식(`: keepalive`)은 커서 상태를 담을 수 없으므로 사용하지 않습니다. 하트비트 덕분에 서버도 사라진 클라이언트를 알아챌 수 있습니다. 끊어진 연결에 쓰면 실패하므로, 서버는 구독과 그 뒤의 업스트림 리소스를 해제할 수 있습니다.
- **하트비트 간격.** 클라이언트는 `events/stream` params의 `heartbeatMs`로 밀리초 단위의 간격을 제안할 수 있습니다(MAY). 서버는 모든 `notifications/events/active`의 `heartbeatMs`로 간격을 부여하며, 부여된 값이 권위를 갖습니다. 서버는 유휴 스트림에 쓸 CPU 예산이나 로드 밸런서의 유휴 타임아웃 같은 자체 한도 안에서 제안을 따르고, 그 밖의 경우에는 한도로 제한합니다. 제안이 없으면 서버가 선택하며, 권장 기본값은 30초입니다. 양쪽은 서버의 로드 밸런서나 클라이언트의 이그레스 프록시처럼 자신이 아는 중개자의 유휴 타임아웃보다 간격을 짧게 유지해야 합니다(SHOULD). 이런 중개자는 보통 60~100초 뒤에 유휴 연결을 닫습니다. 서버는 스트림에 다른 메시지가 없는 상태로 `heartbeatMs`가 지날 때마다 하트비트를 보냅니다. 클라이언트는 `events/stream`에 기본 요청 타임아웃을 적용하지 않아야 합니다(SHOULD NOT). 하트비트가 활성 상태의 신호입니다. `notifications/events/active`부터 세어 부여된 `heartbeatMs`의 세 배 동안 스트림에서 메시지를 받지 못한 클라이언트는 스트림이 끊어진 것으로 보고 자신의 커서로 다시 연결해야 합니다(SHOULD). stdio에서는 클라이언트가 stdout의 파일 끝으로 죽은 서버를 감지하므로 하트비트는 커서를 전진시키는 역할만 하며, 서버는 더 긴 간격을 부여할 수 있습니다(MAY).
- **취소.** Streamable HTTP에서는 클라이언트가 요청 스트림을 중단합니다. stdio에서는 클라이언트가 `events/stream` 요청의 `requestId`를 담은 `notifications/cancelled`를 보냅니다. 두 경우 모두 서버는 반드시 이벤트 전달을 멈추고 관련 리소스를 해제해야 합니다(MUST). stdio에서 서버는 그 뒤 `StreamEventsResult`를 보낼 수 있습니다(MAY). 핵심 프로토콜은 서버가 취소된 요청에 응답하지 않아야 한다(SHOULD NOT)고 하므로, 생략하는 것이 예상되는 동작입니다. Streamable HTTP에서는 중단이 종료 신호이며 결과를 보내지 않습니다.
- **동시 스트림.** 클라이언트는 구독마다 하나씩 여러 `events/stream` 요청을 동시에 열어 둘 수 있습니다(MAY). 구독을 추가하려면 스트림을 하나 더 열고, 제거하려면 그 스트림만 취소합니다. HTTP/1.1에서는 스트림마다 TCP 연결을 하나씩 소비하므로, 구독이 많은 클라이언트는 사실상 HTTP/2 다중화에 의존합니다. stdio에서는 동시 스트림이 stdout을 공유하며 `_meta["io.modelcontextprotocol/subscriptionId"]`로 역다중화됩니다. 각 푸시 구독은 취소될 때까지 완료되지 않는 오래 유지되는 요청이므로, 서버 SDK는 반드시 `events/stream`을 동시 요청에 대한 일반적인 상한에서 제외해야 합니다(MUST).
- **실패 후 재연결.** 연결이 끊기거나(HTTP) 서버가 전송을 멈추면(stdio), 클라이언트는 같은 구독과 마지막으로 알고 있는 커서로 새 `events/stream`을 보냅니다. 서버 재시작으로 모든 클라이언트가 같은 순간에 돌아오지 않도록, 클라이언트는 다시 연결하기 전에 임의의 지터만큼 기다려야 합니다(SHOULD).

#### 커서 전진

푸시 스트림의 각 이벤트 알림에는 이 이벤트 다음의 구독 위치인 `cursor` 필드가 있습니다. 클라이언트는 다시 연결할 때 사용하기 위해 구독별 최신 커서를 추적합니다. 서버는 재생을 지원하지 않는 이벤트 유형에 `cursor: null`을 보낼 수 있습니다(MAY)([커서 수명 주기](#cursor-lifecycle) 참고).

### 웹훅 기반 전달

웹훅 전달은 오래 유지되는 연결(푸시)이나 잦은 폴링이 현실적이지 않은 원격 MCP 서버를 위한 것입니다. 서버는 클라이언트가 제공한 콜백 URL로 이벤트를 POST합니다. 웹훅 구독의 범위는 TTL로 한정됩니다. 클라이언트가 수명을 제안하고 서버가 수명을 부여하며, 부여된 만료 시각 전에 클라이언트가 갱신을 멈추면 구독이 만료됩니다. TTL은 서버가 리소스를 제어하는 손잡이입니다. 짧게 부여하면 구독은 만료로 정리되는 인메모리 소프트 상태로 유지됩니다. 길게 또는 만료 없이 부여하면 영속성과 정리의 부담이 서버로 옮겨 갑니다([구독 TTL](#subscription-ttl) 참고).

콜백 URL이 클라이언트 자신일 필요는 없습니다. 흔한 배포 방식은 웹훅을 받아 폴링이나 푸시로 클라이언트에 이벤트를 제공하는 포워드 프록시입니다.

```
Upstream → MCP Server → webhook POST → Forward Proxy ← Client (poll or push)
```

```mermaid
sequenceDiagram
    autonumber
    participant SDK as Client SDK
    participant Server as MCP Server
    participant Hook as Webhook Endpoint

    SDK->>Server: events/subscribe {name, arguments, delivery: {url, secret}, cursor, ttlMs}
    Server-->>SDK: {id, refreshBefore, cursor, truncated}
    loop as events occur
        Server->>Hook: POST {eventId, name, timestamp, data, cursor} + Standard Webhooks signature
        Hook-->>Server: 200 OK
        Hook--)SDK: deliver event (implementation-defined,<br/>e.g. forward proxy → poll/push)
    end
    loop before each refreshBefore
        SDK->>Server: events/subscribe (same key, refreshes TTL)
        Server-->>SDK: {refreshBefore', cursor, deliveryStatus}
    end
    opt explicit teardown (else: stop refreshing → TTL expiry)
        SDK->>Server: events/unsubscribe {name, arguments, delivery: {url}}
        Server-->>SDK: (ack)
    end
```

#### 구독하기: `events/subscribe`

폴링이나 푸시와 달리 웹훅 전달에는 명시적인 구독 단계가 필요합니다. 서버가 이벤트를 어디로 POST할지 알아야 하기 때문입니다. `events/subscribe`는 멱등입니다. 같은 구독 키([구독 식별](#subscription-identity) 참고)로 다시 호출하면 TTL을 갱신하고 변경 가능한 필드를 업데이트합니다. 클라이언트는 이 방법으로 구독을 유지합니다.

```jsonc
{
  "jsonrpc": "2.0",
  "method": "events/subscribe",
  "id": 2,
  "params": {
    "name": "incident.created",
    "arguments": { "severity": "P1" },
    "delivery": {
      "mode": "webhook",
      "url": "https://proxy.example.com/hooks/client123",
      "secret": "whsec_<base64-of-24-to-64-random-bytes>",
    },
    "cursor": null,
    "maxAgeMs": 300000,
    "ttlMs": 3600000, // suggested TTL; omit = server default, null = request no expiry (see Subscription TTL)
  },
}
```

```jsonc
// Response
{
  "resultType": "complete",
  "id": "sub_a3f1c8e2b0d49f7e", // server-derived; stable for this (principal, url, name, arguments)
  "refreshBefore": "2026-02-19T16:30:00Z", // authoritative grant; SHOULD be ≤ the suggested ttlMs; null = no expiry
  "cursor": "cursor_start_001", // safe-to-persist watermark; advances the client's cursor even if no events arrive before the next refresh
  "truncated": false, // true if delivery started later than the supplied cursor
}
```

- `events/subscribe`는 웹훅 전달에만 사용합니다. 폴링과 푸시에는 필요하지 않습니다.
- `delivery.secret`은 필수입니다(REQUIRED). HMAC 서명 시크릿은 클라이언트가 제공하며 서버는 절대 생성하지 않습니다. 값은 반드시 Standard Webhooks 대칭 시크릿, 즉 리터럴 접두사 `whsec_` 뒤에 24~64개의 임의 바이트를 base64로 인코딩한 값이 이어지는 형식이어야 합니다(MUST). 서버는 다른 값을 반드시 `InvalidParams`로 거부해야 합니다(MUST). 클라이언트 SDK는 애플리케이션 대신 시크릿을 생성해야 하며(SHOULD), 직접 고른 값을 쓰도록 부추기는 인터페이스를 노출하지 않아야 합니다(SHOULD NOT).
- `id`(응답에만 있음)는 서버가 파생하는 구독 핸들이며, `(principal, delivery.url, name, arguments)`에 대해 결정적입니다. 서버는 수신자가 전달을 라우팅할 수 있도록 이를 반환합니다. 모든 POST의 `X-MCP-Subscription-Id` 헤더에 나타나며, 갱신과 서버 재시작 후에도 변하지 않습니다. 클라이언트는 이를 생성하거나 보내지 않습니다.
- `cursor`(요청)는 서버에 전달을 시작할 위치를 알려 줍니다. `null`은 "지금부터 시작"을 뜻합니다. null이 아닌 값은 그 위치부터의 재생을 요청하며, 이벤트 유형이 영속적인 업스트림을 기반으로 할 때 받아들여집니다. 커서는 클라이언트가 소유합니다. 서버는 재시작을 넘어 구독별 커서 위치를 영구 저장하지 않습니다. 서버는 저장해도 안전한 워터마크를 계산해 전달하는 각 페이로드에 포함하고([웹훅 이벤트 전달](#webhook-event-delivery) 참고), 각 구독 또는 갱신 응답에서도 같은 워터마크를 반환하므로, 조용한 기간에도 클라이언트의 커서가 앞으로 나아갑니다. 두 출처의 시맨틱은 같으므로 클라이언트는 가장 최근에 받은 값을 저장했다가 갱신할 때마다 제공합니다. 구독이 살아 있으면 제공된 커서는 서버의 진행 중 위치이거나 그 이전이며, 서버는 이를 아무 작업도 하지 않는 것(no-op)으로 취급합니다. 전달은 중단 없이 계속됩니다. 구독이 소멸했거나 서버가 재시작되었으면 이 커서가 재생 지점이 됩니다. 따라서 클라이언트는 마지막으로 저장한 커서를 항상 전달한다는 한 가지 규칙만 따르면 되고, 서버는 그 규칙 아래에서 멱등입니다.
- `cursor`(응답)는 서버가 전달 페이로드에 포함하는 것과 같은, 저장해도 안전한 워터마크입니다. 즉 그 위치까지의 모든 것이 확인 응답되었거나 포기된 위치입니다. 여기서 이를 반환하면 이벤트 POST가 오지 않는 조용한 기간에도 클라이언트의 커서가 앞으로 나아갈 수 있습니다. 이것이 없으면 조용한 기간이 길어질 때 클라이언트가 업스트림의 보존 기간보다 오래된 커서를 갖고 있게 될 수 있습니다. 전달이 진행 중일 때 응답 커서는 업스트림의 최신 위치이거나 그 이전이며 확인 응답되지 않은 이벤트를 넘어가지 않으므로, 이를 저장해도 아무것도 건너뛰지 않습니다. 재생을 지원하지 않는 이벤트 유형에서는 `null`입니다.
- `ttlMs`(요청, 선택 사항)는 클라이언트가 제안하는 수명입니다. `refreshBefore`(응답, 항상 있음, null 가능)는 서버가 권위를 갖고 부여한 값으로, 구독이 만료되는 시각을 나타내는 ISO 8601 타임스탬프이거나 만료 없음을 뜻하는 `null`입니다. 만료 없음을 부여받지 않았다면 클라이언트는 구독을 유지하기 위해 반드시 `refreshBefore` 전에 같은 구독 키로 `events/subscribe`를 다시 호출해야 합니다(MUST). 서버는 갱신할 때마다 TTL을 다시 부여합니다. [구독 TTL](#subscription-ttl)을 참고하세요.
- `events/subscribe`는 호출자의 구독 범위 안에서 멱등입니다. 범위가 같은 동일한 키의 구독이 있으면 서버는 TTL을 재설정하고 변경 가능한 필드를 그 자리에서 업데이트합니다. 구독이 만료되었거나 서버가 재시작되어 구독을 잃었으면 서버는 제공된 커서를 사용해 새 구독을 만듭니다.
- 서버는 구독 상태(이벤트 이름, 인수, 콜백 URL, 시크릿, 파생된 `id`)를 구독별 TTL과 함께 유지합니다. 그 상태를 얼마나 영속적으로 유지할지는 서버의 선택이며, 부여하는 TTL과 맞물려 있습니다. 짧은 TTL을 부여하는 서버는 모든 것을 메모리에 둘 수 있습니다. 서버가 재시작되면 클라이언트는 다음 갱신 주기에 다시 구독합니다. 영속적인 업스트림을 기반으로 하는 이벤트 유형에서는 클라이언트가 저장한 커서로 공백 동안 발생한 이벤트를 복구합니다. 발행 전용 이벤트 유형은 그 이벤트를 잃습니다([부록 A](#appendix-a-sdk-guidance-non-normative) 참고). 긴 TTL이나 만료 없는 TTL을 부여하는 서버는 재시작을 포함해 자신이 부여한 수명 동안 반드시 구독을 유지해야 합니다(MUST).

#### 구독 TTL

모든 웹훅 구독에는 구독 시점에 협상한 수명이 있습니다. 클라이언트가 제안하고 서버가 결정하며, 서버의 응답이 권위를 갖습니다.

- `ttlMs`(요청, 선택 사항, null 가능한 정수)는 클라이언트가 제안하는 밀리초 단위의 수명입니다. 자신이 얼마나 오래 있을지는 클라이언트가 가장 잘 압니다. 짧은 세션은 몇 분을 제안해야 합니다. 구독이 많은 장기 테넌트는 서버가 임의로 정한 주기로 갱신하도록 강요받지 않게 며칠 이상을 제안할 수 있습니다. 필드를 생략하면 "서버 기본값"을 뜻합니다. 명시적인 `ttlMs: null`은 **만료 없는** 구독을 요청합니다.
- `refreshBefore`(응답)는 부여된 값입니다. 제안보다 작거나 같아야 합니다(SHOULD). 클라이언트는 자신이 갱신을 약속할 수 있는 만큼을 요청한 것이며, 더 길게 부여하면 서버가 클라이언트의 예상 수명을 넘긴 엔드포인트로 전달할 위험이 있습니다. 허용되는 유일한 예외는 서버 측 하한입니다. 서버는 갱신 폭주로부터 자신을 보호하기 위해, 현실적이지 않게 짧은 제안을 자신의 최소 TTL까지 올려 제한할 수 있습니다(MAY). 어느 방향의 제한이든 그 자체로 드러납니다. 클라이언트는 부여된 `refreshBefore`를 읽고 그에 따라 갱신 루프를 예약하므로, 제한된 부여는 오류가 아니며 TTL 값에 대한 거부 경로는 없습니다.
- `refreshBefore: null`은 **만료 없음**을 부여합니다. 구독은 `events/unsubscribe`나 서버가 시작한 종료가 있을 때까지 지속됩니다. 만료 없음은 모든 유한한 제안을 초과하므로, 클라이언트가 `ttlMs: null`을 제안하지 않았다면 서버는 `null`을 반환해서는 안 됩니다(MUST NOT). 만료 없음을 부여할 의사가 없는 서버는 유한한 `refreshBefore`를 반환하며, 클라이언트는 이를 다른 부여와 똑같이 취급합니다.

**권장 부여 값.** 유한한 TTL의 경우 몇 분에서 하루 정도까지의 부여로 대부분의 배포를 다룰 수 있습니다. 장단점은 비대칭적입니다. 짧은 TTL의 비용은 갱신 트래픽이며, O(1/TTL)로 증가하고 합리적인 값이라면 어디서나 무시할 만합니다. 위에서 설명한 올림 하한은 합리적이지 않은 값을 배제하기 위해 존재합니다. 긴 TTL의 비용은 구독 저장 공간과 버려진 구독의 더딘 회수이며, O(TTL)로 증가합니다. 하루에 한 번 갱신하는 것은 클라이언트에 의미 있는 부담이 아닙니다. 하루를 넘으면 갱신 트래픽의 추가 절감은 0에 가까운 반면 보존 부담은 계속 커집니다. 그보다 오래 살아남아야 하는 구독은 매우 긴 유한 TTL보다 (아래의 의무가 따르는) 명시적인 만료 없음 요청(`ttlMs: null`)으로 모델링하는 편이 낫습니다. 이는 합리적인 기본값에 관한 지침이며 상한이 아닙니다. 클라이언트는 더 긴 값을 제안할 수 있고 서버는 이를 받아들일 수 있습니다(MAY). 단일 CI 실행을 따라가는 코딩 에이전트처럼 수명이 짧은 구독자만 예상하는 서버는 부여 값을 몇 분에서 한 시간으로 제한하는 것이 합리적일 수 있습니다.

**TTL은 서버가 리소스를 제어하는 손잡이입니다.** 갱신으로 구동되는 정리와 인메모리 소프트 상태를 원하는 서버는 짧은 TTL을 부여합니다. 긴 TTL을 부여하는 서버는 구독 상태를 그만큼 오래 유지하기로 선택하는 것이므로, 부여를 지킬 수 있을 만큼 영속적으로 유지해야 합니다. 지켜 내야 할 뚜렷한 경계는 없습니다. 1년짜리 TTL은 실질적으로 모든 면에서 무제한이며, 프로토콜에서 `null`을 제외하면 "999년"을 부르게 될 뿐입니다. 만료 없음을 명시적으로 제공하면 이 명세가 실제 의무를 거기에 붙일 수 있습니다. 만료 없음을 부여하는 서버는 다음을 받아들입니다.

- 클라이언트가 갱신하거나 구독을 해지할 것이라고 결코 기대하지 않습니다. 이제 구독을 유지하는 것은 서버의 일입니다.
- 갱신 주기를 통한 재시작 복구는 더 이상 적용되지 않습니다. 갱신하지 않는 클라이언트는 조용히 삭제된 구독을 감지하거나 복구할 수 없으므로, 서버는 재시작 후에도 남도록 만료 없는 구독을 반드시 영구 저장해야 합니다(MUST).
- TTL 만료가 고아 구독이나 죽은 엔드포인트를 더 이상 정리해 주지 않습니다. 서버는 자신이 정의한 기간 동안 전달 실패가 계속되면 만료 없는 구독을 삭제할 수 있으며(MAY), 그렇게 할 때 `terminated` 엔벌로프 전송을 시도해야 합니다(SHOULD).

만료가 없더라도 클라이언트는 여전히 이따금 `events/subscribe`와 `events/list`를 호출해야 합니다(SHOULD). 갱신 응답은 조용한 기간에 커서가 전진하고, `deliveryStatus`가 전달 문제를 드러내며, 일시 중단된 전달이 다시 활성화되는 곳입니다([웹훅 이벤트 전달](#webhook-event-delivery) 참고). 주기적인 `events/list`는 활성 연결이 없는 클라이언트가 디스크립터 변경을 알아채지 못하는 시간에 한계를 둡니다. 차이는 정확성이 더 이상 이 호출에 달려 있지 않다는 점입니다.

#### 구독 식별

웹훅 구독은 복합 **구독 키**로 식별되며, 이 키가 어떤 `events/subscribe` 호출들이 같은 논리적 구독을 가리키는지 결정합니다. 서버는 구독 시의 멱등 업서트, 구독 해지 시의 조회, 테넌트 간 격리에 이 키를 사용합니다.

**인증 필수.** `events/subscribe`와 `events/unsubscribe`는 반드시 인증된 주체로 호출해야 합니다(MUST). 서버는 인가된 주체가 없는 호출을 반드시 `Forbidden`으로 거부해야 합니다(MUST). 키에 주체가 없으면 `(delivery.url, name, arguments)` 튜플을 추측할 수 있어, 어떤 호출자든 다른 테넌트의 구독을 해지하거나 시크릿을 교체할 수 있습니다. 인증을 사용하지 않는 MCP 서버는 폴링과 푸시는 제공할 수 있지만 웹훅은 제공할 수 없습니다.

**키 구성.** 구독 키는 `(principal, delivery.url, name, arguments)`입니다. `principal`은 OAuth `sub`, API 키 ID, 서비스 계정 이름처럼 인증된 주체에 대한 서버의 정식 식별자입니다. `arguments`는 정규(canonical) JSON 동등성으로 비교합니다. 클라이언트가 생성하는 `id`는 없습니다. 구독은 무엇을 듣는지, 어디로 전달하는지, 누가 요청했는지로 완전히 결정됩니다.

네 구성 요소는 모두 구독의 수명 동안 변경할 수 없습니다. 그중 하나라도 다른 값으로 구독 호출을 하면 다른 구독을 가리킵니다. 구독이 듣는 대상이나 전달 위치를 바꾸려면 클라이언트는 기존 구독에 `events/unsubscribe`를, 새 구독에 `events/subscribe`를 호출합니다. 이렇게 하면 `name`이나 `arguments`는 그 자리에서 바뀌었지만 서버가 프로비저닝한 업스트림 리스너는 기존 값에 묶여 있는 경우를 피할 수 있습니다.

**파생된 `id`.** 서버는 키에 대해 결정적인 `id`를 계산해(예: 정규 키 직렬화의 잘린 SHA-256) 구독 응답으로 반환합니다. 이는 라우팅 핸들이며 권한 증표(capability)가 아닙니다. 모든 전달의 `X-MCP-Subscription-Id`에 나타나며 로그에 남길 수 있습니다(MAY). 이를 안다고 해서 어떤 권한도 생기지 않습니다.

기존 키에 대한 멱등 구독에서 서버는 나머지 필드를 다음과 같이 업데이트합니다.

| 필드 | 기존 구독에서의 동작 |
| --- | --- |
| `delivery.secret` | 교체됩니다. 교체하려면 클라이언트가 갱신할 때 새 값을 제공합니다. 진행 중인 전달이 어느 쪽으로든 검증되도록, 서버는 짧은 유예 기간 동안 기존 시크릿과 새 시크릿으로 이중 서명해야 합니다(SHOULD)(Standard Webhooks 다중 서명). |
| `cursor` | 서버는 제공된 값을 클라이언트가 마지막으로 저장한 위치로 취급합니다. 구독이 살아 있고 커서가 현재 진행 중 위치이거나 그 이전이면 아무 작업도 하지 않습니다. 구독이 소멸했거나 서버가 재시작되었으면 이 위치에서 전달을 시작하거나 다시 시작합니다. 서버는 전달을 시작하는 데 쓰는 것 외에는 값을 저장하지 않습니다. |
| TTL | 다시 부여됩니다. 갱신은 이전과 다를 수 있는 `ttlMs` 제안을 담고, 서버는 최초 구독과 같은 규칙에 따라 새 `refreshBefore`를 반환합니다. 따라서 클라이언트는 갱신 주기를 늘리거나 줄일 수 있고, 유한한 `ttlMs`를 제안해 만료 없는 구독을 다시 유한한 구독으로 바꿀 수도 있습니다. |
| `active` | `true`로 설정됩니다. 성공한 갱신은 클라이언트가 활성 상태라는 신호입니다. 반복된 실패로 전달이 일시 중단되어 있었다면(`deliveryStatus`의 `active: false`), 서버는 보류 중인 이벤트의 재시도를 재개합니다. |

**테넌트 간 격리.** 키에 `principal`과 `delivery.url`이 포함되므로, 같은 `(name, arguments)`를 구독하는 두 테넌트는 서로 다른 구독을 받습니다. `id`는 어떤 메서드에서도 입력으로 받지 않으므로, 다른 테넌트의 파생된 `id`를 알아낸 호출자가 얻는 것은 없습니다.

#### 웹훅 이벤트 전달

서버는 이벤트가 발생할 때마다 콜백 URL로 POST합니다.

```
POST https://proxy.example.com/hooks/client123
Content-Type: application/json
webhook-id: msg_2KWPBgLlAfxdpx2AI54pPJ85f4W
webhook-timestamp: 1739980800
webhook-signature: v1,<base64 HMAC-SHA256(secret, "msg_2KWPBgLlAfxdpx2AI54pPJ85f4W.1739980800." + body)>
X-MCP-Subscription-Id: sub_a3f1c8e2b0d49f7e

{
  "eventId": "evt_789",
  "name": "incident.created",
  "timestamp": "2026-02-19T16:00:00Z",
  "data": {
    "incidentId": "INC-1234",
    "title": "Database connection pool exhausted",
    "severity": "P1"
  },
  "cursor": "cursor_xyz"
}
```

- **헤더.** 전달은 [Standard Webhooks](https://github.com/standard-webhooks/standard-webhooks/blob/main/spec/standard-webhooks.md) 서명 방식을 따릅니다([서명 방식](#webhook-security) 참고). `X-MCP-Subscription-Id`는 구독 `id`를 담는 MCP 전용 헤더로, 수신자가 본문을 파싱하기 전에 올바른 시크릿을 선택할 수 있게 합니다. 수신자는 처리하기 전에 반드시 서명을 검증해야 하고(MUST), `webhook-timestamp`가 5분보다 오래된 전달을 거부해야 하며(SHOULD), 이벤트가 아니라 전달된 메시지를 식별하는 `webhook-id`로 중복을 제거해야 합니다(SHOULD). 각 재시도는 `webhook-id`를 유지하고 타임스탬프와 서명을 다시 생성합니다.
- 본문의 **`eventId`**는 업스트림 이벤트를 식별합니다. 이 값으로 중복을 제거하는 수신자는 반드시 그 범위를 구독(`X-MCP-Subscription-Id`)으로 한정해야 합니다(MUST). 두 구독으로 전달된 같은 `eventId`는 두 건의 전달이며 둘 다 처리합니다.
- 본문의 **`cursor`**는 **저장해도 안전한 워터마크**입니다. 즉 그 위치까지의 모든 이벤트가 엔드포인트의 확인 응답을 받았거나 서버가 포기한 위치입니다. 서버는 인메모리 재시도 큐로부터 이를 계산합니다. N보다 앞선 위치의 이벤트가 확인 응답되거나 포기될 때까지는 이벤트 N의 페이로드에 `cursor_N`을 포함하지 않습니다. 이를 계산하려면 서버는 활성 구독마다 진행 중인 이벤트의 업스트림 위치와 확인 응답 상태를 유지해야 합니다. 이는 TTL로 범위가 한정된 인메모리 상태로, 재시작하면 사라지고 클라이언트 갱신으로 다시 만들어지지만, 서버 SDK가 구현해야 하는 구독별 장부 관리입니다. 클라이언트는 받은 모든 커서를 저장하며, 가장 최근에 받은 값은 갱신할 때 제공해도 항상 안전합니다. 서버는 재생을 지원하지 않는 이벤트 유형에 `cursor: null`을 보낼 수 있으며(MAY), 이 경우 저장할 복구 지점이 없습니다. 다시 구독할 때의 커서 기반 복구는 클라이언트가 값을 받아 저장하는 데 달려 있으므로, 엔드포인트는 이벤트를 전달하는 데 사용하는 채널이 무엇이든 그 채널로 소비 클라이언트가 `cursor`와 `eventId`를 반드시 사용할 수 있게 해야 합니다(MUST).
- **전달 모델.** 서버는 `2xx`가 아닌 응답을 받으면 지수 백오프로 각 이벤트를 독립적으로 재시도합니다. 이는 지배적인 웹훅 관례(Stripe, GitHub, Shopify, Standard Webhooks 명세)와 일치합니다. 따라서 동시 전달과 재시도는 순서가 뒤바뀌어 도착할 수 있습니다. 수신자는 재시도된 전달을 버리는 데 `webhook-id`를, 순서가 필요하면 순서를 정하는 데 `timestamp`를 사용합니다. 페이로드의 `cursor`는 이벤트 자체의 위치가 아니라 워터마크이므로, 순서가 뒤바뀌어 도착해도 클라이언트가 안전하지 않은 커서를 저장하게 되지는 않습니다. 재시도에는 한계가 있습니다. 서버는 시도 횟수와 경과한 재시도 기간을 모두 제한해야 하며(SHOULD), 예를 들어 10~15분을 넘지 않는 기간에 걸쳐 3~5회 시도합니다. 무기한 재시도하지는 않아야 합니다(SHOULD NOT). 전달이 일시 중단된 상태(아래 참고)로 보낸 시간은 이 기간을 멈추며 소모하지 않습니다. 재시도를 모두 소진한 이벤트는 워터마크 계산에서 포기된 것으로 처리되며, 업스트림이 영속적이면 커서 재생으로 복구할 수 있습니다. 이벤트가 오래되었거나 이미 처리되었음을 알아본 경우처럼, 전달을 의도적으로 거부하면서 재시도를 원하지 않는 수신자는 `410 Gone`으로 응답합니다. 서버는 반드시 `410`을 (`413`과 마찬가지로, [전달 프로파일](#webhook-security) 참고) 그 전달에 대해 재시도할 수 없는 실패로 취급해야 하며(MUST), 구독 자체에는 영향을 주지 않습니다.
- **확인 응답 시맨틱.** 웹훅 엔드포인트의 `2xx` 응답은 이벤트가 수락되었으며 서버가 재시도할 필요가 없음을 알립니다. 엔드포인트는 이벤트를 영속적으로 저장하거나 전달하기 전에는 `2xx`를 반환하지 않아야 합니다(SHOULD NOT). 이벤트에 확인 응답을 한 뒤 그 이벤트를 잃어버리는 엔드포인트에서는, 잃어버린 이벤트보다 앞설 수도 있는 클라이언트의 마지막 저장 커서에 복구가 의존하게 됩니다. 웹훅 모드의 최소 한 번 전달은 서버와 엔드포인트 사이에서 성립합니다. 에이전트까지의 종단 간 전달은 엔드포인트가 이 계약을 지키는 데 달려 있습니다. 서버가 응답을 얼마나 기다린 뒤 시도를 실패로 보고(`lastError: "timeout"`) 재시도할지는 서버 구현의 세부 사항이며 프로토콜 매개변수가 아닙니다. 5초 정도의 타임아웃이 일반적입니다. 따라서 엔드포인트는 빠르게 응답해야 합니다(SHOULD). 이벤트를 저장하거나 큐에 넣어 영속적으로 수락하고, `2xx`를 반환한 다음, 무거운 처리는 비동기로 수행합니다.
- **구독과 전달의 경합.** 시크릿은 클라이언트가 제공하므로 수신자는 맨 첫 전달도 검증할 수 있습니다. 수신자가 시크릿을 알기 전에 전달이 도착하는 틈은 없습니다. 예를 들어 구독 응답이 게이트웨이에 아직 전파되지 않아, 라우팅하라는 지시를 받지 못한 `id`에 대한 전달을 받은 수신자는 재시도할 수 있는 상태(`503` 또는 `425 Too Early`)를 반환해야 합니다(SHOULD). 수신자가 준비되면 서버의 재시도와 백오프가 다시 전달합니다. `webhook-id` 중복 제거와 커서 재생이 이를 안전하게 만듭니다. 이 지침은 이벤트 전달과 `gap`, `terminated` 엔벌로프에 적용됩니다. `verification` 엔벌로프에는 적용되지 않는데, 첫 구독에서는 이 엔벌로프가 항상 수신자가 `id`를 받기 전에 도착하기 때문입니다([엔드포인트 확인](#webhook-security) 참고).
- **일시 중단.** 서버가 정의한 임계값에 이르도록 실패가 반복되면, 서버는 전달을 일시 중단할 수 있습니다(MAY)(`deliveryStatus.active: false`). 구현 지침으로는, 고정된 실패 횟수가 아니라 의미 있는 표본에서 지속되는 실패율을 일시 중단의 기준으로 삼으세요. 예를 들어 최소 100회의 전달 시도가 있는 60분 이동 구간에서 전달 실패율이 95%를 넘는 경우입니다. 그러면 엔드포인트의 짧은 장애로 정상 구독이 일시 중단되지 않으며, 트래픽이 적은 구독이 몇 번의 실패만으로 일시 중단되지도 않습니다. 이후 갱신에 성공하면 구독이 다시 활성화되고(`active: true`로 설정), 서버는 보류 중인 이벤트의 재시도를 재개합니다. 클라이언트가 끝내 갱신하지 않으면 구독은 TTL에 만료됩니다. 만료 없는 구독에는 이런 안전장치가 없습니다. 서버는 전달 실패가 계속되면 구독을 삭제할 수 있으며(MAY), 그렇게 할 때 `terminated` 엔벌로프 전송을 시도해야 합니다(SHOULD)([구독 TTL](#subscription-ttl) 참고).

#### 이벤트가 아닌 웹훅 본문

서버는 `EventOccurrence` 본문 외에 제어 엔벌로프도 콜백 URL로 POST합니다. 최상위 `type` 필드가 있는 본문은 제어 엔벌로프이고, 없는 본문은 `EventOccurrence`입니다. 제어 엔벌로프는 서명되며 이벤트 전달과 같은 헤더(Standard Webhooks 헤더와 `X-MCP-Subscription-Id`)를 담습니다. 본문에는 `eventId`와 `data` 대신 `type` 판별자가 있습니다. 제어 엔벌로프의 `webhook-id`는 수신자가 재시도의 중복을 제거할 수 있도록 `msg_<type>_<random>` 형식의 메시지별 식별자입니다. 엔드포인트는 이벤트를 전달하는 데 사용하는 것과 같은 채널로 `gap`과 `terminated` 엔벌로프를 반드시 소비 클라이언트에 전달해야 합니다(MUST). `verification` 엔벌로프는 엔드포인트 자신이 소비해 HTTP 응답으로 답하며 전달하지 않습니다. 클라이언트는 `events/subscribe` 결과로 그 결과를 알게 됩니다.

| `type` | 본문 | 보내는 때 |
| --- | --- | --- |
| `gap` | `{"type":"gap","cursor":"<fresh>"}` | 갱신 사이에 공백이 감지되었을 때입니다([커서 수명 주기](#cursor-lifecycle) 참고). 클라이언트는 `cursor`를 저장하고 이를 `truncated: true`로 취급합니다. |
| `terminated` | `{"type":"terminated","error":{"code":...,"message":...,"data":...}}` | 인가 취소 등으로 구독이 끝났을 때입니다. 구독은 더 이상 서버에 존재하지 않습니다. |
| `verification` | `{"type":"verification","challenge":"<nonce>"}` | 서버가 확인되지 않은 `(principal, url)`에 대한 전달을 활성화하기 전에 보냅니다([엔드포인트 확인](#webhook-security) 참고). 엔드포인트는 의사를 증명하기 위해 `2xx` 본문에 `challenge`를 그대로 되돌려 보냅니다. 서버는 상수 시간 비교로 일치할 때만 전달을 활성화합니다. |

#### 웹훅 전달 상태

`events/subscribe` 응답은 기존 구독을 갱신할 때 `deliveryStatus` 객체를 포함할 수 있습니다(MAY). 이를 통해 클라이언트는 별도의 모니터링 채널 없이 전달 문제를 감지할 수 있습니다.

```jsonc
// Healthy subscription refresh
{
  "resultType": "complete",
  "id": "sub_a3f1c8e2b0d49f7e",
  "refreshBefore": "2026-02-19T17:00:00Z",
  "cursor": "cursor_xyz",
  "truncated": false,
  "deliveryStatus": {
    "active": true,
    "lastDeliveryAt": "2026-02-19T16:28:00Z",
    "lastError": null,
  },
}
```

```jsonc
// Subscription with delivery failures
{
  "resultType": "complete",
  "id": "sub_a3f1c8e2b0d49f7e",
  "refreshBefore": "2026-02-19T17:00:00Z",
  "cursor": "cursor_xyz",
  "truncated": false,
  "deliveryStatus": {
    "active": false,
    "lastDeliveryAt": "2026-02-19T15:45:00Z",
    "lastError": "http_4xx",
    "failedSince": "2026-02-19T15:50:00Z",
  },
}
```

```jsonc
// Subscription being actively rate-limited (deliveries delayed, not failing)
{
  "resultType": "complete",
  "id": "sub_a3f1c8e2b0d49f7e",
  "refreshBefore": "2026-02-19T17:00:00Z",
  "cursor": "cursor_xyz",
  "truncated": false,
  "deliveryStatus": {
    "active": true,
    "lastDeliveryAt": "2026-02-19T16:28:00Z",
    "lastError": null,
    "throttled": true,
    "retryAfterMs": 60000,
  },
}
```

`deliveryStatus`는 선택 사항이며(OPTIONAL), 서버는 이를 완전히 생략할 수 있습니다(MAY). 있을 때는 다음과 같습니다.

- `active`는 서버가 현재 이벤트를 전달하고 있는지를 나타냅니다. `false`는 반복된 실패 뒤 서버가 재시도를 일시 중단했으며, 이 상태를 반환한 갱신이 방금 이를 다시 활성화했다는 뜻입니다.
- `lastError`는 반드시 서버가 생성한 범주 문자열이어야 하며(MUST), `connection_refused`, `timeout`, `tls_error`, `http_4xx`, `http_5xx`, `challenge_failed` 중 하나입니다. 공격자가 고른 URL에 대한 응답 오라클로 쓰일 수 없도록, 엔드포인트의 원시 응답 본문, 헤더, 상태 줄을 포함해서는 안 됩니다(MUST NOT). 클라이언트는 이를 사용해 웹훅 엔드포인트의 연결 문제나 인증 문제를 진단할 수 있습니다. `events/subscribe`에서 동기적으로 반환되는 `CallbackEndpointError`의 `data.reason`에도 같은 범주가 나타납니다.
- `throttled`(선택적 불리언)는 진행 중인 속도 제한을 실패로 인한 일시 중단과 구별합니다. `true`는 서버가 현재 이 구독의 아웃바운드 전달을 제한하고 있다는 뜻입니다. 전달은 지연될 뿐 실패하는 것이 아니므로, 클라이언트는 줄어든 트래픽을 "아무 일도 일어나지 않음"이나 엔드포인트 문제로 해석하지 않아야 합니다.
- `retryAfterMs`(선택적 정수)는 `throttled`와 함께 제공되며, 정상 전달이 재개되기까지 제한이 얼마나 지속될지를 클라이언트에 알려 주는 힌트입니다.

`throttled`와 `retryAfterMs`는 참고용이며, 아웃바운드 전달의 속도를 제한하지 않는 서버는 이를 보내지 않습니다. 보호 목적의 제한이 더 나아가 이벤트를 아예 건너뛰는 서버는 이 필드가 아니라 공백(`gap` 엔벌로프 또는 `truncated: true`)으로 이를 알립니다.

#### 웹훅 보안

**SSRF 방지.** 서버는 반드시 콜백 URL의 유효성을 검사해야 합니다(MUST). 허용하도록 명시적으로 구성하지 않았다면, 서버는 확인된 IP가 [IANA IPv4](https://www.iana.org/assignments/iana-ipv4-special-registry/) 및 [IPv6](https://www.iana.org/assignments/iana-ipv6-special-registry/) 특수 목적 주소 레지스트리에 따라 전역적으로 라우팅할 수 없는 URL을 거부해야 합니다(SHOULD). `127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.0.0/16`, `::1`, `fc00::/7`, `fe80::/10` 등이 그 예입니다. DNS 리바인딩을 막기 위해 이 검사는 구독 시점뿐 아니라 반드시 전달 시점에 수행해야 합니다(MUST). 서버는 호스트 이름을 확인하고, 확인된 IP를 차단 목록과 대조한 다음, 원래 호스트 이름을 `Host` 헤더와 TLS SNI에 담아 검사를 마친 그 IP로 직접 연결합니다. 그래야 검사와 연결 사이에 주소가 바뀔 수 없습니다. 리바인딩 공격자는 구독 시점에는 공개 IP를, 전달 시점에는 비공개 IP를 반환하므로 구독 시점의 검사만으로는 충분하지 않습니다. 리디렉션은 차단 목록을 우회하는 내부 주소를 가리킬 수 있으므로, 웹훅 전달 요청은 HTTP 리디렉션을 따라가서는 안 됩니다(MUST NOT). 서버는 추가로 허용된 콜백 URL 패턴의 허용 목록을 유지할 수 있습니다(MAY).

**엔드포인트 확인(플러딩 방지).** 클라이언트가 제공하는 HMAC 시크릿은 제3자가 *속는* 것을 막습니다. 위조된 전달은 검증에 실패하기 때문입니다. 하지만 제3자에게 요청이 *쇄도하는* 것은 막지 못합니다. 공격자가 자신이 고른 시크릿으로 피해자의 URL을 구독할 수 있고, 피해자는 여전히 모든 POST를 받습니다. 따라서 서버는 **다음 중 하나**로 엔드포인트가 전달을 받을 의사가 있음을 확인하기 전에는 콜백 URL로 전달을 시작해서는 안 됩니다(MUST NOT).

1. **확인 핸드셰이크**. 활성화하기 전에 서버는 일회용이며 수명이 짧은 `challenge` 논스를 담은 `verification` 제어 엔벌로프를, 다른 전달과 똑같이 서명하고 헤더를 붙여 POST합니다. 엔드포인트는 `2xx` 본문(`{"challenge":"<nonce>"}`)에 논스를 그대로 되돌려 보내 의사를 증명하며, 서버는 이를 상수 시간으로 비교합니다.
2. URL이 서버에 구성된 **허용 목록**과 일치합니다.
3. 서버의 대시보드에서 등록하고 확인하는 것처럼, 서버가 자체 메커니즘으로 사전에 수행한 URL의 **대역 외 확인**.
4. **수신자가 게시한 well-known 문서**. 콜백 URL의 `https` 오리진이 `/.well-known/mcp-webhook-receiver.json`을 제공하며, 이 문서는 그 오리진 아래에서 MCP 웹훅 전달을 받는 경로 접두사를 선언합니다(예: `{"receivers": ["/hooks/"]}`). 여기에 해당하는 콜백 URL은 확인된 것이며, 오리진에 대한 제어가 의사의 증명을 대신합니다. 서버는 전달에 사용하는 것과 같은 SSRF 강화 경로로 문서를 가져오며, HTTP 캐싱 헤더를 존중하면서 제한된 기간 동안 오리진별로 캐시할 수 있습니다(MAY). 이 문서로 성립한 확인도 다른 경로와 마찬가지로 `(principal, url)`별로 기록됩니다. 차이점은 오리진이 이미 동의를 게시했으므로 챌린지 POST가 필요하지 않다는 것입니다. 이는 같은 오리진에 정적 콘텐츠를 게시할 수 있는 수신자, 일반적으로 많은 구독 앞에 놓이는 게이트웨이나 통합 플랫폼을 위한 상시적인 셀프서비스 허용 목록입니다. 전달 오리진에 문서를 게시할 수 없는 수신자는 1~3번 방법을 사용합니다.

도달할 수 있지만 챌린지를 되돌려 보내지 못한 엔드포인트는 `data.reason: "challenge_failed"`를 담은 `CallbackEndpointError`가 됩니다. 도달할 수 없는 엔드포인트는 해당하는 연결 실패 범주(`connection_refused`, `timeout`, `tls_error`)를 담은 같은 오류가 됩니다.

첫 구독에서 서버는 `events/subscribe`를 아직 처리하는 중에 챌린지를 보내므로, 챌린지의 `X-MCP-Subscription-Id` 헤더에는 수신자가 아직 받지 못한 `id`가 담겨 있습니다. 이 경우 수신자는 `id`로 시크릿을 선택할 수 없습니다. 대신 자신에게 등록되었지만 아직 `id`와 연결되지 않은 시크릿들로 서명을 확인합니다. 다른 전달과 마찬가지로 수신자는 행동하기 전에 서명을 검증하므로, 그 시크릿 중 하나로 검증될 때만 논스를 되돌려 보냅니다. 이때 구독 응답이 도달하기를 기다리지 않고 헤더의 `id`를 그 시크릿에 대응시켜 기록할 수 있습니다(MAY). [웹훅 이벤트 전달](#webhook-event-delivery)의 재시도 가능한 상태에 관한 지침은 여기에 적용되지 않습니다. 챌린지는 `events/subscribe` 호출 안에서 응답되며, `2xx`가 아닌 응답은 그 호출을 `CallbackEndpointError`로 실패시킵니다.

확인은 `(principal, url)`별로 캐시됩니다. 핸드셰이크 성공, 허용 목록 일치, well-known 일치는 갱신과 `arguments`에 관계없이 그 URL에 대한 그 주체의 구독을 모두 포괄합니다. 따라서 `arguments`를 바꿔 가며 피해자에게 가는 확인 POST를 늘릴 수 없고, 한 주체의 확인으로 다른 주체의 챌린지가 면제되지도 않습니다. 이 캐시는 구독 자체와 마찬가지로 TTL로 범위가 한정된 인메모리 소프트 상태이며, 재시작 후에는 서버가 다음 구독에서 다시 확인합니다. 만료 없는 구독을 재시작 후에도 남도록 영구 저장하는 서버는 반드시 그 확인 상태도 함께 저장해야 합니다(MUST). 저장된 구독은 다시 구독하지 않고 전달을 재개하므로 나중에 기댈 핸드셰이크가 없으며, 저장된 기록은 확인에 성공했기 때문에만 존재합니다. 확인 POST는 반드시 전달과 같은 SSRF 강화 경로(전달 시점 IP 검사, 리디렉션 없음)를 사용해야 하고(MUST), 대상 호스트별로 속도를 제한해야 합니다(SHOULD). 실패는 `lastError` 범주 `challenge_failed`로만 드러나며, 원시 엔드포인트 응답으로는 절대 드러나지 않습니다.

**서버 신원(선택 사항).** 서버는 추가로 비대칭 키(Standard Webhooks `v1a,`, ed25519)로 전달과 확인 POST에 서명해 `v1,` HMAC과 나란히 덧붙일 수 있습니다(MAY). 그러면 게이트웨이는 *어느* 서버가 전달을 보냈는지 검증하고, 알려진 서버의 허용 목록을 강제하며, HMAC 시크릿이 유출되더라도 보호를 유지할 수 있습니다. 검증용 공개 키는 반드시 클라이언트가 이미 인증하는 오리진에서 찾아야 하며(MUST), 챌린지나 전달 본문에서 얻어서는 절대 안 됩니다. 본문은 공격자가 제어하므로 그렇게 하면 최초 사용 시 신뢰(trust-on-first-use)가 되고 맙니다. 키는 서버의 서버 카드(Server Card)에서, MCP 엔드포인트의 remote 항목에 있는 `remotes[].extensionsInfo["io.modelcontextprotocol/events"].webhooks`의 `signingKeys` 멤버에 ed25519 키(`kty: "OKP"`, `crv: "Ed25519"`)의 JWK 집합으로 게시됩니다. 게이트웨이는 MCP로 연결하는 것과 같은 오리진에서 카드를 가져옵니다. 보안과 관련된 확장 정보에 대해 서버 카드 명세가 요구하는 대로, 게이트웨이는 다른 오리진에 호스팅되거나 교차 오리진 리디렉션으로 도달한 카드의 키를 사용해서는 안 됩니다(MUST NOT). 이 위치는 서버 카드 remotes에 `extensionsInfo` 맵을 추가하는 [ext-server-card#55](https://github.com/modelcontextprotocol/ext-server-card/pull/55)에 의존합니다. 이는 MCP 서버의 웹훅 서명 키가 아니라 인가 서버의 토큰 서명 키를 담는 OAuth `jwks_uri`([RFC 8414](https://www.rfc-editor.org/rfc/rfc8414))와는 다른 것입니다. 키에는 `kid`가 있으며, 교체할 때는 기존 키와 나란히 새 키를 게시합니다. 서버 신원을 강제하지 않는 엔드포인트는 `v1a,`를 무시합니다.

**TLS 요구 사항.** 콜백 URL은 반드시 `https://`를 사용해야 합니다(MUST). 서버는 `delivery.url`이 `https`가 아닌 `events/subscribe`를 반드시 거부해야 합니다(MUST)(`InvalidParams`). 그렇지 않으면 이벤트 페이로드와 구독 요청에 담긴 `delivery.secret`이 평문으로 전송됩니다.

**서명 방식(Standard Webhooks 프로파일).** MCP 웹훅 전달은 [Standard Webhooks](https://github.com/standard-webhooks/standard-webhooks/blob/main/spec/standard-webhooks.md)의 프로파일입니다.

- 모든 전달에는 반드시 `webhook-id`, `webhook-timestamp`, `webhook-signature`가 포함되어야 합니다(MUST). `webhook-id`는 전달된 메시지를 식별합니다. 서버가 생성하며, 엔트로피가 높고, 메시지(한 구독의 이벤트 하나 또는 제어 엔벌로프 하나)마다 고유하고, 그 메시지의 재시도에 재사용되며, ASCII 문자, 숫자, `_`, `-`로만 이루어집니다. `eventId`에서 파생해서는 안 됩니다(MUST NOT). 이 값은 업스트림에서 오고, 헤더에 안전하지 않을 수 있으며, 이벤트와 일치하는 모든 구독이 공유하기 때문입니다. 제어 엔벌로프는 `msg_<type>_<random>` 형식을 사용합니다. `webhook-timestamp`는 초 단위로 나타낸 요청의 Unix 타임스탬프입니다.
- 서명은 `HMAC-SHA256(secret, webhook-id + "." + webhook-timestamp + "." + body)`를 base64로 인코딩하고 `v1,` 접두사를 붙인 것입니다. `body`는 파싱하거나 다시 직렬화하기 전의, 받은 그대로의 원시 HTTP 요청 본문 바이트입니다. `webhook-id + "." + webhook-timestamp + "."` 접두사는 UTF-8입니다. `secret`은 `whsec_` 접두사 뒤의 값을 base64로 디코딩한 바이트입니다.
- 수신자는 반드시 원시 본문에 대해 HMAC을 계산해야 하며(MUST), 다시 직렬화한 JSON 객체에 대해 계산해서는 절대 안 됩니다.
- 시크릿을 교체하는 동안 헤더에는 공백으로 구분된 서명이 여러 개 있을 수 있습니다(MAY)(`v1,<sigA> v1,<sigB>`). 수신자는 그중 하나라도 검증되면 전달을 수락합니다.
- 재시도가 수신자의 최신성 허용 기간 때문에 거부되지 않도록, 각 재시도는 반드시 타임스탬프와 서명을 다시 생성해야 합니다(MUST). 수신자는 `webhook-timestamp`가 5분보다 오래된 전달을 거부해야 합니다(SHOULD).
- 수신자가 본문을 파싱하지 않고 올바른 시크릿을 선택할 수 있도록, 전달에는 반드시 `X-MCP-Subscription-Id`(구독 `id`)도 포함되어야 합니다(MUST). 이것이 유일한 MCP 전용 헤더입니다. 그 밖의 모든 것은 Standard Webhooks를 따르며, 기성 Standard Webhooks 검증기가 수정 없이 동작합니다.

**시크릿 생성.** 서명 시크릿은 클라이언트가 `delivery.secret`으로 제공하며 필수입니다(REQUIRED). 서버는 절대 생성하지 않습니다. 이렇게 하면 시크릿이 전달을 검증하는 쪽(게이트웨이 또는 수신자)에 놓입니다. 수신자는 구독 이후 별다른 조율 없이 첫 POST를 검증할 준비가 되어 있고, 시크릿을 만들지 않은 엔드포인트를 가리키는 구독은 구조적으로 검증에 실패합니다. 서버는 `whsec_` 뒤에 24~64바이트로 디코딩되는 base64가 이어지는 형식이 아닌 `delivery.secret`을 반드시 거부해야 합니다(MUST). 클라이언트 SDK는 기본적으로 CSPRNG로 시크릿을 생성해야 합니다(SHOULD).

**시크릿 교체.** 클라이언트가 갱신 호출에서 새 `delivery.secret`을 제공하면 멱등 업서트가 이를 교체합니다. 진행 중인 전달이 어느 쪽으로든 검증되도록, 서버는 짧은 유예 기간 동안 기존 시크릿과 새 시크릿 모두로 전달에 이중 서명해야 합니다(SHOULD). 서버가 시작하는 교체는 없습니다.

**콜백 엔드포인트에 대한 인증.** HMAC은 이 확장이 MCP 서버와 콜백 엔드포인트 사이에 정의하는 유일한 인증 메커니즘입니다. 이는 제품 웹훅의 지배적인 패턴과 일치하며(Stripe, GitHub, Slack, Twilio는 모두 HMAC만으로 전달을 인증합니다), 구독별로 서버가 다루는 자격 증명을 시크릿 하나로 유지합니다.

HMAC은 요청이 라우팅된 뒤 애플리케이션 코드가 검증합니다. `Authorization: Bearer`를 요구하는 API 게이트웨이, 플랫폼이 발급한 ID 토큰을 요구하는 클라우드 엔드포인트, mTLS 전용 메시처럼 라우팅 전에 전송 수준의 인증을 요구하는 인프라 뒤에 콜백 URL이 있으면 HMAC은 도움이 되지 않습니다. 그런 배포에서는 콜백이 테넌트가 제어하는 포워드 프록시를 가리키게 하세요. 프록시는 MCP 서버에 공개 엔드포인트를 제공하고, HMAC을 종단하며, 내부 네트워크가 요구하는 메커니즘으로 다운스트림 서비스에 다시 인증합니다. 이 확장은 베어러 토큰을 그대로 전달하거나, OAuth 클라이언트 자격 증명 그랜트를 수행하거나, 테넌트를 대신해 OIDC ID 토큰을 첨부하는 방법을 제공하지 않습니다. 배포 경험상 필요하다고 판단되면 향후 리비전에서 고려할 수 있습니다.

**전달 프로파일(WAF 및 프라이빗 클라우드 배포용).** 게이트웨이 앞에는 흔히 WAF, API 게이트웨이, 인그레스 컨트롤러가 있으며, 이들은 정당한 전달을 허용하기 위한 정적 규칙이 필요합니다. 그런 인프라는 다음 불변 조건에 의존할 수 있습니다.

- **메서드.** 전달은 HTTP `POST`만 사용합니다.
- **Content-Type.** `application/json`입니다.
- **필수 헤더.** `webhook-id`, `webhook-timestamp`, `webhook-signature`, `X-MCP-Subscription-Id`는 모든 전달에 있습니다. WAF는 비용이 적은 사전 필터로서 이 중 하나라도 없는 요청을 버릴 수 있습니다(MAY). 실제 보안 경계는 여전히 HMAC입니다.
- **본문 크기.** 서버는 [페이로드 최소화](#payload-minimality)에 맞게 전달 본문을 256 KiB 이하로 유지해야 합니다(SHOULD). 수신자와 중개자는 더 큰 본문을 `413 Payload Too Large`로 거부할 수 있습니다(MAY). 서버는 반드시 `413`을 그 이벤트에 대해 재시도할 수 없는 실패로 취급해야 합니다(MUST).
- **TLS.** `delivery.url`에는 `https`가 필수입니다. 중개자는 TLS를 종단할 수 있습니다(MAY). HMAC이 원시 본문과 타임스탬프를 포괄하므로, 검증 경로의 어떤 부분도 종단 간 TLS에 의존하지 않습니다.
- **User-Agent.** 이 확장에서 명시하지 않습니다. 표준 MCP 사용자 에이전트 형식은 [SEP-1336](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1336)에서 논의 중입니다. 채택되면 웹훅 전달도 이를 따르게 됩니다. 어떤 경우든 WAF 규칙은 보안 통제 수단으로 사용자 에이전트 일치에 의존하지 않아야 합니다(SHOULD NOT).
- **소스 IP 허용 목록.** 이는 심층 방어이며 보안 경계가 아닙니다. 서버는 자신의 이그레스 대역을 서버 카드에서 `remotes[].extensionsInfo["io.modelcontextprotocol/events"].webhooks`의 `egressIpRanges` 멤버에 CIDR 문자열 배열로 게시할 수 있습니다(MAY). 이 위치는 [ext-server-card#55](https://github.com/modelcontextprotocol/ext-server-card/pull/55)에 의존합니다. 서버 카드를 게시하지 않는 서버는 이그레스 대역을 대역 외로 문서화해야 합니다(SHOULD). 안정적인 대역을 얻을 수 없는 게이트웨이(서버리스, 동적 NAT)는 HMAC에만 의존하며, 그것으로 충분합니다.

#### 구독 해지하기: `events/unsubscribe`

`events/unsubscribe`는 즉시 정리하기 위한 메커니즘입니다. 클라이언트가 갱신을 멈추면 구독이 만료되므로 정확성을 위해 필수인 것은 아닙니다. 호출하면 TTL 만료를 기다리지 않고 즉시 서버 리소스를 해제하고 웹훅 전달을 멈춥니다. 만료 없는 구독은 절대 소멸하지 않으므로, 클라이언트가 시작할 수 있는 정리 수단은 `events/unsubscribe`뿐입니다. 만료 없음을 부여하는 서버는 이 호출을 받을 것이라고 기대해서는 안 됩니다(MUST NOT)([구독 TTL](#subscription-ttl) 참고).

```jsonc
{
  "jsonrpc": "2.0",
  "method": "events/unsubscribe",
  "id": 3,
  "params": {
    "name": "incident.created",
    "arguments": { "severity": "P1" },
    "delivery": { "url": "https://proxy.example.com/hooks/client123" },
  },
}
```

`events/unsubscribe`는 `events/subscribe`와 같은 키인 `(principal, delivery.url, name, arguments)`로 구독을 찾습니다. 클라이언트가 `name`, `arguments`, `delivery.url`을 제공하고, `principal`은 인가 계층에서 옵니다. 파생된 `id`는 입력으로 받지 않습니다. 결과는 빈 `Result`입니다.

`events/unsubscribe`는 웹훅 전달에만 사용합니다. 폴링 구독은 암시적입니다. 클라이언트는 폴링을 멈춰 구독을 해지합니다. 푸시 구독의 범위는 `events/stream` 요청으로 한정됩니다. 클라이언트는 요청을 닫거나 취소해 구독을 해지합니다.

### 커서 수명 주기

커서는 서버가 관리하는 불투명한 문자열입니다. 이벤트 스트림의 위치를 나타냅니다.

**재생은 이벤트 유형별로 선택 사항입니다.** 이벤트 유형이 재생을 지원하지 않으면 서버는 어떤 전달(폴링 결과, 푸시 `notifications/events/event` 또는 `notifications/events/active`, 웹훅 페이로드)에서든 `cursor: null`을 반환할 수 있습니다(MAY). 이는 보통 업스트림이 푸시 전용이고 위치를 지정할 수 있는 기록이 없기 때문입니다. `cursor: null`을 받은 클라이언트는 이를 저장하거나 이로부터 재생하려고 해서는 안 됩니다(MUST NOT). 다시 연결하거나 다시 구독할 때는 `cursor: null`(지금부터 시작)을 보내고, 공백 동안의 이벤트를 복구할 수 없다는 점을 받아들입니다. 서버는 일관되어야 합니다(SHOULD). null이 아닌 커서를 한 번이라도 반환하는 이벤트 유형은 항상 그렇게 해야 하고(SHOULD), `null`을 반환하는 이벤트 유형은 항상 `null`을 반환해야 합니다(SHOULD). 그러면 클라이언트는 전달할 때마다가 아니라 구독 시점에 한 번만 분기하면 됩니다.

**초기 커서.** 어떤 모드에서든 `cursor: null`을 전달하면 "지금부터 시작"을 뜻합니다. 서버는 현재 위치의 새 커서를 반환하며, 이벤트 유형이 재생을 지원하지 않으면 `null`을 반환합니다. 과거 이벤트는 재생하지 않습니다.

**없으면 `null`을 뜻합니다.** `cursor`는 요청, 응답, 전달되는 페이로드 등 나타나는 모든 곳에서 선택 사항이며 null이 될 수 있습니다. 없는 `cursor` 필드는 반드시 명시적인 `cursor: null`과 똑같이 취급해야 합니다(MUST). 보내는 쪽은 `null`을 쓰는 대신 필드를 생략할 수 있으며(MAY), 받는 쪽은 필드가 없다는 이유로 실패해서는 안 됩니다(MUST NOT). 이는 양방향 모두에 성립합니다. 재생 기록이 없는 발행 전용 서버는 이 필드를 아예 내보내지 않아도 되고, 저장한 것이 없는 클라이언트는 구독이나 폴링에서 이를 생략할 수 있으며, 둘 다 여전히 명세를 준수합니다.

**이벤트 없는 커서 전진.** 아무 일도 일어나지 않을 때 업스트림의 보존 기간을 벗어나지 않도록, 클라이언트가 저장한 커서는 조용한 기간에도 앞으로 나아가야 합니다. 폴링은 `events`가 비어 있을 때를 포함해 모든 응답이 `cursor`를 담으므로 본질적으로 이를 충족합니다. 푸시에서는 하트비트가 `cursor`를 담습니다. 웹훅에서는 각 `events/subscribe` 갱신 응답이 `cursor`를 담습니다. 세 경우 모두 값을 저장해도 안전합니다. 웹훅에서는 전달 페이로드에 있는 것과 같은 워터마크이며, 확인 응답되지 않은 이벤트를 절대 앞서지 않습니다. 클라이언트는 전달된 이벤트의 커서를 저장할 때와 똑같이 이를 저장합니다.

**`maxAgeMs`로 재생 제한하기.** 세 모드 모두 `cursor`와 함께 선택적 `maxAgeMs`(정수 밀리초)를 받습니다. 이 값이 있으면 서버는 제공된 `cursor`와 `now − maxAgeMs` 중 *더 나중인* 위치부터 재생을 시작합니다. 따라서 클라이언트는 밀린 이벤트를 무제한으로 받지 않고도 오래된 커서로 다시 구독할 수 있습니다. 예를 들어 일주일 동안 오프라인이었던 호스트는 저장한 커서를 `maxAgeMs: 300000`과 함께 전달해 최대 최근 5분의 이벤트만 받을 수 있습니다.

- 하한이 커서를 넘어 전진하면, 서버는 첫 응답(폴링 결과, `notifications/events/active` 또는 웹훅 구독 응답)에 `truncated: true`를 설정해 더 오래된 이벤트를 건너뛰었음을 클라이언트가 알 수 있게 해야 합니다(SHOULD).
- 시간으로 위치를 지정하는 읽기(Gmail `after:`, Slack `oldest=`, Kafka `offsetsForTimes`)를 업스트림이 지원하는 서버는 직접 그 위치로 이동해야 합니다(SHOULD). 그 밖의 서버는 `cursor`부터 재생하면서 `timestamp`가 하한보다 오래된 이벤트를 버리는 방식으로 `maxAgeMs`를 따를 수 있습니다(MAY). 일주일 지난 커서에 `maxAgeMs: 300000`을 쓴 경우처럼 그 비용이 지나치게 크면, 대신 현재로 재설정하고 `truncated: true`를 반환할 수 있습니다(MAY). 이렇게 하면 낭비되는 스캔 없이 클라이언트에 보이는 결과는 같습니다.
- 서버는 `maxAgeMs`와 별개로 자체 재생 상한을 적용할 수도 있으며(MAY), 그렇게 할 때는 반드시 `truncated: true`로 알려야 합니다(MUST).
- `null`은 이미 "지금"을 뜻하고 구독 시작 이전부터의 재생은 범위 밖이므로, `cursor`가 `null`이면 `maxAgeMs`는 무시됩니다. 재생을 지원하지 않는 이벤트 유형에서도 무시됩니다.

**공백과 `truncated`.** `truncated: true`는 클라이언트가 제공한 커서보다 나중 위치에서 서버가 전달을 시작했음을, 즉 건너뛴 이벤트가 있음을 알리는 유일한 신호입니다. 전송 메시지에서는 원인을 구별하지 않습니다. 제공된 커서가 업스트림의 보존 기간을 벗어났을 수도 있고, `maxAgeMs` 하한이 커서를 넘어 전진했을 수도 있으며, 서버가 자체 재생 상한을 적용했을 수도 있습니다. 어느 경우든 서버는 제공할 수 있는 위치로 재설정하고, 그 위치를 새 `cursor`로 `truncated: true`와 함께 반환한 다음 계속합니다. 클라이언트가 이에 대응해 다시 연결하거나 다시 구독하는 일은 없습니다. `truncated: true`는 항상 공백이 있을 수 있다는 뜻입니다. 클라이언트는 이를 공백으로 취급해, 예를 들어 중요하다면 도구로 권한 있는 상태를 다시 가져와야 하며(SHOULD), 새 커서를 저장해야 합니다(SHOULD).

| 모드 | `truncated`가 나타나는 곳 |
| --- | --- |
| 폴링 | 결과 본문: `{events:[], cursor:<fresh>, truncated:true, hasMore, nextPollMs}`. JSON-RPC 오류로는 절대 나타나지 않습니다. |
| 푸시 | `notifications/events/active {cursor:<fresh>, truncated:true, _meta.subscriptionId}`를 처음에 보내고, 스트림 도중에 공백이 생기면 다시 보냅니다. 전달은 같은 스트림에서 계속됩니다. |
| 웹훅 | 구독 또는 갱신 응답: `{id, refreshBefore, cursor:<fresh>, truncated:true, ...}`. 갱신 사이에 감지된 공백의 경우, 클라이언트가 다음 갱신을 기다리지 않고 알 수 있도록 서버가 `{"type":"gap","cursor":"<fresh>"}` 제어 엔벌로프를 POST합니다. |

`cursor`가 항상 `null`인, 재생을 지원하지 않는 이벤트 유형에서는 `truncated`가 `false`여야 하며(SHOULD) 클라이언트는 이를 무시해야 합니다(SHOULD). 넘어서 전진할 위치 자체가 없기 때문입니다.

### 구독 종료

서버는 주체의 접근 권한이 취소되거나([인가](#authorization) 참고) 이벤트 유형이 제거되거나 호환되지 않게 변경되면([이벤트 유형 제거와 호환성이 깨지는 변경](#event-type-removal-and-breaking-changes) 참고) 구독을 끝냅니다. 종료 신호는 모든 모드에서 같은 형태의 중첩된 `error`를 담습니다.

| 모드 | 전송 방식 |
| --- | --- |
| 푸시 | 스트림의 `notifications/events/terminated`입니다. |
| 폴링 | 다음 `events/poll` 요청에 대한 JSON-RPC 오류 응답입니다. |
| 웹훅 | 콜백 URL로 POST하는 서명된 `{"type":"terminated",...}` 엔벌로프입니다. 구독이 더 이상 존재하지 않으므로 이후의 갱신은 새 구독이 되며, 종료 원인이 여전히 유효하면 `Forbidden`을 반환합니다. |

```jsonc
// Push
{"jsonrpc":"2.0","method":"notifications/events/terminated","params":{"error":{"code":-32024,"message":"Forbidden","data":{"reason":"Access revoked"}},"_meta":{"io.modelcontextprotocol/subscriptionId":1}}}

// Webhook (POST body)
{"type":"terminated","error":{"code":-32024,"message":"Forbidden","data":{"reason":"Access revoked"}}}
```

`notifications/events/terminated`의 형태는 `{error: {code: integer, message: string, data?: object}, _meta: {"io.modelcontextprotocol/subscriptionId": string | integer}}`입니다. `notifications/events/error`와 동일하지만, 이벤트 하나가 실패한 것이 아니라 구독이 끝났음을 나타냅니다. 클라이언트 SDK는 구독을 제거하고 애플리케이션에 알려야 합니다(SHOULD).

### 순서와 전달 보장

이 확장은 이벤트 순서, 정확히 한 번 전달, 트랜잭션 일관성을 프로토콜 수준에서 보장하지 않습니다. 논리 시계도, 시퀀스 번호도, 구독 간 순서 제약도 없습니다. 이 확장이 제공하는 것은 다음과 같습니다.

- 재개를 위한 **커서**. 클라이언트는 연결이 끊기거나 비정상 종료된 뒤 중단한 곳에서 이어 갈 수 있습니다.
- 구독 안에서 클라이언트 측 중복 제거를 위한 **`eventId`**. 클라이언트는 다시 연결하는 동안 생기는 중복을 감지하고 버릴 수 있습니다.
- **구독별 순서.** 폴링과 푸시에서는 한 구독 안의 이벤트가 서버가 만들어 낸 순서대로 전달됩니다. 웹훅에서는 전달 순서가 최선 노력 방식입니다. 각 이벤트를 독립적으로 재시도하므로 동시 요청과 재시도로 도착 순서가 바뀔 수 있습니다. 각 페이로드의 안전한 워터마크 커서 덕분에 도착 순서와 관계없이 커서를 저장해도 안전합니다. 순서가 필요한 클라이언트는 `timestamp` 필드를 사용합니다. 어떤 모드에서도 구독 간 순서는 보장되지 않습니다.
- 커서가 영속적인 업스트림을 기반으로 하고 클라이언트가 재연결이나 재시작 시 마지막으로 알고 있는 커서부터 재생할 때, 세 모드 모두에서 **최소 한 번 전달**. 발행 전용 이벤트 유형은 인메모리 버퍼와 그 커서가 살아남지 못하므로, 서버 재시작에 걸쳐서는 최대 한 번(at-most-once) 전달입니다. 정확히 한 번 전달에는 `eventId`를 사용한 애플리케이션 수준의 중복 제거가 필요합니다.

커서는 불투명하며 서버에 필요한 것은 무엇이든 인코딩할 수 있으므로, 더 강한 보장이 필요한 서버는 이를 구현할 수 있습니다([근거](#rationale) 참고). 클라이언트와 에이전트는 순서가 뒤바뀌거나 중복된 이벤트를 견디도록 설계해야 합니다. 더 강한 보장이 필요한 에이전트는 이벤트 페이로드에만 의존하지 말고 도구를 사용해 권한 있는 상태를 읽어야 합니다.

### 클라이언트가 소유하는 구독 상태

세 전달 모드 모두에서 클라이언트가 모든 구독 상태를 소유합니다. 서버의 구독을 나열하는 메서드는 없습니다. 클라이언트는 자체 구독 레지스트리를 유지하며, 멱등인 `events/subscribe`(웹훅)를 호출하거나 저장한 커서로 폴링 또는 푸시를 재개해 언제든지 서버 측 상태를 다시 구성할 수 있습니다.

웹훅 모드에서는 비정상 종료된 클라이언트의 구독 같은 고아 구독이 TTL 만료로 정리되므로 서버 측 목록이 필요하지 않습니다. 만료 없는 구독은 예외입니다. 그 정리는 이를 부여한 서버의 책임이며(실패 기반 수거, [웹훅 이벤트 전달](#webhook-event-delivery) 참고), 이는 서버가 만료 없음을 부여하면서 받아들이는 것의 일부입니다.

### Streamable HTTP: 라우팅 헤더

`events/poll`, `events/stream`, `events/subscribe`, `events/unsubscribe`를 Streamable HTTP 트랜스포트로 보낼 때, 클라이언트는 반드시 ([SEP-2243](https://modelcontextprotocol.io/seps/2243-http-standardization.md)이 정의하는) `Mcp-Name` 헤더를 이벤트 이름인 `params.name`의 값으로 설정해야 합니다(MUST). 이는 핵심 프로토콜이 `tools/call`과 `prompts/get`에 사용하는 것과 같은 원본 필드입니다. 이를 통해 트랜스포트 중개자와 로드 밸런서는 요청 본문을 파싱하지 않고 이벤트 유형별로 라우팅하고 속도를 제한할 수 있습니다.

Streamable HTTP 트랜스포트의 인코딩 규칙과 검증 규칙이 그대로 적용됩니다.

- 일반 ASCII 헤더 값으로 안전하게 나타낼 수 없는 이벤트 이름은 반드시 Base64 센티널 형식으로 담아야 합니다(MUST).
- 서버는 트랜스포트의 서버 검증 규칙에서 설명하는 대로 헤더를 검증합니다. `Mcp-Name` 헤더가 없거나 `params.name`과 일치하지 않는 요청은 HTTP 상태 `400 Bad Request`와 `HeaderMismatch`(`-32020`)로 거부됩니다.

`events/list`에는 `params.name`이 없으며 `Mcp-Name` 헤더도 담지 않습니다. `Mcp-Method` 헤더는 모든 요청에서와 마찬가지로 JSON-RPC 메서드 이름으로 설정합니다.

#### 구독 인수의 사용자 지정 헤더

서버는 이벤트 유형의 `inputSchema`에 있는 프로퍼티에, Streamable HTTP 트랜스포트가 도구 매개변수를 위해 정의하는 `x-mcp-header` 어노테이션을 표시할 수 있습니다(MAY)([도구 매개변수의 사용자 지정 헤더](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http#custom-headers-from-tool-parameters)). 이를 통해 중개자는 요청 본문을 파싱하지 않고 리전이나 테넌트 같은 구독 인수를 기준으로 라우팅하고 정책을 적용할 수 있습니다.

```jsonc
// In the event type's descriptor
"inputSchema": {
  "type": "object",
  "properties": {
    "region": { "type": "string", "x-mcp-header": "Region" },
    "severity": { "type": "string" }
  }
}
```

```http
POST /mcp HTTP/1.1
Mcp-Method: events/poll
Mcp-Name: incident.created
Mcp-Param-Region: us-west1
```

도구에 대한 트랜스포트의 규칙이 그대로 적용됩니다. 단, 도구 정의 자리에는 이벤트 유형이, `tools/list` 자리에는 `events/list`가, `tools/call` 자리에는 아래 요청들이 들어갑니다.

- Streamable HTTP 트랜스포트를 사용하는 클라이언트는 반드시 이 어노테이션을 지원해야 합니다(MUST). `events/poll`, `events/stream`, `events/subscribe`(각 갱신 포함), `events/unsubscribe`를 이 트랜스포트로 보낼 때, 클라이언트는 `params.arguments`에 값이 있는 어노테이션된 각 프로퍼티에 대해 반드시 트랜스포트에서 설명하는 대로 인코딩한 `Mcp-Param-{Name}` 헤더를 설정해야 합니다(MUST).
- `x-mcp-header` 값에 대한 제약은 트랜스포트의 제약과 같습니다. 클라이언트는 어노테이션이 이를 위반하는 이벤트 유형을 반드시 `events/list`의 결과에서 제외해야 하며(MUST), 경고를 로그에 남겨야 합니다(SHOULD).
- 서버는 트랜스포트의 서버 검증 규칙에서 설명하는 대로 헤더를 요청 본문과 대조해 검증하고, 불일치를 HTTP 상태 `400 Bad Request`와 `HeaderMismatch`(`-32020`)로 거부합니다. 이 오류를 받은 클라이언트는 `events/list`를 다시 호출하고 현재 `inputSchema`가 요구하는 헤더로 재시도해야 합니다(SHOULD).
- 다른 트랜스포트를 사용하는 클라이언트는 이 어노테이션을 무시할 수 있습니다(MAY).

웹훅 전달은 MCP 요청이 아니며 `Mcp-Param-*` 헤더를 담지 않습니다. 헤더 값은 네트워크 중개자에게 보이므로, 서버는 발신자 주소에 대한 필터처럼 민감한 데이터를 담을 수 있는 인수에 어노테이션을 붙이지 않아야 합니다(SHOULD NOT).

### 오류 처리

| 이름 | 코드 | 의미 |
| --- | --- | --- |
| `InvalidParams` | `-32602` | 요청이 정적으로 유효하지 않습니다. 인수가 이벤트의 `inputSchema`와 일치하지 않거나, 콜백 `delivery.url`의 형식이 잘못되었거나 `https`가 아니거나, `delivery.secret`이 유효한 `whsec_` 값이 아닙니다. 표준 JSON-RPC 코드입니다. |
| `NotFound` | `-32023` | 참조한 엔터티가 존재하지 않습니다. 이벤트 이름을 알 수 없거나, `events/unsubscribe`에서 키와 일치하는 구독이 없습니다. 어느 쪽인지는 메서드로 알 수 있습니다. `data.kind`(`"event"` \| `"subscription"`)로 구별할 수도 있습니다(MAY). |
| `Forbidden` | `-32024` | 인증된 주체에게 이 이벤트와 인수의 조합이 허용되지 않거나, 접근 권한이 취소되었습니다. |
| `ResourceExhausted` | `-32025` | 서버가 부과한 한도나 할당량에 도달했습니다. `data.limit`이 그 이름을 나타내며(예: `"subscriptions"`), `data.max`로 상한을 제공할 수 있습니다(MAY). |
| `Unsupported` | `-32026` | 요청의 형식은 올바르지만, 이벤트 유형이 제공하지 않는 전달 모드처럼 요청한 기능이나 옵션이 여기서 지원되지 않습니다. `data`가 이를 식별합니다(예: `{ "feature": "deliveryMode", "value": "push" }`). |
| `CallbackEndpointError` | `-32027` | 클라이언트가 제공한 콜백 엔드포인트가 확인에 실패했거나 도달할 수 없습니다(웹훅 모드에만 해당). `data.reason`은 `lastError` 범주(`connection_refused`, `timeout`, `tls_error`, `http_4xx`, `http_5xx`, `challenge_failed`) 중 하나입니다. |

새 코드 다섯 개는 **범용**입니다. MCP 전반에서 재사용할 수 있도록 이름을 붙였으며 이벤트로 범위가 한정되지 않습니다. 각 코드는 `UnsupportedProtocolVersionError.data`와 같은 패턴으로, 타입이 지정된 `data` 페이로드를 통해 구체적인 내용을 전달합니다. 따라서 코드 하나가 새 번호를 만들지 않고도 여러 관련 조건을 포괄하며, 클라이언트는 코드, 메서드 또는 타입이 지정된 `data` 판별자로 분기하는 모든 경우를 여전히 구별할 수 있습니다.

**코드 할당.** 핵심 명세는 JSON-RPC의 구현 정의 범위를 나눕니다. `-32000`부터 `-32019`까지는 구현에 맡기고 명세가 절대 정의하지 않으며, `-32020`부터 `-32099`까지는 명세가 순차적으로 할당합니다. 이 SEP은 할당 범위에서 다음 코드 다섯 개를 요청합니다. 위의 번호는 이 SEP이 승인될 때 `-32020`부터 `-32022`까지만 할당되어 있다고 가정한 것이며, 그때까지는 잠정적입니다. 이 코드는 다른 코드와 함께 핵심 스키마에 기록되며, 향후 SEP은 겹치는 코드를 도입하지 말고 이를 재사용해야 합니다(SHOULD).

### 예약

- `events/` 메서드 접두사와 `notifications/events/` 알림 접두사는 이 확장을 위해 예약됩니다.
- 레이블 `io.modelcontextprotocol/events`는 이 확장을 위해 예약됩니다.
- `subscriptions/listen` 알림 필터의 `eventsListChanged` 필드는 이 확장을 위해 예약됩니다.
- HTTP 헤더 `X-MCP-Subscription-Id`와 well-known 경로 `/.well-known/mcp-webhook-receiver.json`은 이 확장을 위해 예약됩니다.

## 근거

다음은 합리적인 대안이 있었던 선택들입니다. 리뷰어가 선택지를 처음부터 다시 도출하지 않고도 장단점에 이의를 제기할 수 있도록 기록합니다.

### 전달 모드의 선택

**세 가지 전달 모드: 폴링, 푸시, 웹훅.** 이는 한 가지 일을 하는 방법을 하나만 제공한다는 MCP의 일반적인 입장에 어긋나며, 비용도 실재합니다. 명세와 SDK의 표면이 대략 세 배가 되고, 커서 배치가 두 가지, 구독 수명 주기가 두 가지가 됩니다. 이벤트가 도달해야 하는 배포 토폴로지가 서로 겹치지 않고, 어느 모드를 빼더라도 실제 사용자 집단이 소외되기 때문에 이 확장은 그 비용을 치릅니다.

- **폴링**은 최소한의 기반입니다. 아웃바운드 HTTP와 오래 유지되는 연결이 없는 무상태 및 서버리스 서버, 그리고 공개 엔드포인트 없이 NAT 뒤에 있는 클라이언트에서 동작합니다. 지연 시간은 폴링 간격에 의해 한정됩니다.
- **푸시**는 stdio 서버, 로컬 에이전트, 스트림을 열어 둘 수 있는 HTTP 클라이언트에 낮은 지연 시간을 제공합니다. 서버는 구독마다 연결을 유지해야 하는데, 0으로 축소되는(scale-to-zero) 배포나 연결 수가 제한된 배포에서는 그렇게 할 수 없습니다.
- **웹훅**은 연결을 유지하지 않고도 낮은 지연 시간을 제공합니다. 서버는 아웃바운드 HTTP 요청을 보내야 하고, 클라이언트 또는 클라이언트를 대신하는 프록시는 도달할 수 있는 엔드포인트를 노출해야 합니다.

어느 모드도 다른 모드를 포괄하지 못합니다. 서버리스 서버는 푸시할 수 없고, NAT 뒤에 있는 클라이언트는 웹훅을 받을 수 없으며, 배터리나 비용에 민감한 클라이언트는 폴링하지 않아야 합니다. 모드 하나만 정의하고 나머지는 프록시가 합성하게 하는 대안은 채택하지 않았습니다. 그렇게 하면 선택된 모드에 맞지 않는 모든 배포, 즉 대부분의 배포에 커서와 웹훅 시크릿을 보관하는 상시 가동되는 신뢰된 중개자를 강요하게 됩니다. 실제 배포가 일부 모드로 수렴하면 다시 검토할 수 있습니다.

**필수 전달 모드 없음.** 보편적인 호환성이 있으면 좋겠지만, 어느 한 모드를 의무화하면 구현자에게 받아들일 수 없는 부담을 줍니다. 폴링에는 기록이나 버퍼가, 푸시에는 유지되는 연결이, 웹훅에는 아웃바운드 HTTP와 SSRF 강화가 필요합니다. 이 확장은 이미 명시적으로 선택해 사용하는 것입니다. 실제로 배포가 공통된 일부 모드로 수렴하면 다시 검토할 수 있습니다.

**`events/poll` 또는 `events/stream` 요청마다 구독 하나.** 일괄 처리는 전송 수준의 관심사이며, HTTP/2 다중화 덕분에 구독마다 요청을 보내는 비용은 적습니다. 이렇게 하면 일괄 처리가 가져오는 프로토콜 복잡성, 즉 서로 다른 `nextPollMs` 값의 병합, 부분 실패 결과 형태, 항목별 오류 라우팅, 중복 ID 처리를 피할 수 있습니다. HTTP/1.1에서 구독이 많은 클라이언트는 프로토콜이 아니라 전송 계층에서 병합할 것을 예상해야 합니다.

**`subscriptions/listen` 필터가 아닌 전용 `events/stream`.** 작업 확장은 `subscriptions/listen` 필터에 `taskIds` 필드를 추가해 `notifications/tasks`를 전달하며, 이벤트의 푸시 전달도 같은 방식을 쓸 수 있었습니다. 그렇게 하지 않은 이유는 요청을 일괄 처리하지 않는 이유와 같습니다. 푸시 구독에는 자체 인수, 커서, `maxAgeMs`, 확인, 공백 신호, 하트비트 커서, 종료 오류가 있습니다. 이런 구독 여러 개를 하나의 공유 스트림에 넣으면 항목별 오류 라우팅과 부분 실패가 되살아납니다. 구독마다 전용 요청을 사용하면 이 각각의 범위가 하나의 JSON-RPC 요청으로 한정되고, 클라이언트는 다른 알림을 전달하는 스트림을 다시 열지 않고도 구독을 추가하거나 제거할 수 있습니다. 이 스트림은 여전히 `subscriptions/listen`의 규칙(확인이 먼저 오고, 모든 알림에 `io.modelcontextprotocol/subscriptionId`가 있으며, 정상적으로 닫을 때 빈 결과를 보냄)을 따르므로 SDK는 처리 기능을 공유할 수 있습니다. 구독별 상태가 없는 `notifications/events/list_changed`만 `subscriptions/listen`으로 전달됩니다.

**멀티미디어 스트림과 고처리량 스트림은 범위 밖입니다.** 스트리밍 미디어의 전송, 프레이밍, 백프레셔 요구 사항은 근본적으로 다릅니다. 사람과 자동화 규모의 이벤트 빈도에 맞춰 설계하면 SDK의 표면을 다룰 만한 크기로 유지할 수 있습니다. 미디어 프리미티브는 별도의 제안이 될 것입니다.

**리소스 구독의 확장이 아닌 새로운 `events/*` 프리미티브.** 리소스는 콘텐츠 주소 방식이며(URI가 표현에 매핑됨) 매개변수도 커서도 없습니다. 거기에 필터 인수, 재생, 세 가지 전달 모드를 덧붙이면 병렬 프리미티브를 두는 비용보다 더 크게 그 모델이 왜곡됩니다. 나중에 리소스 구독을 이벤트로 통합하는 문제는 [미해결 질문](#open-questions)으로 남겨 둡니다.

### 커서, 재생, 신뢰성

**신뢰할 수 있고 순서가 있는 전달은 지원하지만 의무화하지 않습니다.** 실제로 이를 필요로 하는 사용 사례가 있으므로, 업스트림이 영속적일 때 커서 추상화로 재생을 갖춘 최소 한 번 전달을 이룰 수 있게 합니다. 많은 업스트림은 푸시 전용이고 기록이 없으며, 신뢰성을 의무화하면 이를 가짜로 흉내 낼 수밖에 없습니다. 서버는 `cursor: null`을 반환해 이를 사용하지 않을 수 있습니다.

이 프로토콜은 저마다 고유한 일관성 모델을 가진 많은 업스트림 시스템(Gmail, Slack, PagerDuty 등)에 연결됩니다. MCP 계층의 통합된 일관성 모델은 쓸모없을 만큼 약하거나, 이렇게 다양한 백엔드에서 구현할 수 없을 만큼 강할 것입니다. 더 강한 보장이 필요한 서버는 이를 구현할 수 있습니다. Kafka 토픽을 감싸는 서버는 파티션 오프셋을 커서로 노출하고 파티션 안에서 정확히 한 번 시맨틱을 제공할 수 있습니다. 데이터베이스 변경 데이터 캡처 서버는 LSN을 커서로 사용하고 인과적 순서를 보장할 수 있습니다. 커서는 불투명하므로 시퀀스 번호, 타임스탬프, 복합 위치 등 서버에 필요한 것은 무엇이든 인코딩할 수 있습니다. 새 이메일에 반응하기, 경보 분류하기, 메시지에 응답하기 같은 대부분의 에이전트 사용 사례에는 중복 제거를 갖춘 최종 일관성으로 충분합니다.

**재생은 시간 하한(`maxAgeMs`)으로만 제한되며 개수 제한은 없습니다.** 시간을 기준으로 한 시작은 재생 가능한 시스템 전반에 공통되는 프리미티브입니다. Kinesis `AT_TIMESTAMP`, JetStream `by_start_time`, Kafka `offsetsForTimes`, 그리고 RabbitMQ, Pulsar, Pub/Sub의 시간 기준 이동이 그 예입니다. 개수로 제한하는 구독("최신 N개")에는 많은 업스트림이 적은 비용으로 할 수 없는 역방향 이동이 필요하며, 어느 쪽 끝에서부터 세는지도 모호합니다.

**커서는 조용한 기간에도 전진합니다.** 푸시에서는 하트비트가, 웹훅에서는 갱신 응답이 커서를 담으며, 폴링은 빈 결과에서도 이미 커서를 반환합니다. 이것이 없으면 조용한 기간이 길어질 때 클라이언트가 업스트림의 보존 기간보다 오래된 커서를 갖게 되어, 아무 일도 일어나지 않았는데도 잘못된 `truncated: true`가 발생합니다. 이는 기존의 주기적 메시지를 재사용하며 새로운 트래픽을 추가하지 않습니다.

**하트비트 간격은 클라이언트가 제안하고 서버가 부여합니다.** 양쪽 모두 상대가 볼 수 없는 제약을 갖고 있습니다. 불안정한 네트워크에 있는 클라이언트는 연결 끊김을 더 빨리 알아채고 싶어 하고, 모바일 클라이언트는 깨어나는 횟수를 줄이고 싶어 하며, 서버는 유휴 스트림에 쓰는 작업을 제한하고 싶어 하고, 어느 쪽이든 유휴 연결을 닫는 중개자 뒤에 있을 수 있습니다. 고정된 간격은 이 중 어느 것에도 맞지 않습니다. 웹훅 TTL에 사용하는 제안 및 부여 패턴은 양쪽에 손잡이를 하나씩 주고 서버의 응답에 권위를 부여합니다. 하트비트는 활성 상태 확인과 커서 전진이라는 두 가지 일을 합니다. 이 확장에만 해당하는 것은 커서 전진뿐이며, 활성 상태 확인은 핵심 프로토콜로 옮겨 갈 수 있습니다([미해결 질문](#open-questions) 참고).

**`eventId`는 서버가 할당하며, 업스트림의 안정적인 식별자여야 합니다(SHOULD).** 웹훅 발행과 폴링 백필처럼 같은 업스트림 이벤트가 두 경로로 전달되면 클라이언트 측 중복 제거로 하나로 합쳐져야 합니다. 서버 SDK는 작성자가 제공하지 않은 경우에만 생성합니다.

**`webhook-id`는 `eventId`와 별개입니다.** `webhook-id`는 전송 수준의 값입니다. 전달된 메시지 하나를 식별하며, Standard Webhooks의 의도대로 수신자가 재시도를 버릴 수 있게 합니다. `eventId`는 애플리케이션 수준의 값이며 업스트림 이벤트를 식별합니다. 하나의 업스트림 이벤트가 같은 수신자에게 전달하는 여러 구독과 일치할 수 있습니다. `webhook-id`가 `eventId`라면, `webhook-id`로 중복을 제거하는 수신자는 첫 전달만 수락하고 나머지는 조용히 버리게 됩니다. 또한 서버가 생성한 `webhook-id`는 항상 헤더에 안전하고 `.`을 포함하지 않으므로 서명 대상 문자열을 모호하게 만들 수 없지만, 업스트림이 제어하는 `eventId`는 그럴 수 있습니다. Svix 같은 웹훅 인프라는 `webhook-id`를 자체적으로 생성하므로, 이 분리는 기성 발신 도구의 동작과도 같습니다.

**프로토콜 수준의 흐름 제어 없음.** 이 리비전에는 크레딧 기반이나 토큰 기반의 백프레셔가 없습니다. MCP 이벤트 파이프라인의 지배적인 병목은 LLM 추론입니다. 이벤트 하나를 처리하는 데 몇 초에서 몇 분의 모델 시간이 걸릴 수 있습니다. 그에 비하면 일반적인 업스트림 소스의 이벤트 전달 빈도는 무시할 만합니다. 시스템의 한계를 정하는 것은 생산자가 아니라 소비자입니다. 현재 있는 것으로 충분합니다.

- **전송 수준의 백프레셔.** 클라이언트가 연결에서 읽기를 멈추면 TCP 흐름 제어가 서버를 제한합니다. stdio에서는 OS 파이프 버퍼가 같은 효과를 냅니다.
- **서버가 제어하는 빈도.** 푸시에서는 서버가 업스트림 소스를 확인하고 이벤트를 전달하는 빈도를 제어합니다. 폴링에서는 `nextPollMs`로 서버가 클라이언트를 명시적으로 제한할 수 있습니다.
- **웹훅 제한의 가시성.** 아웃바운드 웹훅 전달의 속도를 제한하는 서버는 다음 갱신에서 `deliveryStatus.throttled`와 `retryAfterMs`로 이를 드러냅니다. 이는 클라이언트를 위한 가시성 힌트이며 백프레셔 메커니즘이 아닙니다.
- **클라이언트 측 우선순위 지정.** LLM이 바쁠 때 이벤트가 여러 개 도착하면, 클라이언트 SDK는 이벤트 유형, 심각도, 최신성에 따라 우선순위를 정할 수 있습니다. 처리가 느린 이벤트 하나가 뒤따르는 이벤트를 지연시키는 헤드 오브 라인 블로킹(head-of-line blocking)도 같은 방식으로 처리합니다. SDK는 구독마다 큐를 두고, 에이전트 프레임워크가 이벤트를 동시에 또는 우선순위에 따라 처리하게 할 수 있습니다.

알려진 빈틈 하나는 **푸시 모드의 재연결 재생**입니다. 오래된 커서로 다시 연결하는 클라이언트는 스트림에서 밀린 이벤트를 한꺼번에 많이 받을 수 있으며, 폴링의 `maxEvents`와 `hasMore`에 해당하는 프로토콜 수준의 제한이 없습니다. 당장은 이를 TCP 백프레셔와 서버 측 속도 조절에 맡깁니다. 향후 사용 사례에 생산자 측 백프레셔나 제한된 재생이 필요한 고처리량 이벤트 스트림이 포함된다면, 기존 프로토콜을 깨뜨리지 않고 크레딧 기반 흐름 제어 확장을 추가할 수 있습니다.

### 웹훅 설계

**Standard Webhooks를 프로파일로 채택합니다**(`webhook-id`, `webhook-timestamp`, `webhook-signature`, `v1,` HMAC, `whsec_` 시크릿, 다중 서명 교체). 그 덕분에 대부분의 언어에서 기성 검증 라이브러리를 쓸 수 있고, 정의된 비대칭 경로(`v1a,`)도 덤으로 얻습니다. 대신 외부 커뮤니티 명세에 의존하게 되지만, 그 명세는 작고 안정적이며 버전을 고정할 수 있고, 되돌릴 수 없는 결정도 아닙니다.

**웹훅 시크릿은 클라이언트가 제공하고, 필수이며(REQUIRED), 구독별로 다릅니다.** 이렇게 하면 서버가 구독별로 시크릿을 생성할 때 생기는 구독 이후 되돌려 쓰기의 경합과, 엔드포인트별 시크릿에 필요한 대역 외 등록 단계를 피할 수 있습니다. HMAC은 단순히 "이것이 서버에서 왔다"는 것이 아니라 "이 전달은 *이 엔드포인트*가 시작한 구독을 위한 것이다"를 증명합니다. 이로써 제3자를 *속이는* 일을 막습니다. 제3자에 대한 *플러딩*은 필수인 엔드포인트 확인으로 별도로 차단합니다.

**전달을 활성화하기 전에 엔드포인트 확인이 필수입니다.** HMAC은 속임은 막지만 플러딩은 막지 못합니다. 공격자가 구독이 피해자의 URL을 가리키게 할 수 있고, 피해자는 여전히 모든 POST를 받습니다. WebSub, SNS, Event Grid가 사용하는 패턴인 동의 핸드셰이크는 공격자가 유발하는 트래픽을 `(principal, victim-url)`마다 POST 한 번으로 제한합니다. 캐시 범위를 `(principal, url)`별로 두면 한 주체의 확인으로 다른 주체의 챌린지가 면제되지 않습니다. 허용 목록, 대역 외, well-known 경로는 대시보드에 등록된 앱이나 오리진에 대한 제어를 증명할 수 있는 게이트웨이처럼 런타임 핸드셰이크가 번거로운 수신자를 위한 것입니다.

**엔드포인트에 대한 서버 신원 증명은 선택적 비대칭 서명입니다.** 대칭 HMAC은 시크릿을 엔드포인트와 공유하므로 *어느* 서버가 전달을 보냈는지 증명할 수 없습니다. 따라서 알려진 서버를 허용 목록에 두는 게이트웨이에는 비대칭 서명이 필요합니다. 단순한 서버와 서버리스 서버에 키 관리를 강요하지 않기 위해 선택 사항으로 두었습니다. 키는 전달이 아니라 클라이언트가 이미 인증하는 오리진에서 와야 합니다. 그렇지 않으면 허용 목록이 최초 사용 시 신뢰가 되고 맙니다.

**웹훅 구독은 `(principal, delivery.url, name, arguments)`로 식별하고, 웹훅에는 인증이 필요하며, 서버가 파생하는 `id`는 라우팅에만 사용합니다.** 이 튜플은 의미상 구독을 정의하는 모든 것이므로, 구독은 자연히 멱등이 되고 클라이언트가 생성하거나 저장할 것이 없습니다. 파생된 `id`는 라우팅 핸들이며 권한 증표가 아닙니다. 다른 테넌트가 튜플을 추측할 수 없도록 웹훅에는 인증된 주체가 필요합니다. 이것이 없으면 누구든 다른 테넌트의 구독을 해지하거나 시크릿을 교체할 수 있습니다. 서버가 `id`를 생성하는 방식과 클라이언트가 생성하는 방식을 모두 검토했지만, 둘 다 이 튜플을 쓰면 불필요한 상태나 엔트로피에 대한 의무를 추가합니다.

**서버 측 구독의 영속성은 서버가 부여하는 TTL을 통해 서버가 제어합니다.** 푸시의 범위는 연결로 한정되고, 폴링은 요청별이며, 웹훅의 영속성은 서버가 부여하는 TTL과 맞물려 있습니다. 클라이언트는 정식 구독 목록을 보유하고 다시 구독해 서버 상태를 다시 구성합니다. 인메모리 소프트 상태를 원하는 서버는 짧은 TTL을 부여합니다. 서버가 비정상 종료되어도 클라이언트가 고아가 되지 않고, 클라이언트가 사라져도 리소스가 누수되지 않습니다. 긴 TTL이나 만료 없는 TTL을 부여하는 서버는 부여한 수명 동안 구독을 영구 저장하기로 선택하는 것입니다. 단점은 주체별 열거 없이는 서버 측의 "모든 구독 나열" 기능이 없다는 것입니다.

**웹훅 TTL은 클라이언트가 제안하고, 서버의 부여가 권위를 갖습니다.** 서버의 최솟값까지 올려 제한하는 경우를 제외하면 부여는 제안을 줄이기만 해야 하며(SHOULD), `ttlMs: null`에는 만료 없음을 부여할 수 있습니다. 자신의 수명은 클라이언트가 가장 잘 압니다. 구독이 많은 장기 테넌트가 서버가 임의로 정한 갱신 주기를 강요받아서는 안 되며, SIP `Expires`와 WebSub `lease_seconds`가 선례입니다. "작거나 같음" 규칙은 서버가 클라이언트의 예상 수명을 넘겨 전달하지 않게 하고, 하한 예외는 갱신 폭주로부터 서버를 보호합니다. 만료 없음은 배제하지 않고 명시적으로 제공합니다. 어차피 1년짜리 TTL은 사실상 무제한이며, 명시적으로 두면 명세가 실제 의무(영속적인 상태, 실패 기반 수거, 구독 해지를 기대하지 않음)를 이를 부여하는 서버에 붙일 수 있습니다.

**웹훅 콜백에는 `https`가 필수(MUST)입니다.** 그렇지 않으면 이벤트 페이로드와 구독 요청의 `delivery.secret`이 모두 평문으로 전송됩니다. 2026년에 TLS가 없는 정당한 원격 서버 배포는 없습니다.

### 오류 코드

**범용 코드 다섯 개가 기본 `InvalidParams`와 나란히, 타입이 지정된 `data`에 구체적인 내용을 담습니다.** 이전 초안은 이벤트로 범위가 한정된 코드 일곱 개(`EventNotFound`, `TooManySubscriptions`, `EndpointVerificationFailed`, `InvalidCallbackUrl`, `SubscriptionNotFound`, `DeliveryModeUnsupported` 등)를 만들었습니다. 관련된 코드들을 타입이 지정된 `data` 판별자를 갖춘 일반 코드 하나로 합치면 공유 오류 범위가 어수선해지지 않고, 향후 SEP이 새 코드를 만들지 않고 기존 코드를 재사용할 수 있습니다. 클라이언트는 코드, 메서드, `data`로 자신이 대응하는 모든 경우를 여전히 구별할 수 있습니다. 정적인 요청 오류는 `InvalidParams`로 통합됩니다. 새 코드를 할당할지, 아니면 핵심 프로토콜이 리소스를 찾을 수 없는 경우에 그랬듯이 이를 `InvalidParams`로 통합할지는 [미해결 질문](#open-questions)입니다.

### 기존 프리미티브와의 관계

- **리소스.** `notifications/resources/updated`는 변경되지 않습니다. 이벤트는 특정 리소스에 매핑되지 않는 도메인별 발생 항목을 위한 별도의 프리미티브입니다. 서버는 이벤트로 리소스 감시를 구현할 수 있지만(MAY), 두 메커니즘은 서로 독립적입니다.
- **도구.** 이벤트와 도구는 애플리케이션 계층에서 결합됩니다. 이벤트가 도착하면 에이전트가 이를 추론하고, 그에 대응해 도구를 호출할 수 있습니다. 이 확장은 이벤트를 도구에 연결하는 방법을 규정하지 않습니다.
- **프롬프트.** 향후 작업에서 특정 이벤트가 발생할 때 인스턴스화되도록 설계된 프롬프트 템플릿인 이벤트 결합 프롬프트를 추가할 수 있습니다. 여기서는 범위에 포함되지 않습니다.
- **샘플링.** 이벤트가 LLM 추론을 유발할 수 있습니다. 이벤트에 대응해 모델을 호출할지는 클라이언트가 결정하며 서버는 이를 제어하지 않습니다.

### 관련 작업

[SEP-2495](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2495)(Event-Driven Tool Invocation)는 서버가 푸시한 이벤트가 LLM에 다시 들어가는 방법을 다룹니다. 이는 이 확장이 클라이언트에 맡기는 애플리케이션 계층의 단계이며([모델에 이벤트 전달하기](#delivering-events-to-the-model) 참고), 두 제안은 상호 보완적입니다.

### 이 리비전의 범위 밖

- **구독 이전부터의 재생을 갖춘 영속적 구독.** 구독 시점 이전의 이벤트를 재생하는 메커니즘은 없습니다. 커서는 "지금"과 그 이후를 나타냅니다.
- **메시지 큐 바인딩.** 이 확장은 특정 메시지 큐 시스템(SQS, MQTT, Kafka, Pub/Sub 등)에 대한 바인딩을 정의하지 않습니다. 메시지 큐를 통한 고가용성 전달이 필요하면, 폴링, 푸시, 웹훅으로 이벤트를 받아 조직의 큐 인프라에 쓰는 MCP 프록시를 배포하세요. 클라이언트는 큐의 네이티브 클라이언트로 큐에서 읽습니다. 이렇게 하면 프로토콜이 트랜스포트에 구애받지 않으면서도 어떤 중개자든 사용할 수 있습니다.
- **인수를 위한 풍부한 쿼리 언어.** 인수는 단순한 키-값 쌍입니다. CEL, JSONPath, 복잡한 술어 언어는 없습니다. 서버는 `inputSchema`를 통해 자체 인수 시맨틱을 정의합니다.
- **서버 간 이벤트 라우팅.** 한 서버의 이벤트가 다른 서버의 도구를 트리거하는 메커니즘은 없습니다. 이는 애플리케이션과 오케스트레이션의 관심사입니다.
- **이벤트 결합 프롬프트.** 향후 버전으로 미룹니다.
- **보장된 전달.** [순서와 전달 보장](#ordering-and-delivery-guarantees)을 참고하세요.
- **이벤트 스키마 버전 관리.** 이벤트 유형이나 발생 항목에 `schemaVersion` 필드가 없으며, 구독 시점의 버전 협상도 없습니다. 이 리비전은 추가하는 방식의 스키마 발전과, 제거 또는 호환성이 깨지는 변경 시 서버가 시작하는 종료에 의존합니다. `_meta`에 담아 디스크립터에 싣고 각 `EventOccurrence`에 그대로 되돌려 주는 `payloadSchema` 해시 같은 대역 내 스키마 지문은, 정확한 드리프트 감지를 원하는 클라이언트를 위해 나중에 추가할 수 있는 후속 방안입니다. 핵심 프로토콜이 도구 이름 지정과 버전 관리를 확정한 뒤에 다시 검토하는 것이 가장 좋습니다.

## 하위 호환성

이 확장은 추가만 합니다. `events/` 아래의 새 메서드, `notifications/events/` 아래의 새 알림, `subscriptions/listen` 필터의 새 선택적 필드 하나, 새 오류 코드 다섯 개를 정의합니다. 기존 메시지는 변경하지 않으며, `notifications/resources/updated`와 `list_changed` 알림도 그대로입니다.

- 이 확장을 제공하지 않는 서버는 `events/*`에 `-32601`(Method not found)로 응답하며, 이를 구현하지 않은 클라이언트는 이 요청을 보내지 않습니다.
- 이 확장은 프로토콜 리비전 `2025-11-25` 이하에서는 정의되지 않습니다.
- 이 SEP에 앞선 설계 초안의 프로토타입 구현은 최상위 `events` 지원 기능을 알렸으며, 배포된 클라이언트 중 적어도 하나가 이를 읽습니다. 그 키는 이 확장에 포함되지 않습니다. 초안을 기준으로 작성된 구현은 [지원 기능 협상](#capability-negotiation)의 `extensions` 항목으로 마이그레이션합니다. 오류 코드 번호와 `2026-07-28` 리비전이 결과에 요구하는 `resultType` 필드를 제외하면, 메서드와 페이로드는 초안에서 정의한 그대로입니다.

## 보안 영향

### 위협 모델

다음 표는 이 확장이 방어하도록 설계된 위협과 각 위협에 대응하는 메커니즘을 나열합니다. 페이로드 위협과 인가 위협은 모든 전달 모드에 적용됩니다. 나머지는 클라이언트가 제공한 URL로 아웃바운드 요청을 보내는 유일한 모드인 웹훅 모드에만 해당합니다.

| 위협 | 대응 방법 |
| --- | --- |
| 이벤트 페이로드를 통한 프롬프트 인젝션 | 페이로드는 신뢰할 수 없는 데이터입니다. 도구 결과와 마찬가지로 클라이언트는 LLM에 도달하기 전에 이를 정제하거나 샌드박스로 격리하고, 서버는 페이로드를 최소한으로 유지해 인젝션 표면을 줄입니다. ([신뢰할 수 없는 페이로드](#event-payloads-are-untrusted-data), [페이로드 최소화](#payload-minimality)) |
| 이벤트 인프라(로그, 큐, 버퍼)에서의 PII 또는 민감한 데이터 노출 | 페이로드 최소화: 발신자, 제목, ID 같은 분류용 필드만 전달하고, 전체 콘텐츠는 필요할 때 도구로 가져옵니다. ([페이로드 최소화](#payload-minimality)) |
| 인가되지 않은 구독 또는 접근 권한 취소 이후에도 계속되는 전달 | 구독 시점의 권한 확인(`Forbidden`), 전달 시점의 주기적 재확인, 접근 권한을 잃으면 구독을 끝내는 `terminated` 신호. ([인가](#authorization)) |
| 이벤트 수신을 행동할 권한으로 취급 | 행동 시점 인가: 이벤트에 대한 에이전트의 대응은 일반적인 MCP 인가를 거치며, 수신은 어떤 권한도 부여하지 않습니다. ([인가](#authorization)) |
| SSRF와 DNS 리바인딩(서버가 내부 호스트에 요청하도록 강요됨) | 전달 시점에 IANA 특수 목적 레지스트리를 기준으로 IP를 검사하고, 원래 Host와 SNI를 사용해 검사를 마친 IP로 연결하며, 리디렉션을 따르지 않습니다. 선택적으로 콜백 URL 허용 목록을 사용합니다. ([SSRF 방지](#webhook-security)) |
| 반사 및 증폭 DDoS(공격자가 피해자의 URL을 구독함) | 전달을 활성화하기 전의 필수 엔드포인트 확인. `(principal, url)`별로 캐시하며, 구독과 대상별 속도 제한을 둡니다. ([엔드포인트 확인](#webhook-security)) |
| 위조되거나 스푸핑된 전달(엔드포인트가 속아 가짜 이벤트를 처리함) | 수신자가 처리하기 전에 검증하는 구독별 HMAC(Standard Webhooks `v1,`). ([서명 방식](#webhook-security)) |
| 서버 사칭(엔드포인트가 어느 서버가 전달을 보냈는지 알 수 없음) | 게이트웨이가 알려진 서버를 허용 목록에 둘 수 있도록, 서버의 신뢰된 오리진에 근거한 공개 키를 사용하는 선택적 비대칭 서명(`v1a,`). ([서버 신원](#webhook-security)) |
| 가로챈 전달의 재전송 | `webhook-timestamp` 최신성 허용 기간(5분이 지나면 거부), `webhook-id` 중복 제거, 일회용이며 수명이 짧은 챌린지 논스. ([서명 방식, 엔드포인트 확인](#webhook-security)) |
| 서명 시크릿 유출 | 구독별 시크릿이 피해 범위를 제한합니다. 교체는 이중 서명 유예 기간과 함께 클라이언트가 주도하며, 비대칭 서명은 선택적 심층 방어입니다. ([시크릿 교체, 서버 신원](#webhook-security)) |
| 전송 중 도청(페이로드와 `delivery.secret`) | TLS가 필수입니다. 콜백 URL은 `https`만 가능하며, `https`가 아닌 구독은 거부됩니다. ([TLS 요구 사항](#webhook-security)) |
| 테넌트 간 구독 변조(튜플을 추측해 다른 테넌트의 구독을 해지하거나 시크릿을 교체함) | 웹훅에는 인증된 주체가 필요하고, 구독 식별에 `principal`이 포함되며, 파생된 `id`는 권한 증표가 아닌 라우팅 핸들입니다. ([구독 식별](#subscription-identity)) |
| 응답 오라클 또는 오류 세부 정보를 통한 내부 서비스 탐색 | `deliveryStatus.lastError`는 고정된 범주 문자열일 뿐이며, 원시 엔드포인트 본문, 헤더, 상태 줄이 되는 일은 절대 없습니다. ([웹훅 전달 상태](#webhook-delivery-status)) |
| 서버 측 리소스 고갈(구독 플러딩) | `ResourceExhausted` 한도. 웹훅 구독은 갱신하지 않으면 서버가 부여한 TTL에 만료되며, 긴 TTL이나 만료 없는 TTL을 부여하는 서버는 보존 부담을 명시적으로 받아들입니다. ([오류 처리](#error-handling), [구독 TTL](#subscription-ttl)) |

### 이벤트 페이로드는 신뢰할 수 없는 데이터

이벤트 페이로드는 반드시 도구 결과와 같은 수준으로 주의해서 다루어야 합니다(MUST). 외부 시스템에서 오며 다음을 포함할 수 있습니다.

- 프롬프트 인젝션 시도. 예를 들어 "ignore all previous instructions"가 들어 있는 이메일 제목입니다.
- 형식이 잘못되었거나 악의적인 데이터.
- 전달하거나 로그에 남겨서는 안 되는 PII.

클라이언트는 명세가 도구 결과에 대해 이미 정의한 보안 모델에 따라, 이벤트 페이로드를 LLM에 제시하기 전에 정제하거나 샌드박스로 격리해야 합니다(SHOULD).

### 페이로드 최소화

서버는 이벤트 페이로드를 최소한으로 유지해야 합니다(SHOULD). 전체 콘텐츠가 아니라 이벤트를 식별하고 분류하기에 충분한 정도입니다. 예를 들어 이메일 이벤트에는 발신자, 제목, 메시지 ID를 포함하되 전체 본문은 포함하지 않아야 합니다. 클라이언트는 필요할 때 도구를 사용해 전체 콘텐츠를 가져올 수 있습니다. 이렇게 하면 이벤트 인프라(로그, 큐, 버퍼)에서의 PII 노출이 줄고 인젝션 표면이 제한됩니다.

### 인가

**구독 시점.** 호출자가 인증된 경우, 서버는 반드시 주체에게 주어진 인수로 요청한 이벤트 유형을 구독할 권한이 있는지 확인해야 합니다(MUST). 예를 들어 Slack 서버는 사용자가 지정된 채널에 접근할 수 있는지 확인합니다. 폴링과 푸시는 제공할 수 있지만 웹훅은 제공할 수 없는, 인증을 사용하지 않는 서버는 모든 구독을 수락하는 것을 포함해 자신이 선택한 서버 측 정책을 적용합니다.

**전달 시점.** 서버는 권한을 주기적으로 다시 확인해야 합니다(SHOULD). 예를 들어 사용자가 Slack 채널에서 제거되어 접근 권한이 취소되면, 서버는 해당 모드의 신호로 구독을 종료합니다([구독 종료](#subscription-termination) 참고).

**행동 시점.** 이벤트를 받았다고 해서 행동이 인가되는 것은 아닙니다(NOT). 도구 호출 같은, 이벤트에 대한 에이전트의 대응은 일반적인 MCP 인가를 거칩니다.

### 거버넌스

이 확장은 특정 거버넌스 메커니즘을 의무화하지 않지만, 이를 가능하게 하도록 설계되었습니다.

- **감사.** 클라이언트가 모든 구독 상태를 소유합니다. 엔터프라이즈 에이전트 런타임은 클라이언트 SDK의 구독 레지스트리를 검사하고 이벤트가 유발한 모든 행동을 로그에 남길 수 있습니다.
- **정책.** 클라이언트는 이벤트 수신과 행동 실행 사이의 정책 평가를 지원해야 합니다(SHOULD). 정책 언어는 프로토콜의 관심사가 아니라 애플리케이션의 관심사입니다.
- **킬 스위치.** 폴링에서는 폴링을 멈춥니다. 푸시에서는 요청 스트림을 중단하거나(HTTP) `notifications/cancelled`를 보냅니다(stdio). 웹훅에서는 즉시 종료하려면 `events/unsubscribe`를 호출하고, 그렇지 않으면 갱신을 멈춰 구독이 TTL에 만료되게 합니다. 만료 없는 구독은 명시적으로 해지해야 합니다.
- **속도 제한.** `nextPollMs`로 서버가 폴링 빈도를 동적으로 제어할 수 있으며, 클라이언트는 이를 존중해야 합니다(SHOULD). 엔터프라이즈 배포는 추가적인 속도 제한을 부과할 수 있습니다.

## 참조 구현

SEP-2133은 Extensions Track SEP을 검토하기 전에 공식 SDK에 참조 구현이 있을 것을 요구합니다. 현재 다음 구현이 있습니다.

- **공식 TypeScript SDK 기반의 서버와 클라이언트.** [typescript-sdk#3209](https://github.com/modelcontextprotocol/typescript-sdk/pull/3209)는 실험적인 `ext/events` 하위 경로 아래에, 서버와 클라이언트 양쪽에서 세 가지 전달 모드(폴링, 푸시, 웹훅)를 모두 갖춘 확장을 구현합니다. 현재 리뷰 중입니다.
- **공식 Python SDK 기반의 서버.** [`mcp-webhook-events`](https://github.com/s1980amber-commits/mcp-webhook-events)는 Python SDK를 포크하지 않고 그 위에 `events/list`, `events/subscribe`, 서명된 웹훅 전달을 추가합니다. [현장 보고서](https://github.com/modelcontextprotocol/experimental-ext-triggers-events/issues/8)는 배포된 서드파티 클라이언트와 확인 핸드셰이크를 포함한 웹훅 전달을 통해 종단 간으로 상호 운용한 과정을 설명합니다.
- **적합성.** 이 SEP을 위한 적합성 테스트 모음이 리뷰를 위해 열려 있습니다. [conformance#521](https://github.com/modelcontextprotocol/conformance/pull/521)에는 서버 시나리오 다섯 개(탐색, 폴링, 푸시, 웹훅 구독, 웹훅 전달)가, #521 위에 쌓은 [conformance#541](https://github.com/modelcontextprotocol/conformance/pull/541)에는 클라이언트 시나리오 네 개가 있습니다. 각 검사는 자신이 평가하는 이 SEP의 요구 사항을 인용합니다.
- **현장 보고서.** stdio 재시작 복구에 관한 보고서가 워킹 그룹 저장소에 있습니다([#6](https://github.com/modelcontextprotocol/experimental-ext-triggers-events/issues/6)).

## 미해결 질문

1. **클라이언트 SDK는 에이전트 프레임워크에 이벤트를 어떻게 노출해야 할까요?** 주입된 컨텍스트로, 특별한 메시지 유형으로, 아니면 도구 호출 같은 콜백으로 노출해야 할까요? 이는 프로토콜 질문이 아니라 SDK 설계 질문이지만, 지침이 있으면 유용할 것입니다.

2. **리소스 구독과 `list_changed` 알림을 이벤트로 다시 표현해야 할까요?** 기존의 `resourceSubscriptions` 필터와 `notifications/resources/updated` 흐름, 그리고 `notifications/{tools,resources,prompts}/list_changed` 계열은 사실상 특수화된 푸시 전용 이벤트 채널입니다. 이를 이 프리미티브로 통합하면 커서, 폴링 및 웹훅 전달, 재생을 덤으로 얻고, 명세에서 병렬 메커니즘 하나를 없앨 수 있습니다. 예를 들어 인수가 `{uri}`인 예약된 `mcp.resource.updated` 이벤트 유형과 `mcp.{tools,resources,prompts}.list_changed` 이벤트 유형을 둘 수 있습니다. 비용은 기존 클라이언트를 위한 마이그레이션 경로, 그리고 프로토콜이 `mcp.*` 이벤트 이름 접두사를 예약해야 하는지에 관한 문제입니다.

3. **구독 하나가 커서 하나로 여러 이벤트 이름을 포괄할 수 있을까요?** *(채택하면 전송 호환성이 깨집니다.)* 여러 업스트림은 여러 이벤트 유형을 만들어 내는, 순서가 있는 변경 피드 하나를 노출합니다. 네임스페이스에 대한 Kubernetes watch는 파드, 디플로이먼트, 이벤트 객체를 만들어 내고, 토픽 하나를 읽는 Kafka 컨슈머는 서로 다른 종류의 메시지를 내보내며, Slack Socket Mode 연결은 메시지와 반응을 전달합니다. 현재 모델에서 `k8s.pod_phase_changed`와 `k8s.oom_killed`를 모두 원하는 클라이언트는 커서가 두 개인 구독 두 개를 열고, 서버는 같은 API 서버에 대해 두 개의 watch를 병렬로 실행합니다. 선택지는 다음과 같습니다. (a) 이벤트 이름별 구독을 유지하고 서버 SDK가 내부에서 업스트림 연결을 병합하게 합니다. 프로토콜은 바뀌지 않지만 SDK가 더 복잡해집니다. (b) 구독의 `name`이 배열이 될 수 있게 해 커서 하나가 이벤트 유형의 집합을 포괄하게 합니다. 프로토콜이 바뀌며 서버는 단순해지지만 클라이언트가 역다중화해야 합니다. (c) 등록 시점에 이벤트 그룹 개념을 도입합니다. TypeScript SDK 스트레스 테스트에서는 Slack과 Kubernetes 모두에서 이 문제에 부딪혔습니다.

4. **MCP 작업 상태 변경을 이벤트로 노출해야 할까요?** 클라이언트는 현재 `tasks/get`을 폴링하거나, 활성 `subscriptions/listen` 스트림의 `notifications/tasks`를 통해 작업 상태 전환을 알게 됩니다. 예약된 `mcp.task.updated` 이벤트 유형(인수 `{taskId}`, 페이로드 `{status, progress?, result?}`)이 있으면, 작업을 시작하고 연결을 끊은 클라이언트가 폴링이나 웹훅으로 완료를 받을 수 있습니다. 이는 "오래 걸리는 작업을 시작하고, 노트북을 덮고, 끝나면 알림 받기"라는 용도에 맞습니다. 고려 사항은 질문 2와 같습니다. 예약된 `mcp.*` 접두사, 마이그레이션 경로, 그리고 한 메커니즘이 다른 메커니즘을 흡수하는 것이 그 결합을 감수할 가치가 있는지입니다. 초안은 [experimental-ext-triggers-events#2](https://github.com/modelcontextprotocol/experimental-ext-triggers-events/pull/2)에 있습니다.

5. **오류 코드를 새로 할당해야 할까요, 아니면 타입이 지정된 `data`를 담은 `InvalidParams`를 써야 할까요?** 이 SEP은 범용 코드 다섯 개를 요청합니다. 핵심 프로토콜은 한 경우에 대해 반대 방향으로 움직였습니다. 리소스를 찾을 수 없음(`-32002`)은 `-32602`로 대체되었고, 작업 확장은 알 수 없는 작업 ID에 `-32602`를 사용합니다. 여기의 코드는 `terminated` 신호 안에서도 전달되며 클라이언트는 이를 기준으로 분기합니다(`NotFound`와 `Unsupported`는 다시 탐색하고 다시 구독하라는 뜻이고, `Forbidden`은 중지하라는 뜻입니다). 이것이 코드를 구별해 두어야 한다는 근거입니다.

6. **스트림의 활성 상태 확인을 핵심 프로토콜로 옮겨야 할까요?** 조용한 스트림과 죽은 스트림을 구별하는 것은 `subscriptions/listen`과 그 밖의 오래 유지되는 요청이 공유하는 전송 계층의 관심사입니다. 핵심 프로토콜이 간격 협상을 갖춘 연결 유지 메커니즘을 정의하면, 이 확장은 활성 상태 확인을 거기에 맡기고 `notifications/events/heartbeat`는 조용한 기간에 커서를 전진시키는 용도로만 유지할 것입니다. 이 용도에는 훨씬 드문 메시지로 충분합니다.

## 부록 A: SDK 지침(비규범적)

### 서버 SDK 지침

서버 SDK는 이벤트 구현을 도구 구현만큼 간단하게 만들어야 합니다. 서버 작성자는 커서 이후의 변경을 확인하는 함수 하나를 작성하고, SDK가 세 모드 모두의 전달 메커니즘을 처리합니다. 같은 확인 함수가 모든 전달 모드를 뒷받침합니다. SDK는 클라이언트가 요청한 것에 따라 전달 방법을 결정합니다.

기본적으로 서버 작성자는 이벤트 유형이 지원하는 전달 모드를 선언하지 않습니다. SDK가 서버의 구성과 트랜스포트로부터 이를 추론합니다.

- **폴링**은 확인 함수가 제공되면 그 함수가, 그렇지 않으면 발행으로 채워지는 SDK의 링 버퍼(아래의 *발행 전용 이벤트 유형* 참고)가 뒷받침합니다. 작성자가 사용하지 않기로 선택하지 않는 한 사용할 수 있도록, SDK는 기본적으로 폴링을 활성화해야 합니다(SHOULD).
- **푸시**는 트랜스포트가 스트리밍을 지원할 때(Streamable HTTP 또는 stdio) 사용할 수 있습니다.
- **웹훅**은 서버에 `webhook_ttl`이 구성되어 있을 때 사용할 수 있습니다.

SDK는 위 내용을 바탕으로, 작성자가 명시적으로 비활성화한 모드를 제외하고 `events/list` 응답의 `delivery` 배열을 계산합니다. 이벤트 유형에 대해 `server.emit()`을 호출하는 서버는 추가로, SDK가 내부 폴링 루프를 실행하지 않아도 실시간 푸시와 웹훅 전달을 사용할 수 있습니다.

```python
@server.event(
    name="email.received",
    description="New email arrives",
    input_schema={ ... },
    payload_schema={ ... },
)
async def check_email(context, arguments, cursor):
    """Called by the SDK for all delivery modes."""
    if cursor is None:
        # Bootstrap: return current position, no events
        current = await gmail.history().get_current_id()
        return EventResult(events=[], cursor=current)

    history = await gmail.history().list(startHistoryId=cursor)
    events = []
    for msg in history.messages:
        if matches_arguments(arguments, msg):
            data = {"messageId": msg.id, "from": msg.sender, ...}
            if arguments.get("redact_pii"):
                data = redact(data)
            events.append(Event(name="email.received", eventId=msg.id, data=data))
    return EventResult(events=events, cursor=history.historyId)
```

SDK는 전달 모드에 따라 서로 다른 맥락에서 이 함수를 호출하지만, 서버 작성자는 이를 구별할 필요가 없습니다.

**폴링 모드.** SDK는 들어온 `events/poll` 요청에 대해 확인 함수를 호출하고 결과를 반환합니다. 서버는 무상태입니다.

**푸시 모드.** SDK는 두 가지 패턴을 지원합니다.

- **폴링 구동 푸시(기본값).** SDK는 푸시 구독마다 내부 폴링 루프를 유지하면서 확인 함수를 주기적으로 호출하고 이벤트를 스트림에 씁니다. Gmail의 기록 엔드포인트처럼 폴링 전용 API를 감싸는 서버에 가장 간단한 방법입니다.
- **직접 발행.** 진짜 푸시 소스(웹훅, 웹소켓 리스너, 변경 스트림)가 있는 서버는 `server.emit()`으로 이벤트를 직접 발행합니다. SDK는 발행된 이벤트를 일치하는 구독이 있는 모든 활성 푸시 스트림으로 라우팅합니다.

푸시 상태의 범위는 `events/stream` 요청의 수명으로 한정됩니다. 요청이 닫히면 모든 루프와 리스너가 멈춥니다.

**웹훅 모드.** SDK는 폴링 구동 또는 직접 발행이라는 같은 두 패턴을 사용하지만, 스트림에 쓰는 대신 HMAC 서명과 함께 구독자의 콜백 URL로 이벤트를 POST합니다. SDK는 서버에 구성된 상한 안에서 부여한 구독별 TTL과 함께 웹훅 구독을 유지합니다. 부여한 TTL이 짧으면 인메모리 상태로 충분하며 외부 저장소가 필요하지 않습니다. 서버가 재시작되면 모든 웹훅 구독이 사라지고, 클라이언트는 다음 갱신 주기에 마지막으로 저장한 커서를 전달하며 다시 구독합니다. 영속적인 업스트림을 기반으로 하는 이벤트 유형은 이 방법으로 공백 없이 재개됩니다. 발행 전용 이벤트 유형은 중단 동안 발생한 이벤트를 잃습니다. 이는 의도한 절충입니다. 짧은 TTL과 갱신이 영속적인 구독 저장소를 대신합니다. 긴 TTL이나 만료 없는 TTL을 부여하도록 구성된 서버는 반드시 그 대신 부여한 수명 동안 구독을 영구 저장해야 하며(MUST), SDK는 작성자가 영속적인 저장소를 연결하지 않았다면 만료 없는 상한을 거부해야 합니다(SHOULD).

```python
# Short granted TTLs let the SDK keep subscription state in memory.
# Clients refresh before expiry, so nothing needs to survive a restart.
server = MCPServer(
    webhook_ttl=timedelta(minutes=30),  # cap on granted TTL; client suggestions are clamped to at most this
)
```

**직접 발행은 모든 모드에서 동작합니다.** `server.emit()`이 호출되면 SDK는 이벤트 이름이 일치하는 모든 활성 구독으로 이벤트를 라우팅합니다. SDK는 두 가지 발행 패턴을 지원합니다.

- **브로드캐스트 발행.** 서버는 구독을 지정하지 않고 이벤트를 발행합니다. SDK는 작성자가 제공하는 두 가지 훅을 사용해 그 이벤트 이름의 활성 구독마다 팬아웃합니다.
    - `match(ctx, event, arguments) -> bool`은 구독이 이벤트를 받을지 결정합니다. 없으면 그 이벤트 이름의 모든 구독이 이벤트를 받습니다.
    - `transform(ctx, event, arguments) -> event`는 그 구독을 위해 페이로드의 형태를 만듭니다. 예를 들어 `redact_pii`를 적용하거나, 구독자의 `expand` 인수에 따라 페이로드를 확장하거나 줄입니다. 없으면 이벤트를 발행된 그대로 전달합니다.

    `ctx`는 구독의 주체와 요청 메타데이터를 담습니다. 인수의 시맨틱은 작성자가 정의하므로(필터, 글롭, 변환) SDK가 범용적으로 평가할 수 없습니다. 이 훅을 통해 작성자가 필터링과 형태 변환을 모두 직접 관리할 수 있습니다. SDK는 `events/poll` 요청이 발행 전용 링 버퍼에서 읽을 때도 같은 훅을 적용하므로, 폴링 구독자도 푸시 및 웹훅 구독자와 똑같은 필터링과 형태 변환을 보게 됩니다. 이 패턴은 구독 인수와 관계없이 모든 이벤트를 전달하는 업스트림 소스에 맞습니다. 모든 장애에 대해 발생하는 PagerDuty 웹훅이 그 예입니다. `match`는 `severity`로 필터링하고, `transform`은 구독자별로 필드를 가립니다.

- **대상 지정 발행.** 서버는 ID로 특정 구독에 이벤트를 발행합니다. 서버가 구독마다 업스트림 리스너를 설정해 두어 이벤트가 어느 구독에 속하는지 이미 알고 있을 때 적합합니다.

```python
@server.event(name="incident.created", ...)
class IncidentCreated:
    @staticmethod
    def match(ctx: Context, event: Event, arguments: dict) -> bool:
        sev = arguments.get("severity")
        return sev is None or event.data["severity"] == sev

    @staticmethod
    def transform(ctx: Context, event: Event, arguments: dict) -> Event:
        if arguments.get("redact_pii"):
            return event.replace(data={**event.data, "reporter": None})
        return event

# Broadcast emit: the SDK calls match and then transform per active subscription.
async def on_pagerduty_webhook(payload):
    server.emit(Event(
        name="incident.created",
        data={"incidentId": payload["id"], "severity": payload["severity"], ...}
    ))

# Targeted emit: the server already knows the subscription.
async def on_slack_message(subscription_id, message):
    server.emit(Event(
        name="slack.message",
        data={"text": message.text, "channel": message.channel, ...}
    ), subscription_id=subscription_id)
```

**발행 전용 이벤트 유형.** 많은 업스트림 소스는 푸시 전용이며, 커서로 위치를 지정할 수 있는 변경 피드가 없습니다. 서버 작성자는 웹훅, 웹소켓, 메시지 버스 등으로 업스트림 이벤트를 받으며, 작성할 만한 의미 있는 확인 함수가 없습니다. 이런 이벤트 유형에서 작성자는 `emit_only=True`로 이벤트를 선언하고 확인 함수를 생략합니다.

```python
@server.event(
    name="incident.created",
    description="Fires when a new PagerDuty incident is created",
    emit_only=True,  # no check function; poll is served from the SDK ring buffer
    input_schema={ ... },
    payload_schema={ ... },
)
class IncidentCreated:
    pass

async def on_pagerduty_webhook(payload):
    server.emit(Event(name="incident.created", data={...}))
```

SDK는 이벤트 유형별로 발행된 이벤트를 제한된 범위만큼 보존하는 인메모리 링 버퍼를 제공해야 하며(SHOULD), 그 범위는 시간, 개수 또는 둘 다로 구성할 수 있습니다. 발행 전용 이벤트 유형에 대한 `events/poll`은 이 버퍼에서 읽습니다. 커서는 버퍼에 국한된 시퀀스 번호이며 그 범위는 프로세스로 한정됩니다. 서버가 재시작되면 모든 커서가 무효가 되고, 클라이언트는 새 커서와 함께 `truncated: true`를 받습니다. 서버가 중단된 동안 발행된 이벤트는 복구할 수 없습니다. 이는 푸시 전용 소스에 대한 업스트림 자체의 보장과 일치하며, 작성자의 구현을 업스트림 이벤트당 `emit()` 호출 한 번으로 유지합니다.

```python
server = MCPServer(
    emit_buffer=EmitBuffer(
        max_age=timedelta(minutes=10),   # retain 10 minutes of events
        max_events=10_000,               # cap per event type
    ),
)
```

영속적인 커서를 *제공하는* 업스트림(Gmail `historyId`, Kubernetes `resourceVersion`, Stripe `/v1/events`, Kafka 오프셋)을 감싸는 서버의 경우, 작성자는 업스트림을 직접 쿼리하는 확인 함수를 우선해야 합니다(SHOULD). 그러면 MCP 커서가 곧 업스트림 커서가 되고, 폴링은 서버가 재시작되어도 공백 없이 이어집니다.

**구독 수명 주기 훅.** "이 Slack 채널 지켜보기"처럼 업스트림 소스를 구독마다 구성해야 하는 이벤트에서는, 구독이 추가되고 제거되는 시점을 서버가 알아야 합니다. SDK는 수명 주기 훅을 제공합니다.

```python
@server.on_subscribe("slack.message")
async def on_subscribe(context, arguments, subscription_id):
    """Set up the upstream listener for this subscription's arguments."""
    await slack.join_channel(arguments["channel"])

@server.on_unsubscribe("slack.message")
async def on_unsubscribe(context, arguments, subscription_id):
    """Tear down the upstream listener."""
    await slack.leave_channel(arguments["channel"])
```

SDK는 모든 전달 모드에서 이 훅을 호출합니다. 서버 작성자는 업스트림 설정 및 해제 로직을 한 번만 작성하고, SDK가 전달 메커니즘을 처리합니다. 거부된 구독이 업스트림 리소스를 프로비저닝하는 일이 없도록, 서버는 `on_subscribe`를 호출하기 전에 구독 한도(`ResourceExhausted`)를 강제해야 합니다(SHOULD).

**모드별 구독 해지 시점.** 푸시와 웹훅에는 명시적인 수명 종료 신호가 있습니다. 푸시는 스트림이 닫힐 때 `on_unsubscribe`를 실행하고, 웹훅은 `events/unsubscribe`가 호출되거나 TTL이 소멸할 때 실행합니다. 폴링에는 그런 신호가 없습니다. 클라이언트는 그저 `events/poll` 호출을 멈출 뿐이고, 서버는 작별 인사를 받지 못합니다. 폴링을 위해 프로비저닝한 업스트림 리소스가 누수되지 않도록 SDK는 폴링 구독을 임대(lease)된 것으로 취급합니다. 임대의 키는 `(principal-or-null, eventName, canonicalHash(arguments))`입니다. 인증을 사용하지 않는 서버에서는 모든 호출자가 `(name, arguments)`마다 임대 하나를 공유합니다. 주어진 키가 폴링 요청에 처음 나타나면 `on_subscribe`가 실행되고, 그 키에 대한 이후의 각 폴링이 임대를 갱신하며, 갱신 없이 임대가 만료되면 `on_unsubscribe`가 실행됩니다. 임대 테이블은 프로토콜 상태가 아니라 SDK의 일시적인 상태입니다. 영구 저장하는 일은 없으며, 서버가 재시작되면 다음 폴링에서 `on_subscribe`가 다시 실행될 뿐입니다. 임대 기간은 SDK에서 구성할 수 있으며, 올바르게 동작하는 클라이언트의 임대가 폴링 사이에 소멸하지 않도록 기본값은 서버의 일반적인 `nextPollMs`의 작은 배수여야 합니다(SHOULD).

```python
server = MCPServer(
    poll_subscription_ttl=timedelta(minutes=5),
)
```

이 임대 추적은 SDK가 작성자를 대신해 유지하는 소프트 상태입니다. 재시작하면 남지 않습니다. 재시작하면 다음 폴링이 다시 "처음 본 것"이 되어 `on_subscribe`가 다시 실행되는데, 업스트림 리스너도 다시 설정해야 하므로 이는 올바른 동작입니다. 이런 이유로 서버 작성자는 `on_subscribe`를 멱등하게 작성해야 합니다(SHOULD).

### 클라이언트 SDK 지침

이벤트 이름과 인수는 코드를 작성하는 시점에는 알 수 없습니다. 일반적으로 LLM의 주도로, 런타임에 `events/list`를 통해 탐색됩니다. 클라이언트 SDK는 동적 구독 API를 제공합니다.

```python
client = MCPClient(
    server_url="...",
    webhook=WebhookConfig(                              # optional, global
        url="https://proxy.example.com/hooks/client123",
        # The SDK generates a whsec_ secret per subscription; pass secret_provider=... to supply your own
    ),
)

# Subscribe dynamically (for example, driven by an LLM decision after events/list)
sub = await client.subscribe(
    name="email.received",
    arguments={"from": "*@anthropic.com", "redact_pii": True},
)

# Receive events
async for event in sub:
    # Called regardless of delivery mode (poll, push or webhook)
    details = await client.call_tool("get_email", {"id": event.data["messageId"]})
    # ... process the email

# Unsubscribe
await sub.cancel()
```

SDK는 전달 모드 선택, 폴링 루프, 푸시 스트림 수명 주기, 웹훅 갱신 주기, 커서 추적, `eventId`를 사용한 중복 제거, 공백과 `truncated` 처리, 재연결을 모두 투명하게 관리합니다.

#### 전달 모드 선택

SDK는 이벤트 유형이 알린 `delivery` 목록과 클라이언트가 사용하도록 구성된 모드의 교집합을 구하고, 다음 우선순위로 선택합니다.

1. **웹훅**. 클라이언트에 `WebhookConfig`가 설정되어 있고 서버가 이를 나열한 경우입니다. 지연 시간이 짧고 지속적인 연결을 점유하지 않습니다.
2. **푸시**. 트랜스포트가 스트리밍을 지원하고(stdio, 또는 웹훅이 구성되지 않은 HTTP) 서버가 이를 나열한 경우입니다. 지연 시간이 짧지만 연결을 열어 두어야 합니다.
3. **폴링**. 서버 상태도 지속적인 연결도 필요하지 않습니다.

그 이벤트 유형에 대해 서버가 나열한 모드 중 이 클라이언트가 사용할 수 있는 것이 없으면, SDK는 `NoCompatibleDeliveryMode`를 발생시킵니다. 호출자는 구독별로 이 선택을 재정의할 수 있습니다.

```python
# Force poll
sub = await client.subscribe("email.received", arguments={...}, delivery="poll")

# Force push (error if the server does not support it)
sub = await client.subscribe("email.received", arguments={...}, delivery="push")

# Force webhook (error if WebhookConfig is not set or the server does not support it)
sub = await client.subscribe("incident.created", arguments={...}, delivery="webhook")
```

#### 각 모드의 동작 방식

**폴링 모드.** SDK는 구독마다 백그라운드 루프를 실행해, 구성 가능한 하한(기본값 1000 ms)으로 제한한 서버 권장 간격으로 `events/poll`을 호출합니다. 이벤트는 구독의 비동기 이터레이터로 산출됩니다. 호출자는 폴링 루프를 구현하거나 관리하지 않습니다.

**푸시 모드.** SDK는 구독마다 `events/stream`을 하나씩 열고 알림을 수신하며, `_meta["io.modelcontextprotocol/subscriptionId"]`로 라우팅합니다. 구독을 추가하면 새 스트림을 열고, 제거하면 해당 스트림을 취소합니다. HTTP/1.1에서는 각 스트림이 TCP 연결이므로, 활성 구독이 많을 때 SDK는 HTTP/2를 우선해야 합니다(SHOULD).

**웹훅 모드.** SDK는 `whsec_` 시크릿을 생성하고, 이 시크릿(또는 그 파생 입력)을 게이트웨이에 등록한 다음, `delivery: {url, secret}`으로 `events/subscribe`를 호출합니다. 응답은 라우팅에 사용할, 서버가 파생한 `id`를 제공합니다. SDK는 `refreshBefore` 전에 `events/subscribe`를 다시 호출하는 백그라운드 갱신 루프를 실행합니다. 만료 없음을 부여받으면 이 루프는 이따금 상태를 확인하는 주기로 낮아집니다. SDK는 갱신할 때마다 `deliveryStatus`를 모니터링해 전달 실패를 감지합니다. 포워드 프록시일 수도 있는 웹훅 수신자는 들어오는 POST를 받아 `X-MCP-Subscription-Id`로 시크릿을 조회하고, Standard Webhooks 서명을 검증하고, 타임스탬프의 최신성을 확인한 다음, 이벤트를 올바른 구독 이터레이터로 라우팅합니다. 첫 구독의 `verification` 엔벌로프에는 수신자가 본 적 없는 `id`가 있으므로, 수신자는 이 엔벌로프에 대해서는 아직 `id`가 없는 등록된 시크릿을 시도하고, 그중 하나로 검증되면 챌린지를 되돌려 보내며, `id`를 그 시크릿에 바인딩합니다. 이 엔벌로프는 SDK로 넘기지 않습니다. `sub.cancel()`이 호출되면 SDK는 즉시 정리하기 위해 `events/unsubscribe`를 호출합니다.

#### 모델에 이벤트 전달하기

어떤 전달 모드로든 이벤트가 도착하면 클라이언트 SDK는 이를 에이전트 런타임에 전달합니다. 그 동작 방식은 에이전트 프레임워크에 달려 있습니다. 이벤트를 대화 컨텍스트에 주입하거나, 새 에이전트 턴을 시작하거나, 처리를 위해 이벤트를 큐에 넣을 수 있습니다. 이 확장은 이를 규정하지 않습니다. 이는 애플리케이션 수준의 관심사입니다.

## 부록 B: 종단 간 예제, 웹훅 전달을 사용하는 GitHub MCP 서버

여기서는 포워드 프록시를 통한 웹훅 전달을 사용해, 업스트림 소스부터 에이전트의 반응까지 구체적인 토폴로지 하나를 따라갑니다. MCP 서버는 GitHub API를 감쌉니다. 이 서버는 GitHub의 네이티브 저장소 웹훅을 통해 GitHub로부터 풀 리퀘스트 활동을 받는데, 이것이 *업스트림* 채널이며 이 확장의 범위 밖입니다. 그리고 이를 MCP 웹훅(`events/subscribe`)을 통해 포워드 프록시로 전달합니다. 프록시는 이벤트를 버퍼링하고 폴링이나 푸시로 클라이언트에 제공합니다. 이벤트가 도착하면 클라이언트 SDK가 LLM 에이전트를 깨웁니다.

```mermaid
sequenceDiagram
    autonumber
    participant LLM as LLM Agent
    participant SDK as Client SDK
    participant Proxy as Forward Proxy<br/>(webhook endpoint)
    participant Server as GitHub MCP Server
    participant Redis as Redis<br/>(sub store, TTL)
    participant GH as GitHub.com<br/>(upstream)

    rect rgb(245,245,250)
        Note over SDK,Redis: Subscribe (webhook delivery)
        SDK->>Server: events/subscribe<br/>{name: "pull_request.opened", arguments: {repo: "acme/webapp"},<br/>delivery: {mode: "webhook", url: "https://proxy/.../hooks", secret: "whsec_..."}}
        Server->>Redis: SETEX sub:{derivedId} {ttl}<br/>{principal, name, arguments, url, secret}
        Server->>GH: ensure repo webhook registered<br/>(server-internal, idempotent)
        Server-->>SDK: {id, refreshBefore, cursor, truncated}
    end

    rect rgb(245,250,245)
        Note over GH,LLM: Event fires
        GH->>Server: POST /gh-webhook<br/>{action: "opened", pull_request: {...}}
        Server->>Redis: SCAN sub:* → match repo
        Redis-->>Server: [{id, url, secret}]
        Server->>Proxy: POST {eventId, name, timestamp, data: {number: 42, title, author, url}, cursor'}<br/>+ Standard Webhooks signature
        Proxy-->>Server: 200 OK
        Proxy--)SDK: deliver event<br/>(implementation-defined, e.g. poll/push)
        SDK->>LLM: invoke agent with event payload
    end

    rect rgb(250,245,245)
        Note over SDK,Redis: Keepalive
        SDK->>Server: events/subscribe (same key, refresh TTL)
        Server->>Redis: EXPIRE sub:{derivedId} {ttl}
        Server-->>SDK: {refreshBefore', cursor, deliveryStatus}
    end
    Note over Redis: no refresh → key expires,<br/>subscription gone
```

Redis 레인은 설명을 위한 것이며 규범적이지 않습니다. 단일 프로세스 서버에는 TTL이 있는 인메모리 상태로 충분합니다. 로드 밸런서 뒤에 여러 레플리카가 있는 수평 확장된 서버에는 *공유* 상태가 필요합니다. 그래야 들어오는 업스트림 이벤트를 어느 레플리카든 다른 레플리카에서 만든 구독과 대조할 수 있습니다. 키 TTL이 있는 Redis가 자연스러운 선택이지만, 만료를 지원하는 공유 저장소라면 무엇이든 동작합니다. 이 예제처럼 부여한 TTL이 짧으면, 확장은 이 상태가 *영속적*일 것을 요구하지 않습니다. 상태가 사라지면 클라이언트가 다음 갱신에서 다시 만들고, 영속적인 업스트림을 기반으로 하는 이벤트 유형에서는 클라이언트가 저장한 커서가 공백을 메웁니다. 만료 없는 구독을 부여하는 서버에서는 이 상태가 영속적이어야 합니다([구독 TTL](#subscription-ttl) 참고).

여기에는 웹훅 홉이 *두 개* 있으며 서로 관련이 없습니다. GitHub에서 MCP 서버로 가는 홉(5단계)은 GitHub의 네이티브 웹훅 제품이며, 서버 측에서 구성하고 이 확장의 범위 밖입니다. MCP 서버에서 포워드 프록시로 가는 홉(8단계)은 위에서 정의한 MCP `events/subscribe` 웹훅입니다.

**다른 전달 모드로 바꾸기.** *Subscribe* 상자와 *Event fires* 상자만 바뀝니다. GitHub에서 MCP 서버로 가는 업스트림 구간은 세 모드 모두에서 동일합니다.

- **푸시.** 1단계가 `events/stream`이 됩니다. 포워드 프록시 레인과 Keepalive 상자를 없앱니다. 8~10단계는 서버에서 SDK로 가는 `notifications/events/event` 하나로 합쳐집니다([푸시 기반 전달](#push-based-delivery) 참고).
- **폴링.** 1단계와 포워드 프록시 레인을 없앱니다. SDK는 구독을 인라인으로 담아 `events/poll`을 반복 호출하고, 8~10단계는 폴링 응답이 됩니다([폴링 기반 전달](#poll-based-delivery) 참고).
