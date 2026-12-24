<!-- 원문: https://deepeval.com/guides/guides-ai-agent-evaluation | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# AI 에이전트 평가

**AI 에이전트 평가** 는 에이전트가 얼마나 잘 추론하고, 도구를 선택해 호출하고, 작업을 완료하는지를 각 실패 유형에 맞는 범위에서 측정하는 과정입니다. 이를 통해 무엇이 고장 났는지 정확히 짚어낼 수 있습니다. 그런데 먼저, AI 에이전트란 무엇일까요?

AI 에이전트는 자율적으로 작업에 관해 추론하고, 계획을 세우고, 외부 도구로 행동을 실행해 사용자의 목표를 달성하는 LLM 기반 시스템입니다. 단일 프롬프트에 응답하는 단순한 LLM 애플리케이션과 달리, 에이전트는 작업이 완료될 때까지 추론하고, 행동하고, 결과를 관찰하고, 접근 방식을 조정하는 루프로 동작합니다.

!!! info "Info"
    AI 에이전트는 두 계층으로 구성됩니다. LLM으로 구동되는 **추론 계층** 은 계획과 의사 결정을 처리하고, 함수 호출 같은 도구로 구동되는 **행동 계층** 은 실제 세계에서 행동을 실행합니다. 이 두 계층은 작업이 완료될 때까지 반복적으로 함께 동작합니다.

에이전트가 좋은 결과를 내려면 추론과 행동이 모두 필요하므로, AI 에이전트 평가는 서로 보완하는 세 가지 범위를 사용합니다.

- **종단 간(블랙박스 출력)** 은 내부 실행을 들여다보지 않고 에이전트의 관찰 가능한 입력과 최종 출력만 평가합니다.
- **궤적 기반** 은 추론, 도구 호출, 관찰, 중간 단계를 포함해 순서가 있는 실행 추적 전체를 평가하여 에이전트가 결과에 어떻게 도달했는지 심사합니다.
- **구성 요소 수준(단계별)** 은 도구를 선택하고 인수를 생성한 LLM 스팬처럼 단일 스팬이나 결정을 따로 떼어 평가합니다.

이 안내서에서는 전체 추적의 계획 및 실행 품질에는 궤적 지표를, 개별 도구 호출 결정에는 구성 요소 수준 지표를 사용합니다. 전체 범위 모델은 [궤적 기반 평가](../docs/evaluation-trajectory-based-llm-evals.md)를 참고하세요.

어떤 스택을 사용하든, 아래에서 LangChain, LangGraph, OpenAI Agents, Pydantic AI, CrewAI, Google ADK 등 **널리 쓰이는 에이전트 프레임워크 10개 이상** 에 대한, 실제로 복사해 붙여 넣을 수 있는 코드 예제를 찾을 수 있습니다.

