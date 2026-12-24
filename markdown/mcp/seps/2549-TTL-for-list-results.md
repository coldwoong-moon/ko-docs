<!-- 원문: https://modelcontextprotocol.io/seps/2549-TTL-for-list-results | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# SEP-2549: 목록 결과의 TTL

목록 결과의 TTL

Final

Standards Track

!!! note "Note"

    이 SEP는 Final 상태에 도달했으며, 승인된 설계의 역사적 기록으로 보존됩니다. 확정 이후 프로토콜에 이루어진 변경은 여기에 반영되지 않습니다. 권위 있는 요구 사항은 [현재 명세](../specification/2026-07-28/index.md)와 그 변경 로그를 참고하세요.

| 항목 | 값 |
| --- | --- |
| **SEP** | 2549 |
| **제목** | 목록 결과의 TTL |
| **상태** | Final |
| **유형** | Standards Track |
| **작성일** | 2026-04-09 |
| **작성자** | Caitie McCaffrey ([@CaitieM20](https://github.com/CaitieM20)) |
| **후원자** | [@CaitieM20](https://github.com/CaitieM20) |
| **PR** | [#2549](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2549) |

---

## 초록

이 SEP는 `tools/list`, `prompts/list`, `resources/list`, `resources/read`, `resources/templates/list`가 반환하는 결과 객체의 캐싱을 지원하는 필드를 추가할 것을 제안합니다. `ttlMs`와 `cacheScope` 두 필드가 추가됩니다. TTL은 다시 가져오기 전까지 응답을 얼마나 오래 신선한 것으로 간주할 수 있는지 클라이언트에 알려 줍니다. 이를 통해 클라이언트는 완전한 하위 호환성을 유지하면서 기능 목록을 캐시하고 서버 푸시 알림에 대한 의존을 줄일 수 있습니다. `cacheScope` 필드는 누가 응답을 캐시할 수 있는지 제어합니다. TTL은 기존 알림 메커니즘을 대체하는 것이 아니라 보완하며, 둘은 공존할 수 있습니다.

## 동기

오늘날 MCP 클라이언트는 서버의 메서드를 호출해 서버 기능을 탐색합니다. 이러한 호출은 현재의 기능 집합을 반환합니다. 변경 사항을 알기 위해 클라이언트는 서버의 푸시 알림에 의존합니다. 아래 표는 서버 메서드와 알림 유형의 대응을 나타냅니다.

| 서버 메서드 | 알림 유형 |
| --- | --- |
| `tools/list` | `notifications/tools/list_changed` |
| `prompts/list` | `notifications/prompts/list_changed` |
| `resources/list` | `notifications/resources/list_changed` |
| `resources/templates/list` | `notifications/resources/list_changed` |
| `resources/read` | `notifications/resources/updated` |

이 접근 방식에는 몇 가지 한계가 있습니다.

1. **HTTP 기반 트랜스포트에는 SSE 스트림이 필요함**: 많은 클라이언트와 서버가 알림에 필요한 오래 지속되는 SSE 스트림을 지원하는 데 어려움을 겪습니다. 목표는 SSE 스트림을 선택적인 최적화로 만들면서 이것 없이도 프로토콜 기능을 지원하는 것입니다. TTL을 사용하면 클라이언트가 서버 푸시 알림에 의존하지 않고 예측 가능한 일정으로 폴링할 수 있습니다.

2. **구현 복잡성**: 클라이언트와 서버 모두 알림 구독 및 전달 인프라를 구현해야 합니다. 많은 단순한 서버의 기능 목록은 드물게 바뀌거나 전혀 바뀌지 않지만, 클라이언트가 최신 상태를 유지하게 하려면 여전히 알림 장치를 지원해야 합니다.

3. **신선도 신호가 없음**: 알림을 받을 수 있는 클라이언트조차 목록이 얼마나 "안정적"인지 알 수 있는 표시가 없습니다. 도구 목록이 하루에 한 번 바뀌는 서버와 매초 바뀌는 서버는 클라이언트에 똑같아 보입니다. 둘 다 변경이 일어나면 알림을 보낼 뿐입니다. TTL은 명시적인 신선도 힌트를 제공합니다.

4. **웹 표준과의 부합**: HTTP 캐싱(`Cache-Control: max-age`)과 DNS TTL은 시간 기반 신선도 힌트가 불필요하게 다시 가져오는 일을 줄이는 단순하고 잘 알려진 메커니즘임을 오래전부터 보여 주었습니다. MCP도 같은 패턴의 이점을 얻을 수 있습니다.

목록 응답에 TTL 필드를 추가하면 하위 호환되는 최소한의 프로토콜 변경으로 이 모든 문제가 해결됩니다.

## 명세

### 새 인터페이스: `CacheableResult`

`Result`를 확장하는 독립적인 타입으로 새 `CacheableResult` 인터페이스를 도입합니다. 이 인터페이스가 `ttlMs`와 `cacheScope` 필드를 소유합니다.

#### 스키마 변경(TypeScript)

```typescript
/**
 * A result that supports a time-to-live (TTL) hint for client-side caching.
 *
 * @internal
 */
export interface CacheableResult extends Result {
  /**
   * A hint from the server indicating how long (in milliseconds) the
   * client MAY cache this response before re-fetching. Semantics are
   * analogous to HTTP Cache-Control max-age.
   *
   * - If 0, The response SHOULD be considered immediately stale, The client
   *   MAY re-fetch every time the result is needed.
   * - If positive, the client SHOULD consider the result fresh for this many
   *   milliseconds after receiving the response.
   */
  ttlMs: number & { readonly minimum: 0 };

  /**
   * Indicates the intended scope of the cached response, analogous to HTTP
   * Cache-Control: public vs Cache-Control: private.
   *
   * - "public": Any client or intermediary (e.g., shared gateway, proxy)
   *   MAY cache the response and serve it to any user.
   * - "private": Only the requesting user's client MAY cache the response.
   *   Shared caches (e.g., multi-tenant gateways) MUST NOT serve a cached
   *   copy to a different user.
   *
   * Defaults to "public" if absent.
   */
  cacheScope: "public" | "private";
}
```

### 의미

TTL은 보장이 아니라 신선도 추정치입니다. 서버는 TTL이 만료되기 전에 기반 목록을 변경할 수 있습니다(MAY). 그렇게 하는 서버가 listChanged를 알렸다면 해당 알림을 보내야 합니다(SHOULD).

서버는 `tools/list`, `prompts/list`, `resources/list`, `resources/read`, `resources/templates/list`가 반환하는 `Results`에 반드시 `ttlMs`를 제공해야 합니다(MUST).

`ttlMs`는 반드시 0 이상(>= 0)이어야 합니다(MUST). 서버가 음수 값을 반환하면 클라이언트는 이를 무시하고 0(즉시 오래됨)으로 취급해야 합니다(SHOULD).

| 조건 | 클라이언트 동작 |
| --- | --- |
| `ttlMs` = 0 | 응답을 즉시 오래된 것으로 간주해야 합니다(SHOULD). 클라이언트는 결과가 필요할 때마다 다시 가져올 수 있습니다(MAY). |
| `ttlMs` > 0 | 클라이언트는 응답을 받은 때부터 `ttlMs`밀리초 동안 응답을 신선한 것으로 간주해야 합니다(SHOULD). |
| TTL이 유효한 동안 관련 알림을 받음 | 알림은 캐시된 응답을 무효화합니다. 클라이언트는 남은 TTL과 관계없이 다시 가져와야 합니다(SHOULD). |
| `cacheScope` = `"public"` | 모든 클라이언트나 공유 중개자(게이트웨이, 프록시)가 응답을 캐시하고 모든 사용자에게 제공할 수 있습니다(MAY). |
| `cacheScope` = `"private"` | 요청한 사용자의 클라이언트만 캐시할 수 있습니다(MAY). 공유 캐시는 캐시된 사본을 다른 사용자에게 제공해서는 안 됩니다(MUST NOT). |

#### 신선도 계산

클라이언트는 응답을 받은 로컬 시간(`t_received`)을 기록합니다. `now < t_received + ttlMs`인 동안 응답은 **신선한** 것으로 간주됩니다. TTL이 만료되면 응답은 **오래된** 것이 되며, 클라이언트는 다음에 접근할 때 다시 가져와야 합니다(SHOULD).

클라이언트는 TTL을 자동 백그라운드 다시 가져오기를 유발하는 폴링 간격으로 취급하지 않아야 합니다(SHOULD NOT). TTL은 **신선도 힌트**입니다. 클라이언트는 목록이 필요할 때 신선도를 확인하고, 오래된 경우에만 다시 가져옵니다. 폴링하기로 선택한 구현은 지터와 백오프를 적용해야 합니다(SHOULD).

클라이언트는 데이터가 변경되었다고 믿을 이유가 있으면 TTL이 아직 만료되지 않았더라도 다시 가져올 수 있습니다(MAY). 메서드를 찾을 수 없거나 매개변수가 유효하지 않음을 나타내는 예상하지 못한 도구 호출 오류를 받는 경우가 그 예입니다.

결과를 다시 가져오는 중에 오류(예: 네트워크 문제, 서버 중단)가 발생하면 클라이언트는 오래된 응답을 제공할 수 있습니다(MAY). TTL은 클라이언트가 데이터를 얼마나 오래 안전하게 신뢰할 수 있는지에 대한 힌트이지만, 실제 상황에서는 유연성이 필요할 수 있습니다.

### 캐시 스코프

`cacheScope` 필드는 누가 응답을 캐시할 수 있는지 제어합니다.

- **`"public"`**: 응답에 사용자별 데이터가 없습니다. 모든 클라이언트, 공유 게이트웨이, 캐싱 프록시가 캐시된 응답을 저장하고 모든 사용자에게 제공할 수 있습니다(MAY). 이는 모든 사용자에게 동일한 도구, 프롬프트, 리소스 템플릿 목록에 적합합니다.
- **`"private"`**: 응답에 사용자별 데이터가 있습니다. 요청한 사용자의 클라이언트만 이를 캐시할 수 있습니다(MAY). 공유 캐시(예: 멀티테넌트 API 게이트웨이)는 `"private"`으로 캐시된 응답을 다른 사용자에게 제공해서는 안 됩니다(MUST NOT). 이는 인증된 사용자에 따라 달라지는 `resources/read` 결과나 사용자별로 달라지는 필터링된 목록 결과에 적합합니다.

이 설계는 HTTP의 `Cache-Control: public`과 `Cache-Control: private`을 본떠, 잘 알려진 같은 의미를 MCP 프로토콜 수준에 적용합니다.

### 알림과의 상호작용

TTL과 서버 푸시 알림은 서로를 보완합니다.

- 서버는 지원 기능에서 `listChanged: true`를 알리지 않고 `ttlMs`를 제공할 수 있습니다(MAY). 이 경우 클라이언트는 전적으로 TTL에 의존합니다.
- 서버는 `listChanged: true`를 알리고 **동시에** `ttlMs`를 제공할 수 있습니다(MAY). 이 경우 클라이언트는 TTL을 사용해 알림 사이에 불필요하게 다시 가져오는 것을 피할 수 있으며, 알림은 즉각적인 무효화 신호로 작용합니다.

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server

    C->>S: tools/list
    S-->>C: { tools: [...], ttlMs: 300000 }
    Note over C: Cache response, fresh for 5 min

    Note over C: 2 minutes later...
    C->>C: Need tools list → cache still fresh, use cached

    Note over C: 3 minutes later (TTL expired)...
    C->>C: Need tools list → cache stale
    C->>S: tools/list
    S-->>C: { tools: [...], ttlMs: 300000 }

    Note over S: Tools change before TTL expires
    S-->>C: notifications/tools/list_changed
    Note over C: Invalidate cache immediately
    C->>S: tools/list
    S-->>C: { tools: [...], ttlMs: 300000 }
```

### 페이지네이션과의 상호작용

목록 결과가 페이지네이션되면(`nextCursor`를 포함하면) 각 페이지는 독립적으로 캐시할 수 있는 응답입니다. 이는 HTTP `Cache-Control`이 페이지네이션된 리소스를 처리하는 방식과 일관됩니다. 구체적으로는 다음과 같습니다.

- 각 페이지 응답은 자체 `ttlMs` 값을 담습니다. 각 페이지의 신선도 시계는 해당 페이지를 받은 시간에 시작됩니다.
- 서버는 페이지마다 다른 `ttlMs` 값을 반환할 수 있습니다(MAY)(예: 안정적인 목록의 앞쪽 페이지에는 더 긴 TTL, 마지막 페이지에는 더 짧은 TTL).
- 페이지 간 일관성은 보장되지 않습니다. 페이지를 가져오는 사이에 기반 데이터가 변경되면 클라이언트에 중복이나 누락이 나타날 수 있으며, 이는 HTTP 페이지네이션 API에 적용되는 것과 같은 절충입니다.
- 전체 목록의 일관된 스냅샷이 필요한 클라이언트는 (커서 없이) 처음부터 다시 가져와야 합니다(SHOULD).
- 커서가 유효하지 않게 되면(예: 이전에 유효했던 커서에 대해 서버가 오류를 반환함) 클라이언트는 캐시된 모든 페이지를 폐기하고 처음부터 다시 가져와야 합니다(SHOULD).

서버는 주어진 목록 요청의 모든 응답 페이지에 반드시 같은 cacheScope를 적용해야 합니다(MUST). 예를 들어 `tools/list` 응답의 첫 번째 페이지에 `cacheScope: "private"`이 있으면 해당 요청의 이후 모든 페이지도 반드시 `"private"`으로 취급해야 합니다(MUST).

### 오류 처리

- 하위 호환성을 위해, `ttlMs`가 없으면 클라이언트는 기본 `ttlMs`를 `0`(즉시 오래됨)으로 가정하고 자체 캐싱 휴리스틱이나 알림에 의존해야 합니다(SHOULD).
- `ttlMs`가 있지만 음의 정수이면 클라이언트는 이를 무시하고 0(즉시 오래됨)인 것처럼 동작해야 합니다(SHOULD).

## 근거

### `list_changed` 알림을 대체하지 않는 이유

알림은 오래 지속되는 연결에 유용한 즉각적인 무효화를 제공합니다. TTL은 무상태 트랜스포트와 불필요한 폴링 감소에 최적화된 보완 메커니즘을 제공합니다. 두 메커니즘은 서로 다른 사용 사례에 쓰이며 자연스럽게 공존합니다.

### TTL에 정수 밀리초를 사용하는 이유

MCP 프로토콜 전반에서 ttl에 하나의 단위를 쓰기 위해 초 대신 정수 밀리초를 선택했습니다. Tasks에는 1초 미만의 TTL이 필요한 사용 사례가 있으며, 밀리초를 사용하면 MCP의 모든 TTL을 일관되게 표현할 수 있습니다.

많은 기존 시스템이 TTL에 정수 초를 사용하지만, 일부(예: gRPC 재시도 푸시백)는 밀리초를 사용합니다. 핵심은 MCP의 모든 TTL에 일관된 하나의 단위를 선택하는 것입니다. 정수 밀리초는 구현하고 이해하기 쉬우면서도 필요한 정밀도를 제공합니다.

| 시스템 | 메커니즘 | 비고 |
| --- | --- | --- |
| HTTP `Cache-Control: max-age` | 정수 초 | 웹 인프라에서 가장 널리 배포된 신선도 힌트 |
| DNS TTL | 정수 초 | 리졸버가 DNS 레코드를 캐시하는 시간을 제어 |
| GraphQL `@cacheControl` | `maxAge` 정수 초 | GraphQL 응답의 필드별 캐시 힌트 |
| gRPC `grpc-retry-pushback-ms` | 밀리초 | 서버가 제공하는 재시도 힌트(사용 사례는 다르지만 비슷한 패턴) |

### HTTP 캐싱을 직접 사용하지 않는 이유

MCP는 트랜스포트에 구애받지 않습니다. HTTP 기반 트랜스포트는 이론적으로 `Cache-Control` 헤더를 사용할 수 있지만, MCP는 stdio에서도 작동하며 HTTP 헤더를 사용할 수 없을 수도 있는 교체 가능한 트랜스포트를 지원합니다. TTL을 JSON 응답 본문에 포함하면 모든 트랜스포트에서 동일하게 작동합니다.

## 하위 호환성

- 이를 제공하지 않는 기존 서버는 변경 없이 계속 작동합니다. `ttlMs` 필드가 없으면 클라이언트는 기본 ttlMs를 0(즉시 오래됨)으로 가정하고 자체 캐싱 휴리스틱이나 알림에 의존해야 하며(SHOULD), 이는 현재 동작과 같습니다.
- 이 필드를 이해하지 못하는 기존 클라이언트는 이를 무시합니다. MCP 결과 객체는 `Result` 기본 타입의 `[key: string]: unknown`을 통해 추가 프로퍼티를 허용하기 때문입니다.
- 이전 서버에 대한 안전한 기본값이 없으므로 `cacheScope`는 필수입니다. 사용자별 데이터가 의도치 않게 캐싱되는 것을 방지하기 위해 서버는 의도한 캐시 스코프를 반드시 명시적으로 선언해야 합니다.
- 기존 필드나 동작은 수정되거나 제거되지 않습니다.
- 지원 기능 협상은 필요하지 않습니다.
- SDK 메인테이너는 도입을 단순화하기 위해 SDK에 ttl과 cacheScope의 기본값을 추가할 수 있지만, 이는 준수에 필수가 아닙니다.

## 참조 구현

*아직 참조 구현이 없습니다.*

---

## 보안 영향

잘못 구성되었거나 악의적인 서버는 지나치게 긴 TTL을 설정해 클라이언트가 원하는 것보다 오래 낡은 데이터를 캐시하게 할 수 있습니다. 그러나 TTL은 힌트이며 클라이언트는 이를 무시하거나 변경이 의심되면 다시 가져올 수 있으므로 보안 위험은 아주 작습니다. 클라이언트는 예상하지 못한 TTL 값을 적절히 처리하도록 설계해야 합니다.
