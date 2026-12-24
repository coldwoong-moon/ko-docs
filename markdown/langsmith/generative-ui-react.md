<!-- 원문: https://docs.langchain.com/langsmith/generative-ui-react | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangGraph로 생성형 사용자 인터페이스 구현하기

!!! info

    **사전 요구 사항**

    * [LangSmith](observability.md)
    * [Agent Server](agent-server.md)
    * [`useStream()` React 훅](https://docs.langchain.com/oss/python/langchain/frontend/overview)

생성형 사용자 인터페이스(Generative UI)를 사용하면 에이전트가 텍스트를 넘어 풍부한 사용자 인터페이스를 생성할 수 있습니다. 이를 통해 대화 흐름과 AI 응답에 따라 UI가 바뀌는, 상호작용성과 컨텍스트 인식 수준이 더 높은 애플리케이션을 만들 수 있습니다.

![예약/숙박에 관한 프롬프트와, UI 컴포넌트로 인라인 렌더링된 호텔 목록 카드(이미지, 제목, 가격, 위치) 모음을 보여 주는 채팅 UI.](../../langsmith/img/generative-ui-sample.jpg.webp)

LangSmith는 React 컴포넌트를 그래프 코드와 같은 위치에 두는 것을 지원합니다. 따라서 그래프를 위한 특정 UI 컴포넌트를 만드는 데 집중하면서, [`useStream`](https://docs.langchain.com/oss/python/langchain/frontend/overview)으로 만든 채팅 UI에 쉽게 연결하고 실제로 필요할 때만 코드를 로드할 수 있습니다.

## 튜토리얼

### 1. UI 컴포넌트 정의하고 구성하기

먼저 첫 번째 UI 컴포넌트를 만듭니다. 컴포넌트마다 그래프 코드에서 컴포넌트를 참조하는 데 사용할 고유 식별자를 제공해야 합니다.

```tsx title="src/agent/ui.tsx"
const WeatherComponent = (props: { city: string }) => {
  return <div>Weather for {props.city}</div>;
};

export default {
  weather: WeatherComponent,
};
```

다음으로 `langgraph.json` 구성에 UI 컴포넌트를 정의합니다.

```json
{
  "node_version": "20",
  "graphs": {
    "agent": "./src/agent/index.ts:graph"
  },
  "ui": {
    "agent": "./src/agent/ui.tsx"
  }
}
```

`ui` 섹션은 그래프가 사용할 UI 컴포넌트를 가리킵니다. 기본적으로 그래프 이름과 같은 키를 사용하는 것이 좋지만 원하는 대로 컴포넌트를 나눌 수도 있습니다. 자세한 내용은 [UI 컴포넌트의 네임스페이스 사용자 지정하기](#customise-the-namespace-of-ui-components)를 참고하세요.

LangSmith는 UI 컴포넌트 코드와 스타일을 자동으로 번들링하고, `LoadExternalComponent` 컴포넌트가 로드할 수 있는 외부 에셋으로 제공합니다. `react`와 `react-dom` 같은 일부 의존성은 번들에서 자동으로 제외됩니다.

CSS와 Tailwind 4.x도 기본으로 지원되므로 UI 컴포넌트에서 Tailwind 클래스와 `shadcn/ui`를 자유롭게 사용할 수 있습니다.

=== "src/agent/ui.tsx"

    ```tsx
    import "./styles.css";

    const WeatherComponent = (props: { city: string }) => {
      return <div className="bg-red-500">Weather for {props.city}</div>;
    };

    export default {
      weather: WeatherComponent,
    };
    ```

=== "src/agent/styles.css"

    ```css
    @import "tailwindcss";
    ```

### 2. 그래프에서 UI 컴포넌트 보내기

=== "Python"

    ```python title="src/agent.py"
    from typing import Annotated, Sequence, TypedDict

    from langchain.messages import AIMessage
    from langchain_core.messages import BaseMessage
    from langchain_openai import ChatOpenAI
    from langgraph.graph import StateGraph
    from langgraph.graph.message import add_messages
    from langgraph.graph.ui import AnyUIMessage, ui_message_reducer, push_ui_message

    class AgentState(TypedDict):  # noqa: D101
        messages: Annotated[Sequence[BaseMessage], add_messages]
        ui: Annotated[Sequence[AnyUIMessage], ui_message_reducer]

    async def weather(state: AgentState):
        class WeatherOutput(TypedDict):
            city: str

        weather: WeatherOutput = (
            await ChatOpenAI(model="gpt-5.4-mini")
            .with_structured_output(WeatherOutput)
            .with_config({"tags": ["nostream"]})
            .ainvoke(state["messages"])
        )

        message = AIMessage(
            id=str(uuid7()),
            content=f"Here's the weather for {weather['city']}",
        )

        # Emit UI elements associated with the message
        push_ui_message("weather", weather, message=message)
        return {"messages": [message]}

    workflow = StateGraph(AgentState)
    workflow.add_node(weather)
    workflow.add_edge("__start__", "weather")
    graph = workflow.compile()
    ```

### 3. React 애플리케이션에서 UI 요소 처리하기

클라이언트 측에서는 `useStream()`과 `LoadExternalComponent`를 사용해 UI 요소를 표시할 수 있습니다.

```tsx title="src/app/page.tsx"
"use client";

import { useStream } from "@langchain/langgraph-sdk/react";
import { LoadExternalComponent } from "@langchain/langgraph-sdk/react-ui";

export default function Page() {
  const { thread, values } = useStream({
    apiUrl: "http://localhost:2024",
    assistantId: "agent",
  });

  return (
    <div>
      {thread.messages.map((message) => (
        <div key={message.id}>
          {message.content}
          {values.ui
            ?.filter((ui) => ui.metadata?.message_id === message.id)
            .map((ui) => (
              <LoadExternalComponent key={ui.id} stream={thread} message={ui} />
            ))}
        </div>
      ))}
    </div>
  );
}
```

내부적으로 `LoadExternalComponent`는 LangSmith에서 UI 컴포넌트의 JS와 CSS를 가져와 섀도 DOM에 렌더링하므로, 스타일이 애플리케이션의 나머지 부분과 격리됩니다.

## 사용 방법 가이드

### 클라이언트 측에서 사용자 지정 컴포넌트 제공하기

클라이언트 애플리케이션에 컴포넌트가 이미 로드되어 있다면, LangSmith에서 UI 코드를 가져오지 않고 직접 렌더링할 컴포넌트의 맵을 제공할 수 있습니다.

```tsx
const clientComponents = {
  weather: WeatherComponent,
};

<LoadExternalComponent
  stream={thread}
  message={ui}
  components={clientComponents}
/>;
```

### 컴포넌트를 로드하는 동안 로딩 UI 표시하기

컴포넌트를 로드하는 동안 렌더링할 대체 UI를 제공할 수 있습니다.

```tsx
<LoadExternalComponent
  stream={thread}
  message={ui}
  fallback={<div>Loading...</div>}
/>
```

### UI 컴포넌트의 네임스페이스 사용자 지정하기

기본적으로 `LoadExternalComponent`는 `useStream()` 훅의 `assistantId`를 사용해 UI 컴포넌트의 코드를 가져옵니다. `LoadExternalComponent` 컴포넌트에 `namespace` prop을 제공해 이를 사용자 지정할 수 있습니다.

=== "src/app/page.tsx"

    ```tsx
    <LoadExternalComponent
      stream={thread}
      message={ui}
      namespace="custom-namespace"
    />
    ```

=== "langgraph.json"

    ```json
    {
      "ui": {
        "custom-namespace": "./src/agent/ui.tsx"
      }
    }
    ```

### UI 컴포넌트에서 스레드 상태에 접근하고 상호작용하기

`useStreamContext` 훅을 사용해 UI 컴포넌트 안에서 스레드 상태에 접근할 수 있습니다.

```tsx
import { useStreamContext } from "@langchain/langgraph-sdk/react-ui";

const WeatherComponent = (props: { city: string }) => {
  const { thread, submit } = useStreamContext();
  return (
    <>
      <div>Weather for {props.city}</div>

      <button
        onClick={() => {
          const newMessage = {
            type: "human",
            content: `What's the weather in ${props.city}?`,
          };

          submit({ messages: [newMessage] });
        }}
      >
        Retry
      </button>
    </>
  );
};
```

### 클라이언트 컴포넌트에 추가 컨텍스트 전달하기

`LoadExternalComponent` 컴포넌트에 `meta` prop을 제공해 클라이언트 컴포넌트에 추가 컨텍스트를 전달할 수 있습니다.

```tsx
<LoadExternalComponent stream={thread} message={ui} meta={{ userId: "123" }} />
```

그런 다음 UI 컴포넌트에서 `useStreamContext` 훅을 사용해 `meta` prop에 접근할 수 있습니다.

```tsx
import { useStreamContext } from "@langchain/langgraph-sdk/react-ui";

