<!-- 원문: https://deepeval.com/guides/guides-ai-agent-evaluation-metrics | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# AI 에이전트 평가 지표

**AI 에이전트 평가 지표** 는 자율 LLM 시스템이 얼마나 잘 추론하고, 계획하고, 도구를 실행하고, 작업을 완료하는지 평가하도록 특별히 만든 측정 도구입니다. 최종 블랙박스 출력, 추론과 행동의 순서가 있는 궤적 전체, 또는 단일 구성 요소 스팬을 평가할 수 있습니다.

AI 에이전트는 단순한 LLM 애플리케이션과 근본적으로 다른 방식으로 실패하므로 이러한 지표가 중요합니다. 에이전트는 올바른 도구를 선택하고도 틀린 인수를 전달할 수 있습니다. 훌륭한 계획을 세우고도 따르지 못할 수 있습니다. 작업을 완료하더라도 중복된 단계에 자원을 낭비할 수 있습니다. AI 에이전트 평가 지표는 문제가 생긴 곳을 정확히 짚어낼 수 있는 세밀함을 제공합니다.

AI 에이전트 평가 개념과 전략에 대한 더 폭넓은 개요는 [AI 에이전트 평가 안내서](guides-ai-agent-evaluation.md)를 참고하세요. 순서가 있는 추적 전체에 점수를 매기는 지표에 초점을 맞춘 설명은 [궤적 기반 평가](../docs/evaluation-trajectory-based-llm-evals.md)를 참고하세요. 이 지표들이 에이전트의 검증 계층에 어떻게 들어맞는지에 대한 더 큰 그림은 [평가 하네스란 무엇인지](https://deepeval.com/blog/what-is-an-eval-harness)를 참고하세요.

!!! info "Info"
    이 안내서의 지표는 [추적](../docs/evaluation-llm-tracing.md)을 사용하지만 범위가 서로 다릅니다. `PlanQualityMetric`, `PlanAdherenceMetric`, `TaskCompletionMetric`, `StepEfficiencyMetric`은 순서가 있는 추적 전체에 점수를 매기는 **궤적 지표** 입니다. `ToolCorrectnessMetric`과 `ArgumentCorrectnessMetric`은 도구 호출 결정이 내려지는 개별 LLM 스팬에 점수를 매기는 **구성 요소 수준 지표** 입니다.

## AI 에이전트 평가의 세 계층

AI 에이전트는 서로 연결된 계층으로 구성되며, 계층마다 별도의 평가 접근 방식이 필요합니다.

| 계층 | 하는 일 | 평가 범위 | 핵심 지표 |
| --- | --- | --- | --- |
| **추론 계층** | 작업을 계획하고, 전략을 세우고, 무엇을 할지 결정 | 궤적 | `PlanQualityMetric`, `PlanAdherenceMetric` |
| **행동 계층** | 도구를 선택하고, 인수를 생성하고, 호출을 실행 | 구성 요소 수준 | `ToolCorrectnessMetric`, `ArgumentCorrectnessMetric` |
| **실행 계층** | 전체 루프를 오케스트레이션하고 목표를 완수 | 궤적 | `TaskCompletionMetric`, `StepEfficiencyMetric` |

각 지표는 특정 실패 유형을 대상으로 합니다. 이들을 함께 사용하면 AI 에이전트 파이프라인에서 잘못될 수 있는 모든 것을 포괄적으로 다룹니다.

## 추론 계층 지표

추론 계층은 에이전트가 작업을 분석하고, 계획을 세우고, 전략을 결정하는 곳입니다. 나쁜 추론은 연쇄적인 실패로 이어집니다. 도구 실행이 완벽해도 계획에 결함이 있는 에이전트를 구할 수는 없습니다. 이 섹션의 지표는 궤적 지표입니다. 추적이 필요하며, 순서가 있는 추적 전체의 맥락에서 계획을 살펴봅니다.

### 계획 품질 지표

`PlanQualityMetric`은 **에이전트가 생성한 계획이** 주어진 작업을 달성하기에 **논리적이고 완전하며 효율적인지** 평가하는 궤적 지표입니다. 순서가 있는 추적 전체에서 작업과 계획을 추출하고 LLM 심사자를 사용해 계획 품질을 평가합니다.

```python
from deepeval.tracing import observe
from deepeval.dataset import Golden, EvaluationDataset
from deepeval.metrics import PlanQualityMetric

@observe(type="tool")
def search_flights(origin, destination, date):
    return [{"id": "FL123", "price": 450}, {"id": "FL456", "price": 380}]

@observe(type="agent")
def travel_agent(user_input):
    # Agent reasons: "I need to search for flights first, then book the cheapest"
    flights = search_flights("NYC", "Paris", "2025-03-15")
    cheapest = min(flights, key=lambda x: x["price"])
    return f"Found cheapest flight: {cheapest['id']} for ${cheapest['price']}"

# Initialize metric
plan_quality = PlanQualityMetric(threshold=0.7, model="gpt-4o")

# Evaluate agent with plan quality metric
dataset = EvaluationDataset(goldens=[Golden(input="Find me the cheapest flight to Paris")])
for golden in dataset.evals_iterator(metrics=[plan_quality]):
    travel_agent(golden.input)
```

**사용 시점:** 에이전트가 행동을 취하기 전에 작업에 어떻게 접근할지 명시적으로 추론할 때 `PlanQualityMetric`을 사용하세요. 사고의 연쇄 프롬프트를 사용하거나 계획 과정을 노출하는 에이전트에서 흔합니다.

**계산 방법:**

$$\text{Plan Quality Score} = \text{AlignmentScore}(\text{Task}, \text{Plan})$$

이 지표는 추적에서 작업(사용자의 목표)과 계획(에이전트의 전략)을 추출한 다음, LLM을 사용해 계획이 작업 요구 사항을 얼마나 잘 다루는지 점수를 매깁니다.

!!! note "Note"
    추적에서 계획을 감지할 수 없으면, 즉 에이전트가 자신의 접근 방식을 명시적으로 추론하지 않으면 이 지표는 기본적으로 점수 1로 통과합니다.

**→ [계획 품질 전체 문서](../docs/metrics-plan-quality.md)**

### 계획 준수 지표

`PlanAdherenceMetric`은 에이전트가 실행 중에 **자신의 계획을 따르는지** 평가하는 궤적 지표입니다. 좋은 계획을 세우는 것은 절반에 불과합니다. 실행 도중에 전략에서 벗어나는 에이전트는 자신의 추론을 스스로 무너뜨립니다.

```python
from deepeval.tracing import observe
from deepeval.dataset import Golden, EvaluationDataset
from deepeval.metrics import PlanAdherenceMetric

@observe(type="tool")
def search_flights(origin, destination, date):
    return [{"id": "FL123", "price": 450}, {"id": "FL456", "price": 380}]

@observe(type="tool")
def book_flight(flight_id):
    return {"confirmation": "CONF-789", "flight_id": flight_id}

@observe(type="agent")
def travel_agent(user_input):
    # Plan: 1) Search flights, 2) Book the cheapest one
    flights = search_flights("NYC", "Paris", "2025-03-15")
    cheapest = min(flights, key=lambda x: x["price"])
    booking = book_flight(cheapest["id"])
    return f"Booked flight {cheapest['id']}. Confirmation: {booking['confirmation']}"

# Initialize metric
plan_adherence = PlanAdherenceMetric(threshold=0.7, model="gpt-4o")

# Evaluate whether agent followed its plan
dataset = EvaluationDataset(goldens=[Golden(input="Book the cheapest flight to Paris")])
for golden in dataset.evals_iterator(metrics=[plan_adherence]):
    travel_agent(golden.input)
```

**사용 시점:** 명시적인 계획 단계가 있는 에이전트를 평가할 때 `PlanQualityMetric`과 함께 `PlanAdherenceMetric`을 사용하세요. 에이전트가 여러 단계의 계획을 세운다면, 이 지표는 에이전트가 실제로 끝까지 따르는지 확인합니다.

**계산 방법:**

$$\text{Plan Adherence Score} = \text{AlignmentScore}(\text{(Task, Plan)}, \text{Execution Steps})$$

이 지표는 추적에서 작업, 계획, 실제 실행 단계를 추출한 다음, LLM을 사용해 에이전트가 명시한 계획을 얼마나 충실하게 지켰는지 평가합니다.

!!! tip "Tip"
    `PlanQualityMetric`과 `PlanAdherenceMetric`을 함께 사용하세요. 무시된 고품질 계획은 완벽하게 따른 나쁜 계획만큼이나 문제입니다.

**→ [계획 준수 전체 문서](../docs/metrics-plan-adherence.md)**

## 행동 계층 지표

행동 계층은 에이전트가 도구 호출을 통해 외부 시스템과 상호 작용하는 곳입니다. 문제가 생기는 곳도 여기인 경우가 많습니다. 최첨단 LLM조차 도구 선택, 인수 생성, 호출 순서에 어려움을 겪습니다. `ToolCorrectnessMetric`과 `ArgumentCorrectnessMetric`은 구성 요소 수준 지표입니다. 도구를 선택하고 인수를 생성하는 개별 LLM 스팬에 연결하세요.

### 도구 정확성 지표

`ToolCorrectnessMetric`은 에이전트가 **올바른 도구를 선택하고** 정확하게 호출하는지 평가하는 구성 요소 수준 지표입니다. LLM 스팬이 선택한 도구를 기대하는 도구 리스트와 비교합니다.

```python
from deepeval.tracing import observe, update_current_span
from deepeval.dataset import Golden, EvaluationDataset, get_current_golden
from deepeval.metrics import ToolCorrectnessMetric
from deepeval.test_case import LLMTestCase, ToolCall

# Initialize metric
tool_correctness = ToolCorrectnessMetric(threshold=0.7)

@observe(type="tool")
def get_weather(city):
    return {"temp": "22°C", "condition": "sunny"}

# Attach metric to the LLM component where tool decisions are made
@observe(type="llm", metrics=[tool_correctness])
def call_llm(messages):
    # LLM decides to call get_weather tool
    result = get_weather("Paris")

    # Update span with tool calling information for evaluation
    update_current_span(
        input=messages[-1]["content"],
        output=f"The weather is {result['condition']}, {result['temp']}",
        expected_tools=get_current_golden().expected_tools
    )
    return result

@observe(type="agent")
def weather_agent(user_input):
    return call_llm([{"role": "user", "content": user_input}])

# Evaluate
dataset = EvaluationDataset(goldens=[Golden(input="What's the weather in Paris?", expected_tools=[ToolCall(name="get_weather")])])
for golden in dataset.evals_iterator():
    weather_agent(golden.input)
```

**사용 시점:** 주어진 작업에 어떤 도구를 호출해야 하는지에 대해 결정론적인 기대가 있을 때 `ToolCorrectnessMetric`을 사용하세요. 도구 선택 로직을 테스트하고 불필요한 도구 호출을 찾아내는 데 특히 유용합니다.

**계산 방법:**

$$\text{Tool Correctness} = \frac{\text{Number of Correctly Used Tools}}{\text{Total Number of Tools Called}}$$

이 지표는 엄격함을 구성할 수 있습니다.

- **도구 이름 일치**(기본값): 도구 이름이 일치하면 호출이 정확하다고 간주합니다
- **입력 매개변수 일치**: 입력 인수도 일치해야 합니다
- **출력 일치**: 추가로 출력도 일치해야 합니다
- **순서 고려**: 선택적으로 호출 순서를 강제합니다
- **정확한 일치**: `tools_called`와 `expected_tools`가 동일해야 합니다

!!! caution "Caution"
    `available_tools`를 제공하면 이 지표는 LLM도 사용해, 사용 가능한 모든 선택지를 고려했을 때 도구 선택이 최적이었는지 평가합니다. 최종 점수는 결정론적 점수와 LLM 기반 점수 중 작은 값입니다.

**→ [도구 정확성 전체 문서](../docs/metrics-tool-correctness.md)**

### 인수 정확성 지표

`ArgumentCorrectnessMetric`은 에이전트가 각 도구 호출에 대해 **정확한 인수를 생성하는지** 평가하는 구성 요소 수준 지표입니다. 올바른 도구를 틀린 인수로 선택하는 것은 완전히 잘못된 도구를 선택하는 것만큼이나 문제입니다.

```python
from deepeval.tracing import observe, update_current_span
from deepeval.dataset import Golden, EvaluationDataset
from deepeval.metrics import ArgumentCorrectnessMetric
from deepeval.test_case import LLMTestCase, ToolCall

# Initialize metric
argument_correctness = ArgumentCorrectnessMetric(threshold=0.7, model="gpt-4o")

@observe(type="tool")
def search_flights(origin, destination, date):
    return [{"id": "FL123", "price": 450}, {"id": "FL456", "price": 380}]

# Attach metric to the LLM component where arguments are generated
@observe(type="llm", metrics=[argument_correctness])
def call_llm(user_input):
    # LLM generates arguments for tool call
    origin, destination, date = "NYC", "London", "2025-03-15"
    flights = search_flights(origin, destination, date)

    # Update span with tool calling details for evaluation
    update_current_span(
        input=user_input,
        output=f"Found {len(flights)} flights",
    )
    return flights

@observe(type="agent")
def flight_agent(user_input):
    return call_llm(user_input)

# Evaluate - metric checks if arguments match what input requested
dataset = EvaluationDataset(goldens=[
    Golden(input="Search for flights from NYC to London on March 15th")
])
for golden in dataset.evals_iterator():
    flight_agent(golden.input)
```

**사용 시점:** 정확한 인수 값이 작업 성공에 결정적일 때 `ArgumentCorrectnessMetric`을 사용하세요. 틀린 인수가 실패를 일으키는 API, 데이터베이스, 외부 서비스와 상호 작용하는 에이전트에 특히 중요합니다.

**계산 방법:**

$$\text{Argument Correctness} = \frac{\text{Number of Correctly Generated Input Parameters}}{\text{Total Number of Tool Calls}}$$

`ToolCorrectnessMetric`과 달리 이 지표는 완전히 LLM 기반이며 무참조입니다. 기대하는 값과 비교하는 대신 입력 컨텍스트를 바탕으로 인수 정확성을 평가합니다.

!!! info "Info"
    `ArgumentCorrectnessMetric`은 LLM을 사용해 정확성을 판단하므로, 정확한 인수 값이 미리 정해져 있지 않지만 입력에서 논리적으로 도출되어야 하는 경우에 이상적입니다.

**→ [인수 정확성 전체 문서](../docs/metrics-argument-correctness.md)**

## 실행 계층 궤적 지표

실행 계층은 추론하고, 행동하고, 관찰하고, 작업이 완료될 때까지 반복하는 전체 에이전트 루프를 아우릅니다. 이 궤적 지표들은 추적이 필요하며, 에이전트를 블랙박스로 다루는 대신 순서가 있는 단계의 전체 시퀀스를 평가합니다.

### 작업 완료 지표

`TaskCompletionMetric`은 순서가 있는 추적 전체로부터 에이전트가 **의도한 작업을 성공적으로 달성하는지** 평가하는 궤적 지표입니다. 이것이 에이전트 성공의 궁극적인 척도입니다. 에이전트가 사용자가 요청한 일을 했나요?

```python
from deepeval.tracing import observe
from deepeval.dataset import Golden, EvaluationDataset
from deepeval.metrics import TaskCompletionMetric

@observe(type="tool")
def search_flights(origin, destination, date):
    return [{"id": "FL123", "price": 450}, {"id": "FL456", "price": 380}]

@observe(type="tool")
def book_flight(flight_id):
    return {"confirmation": "CONF-789", "flight_id": flight_id}

@observe(type="agent")
def travel_agent(user_input):
    flights = search_flights("NYC", "LA", "2025-03-15")
    cheapest = min(flights, key=lambda x: x["price"])
    booking = book_flight(cheapest["id"])
    return f"Booked flight {cheapest['id']} for ${cheapest['price']}. Confirmation: {booking['confirmation']}"

# Initialize metric - task can be auto-inferred or explicitly provided
task_completion = TaskCompletionMetric(threshold=0.7, model="gpt-4o")

# Evaluate task completion across the complete trajectory
dataset = EvaluationDataset(goldens=[
    Golden(input="Book the cheapest flight from NYC to LA for tomorrow")
])
for golden in dataset.evals_iterator(metrics=[task_completion]):
    travel_agent(golden.input)
```

**사용 시점:** 어떤 에이전트에서든 최상위 성공 지표로 `TaskCompletionMetric`을 사용하세요. 에이전트가 목표를 달성했는가라는 근본적인 질문에 답합니다.

**계산 방법:**

$$\text{Task Completion Score} = \text{AlignmentScore}(\text{Task}, \text{Outcome})$$

이 지표는 작업(사용자가 제공하거나 추적에서 추론)과 결과를 추출한 다음, LLM을 사용해 둘이 부합하는지 평가합니다. 점수 1은 작업이 완전히 수행되었다는 뜻이고, 더 낮은 점수는 부분적으로 완료되었거나 완료에 실패했다는 뜻입니다.

**→ [작업 완료 전체 문서](../docs/metrics-task-completion.md)**

### 단계 효율성 지표

`StepEfficiencyMetric`은 에이전트가 **불필요한 단계 없이 작업을 완료하는지** 평가하는 궤적 지표입니다. 중복되거나 우회하는 행동이 드러나는, 순서가 있는 추적 전체에 점수를 매깁니다.

```python
from deepeval.tracing import observe
from deepeval.dataset import Golden, EvaluationDataset
from deepeval.metrics import StepEfficiencyMetric

@observe(type="tool")
def search_flights(origin, destination, date):
    return [{"id": "FL123", "price": 450}, {"id": "FL456", "price": 380}]

@observe(type="tool")
def book_flight(flight_id):
    return {"confirmation": "CONF-789"}

@observe(type="agent")
def inefficient_agent(user_input):
    # Inefficient: searches twice unnecessarily
    flights1 = search_flights("NYC", "LA", "2025-03-15")
    flights2 = search_flights("NYC", "LA", "2025-03-15")  # Redundant!
    cheapest = min(flights1, key=lambda x: x["price"])
    booking = book_flight(cheapest["id"])
    return f"Booked: {booking['confirmation']}"

# Initialize metric
step_efficiency = StepEfficiencyMetric(threshold=0.7, model="gpt-4o")

# Evaluate the trajectory - metric will penalize the redundant search_flights call
dataset = EvaluationDataset(goldens=[
    Golden(input="Book the cheapest flight from NYC to LA")
])
for golden in dataset.evals_iterator(metrics=[step_efficiency]):
    inefficient_agent(golden.input)
```

**사용 시점:** 에이전트가 성공할 뿐만 아니라 효율적인지도 확인하려면 `TaskCompletionMetric`과 함께 `StepEfficiencyMetric`을 사용하세요. 토큰 비용과 지연 시간이 중요한 운영 에이전트에 결정적입니다.

**계산 방법:**

$$\text{Step Efficiency Score} = \text{AlignmentScore}(\text{Task}, \text{Execution Steps})$$

이 지표는 추적에서 작업과 모든 실행 단계를 추출한 다음, LLM을 사용해 효율성을 평가합니다. 중복된 도구 호출, 불필요한 추론 루프, 작업 완료에 꼭 필요하지 않은 모든 행동에 불이익을 줍니다.

!!! tip "Tip"
    `TaskCompletionMetric` 점수는 높은데 `StepEfficiencyMetric` 점수가 낮으면 에이전트가 동작은 하지만 최적화가 필요하다는 뜻입니다. 성공률을 희생하지 않으면서 불필요한 단계를 줄이는 데 집중하세요.

**→ [단계 효율성 전체 문서](../docs/metrics-step-efficiency.md)**

## 모두 합치기

다음은 추론 계층과 실행 계층에 걸친 궤적 지표와, LLM의 도구 호출 결정에 대한 구성 요소 수준 지표를 함께 보여 주는 전체 예제입니다.

```python
from deepeval.tracing import observe, update_current_span
from deepeval.dataset import Golden, EvaluationDataset, get_current_golden
from deepeval.test_case import LLMTestCase, ToolCall
from deepeval.metrics import (
    TaskCompletionMetric,
    StepEfficiencyMetric,
    PlanQualityMetric,
    PlanAdherenceMetric,
    ToolCorrectnessMetric,
    ArgumentCorrectnessMetric
)

# Trajectory metrics (analyze the complete ordered agent trace)
task_completion = TaskCompletionMetric()
step_efficiency = StepEfficiencyMetric()
plan_quality = PlanQualityMetric()
plan_adherence = PlanAdherenceMetric()

# Component-level metrics (analyze the LLM tool-calling decision)
tool_correctness = ToolCorrectnessMetric()
argument_correctness = ArgumentCorrectnessMetric()

# Define tools
@observe(type="tool")
def search_flights(origin, destination, date):
    return [{"id": "FL123", "price": 450}, {"id": "FL456", "price": 380}]

@observe(type="tool")
def book_flight(flight_id):
    return {"confirmation": "CONF-789", "flight_id": flight_id}

# Attach component-level metrics to the LLM component
@observe(type="llm", metrics=[tool_correctness, argument_correctness])
def call_llm(user_input):
    # LLM decides to search flights then book
    origin, destination, date = "NYC", "Paris", "2025-03-18"
    flights = search_flights(origin, destination, date)
    cheapest = min(flights, key=lambda x: x["price"])
    booking = book_flight(cheapest["id"])

    # Update span with tool info for component-level evaluation
    update_current_span(
        input=user_input,
        output=f"Booked {cheapest['id']}",
        expected_tools=get_current_golden().expected_tools
    )
    return booking

@observe(type="agent")
def travel_agent(user_input):
    booking = call_llm(user_input)
    return f"Flight booked! Confirmation: {booking['confirmation']}"

# Create evaluation dataset
dataset = EvaluationDataset(goldens=[
    Golden(input="Book a flight from NYC to Paris for next Tuesday", expected_tools=[ToolCall(name="search_flights"), ToolCall(name="book_flight")])
])

# Run evaluation with trajectory metrics
for golden in dataset.evals_iterator(
    metrics=[task_completion, step_efficiency, plan_quality, plan_adherence]
):
    travel_agent(golden.input)
```

## 알맞은 AI 에이전트 평가 지표 선택하기

모든 에이전트에 모든 지표가 필요한 것은 아닙니다. 다음은 결정을 위한 프레임워크입니다.

| 에이전트가 다음에 해당하면 | 평가 범위 | 우선할 지표 |
| --- | --- | --- |
| 명시적인 계획/추론을 사용 | 궤적 | `PlanQualityMetric`, `PlanAdherenceMetric` |
| 여러 도구를 호출 | 구성 요소 수준 | `ToolCorrectnessMetric`, `ArgumentCorrectnessMetric` |
| 복잡한 여러 단계의 워크플로가 있음 | 궤적 | `StepEfficiencyMetric`, `TaskCompletionMetric` |
| 운영 환경에서 실행(비용에 민감) | 궤적 | `StepEfficiencyMetric` |
| 작업이 매우 중요함(반드시 성공해야 함) | 궤적 | `TaskCompletionMetric` |

!!! info "Info"
    `deepeval`의 모든 AI 에이전트 평가 지표는 사용자 지정 LLM 심사자, 구성 가능한 임곗값, 이진 점수를 위한 엄격 모드, 자세한 추론 설명을 지원합니다. 전체 구성 옵션은 각 지표의 문서를 참고하세요.

## 자주 묻는 질문

??? question "DeepEval은 AI 에이전트를 위해 어떤 지표를 제공하나요?"
    DeepEval은 세 계층에 걸쳐 에이전트 지표를 제공합니다. 추론(`PlanQualityMetric`, `PlanAdherenceMetric`), 행동(`ToolCorrectnessMetric`, `ArgumentCorrectnessMetric`), 실행(`TaskCompletionMetric`, `StepEfficiencyMetric`)입니다. 추론 및 실행 지표는 궤적 지표이고 행동 지표는 구성 요소 수준입니다. `GEval`이나 `DAGMetric`으로 사용자 지정 지표를 만들 수도 있습니다.

??? question "도구 선택을 평가하려면 어떤 지표를 사용해야 하나요?"
    에이전트가 올바른 도구를 골랐는지 확인하려면 `ToolCorrectnessMetric`을, 정확한 인수를 전달했는지 확인하려면 `ArgumentCorrectnessMetric`을 사용하세요. 둘 다 도구 호출을 결정하는 LLM 스팬에 연결하는 구성 요소 수준 지표입니다.

??? question "`PlanQualityMetric`과 `PlanAdherenceMetric`의 차이는 무엇인가요?"
    `PlanQualityMetric`은 주어진 작업에 대해 에이전트의 계획이 논리적이고 완전한지 평가합니다. `PlanAdherenceMetric`은 그 뒤에 에이전트가 실행 중에 실제로 그 계획을 따랐는지 평가합니다. 둘 다 추적이 필요하며 순서가 있는 추적 전체에 점수를 매기는 궤적 지표입니다.

??? question "`TaskCompletionMetric`은 어떻게 동작하나요?"
    `TaskCompletionMetric`은 순서가 있는 추적 전체를 읽고, 사용자의 목표를 추출하고, LLM 심사자를 사용해 에이전트가 그것을 완료했는지 점수를 매깁니다. 블랙박스 종단 간 지표가 아니라, 작업이 매우 중요한 에이전트를 위한 궤적 지표입니다.

??? question "AI 에이전트 지표에 기대 출력이 필요한가요?"
    대부분의 에이전트 지표는 무참조이며 추적만 필요합니다. `ToolCorrectnessMetric` 같은 도구 관련 지표는 골든에 `expected_tools`를 제공하면 참조 기반이 되어, 실제 도구 호출과 기대하는 도구 호출을 비교할 수 있습니다.

??? question "궤적 에이전트 지표와 구성 요소 수준 에이전트 지표 중 무엇을 사용해야 하나요?"
    계획 품질, 계획 준수, 작업 완료, 단계 효율성에는 순서가 있는 추적 전체가 필요하므로 `evals_iterator(metrics=[...])`로 궤적 지표로 실행하세요. 도구 정확성과 인수 정확성은 도구 호출 결정 하나를 평가하므로, LLM 스팬에 `@observe(metrics=[...])`로 구성 요소 수준에 연결하세요. 최종 입력과 출력만 중요할 때는 블랙박스 종단 간 지표를 사용하세요.

## 다음 단계

사용할 수 있는 AI 에이전트 평가 지표를 이해했으니, 다음으로 갈 곳은 다음과 같습니다.

- [추적 설정하기](../docs/evaluation-llm-tracing.md): 모든 에이전트 지표가 실행 추적을 기록하는 데 필요합니다
- [AI 에이전트 평가 안내서](guides-ai-agent-evaluation.md): 개발 및 운영 평가 전략을 깊이 있게 살펴봅니다
- [궤적 기반 평가](../docs/evaluation-trajectory-based-llm-evals.md): 순서가 있는 에이전트 추적 전체를 평가하는 방법을 알아봅니다
- [종단 간 평가](../docs/evaluation-end-to-end-llm-evals.md): 최종 블랙박스 출력을 평가하는 방법을 알아봅니다
- [구성 요소 수준 평가](../docs/evaluation-component-level-llm-evals.md): 특정 구성 요소에 지표를 연결하는 방법을 알아봅니다
