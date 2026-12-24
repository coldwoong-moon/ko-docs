<!-- 원문: https://docs.langchain.com/oss/python/langchain/frontend/headless-tools | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 헤드리스 도구

헤드리스 도구 구현으로 클라이언트에서 브라우저 및 기기 API를 실행합니다

헤드리스 도구를 사용하면 실제 실행이 서버가 아니라 사용자의 앱에서 이루어져야 하는 도구를
에이전트가 호출할 수 있습니다. 에이전트는 여전히 일반적인 도구 스키마를 보지만, 구현은
IndexedDB, 위치 정보, 클립보드, 캔버스, 파일 선택기 같은 브라우저 API에 접근할 수 있는
프런트엔드에 있습니다.

이 패턴은 데이터가 기기에 로컬로 남아 있어야 할 때 특히 유용합니다. 이 페이지의 플레이그라운드
예제는 IndexedDB를 사용하는 작은 브라우저 메모리 툴킷과, 완전히 클라이언트에서 실행되는
위치 정보 도구를 사용합니다.

[대화형 예제(원문 페이지): headless-tools](https://docs.langchain.com/oss/python/langchain/frontend/headless-tools)

## 헤드리스 도구의 작동 방식

개략적으로 헤드리스 도구는 도구 스키마를 브라우저 전용 구현과 분리합니다.

1. `interrupt()`를 즉시 호출해 실행을 프런트엔드로 미루는 도구를 에이전트에 등록합니다.
2. 프런트엔드 정의에 같은 도구 이름과 인수 필드를 똑같이 만듭니다.
3. 프런트엔드에서 `.implement(...)`로 대응하는 도구를 구현하고
    `useStream({ tools: [...] })`에 전달합니다.
4. 에이전트가 대응하는 도구를 호출하면 클라이언트가 동작을 처리하고 도구 결과로 중단된
    실행을 재개합니다.

## 에이전트에 도구 등록하기

플레이그라운드는 같은 패턴을 따르는 소수의 클라이언트 측 도구를 정의합니다. 에이전트는 도구
스키마를 노출하고, 프런트엔드가 실제 실행을 처리합니다.

서버에 `interrupt()`를 즉시 호출하는 일반 도구를 정의한 다음, 프런트엔드 `tools.ts` 파일에
같은 도구 이름과 인수 필드를 똑같이 만듭니다.

```python title="agent.py"
from typing import Any

from langchain.agents import create_agent
from langchain.tools import ToolRuntime, tool
from langgraph.checkpoint.memory import MemorySaver
from langgraph.types import interrupt
from pydantic import BaseModel

class MemoryPutInput(BaseModel):
    key: str
    value: Any

class MemoryGetInput(BaseModel):
    key: str

class GeolocationGetInput(BaseModel):
    save: bool = True

def _interrupt_for_client(
    tool_name: str,
    args: dict[str, Any],
    runtime: ToolRuntime,
) -> Any:
    return interrupt({
        "type": "tool",
        "tool_call": {
            "id": runtime.tool_call_id,
            "name": tool_name,
            "args": args,
        },
    })

@tool(
    "memory_put",
    description="Store a memory in the user's browser.",
    args_schema=MemoryPutInput,
)
def memory_put(key: str, value: Any, runtime: ToolRuntime) -> Any:
    return _interrupt_for_client(
        "memory_put",
        {"key": key, "value": value},
        runtime,
    )

@tool(
    "memory_get",
    description="Look up a memory stored in the user's browser.",
    args_schema=MemoryGetInput,
)
def memory_get(key: str, runtime: ToolRuntime) -> Any:
    return _interrupt_for_client("memory_get", {"key": key}, runtime)

@tool(
    "geolocation_get",
    description="Get the user's current location from the browser.",
    args_schema=GeolocationGetInput,
)
def geolocation_get(runtime: ToolRuntime, save: bool = True) -> Any:
    return _interrupt_for_client(
        "geolocation_get",
        {"save": save},
        runtime,
    )

agent = create_agent(
    model="openai:gpt-6.1-sol",
    tools=[memory_put, memory_get, geolocation_get],
    checkpointer=MemorySaver(),
)
```

각 도구는 프런트엔드가 처리할 수 있는 구조화된 페이로드로 중단한 다음, 실행이 재개될 때
제공된 값을 반환합니다. 프런트엔드가 구현을 연결할 수 있도록 클라이언트에 같은 도구 이름과
스키마를 똑같이 만드세요.

```ts title="tools.ts"
import * as z from "zod";
import { tool } from "langchain";

// Mirror the Python tool names and schemas on the client.
export const memoryPut = tool({
  name: "memory_put",
  description: "Store a memory in the user's browser.",
  schema: z.object({
    key: z.string(),
    value: z.unknown(),
  }),
});

export const memoryGet = tool({
  name: "memory_get",
  description: "Look up a memory stored in the user's browser.",
  schema: z.object({
    key: z.string(),
  }),
});

export const geolocationGet = tool({
  name: "geolocation_get",
  description: "Get the user's current location from the browser.",
  schema: z.object({
    save: z.boolean().optional(),
  }),
});
```

## 브라우저 동작 구현하기

클라이언트 전용 동작을 별도의 모듈에 두고 `.implement(...)`로 연결합니다. 실제
플레이그라운드에는 검색, 목록 조회, 만료, 삭제 작업이 있는 더 완전한 IndexedDB 저장소가
포함되어 있습니다. 다음 예제는 같은 형태를 더 개략적으로 보여 줍니다.

```ts title="impl.ts"
import {
  geolocationGet as geolocationGetDefinition,
  memoryGet as memoryGetDefinition,
  memoryPut as memoryPutDefinition,
} from "./tools";

async function saveMemory(key: string, value: unknown) {
  localStorage.setItem(`agent-memory:${key}`, JSON.stringify(value));
}

async function getMemory(key: string) {
  const value = localStorage.getItem(`agent-memory:${key}`);
  return value ? JSON.parse(value) : null;
}

export const memoryPut = memoryPutDefinition.implement(async ({ key, value }) => {
  await saveMemory(key, value);
  return { success: true, key };
});

export const memoryGet = memoryGetDefinition.implement(async ({ key }) => {
  const value = await getMemory(key);
  return value === null ? { found: false, key } : { found: true, key, value };
});

export const geolocationGet = geolocationGetDefinition.implement(
  async ({ save = true }) => {
    const position = await new Promise<GeolocationPosition>((resolve, reject) =>
      navigator.geolocation.getCurrentPosition(resolve, reject),
    );

    const location = {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      accuracy: position.coords.accuracy,
    };

    if (save) {
      await saveMemory("user_location", location);
    }

    return location;
  },
);
```

## 구현을 `useStream`에 연결하기

구현한 도구를 `useStream`에 전달합니다. 에이전트가 대응하는 도구 호출을 내보내면 훅이
클라이언트 구현을 실행하고 실행을 재개해 줍니다.

에이전트의 상태 스키마와 일치하는 TypeScript 인터페이스를 정의하고 `useStream`에 타입
매개변수로 전달하면 상태 값에 타입 안전하게 접근할 수 있습니다.

```ts title="types.ts"
export interface AgentState {
  messages: BaseMessage[];
}
```

```tsx
import { useStream } from "@langchain/react";

import { geolocationGet, memoryGet, memoryPut } from "./impl";
import type { AgentState } from "./types";

const AGENT_URL = "http://localhost:2024";

export function Chat() {
  const stream = useStream<AgentState>({
    apiUrl: AGENT_URL,
    assistantId: "headless_tools",
    tools: [memoryPut, memoryGet, geolocationGet],
  });

  return <ChatView messages={stream.messages} toolCalls={stream.toolCalls} />;
}
```

## 도구 활동을 인라인으로 렌더링하기

플레이그라운드는 각 메모리 작업이나 위치 정보 작업을 자체 카드로 렌더링하고 입력창 근처에
작은 메모리 통계 패널을 유지합니다. 핵심 단계는 `stream.toolCalls`의 각 항목을 그것을
일으킨 AI 메시지와 연결하는 것입니다.

```tsx
import type { AIMessage } from "langchain";
import type { AssembledToolCall } from "@langchain/react";

function Message({
  message,
  toolCalls,
}: {
  message: AIMessage;
  toolCalls: AssembledToolCall[];
}) {
  const messageToolCalls = toolCalls.filter((tc) =>
    message.tool_calls?.some((call) => call.id === tc.callId),
  );

  return (
    <div>
      {message.text && <p>{message.text}</p>}
      {messageToolCalls.map((tc) => (
        <HeadlessToolCard key={tc.callId} toolCall={tc} />
      ))}
    </div>
  );
}
```

이는 각 도구 결과를 원시 JSON 대신 특화된 카드로 렌더링할 수 있는
[도구 호출](tool-calling.md)의 더 풍부한 UI 패턴과 특히 잘 어울립니다.

## 사용 사례

작업이 클라이언트에만 있는 API나 데이터에 의존할 때 헤드리스 도구를 사용하세요.

- IndexedDB나 `localStorage`의 로컬 메모리
- 위치 정보, 클립보드, 카메라, 파일 선택기 같은 기기 API
- 캔버스, 오디오, 기타 브라우저 전용 렌더링 프리미티브
- 사용자의 기기에 남아 있어야 하는 개인정보에 민감한 데이터
- 메모리에 있는 프런트엔드 상태에 직접 접근해야 하는 UI 동작

## 모범 사례

- 도구를 작고 타입이 지정된 상태로 유지하세요. "임의의 브라우저 코드를 실행하는" 범용
    도구 하나보다 범위가 좁은 도구 여러 개가 좋습니다.
- JSON으로 직렬화할 수 있는 결과를 반환하세요. DOM 노드, 파일 핸들, 기타 직렬화할 수 없는
    브라우저 객체를 반환하려 하지 마세요.
- 정의는 공유하고 구현은 분리하세요. 에이전트와 클라이언트는 도구 이름과 스키마에
    합의해야 하지만, 브라우저 API는 클라이언트만 불러와야 합니다.
- 도구 상태를 UI에 드러내세요. `stream.toolCalls`와 `onTool`을 사용해 대기 중, 성공,
    오류 상태를 보여 주세요.
- 필요하면 검토를 추가하세요. 민감한 클라이언트 측 동작에는 이 패턴을
    [휴먼 인 더 루프](human-in-the-loop.md)와 함께 사용하세요.
