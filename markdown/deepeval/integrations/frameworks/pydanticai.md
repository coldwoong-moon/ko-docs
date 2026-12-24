<!-- 원문: https://deepeval.com/integrations/frameworks/pydanticai | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Pydantic AI

`Otel` `CicdEvals` `Traceability`

[Pydantic AI](https://ai.pydantic.dev/)는 에이전트 출력과 LLM 상호작용에 대한 타입 안전성과 검증을 갖추고 생성형 AI로 운영 수준의 애플리케이션을 만들기 위한 Python 프레임워크입니다.

`deepeval` 통합은 자동으로 계측하여 Pydantic AI `Agent`에 대한 모든 호출을 추적합니다. 추적 구조를 직접 연결하지 않아도 모든 에이전트 실행, 도구 호출, LLM 호출이 살펴볼 수 있는 스팬이 됩니다.

```text
pydantic_ai_agent · deepeval

$ deepeval test run test_pydantic_ai_agent.py

● test_pydantic_ai_agent

└─ assistant  Answer Relevancy  0.93  180ms
   ├─ openai:gpt-5 · plan  G-Eval  0.41  62ms
   ├─ get_weather(city="Paris")  44ms
   └─ openai:gpt-5 · respond  Faithfulness  0.94  74ms

Trace score  0.76   ·   2/3 metrics passed
```

`deepeval`의 Pydantic AI 통합을 사용하면 다음을 할 수 있습니다.

- **모든 `Agent` 자동 계측** - 각 `agent.run(...)`이 추적을 만들고, 그 안의 각 LLM, 도구, 하위 에이전트 호출이 구성 요소 스팬이 됩니다.
- 에이전트, LLM, 도구 스팬에 걸친 **순서가 있는 전체 [에이전트 궤적](../../docs/evaluation-trajectory-based-llm-evals.md) 평가**.
- 어떤 `deepeval` 지표로든 **추적을 종단 간으로 평가하거나 모델/에이전트 구성 요소를 대상으로 평가**.
- **스크립트**(`evals_iterator`)**나 CI/CD**(`pytest` + `deepeval test run`)**에서 평가 실행** - 같은 지표, 두 가지 실행 위치.
- 도구 본문, 후처리기, 호출 위치 등 호출 스택의 어디에서든 **런타임에 추적 및 스팬 데이터 사용자 지정**.

## 버전 호환성

!!! warning "호환성 근거"
    과거 버전 대응 관계는 제공되지 않습니다. Pydantic AI 2.x를 지원하려면 `deepeval` 4.2.2 이상이 필요합니다.

| Pydantic AI 버전 | 호환되는 `deepeval` 버전 |
| --- | --- |
| `1.94.0` | `4.2.1` |
| `1.95.0` | `4.2.1` |
| `1.107.4` | `4.2.1` |
| `2.40.0` | `4.2.2` |

## 시작하기

### 설치

```bash
pip install -U deepeval "pydantic-ai-slim[openai]>=1.95,<3" opentelemetry-sdk opentelemetry-exporter-otlp-proto-http
```

내부적으로 이 통합은 Pydantic AI의 [OpenTelemetry 계측](https://ai.pydantic.dev/logfire/)을 `deepeval`의 스팬 프로세서에 연결합니다.

!!! info "Info"
    OTel을 직접 다룰 필요는 없지만, 이미 다른 곳으로 추적을 내보내고 있다면 알아 두면 좋습니다.

### 계측하고 평가하기

`Agent`의 `capabilities` 리스트에 있는 Pydantic AI의 `Instrumentation` 기능에 `DeepEvalInstrumentationSettings`를 전달하세요. 그때부터 모든 `agent.run(...)`, `agent.run_sync(...)`, `agent.run_stream(...)` 호출이 `deepeval`이 읽을 수 있는 추적을 만듭니다.

```python title="pydantic_ai_agent.py"
from pydantic_ai import Agent
from pydantic_ai.capabilities import Instrumentation
from deepeval.integrations.pydantic_ai import DeepEvalInstrumentationSettings
from deepeval.dataset import EvaluationDataset, Golden
from deepeval.metrics import TaskCompletionMetric

agent = Agent(
    "openai:gpt-5",
    system_prompt="Be concise, reply with one sentence.",
    capabilities=[Instrumentation(settings=DeepEvalInstrumentationSettings())],
)

# Goldens are the inputs you want to evaluate.
dataset = EvaluationDataset(goldens=[Golden(input="What's the weather in Paris?")])

# `evals_iterator` loop through goldens and applies metrics
for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
    agent.run_sync(golden.input) # Produces trace for evaluation
```

완료되었습니다 ✅. `deepeval`로 Pydantic AI에 대한 완전한 추적 가능성을 갖춘 첫 번째 평가를 실행했습니다.

## 무엇이 추적되나요

각 `agent.run(...)` 호출은 **추적**을 만듭니다. 추적은 들어가는 프롬프트부터 나오는 최종 출력까지 사용자가 관찰하는 종단 간 단위입니다. 그 추적 안에는 에이전트가 답을 만들기 위해 수행한 모든 단계의 **구성 요소 스팬**이 있습니다.

- **LLM 스팬** - 실행 안의 LLM 호출마다 하나.
- **도구 스팬** - 도구 호출마다 하나.
- **에이전트 스팬** - 하위 에이전트 호출(위임, 핸드오프)의 경우 중첩됨.

동기, 비동기, 스트리밍 경로가 모두 같은 계측을 거치므로 서로 다르게 구성할 것은 없습니다.

```text
Trace                           ← what the user observes (end-to-end)
└── Agent: assistant            ← one agent.run(...) call
    ├── LLM: openai:gpt-5       ← component span: model decides which tool to call
    ├── Tool: get_weather       ← component span: tool input + output
    └── LLM: openai:gpt-5       ← component span: model produces the final answer
```

추적과 그 구성 요소 스팬은 독립적으로 평가할 수 있습니다. 다음 두 섹션에서는 이러한 평가를 실행하는 방법을 설명합니다.

## 평가 실행하기

Pydantic AI 에이전트에 대한 평가를 실행할 수 있는 곳은 두 가지입니다. 결과를 어디에서 보고 싶은지에 따라 선택하세요. 노트북 세션 중에는 터미널, 통과/실패 게이트로는 CI 파이프라인입니다. 지표 정의는 둘 다 같습니다.

### CI/CD에서(pytest)

`deepeval` pytest 통합을 사용하세요. 매개변수화된 테스트 호출 하나가 에이전트 실행 하나가 되며, 지표가 실패하면 테스트가 실패하고 빌드도 실패합니다. 회귀 게이트와 병합 전 검사에 알맞은 방식입니다.

모듈 범위에 `EvaluationDataset`을 정의하고, 그 골든으로 테스트를 매개변수화하고, 테스트 안에서 에이전트를 호출한 다음, `assert_test`가 방금 만들어진 추적을 평가하게 하세요.

```python title="test_pydantic_ai_agent.py"
import pytest

from pydantic_ai import Agent
from pydantic_ai.capabilities import Instrumentation
from deepeval import assert_test
from deepeval.dataset import EvaluationDataset, Golden
from deepeval.integrations.pydantic_ai import DeepEvalInstrumentationSettings
from deepeval.metrics import AnswerRelevancyMetric

agent = Agent(
    "openai:gpt-5",
    system_prompt="Be concise, reply with one sentence.",
    capabilities=[
        Instrumentation(settings=DeepEvalInstrumentationSettings(name="my-agent"))
    ],
)

dataset = EvaluationDataset(
    goldens=[
        Golden(input="What's the weather in Paris?"),
        Golden(input="What's the weather in London?"),
    ]
)

@pytest.mark.parametrize("golden", dataset.goldens)
def test_agent(golden: Golden):
    agent.run_sync(golden.input)
    assert_test(golden=golden, metrics=[AnswerRelevancyMetric()])
```

다음과 같이 실행하세요.

```bash
deepeval test run test_pydantic_ai_agent.py
```

`evals_iterator`에서 사용한 것과 같은 지표가 여기에서도 그대로 작동합니다. 유일한 차이는 실패가 표시되는 곳이 노트북 셀이 아니라 CI 배지라는 점입니다.

### 스크립트에서

`EvaluationDataset` + `evals_iterator(...)`를 사용하세요. 각 `Golden`은 에이전트 실행 하나가 되며, 지표는 그 결과로 나온 추적에 점수를 매깁니다. 임시 실행, 노트북, 일회성 비교에 알맞은 방식입니다.

```python title="pydantic_ai_agent.py"
import asyncio

from pydantic_ai import Agent
from pydantic_ai.capabilities import Instrumentation
from deepeval.dataset import EvaluationDataset, Golden
from deepeval.evaluate.configs import AsyncConfig
from deepeval.integrations.pydantic_ai import DeepEvalInstrumentationSettings
from deepeval.metrics import AnswerRelevancyMetric

agent = Agent(
    "openai:gpt-5",
    system_prompt="Be concise, reply with one sentence.",
    capabilities=[
        Instrumentation(settings=DeepEvalInstrumentationSettings(name="my-agent"))
    ],
)

dataset = EvaluationDataset(
    goldens=[
        Golden(input="What's the weather in Paris?"),
        Golden(input="What's the weather in London?"),
    ]
)
answer_relevancy = AnswerRelevancyMetric()

for golden in dataset.evals_iterator(
    async_config=AsyncConfig(run_async=True),
    metrics=[answer_relevancy],
):
    task = asyncio.create_task(agent.run(golden.input))
    dataset.evaluate(task)
```

`evals_iterator`는 비동기에 적합합니다. 각 호출을 `asyncio.create_task`로 감싸 `dataset.evaluate(...)`에 전달하면 여러 골든이 같은 데이터셋에 대해 동시에 실행됩니다.

## 에이전트 궤적 평가하기

궤적 평가는 순서가 있는 전체 추적, 즉 해당하는 스팬에 걸친 모든 에이전트 결정, LLM 호출, 도구 상호작용에 순서대로 점수를 매깁니다. 이는 최종 응답에만 점수를 매기는 출력 전용 평가나 한 번에 스팬 하나에 점수를 매기는 개별 구성 요소 평가와 다릅니다.

```python title="pydantic_ai_agent.py"
from pydantic_ai import Agent
from pydantic_ai.capabilities import Instrumentation
from deepeval.integrations.pydantic_ai import DeepEvalInstrumentationSettings
from deepeval.dataset import EvaluationDataset, Golden
from deepeval.metrics import TaskCompletionMetric, StepEfficiencyMetric, PlanAdherenceMetric

agent = Agent(
    "openai:gpt-5",
    capabilities=[Instrumentation(settings=DeepEvalInstrumentationSettings())],
)
dataset = EvaluationDataset(goldens=[Golden(input="What's the weather in Paris?")])
trajectory_metrics = [
    TaskCompletionMetric(),
    StepEfficiencyMetric(),
    PlanAdherenceMetric(),
]

for golden in dataset.evals_iterator(metrics=trajectory_metrics):
    agent.run_sync(golden.input)
```

지표 세부 정보와 추적 요구 사항은 전체 [궤적 평가 가이드](../../docs/evaluation-trajectory-based-llm-evals.md)를 참고하세요. 다음으로, 스팬 수준 진단이 필요하면 개별 구성 요소에 지표를 적용하세요.

## 구성 요소에 지표 적용하기

이전 섹션에서 `evals_iterator`에 전달한 `metrics=[...]`는 **추적**, 즉 사용자가 관찰하는 종단 간 동작을 평가합니다. 대신 특정 LLM 호출이나 에이전트 스팬 자체 같은 **구성 요소**를 평가하려면, 실행하기 전에 알맞은 `next_*_span(...)` 래퍼로 지표를 준비하세요.

### LLM 호출

`next_llm_span(metrics=[...])`도 같은 형태입니다. 도구의 효과와 분리해 LLM의 추론 단계를 평가하고 싶을 때 유용합니다.

```python title="pydantic_ai_agent.py"
from deepeval.tracing import next_llm_span

async def run_agent(prompt: str):
    with next_llm_span(metrics=[answer_relevancy]):
        return await agent.run(prompt)

for golden in dataset.evals_iterator(async_config=AsyncConfig(run_async=True)):
    task = asyncio.create_task(run_agent(golden.input))
    dataset.evaluate(task)
```

### 에이전트 스팬

`next_agent_span(metrics=[...])`은 에이전트 구성 요소 자체를 대상으로 합니다. 에이전트 스팬은 추적과 입력 및 출력을 공유하지만 별개의 단위입니다. (추적이 아니라) 에이전트 스팬에 특정해 지표를 적용하고 싶을 때 사용하세요.

```python title="pydantic_ai_agent.py"
from deepeval.tracing import next_agent_span

async def run_agent(prompt: str):
    with next_agent_span(metrics=[answer_relevancy]):
        return await agent.run(prompt)

for golden in dataset.evals_iterator(async_config=AsyncConfig(run_async=True)):
    task = asyncio.create_task(run_agent(golden.input))
    dataset.evaluate(task)
```

결정론적 도구 호출에는 도구 스팬에 지표를 붙이는 대신 `update_current_span(...)`으로 메타데이터, 입력, 출력을 추가하는 것이 좋습니다.

## 런타임에 추적 및 스팬 데이터 사용자 지정하기

`DeepEvalInstrumentationSettings`에 설정한 추적 수준 필드는 기본값이며, 해당 에이전트가 만드는 모든 추적에 적용됩니다. 동적인 것에 알맞은 API는 코드가 실행되는 위치에 따라 다릅니다.

Pydantic AI가 추적 구조의 대부분을 대신 만들어 주므로 에이전트, LLM, 도구 스팬은 대체로 `agent.run(...)` 뒤에 숨어 있습니다. `update_current_trace(...)`와 `update_current_span(...)` 같은 호출은 컨텍스트에 활성 `deepeval` 추적/스팬이 있을 때만 작동합니다. 실제로는 Pydantic이 함수가 실행되기 전에 이미 추적과 도구 스팬을 열어 두므로, Pydantic AI 도구 본문이 가장 명확한 변경 지점입니다.

도구 바깥에서 사용자 지정해야 한다면, 정적 기본값에는 `DeepEvalInstrumentationSettings`를, Pydantic이 만드는 다음 스팬의 구성을 준비하는 데는 `next_*_span(...)`을, 바깥쪽 작업을 직접 담당할 때는 `@observe` / `with trace(...)`를 사용하세요. 아래의 고급 섹션에서 이러한 시나리오를 보여 줍니다.

### 도구 안에서 추적 수준 필드 설정하기

`update_current_trace(...)`는 활성 추적을 변경합니다. 사용자 ID, 요청 ID, 검색된 문서 ID, 라우팅 결정처럼 실행 중에만 알 수 있는 메타데이터를 도구가 알아냈을 때 사용하세요.

```python title="pydantic_ai_agent.py"
from deepeval.tracing import update_current_trace
...

@agent.tool_plain
def fetch_user(user_id: str) -> dict:
    user = users_db.get(user_id)
    update_current_trace(
        metadata={"plan": user["plan"], "region": user["region"]},
    )
    return user
```

### 도구 안에서 스팬 수준 필드 설정하기

`update_current_span(...)`은 Pydantic AI가 방금 연 스팬에 기록하며, 도구 본문 안에서 호출하면 일반적으로 도구 스팬입니다. 도구를 재구성하지 않고 도구 호출 메타데이터(캐시 적중, 다운스트림 ID, 검색 컨텍스트)를 태그할 때 유용합니다.

```python title="pydantic_ai_agent.py"
from deepeval.tracing import update_current_span
...

@agent.tool_plain
def get_weather(city: str) -> str:
    cache_hit, value = weather_cache.lookup(city)
    update_current_span(
        metadata={"cache_hit": cache_hit, "city": city},
        output=value,
    )
    return value
```

일반적인 규칙은 다음과 같습니다. 설정은 기본값을 담고, `next_*_span(...)`은 Pydantic이 스팬을 열기 전에 변경 사항을 준비하며, `update_current_*(...)`는 코드가 이미 활성 추적/스팬 안에 있을 때만 변경합니다.

## 고급 패턴

위의 기본 요소인 `DeepEvalInstrumentationSettings`, `@observe`, `with trace(...)`, `next_*_span(...)`, `update_current_*(...)`는 하나의 경계를 중심으로 조합됩니다. Pydantic AI는 자동 계측된 스팬을 담당하고, 여러분의 코드는 실제로 볼 수 있는 곳에서 이를 사용자 지정합니다. 바깥쪽 워크플로를 직접 담당할 때는 `@observe`나 `with trace(...)`를, Pydantic이 만드는 스팬이 존재하기 전에 구성하려면 `next_*_span(...)`을, 도구나 관찰되는 함수가 이미 추적 안에서 실행 중일 때는 `update_current_*(...)`를 사용하세요.

### `next_*_span`으로 하위 에이전트 평가하기

`next_*_span(metrics=[...])`은 다음 일치하는 Pydantic AI 구성 요소 스팬을 위한 지표를 준비합니다. 전체 추적 대신 하위 에이전트나 모델 단계를 평가하고 싶을 때 사용하세요. 점수를 매기려는 스팬에 맞는 헬퍼인 `next_agent_span(...)`이나 `next_llm_span(...)`을 선택하세요.

```python title="pydantic_ai_agent.py"
from deepeval.tracing import next_agent_span
...

async def run_agent(prompt: str):
    with next_agent_span(metrics=[answer_relevancy]):
        return await agent.run(prompt)
```

#### 추적 수준 지표는 필요 없음

추적 수준 지표는 종단 간 지표이며 추적 전체에 점수를 매깁니다. 여기에서는 `AnswerRelevancyMetric`이 다음 에이전트 스팬에 붙어 있으므로 반드시 필요하지는 않으며, CI/CD와 스크립트는 하위 에이전트를 실행하기만 하면 됩니다.

실행 방법은 다음과 같습니다.

<!-- -->

=== "CI/CD"

    ```python title="test_pydantic_ai_agent.py"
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
    deepeval test run test_pydantic_ai_agent.py
    ```

=== "Scripts"

    ```python title="pydantic_ai_agent.py"
    ...

    for golden in dataset.evals_iterator(async_config=AsyncConfig(run_async=True)):
        task = asyncio.create_task(run_agent(golden.input))
        dataset.evaluate(task)
    ```

<!-- -->

### 에이전트 실행을 `@observe`로 감싸기

에이전트 실행이 최상위 작업 단위가 아니라면(예: 에이전트를 호출하고 결과를 후처리하는 `respond_to_user(...)` 함수), 바깥쪽 함수에 `@observe` 데코레이터를 붙일 수 있습니다. Pydantic AI 스팬이 `@observe` 스팬 아래에 자동으로 중첩되며, 그 결과 여러분의 함수를 루트로 하고 에이전트 실행이 그 안에 있는 하나의 추적이 만들어집니다.

```python title="pydantic_ai_agent.py"
from deepeval.tracing import observe
...

@observe(name="respond_to_user")
async def respond_to_user(prompt: str) -> str:
    result = await agent.run(prompt)
    return result.output.strip().upper()
```

### 한 추적 아래의 여러 에이전트 실행

하나의 논리적 작업 단위가 여러 에이전트 호출을 수행한다면(예: 계획 에이전트 다음에 작업 에이전트), `with trace(...)`로 묶어 trace_id를 공유하고 하나의 루트 아래에 형제로 표시되게 하세요.

```python title="pydantic_ai_agent.py"
from deepeval.tracing import trace
...

async def run_pipeline(prompt: str):
    with trace(name="planner_then_worker"):
        plan = await planner.run(prompt)
        return await worker.run(plan.output)
```

### 네이티브 `@observe` 스팬과 Pydantic AI 스팬 함께 사용하기

`@observe`는 최상위 함수뿐 아니라 모든 함수에서 작동합니다. 도구 본문 안의 내부 헬퍼에 데코레이터를 붙이면 추적에 네이티브 `deepeval` 스팬이 추가됩니다. 검색 단계, 순위 지정기 호출, 그 밖에 Pydantic AI가 보지 못하는 도구 하위 로직을 평가할 때 유용합니다.

```python title="pydantic_ai_agent.py"
from deepeval.tracing import observe
...

@observe(name="rerank")
def rerank(docs: list[str], query: str) -> list[str]:
    return sorted(docs, key=lambda d: -score(d, query))

@agent.tool_plain
def retrieve(query: str) -> list[str]:
    raw = vector_store.search(query)
    return rerank(raw, query)
```

## API 참고 문서

`DeepEvalInstrumentationSettings(...)`는 다음과 같은 추적 수준 kwargs를 받습니다. 각각은 기본값이며 항상 런타임 호출이 우선합니다.

| Kwarg | 타입 | 설명 |
| --- | --- | --- |
| `name` | `str` | 기본 추적 이름. 런타임에 `update_current_trace`로 재정의합니다. |
| `thread_id` | `str` | 기본 스레드 식별자. 대화 턴을 묶는 데 유용합니다. |
| `metadata` | `dict` | 기본 추적 메타데이터. 런타임 재정의와 병합되며 런타임이 우선합니다. |
| `tags` | `list[str]` | 이 에이전트가 만드는 모든 추적에 적용하는 기본 태그. |
| `environment` | `str` | `"development"`, `"staging"`, `"production"`, `"testing"` 중 하나. |

런타임 헬퍼(`update_current_trace`, `update_current_span`, `next_agent_span`, `next_llm_span`)와 테스트 데코레이터 인터페이스(`@observe`, `@assert_test`, `with trace(...)`)는 [추적 참고 문서](../../docs/evaluation-llm-tracing.md)를 참고하세요.

## 자주 묻는 질문

??? question "위임된 하위 에이전트를 따로 평가할 수 있나요?"
    네. 하위 에이전트 호출(위임과 핸드오프)은 이미 자체 에이전트 스팬으로 중첩됩니다. `with next_agent_span(metrics=[...])`으로 그중 하나를 위한 지표를 준비하거나, `next_llm_span(...)`으로 모델 단계를 대상으로 지정해 따로 점수를 매기세요.

??? question "이 Pydantic AI 평가를 Pytest로 실행할 수 있나요?"
    네. `capabilities=[Instrumentation(settings=DeepEvalInstrumentationSettings())]`로 `Agent`를 만들고, 매개변수화된 `pytest` 테스트에서 실행하고, `assert_test(...)`와 `deepeval test run`으로 빌드를 게이트하세요.

??? question "운영 환경에서 Pydantic AI 에이전트를 모니터링할 수 있나요?"
    네. `DeepEvalInstrumentationSettings(...)`에 `environment="production"`을 설정하세요. [Confident AI](https://www.confident-ai.com/products/llm-observability)가 누군가 평가를 작성하기도 전에 실패한 Pydantic AI 추적을 드러내고 골든으로 바꿔 주므로, 다음 평가는 실제로 문제가 생긴 실행을 테스트합니다.