const WeatherComponent = (props: { city: string }) => {
  const { meta } = useStreamContext<
    { city: string },
    { MetaType: { userId?: string } }
  >();

  return (
    <div>
      Weather for {props.city} (user: {meta?.userId})
    </div>
  );
};
```

### 서버에서 UI 메시지 스트리밍하기

`useStream()` 훅의 `onCustomEvent` 콜백을 사용하면 노드 실행이 끝나기 전에 UI 메시지를 스트리밍할 수 있습니다. LLM이 응답을 생성하는 동안 UI 컴포넌트를 업데이트할 때 특히 유용합니다.

```tsx
import { uiMessageReducer } from "@langchain/langgraph-sdk/react-ui";

const { thread, submit } = useStream({
  apiUrl: "http://localhost:2024",
  assistantId: "agent",
  onCustomEvent: (event, options) => {
    options.mutate((prev) => {
      const ui = uiMessageReducer(prev.ui ?? [], event);
      return { ...prev, ui };
    });
  },
});
```

그런 다음 업데이트하려는 UI 메시지와 같은 ID로 `ui.push()` / `push_ui_message()`를 호출해 UI 컴포넌트에 업데이트를 푸시할 수 있습니다.

=== "Python"

    ```python
    from typing import Annotated, Sequence, TypedDict

    from langchain_anthropic import ChatAnthropic
    from langchain.messages import AIMessage, AIMessageChunk
    from langchain_core.messages import BaseMessage
    from langgraph.graph import StateGraph
    from langgraph.graph.message import add_messages
    from langgraph.graph.ui import AnyUIMessage, push_ui_message, ui_message_reducer

    class AgentState(TypedDict):  # noqa: D101
        messages: Annotated[Sequence[BaseMessage], add_messages]
        ui: Annotated[Sequence[AnyUIMessage], ui_message_reducer]

    class CreateTextDocument(TypedDict):
        """Prepare a document heading for the user."""

        title: str

    async def writer_node(state: AgentState):
        model = ChatAnthropic(model="claude-sonnet-4-6")
        message: AIMessage = await model.bind_tools(
            tools=[CreateTextDocument],
            tool_choice={"type": "tool", "name": "CreateTextDocument"},
        ).ainvoke(state["messages"])

        tool_call = next(
            (x["args"] for x in message.tool_calls if x["name"] == "CreateTextDocument"),
            None,
        )

        if tool_call:
            ui_message = push_ui_message("writer", tool_call, message=message)
            ui_message_id = ui_message["id"]

            # We're already streaming the LLM response to the client through UI messages
            # so we don't need to stream it again to the `messages` stream mode.
            content_stream = model.with_config({"tags": ["nostream"]}).astream(
                f"Create a document with the title: {tool_call['title']}"
            )

            content: AIMessageChunk | None = None
            async for chunk in content_stream:
                content = content + chunk if content else chunk

                push_ui_message(
                    "writer",
                    {"content": content.text()},
                    id=ui_message_id,
                    message=message,
                    # Use `merge=True` to merge props with the existing UI message
                    merge=True,
                )

        return {"messages": [message]}
    ```

=== "ui.tsx"

    ```tsx
    function WriterComponent(props: { title: string; content?: string }) {
      return (
        <article>
          <h2>{props.title}</h2>
          <p style={{ whiteSpace: "pre-wrap" }}>{props.content}</p>
        </article>
      );
    }

    export default {
      weather: WriterComponent,
    };
    ```

### 상태에서 UI 메시지 제거하기

RemoveMessage를 추가해 상태에서 메시지를 제거하는 것과 비슷하게, UI 메시지의 ID로 `remove_ui_message` / `ui.delete`를 호출해 상태에서 UI 메시지를 제거할 수 있습니다.

=== "Python"

    ```python
    from langgraph.graph.ui import push_ui_message, delete_ui_message

    # push message
    message = push_ui_message("weather", {"city": "London"})

    # remove said message
    delete_ui_message(message["id"])
    ```

## 더 알아보기

* [JS/TS SDK 레퍼런스](https://reference.langchain.com/javascript/langchain-langgraph-sdk/)
