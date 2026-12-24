<!-- 원문: https://docs.langchain.com/langsmith/trace-with-langchain | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangChain 에이전트 추적하기(Python과 JS/TS)

LangSmith는 에이전트를 만드는 인기 오픈 소스 프레임워크인 LangChain(Python과 JavaScript)과 매끄럽게 통합됩니다.

!!! note

    트레이스를 보내기 전에 한 번 [에이전트를 만드세요](create-an-agent.md). [에이전트 주소 지정](log-traces-to-agent.md)으로 식별자와 환경을 선택합니다. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

!!! tip

    [`langchain-agent-tracing`](https://github.com/langchain-ai/langchain-skills/tree/main/skills/langchain-agent-tracing) 스킬은 코딩 에이전트가 LangChain 애플리케이션에 LangSmith 추적을 추가하도록 돕습니다. 설치하려면 [LangSmith 스킬](skills.md)을 참고하세요.

## 설치

Python 또는 JS용으로 다음을 설치합니다(코드 조각은 OpenAI 통합을 사용합니다).

사용할 수 있는 패키지의 전체 목록은 [LangChain 문서](https://docs.langchain.com/oss/python/integrations/providers/overview)를 참고하세요.

=== "pip"

    ```bash
    pip install langchain_openai
    ```

## 빠른 시작

### 1. 환경 설정하기

```bash
export LANGSMITH_TRACING=true
export LANGSMITH_API_KEY=<your-api-key>
export LANGSMITH_AGENT_ID="<your-agent-id>"
export LANGSMITH_AGENT_ENVIRONMENT="local"
# This example uses OpenAI, but you can use any LLM provider of choice
export OPENAI_API_KEY=<your-openai-api-key>
# For LangSmith API keys linked to multiple workspaces, set the LANGSMITH_WORKSPACE_ID environment variable to specify which workspace to use.
export LANGSMITH_WORKSPACE_ID=<your-workspace-id>
```

!!! note

    계정이 US(기본값)가 아닌 다른 리전에 있다면 `LANGSMITH_ENDPOINT`도 해당 리전의 API URL로 설정하세요. 설정하지 않으면 API 키가 인식되지 않아 요청 인증에 실패합니다.

    | LangSmith 리전 | URL |
    | --- | --- |
    | GCP US | `https://api.smith.langchain.com` |
    | GCP EU | `https://eu.api.smith.langchain.com` |
    | GCP APAC | `https://apac.api.smith.langchain.com` |
    | AWS US | `https://aws.api.smith.langchain.com` |
    | Azure US | `https://azure.api.smith.langchain.com` |

    예를 들어 EU 계정은 `export LANGSMITH_ENDPOINT="https://eu.api.smith.langchain.com"`을 사용합니다.

!!! info

    서버리스가 아닌 환경에서 LangChain.js와 LangSmith를 함께 사용한다면 지연 시간을 줄이기 위해 다음도 명시적으로 설정하는 것이 좋습니다.

    `export LANGCHAIN_CALLBACKS_BACKGROUND=true`

    서버리스 환경이라면 함수가 끝나기 전에 추적이 완료되도록 반대로 설정하는 것이 좋습니다.

    `export LANGCHAIN_CALLBACKS_BACKGROUND=false`

### 2. 트레이스 기록하기

LangSmith에 트레이스를 기록하는 데 추가 코드는 필요 없습니다. LangChain 코드를 평소처럼 실행하면 됩니다.

=== "Python"

    ```python
    from langchain_openai import ChatOpenAI
    from langchain_core.prompts import ChatPromptTemplate
    from langchain_core.output_parsers import StrOutputParser

    prompt = ChatPromptTemplate.from_messages([
        ("system", "You are a helpful assistant. Please respond to the user's request only based on the given context."),
        ("user", "Question: {question}\nContext: {context}")
    ])

    model = ChatOpenAI(model="gpt-6-luna")
    output_parser = StrOutputParser()
    chain = prompt | model | output_parser

    question = "Can you summarize this morning's meetings?"
    context = "During this morning's meeting, we solved all world conflict."

    chain.invoke({"question": question, "context": context})
    ```

### 3. 트레이스 보기

LangSmith에서 등록된 에이전트를 열고 **Local** 환경을 선택해 트레이스를 봅니다.

## 선택적으로 추적하기

[앞 절](#quick-start)에서는 추적을 켜고 에이전트 환경을 선택해 코드의 모든 LangChain runnable 호출을 추적하는 방법을 보여 주었습니다. 시작하기에는 편리한 방법이지만, 특정 호출이나 에이전트의 일부만 추적하고 싶을 수도 있습니다.

Python에서는 두 가지 방법이 있습니다. `LangChainTracer` 인스턴스를 [콜백](https://reference.langchain.com/python/langchain_core/callbacks/)으로 직접 전달하거나, [`tracing_context` 컨텍스트 관리자](https://reference.langchain.com/python/langsmith/observability/sdk/run_helpers/#langsmith.run_helpers.tracing_context)를 사용합니다.

JS/TS에서는 [`LangChainTracer`](https://reference.langchain.com/javascript/classes/_langchain_core.tracers_tracer_langchain.LangChainTracer.html) 인스턴스를 콜백으로 전달할 수 있습니다.

=== "Python"

    ```python
    # You can opt-in to specific invocations..
    import langsmith as ls

    with ls.tracing_context(enabled=True):
        chain.invoke({"question": "Am I using a callback?", "context": "I'm using a callback"})

    # This will NOT be traced (assuming LANGSMITH_TRACING is not set)
    chain.invoke({"question": "Am I being traced?", "context": "I'm not being traced"})

    # This would not be traced, even if LANGSMITH_TRACING=true
    with ls.tracing_context(enabled=False):
        chain.invoke({"question": "Am I being traced?", "context": "I'm not being traced"})
    ```

<a id="log-to-a-specific-project"></a>

## 에이전트와 환경 선택하기

`LANGSMITH_AGENT_ID`와 `LANGSMITH_AGENT_ENVIRONMENT`로 등록된 에이전트와 환경을 선택합니다. 요청별로 대상을 정하려면 코드에서 에이전트 주소를 전달하세요. [에이전트에 트레이스 기록하기](log-traces-to-agent.md)를 참고하세요.

`project_name`이 필요한 통합에는 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

## 트레이스에 메타데이터와 태그 추가하기

[`RunnableConfig`](https://reference.langchain.com/python/langchain_core/runnables/?h=runnablecon#langchain_core.runnables.RunnableConfig)에 임의의 메타데이터와 태그를 제공해 트레이스에 주석을 달 수 있습니다. 트레이스가 실행된 환경이나 실행을 시작한 사용자 같은 추가 정보를 트레이스와 연결하는 데 유용합니다. 메타데이터와 태그로 트레이스와 실행을 쿼리하는 방법은 [트레이스 쿼리하기(SDK)](export-traces.md)를 참고하세요.

!!! note

    runnable에 메타데이터나 태그를 붙이면([`RunnableConfig`](https://reference.langchain.com/python/langchain-core/runnables/config/RunnableConfig)를 통하든 런타임에 호출 매개변수를 통하든) 그 runnable의 모든 하위 runnable이 이를 상속합니다.

=== "Python"

    ```python
    from langchain_openai import ChatOpenAI
    from langchain_core.prompts import ChatPromptTemplate
    from langchain_core.output_parsers import StrOutputParser

    prompt = ChatPromptTemplate.from_messages([
        ("system", "You are a helpful AI."),
        ("user", "{input}")
    ])

    # The tag "model-tag" and metadata {"model-key": "model-value"} will be attached to the ChatOpenAI run only
    chat_model = ChatOpenAI().with_config({"tags": ["model-tag"], "metadata": {"model-key": "model-value"}})
    output_parser = StrOutputParser()

    # Tags and metadata can be configured with RunnableConfig
    chain = (prompt | chat_model | output_parser).with_config({"tags": ["config-tag"], "metadata": {"config-key": "config-value"}})

    # Tags and metadata can also be passed at runtime
    chain.invoke({"input": "What is the meaning of life?"}, {"tags": ["invoke-tag"], "metadata": {"invoke-key": "invoke-value"}})
    ```

## 실행 이름 사용자 지정하기

LangChain 코드를 호출하거나 스트리밍할 때 [Config](https://reference.langchain.com/python/langchain_core/runnables/?h=runnablecon#langchain_core.runnables.RunnableConfig)에 이름을 제공해 실행의 이름을 사용자 지정할 수 있습니다. 이 이름은 LangSmith에서 실행을 식별하고, 실행을 필터링하고 묶는 데 사용됩니다. LangSmith UI에서 실행의 제목으로도 사용됩니다. 생성할 때 [`RunnableConfig`](https://reference.langchain.com/python/langchain-core/runnables/config/RunnableConfig) 객체에 `run_name`을 설정하거나, JS/TS에서는 호출 매개변수로 `run_name`을 전달하면 됩니다.

=== "Python"

    ```python
    # When tracing within LangChain, run names default to the class name of the traced object (e.g., 'ChatOpenAI').
    configured_chain = chain.with_config({"run_name": "MyCustomChain"})
    configured_chain.invoke({"input": "What is the meaning of life?"})

    # You can also configure the run name at invocation time, like below
    chain.invoke({"input": "What is the meaning of life?"}, {"run_name": "MyCustomChain"})
    ```

!!! note

    `run_name` 매개변수는 호출하는 runnable(예: 체인, 함수)의 이름만 바꿉니다. [`ChatOpenAI`](https://reference.langchain.com/python/langchain-openai/chat_models/base/ChatOpenAI)(`gpt-6-luna`) 같은 LLM 객체를 호출할 때 자동으로 만들어지는 중첩된 실행의 이름은 바꾸지 않습니다. 예제에서 바깥쪽 실행은 LangSmith에 `MyCustomChain`으로 나타나지만, 중첩된 LLM 실행에는 여전히 모델의 기본 이름이 표시됩니다.

    LLM 실행에 더 의미 있는 이름을 주려면 다음 중 하나를 사용하세요.

    - 모델을 다른 runnable로 감싸고 그 단계에 `run_name`을 지정합니다.
    - 추적 데코레이터나 도우미(예: Python의 `@traceable`, JS/TS에서는 `langsmith`의 `traceable`)를 사용해 모델 호출을 둘러싼 사용자 지정 실행을 만듭니다.

## 트레이스의 모델 이름 재정의하기

LangChain 모델 호출을 추적할 때 LangSmith는 API 호출에 사용된 모델 식별자를 자동으로 수집합니다. 하지만 정리를 위해서나 서로 다른 모델 설정을 구분하기 위해 트레이스에 더 설명적인 다른 이름을 표시하고 싶을 수 있습니다. LangChain 모델을 생성하거나 설정할 때 `ls_model_name` [메타데이터 매개변수](ls-metadata-parameters.md#ls_model_name)를 전달하면 됩니다.

다음과 같은 경우에 특히 유용합니다.

- 모델 ID가 설명적이지 않을 수 있는 셀프 호스팅 또는 로컬 모델을 사용할 때.
- 같은 모델을 서로 다른 설정으로 사용하면서 트레이스에서 구분하고 싶을 때.
- 팀이 트레이스를 더 읽기 쉽도록 모델의 별칭을 만들 때.
- 여러 배포 환경에서 모델 이름을 표준화할 때.

=== "Python"

    ```python
    from langchain_openai import ChatOpenAI
    from langchain_ollama import ChatOllama

    # Override model name for a local model
    llm = ChatOllama(
        model="llama2:13b-chat",  # Actual model ID
        metadata={"ls_model_name": "llama2-13b-production"}  # Name shown in LangSmith
    )

    # Or with OpenAI to distinguish configurations
    llm_creative = ChatOpenAI(
        model="gpt-6.1-sol",
        temperature=0.9,
        metadata={"ls_model_name": "gpt-5.4-creative"}
    )

    llm_factual = ChatOpenAI(
        model="gpt-6.1-sol",
        temperature=0.1,
        metadata={"ls_model_name": "gpt-5.4-factual"}
    )

    # The metadata is inherited when the model is used in a chain
    result = llm.invoke("What is the meaning of life?")
    ```

모델의 메타데이터에 `ls_model_name`을 전달하면 그 모델 인스턴스와 관련된 모든 트레이스에서 이 이름이 LangSmith UI에 나타납니다. 모든 LangChain 채팅 모델과 LLM에서 동작하며, 체인의 일부일 때를 포함해 그 모델을 사용하는 모든 실행이 이를 상속합니다.

!!! note

    `ls_model_name` 메타데이터 매개변수는 [비용 추적](cost-tracking.md)에도 사용됩니다. `ls_provider` 매개변수와 함께 사용하면 LangSmith가 사용자 지정 모델이나 셀프 호스팅 모델의 비용을 자동으로 계산할 수 있습니다. 사용할 수 있는 모든 메타데이터 매개변수는 [메타데이터 매개변수 레퍼런스](ls-metadata-parameters.md)를 참고하세요.

## 실행 ID 사용자 지정하기

LangChain 코드를 호출하거나 스트리밍할 때 [Config](https://reference.langchain.com/python/langchain_core/runnables/?h=runnablecon#langchain_core.runnables.RunnableConfig)에 ID를 제공해 실행의 ID를 사용자 지정할 수 있습니다. 이 ID는 LangSmith에서 실행을 고유하게 식별하며 특정 실행을 쿼리하는 데 사용할 수 있습니다. 서로 다른 시스템의 실행을 연결하거나 사용자 지정 추적 로직을 구현할 때 유용합니다. 생성할 때 [`RunnableConfig`](https://reference.langchain.com/python/langchain-core/runnables/config/RunnableConfig) 객체에 `run_id`를 설정하거나 호출 매개변수로 `run_id`를 전달하면 됩니다.

!!! note

    이 기능은 현재 LLM 객체에 직접 지원되지는 않습니다.

=== "Python"

    ```python
    from langchain_core.utils.uuid import uuid7

    my_uuid = uuid7()

    # You can configure the run ID at invocation time:
    chain.invoke({"input": "What is the meaning of life?"}, {"run_id": my_uuid})
    ```

트레이스의 **루트**에서 이렇게 하면(즉 최상위 실행이면) 그 실행 ID가 `trace_id`로 사용됩니다.

## LangChain 호출의 실행(스팬) ID에 접근하기

LangChain 객체를 호출할 때 호출의 실행 ID를 직접 지정할 수 있습니다. 이 실행 ID로 LangSmith에서 실행을 쿼리할 수 있습니다.

JS/TS에서는 `RunCollectorCallbackHandler` 인스턴스를 사용해 실행 ID에 접근할 수 있습니다.

=== "Python"

    ```python
    from langchain_openai import ChatOpenAI
    from langchain_core.prompts import ChatPromptTemplate
    from langchain_core.output_parsers import StrOutputParser
    from langchain_core.utils.uuid import uuid7

    prompt = ChatPromptTemplate.from_messages([
        ("system", "You are a helpful assistant. Please respond to the user's request only based on the given context."),
        ("user", "Question: {question}\n\nContext: {context}")
    ])
    model = ChatOpenAI(model="gpt-6-luna")
    output_parser = StrOutputParser()

    chain = prompt | model | output_parser

    question = "Can you summarize this morning's meetings?"
    context = "During this morning's meeting, we solved all world conflict."
    my_uuid = uuid7()
    result = chain.invoke({"question": question, "context": context}, {"run_id": my_uuid})
    print(my_uuid)
    ```

## 종료 전에 모든 트레이스가 제출되도록 보장하기

LangChain Python에서는 프로덕션 에이전트를 방해하지 않도록 LangSmith 추적이 백그라운드 스레드에서 수행됩니다. 따라서 모든 트레이스가 LangSmith에 게시되기 전에 프로세스가 끝날 수 있습니다. 체인이나 에이전트가 완료되자마자 VM이 종료될 수 있는 서버리스 환경에서 특히 자주 일어납니다.

`LANGCHAIN_CALLBACKS_BACKGROUND` 환경 변수를 `"false"`로 설정하면 콜백을 동기식으로 만들 수 있습니다.

두 언어 모두에서 LangChain은 프로세스가 종료되기 전에 트레이스가 제출될 때까지 기다리는 메서드를 제공합니다. 다음은 예제입니다.

=== "Python"

    ```python
    from langchain_openai import ChatOpenAI
    from langchain_core.tracers.langchain import wait_for_all_tracers

    llm = ChatOpenAI()

    try:
      llm.invoke("Hello, World!")
    finally:
      wait_for_all_tracers()
    ```

## 환경 변수를 설정하지 않고 추적하기

다른 안내에서 언급한 것처럼 다음 환경 변수로 추적 활성화 여부, API 엔드포인트, API 키, 추적 대상을 설정할 수 있습니다.

* `LANGSMITH_TRACING`
* `LANGSMITH_API_KEY`
* `LANGSMITH_ENDPOINT`
* `LANGSMITH_AGENT_ID`
* `LANGSMITH_AGENT_ENVIRONMENT`

하지만 일부 환경에서는 환경 변수를 설정할 수 없습니다. 이런 경우 추적 설정을 프로그램으로 지정할 수 있습니다.

이 내용은 대체로 [앞 절](#trace-selectively)을 바탕으로 합니다.

=== "Python"

    ```python
    import langsmith as ls

    # You can create a client instance with an api key and api url
    client = ls.Client(
        api_key="YOUR_API_KEY",  # This can be retrieved from a secrets manager
        api_url="https://api.smith.langchain.com",  # Self-hosted, GCP EU (`eu.api...`), GCP APAC (`apac.api...`), or AWS US (`aws.api...`) as needed
    )

    # You can pass the client and agent address to the tracing_context
    with ls.tracing_context(client=client, address=ls.agent_address("<your-agent-id>", "production"), enabled=True):
        chain.invoke({"question": "Am I using a callback?", "context": "I'm using a callback"})
    ```

## LangChain으로 분산 추적하기(Python)

LangSmith는 LangChain Python에서 분산 추적을 지원합니다. 이를 통해 서로 다른 서비스와 에이전트에 걸친 실행(스팬)을 연결할 수 있습니다. 원리는 LangSmith SDK의 [분산 추적 안내](distributed-tracing.md)와 비슷합니다.

```python
import langsmith
from langchain_core.runnables import chain
from langsmith.run_helpers import get_current_run_tree

# -- This code should be in a separate file or service --
@chain
def child_chain(inputs):
    return inputs["test"] + 1

def child_wrapper(x, headers):
    with langsmith.tracing_context(parent=headers):
        child_chain.invoke({"test": x})

# -- This code should be in a separate file or service --
@chain
def parent_chain(inputs):
    rt = get_current_run_tree()
    headers = rt.to_headers()
    # ... make a request to another service with the headers
    # The headers should be passed to the other service, eventually to the child_wrapper function

parent_chain.invoke({"test": 1})
```

## LangChain(Python)과 LangSmith SDK의 상호 운용

에이전트의 일부에는 LangChain을, 다른 부분에는 LangSmith SDK([사용자 지정 계측](annotate-code.md) 참고)를 사용하더라도 전체 에이전트를 매끄럽게 추적할 수 있습니다.

LangChain 객체는 `traceable` 함수 안에서 호출되면 추적되고, 그 `traceable` 함수의 하위 실행으로 묶입니다.

```python
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langsmith import traceable

prompt = ChatPromptTemplate.from_messages([
    ("system", "You are a helpful assistant. Please respond to the user's request only based on the given context."),
    ("user", "Question: {question}\nContext: {context}")
])

model = ChatOpenAI(model="gpt-6-luna")
output_parser = StrOutputParser()
chain = prompt | model | output_parser

# The above chain will be traced as a child run of the traceable function
@traceable(
    tags=["openai", "chat"],
    metadata={"foo": "bar"}
)
def invoke_runnable(question, context):
    result = chain.invoke({"question": question, "context": context})
    return "The response is: " + result

invoke_runnable("Can you summarize this morning's meetings?", "During this morning's meeting, we solved all world conflict.")
```

그러면 다음과 같은 트레이스 트리가 만들어집니다. ![Python 상호 운용의 트레이스 트리](../../langsmith/img/trace-tree-python-interop.png.webp)

## LangChain.JS와 LangSmith SDK의 상호 운용

### `traceable` 안에서 LangChain 객체 추적하기(JS 전용)

`langchain@0.2.x`부터 LangChain 객체는 `@traceable` 함수 안에서 사용될 때 자동으로 추적되며, traceable 함수의 클라이언트, 태그, 메타데이터, 추적 대상을 상속합니다.

`0.2.x`보다 낮은 이전 버전의 LangChain에서는 `@traceable`에 있는 추적 컨텍스트로 만든 `LangChainTracer` 인스턴스를 직접 전달해야 합니다.

```typescript
import { ChatOpenAI } from "@langchain/openai";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { getLangchainCallbacks } from "langsmith/langchain";

const prompt = ChatPromptTemplate.fromMessages([
  [
    "system",
    "You are a helpful assistant. Please respond to the user's request only based on the given context.",
  ],
  ["user", "Question: {question}\nContext: {context}"],
]);

const model = new ChatOpenAI({ modelName: "gpt-6-luna" });
const outputParser = new StringOutputParser();
const chain = prompt.pipe(model).pipe(outputParser);

const main = traceable(
  async (input: { question: string; context: string }) => {
    const callbacks = await getLangchainCallbacks();
    const response = await chain.invoke(input, { callbacks });
    return response;
  },
  { name: "main" }
);
```

### `traceable` / RunTree API로 LangChain 하위 실행 추적하기(JS 전용)

!!! note

    `traceable`과 LangChain의 상호 운용성을 개선하고 있습니다. LangChain과 `traceable`을 함께 사용할 때는 다음과 같은 제한이 있습니다.

    1. RunnableLambda 컨텍스트의 `getCurrentRunTree()`로 얻은 RunTree를 변경해도 아무 효과가 없습니다.
    2. RunnableLambda에서 `getCurrentRunTree()`로 얻은 RunTree는 모든 RunTree 노드를 담고 있지 않을 수 있으므로 순회하지 않는 것이 좋습니다.
    3. 서로 다른 하위 실행이 같은 `execution_order`와 `child_execution_order` 값을 가질 수 있습니다. 따라서 극단적인 상황에서는 `start_time`에 따라 일부 실행의 순서가 달라질 수 있습니다.

경우에 따라 `traceable` 함수를 RunnableSequence의 일부로 실행하거나, `RunTree` API로 LangChain 실행의 하위 실행을 명령형으로 추적하고 싶을 수 있습니다. LangSmith 0.1.39와 @langchain/core 0.2.18부터는 RunnableLambda 안에서 `traceable`로 감싼 함수를 직접 호출할 수 있습니다.

```typescript
import { traceable } from "langsmith/traceable";
import { RunnableLambda } from "@langchain/core/runnables";
import { RunnableConfig } from "@langchain/core/runnables";

const tracedChild = traceable((input: string) => `Child Run: ${input}`, {
  name: "Child Run",
});

const parrot = new RunnableLambda({
  func: async (input: { text: string }, config?: RunnableConfig) => {
    return await tracedChild(input.text);
  },
});
```

![트레이스 트리](../../langsmith/img/trace-tree-manual-tracing.png.webp)

또는 `RunTree.fromRunnableConfig`를 사용해 LangChain의 [`RunnableConfig`](https://reference.langchain.com/python/langchain-core/runnables/config/RunnableConfig)를 동등한 RunTree 객체로 변환하거나, [`RunnableConfig`](https://reference.langchain.com/python/langchain-core/runnables/config/RunnableConfig)를 `traceable`로 감싼 함수의 첫 번째 인수로 전달할 수 있습니다.

=== "Traceable"

    ```typescript
    import { traceable } from "langsmith/traceable";
    import { RunnableLambda } from "@langchain/core/runnables";
    import { RunnableConfig } from "@langchain/core/runnables";

    const tracedChild = traceable((input: string) => `Child Run: ${input}`, {
      name: "Child Run",
    });

    const parrot = new RunnableLambda({
      func: async (input: { text: string }, config?: RunnableConfig) => {
        // Pass the config to existing traceable function
        await tracedChild(config, input.text);
        return input.text;
      },
    });
    ```

=== "Run Tree"

    ```typescript
    import { RunTree } from "langsmith/run_trees";
    import { RunnableLambda } from "@langchain/core/runnables";
    import { RunnableConfig } from "@langchain/core/runnables";

    const parrot = new RunnableLambda({
      func: async (input: { text: string }, config?: RunnableConfig) => {
        // create the RunTree from the RunnableConfig of the RunnableLambda
        const childRunTree = RunTree.fromRunnableConfig(config, {
          name: "Child Run",
        });

        childRunTree.inputs = { input: input.text };
        await childRunTree.postRun();

        childRunTree.outputs = { output: `Child Run: ${input.text}` };
        await childRunTree.patchRun();

        return input.text;
      },
    });
    ```

동영상 튜토리얼을 선호한다면 LangSmith 입문 강좌의 [추적하는 다른 방법 동영상](https://academy.langchain.com/pages/intro-to-langsmith-preview)을 확인하세요.
