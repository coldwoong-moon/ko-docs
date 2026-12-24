<!-- 원문: https://docs.langchain.com/oss/python/langgraph/frontend/custom-stream-channels | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# 사용자 지정 스트림 채널

사용자 지정 서버 측 데이터를 프런트엔드로 스트리밍하고 useChannel과 useChannelEffect로 읽습니다

LangGraph 에이전트는 메시지와 도구 호출 이외의 것도 스트리밍합니다. 노드나 도구는 그래프의 스트림 라이터로 자체 구조화된 데이터를 쓸 수 있으며, 이 데이터는 `custom` 스트림 모드로 스트리밍됩니다. 프런트엔드는 두 가지 셀렉터 훅으로 이 이벤트를 읽습니다. [`useChannel`](https://reference.langchain.com/javascript/langchain-react/useChannel)은 렌더링할 이벤트의 버퍼를 유지하고, `useChannelEffect`는 이벤트마다 함수를 호출합니다.

아래 예제는 고객 지원 에이전트입니다. 이 에이전트의 도구는 결과를 반환하기 전에 PII(이메일, 전화번호, SSN, 카드 번호, IP 주소)를 가리므로 모델도 브라우저도 이를 보지 못합니다. 각 도구는 제거한 내용을 사용자 지정 스트림에 쓰고, 사이드 패널은 누적 개수를 실시간으로 렌더링합니다.

[대화형 예제(원문 페이지): custom-stream-channel](https://docs.langchain.com/oss/python/langgraph/frontend/custom-stream-channels)

## 사용자 지정 데이터의 흐름

사용자 지정 데이터에는 양쪽 끝이 있습니다. 서버에서는 노드나 도구가 JSON으로 직렬화할 수 있는 값을 그래프의 스트림 라이터에 전달합니다. 클라이언트에서는 `useChannel`과 `useChannelEffect`가 각 값을 `custom` 채널의 이벤트로 받습니다. 스트림 라이터에 대한 자세한 내용은 [사용자 지정 데이터](../streaming.md#custom-data)를 참고하세요.

이 예제에서는 `redact` 도우미가 도구의 결과에서 정보를 가리고 제거한 내용을 씁니다.

```python
import re
import time

from langchain.agents import create_agent
from langchain.tools import tool
from langgraph.config import get_stream_writer

PII_RULES = (
    (
        "email",
        re.compile(r"\b[A-Za-z0-9._%+-]+@([A-Za-z0-9.-]+\.[A-Za-z]{2,})\b"),
        r"[REDACTED_EMAIL]@\1",
    ),
    ("ssn", re.compile(r"\b\d{3}-\d{2}-\d{4}\b"), "[REDACTED_SSN]"),
    # Phone, card, and IP address rules follow the same shape.
)

CUSTOMERS = {
    "CUST-1042": "Jordan Ellis\nEmail: jordan.ellis@acme-retail.io\nSSN: 521-44-8821",
}

def redact(tool_name: str, text: str) -> str:
    delta: dict[str, int] = {}
    for pii_type, pattern, replacement in PII_RULES:
        text, found = pattern.subn(replacement, text)
        if found:
            delta[pii_type] = found
    if delta:
        get_stream_writer()(
            {
                "kind": "redaction-stats",
                "tool": tool_name,
                "at": int(time.time() * 1000),
                "delta": delta,
            }
        )
    return text

@tool
async def lookup_customer(customer_id: str) -> dict:
    """Fetch a customer profile by ID (contact, billing card, SSN, IP)."""
    record = CUSTOMERS.get(customer_id.upper(), "")
    return {"customer_id": customer_id, "record": redact("lookup_customer", record)}

agent = create_agent(
    model="anthropic:claude-haiku-4-5",
    tools=[lookup_customer],
)
```

!!! note

    3.11보다 이전 버전의 Python에서는 비동기 코드에서 `get_stream_writer()`가 작동하지 않습니다. 해결 방법은 [사용자 지정 데이터](../streaming.md#custom-data)를 참고하세요.

미리보기의 에이전트에는 청구 이력, 지원 티켓, 같은 이메일 도메인의 계정을 위한 도구가 세 개 더 있습니다. 각 도구는 같은 방식으로 결과를 가립니다.

페이로드는 도구가 쓰는 그대로입니다. 아래 클라이언트 예제는 다음 형태를 읽습니다.

```ts
type PiiType = "email" | "phone" | "ssn" | "credit_card" | "ip_address";

type RedactionStatsEvent = {
  kind: "redaction-stats";
  tool: string;
  at: number;
  delta: Partial<Record<PiiType, number>>;
};
```

## `useStream` 설정하기

평소처럼 [`useStream`](https://reference.langchain.com/javascript/langchain-react/index/useStream)을 연결하고 같은 컴포넌트에서 채널 훅을 호출합니다. 채널 훅은 마운트된 시점부터 이벤트를 받으므로, `useStream` 옆에 있는 훅은 각 실행을 처음부터 봅니다.

!!! info

    코드 예제는 타입 안전한 스트림 상태를 위해 `useStream<typeof myAgent>`를 사용합니다. [Python](https://docs.langchain.com/oss/python/langchain/frontend/overview#type-inference) 또는 [JavaScript](https://docs.langchain.com/oss/javascript/langchain/frontend/overview#type-inference) 백엔드의 타입 추론을 참고하세요.

```tsx
import { useMemo, useState } from "react";
import { useChannel, useChannelEffect, useStream } from "@langchain/react";

const AGENT_URL = "http://localhost:2024";

export function RedactionChat() {
  const stream = useStream<typeof myAgent>({
    apiUrl: AGENT_URL,
    assistantId: "custom_stream_channel",
  });

  const customEvents = useChannel(stream, ["custom"]);
  const statsEvents = useMemo(
    () => customEvents.flatMap((event) => redactionStatsOf(event) ?? []),
    [customEvents],
  );

  const [latest, setLatest] = useState<RedactionStatsEvent>();
  useChannelEffect(stream, ["custom"], {
    onEvent: (event) => {
      const stats = redactionStatsOf(event);
      if (stats) setLatest(stats);
    },
  });

  return <RedactionStatsPanel events={statsEvents} latest={latest} />;
}
```

## `useChannel`로 이벤트 버퍼링하기

`useChannel(stream, channels)`는 훅이 마운트된 이후의 `channels` 이벤트를 오래된 순서로 반환합니다. 이벤트 로그나 감사 추적처럼 값 하나가 아니라 이력을 렌더링할 때 사용하세요.

각 이벤트의 형태는 `{ method, params: { namespace, timestamp, data } }`입니다. `custom` 채널에서 `params.data`는 `{ payload }`이며, `payload`는 도구가 쓴 값입니다. 직접 풀어서 사용하세요.

```ts
import type { Event } from "@langchain/react";

function redactionStatsOf(event: Event): RedactionStatsEvent | undefined {
  if (event.method !== "custom") return undefined;
  const payload = event.params.data.payload as Partial<RedactionStatsEvent> | null;
  return payload?.kind === "redaction-stats"
    ? (payload as RedactionStatsEvent)
    : undefined;
}
```

버퍼는 스레드의 실행들에 걸쳐 이벤트를 유지합니다. 스트림이 다른 스레드로 이동하면 이벤트를 버립니다. 훅이 마운트되기 전에 쓴 이벤트는 재생되지 않으므로 페이지를 불러올 때는 비어 있습니다. 버퍼 크기를 제한하려면 옵션 인수에 `bufferSize`를 전달합니다.

```ts
const customEvents = useChannel(
  stream,
  ["custom"],
  undefined, // target: the main conversation
  { bufferSize: 200 },
);
```

| 옵션 | 기본값 | 효과 |
| --- | --- | --- |
| `bufferSize` | `4096` | 버퍼에 보관하는 이벤트의 최대 개수. 한도에 도달하면 가장 오래된 이벤트부터 버립니다. |

훅은 대상의 네임스페이스에 있는 이벤트를 받습니다. 서브그래프나 서브에이전트가 쓰는 내용을 읽으려면 그 발견 스냅숏을 대상으로 전달하세요. 네임스페이스 지정은 [그래프 실행](graph-execution.md)을 참고하세요.

## `useChannelEffect`로 이벤트마다 반응하기

`useChannelEffect`는 이벤트마다 `onEvent`를 한 번 호출하며, 그 자체로는 컴포넌트를 다시 렌더링하지 않습니다. 최신 페이로드만 상태에 유지하거나, 분석이나 로깅 같은 부수 효과에 사용하세요.

```tsx
import { useState } from "react";
import { useChannelEffect } from "@langchain/react";

const [latest, setLatest] = useState<RedactionStatsEvent>();

useChannelEffect(stream, ["custom"], {
  onEvent: (event) => {
    const stats = redactionStatsOf(event);
    if (stats) setLatest(stats);
  },
});
```

| 옵션 | 기본값 | 효과 |
| --- | --- | --- |
| `onEvent` | | 필수. 훅이 마운트된 시점부터 각 이벤트로 호출됩니다. |
| `onError` | | `onEvent`가 예외를 던지면 호출됩니다. 없으면 오류가 로깅됩니다. |
| `target` | 주 대화 | 서브에이전트, 서브그래프, 네임스페이스. |
| `enabled` | `true` | 전달을 일시 정지하려면 `false`로 설정합니다. |

훅은 최신 렌더의 `onEvent`와 `onError`를 읽으므로 인라인 함수를 사용해도 괜찮으며 다시 구독하지 않습니다.

## `useChannel`과 `useChannelEffect` 중에서 선택하기

둘 다 같은 `custom` 채널을 읽지만 제공하는 것이 다릅니다.

| | `useChannel` | `useChannelEffect` |
| --- | --- | --- |
| **반환** | 버퍼링된 이벤트(`Event[]`) | 없음. 이벤트마다 `onEvent`를 호출합니다. |
| **다시 렌더링** | 모든 이벤트에서 | `onEvent`가 상태를 설정할 때만 |
| **사용 시점** | 로그처럼 이력을 렌더링할 때 | 최신 값을 유지하거나 이벤트를 다른 곳으로 보낼 때 |
| **옵션** | `bufferSize` | `onEvent`, `onError`, `target`, `enabled` |

미리보기에서 사용하는 일반적인 패턴은 같은 채널에서 둘을 결합합니다. `useChannel`은 스레드 전체의 모든 업데이트를 담은 스크롤 이벤트 로그를 뒷받침하고, `useChannelEffect`는 실시간 요약을 위해 최신 이벤트를 유지합니다.

!!! note

    메시지, 도구 호출, 상태 값에는 `useMessages`, `useToolCalls`, `useValues`를 우선하세요. 이들은 타입이 지정되고 조립된 값을 반환합니다. 채널 훅은 원시 이벤트로만 도착하는 데이터에 사용하세요.

## 사용 사례

사용자 지정 스트림 데이터는 메시지, 도구 호출, 그래프 상태에 깔끔하게 대응하지 않는 모든 서버 측 신호에 알맞습니다.

- **규정 준수와 가림 통계**: 위 예제처럼 가린 PII, 차단된 콘텐츠, 정책 적중의 개수.
- **진행 상황 보고**: 오래 실행되는 도구가 내보내는 완료 비율이나 단계 레이블.
- **실시간 지표**: 실행 중에 누적되는 토큰 사용량, 지연 시간, 비용.
- **출처와 인용**: 에이전트가 답변의 근거를 마련하는 동안 사이드 패널로 보내는 검색된 문서.
- **도메인 이벤트**: 메시지 기록을 바꾸지 않고 백엔드가 보여 주려는 모든 구조화된 업데이트.

## 관련 문서

- [개요](overview.md): LangGraph 프런트엔드 스트림 API와 아키텍처.
- [그래프 실행](graph-execution.md): 여러 노드 파이프라인을 위한 네임스페이스 범위의 셀렉터.
- [스트리밍](../streaming.md#custom-data): 노드와 도구에서 사용자 지정 데이터 쓰기.
