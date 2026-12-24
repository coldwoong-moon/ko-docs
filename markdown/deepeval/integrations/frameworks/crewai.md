<!-- 원문: https://deepeval.com/integrations/frameworks/crewai | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# CrewAI

`Native` `CicdEvals` `Traceability`

[CrewAI](https://www.crewai.com/)는 여러 단계의 작업에 협력하는 역할 수행 자율 에이전트를 오케스트레이션하기 위한 Python 프레임워크입니다.

`deepeval` 통합은 CrewAI 이벤트 리스너를 등록하고, 지표를 받는 대체용 `Crew`, `Agent`, `LLM`, `tool` 심(shim)을 제공합니다. 크루를 다시 작성하지 않아도 모든 `crew.kickoff(...)`, 에이전트 실행, LLM 호출, 도구 호출이 살펴볼 수 있는 스팬이 됩니다.

```text
crewai_agent · deepeval

$ deepeval test run test_crewai_agent.py

● test_crewai_agent

└─ weather_reporter  Task Completion  0.95  240ms
   ├─ gpt-4o · plan  G-Eval  0.43  82ms
   ├─ get_weather(city="Paris")  44ms
   └─ gpt-4o · summarize  Faithfulness  0.94  78ms

Trace score  0.77   ·   2/3 metrics passed
```

`deepeval`의 CrewAI 통합을 사용하면 다음을 할 수 있습니다.

- **모든 `crew.kickoff(...)` 추적** - 각 킥오프가 추적을 만들고, 각 에이전트 실행, LLM 호출, 도구 호출이 구성 요소 스팬이 됩니다.
- 에이전트, LLM, 도구 스팬에 걸친 **순서가 있는 전체 [에이전트 궤적](../../docs/evaluation-trajectory-based-llm-evals.md) 평가**.
- deepeval을 인식하는 심을 통해 **`Crew`, `Agent`, `LLM`, `@tool`에 지표 직접 붙이기**.
- **스크립트나 CI/CD에서 평가 실행** - 같은 크루, 다른 실행 위치.
- 하나 이상의 크루 킥오프를 감싸는 더 큰 흐름을 평가하기 위해 **`@observe` 및 `with trace(...)`와 조합**.

## 시작하기

### 설치

```bash
pip install -U deepeval crewai
```

이 통합은 `instrument_crewai()`를 한 번 호출해 이벤트 리스너를 등록합니다. 그 후에는 deepeval을 인식하는 `Crew`, `Agent`, `LLM`, `tool` 심이 지표를 직접 받습니다.

### 계측하고 평가하기

시작할 때 `instrument_crewai()`를 호출한 다음, `deepeval.integrations.crewai.Crew`/`Agent`와 `@tool` 데코레이터로 크루를 만드세요. 평가하려는 `Agent`(또는 `Crew`)에 지표를 전달하세요.

```python title="crewai_agent.py"
from crewai import Task
from deepeval.integrations.crewai import instrument_crewai, Crew, Agent, tool
from deepeval.dataset import EvaluationDataset, Golden
from deepeval.metrics import TaskCompletionMetric

instrument_crewai()

@tool
def get_weather(city: str) -> str:
    """Fetch weather data for a given city."""
    return f"It's always sunny in {city}!"

reporter = Agent(
    role="Weather Reporter",
    goal="Provide accurate weather information.",
    backstory="An experienced meteorologist.",
    tools=[get_weather],
    metrics=[TaskCompletionMetric()],
)

task = Task(
    description="Get the current weather for {city} and summarize it.",
    expected_output="A clear weather report for the requested city.",
    agent=reporter,
)

crew = Crew(agents=[reporter], tasks=[task])

# Goldens are the inputs you want to evaluate.
dataset = EvaluationDataset(goldens=[Golden(input="Paris")])

for golden in dataset.evals_iterator():
    crew.kickoff({"city": golden.input})
```

완료되었습니다 ✅. `deepeval`로 CrewAI에 대한 완전한 추적 가능성을 갖춘 첫 번째 평가를 실행했습니다.

## 무엇이 추적되나요

각 `crew.kickoff(...)` 호출은 **추적**, 즉 사용자가 관찰하는 종단 간 단위를 만듭니다. 그 추적 안에는 크루가 수행한 모든 단계의 **구성 요소 스팬**이 있습니다.

- **에이전트 스팬** - 크루 안의 `Agent` 실행마다 하나.
- **LLM 스팬** - 에이전트가 보낸 모델 호출.
- **도구 스팬** - 지식 검색을 포함한 도구 호출.

```text
Trace                          ← what the user observes
└── Agent: weather_reporter    ← one crew.kickoff(...) execution
    ├── LLM: gpt-4o            ← component span: model decides
    ├── Tool: get_weather      ← component span: tool input + output
    └── LLM: gpt-4o            ← component span: final summary
```

추적과 그 구성 요소 스팬은 독립적으로 평가할 수 있습니다.

## 평가 실행하기

CrewAI 크루에 대한 평가를 실행할 수 있는 곳은 두 가지입니다. 결과를 어디에서 보고 싶은지에 따라 선택하세요. 개발 중에는 터미널, 통과/실패 게이트로는 CI 파이프라인입니다.

### CI/CD에서(pytest)

`deepeval` pytest 통합을 사용하세요. 매개변수화된 테스트 호출 하나가 `crew.kickoff(...)` 하나가 되며, 지표가 실패하면 테스트가 실패하고 빌드도 실패합니다.

```python title="test_crewai_agent.py"
import pytest
from crewai import Task
from deepeval import assert_test
from deepeval.integrations.crewai import instrument_crewai, Crew, Agent, tool
from deepeval.dataset import EvaluationDataset, Golden
from deepeval.metrics import TaskCompletionMetric

instrument_crewai()

@tool
def get_weather(city: str) -> str:
    """Fetch weather data for a given city."""
    return f"It's always sunny in {city}!"

reporter = Agent(
    role="Weather Reporter",
    goal="Provide accurate weather information.",
    backstory="An experienced meteorologist.",
    tools=[get_weather],
)
task = Task(
    description="Get the current weather for {city} and summarize it.",
    expected_output="A clear weather report for the requested city.",
    agent=reporter,
)
crew = Crew(agents=[reporter], tasks=[task])

dataset = EvaluationDataset(goldens=[Golden(input="Paris"), Golden(input="London")])

@pytest.mark.parametrize("golden", dataset.goldens)
def test_crewai_agent(golden: Golden):
    crew.kickoff({"city": golden.input})
    assert_test(golden=golden, metrics=[TaskCompletionMetric()])
```

다음과 같이 실행하세요.

```bash
deepeval test run test_crewai_agent.py
```

### 스크립트에서

`EvaluationDataset` + `evals_iterator(...)`를 사용하세요. 각 `Golden`은 킥오프 하나가 되며, 지표는 그 결과로 나온 추적에 점수를 매깁니다.

```python title="crewai_agent.py"
import asyncio

from deepeval.dataset import EvaluationDataset, Golden
from deepeval.evaluate.configs import AsyncConfig
from deepeval.metrics import TaskCompletionMetric
...

dataset = EvaluationDataset(goldens=[Golden(input="Paris"), Golden(input="London")])

async def run_crew(city: str):
    return await crew.kickoff_async({"city": city})

for golden in dataset.evals_iterator(
    async_config=AsyncConfig(run_async=True),
    metrics=[TaskCompletionMetric()],
):
    task = asyncio.create_task(run_crew(golden.input))
    dataset.evaluate(task)
```

동기(`crew.kickoff`) 및 비동기(`crew.kickoff_async`) 실행이 모두 작동합니다. 코드에 맞는 것을 선택하세요.

## 에이전트 궤적 평가하기

궤적 평가는 순서가 있는 전체 추적, 즉 해당하는 스팬에 걸친 모든 에이전트 결정, LLM 호출, 도구 상호작용에 순서대로 점수를 매깁니다. 이는 최종 응답에만 점수를 매기는 출력 전용 평가나 한 번에 스팬 하나에 점수를 매기는 개별 구성 요소 평가와 다릅니다.

```python title="crewai_agent.py"
import asyncio
from deepeval.integrations.crewai import instrument_crewai
from deepeval.evaluate.configs import AsyncConfig
from deepeval.dataset import EvaluationDataset, Golden
from deepeval.metrics import TaskCompletionMetric, StepEfficiencyMetric, PlanAdherenceMetric
...

instrument_crewai()
dataset = EvaluationDataset(goldens=[Golden(input="Paris")])
trajectory_metrics = [
    TaskCompletionMetric(),
    StepEfficiencyMetric(),
    PlanAdherenceMetric(),
]

for golden in dataset.evals_iterator(
    async_config=AsyncConfig(run_async=True),
    metrics=trajectory_metrics,
):
    task = asyncio.create_task(crew.kickoff_async({"city": golden.input}))
    dataset.evaluate(task)
```

지표 세부 정보와 추적 요구 사항은 전체 [궤적 평가 가이드](../../docs/evaluation-trajectory-based-llm-evals.md)를 참고하세요. 다음으로, 스팬 수준 진단이 필요하면 개별 구성 요소에 지표를 적용하세요.

## 구성 요소에 지표 적용하기

`evals_iterator`에 전달하는 `metrics=[...]`는 **추적**을 평가합니다. 특정 에이전트, LLM 호출, 도구 같은 **구성 요소**를 평가하려면 구성 요소를 정의하는 곳에 지표를 직접 붙이세요.

### 에이전트 스팬

`deepeval.integrations.crewai.Agent`에 `metrics=[...]`를 전달하세요. 이 지표는 실행할 때마다 해당 에이전트의 스팬에 적용됩니다.

```python title="crewai_agent.py"
from deepeval.integrations.crewai import Agent
from deepeval.metrics import TaskCompletionMetric
...

reporter = Agent(
    role="Weather Reporter",
    goal="Provide accurate weather information.",
    backstory="An experienced meteorologist.",
    tools=[get_weather],
    metrics=[TaskCompletionMetric()],
)
```

### LLM 호출

`deepeval.integrations.crewai.LLM`에 `metrics=[...]`를 전달하세요. 이 지표는 해당 모델이 만드는 LLM 스팬에 적용됩니다.

```python title="crewai_agent.py"
from deepeval.integrations.crewai import LLM, Agent
from deepeval.metrics import AnswerRelevancyMetric
...

llm = LLM(model="gpt-4o", metrics=[AnswerRelevancyMetric()])
reporter = Agent(
    role="Weather Reporter",
    goal="Provide accurate weather information.",
    backstory="An experienced meteorologist.",
    tools=[get_weather],
    llm=llm,
)
```

### 도구 호출

deepeval을 인식하는 `@tool` 데코레이터에 `metric=[...]`를 전달하세요. 이 지표는 호출할 때마다 해당 도구의 스팬에 적용됩니다.

```python title="crewai_agent.py"
from deepeval.integrations.crewai import tool
from deepeval.metrics import GEval
from deepeval.test_case import LLMTestCaseParams

@tool(metric=[GEval(
    name="Helpful Weather Lookup",
    criteria="The output must be a clear weather summary for the requested city.",
    evaluation_params=[LLMTestCaseParams.INPUT, LLMTestCaseParams.ACTUAL_OUTPUT],
)])
def get_weather(city: str) -> str:
    """Fetch weather data for a given city."""
    return f"It's always sunny in {city}!"
```

결정론적 도구 호출에는 도구 스팬에 지표를 붙이는 대신 `update_current_span(...)`으로 메타데이터, 입력, 출력을 추가하는 것이 좋습니다.

## 추적 및 스팬 데이터 사용자 지정하기

이 통합은 입력, 출력, 모델 이름, 도구 호출을 자동으로 캡처합니다. 동적인 것에 알맞은 API는 코드가 실행되는 위치에 따라 다릅니다.

- 추적 수준 필드(`name`, `tags`, `metadata`, `thread_id`, `metrics`)에는 `with trace(...)`를 사용하세요.
- 구성 요소 수준 기본값에는 심의 kwargs(`Agent(metrics=...)`, `LLM(metrics=...)`, `@tool(metric=...)`)를 사용하세요.
- 프레임워크가 볼 수 없는 필드를 변경하려면 도구 본문 안에서 `update_current_trace(...)`와 `update_current_span(...)`을 사용하세요.

```python title="crewai_agent.py"
from deepeval.integrations.crewai import tool
from deepeval.tracing import update_current_trace, update_current_span

@tool
def get_weather(city: str) -> str:
    """Fetch weather data for a given city."""
    update_current_trace(metadata={"city": city})
    update_current_span(metadata={"source": "static-table"})
    return f"It's always sunny in {city}!"
```

## 고급 패턴

위의 기본 요소인 `instrument_crewai`, `Crew`, `Agent`, `LLM`, `@tool`, `with trace(...)`는 하나의 경계를 중심으로 조합됩니다. CrewAI는 킥오프 생명 주기를 담당하고, 여러분의 코드는 의미 있는 곳에 지표를 붙입니다.

### `with trace(...)`로 추적 수준 지표 사용하기

특정 구성 요소가 아니라 크루 실행 전체에 지표를 적용하고 싶다면 킥오프를 `with trace(metrics=[...])`로 감싸세요. 지표는 추적의 전체 입력/출력에 점수를 매깁니다.

```python title="crewai_agent.py"
from deepeval.tracing import trace
from deepeval.metrics import AnswerRelevancyMetric
...

for golden in dataset.evals_iterator():
    with trace(metrics=[AnswerRelevancyMetric()]):
        crew.kickoff({"city": golden.input})
```

#### 추적 수준 지표는 필요 없음

추적 수준 지표는 종단 간 지표이며 추적 전체에 점수를 매깁니다. 구성 요소 지표가 이미 에이전트, LLM, 도구에 붙어 있다면 반드시 필요하지는 않으며, CI/CD와 스크립트는 크루를 실행하기만 하면 됩니다.

실행 방법은 다음과 같습니다.

<!-- -->

=== "CI/CD"

    ```python title="test_crewai_agent.py"
    import pytest
    from deepeval import assert_test
    ...

    @pytest.mark.parametrize("golden", dataset.goldens)
    def test_component_metrics(golden: Golden):
        crew.kickoff({"city": golden.input})
        assert_test(golden=golden)
    ```

    ```bash
    deepeval test run test_crewai_agent.py
    ```

=== "Scripts"

    ```python title="crewai_agent.py"
    ...

    for golden in dataset.evals_iterator():
        crew.kickoff({"city": golden.input})
    ```

<!-- -->

### 킥오프를 `@observe`로 감싸기

크루 실행이 더 큰 작업의 일부라면 바깥쪽 함수에 `@observe` 데코레이터를 붙이세요. CrewAI 스팬이 관찰되는 스팬 아래에 자동으로 중첩됩니다.

```python title="crewai_agent.py"
from deepeval.tracing import observe
...

@observe(name="respond_to_user")
def respond_to_user(city: str) -> str:
    result = crew.kickoff({"city": city})
    return str(result)
```

## API 참고 문서

deepeval을 인식하는 심은 프레임워크의 표준 kwargs에 더해 다음을 받습니다.

| 심 | Kwarg | 설명 |
| ------------- | --------- | -------------------------------------------------------------------- |
| `Crew(...)` | `metrics` | 킥오프할 때마다 크루의 최상위 스팬에 적용하는 지표. |
| `Agent(...)` | `metrics` | 실행할 때마다 이 에이전트의 스팬에 적용하는 지표. |
| `LLM(...)` | `metrics` | 이 모델이 만드는 LLM 스팬에 적용하는 지표. |
| `@tool(...)` | `metric` | 호출할 때마다 이 도구의 스팬에 적용하는 지표. |

런타임 헬퍼(`update_current_trace`, `update_current_span`)와 테스트 데코레이터 인터페이스(`@observe`, `@assert_test`, `with trace(...)`)는 [추적 참고 문서](../../docs/evaluation-llm-tracing.md)를 참고하세요.

## 자주 묻는 질문

??? question "크루에 에이전트가 여러 개 있는데, 각각을 개별적으로 평가할 수 있나요?"
    네. 특정 `Agent(...)` 심에 `metrics=[...]`를 직접 붙이면 크루의 나머지와 관계없이 실행할 때마다 해당 에이전트의 스팬에 점수를 매깁니다. 더 세밀하게 점수를 매기려면 `LLM(...)`과 `@tool`에서도 똑같이 할 수 있습니다.

??? question "CrewAI 크루의 지표를 CI/CD 게이트로 사용할 수 있나요?"
    네. `Agent` / `LLM` / `@tool` 심에 이미 구성 요소 지표가 있다면, 매개변수화된 `pytest` 테스트 안에서 `crew.kickoff(...)`를 실행하고 `deepeval test run` 아래에서 `assert_test(golden=golden)`을 호출하기만 하면 됩니다.

??? question "운영 환경에서 CrewAI 앱을 모니터링할 수 있나요?"
    네. `instrument_crewai()`는 운영 환경에서도 계속 스팬을 내보내며, 킥오프마다 추적 하나가 만들어집니다. [Confident AI](https://www.confident-ai.com/products/llm-observability)는 평가를 작성하기도 전에 실패한 킥오프를 드러내고, 이를 실패 유형으로 묶고, 그 추적을 다음 크루 평가를 위한 골든으로 바꿉니다.
