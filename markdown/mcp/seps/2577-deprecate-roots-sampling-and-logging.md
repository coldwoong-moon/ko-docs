<!-- 원문: https://modelcontextprotocol.io/seps/2577-deprecate-roots-sampling-and-logging | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# SEP-2577: 루트, 샘플링, 로깅 사용 중단

루트, 샘플링, 로깅 사용 중단

Final

Standards Track

!!! note "Note"

    이 SEP는 Final 상태에 도달했으며, 승인된 설계의 역사적 기록으로 보존됩니다. 확정 이후 프로토콜에 이루어진 변경은 여기에 반영되지 않습니다. 권위 있는 요구 사항은 [현재 명세](../specification/2026-07-28/index.md)와 그 변경 로그를 참고하세요.

| 항목 | 값 |
| --- | --- |
| **SEP** | 2577 |
| **제목** | 루트, 샘플링, 로깅 사용 중단 |
| **상태** | Final |
| **유형** | Standards Track |
| **작성일** | 2026-04-14 |
| **작성자** | Kurtis Van Gent ([@kurtisvg](https://github.com/kurtisvg)) |
| **후원자** | [@kurtisvg](https://github.com/kurtisvg) |
| **PR** | [#2577](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2577) |

---

## 초록

이 SEP은 다음 코어 프로토콜 기능을 사용 중단합니다.

- **루트** (`roots/list`, `notifications/roots/list_changed`)
- **샘플링** (`sampling/createMessage`, `ClientCapabilities.tasks.requests.sampling`)
- **로깅** (`logging/setLevel`, `notifications/message`)

이 기능들은 이 SEP을 포함하는 명세 버전(2026년 6월 예상)부터 사용 중단됩니다. 그 버전의 릴리스로부터 1년 이내에 릴리스되는 모든 명세 버전에서는 계속 완전하게 동작합니다.

별도의 SEP에서 제안된 버전당 1년 지원 정책을 가정하면, 그 후속 버전들은 각각 자신의 릴리스 후 1년 동안 이 기능들을 지원합니다. 이는 기능이 완전히 제거되기 전에 구현에 연장된 마이그레이션 기간을 제공합니다.

사용 중단 기간에는 전송 수준의 동작이 바뀌지 않습니다. 타입이 제거되지 않고, 지원 기능 협상이 바뀌지 않으며, 기존 구현이 깨지지 않습니다. 사용 중단은 이 기능들을 기반으로 새로 구축하는 일을 멈추고 최종적인 제거를 계획하라는, 생태계를 향한 신호입니다.

## 동기

MCP 명세는 최소한으로 집중된 상태를 유지하는 것을 목표로 합니다. 채택률이 낮거나, 기존 대안과 겹치거나, 가치에 비해 지나친 구현 부담을 지우는 기능은 제거 후보입니다. 그런 기능을 코어 명세에 유지하면 모든 클라이언트와 서버의 부담이 늘어나고, 프로토콜의 발전이 느려지며, 명세를 배우기가 더 어려워집니다. 다음 세 기능이 이 기준에 해당합니다.

이 기능들의 사용 중단은 최근 코어 기여자 회의에서 제안되었습니다. 이 SEP은 그 제안을 구체적인 구현 계획과 함께 공식화합니다. [토론 #2536][discussion-2536]을 참고하세요.

### 루트

루트는 서버가 어떤 디렉터리나 파일에서 작업해야 하는지에 관한 "정보성 안내"를 제공합니다. 실제로는 다음과 같습니다.

- **낮은 채택률**: 루트 지원을 구현한 클라이언트가 적고, 이에 의존하는 서버도 적습니다. [기능 지원 매트릭스][feature-matrix]는 클라이언트의 지원 범위가 제한적임을 보여 줍니다.
- **모호한 의미 체계**: 명세는 루트를 정보성으로 설명합니다. 서버가 이를 반드시 존중할 필요는 없으므로 유용성이 떨어집니다.
- **겹치는 대안**: 작업 디렉터리 컨텍스트는 도구 매개변수, 리소스 URI, 서버 설정, 환경 변수로 제공할 수 있으며, 이들은 모두 더 명시적입니다.

### 샘플링

샘플링을 사용하면 서버가 클라이언트에 LLM 완성을 요청할 수 있습니다. 개념적으로는 강력하지만 채택에 어려움을 겪어 왔습니다.

- **구현의 복잡성**: 샘플링을 올바르게 구현하려면 사람이 개입하는(human-in-the-loop) 승인, 모델 선택 로직, 보안 고려 사항, 그리고 (SEP-1577 이후) 도구 루프 지원이 필요합니다. 이러한 복잡성은 클라이언트의 낮은 채택률로 이어졌습니다.
- **낮은 채택률**: [기능 지원 매트릭스][feature-matrix]에 따르면 이 기능이 2024년 11월 명세부터 제공되었음에도 샘플링을 지원하는 클라이언트는 적습니다.
- **직접적인 대안**: LLM 기능이 필요한 서버는 LLM 제공자 API와 직접 통합할 수 있으며, 이 경우 모델 선택, 매개변수, 스트리밍을 완전히 제어할 수 있습니다.

### 로깅

로깅을 사용하면 서버가 프로토콜을 통해 구조화된 로그 메시지를 클라이언트로 보낼 수 있습니다.

- **겹치는 인프라**: 표준 로깅 메커니즘(stdio 트랜스포트의 stderr, 구조화된 관측 가능성을 위한 OpenTelemetry)은 성숙하고 널리 채택되어 있으며, 애플리케이션 프로토콜 채널보다 로깅에 더 적합합니다.
- **복잡성에 비해 낮은 가치**: 로그 메시지 타입, 심각도 수준, `logging/setLevel` 요청을 코어 명세에 추가하면 모든 클라이언트와 서버의 구현 표면이 늘어납니다.

[discussion-2536]: https://github.com/modelcontextprotocol/modelcontextprotocol/discussions/2536
[feature-matrix]: https://modelcontextprotocol.io/clients#feature-support-matrix

## 명세

### 변경 개요

1. 스키마에서 사용 중단된 기능에 `@deprecated` 어노테이션을 표시합니다.
2. 기능 문서 페이지에 사용 중단 공지를 추가합니다.
3. 사용 중단 기간에는 전송 수준의 프로토콜 변경이 없습니다.

### 스키마 변경

`schema/draft/schema.ts`의 다음 항목에 `@deprecated` JSDoc 어노테이션을 추가합니다. 타입, 인터페이스, 유니언 멤버는 제거하지 않습니다.

#### 사용 중단된 지원 기능

| 지원 기능 | 위치 |
| --- | --- |
| `ClientCapabilities.roots` | 루트 나열을 위한 클라이언트 지원 기능 |
| `ClientCapabilities.sampling` | LLM 샘플링을 위한 클라이언트 지원 기능 |
| `ClientCapabilities.tasks.requests.sampling` | 태스크로 보강된 샘플링 하위 지원 기능 |
| `ServerCapabilities.logging` | 로그 메시지를 위한 서버 지원 기능 |

#### 사용 중단된 타입: 루트

| 타입 | 설명 |
| --- | --- |
| `Root` | 루트 디렉터리 또는 파일을 나타냅니다 |
| `ListRootsRequest` | `roots/list`에 대한 서버에서 클라이언트로의 요청 |
| `ListRootsResult` | 루트 배열이 담긴 결과 |
| `ListRootsResultResponse` | JSON-RPC 응답 래퍼 |
| `RootsListChangedNotification` | 루트가 변경될 때의 클라이언트 알림 |

#### 사용 중단된 타입: 샘플링

| 타입 | 설명 |
| --- | --- |
| `CreateMessageRequestParams` | `sampling/createMessage`의 매개변수 |
| `CreateMessageRequest` | 샘플링을 위한 서버에서 클라이언트로의 요청 |
| `CreateMessageResult` | 샘플링 요청의 결과 |
| `CreateMessageResultResponse` | JSON-RPC 응답 래퍼 |
| `SamplingMessage` | 샘플링 대화의 메시지 |
| `SamplingMessageContentBlock` | 샘플링 메시지용 콘텐츠 블록 유니언 |
| `ToolChoice` | 샘플링 중 모델의 도구 선택을 제어합니다 |
| `ToolUseContent` | 샘플링 메시지의 도구 사용 콘텐츠 블록 |
| `ToolResultContent` | 샘플링 메시지의 도구 결과 콘텐츠 블록 |
| `ModelPreferences` | 모델 선택에 대한 서버의 선호 사항 |
| `ModelHint` | 모델 선택을 위한 힌트 |

#### 사용 중단된 타입: 로깅

| 타입 | 설명 |
| --- | --- |
| `LoggingLevel` | Syslog 심각도 수준 열거형 |
| `SetLevelRequestParams` | `logging/setLevel`의 매개변수 |
| `SetLevelRequest` | 수준을 설정하는 클라이언트에서 서버로의 요청 |
| `SetLevelResultResponse` | JSON-RPC 응답 래퍼 |
| `LoggingMessageNotificationParams` | 로그 메시지 알림의 매개변수 |
| `LoggingMessageNotification` | 서버에서 클라이언트로의 로그 메시지 |

#### 어노테이션 형식

사용 중단된 각 항목에는 간단한 설명이 있는 JSDoc `@deprecated` 태그를 붙여야 합니다(SHOULD).

```typescript
/**
 * Present if the client supports listing roots.
 *
 * @deprecated Deprecated as of this specification version. Will be included
 * in all versions released within one year, then may be removed.
 */
roots?: {
  listChanged?: boolean;
};
```

#### 유니언 타입

다음 유니언 타입은 사용 중단된 타입을 참조하지만 사용 중단 기간에는 수정해서는 안 됩니다(MUST NOT). 사용 중단된 타입이 제거될 때 갱신됩니다.

- `ClientNotification` (`RootsListChangedNotification` 포함)
- `ClientResult` (`CreateMessageResult`, `ListRootsResult` 포함)
- `ServerRequest` (`CreateMessageRequest`, `ListRootsRequest` 포함)
- `ServerNotification` (`LoggingMessageNotification` 포함)

### 문서 변경

각 기능의 문서 페이지 맨 위, 제목 다음에 사용 중단 경고 블록을 추가합니다.

**`docs/specification/draft/client/roots.mdx`:**

```mdx
<Warning>
**Deprecated**: The Roots feature is deprecated as of this specification
version. It will remain fully functional in all specification versions released
within one year of the <YYYY-MM-DD> release. Each of those versions will
continue to support it for one year after its own release.
</Warning>
```

**`docs/specification/draft/client/sampling.mdx`:**

```mdx
<Warning>
**Deprecated**: The Sampling feature is deprecated as of this specification
version. It will remain fully functional in all specification versions released
within one year of the <YYYY-MM-DD> release. Each of those versions will
continue to support it for one year after its own release.
</Warning>
```

**`docs/specification/draft/server/utilities/logging.mdx`:**

```mdx
<Warning>
**Deprecated**: The Logging feature is deprecated as of this specification
version. It will remain fully functional in all specification versions released
within one year of the <YYYY-MM-DD> release. Each of those versions will
continue to support it for one year after its own release.
</Warning>
```

### 지원 기능 협상

사용 중단 기간에 지원 기능 협상은 **바뀌지 않습니다**.

- 사용 중단된 기능을 지원하는 클라이언트와 서버는 해당 지원 기능을 계속 선언해야 합니다(SHOULD).
- 사용 중단된 지원 기능을 만난 구현은 여전히 반드시 이를 올바르게 처리해야 합니다(MUST).
- 구현은 사용 중단된 지원 기능이 협상될 때 (예를 들어 로그나 개발자 도구에) 경고를 내보내야 합니다(SHOULD).
- 새 구현은 기존 상대방과의 하위 호환성에 필요하지 않다면 사용 중단된 기능에 대한 지원을 추가하지 않아야 합니다(SHOULD NOT).

### 일정

- **사용 중단**: 다음 명세 릴리스에서(현재 2026년 6월로 계획됨).
- **후속 릴리스에 포함**: 이 버전의 릴리스로부터 1년 이내에 릴리스되는 모든 명세 버전은 반드시 이 기능들을 사용 중단 상태로 계속 포함해야 합니다(MUST).
- **버전별 지원**: 이 기능들을 포함하는 각 버전은 별도의 SEP에서 제안된 버전당 1년 지원 정책에 따라 그 버전의 릴리스 후 1년 동안 이를 지원합니다.
- **제거**: 이 버전의 릴리스로부터 1년이 지난 뒤에 릴리스되는 명세 버전은 이 기능들을 완전히 제거할 수 있습니다(MAY).

## 근거

### 왜 확장으로 옮기지 않고 사용 중단하는가?

이 기능들은 이미 많은 클라이언트와 서버에 구현되어 있습니다. 확장 메커니즘(SEP-2133)은 확장이 제공되지 않는 한 구현이 그 확장이 없는 것처럼 동작해야 한다고 명시합니다. 기존 SDK에, 특히 여러 프로토콜 버전에 걸쳐 이 로직을 소급 적용하는 것은 복잡하고 오류가 발생하기 쉽습니다. 사용 중단 후 제거하는 방식은 혼란이 더 적습니다. 구현은 전환 기간에 기능을 그대로 계속 사용하다가, 기능이 제거되면 사용을 멈추기만 하면 됩니다.

### 왜 즉시 제거하지 않고 사용 중단하는가?

이 기능들은 채택률이 낮지만 여전히 사용되고 있습니다. 즉시 제거하면 사용자, 클라이언트 및 서버 소유자, SDK 개발자에게 불필요한 변동과 혼란을 일으킬 것입니다. 사용 중단 기간은 생태계가 자신의 속도로 마이그레이션할 시간을 주어 이러한 영향을 최소화합니다.

### 왜 하필 이 세 기능인가?

이들은 코어 기여자 회의에서 복잡성 대비 채택률이 가장 낮은 기능으로 확인되었습니다. 각각 프로토콜 바깥에 실행 가능한 대안이 있으며, 어느 것도 MCP를 정의하는 핵심적인 리소스/도구/프롬프트 상호작용 모델에 필수적이지 않습니다. [토론 #2536][discussion-2536]을 참고하세요.

## 하위 호환성

사용 중단 기간에는 **하위 호환성 문제가 없습니다**. 사용 중단된 모든 기능은 계속 똑같이 동작합니다. 전송 수준의 변경은 도입되지 않습니다.

제거 후(이 버전으로부터 1년이 지난 뒤에 릴리스되는 명세 버전에서)에는 다음과 같습니다.

- 이 기능들을 포함하는 이전 프로토콜 버전을 협상하는 구현은 그 버전의 스키마를 통해 여전히 이 기능들에 접근할 수 있습니다.
- 이 기능들을 제거한 버전을 협상하는 구현은 더 이상 이 기능들에 접근할 수 없습니다.

## 보안 영향

이 기능들을 사용 중단하면 보안에 **순긍정적인** 효과가 있습니다.

- **샘플링**은 셋 중 보안에 가장 민감합니다. 서버가 클라이언트를 통해 LLM 완성을 요청할 수 있게 하므로, 프롬프트 인젝션과 데이터 유출의 공격 표면이 생깁니다. 이를 제거하면 이 위험이 줄어듭니다.
- **루트**는 클라이언트의 파일 시스템에 관한 정보를 서버에 노출합니다. 이를 제거하면 서버가 루트 정보를 사용하여 디렉터리 순회를 시도하거나 의도된 경계 밖의 파일에 접근할 위험이 줄어듭니다.
- **로깅**은 보안 영향이 미미하지만, 이를 제거하면 프로토콜 표면 영역이 단순해집니다.

사용 중단으로 인해 새로 생기는 보안 문제는 없습니다.

## 참조 구현

참조 구현은 필요하지 않습니다. 이 SEP은 기존 기능을 사용 중단으로 표시할 뿐이며, 새로운 프로토콜 동작은 도입되지 않습니다.
