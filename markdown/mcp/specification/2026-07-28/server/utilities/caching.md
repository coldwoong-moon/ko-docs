<!-- 원문: https://modelcontextprotocol.io/specification/2026-07-28/server/utilities/caching | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 캐싱

Model Context Protocol(MCP)은 일부 결과의 캐싱을 지원합니다. 이를 통해 클라이언트는 응답을 캐시하고 불필요하게 다시 가져오는 일을 줄일 수 있습니다. 캐싱은 [변경 알림](#interaction-with-notifications)을 보완하며, 두 메커니즘은 공존할 수 있습니다.

## 캐시 가능한 결과

서버는 다음 작업이 반환하는 `resultType: "complete"` 결과에 캐싱 힌트를 반드시 포함해야 합니다(MUST).

- `server/discover`
- `tools/list`
- `prompts/list`
- `resources/list`
- `resources/templates/list`
- `resources/read`

`resultType: "input_required"`인 중간 결과([다중 왕복 요청](../../basic/patterns/mrtr.md) 참고)는 캐시할 수 없으며 캐싱 힌트를 담지 않습니다.

## 캐시 키

캐시된 응답은 요청 메서드와 결과에 영향을 주는 요청 매개변수(예: `resources/read`의 `uri`, 페이지네이션된 목록 요청의 `cursor`)로 식별됩니다. 클라이언트는 메서드나 매개변수가 캐시된 응답을 만든 요청과 다른 요청에 그 응답을 제공해서는 안 됩니다(**MUST NOT**).

[다중 왕복 요청](../../basic/patterns/mrtr.md) 메커니즘으로 요청을 재시도해 만들어진 결과, 즉 `inputResponses`나 `requestState`를 담은 요청의 결과는 캐시 키의 일부가 아닌 입력에 의존하므로 캐시해서는 안 됩니다(**MUST NOT**).

## 캐시 모델

MCP의 캐시 가능한 결과는 두 필드를 사용해 클라이언트에 캐싱 힌트를 제공합니다.

- <b>TTL(Time-to-live) 필드</b>인 `ttlMs`는 클라이언트가 결과를 신선한 것으로 간주할 수 있는(MAY) 시간을 밀리초로 지정하는 정수 값입니다.
- <b>캐시 스코프 필드</b>인 `cacheScope`는 캐시된 응답의 의도된 범위를 나타내며 `"public"` 또는 `"private"`입니다.

### TTL(Time-to-Live) 필드

`ttlMs` 필드는 클라이언트가 결과를 신선한 것으로 간주할 수 있는(MAY) 시간을 밀리초로 나타내는 서버의 힌트입니다. 의미는 HTTP `Cache-Control: max-age`와 비슷합니다.

- `ttlMs`가 `0`이면 응답을 즉시 오래된 것으로 간주하는 것이 좋습니다(**SHOULD**). 클라이언트는 결과가 필요할 때마다 다시 가져올 수 있습니다(MAY).
- `ttlMs`가 양수이면 클라이언트는 응답을 받은 뒤 그 밀리초 동안 결과를 신선한 것으로 간주하는 것이 좋습니다(**SHOULD**).
- `ttlMs`가 없으면 클라이언트는 기본값을 `0`(즉시 오래됨)으로 가정하고 자체 캐싱 휴리스틱이나 알림에 의존하는 것이 좋습니다(**SHOULD**). 이는 이전 서버 버전에서만 발생해야 합니다.
- `ttlMs`가 음수이면 클라이언트는 이를 무시하고 `0`으로 취급하는 것이 좋습니다(**SHOULD**).

서버는 반드시 `>= 0`인 `ttlMs` 값을 제공해야 합니다(**MUST**).

!!! note "Note"

    TTL은 보장이 아니라 **신선도 힌트**입니다. 서버는 TTL이 만료되기 전에 기반 데이터를 변경할 수 있습니다(MAY). TTL은 데이터가 변경되지 않는다고 보장되는 시간이 아니라, 클라이언트가 다시 가져오는 것을 합리적으로 피할 수 있는 시간을 알려 줍니다.

#### 신선도 계산

클라이언트는 응답을 받은 로컬 시간(`t_received`)을 기록합니다. 다음 조건이 참인 동안 응답은 **신선한** 것으로 간주됩니다.

```
now < t_received + ttlMs
```

TTL이 만료되면 응답은 **오래된** 것이 되며, 클라이언트는 다음에 접근할 때 다시 가져오는 것이 좋습니다(**SHOULD**).

클라이언트는 TTL을 자동 백그라운드 다시 가져오기를 유발하는 폴링 간격으로 취급하지 않는 것이 좋습니다(**SHOULD NOT**). TTL은 신선도 힌트입니다. 클라이언트는 데이터가 필요할 때 신선도를 확인하고, 오래된 경우에만 다시 가져옵니다. 폴링하기로 선택한 구현은 반드시 지터와 백오프를 적용해야 합니다(**MUST**).

클라이언트는 데이터가 변경되었다고 믿을 이유가 있으면(예: 메서드를 찾을 수 없거나 매개변수가 유효하지 않음을 나타내는 예상하지 못한 도구 호출 오류를 받음) TTL이 만료되기 전에 다시 가져올 수 있습니다(**MAY**).

다시 가져오는 중에 오류(예: 네트워크 문제, 서버 중단)가 발생하면 클라이언트는 오래된 응답을 제공할 수 있습니다(**MAY**).

### 캐시 스코프 필드

`cacheScope` 필드는 누가 응답을 캐시할 수 있는지 제어하며, HTTP의 `Cache-Control: public`과 `Cache-Control: private`에 해당합니다.

| 값 | 의미 |
| --- | --- |
| `"public"` | 응답에 사용자별 데이터가 없습니다. 모든 클라이언트, 공유 게이트웨이, 캐싱 프록시가 캐시된 응답을 저장하고 모든 사용자에게 제공할 수 있습니다(**MAY**). |
| `"private"` | 응답에 호출자 간에 공유해서는 안 되는 비공개 데이터가 있습니다. 캐시된 응답은 같은 인가 컨텍스트에서 재사용할 수 있습니다(**MAY**). 캐시는 인가 컨텍스트 간에 공유해서는 안 됩니다(**MUST NOT**)(예: 다른 액세스 토큰에는 다른 캐시가 필요함). |

#### 캐시 스코프 선택하기

- **`"public"`**은 모든 사용자에게 동일한 도구, 프롬프트, 리소스 템플릿 목록에 적합합니다.
- **`"private"`**은 인증된 사용자에 따라 달라지는 `resources/read` 결과나 사용자별로 달라지는 필터링된 목록 결과에 적합합니다.

## 알림과의 상호작용

TTL과 서버 푸시 알림은 서로를 보완합니다.

- 서버는 지원 기능에서 `listChanged: true`를 알리지 않고 `ttlMs`를 제공할 수 있습니다(**MAY**). 이 경우 클라이언트는 전적으로 TTL 기반 신선도에 의존합니다.
- 서버는 `listChanged: true`를 알리고(**MAY**) **동시에** `ttlMs`를 제공할 수 있습니다. 이 경우 클라이언트는 TTL을 사용해 알림 사이에 불필요하게 다시 가져오는 것을 피할 수 있으며, 알림은 즉각적인 무효화 신호로 작용합니다.

캐시된 응답이 아직 신선한 동안 관련 알림을 받으면, 알림은 캐시된 응답을 **무효화**하며 그 응답은 즉시 오래된 것으로 간주해야 합니다. 캐시된 `resources/read` 결과의 경우 관련 알림은 해당 리소스나 그 하위 리소스에 대한 [`notifications/resources/updated`](../resources.md#subscriptions)입니다.

```mermaid
sequenceDiagram
    participant Client
    participant Server

    Client->>Server: tools/list
    Server-->>Client: { tools: [...], ttlMs: 300000 }
    Note over Client: Cache response, fresh for 5 min

    Note over Client: 2 minutes later...
    Client->>Client: Need tools list → cache still fresh, use cached

    Note over Client: 3 minutes later (TTL expired)...
    Client->>Client: Need tools list → cache stale
    Client->>Server: tools/list
    Server-->>Client: { tools: [...], ttlMs: 300000 }

    Note over Server: Tools change before TTL expires
    Server-->>Client: notifications/tools/list_changed
    Note over Client: Invalidate cache immediately
    Client->>Server: tools/list
    Server-->>Client: { tools: [...], ttlMs: 300000 }
```

## 페이지네이션과의 상호작용

목록 결과가 [페이지네이션](pagination.md)되면 각 페이지는 독립적으로 캐시할 수 있는 응답입니다. 이는 HTTP `Cache-Control`이 페이지네이션된 리소스를 처리하는 방식과 일관됩니다.

- 각 페이지 응답은 자체 `ttlMs` 값을 담습니다. 각 페이지의 신선도 시계는 해당 페이지를 받은 시간에 시작됩니다.
- 서버는 페이지마다 다른 `ttlMs` 값을 반환할 수 있습니다(**MAY**)(예: 안정적인 목록의 앞쪽 페이지에는 더 긴 TTL, 마지막 페이지에는 더 짧은 TTL).
- 캐시된 페이지가 만료되면 클라이언트는 해당 커서로 그 페이지를 다시 가져오는 것이 좋습니다(**SHOULD**).
- 페이지 간 일관성은 보장되지 않습니다. 페이지를 가져오는 사이에 기반 데이터가 변경되면 클라이언트에 중복이나 누락이 나타날 수 있습니다.
- 전체 목록의 일관된 스냅샷이 필요한 클라이언트는 (커서 없이) 처음부터 다시 가져오는 것이 좋습니다(**SHOULD**).
- 커서가 유효하지 않게 되면(예: 이전에 유효했던 커서에 대해 서버가 오류를 반환함) 클라이언트는 캐시된 모든 페이지를 폐기하고 처음부터 다시 가져오는 것이 좋습니다(**SHOULD**).

서버는 주어진 목록 요청의 모든 응답 페이지에 반드시 같은 `cacheScope`를 적용해야 합니다(**MUST**). 예를 들어 `tools/list` 응답의 첫 번째 페이지에 `cacheScope: "private"`이 있으면 해당 요청의 이후 모든 페이지도 반드시 `"private"`이어야 합니다(**MUST**).

## 보안 고려 사항

`cacheScope`가 `"public"`이면 응답에 사용자별 데이터가 없으며 안전하게 공유할 수 있음을 나타냅니다. 서버는 결과가 인증된 엔드포인트에서 온 것이더라도 `cacheScope`가 `"public"`인 응답이 호출자 간에 공유될 수 있음을 반드시 인지해야 합니다(MUST). 예를 들어 `cacheScope`가 `"public"`인 인증된 `tools/list` 호출의 결과는 클라이언트가 캐시할 수 있으며 초기 요청의 인가 컨텍스트 밖에서 공유될 수 있습니다(즉 서로 다른 액세스 토큰이 같은 캐시를 활용할 수 있음).

서버 구현자는 다음을 따릅니다.

- `cacheScope`가 프리미티브의 의도된 가시성을 올바르게 반영하도록 하는 것이 좋습니다.
- 프리미티브별로 적절한 접근 제어를 반드시 적용해야 하며(MUST), 프리미티브에 대한 무단 접근을 방지하는 데 `cacheScope`에만 의존해서는 안 됩니다(MUST NOT).