*각 에이전트 지표에 대한 포괄적인 설명은 [AI 에이전트 평가 지표 안내서](guides-ai-agent-evaluation-metrics.md)를 참고하세요. 이 모든 것이 에이전트 스택의 어디에 들어맞는지 이해하려면 [평가 하네스란 무엇이며 왜 중요한지](https://deepeval.com/blog/what-is-an-eval-harness)를 읽어 보세요.*

## AI 에이전트 파이프라인의 흔한 함정

AI 에이전트 파이프라인은 작업이 완료될 때까지 반복되는 추론(계획) 단계와 행동(도구 호출) 단계로 이루어집니다. 추론 계층은 *무엇을* 할지 결정하고, 행동 계층은 그것을 *어떻게* 할지 수행합니다.

![입력이 LLM 추론 계층과 도구 행동 계층 사이의 루프를 시작시키고, 출력 또는 다른 에이전트로의 핸드오프로 끝나는 AI 에이전트](../../../deepeval/media/diagrams/in-house/agents/ai-agent-architecture.webp)

**추론 계층** 은 LLM을 포함하며, 작업을 이해하고 계획을 세우고 어떤 도구를 사용할지 결정하는 일을 담당합니다. **행동 계층** 은 도구(함수 호출, API 등)를 포함하며, 그 결정을 실행하는 일을 담당합니다. 둘은 작업이 완료되거나 실패할 때까지 함께 루프를 돕니다.

### 추론 계층

LLM으로 구동되는 추론 계층은 계획과 의사 결정을 담당합니다. 일반적으로 다음이 포함됩니다.

1. 입력을 분석해 근본적인 작업과 목표를 파악함으로써 **사용자의 의도를 이해하기**.
2. 순차적으로 또는 병렬로 실행할 수 있는, 더 작고 관리하기 쉬운 하위 작업으로 **복잡한 작업을 분해하기**.
3. 작업을 달성하는 데 필요한 단계를 개괄하는 **일관된 전략을 세우기**.
4. 현재 컨텍스트를 바탕으로 **어떤 도구를** 어떤 순서로 **사용할지 결정하기**.

에이전트의 추론 품질에 주로 영향을 미치는 요소는 다음과 같습니다.

- **LLM 선택**: 모델마다 추론 능력이 다릅니다. `gpt-4o`나 `claude-3.5-sonnet` 같은 큰 모델은 일반적으로 작은 모델보다 추론을 잘하지만, 비용과 지연 시간이 더 큽니다.
- **프롬프트 템플릿**: LLM에 주는 시스템 프롬프트와 지시는 LLM이 작업에 접근하는 방식에 큰 영향을 미칩니다. 잘 만든 프롬프트는 LLM이 단계적으로 추론하고, 엣지 케이스를 고려하고, 일관된 계획을 만들도록 이끕니다.
- **온도(Temperature)**: 온도가 낮을수록 더 결정론적이고 집중된 추론이 나오고, 높을수록 더 창의적이지만 일관성이 떨어질 수 있는 계획이 나올 수 있습니다.

!!! tip "Tip"
    추론 계층을 개선할 때 가장 중요한 요소는 아마도 프롬프트 템플릿일 것입니다.

다음은 추론 계층에서 AI 에이전트 평가가 답하고자 하는 핵심 질문입니다.

- **에이전트가 효과적인 계획을 세우나요?** 좋은 계획은 작업을 달성하기에 논리적이고 완전하며 효율적이어야 합니다. 나쁜 계획은 낭비되는 단계, 놓친 요구 사항 또는 완전한 실패로 이어집니다.
- **계획의 범위가 적절한가요?** 너무 세분화된 계획은 자원을 낭비하고, 너무 상위 수준의 계획은 중요한 세부 사항을 다루지 않은 채 남깁니다.
- **계획이 의존성을 고려하나요?** 어떤 하위 작업은 다른 하위 작업을 시작하기 전에 완료해야 합니다. 좋은 계획은 이러한 의존성을 지킵니다.
- **에이전트가 자신의 계획을 따르나요?** 좋은 계획을 세우고도 실행 중에 거기에서 벗어나는 에이전트는 자신의 추론을 스스로 무너뜨립니다.

### 행동 계층

행동 계층은 에이전트가 도구(함수 호출, API, 데이터베이스 등)를 통해 외부 시스템과 상호 작용하는 곳입니다. 문제가 생기는 곳도 여기인 경우가 많습니다. 행동 계층에는 일반적으로 다음이 포함됩니다.

1. 현재 하위 작업을 바탕으로 사용 가능한 선택지에서 **올바른 도구 선택하기**.
2. 입력과 컨텍스트를 바탕으로 도구 호출에 쓸 **정확한 인수 생성하기**.
3. 작업 사이에 의존성이 있을 때 **올바른 순서로 도구 호출하기**.
4. **도구 출력을 처리하고** 결과를 추론 계층에 다시 전달하기.

에이전트의 도구 호출 품질에 주로 영향을 미치는 요소는 다음과 같습니다.

- **사용 가능한 도구**: 에이전트에 노출하는 도구의 집합이 에이전트가 취할 수 있는 행동을 결정합니다. 도구가 너무 많으면 LLM이 혼란스러울 수 있고, 너무 적으면 역량에 빈틈이 생길 수 있습니다.
- **도구 설명**: 명확하고 모호하지 않은 설명은 LLM이 각 도구를 언제 어떻게 사용할지 이해하는 데 도움이 됩니다. 모호한 설명은 잘못된 도구 선택으로 이어집니다.
- **도구 스키마**: 적절한 타입, 필수 필드, 예제를 갖춘 잘 정의된 입출력 스키마는 LLM이 정확한 인수를 생성하는 데 도움이 됩니다.
- **도구 이름**: 직관적이고 설명적인 도구 이름(예: `api_call_1`이 아니라 `SearchFlights`)은 LLM이 올바른 도구를 선택하기 쉽게 만듭니다.

!!! caution "Caution"
    도구 사용 실패는 AI 에이전트에서 가장 흔한 문제에 속합니다. 최첨단 LLM조차 적절한 도구를 선택하고, 유효한 인수를 생성하고, 도구 호출 순서를 지키는 데 어려움을 겪을 수 있습니다.

다음은 행동 계층에서 AI 에이전트 평가가 답하고자 하는 핵심 질문입니다.

- **에이전트가 올바른 도구를 선택하나요?** 사용할 수 있는 도구가 여러 개이면 에이전트는 각 하위 작업에 가장 알맞은 것을 골라야 합니다. `WebSearch`가 필요한데 `Calculator` 도구를 선택하면 작업이 실패합니다.
- **에이전트가 알맞은 수의 도구를 호출하나요?** 도구를 너무 적게 호출하면 작업이 완료되지 않고, 불필요한 도구를 호출하면 자원을 낭비하며 오류가 생길 수 있습니다.
- **에이전트가 올바른 순서로 도구를 호출하나요?** 어떤 작업에는 특정한 순서가 필요합니다. 이용 가능한 항공편을 검색하기 전에는 항공편을 예약할 수 없습니다.
- **에이전트가 정확한 인수를 제공하나요?** 올바른 도구를 선택했더라도 인수가 잘못되면 실패합니다. 예를 들어 도구가 `{"location": "San Francisco, CA, USA"}`를 기대하는데 `{"city": "San Francisco"}`로 `WeatherAPI`를 호출하면 오류나 잘못된 데이터가 반환될 수 있습니다.
- **인수 값이 컨텍스트에서 정확하게 추출되나요?** 에이전트는 유효한 인수를 구성하기 위해 사용자 입력과 이전 도구 출력을 정확하게 파싱해야 합니다.
- **도구 설명이 충분히 명확한가요?** 모호하거나 불완전한 도구 설명은 각 도구를 언제 어떻게 사용하는지에 관해 LLM을 혼란스럽게 할 수 있습니다.

### 전체 실행

전체 실행은 추론 계층과 행동 계층이 반복적으로 함께 동작하는 에이전트 루프를 아우릅니다. 여기에는 다음이 포함됩니다.

1. LLM이 추론하고, 도구를 호출하고, 결과를 관찰하고, 다시 추론하는 **추론-행동 루프 오케스트레이션하기**.
2. 일이 예상대로 진행되지 않을 때 접근 방식을 조정하며 **오류와 엣지 케이스를** 매끄럽게 **처리하기**.
3. **작업이 완료될 때까지 반복하거나** 완료가 불가능하다고 판단하기.

다음은 전체 실행에 관해 AI 에이전트 평가가 답할 수 있는 질문입니다.

- **에이전트가 작업을 완료했나요?** 이것이 성공의 궁극적인 척도입니다. 에이전트가 사용자가 요청한 것을 달성했나요?
- **에이전트가 효율적으로 실행하나요?** 에이전트는 불필요하거나 중복된 단계 없이 작업을 완료해야 합니다. 같은 인수로 같은 도구를 여러 번 호출하거나 단순한 목표에 이르는 데 먼 길을 돌아가는 에이전트는 시간과 자원을 낭비합니다.
- **에이전트가 실패를 적절하게 처리하나요?** 도구 호출이 실패하거나 예상하지 못한 결과를 반환하면, 에이전트는 실패한 같은 접근 방식을 반복해서 시도하지 말고 적응해야 합니다.
- **에이전트가 작업에 집중하나요?** 에이전트는 옆길로 새거나 요청받지 않은 행동을 하지 말고 사용자의 원래 요청에 집중해야 합니다.

## 개발 단계의 에이전트 평가

개발 단계에서 에이전트를 평가하는 것은 데이터셋과 지표로 벤치마크하는 일입니다. 지표는 블랙박스 출력, 완전한 궤적 또는 개별 구성 요소에 점수를 매길 수 있고, 데이터셋은 에이전트의 여러 이터레이션을 [같은 골든 집합](../docs/evaluation-datasets.md)에서 비교하도록 보장합니다.

개발 단계의 평가는 다음과 같은 질문에 답하는 데 도움이 됩니다.

- **어떤 에이전트 버전의 성능이 가장 좋은가요?** 같은 데이터셋에서 서로 다른 구현을 나란히 비교하세요.
- **프롬프트를 바꾸면 전체 성공에 영향을 줄까요?** 프롬프트 변형을 테스트하고 작업 완료에 미치는 영향을 측정하세요.
- **새 도구가 도움이 되나요, 해가 되나요?** 도구를 추가하거나 수정하면 에이전트 성능이 개선되는지 평가하세요.
- **에이전트가 어디에서 실패하나요?** 문제가 나쁜 계획에서 비롯되는지, 잘못된 도구 선택에서 비롯되는지, 틀린 인수에서 비롯되는지 짚어내세요.

하지만 먼저, 지표가 동작하려면 AI 에이전트 안에 어떤 구성 요소가 있는지 `deepeval`에 알려야 합니다. 이는 [LLM 추적](../docs/evaluation-llm-tracing.md)으로 할 수 있습니다. LLM 추적은 `deepeval`이 AI 에이전트의 전체 실행 추적을 파악하도록 돕는 훌륭한 방법이며, AI 에이전트 안의 함수에 `@observe` 데코레이터를 추가하기만 하면 되고 AI 에이전트에 지연 시간을 더하지 않습니다.

![중첩된 에이전트, 검색기, LLM, 도구 스팬의 추적으로, 일부는 자체 LLM 테스트 케이스와 지표에 연결되며 테스트 케이스 필드를 확대해 보여 주는 그림](../../../deepeval/media/diagrams/in-house/evaluation/component-level-evals.webp)

OpenAI를 LLM으로 사용하는 예제 항공편 예약 에이전트에 추적을 설정하는 방법을 아래 예제에서 살펴보겠습니다.

```python
import json

from openai import OpenAI
from deepeval.tracing import observe
from deepeval.dataset import Golden, EvaluationDataset

client = OpenAI()
tools = [...]  # See tools schema below

@observe(type="tool")
def search_flights(origin, destination, date):
    # Simulated flight search
    return [{"id": "FL123", "price": 450}, {"id": "FL456", "price": 380}]

@observe(type="tool")
def book_flight(flight_id):
    # Simulated booking
    return {"confirmation": "CONF-789", "flight_id": flight_id}

@observe(type="llm")
def call_openai(messages):
    response = client.chat.completions.create(
        model="gpt-4o",
        messages=messages,
        tools=tools
    )
    return response

@observe(type="agent")
def travel_agent(user_input):
    messages = [{"role": "user", "content": user_input}]

    # LLM reasons about which tool to call
    response = call_openai(messages)
    tool_call = response.choices[0].message.tool_calls[0]
    args = json.loads(tool_call.function.arguments)

    # Execute the tool
    flights = search_flights(args["origin"], args["destination"], args["date"])

    # LLM decides to book the cheapest
    cheapest = min(flights, key=lambda x: x["price"])
    messages.append({"role": "assistant", "content": f"Found flights. Booking cheapest: {cheapest['id']}"})

    booking = book_flight(cheapest["id"])

    return f"Booked flight {cheapest['id']} for ${cheapest['price']}. Confirmation: {booking['confirmation']}"
```

??? note "OpenAI 도구 스키마 보기"

    ```python
    tools = [
        {
            "type": "function",
            "function": {
                "name": "search_flights",
                "description": "Search for available flights between two cities",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "origin": {"type": "string"},
                        "destination": {"type": "string"},
                        "date": {"type": "string"}
                    },
                    "required": ["origin", "destination", "date"]
                }
            }
        },
        {
            "type": "function",
            "function": {
                "name": "book_flight",
                "description": "Book a specific flight by ID",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "flight_id": {"type": "string"}
                    },
                    "required": ["flight_id"]
                }
            }
        }
    ]
    ```

이 예제에서는 전체 실행 추적을 만들기 위해 에이전트의 각 구성 요소에 `@observe()` 데코레이터를 붙였습니다.

- `search_flights`와 `book_flight`에 붙인 `@observe(type="tool")`: 이들을 도구 스팬으로 표시하며, 에이전트가 외부 시스템과 상호 작용하는 행동 계층을 나타냅니다.
- `call_openai`에 붙인 `@observe(type="llm")`: 이를 LLM 스팬으로 표시하며, OpenAI가 어떤 도구를 호출할지 결정하는 추론 계층을 담습니다.
- `travel_agent`에 붙인 `@observe(type="agent")`: 이를 전체 흐름을 오케스트레이션하는 최상위 에이전트 스팬으로 표시합니다.

`travel_agent()`가 호출되면 `deepeval`이 중첩된 실행을 자동으로 기록합니다. 에이전트 스팬이 LLM 스팬(추론)과 도구 스팬(행동)을 포함하여, 지표가 분석할 수 있는 트리 구조를 이룹니다.

!!! tip "Tip"
    `type` 매개변수는 선택 사항이지만 권장됩니다. `deepeval`이 에이전트의 아키텍처를 이해하고 각 지표를 어떤 스팬에 적용할지 결정하는 데 도움이 됩니다. 타입을 지정하지 않으면 기본적으로 사용자 지정 스팬이 됩니다.

`CONFIDENT_API_KEY`를 설정했거나 `deepeval login`을 실행했다면, 평가를 실행할 때마다 테스트 실행이 Confident AI에도 나타납니다.

[Confident AI의 에이전트 평가 테스트 보고서](https://www.confident-ai.com/docs/llm-evaluation/dashboards/testing-reports): 로컬에서 에이전트 평가를 실행하고 플랫폼에서 테스트 보고서를 받아 보세요.

### 추론 계층 평가하기

`deepeval`은 에이전트의 추론 및 계획 능력을 평가하는 두 가지 궤적 지표를 제공합니다.

- [`PlanQualityMetric`](../docs/metrics-plan-quality.md): 에이전트가 생성한 **계획** 이 주어진 작업을 달성하기에 논리적이고 완전하며 효율적인지 평가합니다.

- [`PlanAdherenceMetric`](../docs/metrics-plan-adherence.md): 에이전트가 실행 중에 **자신의 계획을 따르는지**, 아니면 의도한 전략에서 벗어나는지 평가합니다.

에이전트가 좋은 계획을 세우고 **동시에** 그것을 일관되게 따르는지 확인하고 싶을 것이므로 **이 두 지표의 조합이 필요합니다**. 추론 계층을 평가하면 행동을 시작하기 전에 에이전트가 탄탄한 기반을 갖추었는지 확인할 수 있습니다. 먼저 `deepeval`에서 이 두 지표를 만드세요.

```python
from deepeval.metrics import PlanQualityMetric, PlanAdherenceMetric

plan_quality = PlanQualityMetric()
plan_adherence = PlanAdherenceMetric()
```

!!! info "Info"
    `deepeval`의 모든 지표는 통과 `threshold`를 설정하고, `strict_mode`와 `include_reason`을 켜고, 말 그대로 **모든** LLM을 평가에 사용할 수 있게 해 줍니다. 계산에 사용하는 알고리즘을 포함한 각 지표의 자세한 내용은 개별 문서 페이지에서 알아볼 수 있습니다.

    - [`PlanQualityMetric`](../docs/metrics-plan-quality.md)
    - [`PlanAdherenceMetric`](../docs/metrics-plan-adherence.md)

마지막으로, `PlanAdherenceMetric`과 `PlanQualityMetric`을 궤적 지표로 정의하고, 준비한 [데이터셋](../docs/evaluation-datasets.md)에 대해 추적이 설정된 AI 에이전트를 반복 실행하세요. 이 지표들은 순서가 있는 추적 전체에서 계획과 실행을 살펴보므로 추적이 필요합니다.

```python
from deepeval.dataset import EvaluationDataset, Golden

# Create dataset
dataset = EvaluationDataset(goldens=[
    Golden(input="Book a flight from NYC to London for next Monday")
])

# Loop through dataset with metrics
for golden in dataset.evals_iterator(metrics=[plan_quality, plan_adherence]):
    travel_agent(golden.input)
```

이 예제의 `travel_agent`는 `@observe` 데코레이터가 붙은 어떤 에이전트든 될 수 있습니다. `evals_iterator` 안에서 실행되는 데코레이터가 붙은 함수가 무엇이든, `deepeval`은 자동으로 추적을 수집하고 지정한 지표를 그 추적에 대해 실행합니다.

**축하합니다 🎉!** AI 에이전트의 추론 능력을 평가하는 방법을 배웠습니다. 이제 행동 계층으로 넘어가겠습니다.

### 행동 계층 평가하기

`deepeval`은 에이전트의 도구 호출 능력을 평가하는 두 가지 LLM 평가 지표를 제공합니다.

- [`ToolCorrectnessMetric`](../docs/metrics-tool-correctness.md): 기대하는 도구 리스트를 바탕으로 에이전트가 **올바른 도구를 선택하고** 기대한 방식으로 호출하는지 평가합니다.

- [`ArgumentCorrectnessMetric`](../docs/metrics-argument-correctness.md): 입력과 컨텍스트를 바탕으로 에이전트가 각 도구 호출에 대해 **정확한 인수를 생성하는지** 평가합니다.

이들은 **구성 요소 수준 지표** 이며, 도구 호출 결정이 내려지는 곳인 에이전트의 LLM 구성 요소(예: `call_openai`)에만 두어야 합니다. 어떤 도구를 사용할지 선택하고 인수를 생성하는 것은 LLM의 책임이므로, 평가하고 싶은 곳도 바로 거기입니다.

!!! note "Note"
    도구 선택과 인수 생성은 둘 다 중요합니다. 올바른 도구를 틀린 인수로 호출하는 것은 완전히 잘못된 도구를 호출하는 것만큼이나 문제입니다.

시작하려면 지표를 정의하세요.

```python
from deepeval.metrics import ToolCorrectnessMetric, ArgumentCorrectnessMetric

tool_correctness = ToolCorrectnessMetric()
argument_correctness = ArgumentCorrectnessMetric()
```

그런 다음 AI 에이전트의 **LLM 구성 요소** 에 지표를 추가하세요.

```python
# Add metrics=[...] to @observe
@observe(type="llm", metrics=[tool_correctness, argument_correctness])
def call_openai(messages):
    response = client.chat.completions.create(
        model="gpt-4o",
        messages=messages,
        tools=tools
    )
    return response
```

마지막으로, 지표를 추가한, 추적이 설정된 AI 에이전트를 실행하세요.

```python
from deepeval.dataset import EvaluationDataset, Golden

# Create dataset
dataset = EvaluationDataset(goldens=[
    Golden(input="What's the weather like in San Francisco and should I bring an umbrella?")
])

# Evaluate with action layer metrics
for golden in dataset.evals_iterator():
    weather_agent(golden.input)
```

`tools_called`에는 에이전트가 실제로 호출한 도구가 인수와 함께 들어 있고, `expected_tools`는 어떤 도구가 호출되었어야 하는지 정의합니다. 계산 방법을 알아보려면 각 지표의 문서 페이지를 방문하세요.

- [`ToolCorrectnessMetric`](../docs/metrics-tool-correctness.md)
- [`ArgumentCorrectnessMetric`](../docs/metrics-argument-correctness.md)

이제 AI 에이전트의 전체 실행을 평가하는 것으로 넘어가겠습니다.

!!! caution "Caution"
    `ToolCorrectnessMetric`을 사용할 때 `evaluation_params`로 엄격함의 수준을 구성할 수 있습니다. 기본적으로는 도구 이름만 비교하지만, 입력 매개변수와 출력도 일치하도록 요구할 수 있습니다.

### 전체 실행 평가하기

`deepeval`은 에이전트의 전체 실행을 평가하는 두 가지 궤적 지표를 제공합니다.

- [`TaskCompletionMetric`](../docs/metrics-task-completion.md): 순서가 있는 실행 추적 전체를 분석해 에이전트가 **의도한 작업을 성공적으로 달성하는지** 평가합니다.

- [`StepEfficiencyMetric`](../docs/metrics-step-efficiency.md): 순서가 있는 추적 전체에서 불필요하거나 중복된 단계를 확인해 에이전트가 **작업을 효율적으로 완료하는지** 평가합니다.

!!! note "Note"
    에이전트가 작업을 완료하더라도 비효율적으로 수행해 토큰과 시간을 낭비할 수 있습니다. 반대로 효율적이지만 작업을 완료하지 못하는 에이전트는 아무런 가치를 제공하지 않습니다. 포괄적인 실행 평가에는 두 지표가 모두 필수입니다.

이 지표들은 순서가 있는 에이전트 추적 전체를 분석해 실행 품질을 평가합니다.

```python
from deepeval.metrics import TaskCompletionMetric, StepEfficiencyMetric

task_completion = TaskCompletionMetric()
step_efficiency = StepEfficiencyMetric()
```

마지막으로, 위와 마찬가지로 이 지표들로 AI 에이전트를 실행하세요.

```python
from deepeval.dataset import EvaluationDataset, Golden

# Create dataset
dataset = EvaluationDataset(goldens=[
    Golden(input="Book the cheapest flight from NYC to LA for tomorrow")
])

# Evaluate the complete trajectory with execution metrics
for golden in dataset.evals_iterator(metrics=[task_completion, step_efficiency]):
    travel_agent(golden.input)
```

`TaskCompletionMetric`은 에이전트가 요청대로 실제로 항공편을 예약했는지 평가하고, `StepEfficiencyMetric`은 에이전트가 완료까지 가장 직접적인 경로를 택했는지 평가합니다.

!!! info "Info"
    `TaskCompletionMetric`과 `StepEfficiencyMetric`은 모두 궤적 지표입니다. 단독으로 사용할 수 없으며, `evals_iterator`나 `observe` 데코레이터를 통해 **반드시** 추적과 함께 사용해야 합니다.

## 종단 간, 궤적, 구성 요소 수준 평가 비교

AI 에이전트 평가는 서로 다른 세 가지 범위에서 동작할 수 있습니다.

- **종단 간 평가**: 내부 추적을 요구하거나 살펴보지 않고 에이전트의 입력과 출력으로 최종 블랙박스 출력에 점수를 매깁니다.

- **궤적 평가**: 추론 지표(`PlanQualityMetric`, `PlanAdherenceMetric`)와 실행 지표(`TaskCompletionMetric`, `StepEfficiencyMetric`)를 `evals_iterator(metrics=[...])`에 전달합니다. 추적이 필요하며, 추론, 도구 호출, 관찰 및 기타 단계의 순서가 있는 전체 시퀀스를 평가합니다.

- **구성 요소 수준 평가**: 행동 계층 지표(`ToolCorrectnessMetric`, `ArgumentCorrectnessMetric`)를 `@observe(metrics=[...])`를 통해 LLM 구성 요소의 `@observe` 데코레이터에 직접 연결합니다. 도구 호출 결정이 내려지는 단일 스팬을 평가합니다.

지표마다 필요한 범위가 다르므로 이 구분이 중요합니다.

| 지표 유형 | 범위 | 이유 |
| --- | --- | --- |
| 최종 출력 품질 | 종단 간(블랙박스) | 내부 구현 세부 사항에 의존하지 않고 결과에 점수를 매김 |
| 추론 및 실행 | 궤적 | 계획, 준수, 완료, 효율성을 평가하려면 순서가 있는 추적 전체가 필요함 |
| 도구 선택 및 인수 | 구성 요소 수준 | 도구 호출 결정이 일어나는 개별 LLM 스팬에 점수를 매김 |

각 접근 방식을 언제 사용하는지는 [종단 간 평가](../docs/evaluation-end-to-end-llm-evals.md), [궤적 기반 평가](../docs/evaluation-trajectory-based-llm-evals.md), [구성 요소 수준 평가](../docs/evaluation-component-level-llm-evals.md) 문서에서 더 알아볼 수 있습니다.

### 사용자 지정 평가 사용하기

위에서 다룬 에이전트 지표는 유용하지만 범용적입니다. 에이전트가 전문적인 어조를 유지하는지, 회사 지침을 따르는지, 자신의 추론을 명확하게 설명하는지처럼 여러분의 사용 사례에 특화된 것을 평가해야 한다면 어떻게 할까요?

여기에서 [`GEval`](../docs/metrics-llm-evals.md)이 등장합니다. G-Eval은 LLM-as-a-judge를 사용해, 평범한 영어로 정의한 **모든 사용자 지정 기준** 에 따라 출력을 평가하는 프레임워크입니다. 테스트 케이스와 평가 대상에 따라 블랙박스 출력이나 특정 구성 요소에 적용할 수 있습니다.

## CI/CD에서 AI 에이전트 평가하기

에이전트가 개발 단계에서 통과하고 나면, 푸시나 PR마다 회귀를 막고 싶을 것입니다. `deepeval`은 `assert_test()`와 `deepeval test run` 명령을 통해 `pytest`에 연결되므로, 에이전트 평가가 다른 테스트 스위트와 똑같이 실행됩니다. 개발 중에는 로컬에서, CI/CD에서는 자동으로 실행됩니다.

기술 스택에 맞게 에이전트를 계측한 다음, 골든에 대해 `pytest` 테스트를 매개변수화하고 `assert_test()`를 호출하세요. 에이전트에 추적이 설정되어 있으므로 `deepeval`이 각 테스트 케이스를 자동으로 만들며, 입력과 출력을 직접 추출할 필요가 없습니다.

<!-- -->

=== "Python"

    <!-- -->

    === "Manual Instrumentation"

        ```python title="test_llm_app.py"
        import pytest
        from deepeval import assert_test
        from deepeval.dataset import EvaluationDataset, Golden
        from deepeval.metrics import TaskCompletionMetric
        from deepeval.tracing import observe, update_current_trace

        # 1. Load your dataset of goldens
        dataset = EvaluationDataset(goldens=[Golden(input="What is pi rounded to 2 decimal places?")])

        # 2. Instrument your agent
        @observe()
        def my_ai_agent(query: str) -> str:
            answer = "Pi rounded to 2 decimal places is 3.14."
            update_current_trace(input=query, output=answer)
            return answer

        # 3. Evaluate end-to-end on each golden
        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_llm_app(golden: Golden):
            my_ai_agent(golden.input)
            assert_test(golden=golden, metrics=[TaskCompletionMetric()])
        ```

        에이전트의 최상위 함수를 `@observe`로 감싸고 `update_current_trace(...)`로 추적 수준의 테스트 케이스 필드를 설정하세요. 전체 내용은 [LLM 추적](../docs/evaluation-llm-tracing.md)을 참고하세요.

    === "LangChain"

        ```python title="test_langchain_app.py"
        import pytest
        from langchain.agents import create_agent
        from deepeval import assert_test
        from deepeval.integrations.langchain import CallbackHandler
        from deepeval.dataset import EvaluationDataset, Golden
        from deepeval.metrics import TaskCompletionMetric

        # 1. Load your dataset of goldens
        dataset = EvaluationDataset(goldens=[Golden(input="What is pi rounded to 2 decimal places?")])

        # 2. Instrument your agent
        agent = create_agent(
            model="openai:gpt-4o-mini",
            tools=[],
            system_prompt="Answer math questions concisely.",
        )

        # 3. Evaluate end-to-end on each golden
        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_langchain_app(golden: Golden):
            agent.invoke(
                {"messages": [{"role": "user", "content": golden.input}]},
                config={"callbacks": [CallbackHandler()]},
            )
            assert_test(golden=golden, metrics=[TaskCompletionMetric()])
        ```

        `deepeval`의 `CallbackHandler`를 에이전트의 `invoke` 메서드에 전달합니다. 전체 기능은 [LangChain 통합](../integrations/frameworks/langchain.md)을 참고하세요.

    === "LangGraph"

        ```python title="test_langgraph_app.py"
        import pytest
        from langchain.chat_models import init_chat_model
        from langgraph.graph import StateGraph, MessagesState, START, END
        from deepeval import assert_test
        from deepeval.integrations.langchain import CallbackHandler
        from deepeval.dataset import EvaluationDataset, Golden
        from deepeval.metrics import TaskCompletionMetric

        # 1. Load your dataset of goldens
        dataset = EvaluationDataset(goldens=[Golden(input="What is pi rounded to 2 decimal places?")])

        # 2. Instrument your agent
        llm = init_chat_model("openai:gpt-4o-mini")

        def chatbot(state: MessagesState):
            return {"messages": [llm.invoke(state["messages"])]}

        graph = (
            StateGraph(MessagesState)
            .add_node(chatbot)
            .add_edge(START, "chatbot")
            .add_edge("chatbot", END)
            .compile()
        )

        # 3. Evaluate end-to-end on each golden
        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_langgraph_app(golden: Golden):
            graph.invoke(
                {"messages": [{"role": "user", "content": golden.input}]},
                config={"callbacks": [CallbackHandler()]},
            )
            assert_test(golden=golden, metrics=[TaskCompletionMetric()])
        ```

        `deepeval`의 `CallbackHandler`를 `StateGraph`의 `invoke` 메서드에 전달합니다. 전체 기능은 [LangGraph 통합](../integrations/frameworks/langgraph.md)을 참고하세요.

    === "OpenAI"

        ```python title="test_openai_app.py"
        import pytest
        from deepeval import assert_test
        from deepeval.openai import OpenAI
        from deepeval.tracing import trace
        from deepeval.dataset import EvaluationDataset, Golden
        from deepeval.metrics import TaskCompletionMetric

        # 1. Load your dataset of goldens
        dataset = EvaluationDataset(goldens=[Golden(input="What is pi rounded to 2 decimal places?")])

        # 2. Instrument your agent (drop-in replace `from openai import OpenAI`)
        client = OpenAI()

        # 3. Evaluate end-to-end on each golden
        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_openai_app(golden: Golden):
            with trace():
                client.chat.completions.create(
                    model="gpt-4o-mini",
                    messages=[
                        {"role": "system", "content": "Answer in one short sentence."},
                        {"role": "user", "content": golden.input},
                    ],
                )
            assert_test(golden=golden, metrics=[TaskCompletionMetric()])
        ```

        `from openai import OpenAI`를 `from deepeval.openai import OpenAI`로 그대로 바꾸면 모든 완성 호출이 자동으로 LLM 스팬이 됩니다. 전체 기능은 [OpenAI 통합](../integrations/frameworks/openai.md)을 참고하세요.

    === "Pydantic AI"

        ```python title="test_pydantic_ai_app.py"
        import pytest
        from pydantic_ai import Agent
        from deepeval import assert_test
        from deepeval.integrations.pydantic_ai import DeepEvalInstrumentationSettings
        from deepeval.dataset import EvaluationDataset, Golden
        from deepeval.metrics import TaskCompletionMetric

        # 1. Load your dataset of goldens
        dataset = EvaluationDataset(goldens=[Golden(input="What is pi rounded to 2 decimal places?")])

        # 2. Instrument your agent
        agent = Agent(
            "openai:gpt-5",
            system_prompt="Answer in one short sentence.",
            instrument=DeepEvalInstrumentationSettings(),
        )

        # 3. Evaluate end-to-end on each golden
        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_pydantic_ai_app(golden: Golden):
            agent.run_sync(golden.input)
            assert_test(golden=golden, metrics=[TaskCompletionMetric()])
        ```

        `Agent`의 `instrument` 키워드에 `DeepEvalInstrumentationSettings()`를 전달합니다. 전체 기능은 [Pydantic AI 통합](../integrations/frameworks/pydanticai.md)을 참고하세요.

    === "AgentCore"

        ```python title="test_agentcore_app.py"
        import pytest
        from bedrock_agentcore import BedrockAgentCoreApp
        from strands import Agent
        from deepeval import assert_test
        from deepeval.integrations.agentcore import instrument_agentcore
        from deepeval.dataset import EvaluationDataset, Golden
        from deepeval.metrics import TaskCompletionMetric

        # 1. Load your dataset of goldens
        dataset = EvaluationDataset(goldens=[Golden(input="What is pi rounded to 2 decimal places?")])

        # 2. Instrument your agent
        instrument_agentcore()

        app = BedrockAgentCoreApp()
        agent = Agent(model="amazon.nova-lite-v1:0")

        @app.entrypoint
        def invoke(payload):
            result = agent(payload["prompt"])
            return {"result": result.message}

        # 3. Evaluate end-to-end on each golden
        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_agentcore_app(golden: Golden):
            invoke({"prompt": golden.input})
            assert_test(golden=golden, metrics=[TaskCompletionMetric()])
        ```

        AgentCore 앱을 만들기 전에 `instrument_agentcore()`를 호출합니다. 이 호출은 AgentCore 안에서 실행되는 [Strands](https://strandsagents.com/) 에이전트도 계측합니다. 전체 기능은 [AgentCore 통합](https://deepeval.com/integrations/frameworks/agentcore)을 참고하세요.

    === "Strands"

        ```python title="test_strands_agent.py"
        import pytest
        from strands import Agent
        from strands.models.openai import OpenAIModel
        from deepeval import assert_test
        from deepeval.integrations.strands import instrument_strands
        from deepeval.dataset import EvaluationDataset, Golden
        from deepeval.metrics import TaskCompletionMetric

        # 1. Load your dataset of goldens
        dataset = EvaluationDataset(goldens=[Golden(input="Help me return my order.")])

        # 2. Instrument your agent
        instrument_strands()

        agent = Agent(
            model=OpenAIModel(model_id="gpt-4o-mini"),
            system_prompt="You are a helpful assistant.",
        )

        # 3. Evaluate end-to-end on each golden
        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_strands_agent(golden: Golden):
            agent(golden.input)
            assert_test(golden=golden, metrics=[TaskCompletionMetric()])
        ```

        에이전트를 만들거나 호출하기 전에 `instrument_strands()`를 호출합니다(AgentCore에서 호스팅되는 Strands에는 AgentCore 탭을 사용하세요). 전체 기능은 [Strands 통합](https://deepeval.com/integrations/frameworks/strands)을 참고하세요.

    === "Anthropic"

        ```python title="test_anthropic_app.py"
        import pytest
        from deepeval import assert_test
        from deepeval.anthropic import Anthropic
        from deepeval.tracing import trace
        from deepeval.dataset import EvaluationDataset, Golden
        from deepeval.metrics import TaskCompletionMetric

        # 1. Load your dataset of goldens
        dataset = EvaluationDataset(goldens=[Golden(input="What is pi rounded to 2 decimal places?")])

        # 2. Instrument your agent (drop-in replace `from anthropic import Anthropic`)
        client = Anthropic()

        # 3. Evaluate end-to-end on each golden
        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_anthropic_app(golden: Golden):
            with trace():
                client.messages.create(
                    model="claude-sonnet-4-5",
                    max_tokens=1024,
                    system="Answer in one short sentence.",
                    messages=[{"role": "user", "content": golden.input}],
                )
            assert_test(golden=golden, metrics=[TaskCompletionMetric()])
        ```

        `from anthropic import Anthropic`을 `from deepeval.anthropic import Anthropic`으로 그대로 바꾸면 모든 `messages.create(...)` 호출이 자동으로 LLM 스팬이 됩니다. 전체 기능은 [Anthropic 통합](../integrations/frameworks/anthropic.md)을 참고하세요.

    === "LlamaIndex"

        ```python title="test_llamaindex_app.py"
        import asyncio
        import pytest
        from llama_index.llms.openai import OpenAI
        from llama_index.core.agent import FunctionAgent
        import llama_index.core.instrumentation as instrument
        from deepeval import assert_test
        from deepeval.integrations.llama_index import instrument_llama_index
        from deepeval.dataset import EvaluationDataset, Golden
        from deepeval.metrics import TaskCompletionMetric

        # 1. Load your dataset of goldens
        dataset = EvaluationDataset(goldens=[Golden(input="What is pi rounded to 2 decimal places?")])

        # 2. Instrument your agent
        instrument_llama_index(instrument.get_dispatcher())

        agent = FunctionAgent(
            tools=[],
            llm=OpenAI(model="gpt-4o-mini"),
            system_prompt="Answer math questions concisely.",
        )

        # 3. Evaluate end-to-end on each golden
        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_llamaindex_app(golden: Golden):
            asyncio.run(agent.run(golden.input))
            assert_test(golden=golden, metrics=[TaskCompletionMetric()])
        ```

        LlamaIndex의 계측 디스패처에 `deepeval`의 이벤트 핸들러를 등록합니다. 전체 기능은 [LlamaIndex 통합](https://deepeval.com/integrations/frameworks/llamaindex)을 참고하세요.

    === "OpenAI Agents"

        ```python title="test_openai_agents_app.py"
        import pytest
        from agents import Runner, add_trace_processor
        from deepeval import assert_test
        from deepeval.openai_agents import Agent, DeepEvalTracingProcessor
        from deepeval.dataset import EvaluationDataset, Golden
        from deepeval.metrics import TaskCompletionMetric

        # 1. Load your dataset of goldens
        dataset = EvaluationDataset(goldens=[Golden(input="What is pi rounded to 2 decimal places?")])

        # 2. Instrument your agent
        add_trace_processor(DeepEvalTracingProcessor())

        agent = Agent(
            name="math_agent",
            instructions="Answer math questions concisely.",
        )

        # 3. Evaluate end-to-end on each golden
        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_openai_agents_app(golden: Golden):
            Runner.run_sync(agent, golden.input)
            assert_test(golden=golden, metrics=[TaskCompletionMetric()])
        ```

        `DeepEvalTracingProcessor`를 한 번 등록한 다음, `deepeval`의 `Agent` 심(shim)으로 에이전트를 만듭니다. 전체 기능은 [OpenAI Agents 통합](../integrations/frameworks/openai-agents.md)을 참고하세요.

    === "Google ADK"

        ```python title="test_google_adk_app.py"
        import asyncio
        import pytest
        from google.adk.agents import LlmAgent
        from google.adk.runners import InMemoryRunner
        from google.genai import types
        from deepeval import assert_test
        from deepeval.integrations.google_adk import instrument_google_adk
        from deepeval.dataset import EvaluationDataset, Golden
        from deepeval.metrics import TaskCompletionMetric

        # 1. Load your dataset of goldens
        dataset = EvaluationDataset(goldens=[Golden(input="What is pi rounded to 2 decimal places?")])

        # 2. Instrument your agent
        instrument_google_adk()

        agent = LlmAgent(model="gemini-2.0-flash", name="assistant", instruction="Answer math questions concisely.")
        runner = InMemoryRunner(agent=agent, app_name="deepeval-google-adk")

        async def run_agent(prompt: str) -> str:
            session = await runner.session_service.create_session(app_name="deepeval-google-adk", user_id="demo-user")
            message = types.Content(role="user", parts=[types.Part(text=prompt)])
            async for event in runner.run_async(user_id="demo-user", session_id=session.id, new_message=message):
                if event.is_final_response() and event.content:
                    return "".join(part.text for part in event.content.parts if getattr(part, "text", None))
            return ""

        # 3. Evaluate end-to-end on each golden
        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_google_adk_app(golden: Golden):
            asyncio.run(run_agent(golden.input))
            assert_test(golden=golden, metrics=[TaskCompletionMetric()])
        ```

        `LlmAgent`를 만들기 전에 `instrument_google_adk()`를 한 번 호출합니다. 전체 기능은 [Google ADK 통합](https://deepeval.com/integrations/frameworks/google-adk)을 참고하세요.

    === "CrewAI"

        ```python title="test_crewai_app.py"
        import pytest
        from crewai import Task
        from deepeval import assert_test
        from deepeval.integrations.crewai import instrument_crewai, Crew, Agent
        from deepeval.dataset import EvaluationDataset, Golden
        from deepeval.metrics import TaskCompletionMetric

        # 1. Load your dataset of goldens
        dataset = EvaluationDataset(goldens=[Golden(input="What is pi rounded to 2 decimal places?")])

        # 2. Instrument your agent
        instrument_crewai()

        tutor = Agent(
            role="Math Tutor",
            goal="Answer math questions accurately and concisely.",
            backstory="An experienced tutor who explains simple math clearly.",
        )
        task = Task(
            description="{question}",
            expected_output="Pi rounded to 2 decimal places is 3.14.",
            agent=tutor,
        )
        crew = Crew(agents=[tutor], tasks=[task])

        # 3. Evaluate end-to-end on each golden
        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_crewai_app(golden: Golden):
            crew.kickoff({"question": golden.input})
            assert_test(golden=golden, metrics=[TaskCompletionMetric()])
        ```

        `instrument_crewai()`를 한 번 호출한 다음, `deepeval`의 `Crew`와 `Agent` 심으로 크루를 만듭니다. 전체 기능은 [CrewAI 통합](https://deepeval.com/integrations/frameworks/crewai)을 참고하세요.

    <!-- -->

=== "TypeScript"

    아래의 모든 탭은 같은 매처를 사용합니다. 골든이 대상이고, `task`는 그에 대해 판정할 추적을 만들어 냅니다. `deepeval/vitest`를 임포트하면 `toPass()`가 등록되며, `npx deepeval test run`은 이를 대신 주입합니다.

    <!-- -->

    === "Manual Instrumentation"

        ```typescript title="llm-app.test.ts"

        // 1. Load your dataset of goldens
        const dataset = new EvaluationDataset({
          goldens: [new Golden({ input: "What is pi rounded to 2 decimal places?" })],
        });

        // 2. Instrument your agent
        const myAiAgent = observe({
          type: "agent",
          fn: async (query: string): Promise<string> => {
            const answer = "Pi rounded to 2 decimal places is 3.14.";
            updateCurrentTrace({ input: query, output: answer });
            return answer;
          },
        });

        // 3. Evaluate end-to-end on each golden
        it.each(dataset.goldens as Golden[])(
          "completes the task #%$",
          async (golden) => {
            await expect(golden).toPass([new TaskCompletionMetric()], {
              task: (g) => myAiAgent(g.input),
            });
          },
        );
        ```

        에이전트의 최상위 함수를 `observe`로 감싸고 `updateCurrentTrace(...)`로 추적 수준의 테스트 케이스 필드를 설정하세요. 전체 내용은 [LLM 추적](../docs/evaluation-llm-tracing.md)을 참고하세요.

    === "LangChain"

        ```typescript title="langchain-app.test.ts"

        // 1. Load your dataset of goldens
        const dataset = new EvaluationDataset({
          goldens: [new Golden({ input: "What is pi rounded to 2 decimal places?" })],
        });

        // 2. Instrument your agent
        const agent = createAgent({
          model: "openai:gpt-4o-mini",
          tools: [],
          systemPrompt: "Answer math questions concisely.",
        });

        const handler = new DeepEvalCallbackHandler({});

        const ask = (prompt: string) =>
          agent.invoke(
            { messages: [{ role: "user", content: prompt }] },
            { callbacks: [handler] },
          );

        // 3. Evaluate end-to-end on each golden
        it.each(dataset.goldens as Golden[])(
          "completes the task #%$",
          async (golden) => {
            await expect(golden).toPass([new TaskCompletionMetric()], {
              task: (g) => ask(g.input),
            });
          },
        );
        ```

        `deepeval`의 `DeepEvalCallbackHandler`를 에이전트의 `invoke` 메서드에 전달합니다. 전체 기능은 [LangChain 통합](../integrations/frameworks/langchain.md)을 참고하세요.

    === "Mastra"

        ```typescript title="mastra-app.test.ts"

        // 1. Load your dataset of goldens
        const dataset = new EvaluationDataset({
          goldens: [new Golden({ input: "What is pi rounded to 2 decimal places?" })],
        });

        // 2. Instrument your agent
        const mastra = new Mastra({
          agents: { mathAgent },
          observability: new Observability({
            configs: {
              deepeval: {
                serviceName: "math-app",
                exporters: [new DeepEvalExporter()],
              },
            },
          }),
        });

        const ask = (prompt: string) => mastra.getAgent("mathAgent").generate(prompt);

        // 3. Evaluate end-to-end on each golden
        it.each(dataset.goldens as Golden[])(
          "completes the task #%$",
          async (golden) => {
            await expect(golden).toPass([new TaskCompletionMetric()], {
              task: (g) => ask(g.input),
            });
          },
        );
        ```

        `toPass()`는 채점하기 전에 익스포터가 마무리되기를 기다리므로 테스트 안에서 직접 플러시할 필요가 없습니다. 전체 기능은 [Mastra 통합](https://deepeval.com/integrations/frameworks/mastra)을 참고하세요.

    === "LangGraph"

        ```typescript title="langgraph-app.test.ts"

        // 1. Load your dataset of goldens
        const dataset = new EvaluationDataset({
          goldens: [new Golden({ input: "What is pi rounded to 2 decimal places?" })],
        });

        // 2. Instrument your graph
        const graph = new StateGraph(MessagesAnnotation)
          .addNode("chatbot", chatbot)
          .addEdge(START, "chatbot")
          .addEdge("chatbot", END)
          .compile();

        const handler = new DeepEvalCallbackHandler({});

        const ask = (prompt: string) =>
          graph.invoke(
            { messages: [{ role: "user", content: prompt }] },
            { callbacks: [handler] },
          );

        // 3. Evaluate end-to-end on each golden
        it.each(dataset.goldens as Golden[])(
          "completes the task #%$",
          async (golden) => {
            await expect(golden).toPass([new TaskCompletionMetric()], {
              task: (g) => ask(g.input),
            });
          },
        );
        ```

        LangGraph는 LangChain의 콜백 시스템에서 실행되므로 같은 `DeepEvalCallbackHandler`가 LangGraph도 처리합니다. 전체 기능은 [LangGraph 통합](../integrations/frameworks/langgraph.md)을 참고하세요.

    === "OpenAI"

        ```typescript title="openai-app.test.ts"

        // 1. Load your dataset of goldens
        const dataset = new EvaluationDataset({
          goldens: [new Golden({ input: "What is pi rounded to 2 decimal places?" })],
        });

        // 2. Instrument your client
        const client = new OpenAI();
        instrumentOpenAI(client);

        const respond = (prompt: string) =>
          client.chat.completions.create({
            model: "gpt-4o",
            messages: [{ role: "user", content: prompt }],
          });

        // 3. Evaluate end-to-end on each golden
        it.each(dataset.goldens as Golden[])(
          "answers the question #%$",
          async (golden) => {
            await expect(golden).toPass([new AnswerRelevancyMetric()], {
              task: (g) => respond(g.input),
            });
          },
        );
        ```

        `instrumentOpenAI`는 클라이언트를 제자리에서 패치하므로, 클라이언트가 하는 모든 호출이 LLM 스팬이 됩니다. 전체 기능은 [OpenAI 통합](../integrations/frameworks/openai.md)을 참고하세요.

    === "OpenAI Agents"

        ```typescript title="openai-agents-app.test.ts"

        // 1. Load your dataset of goldens
        const dataset = new EvaluationDataset({
          goldens: [new Golden({ input: "What is pi rounded to 2 decimal places?" })],
        });

        // 2. Instrument your agent
        addTraceProcessor(new DeepEvalTracingProcessor());

        const agent = new Agent({
          name: "mathAgent",
          instructions: "Answer math questions concisely.",
          model: "gpt-4o-mini",
        });

        // 3. Evaluate end-to-end on each golden
        it.each(dataset.goldens as Golden[])(
          "completes the task #%$",
          async (golden) => {
            await expect(golden).toPass([new TaskCompletionMetric()], {
              task: (g) => run(agent, g.input),
            });
          },
        );
        ```

        프로세서를 한 번 등록하면 모든 `run(...)`이 추적이 됩니다. 전체 기능은 [OpenAI Agents 통합](../integrations/frameworks/openai-agents.md)을 참고하세요.

    === "Vercel AI SDK"

        ```typescript title="ai-sdk-app.test.ts"

        // 1. Load your dataset of goldens
        const dataset = new EvaluationDataset({
          goldens: [new Golden({ input: "What is pi rounded to 2 decimal places?" })],
        });

        // 2. Instrument your app
        const telemetry = {
          integrations: [
            new OpenTelemetry({ tracer: configureAiSdkTracing({ name: "math-app" }) }),
          ],
        };

        const ask = (prompt: string) =>
          generateText({
            model: openai("gpt-4o-mini"),
            prompt,
            telemetry,
          });

        // 3. Evaluate end-to-end on each golden
        it.each(dataset.goldens as Golden[])(
          "completes the task #%$",
          async (golden) => {
            await expect(golden).toPass([new TaskCompletionMetric()], {
              task: (g) => ask(g.input),
            });
          },
        );
        ```

        원격 측정은 호출마다 명시적으로 켜야 합니다. `isEnabled`와 `tracer`가 없는 호출은 추적되지 않습니다. 전체 기능은 [Vercel AI SDK 통합](https://deepeval.com/integrations/frameworks/ai-sdk)을 참고하세요.

    <!-- -->

그런 다음 `pytest` 위에 LLM에 특화된 기능을 더해 주는 `deepeval test run`으로 테스트 스위트를 실행하세요.

```bash
deepeval test run test_llm_app.py
```

이 명령을 `.yml` 워크플로에 넣으면 실패하는 지표가 빌드를 실패시키므로, 에이전트의 회귀가 출시되기 전에 잡힙니다. 바로 사용할 수 있는 GitHub Actions 구성을 포함한 전체 CI/CD 안내는 [AI 에이전트 평가 빠른 시작](../docs/getting-started-agents.md)을 참고하세요.

## 코딩 어시스턴트로 AI 에이전트 평가하기

Claude Code 같은 코딩 어시스턴트가 *직접* 만드는 에이전트가 점점 늘고 있습니다. 하지만 문제가 있습니다. `CLAUDE.md`, 훅, 스킬, 플러그인, MCP 서버 같은 코딩 에이전트의 하네스는 모델에 올바른 컨텍스트를 넣고 좋은 코드를 내보내도록 만들어졌습니다. 여기에는 **에이전트의 출력을 정답과 비교해 측정한다는 개념이 기본적으로 없습니다.** 테스트는 초록색 아니면 빨간색이지만, "이 응답이 충실했는가?"에 대한 `assertEqual`은 없습니다.

[코딩 에이전트 터미널 그림(deepeval.com)](https://deepeval.com/guides/guides-ai-agent-evaluation)

**평가 하네스(eval harness)** 가 채우는 것이 바로 그 빈틈이며, DeepEval이 *바로* AI 에이전트를 위한 평가 하네스입니다. 스킬은 필요할 때 로드되므로 코딩 에이전트에 한 줄로 넣을 수 있습니다.

```bash
npx skills add confident-ai/deepeval --skill "deepeval"
```

그다음부터는 Claude Code가 데이터셋을 생성하고, `deepeval test run`을 실행하고, 로컬에서 기록한 추적을 살펴보는 전체 루프를 직접 이끌 수 있습니다. "평가를 추가하고 실패를 고쳐 줘"가 실제로 실행에 옮길 수 있는 일이 됩니다.

*평가 하네스가 에이전트 스택의 어디에 위치하고 코딩 에이전트 자체의 하네스에 어떻게 연결되는지에 대한 전체 그림은 [Eval harness: what it is, how to use it, and why you should care](https://deepeval.com/blog/what-is-an-eval-harness)를 읽어 보세요.*

## 운영 환경의 에이전트 평가

운영 환경에서는 목표가 벤치마크에서 **실패하는 궤적을 잡아내는 것** 으로 바뀝니다. 데이터셋은 여러분이 생각해 낸 실패만 다루며, 실제 사용자는 다른 실패를 찾아낼 것입니다. 운영 환경의 평가는 다음도 충족해야 합니다.

- **비동기로 실행**: 에이전트의 응답을 절대 막지 않습니다
- **자원 오버헤드 방지**: 로컬에서 지표를 초기화하거나 LLM 심사자를 호출하지 않습니다
- **다음 평가에 반영**: 실패하는 모든 추적은 데이터셋에 빠져 있던 테스트 케이스입니다

[Confident AI](https://www.confident-ai.com/products/llm-observability)는 누군가 평가를 작성하기도 전에 실패하는 운영 추적을 드러내고, 실패 유형별로 묶고, 다음 `deepeval` 실행을 위한 골든으로 바꿔 줍니다.

에이전트가 실행될 때마다 `deepeval`이 백그라운드에서 추적을 Confident AI로 내보냅니다. 실패하는 추적이 데이터셋으로 가져올 가치가 있는 것이므로, 다음 개발 실행에서는 운영 환경에서 고장 난 궤적을 테스트합니다.

[Confident AI의 실패하는 에이전트 추적](https://www.confident-ai.com/docs/llm-tracing/evaluations): 실패하는 운영 추적을 찾아내 다음 평가로 바꾸세요.

!!! tip "Tip"
    시작하려면 터미널에서 `deepeval login`을 실행하고 [Confident AI LLM 추적 설정 안내서](https://www.confident-ai.com/docs/llm-tracing/quickstart)를 따르세요.

## 맺음말

이 안내서에서는 AI 에이전트가 여러 계층에서 실패할 수 있다는 것을 배웠습니다.

- **추론 계층**: 나쁜 계획, 무시된 의존성, 계획 이탈
- **행동 계층**: 잘못된 도구 선택, 틀린 인수, 잘못된 호출 순서
- **전체 실행**: 완료되지 않은 작업, 비효율적인 단계, 작업에서 벗어남

이러한 문제를 잡아내기 위해 `deepeval`은 서로 다른 범위에 적용할 수 있는 지표를 제공합니다.

| 범위 | 사용 사례 | 예시 지표 |
| --- | --- | --- |
| 종단 간(블랙박스) | 최종 출력만 평가 | 출력 중심 지표와 사용자 지정 `GEval` 기준 |
| 궤적 | 순서가 있는 추적 전체를 평가 | `PlanQualityMetric`, `PlanAdherenceMetric`, `TaskCompletionMetric`, `StepEfficiencyMetric` |
| 구성 요소 수준 | 단일 스팬이나 결정을 평가 | `ToolCorrectnessMetric`, `ArgumentCorrectnessMetric` |

!!! info "개발과 운영 비교"
    - **개발**: 로컬에서 정의한 지표와 데이터셋으로 에이전트 이터레이션을 벤치마크하고 비교합니다
    - **운영**: 추적을 Confident AI로 내보내고, 실패하는 것을 잡아내고, 다음 개발 실행을 위한 골든으로 바꿉니다

적절한 평가를 갖추면 사용자보다 먼저 회귀를 잡아내고, 에이전트가 어디에서 실패하는지 정확히 짚어내고, 어떤 버전을 출시할지 데이터를 바탕으로 결정하고, 운영 환경에서 품질을 지속적으로 모니터링할 수 있습니다.

## 자주 묻는 질문

??? question "AI 에이전트 평가란 무엇인가요?"
    AI 에이전트 평가는 자율 LLM 시스템이 얼마나 잘 추론하고, 계획하고, 도구를 선택해 호출하고, 작업을 완료하는지 측정합니다. 최종 블랙박스 출력을 종단 간으로, 순서가 있는 실행 추적 전체를 궤적으로, 또는 LLM의 도구 호출 결정 같은 단일 구성 요소 스팬을 평가할 수 있습니다.

??? question "AI 에이전트 평가는 일반적인 LLM 평가와 어떻게 다른가요?"
    표준 LLM 평가는 흔히 입력-출력 쌍 하나에 점수를 매깁니다. AI 에이전트 평가는 여기에 더해 추론 단계, 도구 호출, 관찰, 중간 결정으로 이루어진 순서가 있는 궤적 전체에 점수를 매기거나 단일 구성 요소를 분리할 수 있습니다. 그래서 실패가 나쁜 계획, 잘못된 도구 선택, 틀린 인수, 불완전한 작업 실행 중 어디에서 왔는지 짚어낼 수 있습니다.

??? question "DeepEval에서 어떤 AI 에이전트 지표를 사용해야 하나요?"
    대부분의 에이전트에서는 추론에 `PlanQualityMetric`과 `PlanAdherenceMetric`, 행동 계층에 `ToolCorrectnessMetric`과 `ArgumentCorrectnessMetric`, 궤적 수준의 실행 품질에 `TaskCompletionMetric`과 `StepEfficiencyMetric`으로 시작하세요. 계획 및 실행 지표는 추적이 필요하며 순서가 있는 추적 전체에 점수를 매깁니다. 도구 지표는 구성 요소 수준으로 유지됩니다.

??? question "종단 간, 궤적, 구성 요소 수준 에이전트 평가의 차이는 무엇인가요?"
    종단 간 평가는 내부 실행을 살펴보지 않고 최종 블랙박스 출력에 점수를 매깁니다. 궤적 평가는 추적을 사용해 순서가 있는 추적 전체에 점수를 매기며, 계획 품질, 계획 준수, 작업 완료, 단계 효율성에 사용합니다. 구성 요소 수준 평가는 `@observe(metrics=[...])`로 연결하며 LLM의 도구 호출 결정 같은 특정 스팬에 점수를 매깁니다. 도구 선택과 인수 정확성에 사용합니다.

??? question "AI 에이전트를 평가하려면 추적이 필요한가요?"
    궤적 및 구성 요소 수준 에이전트 지표는 순서가 있는 추적 전체나 특정 스팬을 읽으므로 추적이 필요합니다. 에이전트 함수를 `@observe`로 감싸면 추적이 자동으로 만들어집니다. 블랙박스 종단 간 출력 평가에는 내부 추적이 필요 없습니다.

??? question "사용자 지정 AI 에이전트 평가 지표를 작성할 수 있나요?"
    네. 추론의 명확성이나 전문적인 어조 같은 주관적인 자연어 기준에는 `GEval`을, 결정론적 결정 트리 로직에는 `DAGMetric`을 사용하세요. 사용자 지정 지표는 해당 테스트 케이스와 평가 매개변수가 지원하는 범위에 적용하세요.

??? question "운영 환경에서 AI 에이전트 평가를 어떻게 실행하나요?"
    개발 평가는 DeepEval로 로컬에서 실행한 다음, 추적을 [Confident AI](https://www.confident-ai.com/products/llm-observability)로 내보내세요. Confident AI가 실패하는 운영 추적을 드러내므로 다음 평가를 위한 골든으로 바꿀 수 있습니다.

## 다음 단계와 추가 자료

이미 운영 중이라면, [Confident AI](https://www.confident-ai.com/products/llm-observability)는 누군가 평가를 작성하기도 전에 실패하는 에이전트 추적을 드러내고, 실패 유형별로 묶고, 알맞은 주석 작성자에게 전달하고, 다음 평가를 위한 골든으로 바꿔 줍니다. 다음으로 할 일은 다음과 같습니다.

1. **궤적 평가 이해하기**: [궤적 기반 평가 안내서](../docs/evaluation-trajectory-based-llm-evals.md)에서 순서가 있는 에이전트 추적 전체에 점수를 매기는 방법을 알아보세요
2. **지표 살펴보기**: [AI 에이전트 평가 지표 안내서](guides-ai-agent-evaluation-metrics.md)에서 계산 공식과 구성 옵션을 포함해 각 지표가 어떻게 동작하는지 알아보세요
3. **전체 안내서 읽기**: 에이전트 평가가 음성 AI, RAG, MCP와 함께 어떻게 어우러지는지와 개발 및 운영 모범 사례는 [LLM Evaluation: A Practical Guide](https://deepeval.com/blog/ultimate-llm-evaluation-guide)를 읽어 보세요
4. **운영 추적 연결하기**: 터미널에서 `deepeval login`을 실행해 추적을 Confident AI로 보내기 시작하세요
5. **커뮤니티 참여하기**: 질문이 있으신가요? [DeepEval Discord](https://discord.com/invite/a3K9c8GRGt)에 참여하세요. 기꺼이 도와드리겠습니다!

**축하합니다 🎉!** 이제 AI 에이전트를 위한 견고한 평가 파이프라인을 구축하는 데 필요한 지식을 갖추었습니다.
