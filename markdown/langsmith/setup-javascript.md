<!-- 원문: https://docs.langchain.com/langsmith/setup-javascript | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# JavaScript 애플리케이션 설정하기

LangSmith에 배포하거나 셀프 호스팅하려면 애플리케이션을 [구성 파일](cli.md#configuration-file)로 구성해야 합니다. 이 가이드에서는 `package.json`으로 프로젝트 의존성을 지정해 배포할 JavaScript 애플리케이션을 설정하는 기본 단계를 설명합니다.

이 안내는 [이 저장소](https://github.com/langchain-ai/langgraphjs-studio-starter)를 기반으로 하며, 저장소를 직접 다뤄 보면서 배포용 애플리케이션을 설정하는 방법을 더 알아볼 수 있습니다.

최종 저장소 구조는 다음과 같은 모습입니다.

```bash
my-app/
├── src # all project code lies within here
│   ├── utils # optional utilities for your graph
│   │   ├── tools.ts # tools for your graph
│   │   ├── nodes.ts # node functions for your graph
│   │   └── state.ts # state definition of your graph
│   └── agent.ts # code for constructing your graph
├── package.json # package dependencies
├── .env # environment variables
└── langgraph.json # configuration file for LangGraph
```

!!! tip

    LangSmith Agent Server는 [LangGraph](https://docs.langchain.com/oss/python/langgraph/overview) *그래프*의 배포를 지원합니다. 하지만 그래프의 *노드* 구현에는 임의의 코드가 들어갈 수 있습니다. 즉, 어떤 프레임워크든 노드 안에 구현해 LangSmith Agent Server에 배포할 수 있습니다. 이를 통해 추가적인 LangGraph OSS API를 사용하지 않고 핵심 애플리케이션 로직을 구현하면서도 [배포](deploy-overview.md), 확장, [관측](observability.md)에 LangSmith를 사용할 수 있습니다. 자세한 내용은 [LangSmith Agent Server에서 임의의 프레임워크 사용하기](application-structure.md)를 참고하세요.

각 단계 다음에는 코드를 어떻게 구성할 수 있는지 보여 주는 예제 파일 디렉터리가 제공됩니다.

## 의존성 지정하기

의존성은 `package.json`에 지정할 수 있습니다. 이 파일들을 만들지 않으면 나중에 [구성 파일](#create-the-api-config)에서 의존성을 지정할 수 있습니다.

`package.json` 파일 예시:

```json
{
  "name": "langgraphjs-studio-starter",
  "packageManager": "yarn@1.22.22",
  "dependencies": {
    "@langchain/core": "^0.2.31",
    "@langchain/langgraph": "^0.2.0",
    "@langchain/openai": "^0.2.8",
    "@langchain/tavily": "^0.1.5"
  }
}
```

앱을 배포할 때 의존성은 선택한 패키지 관리자로 설치됩니다. 단, 아래에 나열된 호환 버전 범위를 준수해야 합니다.

```
"@langchain/core": "^0.3.42",
"@langchain/langgraph": "^0.2.57",
"@langchain/langgraph-checkpoint": "~0.0.16",
```

파일 디렉터리 예제:

```bash
my-app/
└── package.json # package dependencies
```

## 환경 변수 지정하기

환경 변수는 선택적으로 파일(예: `.env`)에 지정할 수 있습니다. 배포의 추가 변수를 구성하려면 [환경 변수 레퍼런스](env-var-cloud.md)를 참고하세요.

`.env` 파일 예제:

```
MY_ENV_VAR_1=foo
MY_ENV_VAR_2=bar
OPENAI_API_KEY=key
TAVILY_API_KEY=key_2
```

파일 디렉터리 예제:

```bash
my-app/
├── package.json
└── .env # environment variables
```

## 그래프 정의하기

그래프를 구현합니다. 그래프는 하나의 파일이나 여러 파일에 정의할 수 있습니다. 애플리케이션에 포함할 컴파일된 각 그래프의 변수 이름을 기록해 두세요. 변수 이름은 나중에 [구성 파일](cli.md#configuration-file)을 만들 때 사용합니다.

다음은 `agent.ts` 예시입니다.

```ts
import type { AIMessage } from "@langchain/core/messages";
import { TavilySearch } from "@langchain/tavily";
import { ChatOpenAI } from "@langchain/openai";

import { MessagesAnnotation, StateGraph } from "@langchain/langgraph";
import { ToolNode } from "@langchain/langgraph/prebuilt";

const tools = [new TavilySearch({ maxResults: 3 })];

// Define the function that calls the model
async function callModel(state: typeof MessagesAnnotation.State) {
  /**
   * Call the LLM powering our agent.
   * Feel free to customize the prompt, model, and other logic!
   */
  const model = new ChatOpenAI({
    model: "gpt-6.1-sol",
  }).bindTools(tools);

  const response = await model.invoke([
    {
      role: "system",
      content: `You are a helpful assistant. The current date is ${new Date().getTime()}.`,
    },
    ...state.messages,
  ]);

  // MessagesAnnotation supports returning a single message or array of messages
  return { messages: response };
}

// Define the function that determines whether to continue or not
function routeModelOutput(state: typeof MessagesAnnotation.State) {
  const messages = state.messages;
  const lastMessage: AIMessage = messages[messages.length - 1];
  // If the LLM is invoking tools, route there.
  if ((lastMessage?.tool_calls?.length ?? 0) > 0) {
    return "tools";
  }
  // Otherwise end the graph.
  return "__end__";
}

// Define a new graph.
// See https://docs.langchain.com/oss/javascript/langgraph/graph-api#state for
// more on defining custom graph states.
const workflow = new StateGraph(MessagesAnnotation)
  // Define the two nodes we will cycle between
  .addNode("callModel", callModel)
  .addNode("tools", new ToolNode(tools))
  // Set the entrypoint as `callModel`
  // This means that this node is the first one called
  .addEdge("__start__", "callModel")
  .addConditionalEdges(
    // First, we define the edges' source node. We use `callModel`.
    // This means these are the edges taken after the `callModel` node is called.
    "callModel",
    // Next, we pass in the function that will determine the sink node(s), which
    // will be called after the source node is called.
    routeModelOutput,
    // List of the possible destinations the conditional edge can route to.
    // Required for conditional edges to properly render the graph in Studio
    ["tools", "__end__"]
  )
  // This means that after `tools` is called, `callModel` node is called next.
  .addEdge("tools", "callModel");

// Finally, we compile it!
// This compiles it into a graph you can invoke and deploy.
export const graph = workflow.compile();
```

파일 디렉터리 예제:

```bash
my-app/
├── src # all project code lies within here
│   ├── utils # optional utilities for your graph
│   │   ├── tools.ts # tools for your graph
│   │   ├── nodes.ts # node functions for your graph
│   │   └── state.ts # state definition of your graph
│   └── agent.ts # code for constructing your graph
├── package.json # package dependencies
├── .env # environment variables
└── langgraph.json # configuration file for LangGraph
```

## API 구성 만들기

`langgraph.json`이라는 [설정 파일](cli.md#configuration-file)을 만듭니다. 설정 파일의 JSON 객체에 있는 각 키에 대한 자세한 설명은 [설정 파일 레퍼런스](cli.md#configuration-file)를 참고하세요.

`langgraph.json` 파일 예제:

```json
{
  "node_version": "20",
  "dockerfile_lines": [],
  "dependencies": ["."],
  "graphs": {
    "agent": "./src/agent.ts:graph"
  },
  "env": ".env"
}
```

최상위 `graphs` 키의 각 하위 키 값 끝에 `CompiledGraph`의 변수 이름이 나타난다는 점에 유의하세요(즉, `:<variable_name>`).

!!! info

    **구성 파일 위치**
    구성 파일은 컴파일된 그래프와 관련 의존성이 들어 있는 TypeScript 파일과 같은 수준이거나 더 상위의 디렉터리에 두어야 합니다.

## 다음

프로젝트를 설정하고 GitHub 저장소에 올렸으면 이제 [앱을 배포할](deployment-quickstart.md) 차례입니다.
