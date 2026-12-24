<!-- 원문: https://modelcontextprotocol.io/extensions/events/overview | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 이벤트

업스트림 시스템의 이벤트를 구독하고 이벤트가 발생하면 반응하기

[ext-events 저장소](https://github.com/modelcontextprotocol/ext-events)에는 공식 이벤트 확장(`io.modelcontextprotocol/events`)의 전체 명세가 있습니다. [SEP-3415](https://modelcontextprotocol.io/seps/3415-events-extension)는 Final 상태이고, 확장은 베타 단계입니다. [작업 및 이벤트 워킹 그룹](https://modelcontextprotocol.io/community/working-groups/tasks-events)이 이 확장을 관리합니다.

- **[modelcontextprotocol/ext-events](https://github.com/modelcontextprotocol/ext-events)**: MCP 이벤트의 전체 명세와 문서입니다.

MCP는 요청 중심입니다. 사용자나 모델이 요청하면 서버가 응답합니다. 하지만 에이전트는 새 이메일, 저장소 푸시, 프로덕션 장애처럼 아무도 요청하지 않을 때 일어나는 일에 대응해야 하는 경우가 점점 늘고 있습니다. MCP 이벤트를 사용하면 클라이언트가 인수를 지정해 이런 업스트림 이벤트를 구독하고, 사용자가 없을 때에도 이벤트가 발생하면 에이전트가 반응하게 할 수 있습니다.

## 기존 알림을 사용하지 않는 이유

MCP에는 이미 `notifications/resources/updated`와 `list_changed` 계열 같은 알림이 있습니다. 하지만 다음과 같은 이유로 이 사용 사례를 다루지 못합니다.

- **매개변수나 페이로드가 없습니다.** 알림은 URI나 목록이 변경되었다는 사실만 알립니다. 구독 인수도, 페이로드 스키마도, 페이로드도 없으므로 "서비스 X에 P1 장애가 생성되었다"는 내용을 표현할 수 없습니다.
- **활성 연결이 필요합니다.** 알림은 열려 있는 `subscriptions/listen` 스트림으로만 도착합니다. 연결되지 않은 클라이언트는 아무것도 받지 못합니다.
- **재개할 수 없습니다.** 커서가 없으므로 연결이 끊긴 동안 일어난 일은 모두 사라지며, 클라이언트는 놓친 것이 있다는 사실도 알 수 없습니다.

이벤트가 필요한 배포 환경도 서로 다릅니다. 서버리스 서버는 구독자마다 연결을 유지할 수 없고, NAT 뒤에 있는 클라이언트는 콜백을 받을 수 없으며, 비용에 민감한 클라이언트는 폴링하지 않는 것이 좋습니다. 그래서 이벤트는 세 가지 전달 모드를 정의하고, 서버가 각 이벤트 유형에 맞는 모드를 선택합니다.

## 이벤트의 동작 방식

1. **지원 기능 협상.** 서버는 `server/discover` 지원 기능에 `io.modelcontextprotocol/events`를 알립니다. 클라이언트는 요청별 지원 기능에 같은 식별자를 선언할 수 있습니다.

2. **탐색.** 클라이언트가 `events/list`를 호출합니다. 각 이벤트 유형에는 `name`, 구독 인수를 위한 `inputSchema`, 전달하는 데이터를 위한 `payloadSchema`, 지원하는 `delivery` 모드가 있습니다.

3. **구독.** 클라이언트는 이벤트 유형이 나열한 모드 중 하나를 사용해 이벤트 이름과 인수로 구독합니다. `null` 커서는 "지금부터 시작"을 뜻합니다.

4. **전달.** 각 이벤트는 `{eventId, name, timestamp, data, cursor}` 형태의 발생 항목으로 도착합니다. 클라이언트는 전달을 받을 때마다 커서를 저장합니다.

5. **재개.** 연결이 끊기거나 재시작된 뒤 클라이언트는 저장한 커서로 다시 구독합니다. 서버가 그 위치부터 제공할 수 없으면 `truncated: true`로 알리므로, 클라이언트는 건너뛴 이벤트가 있음을 알 수 있습니다.

6. **반응.** 클라이언트 SDK는 각 이벤트를 에이전트 런타임에 넘기고, 에이전트 런타임은 새 에이전트 턴을 시작하는 등 어떻게 반응할지 결정합니다.

```mermaid
sequenceDiagram
    participant Client
    participant Server

    Client->>Server: events/list
    Server-->>Client: event types (name, inputSchema, payloadSchema, delivery)

    Client->>Server: events/poll {name, arguments, cursor: null}
    Server-->>Client: {events: [], cursor, nextPollMs}

    Note over Client: Wait nextPollMs

    Client->>Server: events/poll {name, arguments, cursor}
    Server-->>Client: {events: [occurrence], cursor, nextPollMs}

    Note over Client: Hand the event to the agent runtime
```

## 전달 모드

세 가지 모드 중 필수인 것은 없습니다. 이벤트 유형은 그중 비어 있지 않은 임의의 부분 집합을 나열하고, 클라이언트 SDK는 사용할 수 있는 모드를 하나 고릅니다.

| 모드 | 메서드 | 동작 방식 | 적합한 경우 |
| --- | --- | --- | --- |
| **폴링** | `events/poll` | 클라이언트가 서버가 권장하는 간격으로 새 이벤트를 요청합니다. 서버는 클라이언트별 상태를 유지하지 않습니다. | 무상태 및 서버리스 서버, 단순한 클라이언트 |
| **푸시** | `events/stream` | 클라이언트가 오래 유지되는 요청을 열어 두고, 서버는 그 요청으로 이벤트를 알림으로 전달합니다. | 로컬(stdio) 서버, 연결을 유지하는 클라이언트 |
| **웹훅** | `events/subscribe` | 클라이언트가 `https` 콜백 URL을 등록하면, 서버는 갱신 가능한 TTL 동안 서명된 이벤트를 그 URL로 POST합니다. | 원격 서버, 연결을 유지할 수 없는 클라이언트 |

SDK는 일반적으로 클라이언트에 콜백 엔드포인트가 있으면 웹훅을 우선하고, 그다음 푸시, 그다음 폴링 순으로 선택합니다. 클라이언트는 구독별로 이 선택을 재정의할 수 있습니다.

## 이벤트를 사용하는 경우

다음과 같은 사용 사례에는 이벤트가 잘 맞습니다.

**업스트림 활동에 반응.** 에이전트가 대응해야 하는 새 메시지, 저장소 푸시, 결제, 장애, 캘린더 변경입니다.

**무인 에이전트.** 사용자가 없을 때 실행되며 어떤 일이 일어나면 깨어나야 하는 백그라운드 에이전트입니다.

**필터링된 스트림.** "서비스 X의 P1 장애"나 "이 발신자의 이메일"처럼 인수로 큰 스트림의 범위를 좁히는 구독입니다.

클라이언트가 직접 시작한 오래 걸리는 작업의 결과를 기다리는 경우라면 [작업](../tasks/overview.md)을 사용하세요.

## 커서와 전달 보장

커서는 서버가 정의하는 이벤트 스트림의 불투명한 위치입니다. 업스트림이 영속적이고 클라이언트가 마지막 커서에서 재개하면, 커서를 통해 최소 한 번(at-least-once) 전달이 이루어집니다.

- **재생은 이벤트 유형별로 선택 사항입니다.** 위치를 지정할 수 있는 기록이 없는 이벤트 유형에 대해 서버는 `cursor: null`을 반환합니다. 이 경우 클라이언트는 항상 지금부터 시작하며, 공백 동안의 이벤트를 복구할 수 없다는 점을 받아들입니다.
- **제한된 재생.** 클라이언트는 오래된 커서와 함께 `maxAgeMs`를 전달할 수 있습니다. 그러면 일주일 동안 오프라인이었던 호스트도 예를 들어 최대 최근 5분의 이벤트만 받습니다.
- **중복 제거.** `eventId`는 업스트림 이벤트에 대해 변하지 않으므로, 클라이언트는 구독 안에서 중복을 버릴 수 있습니다.
- **순서.** 폴링과 푸시는 구독 안에서 이벤트를 순서대로 전달합니다. 웹훅의 순서는 최선 노력 방식이며, `timestamp` 필드로 이벤트의 순서를 정합니다.

구독 목록은 클라이언트가 소유합니다. 구독을 나열하는 서버 메서드는 없으며, 클라이언트는 언제든지 서버 측 상태를 다시 구성할 수 있습니다.

## 보안 모델

- **페이로드는 신뢰할 수 없는 데이터입니다.** 이벤트 페이로드는 외부 시스템에서 오며 프롬프트 인젝션을 담고 있을 수 있습니다. 도구 결과처럼 취급하고, 모델에 도달하기 전에 정제하거나 샌드박스로 격리하세요.
- **최소한의 페이로드.** 서버는 발신자, 제목, ID처럼 이벤트를 식별하고 분류하기에 충분한 정보만 보내고, 클라이언트가 도구로 전체 콘텐츠를 가져오게 하는 것이 좋습니다.
- **모든 단계에서의 인가.** 서버는 구독 시점에 권한을 확인하고, 전달 시점에 다시 확인하며, 접근 권한이 취소되면 구독을 종료합니다. 이벤트를 받았다고 해서 에이전트의 행동이 인가되는 것은 절대 아닙니다. 후속 도구 호출은 일반적인 MCP 인가를 거칩니다.
- **웹훅 보안 강화.** 전달 내용은 [Standard Webhooks](https://www.standardwebhooks.com/) HMAC 서명으로 서명됩니다. 콜백 URL은 반드시 `https`여야 하고, 서버는 엔드포인트에 전달하기 전에 엔드포인트를 확인하며, SSRF를 막기 위해 대상 IP의 유효성을 검사합니다.

## 구현 가이드

### MCP 클라이언트

#### 1. 지원 선언하기

보내는 요청별 지원 기능에 이 확장을 포함합니다.

```jsonc
{
  "params": {
    // Other fields...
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

이 확장을 알리지 않은 서버에는 `events/*` 요청을 보내지 않습니다.

#### 2. 탐색하고 구독하기

`events/list`를 호출하고, 각 이벤트 유형의 `inputSchema`를 기준으로 구독 인수의 유효성을 검사하고, `delivery` 목록에서 전달 모드를 고릅니다.

#### 3. 커서 저장하기

구독별 최신 커서를 영구적으로 저장하고 재시작한 뒤 그 커서에서 재개합니다. `truncated: true`는 공백이 있을 수 있다는 뜻으로 취급하고, 중요하다면 도구로 권한 있는 상태를 다시 읽습니다.

#### 4. 이벤트를 안전하게 전달하기

`eventId`로 중복을 제거하고, 페이로드를 모델에 전달하기 전에 신뢰할 수 없는 것으로 취급합니다.

### MCP 서버

#### 1. 지원 알리기

`server/discover` 지원 기능에 이 확장을 포함합니다. `notifications/events/list_changed`를 보낸다면 `listChanged`를 설정합니다.

```jsonc
{
  "result": {
    // Other fields...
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

#### 2. 이벤트 유형 기술하기

`events/list`에서 각 이벤트 유형을 `inputSchema`, `payloadSchema`, 지원하는 `delivery` 모드와 함께 반환합니다. 스키마는 추가하는 방식으로만 발전시키고, 호환성이 깨지는 변경은 새 이벤트 이름으로 게시합니다.

#### 3. 업스트림 식별자 사용하기

업스트림 시스템의 안정적인 이벤트 ID를 `eventId`로 사용하고 업스트림 위치를 커서에 인코딩해, 클라이언트가 재개하고 중복을 제거할 수 있게 합니다.

#### 4. 인가 확인하기

주체가 주어진 인수로 구독할 수 있는지 확인하고, 접근 권한이 취소되면 구독을 종료합니다.

## 클라이언트 지원

!!! note "Note"

    MCP 이벤트는 [MCP 핵심 명세](../../specification/2026-07-28/index.md)의 확장입니다. 프로토콜 리비전 `2026-07-28` 이상이 필요합니다.

클라이언트별 확장 지원 여부는 [클라이언트 지원표](../client-matrix.md)를 참고하세요. 이벤트를 사용하려면 클라이언트와 서버 양쪽에서 명시적으로 사용을 선택해야 합니다.

## 명세

이벤트 확장은 [ext-events 저장소](https://github.com/modelcontextprotocol/ext-events)에 명세되어 있습니다. 표준 MCP [확장 협상](../overview.md#negotiation) 메커니즘을 사용합니다. 설계 근거는 [SEP-3415](https://modelcontextprotocol.io/seps/3415-events-extension)를 참고하세요.
