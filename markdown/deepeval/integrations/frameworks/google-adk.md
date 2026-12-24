<!-- 원문: https://deepeval.com/integrations/frameworks/google-adk | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Google ADK

`Otel` `CicdEvals` `Traceability`

[Google ADK](https://google.github.io/adk-docs/)는 AI 에이전트를 만들고 평가하고 배포하기 위한 Google의 Agent Development Kit입니다.

`deepeval` 통합은 OpenTelemetry와 OpenInference를 통해 Google ADK를 자동으로 계측합니다. 추적 구조를 직접 연결하지 않아도 모든 에이전트 실행, 모델 호출, 도구 호출이 살펴볼 수 있는 스팬이 됩니다.

```text
google_adk_agent · deepeval

$ deepeval test run test_google_adk_agent.py

● test_google_adk_agent

└─ calculator_assistant  Task Completion  0.96  210ms
   ├─ gemini-2.0-flash · plan  G-Eval  0.44  82ms
   ├─ calculate(operation="multiply")  38ms
   └─ gemini-2.0-flash · respond  Faithfulness  0.95  70ms

Trace score  0.78   ·   2/3 metrics passed
```

`deepeval`의 Google ADK 통합을 사용하면 다음을 할 수 있습니다.

- **모든 ADK 에이전트 실행 자동 계측** - 각 `runner.run_async(...)`가 추적을 만들고, 각 LLM, 도구, 에이전트 호출이 구성 요소 스팬이 됩니다.
- 에이전트, LLM, 도구 스팬에 걸친 **순서가 있는 전체 [에이전트 궤적](../../docs/evaluation-trajectory-based-llm-evals.md) 평가**.
- 어떤 `deepeval` 지표로든 **추적 또는 모델/에이전트 구성 요소 평가**.
- **스크립트나 CI/CD에서 평가 실행** - 같은 지표, 다른 실행 위치.
- 도구 본문, 래퍼, 준비해 둔 스팬 구성에서 **런타임에 추적 및 스팬 데이터 사용자 지정**.

## 시작하기

### 설치

```bash
pip install -U deepeval google-adk opentelemetry-sdk opentelemetry-exporter-otlp-proto-http
```

내부적으로 이 통합은 Google ADK의 OpenInference 계측기를 사용하고, 그 OpenTelemetry 스팬을 `deepeval`의 스팬 프로세서로 보냅니다.

!!! info "Info"
    OTel을 직접 다룰 필요는 없습니다. `instrument_google_adk(...)`가 ADK 계측기와 `deepeval` 프로세서의 연결을 처리합니다.

### 계측하고 평가하기

ADK 에이전트를 실행하기 전에 `instrument_google_adk(...)`를 호출하세요. 그때부터 `deepeval`에서 ADK 스팬을 사용할 수 있습니다.

```python title="google_adk_agent.py"
import asyncio
from google.adk.agents import LlmAgent
from google.adk.runners import InMemoryRunner
from google.genai import types
from deepeval.integrations.google_adk import instrument_google_adk
from deepeval.dataset import EvaluationDataset, Golden
from deepeval.evaluate.configs import AsyncConfig
from deepeval.metrics import TaskCompletionMetric

instrument_google_adk()

agent = LlmAgent(model="gemini-2.0-flash", name="assistant", instruction="Be concise.")
runner = InMemoryRunner(agent=agent, app_name="deepeval-google-adk")

async def run_agent(prompt: str) -> str:
    session = await runner.session_service.create_session(app_name="deepeval-google-adk", user_id="demo-user")
    message = types.Content(role="user", parts=[types.Part(text=prompt)])
    async for event in runner.run_async(user_id="demo-user", session_id=session.id, new_message=message):
        if event.is_final_response() and event.content:
            return "".join(part.text for part in event.content.parts if getattr(part, "text", None))
    return ""

# Goldens are the inputs you want to evaluate.
dataset = EvaluationDataset(goldens=[Golden(input="What is 7 multiplied by 8?")])

# `evals_iterator` loops through goldens and applies metrics.
for golden in dataset.evals_iterator(async_config=AsyncConfig(run_async=True), metrics=[TaskCompletionMetric()]):
    task = asyncio.create_task(run_agent(golden.input)) # Produces trace for evaluation
    dataset.evaluate(task)
```

완료되었습니다 ✅. `deepeval`로 Google ADK에 대한 완전한 추적 가능성을 갖춘 첫 번째 평가를 실행했습니다.

## 무엇이 추적되나요

각 `runner.run_async(...)` 호출은 **추적**, 즉 사용자가 관찰하는 종단 간 단위를 만듭니다. 그 추적 안에는 모든 ADK 단계의 **구성 요소 스팬**이 있습니다.

- **에이전트 스팬** - ADK 에이전트 실행과 중첩된 에이전트 작업.
- **LLM 스팬** - ADK가 내보낸 Gemini / 모델 호출.
- **도구 스팬** - 에이전트가 호출한 Python 함수와 ADK 도구.

```text
Trace                              ← what the user observes
└── Agent: calculator_assistant     ← one runner.run_async(...) call
    ├── LLM: gemini-2.0-flash      ← component span: model plans
    ├── Tool: calculate            ← component span: tool input + output
    └── LLM: gemini-2.0-flash      ← component span: final answer
```

추적과 그 구성 요소 스팬은 독립적으로 평가할 수 있습니다.

## 평가 실행하기

Google ADK 에이전트에 대한 평가를 실행할 수 있는 곳은 두 가지입니다. 결과를 어디에서 보고 싶은지에 따라 선택하세요. 개발 중에는 터미널, 통과/실패 게이트로는 CI 파이프라인입니다.

### CI/CD에서(pytest)

`deepeval` pytest 통합을 사용하세요. 매개변수화된 테스트 호출 하나가 ADK 에이전트 실행 하나가 되며, 지표가 실패하면 테스트가 실패하고 빌드도 실패합니다.

```python title="test_google_adk_agent.py"
import asyncio
import pytest
from google.adk.agents import LlmAgent
from google.adk.runners import InMemoryRunner
from google.genai import types
from deepeval import assert_test
from deepeval.integrations.google_adk import instrument_google_adk
from deepeval.dataset import EvaluationDataset, Golden
from deepeval.metrics import TaskCompletionMetric

instrument_google_adk()

agent = LlmAgent(model="gemini-2.0-flash", name="assistant", instruction="Be concise.")
runner = InMemoryRunner(agent=agent, app_name="deepeval-google-adk")
dataset = EvaluationDataset(goldens=[
    Golden(input="What is 7 multiplied by 8?"),
    Golden(input="Summarize why tracing helps agents."),
])

async def run_agent(prompt: str) -> str:
    session = await runner.session_service.create_session(app_name="deepeval-google-adk", user_id="demo-user")
    message = types.Content(role="user", parts=[types.Part(text=prompt)])
    async for event in runner.run_async(user_id="demo-user", session_id=session.id, new_message=message):
        if event.is_final_response() and event.content:
            return "".join(part.text for part in event.content.parts if getattr(part, "text", None))
    return ""

@pytest.mark.parametrize("golden", dataset.goldens)
def test_google_adk_agent(golden: Golden):
    asyncio.run(run_agent(golden.input))
    assert_test(golden=golden, metrics=[TaskCompletionMetric()])
```

다음과 같이 실행하세요.

```bash
deepeval test run test_google_adk_agent.py
```

### 스크립트에서

`EvaluationDataset` + `evals_iterator(...)`를 사용하세요. 각 `Golden`은 ADK 에이전트 실행 하나가 되며, 지표는 그 결과로 나온 추적에 점수를 매깁니다.

```python title="google_adk_agent.py"
dataset = EvaluationDataset(goldens=[
    Golden(input="What is 7 multiplied by 8?"),
    Golden(input="Summarize why tracing helps agents."),
])

for golden in dataset.evals_iterator(async_config=AsyncConfig(run_async=True), metrics=[TaskCompletionMetric()]):
    task = asyncio.create_task(run_agent(golden.input))
    dataset.evaluate(task)
```

## 에이전트 궤적 평가하기

궤적 평가는 순서가 있는 전체 추적, 즉 해당하는 스팬에 걸친 모든 에이전트 결정, LLM 호출, 도구 상호작용에 순서대로 점수를 매깁니다. 이는 최종 응답에만 점수를 매기는 출력 전용 평가나 한 번에 스팬 하나에 점수를 매기는 개별 구성 요소 평가와 다릅니다.

```python title="google_adk_agent.py"
import asyncio
from deepeval.integrations.google_adk import instrument_google_adk
from deepeval.evaluate.configs import AsyncConfig
from deepeval.dataset import EvaluationDataset, Golden
from deepeval.metrics import TaskCompletionMetric, StepEfficiencyMetric, PlanAdherenceMetric
...

instrument_google_adk()
dataset = EvaluationDataset(goldens=[Golden(input="What is 7 multiplied by 8?")])
trajectory_metrics = [
    TaskCompletionMetric(),
    StepEfficiencyMetric(),
    PlanAdherenceMetric(),
]

for golden in dataset.evals_iterator(
    async_config=AsyncConfig(run_async=True),
    metrics=trajectory_metrics,
):
    task = asyncio.create_task(run_agent(golden.input))
    dataset.evaluate(task)
```

지표 세부 정보와 추적 요구 사항은 전체 [궤적 평가 가이드](../../docs/evaluation-trajectory-based-llm-evals.md)를 참고하세요. 다음으로, 스팬 수준 진단이 필요하면 개별 구성 요소에 지표를 적용하세요.

## 구성 요소에 지표 적용하기

`evals_iterator`에 전달한 `metrics=[...]`는 **추적**을 평가합니다. 대신 특정 LLM 호출이나 에이전트 스팬 같은 **구성 요소**를 평가하려면, 에이전트를 호출하기 전에 알맞은 `next_*_span(...)` 래퍼로 지표를 준비하세요.

### 에이전트 스팬

```python title="google_adk_agent.py"
from deepeval.tracing import next_agent_span
...

async def run_agent_with_metric(prompt: str):
    with next_agent_span(metrics=[TaskCompletionMetric()]):
        return await run_agent(prompt)
```

### LLM 호출

```python title="google_adk_agent.py"
from deepeval.tracing import next_llm_span
...

async def run_agent_with_metric(prompt: str):
    with next_llm_span(metrics=[AnswerRelevancyMetric()]):
        return await run_agent(prompt)
```

결정론적 도구 호출에는 도구 스팬에 지표를 붙이는 대신 `update_current_span(...)`으로 메타데이터, 입력, 출력을 추가하는 것이 좋습니다.

## 런타임에 추적 및 스팬 데이터 사용자 지정하기

`instrument_google_adk(...)`에 전달하는 추적 수준 필드는 기본값입니다. 동적인 것에 알맞은 API는 코드가 실행되는 위치에 따라 다릅니다.

Google ADK가 추적 구조의 대부분을 대신 만들어 주므로 에이전트, LLM, 도구 스팬은 대체로 `runner.run_async(...)` 뒤에 숨어 있습니다. `update_current_trace(...)`와 `update_current_span(...)` 같은 호출은 컨텍스트에 활성 `deepeval` 추적/스팬이 있을 때만 작동합니다. 실제로는 ADK가 함수가 실행되기 전에 이미 추적과 도구 스팬을 열어 두므로, 도구 본문이 가장 명확한 변경 지점입니다.

도구 바깥에서 사용자 지정해야 한다면, 정적 기본값에는 `instrument_google_adk(...)`를, ADK가 만드는 다음 스팬의 구성을 준비하는 데는 `next_*_span(...)`을, 바깥쪽 작업을 직접 담당할 때는 `@observe` / `with trace(...)`를 사용하세요.

### 도구 안에서 추적 수준 필드 설정하기

```python title="google_adk_agent.py"
from deepeval.tracing import update_current_trace
...

def lookup_order(order_id: str) -> dict:
    order = orders_db.get(order_id)
    update_current_trace(metadata={"order_id": order_id})
    return order
```

### 도구 안에서 스팬 수준 필드 설정하기

```python title="google_adk_agent.py"
from deepeval.tracing import update_current_span
...

def lookup_order(order_id: str) -> dict:
    order = orders_db.get(order_id)
    update_current_span(metadata={"order_id": order_id}, output=order)
    return order
```

## 고급 패턴

위의 기본 요소인 `instrument_google_adk(...)`, `@observe`, `with trace(...)`, `next_*_span(...)`, `update_current_*(...)`는 하나의 경계를 중심으로 조합됩니다. Google ADK는 자동 계측된 스팬을 담당하고, 여러분의 코드는 실제로 볼 수 있는 곳에서 이를 사용자 지정합니다.

### `next_*_span`으로 하위 에이전트 평가하기

`next_*_span(metrics=[...])`은 다음 일치하는 Google ADK 구성 요소 스팬을 위한 지표를 준비합니다. 전체 추적 대신 하위 에이전트나 모델 단계를 평가하고 싶을 때 사용하세요. 점수를 매기려는 스팬에 맞는 헬퍼인 `next_agent_span(...)`이나 `next_llm_span(...)`을 선택하세요.

```python title="google_adk_agent.py"
from deepeval.tracing import next_agent_span
...

async def run_agent_with_metric(prompt: str):
    with next_agent_span(metrics=[TaskCompletionMetric()]):
        return await run_agent(prompt)
```

#### 추적 수준 지표는 필요 없음

추적 수준 지표는 종단 간 지표이며 추적 전체에 점수를 매깁니다. 여기에서는 `TaskCompletionMetric`이 다음 에이전트 스팬에 붙어 있으므로 반드시 필요하지는 않으며, CI/CD와 스크립트는 하위 에이전트를 실행하기만 하면 됩니다.

실행 방법은 다음과 같습니다.

<!-- -->

=== "CI/CD"

    ```python title="test_google_adk_agent.py"
    import asyncio
    import pytest
    from deepeval import assert_test
    ...

    @pytest.mark.parametrize("golden", dataset.goldens)
    def test_agent_span(golden: Golden):
        asyncio.run(run_agent_with_metric(golden.input))
        assert_test(golden=golden)
    ```

    마지막으로 다음을 실행하세요.

    ```bash
    deepeval test run test_google_adk_agent.py
    ```

=== "Scripts"

    ```python title="google_adk_agent.py"
    ...

    for golden in dataset.evals_iterator(async_config=AsyncConfig(run_async=True)):
        task = asyncio.create_task(run_agent_with_metric(golden.input))
        dataset.evaluate(task)
    ```

<!-- -->

### ADK 실행을 `@observe`로 감싸기

ADK 에이전트 실행이 더 큰 작업의 일부라면 바깥쪽 함수에 `@observe` 데코레이터를 붙이세요. ADK 스팬이 관찰되는 스팬 아래에 자동으로 중첩됩니다.

```python title="google_adk_agent.py"
from deepeval.tracing import observe
...

@observe(name="respond_to_user")
async def respond_to_user(prompt: str) -> str:
    result = await run_agent(prompt)
    return result.strip()
```

## API 참고 문서

`instrument_google_adk(...)`는 다음과 같은 추적 수준 kwargs를 받습니다. 각각은 기본값이며 항상 런타임 호출이 우선합니다.

| Kwarg | 타입 | 설명 |
| ------------------ | ----------- | -------------------------------------------------------------------------- |
| `name` | `str` | 기본 추적 이름. 런타임에 `update_current_trace`로 재정의합니다. |
| `thread_id` | `str` | 기본 스레드 식별자. 대화 턴을 묶는 데 유용합니다. |
| `metadata` | `dict` | 기본 추적 메타데이터. 런타임 재정의와 병합되며 런타임이 우선합니다. |
| `tags` | `list[str]` | 이 에이전트가 만드는 모든 추적에 적용하는 기본 태그. |
| `environment` | `str` | `"development"`, `"staging"`, `"production"`, `"testing"` 중 하나. |

런타임 헬퍼(`update_current_trace`, `update_current_span`, `next_agent_span`, `next_llm_span`)와 테스트 데코레이터 인터페이스(`@observe`, `@assert_test`, `with trace(...)`)는 [추적 참고 문서](../../docs/evaluation-llm-tracing.md)를 참고하세요.

## 자주 묻는 질문

??? question "ADK 앱에 하위 에이전트가 있는데, 그중 하나에만 점수를 매길 수 있나요?"
    네. `with next_agent_span(metrics=[...])`는 다음 Google ADK 에이전트 스팬에 지표를 준비해 `LlmAgent` 또는 하위 에이전트 하나를 따로 떼어 냅니다. 대신 모델 단계를 원한다면 `next_llm_span(...)`을 사용하세요.

??? question "Google ADK 에이전트의 운영 추적에 대해 평가를 실행할 수 있나요?"
    네. `instrument_google_adk(...)`에 `environment="production"`을 전달하세요. 이미 운영 중이라면 [Confident AI](https://www.confident-ai.com/products/llm-observability)가 운영 환경에서 실패한 ADK 추적을 잡아내고, 실패 유형으로 묶고, 알맞은 어노테이터에게 보내므로, 잘못된 궤적이 다음 평가를 위한 골든이 됩니다.

??? question "ADK 지표가 퇴보하면 배포를 어떻게 막나요?"
    `instrument_google_adk()`를 호출하고, 매개변수화된 `pytest` 테스트 안에서 에이전트를 실행하고, `deepeval test run` 아래에서 `assert_test(...)`로 어서션하세요. 지표가 실패하면 파이프라인도 실패합니다.
