<!-- 원문: https://docs.langchain.com/oss/python/langchain/frontend/tool-calling | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 도구 호출

에이전트 도구 호출을 풍부하고 타입 안전한 UI 카드로 표시합니다

에이전트는 날씨 API, 계산기, 웹 검색, 데이터베이스 쿼리 등 외부 도구를 호출할 수 있습니다.
결과는 원시 JSON입니다. 이 패턴은 에이전트의 모든 도구 호출에 대해 로딩 상태와 오류 처리를
갖춘 구조화되고 타입 안전한 UI 카드를 렌더링하는 방법을
보여 줍니다.

[대화형 예제(원문 페이지): tool-calling](https://docs.langchain.com/oss/python/langchain/frontend/tool-calling)

## 도구 호출의 작동 방식

LangGraph 에이전트는 외부 데이터가 필요하다고 판단하면 AI 메시지의 일부로 하나 이상의
**도구 호출**을 내보냅니다. 각 도구 호출에는 다음이 포함됩니다.

- **name**: 호출되는 도구(예: `"get_weather"`, `"calculator"`)
- **args**: 도구에 전달되는 구조화된 인수
- **id**: 호출을 결과와 연결하는 고유 식별자

에이전트 런타임이 도구를 실행하고, 결과는 `ToolMessage`로 돌아옵니다. [`useStream`](https://reference.langchain.com/javascript/langchain-react/index/useStream) 훅은
이 모든 것을 바로 렌더링할 수 있는 하나의 `toolCalls` 배열로
통합합니다.

## `useStream` 설정하기

첫 단계는 [`useStream`](https://reference.langchain.com/javascript/langchain-react/index/useStream)을 에이전트 백엔드에 연결하는 것입니다. 훅은 에이전트가
스트리밍하는 동안 실시간으로 업데이트되는 `toolCalls` 배열을 포함한 반응형 상태를
반환합니다.

!!! info

    코드 예제는 타입 안전한 스트림 상태를 위해 `useStream<typeof myAgent>`를 사용합니다. [Python](overview.md#type-inference) 또는 [JavaScript](https://docs.langchain.com/oss/javascript/langchain/frontend/overview#type-inference) 백엔드의 타입 추론을 참고하세요.

```tsx
import { useStream } from "@langchain/react";
import { AIMessage } from "langchain";

const AGENT_URL = "http://localhost:2024";

export function Chat() {
  const stream = useStream<typeof myAgent>({
    apiUrl: AGENT_URL,
    assistantId: "tool_calling",
  });

  return (
    <div>
      {stream.messages.map((msg) =>
        AIMessage.isInstance(msg) ? (
          <Message key={msg.id} message={msg} toolCalls={stream.toolCalls} />
        ) : (
          <p key={msg.id}>{msg.text}</p>
        ),
      )}
    </div>
  );
}
```

## AssembledToolCall 타입

`toolCalls` 배열의 각 항목은 `AssembledToolCall` 객체입니다.

```ts
interface AssembledToolCall<
  TName extends string = string,
  TInput = unknown,
  TOutput = unknown,
> {
  name: TName;
  callId: string;
  id: string;
  namespace: string[];
  input: TInput;
  args: TInput;
  output: TOutput | null;
  status: "running" | "finished" | "error" | "incomplete";
  error: string | undefined;
}
```

| 속성 | 설명 |
| --- | --- |
| `name` | 도구의 이름(예: `"get_weather"`) |
| `callId` | AI 메시지의 `tool_calls` 항목과 일치하는 고유 ID |
| `id` | `callId`의 별칭으로, 메시지 수준의 도구 호출과 일치 |
| `namespace` | 도구 호출이 내보내진 네임스페이스 |
| `input` | 에이전트가 도구에 전달한 구조화된 인수 |
| `args` | `input`의 별칭으로, 메시지 수준의 도구 호출과 일치 |
| `output` | 호출이 성공한 뒤의 도구 출력. 실행 중이거나 오류가 발생한 뒤에는 `null` |
| `status` | 수명 주기 상태: `"running"`, `"finished"`, `"error"`, `"incomplete"` |
| `error` | 도구 호출이 실패했을 때의 오류 세부 정보 |

결과가 없고 결과를 스트리밍하는 실행도 없으면 호출은 `"incomplete"`입니다. 실행이 중지되었거나,
실패했거나, 인터럽트를 기다리는 경우입니다. 승인을 기다리는 호출과 실행이 끝난 호출을
구별하려면 `stream.interrupt`를 확인하세요. 호출을 재개하는 실행이 시작되면 다시
`"running"`이 됩니다.

## 메시지별로 도구 호출 필터링하기

AI 메시지는 여러 도구 호출을 일으킬 수 있고, 채팅에는 AI 메시지가 많을 수 있습니다. 각 메시지
아래에 알맞은 도구 카드를 렌더링하려면 `callId`를 메시지의 `tool_calls` 배열과 대조해
필터링합니다.

```tsx
function Message({
  message,
  toolCalls,
}: {
  message: AIMessage;
  toolCalls: AssembledToolCall[];
}) {
  const messageToolCalls = toolCalls.filter((tc) =>
    message.tool_calls?.find((t) => t.id === tc.callId)
  );

  return (
    <div>
      <p>{message.text}</p>
      {messageToolCalls.map((tc) => (
        <ToolCard key={tc.callId} toolCall={tc} />
      ))}
    </div>
  );
}
```

## 특화된 도구 카드 만들기

원시 JSON을 그대로 보여 주지 말고 각 도구를 위한 전용 UI 컴포넌트를 만드세요. `name`을 사용해
알맞은 카드를 선택합니다. `input`과 `output`의 타입은 `unknown`이므로 카드가 기대하는 타입으로
캐스팅하세요.

```tsx
function ToolCard({ toolCall }: { toolCall: AssembledToolCall }) {
  if (toolCall.status === "running") {
    return <LoadingCard name={toolCall.name} />;
  }

  if (toolCall.status === "error") {
    return <ErrorCard name={toolCall.name} error={toolCall.error} />;
  }

  if (toolCall.status === "incomplete") {
    return <IncompleteCard name={toolCall.name} />;
  }

  switch (toolCall.name) {
    case "get_weather":
      return (
        <WeatherCard
          input={toolCall.input as WeatherInput}
          output={toolCall.output as WeatherOutput}
        />
      );
    case "calculator":
      return (
        <CalculatorCard input={toolCall.input} output={toolCall.output} />
      );
    case "web_search":
      return <SearchCard input={toolCall.input} output={toolCall.output} />;
    default:
      return <GenericToolCard toolCall={toolCall} />;
  }
}
```

### 날씨 카드 예제

```tsx
type WeatherInput = { location: string };
type WeatherOutput = { temperature: number; condition: string };

function WeatherCard({
  input,
  output,
}: {
  input: WeatherInput;
  output: WeatherOutput;
}) {
  return (
    <div className="rounded-lg border p-4">
      <div className="flex items-center gap-2">
        <CloudIcon />
        <h3 className="font-semibold">{input.location}</h3>
      </div>
      <div className="mt-2 text-3xl font-bold">{output.temperature}°F</div>
      <p className="text-muted-foreground">{output.condition}</p>
    </div>
  );
}
```

### 로딩 상태와 오류 상태

사용자에게 명확한 피드백을 주도록 대기 상태와 오류 상태를 항상 처리합니다.

```tsx
function LoadingCard({ name }: { name: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border p-4 animate-pulse">
      <Spinner />
      <span>Running {name}...</span>
    </div>
  );
}

function ErrorCard({ name, error }: { name: string; error?: unknown }) {
  return (
    <div className="rounded-lg border border-red-300 bg-red-50 p-4">
      <h3 className="font-semibold text-red-700">Error in {name}</h3>
      <p className="text-sm text-red-600">
        {String(error ?? "Tool execution failed")}
      </p>
    </div>
  );
}
```

## 타입 안전한 도구 인수

도구가 구조화된 스키마로 정의되어 있으면 `ToolCallFromTool` 유틸리티 타입을 사용해 타입이 완전히
지정된 `args`를 얻을 수 있습니다.

```ts
import { tool } from "@langchain/core/tools";
import { z } from "zod";

const getWeather = tool(async ({ location }) => { /* ... */ }, {
  name: "get_weather",
  description: "Get the current weather for a location",
  schema: z.object({
    location: z.string().describe("City name"),
  }),
});

type WeatherToolCall = ToolCallFromTool<typeof getWeather>;
// WeatherToolCall.input and WeatherToolCall.args are now { location: string }
```

!!! tip

    `ToolCallFromTool`을 사용하면 컴파일 시점의 안전성을 얻습니다. 도구 스키마가 바뀌면 UI
    컴포넌트에서 타입 오류가 즉시 표시됩니다.

## 스트리밍 텍스트와 함께 도구 호출을 인라인으로 렌더링하기

도구 호출은 스트리밍된 텍스트와 섞여서 도착하는 경우가 많습니다. [`useStream`](https://reference.langchain.com/javascript/langchain-react/index/useStream) 훅은
`toolCalls`를 스트림과 동기화된 상태로 유지하므로, 도구 실행이 끝나기 전이라도 에이전트가 호출을
내보내는 즉시 대기 카드가 나타납니다.

따라서 사용자는 다음을 보게 됩니다.

1. 스트리밍되는 AI의 텍스트
2. 도구 호출이 내보내지는 순간 나타나는 로딩 카드
3. 도구가 완료되면 결과를 보여 주도록 업데이트되는 카드

!!! note

    도구 호출은 제자리에서 업데이트됩니다. 같은 `callId`가 `"running"`에서 `"finished"`(또는
    `"error"`)로 전환되므로 UI는 새 상태로 같은 컴포넌트를 다시
    렌더링합니다.

## 동시에 실행되는 여러 도구 호출 처리하기

에이전트는 여러 도구를 병렬로 호출할 수 있습니다. 이때 `toolCalls` 배열에는
`status: "running"`인 항목이 동시에 여러 개 있습니다. 각각 독립적으로 완료되므로 UI는 일부만
완료된 상태를 매끄럽게 처리해야 합니다.

```tsx
function ToolCallList({ toolCalls }: { toolCalls: AssembledToolCall[] }) {
  const pending = toolCalls.filter((tc) => tc.status === "running");
  const completed = toolCalls.filter((tc) => tc.status === "finished");

  return (
    <div className="space-y-2">
      {completed.map((tc) => (
        <ToolCard key={tc.callId} toolCall={tc} />
      ))}
      {pending.map((tc) => (
        <LoadingCard key={tc.callId} name={tc.name} />
      ))}
    </div>
  );
}
```

## 모범 사례

도구 호출 UI를 만들 때 다음 지침을 따르세요.

- **네 가지 상태를 항상 모두 처리하기**: `running`, `finished`, `error`, `incomplete`입니다.
    사용자가 빈 카드를 보는 일이 없어야 합니다.
- **결과를 안전하게 검증하기**. 도구 출력의 타입은 특정 카드에 맞게 좁히기 전까지
    `unknown`입니다.
- **범용 폴백 제공하기**. 모든 도구에 맞춤형 카드가 필요한 것은 아닙니다. 알 수 없는 도구
    이름에는 접을 수 있는 JSON 뷰를 렌더링하세요.
- **로딩 중에 도구 이름과 인수 보여 주기**. 사용자는 결과가 도착하기 전에도 에이전트가 *무엇을*
    하고 있는지 알고 싶어 합니다.
- **카드를 작게 유지하기**. 도구 카드는 채팅 메시지 사이에 표시됩니다. 지나치게 큰 위젯으로
    대화를 압도하지 마세요.
