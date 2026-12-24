<!-- 원문: https://deepeval.com/integrations/frameworks/llamaindex | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# LlamaIndex

`Native` `CicdEvals` `Traceability`

[LlamaIndex](https://www.llamaindex.ai/)는 데이터 수집, 인덱싱, 검색 증강 생성을 위한 오케스트레이션 프레임워크이며, 에이전트와 워크플로 기본 요소를 일급으로 지원합니다.

`deepeval` 통합은 워크플로 실행, 에이전트 단계, LLM 채팅, 검색, 도구 호출 등 모든 디스패치를 살펴볼 수 있는 스팬으로 바꾸는 LlamaIndex 이벤트 핸들러를 등록하며, LlamaIndex 앱을 다시 작성할 필요가 없습니다.

```text
llamaindex_agent · deepeval

$ deepeval test run test_llamaindex_agent.py

● test_llamaindex_agent

└─ math_agent  Task Completion  0.95  210ms
   ├─ gpt-4o-mini · plan  G-Eval  0.43  70ms
   ├─ multiply(a=8, b=6)  32ms
   └─ gpt-4o-mini · respond  Faithfulness  0.94  76ms

Trace score  0.77   ·   2/3 metrics passed
```

`deepeval`의 LlamaIndex 통합을 사용하면 다음을 할 수 있습니다.

- **모든 워크플로/에이전트 실행 추적** - 각 `agent.run(...)`이 추적을 만들고, 각 LLM, 도구, 리트리버 호출이 구성 요소 스팬이 됩니다.
- 에이전트, LLM, 도구, 리트리버 스팬에 걸친 **순서가 있는 전체 [에이전트 궤적](../../docs/evaluation-trajectory-based-llm-evals.md) 평가**.
- `LlmSpanContext`와 `AgentSpanContext`를 통해 어떤 `deepeval` 지표로든 **추적 또는 모델/에이전트 구성 요소 평가**.
- **스크립트나 CI/CD에서 평가 실행** - 같은 디스패처, 다른 실행 위치.
- 하나 이상의 LlamaIndex 실행을 감싸는 더 큰 흐름을 평가하기 위해 **`@observe` 및 `with trace(...)`와 조합**.

## 시작하기

### 설치

```bash
pip install -U deepeval llama-index llama-index-llms-openai
```

이 통합은 LlamaIndex의 계측 디스패처에 `BaseEventHandler`와 `BaseSpanHandler`를 등록합니다. 그 후에는 모든 워크플로/에이전트 실행이 이벤트를 디스패치하고 `deepeval`이 이를 스팬으로 바꿉니다.

### 계측하고 평가하기

시작할 때 `instrument_llama_index(get_dispatcher())`를 한 번 호출하세요. 에이전트 스팬을 평가하려면 각 에이전트 실행을 `with trace(agent_span_context=AgentSpanContext(metrics=[...]))`로 감싸세요.

```python title="llamaindex_agent.py"
import asyncio

from llama_index.llms.openai import OpenAI
from llama_index.core.agent import FunctionAgent
import llama_index.core.instrumentation as instrument

from deepeval.integrations.llama_index import instrument_llama_index
from deepeval.tracing import trace, AgentSpanContext
from deepeval.dataset import EvaluationDataset, Golden
from deepeval.evaluate.configs import AsyncConfig
from deepeval.metrics import TaskCompletionMetric

instrument_llama_index(instrument.get_dispatcher())

def multiply(a: float, b: float) -> float:
    """Multiply two numbers."""
    return a * b

agent = FunctionAgent(
    tools=[multiply],
    llm=OpenAI(model="gpt-4o-mini"),
    system_prompt="You are a helpful calculator.",
)

async def run_agent(prompt: str):
    with trace(agent_span_context=AgentSpanContext(metrics=[TaskCompletionMetric()])):
        return await agent.run(prompt)

# Goldens are the inputs you want to evaluate.
dataset = EvaluationDataset(goldens=[Golden(input="What is 8 multiplied by 6?")])

for golden in dataset.evals_iterator(async_config=AsyncConfig(run_async=True)):
    task = asyncio.create_task(run_agent(golden.input))
    dataset.evaluate(task)
```

완료되었습니다 ✅. `deepeval`로 LlamaIndex에 대한 완전한 추적 가능성을 갖춘 첫 번째 평가를 실행했습니다.

## 무엇이 추적되나요

각 LlamaIndex `Workflow` 또는 `agent.run(...)` 호출은 **추적**, 즉 사용자가 관찰하는 종단 간 단위를 만듭니다. 그 추적 안에는 LlamaIndex가 내보내는 모든 디스패치의 **구성 요소 스팬**이 있습니다.

- **에이전트 스팬** - `FunctionAgent.run`, `Workflow.run`, 중첩된 에이전트 단계.
- **LLM 스팬** - 채팅 모델 호출(`LLMChatStartEvent` / `LLMChatEndEvent`).
- **도구 스팬** - `call_tool` / `acall_tool` 호출.
- **리트리버 스팬** - 앱이 검색을 사용할 때의 리트리버 호출(`RetrievalEndEvent`).

```text
Trace                          ← what the user observes
└── Agent: math_agent          ← one agent.run(...) call
    ├── LLM: gpt-4o-mini       ← component span: model decides
    ├── Tool: multiply         ← component span: tool input + output
    └── LLM: gpt-4o-mini       ← component span: final answer
```

추적과 그 구성 요소 스팬은 독립적으로 평가할 수 있습니다.

## 평가 실행하기

LlamaIndex 앱에 대한 평가를 실행할 수 있는 곳은 두 가지입니다. 결과를 어디에서 보고 싶은지에 따라 선택하세요. 개발 중에는 터미널, 통과/실패 게이트로는 CI 파이프라인입니다.

### CI/CD에서(pytest)

`deepeval` pytest 통합을 사용하세요. 매개변수화된 테스트 호출 하나가 `agent.run(...)` 하나가 되며, 지표가 실패하면 테스트가 실패하고 빌드도 실패합니다.

```python title="test_llamaindex_agent.py"
import asyncio
import pytest

from llama_index.llms.openai import OpenAI
from llama_index.core.agent import FunctionAgent
import llama_index.core.instrumentation as instrument

from deepeval import assert_test
from deepeval.integrations.llama_index import instrument_llama_index
from deepeval.dataset import EvaluationDataset, Golden
from deepeval.metrics import TaskCompletionMetric

instrument_llama_index(instrument.get_dispatcher())

def multiply(a: float, b: float) -> float:
    """Multiply two numbers."""
    return a * b

agent = FunctionAgent(
    tools=[multiply],
    llm=OpenAI(model="gpt-4o-mini"),
    system_prompt="You are a helpful calculator.",
)
dataset = EvaluationDataset(goldens=[
    Golden(input="What is 8 multiplied by 6?"),
    Golden(input="What is 7 multiplied by 9?"),
])

@pytest.mark.parametrize("golden", dataset.goldens)
def test_llamaindex_agent(golden: Golden):
    asyncio.run(agent.run(golden.input))
    assert_test(golden=golden, metrics=[TaskCompletionMetric()])
```

다음과 같이 실행하세요.

```bash
deepeval test run test_llamaindex_agent.py
```

### 스크립트에서

`EvaluationDataset` + `evals_iterator(...)`를 사용하세요. 각 `Golden`은 에이전트 실행 하나가 되며, 지표는 그 결과로 나온 추적에 점수를 매깁니다.

```python title="llamaindex_agent.py"
import asyncio

from deepeval.dataset import EvaluationDataset, Golden
from deepeval.evaluate.configs import AsyncConfig
from deepeval.metrics import TaskCompletionMetric
...

dataset = EvaluationDataset(goldens=[
    Golden(input="What is 8 multiplied by 6?"),
    Golden(input="What is 7 multiplied by 9?"),
])

for golden in dataset.evals_iterator(
    async_config=AsyncConfig(run_async=True),
    metrics=[TaskCompletionMetric()],
):
    task = asyncio.create_task(agent.run(golden.input))
    dataset.evaluate(task)
```

LlamaIndex의 `agent.run(...)`은 비동기 전용이므로, 여기에서 `evals_iterator`는 `AsyncConfig(run_async=True)`와 `dataset.evaluate(task)`를 사용해 골든을 동시에 실행합니다.

## 에이전트 궤적 평가하기

궤적 평가는 순서가 있는 전체 추적, 즉 해당하는 스팬에 걸친 모든 에이전트 결정, LLM 호출, 도구 상호작용, 검색 단계에 순서대로 점수를 매깁니다. 이는 최종 응답에만 점수를 매기는 출력 전용 평가나 한 번에 스팬 하나에 점수를 매기는 개별 구성 요소 평가와 다릅니다.

```python title="llamaindex_agent.py"
import asyncio
import llama_index.core.instrumentation as instrument
from deepeval.integrations.llama_index import instrument_llama_index
from deepeval.evaluate.configs import AsyncConfig
from deepeval.dataset import EvaluationDataset, Golden
from deepeval.metrics import TaskCompletionMetric, StepEfficiencyMetric, PlanAdherenceMetric
...

instrument_llama_index(instrument.get_dispatcher())
dataset = EvaluationDataset(goldens=[Golden(input="What is 8 multiplied by 6?")])
trajectory_metrics = [
    TaskCompletionMetric(),
    StepEfficiencyMetric(),
    PlanAdherenceMetric(),
]

for golden in dataset.evals_iterator(
    async_config=AsyncConfig(run_async=True),
    metrics=trajectory_metrics,
):
    task = asyncio.create_task(agent.run(golden.input))
    dataset.evaluate(task)
```

지표 세부 정보와 추적 요구 사항은 전체 [궤적 평가 가이드](../../docs/evaluation-trajectory-based-llm-evals.md)를 참고하세요. 다음으로, 스팬 수준 진단이 필요하면 개별 구성 요소에 지표를 적용하세요.

## 구성 요소에 지표 적용하기

`evals_iterator`에 전달하는 `metrics=[...]`는 **추적**을 평가합니다. 특정 에이전트 스팬이나 LLM 호출 같은 **구성 요소**를 평가하려면 실행 전에 `AgentSpanContext`나 `LlmSpanContext`로 지표를 준비하세요.

### 에이전트 스팬

에이전트 스팬에 특정해 점수를 매기려면 `AgentSpanContext(metrics=[...])`를 사용하세요. 추적과 구별되는 에이전트 단계 자체에 지표를 적용하고 싶을 때 유용합니다.

```python title="llamaindex_agent.py"
from deepeval.tracing import trace, AgentSpanContext
from deepeval.metrics import TaskCompletionMetric
...

async def run_agent(prompt: str):
    with trace(agent_span_context=AgentSpanContext(metrics=[TaskCompletionMetric()])):
        return await agent.run(prompt)
```

### LLM 호출

LlamaIndex가 여는 다음 LLM 스팬에 점수를 매기려면 `LlmSpanContext(metrics=[...])`를 사용하세요. 모델의 추론 단계만 따로 평가하고 싶을 때 유용합니다.

```python title="llamaindex_agent.py"
from deepeval.tracing import trace, LlmSpanContext
from deepeval.metrics import AnswerRelevancyMetric
...

async def run_agent(prompt: str):
    with trace(llm_span_context=LlmSpanContext(metrics=[AnswerRelevancyMetric()])):
        return await agent.run(prompt)
```

결정론적 도구 호출에는 도구 스팬에 지표를 붙이는 대신 `update_current_span(...)`으로 메타데이터, 입력, 출력을 추가하는 것이 좋습니다.

## 추적 및 스팬 데이터 사용자 지정하기

이 통합은 입력, 출력, 모델 이름, 도구 호출을 자동으로 캡처합니다. 동적인 것에 알맞은 API는 코드가 실행되는 위치에 따라 다릅니다.

- 추적 수준 필드(`name`, `tags`, `metadata`, `thread_id`, `metrics`)에는 `with trace(...)`를 사용하세요.
- 구성 요소 수준의 지표 기본값과 평가 매개변수에는 `LlmSpanContext`와 `AgentSpanContext`를 사용하세요.
- 프레임워크가 볼 수 없는 필드를 변경하려면 도구 본문 안에서 `update_current_trace(...)`와 `update_current_span(...)`을 사용하세요.

```python title="llamaindex_agent.py"
from deepeval.tracing import update_current_span

def multiply(a: float, b: float) -> float:
    """Multiply two numbers."""
    update_current_span(metadata={"deterministic": True})
    return a * b
```

## 고급 패턴

위의 기본 요소인 `instrument_llama_index`, `LlmSpanContext`, `AgentSpanContext`, `@observe`, `with trace(...)`는 하나의 경계를 중심으로 조합됩니다. LlamaIndex는 디스패처 생명 주기를 담당하고, 여러분의 코드는 그것이 만드는 스팬에 지표를 준비합니다.

### 스팬 컨텍스트로 구성 요소 지표 준비하기

`AgentSpanContext`와 `LlmSpanContext`는 다음 일치하는 구성 요소 스팬을 위한 지표를 준비합니다. 전체 추적 대신 하위 단계를 평가하고 싶을 때 사용하세요.

```python title="llamaindex_agent.py"
from deepeval.tracing import trace, AgentSpanContext
from deepeval.metrics import TaskCompletionMetric
...

async def run_agent(prompt: str):
    with trace(agent_span_context=AgentSpanContext(metrics=[TaskCompletionMetric()])):
        return await agent.run(prompt)
```

#### 추적 수준 지표는 필요 없음

추적 수준 지표는 종단 간 지표이며 추적 전체에 점수를 매깁니다. 여기에서는 `TaskCompletionMetric`이 `AgentSpanContext`를 통해 에이전트 스팬에 붙어 있으므로 반드시 필요하지는 않으며, CI/CD와 스크립트는 에이전트를 실행하기만 하면 됩니다.

실행 방법은 다음과 같습니다.

<!-- -->

=== "CI/CD"

    ```python title="test_llamaindex_agent.py"
    import asyncio
    import pytest
    from deepeval import assert_test
    ...

    @pytest.mark.parametrize("golden", dataset.goldens)
    def test_agent_span(golden: Golden):
        asyncio.run(run_agent(golden.input))
        assert_test(golden=golden)
    ```

    ```bash
    deepeval test run test_llamaindex_agent.py
    ```

=== "Scripts"

    ```python title="llamaindex_agent.py"
    import asyncio
    ...

    for golden in dataset.evals_iterator(async_config=AsyncConfig(run_async=True)):
        task = asyncio.create_task(run_agent(golden.input))
        dataset.evaluate(task)
    ```

<!-- -->

### 에이전트 실행을 `@observe`로 감싸기

에이전트 실행이 더 큰 작업의 일부라면 바깥쪽 함수에 `@observe` 데코레이터를 붙이세요. LlamaIndex 스팬이 관찰되는 스팬 아래에 자동으로 중첩됩니다.

```python title="llamaindex_agent.py"
from deepeval.tracing import observe
...

@observe(name="respond_to_user")
async def respond_to_user(prompt: str) -> str:
    result = await agent.run(prompt)
    return str(result)
```

### 검색 평가하기

LlamaIndex 앱이 리트리버를 사용하면 검색 결과가 리트리버 스팬에 자동으로 캡처됩니다. 충실성 유형의 지표가 필요한 LLM에는 `retrieval_context`와 함께 `LlmSpanContext`를 준비하거나, 디스패처 이벤트를 통해 리트리버 스팬에 지표를 직접 적용하세요.

```python title="llamaindex_agent.py"
from deepeval.tracing import trace, LlmSpanContext
from deepeval.metrics import FaithfulnessMetric
...

async def run_rag(prompt: str):
    with trace(llm_span_context=LlmSpanContext(metrics=[FaithfulnessMetric()])):
        return await query_engine.aquery(prompt)
```

## API 참고 문서

`AgentSpanContext(...)`와 `LlmSpanContext(...)`는 다음 kwargs를 받습니다. 각각은 다음 일치하는 스팬이 만들어질 때 한 번 읽힙니다.

| Kwarg | 타입 | 설명 |
| ------------------- | ----------- | ---------------------------------------------------------------------------------------- |
| `metrics` | `list` | 다음 일치하는 스팬(에이전트 또는 LLM)에 적용하는 지표. |
| `expected_output` | `str` | 정답 기준과 비교하는 지표를 위한 참조 출력. |
| `expected_tools` | `list` | 도구를 고려하는 지표를 위한 참조 도구 호출. |
| `context` | `list[str]` | 모델이 답할 때 사용해야 하는 이상적인 컨텍스트. |
| `retrieval_context` | `list[str]` | 모델이 실제로 사용한 검색된 컨텍스트(LLM 전용. 충실성, 컨텍스트 관련성). |

`with trace(...)`는 추적 수준 kwargs(`name`, `tags`, `metadata`, `thread_id`, `metrics`)를 받습니다. [추적 참고 문서](../../docs/evaluation-llm-tracing.md)를 참고하세요.

## 자주 묻는 질문

??? question "에이전트 단계에 LLM 호출과 별도로 점수를 매길 수 있나요?"
    네. `with trace(...)` 안에서 `AgentSpanContext(metrics=[...])`로 에이전트 스팬에 지표를 준비하거나 `LlmSpanContext(metrics=[...])`로 모델 단계를 대상으로 하세요. 그러면 하위 에이전트와 그 안의 LLM 호출을 독립적으로 평가할 수 있습니다.

??? question "이 LlamaIndex 평가를 Pytest에서 실행할 수 있나요?"
    네. `instrument_llama_index(get_dispatcher())`를 한 번 호출하고, 매개변수화된 `pytest` 테스트 안에서 에이전트를 실행하고, `deepeval test run` 아래에서 `assert_test(...)`로 어서션하세요.

??? question "운영 환경에서 LlamaIndex 앱을 모니터링할 수 있나요?"
    네. 디스패처는 운영 환경에서도 계속 스팬을 내보내며, [Confident AI](https://www.confident-ai.com/products/llm-observability)는 평가를 작성하기도 전에 실패한 쿼리 엔진과 에이전트 추적을 드러낸 다음 골든으로 바꾸므로, 다음 오프라인 데이터셋이 실제로 고장 난 부분을 다루게 됩니다.
