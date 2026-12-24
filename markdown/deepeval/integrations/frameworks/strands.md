<!-- 원문: https://deepeval.com/integrations/frameworks/strands | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Strands Agents

`Otel` `CicdEvals` `Traceability`

[Strands Agents SDK](https://strandsagents.com/)는 도구, 스트리밍, 멀티 에이전트 패턴을 갖춘 에이전트를 만들기 위한 Python 프레임워크입니다.

`deepeval` 통합은 OpenTelemetry를 통해 Strands 앱을 자동으로 계측합니다. 추적 구조를 직접 연결하지 않아도 모든 에이전트 호출, 모델 호출, 도구 호출이 살펴볼 수 있는 스팬이 됩니다.

```text
strands_agent · deepeval

$ deepeval test run test_strands_agent.py

● test_strands_agent

└─ support_agent  Task Completion  0.95  240ms
   ├─ gpt-4o-mini · plan  G-Eval  0.43  96ms
   ├─ lookup_order(order_id="A-1001")  52ms
   └─ gpt-4o-mini · respond  Faithfulness  0.94  88ms

Trace score  0.77   ·   2/3 metrics passed
```

`deepeval`의 Strands 통합을 사용하면 다음을 할 수 있습니다.

- **모든 Strands `Agent` 호출 자동 계측** - 각 에이전트 호출이 추적을 만들고, 각 에이전트, LLM, 도구 호출이 구성 요소 스팬이 됩니다.
- 에이전트, LLM, 도구 스팬에 걸친 **순서가 있는 전체 [에이전트 궤적](../../docs/evaluation-trajectory-based-llm-evals.md) 평가**.
- 어떤 `deepeval` 지표로든 **추적 또는 모델/에이전트 구성 요소 평가**.
- **스크립트나 CI/CD에서 평가 실행** - 같은 지표, 다른 실행 위치.
- 도구 본문, 래퍼, 준비해 둔 스팬 구성에서 **런타임에 추적 및 스팬 데이터 사용자 지정**.

!!! tip "Tip"
    같은 Strands 에이전트를 [Amazon Bedrock AgentCore](https://aws.amazon.com/bedrock/agentcore/)에 배포하고 바깥쪽 경계가 AgentCore 앱 진입점이라면 [AgentCore 통합](agentcore.md)을 사용하세요. AgentCore 런타임 래퍼 없이 Strands를 직접 실행할 때(스크립트, 서비스, 노트북)는 **Strands**(`instrument_strands`)를 사용하세요.

## 시작하기

### 설치

```bash
pip install -U deepeval strands-agents
```

내부적으로 이 통합은 Strands 스팬을 `deepeval` 추적으로 변환하는 OpenTelemetry 스팬 프로세서를 등록합니다.

### 계측하고 평가하기

Strands 에이전트를 만들거나 호출하기 전에 `instrument_strands(...)`를 호출하세요. 그때부터 `deepeval`에서 Strands 스팬을 사용할 수 있습니다.

```python title="strands_agent.py"
import os

from strands import Agent
from strands.models.openai import OpenAIModel

from deepeval.integrations.strands import instrument_strands
from deepeval.dataset import EvaluationDataset, Golden
from deepeval.metrics import TaskCompletionMetric

instrument_strands()

model = OpenAIModel(
    client_args={"api_key": os.environ["OPENAI_API_KEY"]},
    model_id="gpt-4o-mini",
)
agent = Agent(model=model, system_prompt="You are a helpful assistant.")

# Goldens are the inputs you want to evaluate.
dataset = EvaluationDataset(goldens=[Golden(input="Help me return my order.")])

# `evals_iterator` loops through goldens and applies metrics.
for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
    agent(golden.input)  # Produces trace for evaluation
```

완료되었습니다 ✅. `deepeval`로 Strands에 대한 완전한 추적 가능성을 갖춘 첫 번째 평가를 실행했습니다.

## 무엇이 추적되나요

각 Strands 에이전트 호출은 **추적**, 즉 사용자가 관찰하는 종단 간 단위를 만듭니다. 그 추적 안에는 에이전트가 수행한 각 단계의 **구성 요소 스팬**이 있습니다.

- **에이전트 스팬** - Strands 에이전트 호출과 에이전트 워크플로 단계.
- **LLM 스팬** - Strands를 통해 내보낸 모델 호출.
- **도구 스팬** - 도구 호출 및 함수 실행.

```text
Trace                                    ← what the user observes
└── Agent: support_agent                 ← one Strands agent invocation
    ├── LLM: gpt-4o-mini                 ← component span: model plans
    ├── Tool: lookup_order               ← component span: tool input + output
    └── LLM: gpt-4o-mini                 ← component span: final answer
```

추적과 그 구성 요소 스팬은 독립적으로 평가할 수 있습니다.

## 평가 실행하기

Strands 에이전트에 대한 평가를 실행할 수 있는 곳은 두 가지입니다. 결과를 어디에서 보고 싶은지에 따라 선택하세요. 개발 중에는 터미널, 통과/실패 게이트로는 CI 파이프라인입니다.

### CI/CD에서(pytest)

`deepeval` pytest 통합을 사용하세요. 매개변수화된 테스트 호출 하나가 에이전트 실행 하나가 되며, 지표가 실패하면 테스트가 실패하고 빌드도 실패합니다.

```python title="test_strands_agent.py"
import os

import pytest

from strands import Agent
from strands.models.openai import OpenAIModel

from deepeval import assert_test
from deepeval.dataset import EvaluationDataset, Golden
from deepeval.integrations.strands import instrument_strands
from deepeval.metrics import TaskCompletionMetric

instrument_strands()

model = OpenAIModel(
    client_args={"api_key": os.environ["OPENAI_API_KEY"]},
    model_id="gpt-4o-mini",
)
agent = Agent(model=model)

dataset = EvaluationDataset(goldens=[
    Golden(input="Help me return my order."),
    Golden(input="Explain my refund options."),
])

@pytest.mark.parametrize("golden", dataset.goldens)
def test_strands_agent(golden: Golden):
    agent(golden.input)
    assert_test(golden=golden, metrics=[TaskCompletionMetric()])
```

다음과 같이 실행하세요.

```bash
deepeval test run test_strands_agent.py
```

### 스크립트에서

`EvaluationDataset` + `evals_iterator(...)`를 사용하세요. 각 `Golden`은 에이전트 호출 하나가 되며, 지표는 그 결과로 나온 추적에 점수를 매깁니다.

```python title="strands_agent.py"
dataset = EvaluationDataset(goldens=[
    Golden(input="Help me return my order."),
    Golden(input="Explain my refund options."),
])

for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
    agent(golden.input)
```

## 에이전트 궤적 평가하기

궤적 평가는 순서가 있는 전체 추적, 즉 해당하는 스팬에 걸친 모든 에이전트 결정, LLM 호출, 도구 상호작용에 순서대로 점수를 매깁니다. 이는 최종 응답에만 점수를 매기는 출력 전용 평가나 한 번에 스팬 하나에 점수를 매기는 개별 구성 요소 평가와 다릅니다.

```python title="strands_agent.py"
from deepeval.integrations.strands import instrument_strands
from deepeval.dataset import EvaluationDataset, Golden
from deepeval.metrics import TaskCompletionMetric, StepEfficiencyMetric, PlanAdherenceMetric
...

instrument_strands()
dataset = EvaluationDataset(goldens=[Golden(input="Help me return my order.")])
trajectory_metrics = [
    TaskCompletionMetric(),
    StepEfficiencyMetric(),
    PlanAdherenceMetric(),
]

for golden in dataset.evals_iterator(metrics=trajectory_metrics):
    agent(golden.input)
```

지표 세부 정보와 추적 요구 사항은 전체 [궤적 평가 가이드](../../docs/evaluation-trajectory-based-llm-evals.md)를 참고하세요. 다음으로, 스팬 수준 진단이 필요하면 개별 구성 요소에 지표를 적용하세요.

## 구성 요소에 지표 적용하기

`evals_iterator`에 전달한 `metrics=[...]`는 **추적**을 평가합니다. 대신 특정 LLM 호출이나 에이전트 스팬 같은 **구성 요소**를 평가하려면, 에이전트를 호출하기 전에 알맞은 `next_*_span(...)` 래퍼로 지표를 준비하세요.

### 에이전트 스팬

```python title="strands_agent.py"
from deepeval.metrics import TaskCompletionMetric
from deepeval.tracing import next_agent_span
...

def run_strands(prompt: str):
    with next_agent_span(metrics=[TaskCompletionMetric()]):
        return agent(prompt)
```

### LLM 호출

```python title="strands_agent.py"
from deepeval.metrics import AnswerRelevancyMetric
from deepeval.tracing import next_llm_span
...

def run_strands(prompt: str):
    with next_llm_span(metrics=[AnswerRelevancyMetric()]):
        return agent(prompt)
```

결정론적 도구 호출에는 도구 스팬에 지표를 붙이는 대신 `update_current_span(...)`으로 메타데이터, 입력, 출력을 추가하는 것이 좋습니다.

## 런타임에 추적 및 스팬 데이터 사용자 지정하기

`instrument_strands(...)`에 전달하는 추적 수준 필드는 기본값입니다. 동적인 것에 알맞은 API는 코드가 실행되는 위치에 따라 다릅니다.

Strands가 추적 구조의 대부분을 대신 만들어 주므로 에이전트, LLM, 도구 스팬은 대체로 앱 호출 뒤에 숨어 있습니다. `update_current_trace(...)`와 `update_current_span(...)` 같은 호출은 컨텍스트에 활성 `deepeval` 추적/스팬이 있을 때만 작동합니다. 실제로는 Strands가 함수가 실행되기 전에 이미 추적과 도구 스팬을 열어 두므로, 도구 본문이 가장 명확한 변경 지점입니다.

도구 바깥에서 사용자 지정해야 한다면, 정적 기본값에는 `instrument_strands(...)`를, Strands가 만드는 다음 스팬의 구성을 준비하는 데는 `next_*_span(...)`을, 바깥쪽 작업을 직접 담당할 때는 `@observe` / `with trace(...)`를 사용하세요.

### 도구 안에서 추적 수준 필드 설정하기

```python title="strands_agent.py"
from deepeval.tracing import update_current_trace
...

def lookup_order(order_id: str) -> dict:
    order = orders_db.get(order_id)
    update_current_trace(metadata={"order_id": order_id})
    return order
```

### 도구 안에서 스팬 수준 필드 설정하기

```python title="strands_agent.py"
from deepeval.tracing import update_current_span
...

def lookup_order(order_id: str) -> dict:
    order = orders_db.get(order_id)
    update_current_span(metadata={"order_id": order_id}, output=order)
    return order
```

## 고급 패턴

위의 기본 요소인 `instrument_strands(...)`, `@observe`, `with trace(...)`, `next_*_span(...)`, `update_current_*(...)`는 하나의 경계를 중심으로 조합됩니다. Strands는 자동 계측된 스팬을 담당하고, 여러분의 코드는 실제로 볼 수 있는 곳에서 이를 사용자 지정합니다.

### `next_*_span`으로 하위 에이전트 평가하기

`next_*_span(metrics=[...])`은 다음 일치하는 Strands 구성 요소 스팬을 위한 지표를 준비합니다. 전체 추적 대신 하위 에이전트나 모델 단계를 평가하고 싶을 때 사용하세요. 점수를 매기려는 스팬에 맞는 헬퍼인 `next_agent_span(...)`이나 `next_llm_span(...)`을 선택하세요.

```python title="strands_agent.py"
from deepeval.metrics import TaskCompletionMetric
from deepeval.tracing import next_agent_span
...

def run_agent(prompt: str):
    with next_agent_span(metrics=[TaskCompletionMetric()]):
        return agent(prompt)
```

#### 추적 수준 지표는 필요 없음

추적 수준 지표는 종단 간 지표이며 추적 전체에 점수를 매깁니다. 여기에서는 `TaskCompletionMetric`이 다음 에이전트 스팬에 붙어 있으므로 반드시 필요하지는 않으며, CI/CD와 스크립트는 하위 에이전트를 실행하기만 하면 됩니다.

실행 방법은 다음과 같습니다.

<!-- -->

=== "CI/CD"

    ```python title="test_strands_agent.py"
    import pytest
    from deepeval import assert_test
    ...

    @pytest.mark.parametrize("golden", dataset.goldens)
    def test_agent_span(golden: Golden):
        run_agent(golden.input)
        assert_test(golden=golden)
    ```

    마지막으로 다음을 실행하세요.

    ```bash
    deepeval test run test_strands_agent.py
    ```

=== "Scripts"

    ```python title="strands_agent.py"
    ...

    for golden in dataset.evals_iterator():
        run_agent(golden.input)
    ```

<!-- -->

### Strands 호출을 `@observe`로 감싸기

에이전트가 더 큰 작업의 일부라면 바깥쪽 함수에 `@observe` 데코레이터를 붙이세요. Strands 스팬이 관찰되는 스팬 아래에 자동으로 중첩됩니다.

```python title="strands_agent.py"
from deepeval.tracing import observe
...

@observe(name="respond_to_user")
def respond_to_user(prompt: str) -> str:
    result = agent(prompt)
    return result.message.get("content", [{}])[0].get("text", "")
```

## API 참고 문서

`instrument_strands(...)`는 다음과 같은 추적 수준 kwargs를 받습니다. 각각은 기본값이며 항상 런타임 호출이 우선합니다.

| Kwarg | 타입 | 설명 |
| ------------------- | ----------- | -------------------------------------------------------------------------- |
| `name` | `str` | 기본 추적 이름. 런타임에 `update_current_trace`로 재정의합니다. |
| `thread_id` | `str` | 기본 스레드 식별자. 대화 턴을 묶는 데 유용합니다. |
| `metadata` | `dict` | 기본 추적 메타데이터. 런타임 재정의와 병합되며 런타임이 우선합니다. |
| `tags` | `list[str]` | 이 앱이 만드는 모든 추적에 적용하는 기본 태그. |
| `environment` | `str` | `"development"`, `"staging"`, `"production"`, `"testing"` 중 하나. |

런타임 헬퍼(`update_current_trace`, `update_current_span`, `next_agent_span`, `next_llm_span`)와 테스트 데코레이터 인터페이스(`@observe`, `@assert_test`, `with trace(...)`)는 [추적 참고 문서](../../docs/evaluation-llm-tracing.md)를 참고하세요.

## 자주 묻는 질문

??? question "실행 전체가 아니라 Strands 하위 에이전트 하나만 평가할 수 있나요?"
    네. 호출을 `with next_agent_span(metrics=[...])`로 감싸 다음 Strands 에이전트 스팬에 지표를 준비하면 해당 하위 에이전트에만 점수를 매깁니다. 모델 단계에는 대신 `next_llm_span(...)`을 사용하세요.

??? question "운영 서비스에서 Strands를 실행하는데, 그곳에서도 계속 평가할 수 있나요?"
    네. `instrument_strands(...)`에 `environment="production"`을 설정하세요. [Confident AI](https://www.confident-ai.com/products/llm-observability)는 실패한 Strands 추적을 실패 유형으로 묶어 알맞은 어노테이터에게 보내고, 어노테이터는 이를 다음 평가를 위한 골든으로 바꿉니다. (바깥쪽 경계가 AgentCore 런타임이라면 대신 [AgentCore 통합](agentcore.md)을 사용하세요.)

??? question "이 Strands 평가를 Pytest로 실행할 수 있나요?"
    네. 테스트 전에 `instrument_strands()`를 호출하고, 매개변수화된 `pytest` 케이스 안에서 에이전트를 호출하고, `assert_test(...)`와 `deepeval test run`으로 빌드를 게이트하세요.
