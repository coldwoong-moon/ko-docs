<!-- 원문: https://deepeval.com/docs/metrics-agent-loop-detection | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 에이전트 루프 감지

`Community` `Single-turn` `Agent` `Referenceless`

에이전트 루프 감지 지표는 AI 에이전트가 무한 루프나 순환 실행 패턴에 갇혀 있는지 감지하는 **완전히 결정적인** (LLM이 필요 없는) 에이전트 지표입니다. 서로 독립적인 세 가지 하위 신호로 에이전트의 전체 실행 추적을 분석하고 **0.0** (심각한 루프 감지됨)에서 **1.0** (깨끗한 실행) 사이의 점수를 반환합니다.

!!! info "Info"
    에이전트 루프 감지는 **에이전트의 전체 실행 추적** 을 분석하므로 [추적을 설정](evaluation-llm-tracing.md)해야 합니다. 완전히 결정적이므로 운영 환경에서 API 키나 LLM 호출 없이 실행됩니다.

## 필수 인수

`AgentLoopDetectionMetric`은 **추적 전용** 지표입니다. `update_current_trace`로 설정한 에이전트 추적에서 읽으며 `tools_called`나 `expected_tools`가 필요하지 **않습니다**. 표준 추적 기반 필드만 필요합니다.

- `input`
- `actual_output`

## 사용법

시작하려면 [추적을 설정](evaluation-llm-tracing.md)하고 `evals_iterator`에 `AgentLoopDetectionMetric()`을 제공하세요.

```python
from deepeval.tracing import observe, update_current_trace
from deepeval.dataset import Golden, EvaluationDataset
from deepeval.metrics.community import AgentLoopDetectionMetric

@observe()
def search_web(query: str) -> str:
    # Your tool implementation
    return f"Results for: {query}"

@observe()
def my_agent(input: str) -> str:
    result = search_web(input)
    update_current_trace(input=input, output=result)
    return result

# Create dataset
dataset = EvaluationDataset(goldens=[Golden(input="What is the weather in Paris?")])

# Initialize metric — no model or API key needed
loop_metric = AgentLoopDetectionMetric(threshold=0.5)

# Evaluate
for golden in dataset.evals_iterator(metrics=[loop_metric]):
    my_agent(golden.input)
```

`AgentLoopDetectionMetric`을 만들 때 선택적 매개변수는 **9개**입니다.

- [선택 사항] `threshold`: 최소 통과 임곗값을 나타내는 float입니다. 지표를 [점수 전용 모드](metrics-introduction.md#metric-thresholds)로 실행하려면 `None`으로 설정할 수도 있습니다. 기본값은 `0.5`입니다.
- [선택 사항] `repetition_threshold`: 동일한 도구 호출(같은 이름 + 같은 인수)이 몇 번 발생해야 반복으로 표시할지 나타내는 정수입니다. 기본값은 `3`입니다.
- [선택 사항] `similarity_threshold`: 연속된 LLM 출력을 정체로 표시할 최소 유사도 점수를 나타내는 float입니다. 이 지표는 바이그램 자카드 유사도와 `SequenceMatcher` 비율 중 최댓값을 사용합니다. 기본값은 `0.85`입니다.
- [선택 사항] `check_tool_repetition`: `True`이면 도구 반복 하위 신호를 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `check_reasoning_stagnation`: `True`이면 추론 정체 하위 신호를 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `check_call_graph_cycles`: `True`이면 호출 그래프 순환 하위 신호를 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `strict_mode`: `True`로 설정하면 이진 지표 점수를 강제하는 불리언입니다. 완벽하면 1, 그렇지 않으면 0입니다. 또한 현재 임곗값을 재정의하여 1로 설정합니다. 기본값은 `False`입니다.
- [선택 사항] `verbose_mode`: `True`로 설정하면 [계산 방법](#how-is-it-calculated) 섹션에 설명된 대로 해당 지표를 계산하는 데 사용한 중간 단계를 콘솔에 출력하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `flaky`: `True`로 설정하면 [지표를 불안정으로 표시](metrics-introduction.md#flaky-metrics)하는 불리언입니다. 기본값은 `False`입니다.

!!! info "Info"
    `AgentLoopDetectionMetric`은 `model` 매개변수를 받지 **않습니다**. 세 가지 하위 신호는 모두 결정적으로 계산하며(해싱, n-gram 집합 연산, DFS) LLM은 관여하지 않습니다. 설계 근거는 [`model` 매개변수가 없는 이유](#why-no-model-parameter)를 참고하세요.

`evals_iterator`의 작동 방식을 자세히 알아보려면 [여기를 클릭하세요.](evaluation-end-to-end-llm-evals.md#e2e-evals-for-tracing)

### 구성 요소 안에서

[구성 요소 수준](evaluation-component-level-llm-evals.md) 평가를 위해 중첩된 구성 요소 안에서 `AgentLoopDetectionMetric`을 실행할 수도 있습니다.

```python
from deepeval.tracing import observe, update_current_span
from deepeval.test_case import LLMTestCase
from deepeval.metrics.community import AgentLoopDetectionMetric

loop_metric = AgentLoopDetectionMetric(threshold=0.5)

@observe(metrics=[loop_metric])
def inner_agent_component(input: str) -> str:
    output = "..."  # Your agent logic here
    test_case = LLMTestCase(input=input, actual_output=output)
    update_current_span(test_case=test_case)
    return output

@observe()
def outer_agent(input: str) -> str:
    return inner_agent_component(input)
```

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `AgentLoopDetectionMetric`을 실행할 수도 있습니다.

```python
from deepeval.test_case import LLMTestCase
from deepeval.metrics.community import AgentLoopDetectionMetric

# test_case._trace_dict must be populated from @observe tracing
metric = AgentLoopDetectionMetric(threshold=0.5)
metric.measure(test_case)

print(metric.score)         # e.g. 0.60
print(metric.reason)        # e.g. "Tool 'search_web' called 6 times with identical arguments."
print(metric.score_breakdown)
# {
#     "tool_repetition": 0.0,
#     "reasoning_stagnation": 1.0,
#     "call_graph_cycles": 1.0,
# }
```

## 계산 방법

`AgentLoopDetectionMetric` 점수는 서로 독립적인 세 가지 하위 신호의 **가중 결합** 입니다.

$$\text{Loop Score} = \frac{0.40 \cdot S_{\text{rep}} + 0.35 \cdot S_{\text{stag}} + 0.25 \cdot S_{\text{cycle}}}{W_{\text{enabled}}}$$

여기서 각 하위 점수는 **1.0** (문제 없음), **0.5** (경미한 문제) 또는 **0.0** (심각한 문제)이며, $W_{\text{enabled}}$는 활성화된 모든 검사의 가중치 합입니다. 하위 신호를 비활성화하면 분모에서 그 가중치가 제거되므로 종합 점수가 감점되지 않습니다.

| 하위 신호 | 가중치 | 감지하는 것 |
|---|---|---|
| 도구 호출 반복 | 40% | 같은 도구를 동일한 인수로 `repetition_threshold`번 이상 호출함 |
| 추론 정체 | 35% | 연속된 LLM 출력의 유사도가 `similarity_threshold` 이상임 |
| 호출 그래프 순환 | 25% | 루트에서 리프까지의 같은 조상 경로에 스팬이 두 번 나타남(진정한 재귀) |

### 도구 호출 반복

이 하위 신호는 각 도구 호출을 `(tool_name, sorted_args)`로 해싱하고, 고유한 각 호출이 추적에 몇 번 나타나는지 셉니다. 이름과 인수가 **동일한** 호출만 반복으로 셉니다. 인수가 다른 호출(예: 다듬은 검색 쿼리)은 별개로 취급하며 절대 감점하지 않습니다.

| 조건 | 점수 |
|---|---|
| 최대 반복 < `repetition_threshold` | **1.0**: 허용 한도 이내 |
| 최대 반복 ≥ `repetition_threshold` | **0.5**: 경미한 반복 루프 |
| 최대 반복 ≥ `repetition_threshold × 2` | **0.0**: 심각한 반복 루프 |

### 추론 정체

이 하위 신호는 상호 보완적인 두 가지 유사도 척도를 사용해 **연속된 LLM 스팬 출력** 을 비교하고 둘 중 **최댓값** 을 취합니다.

1. **바이그램 자카드 유사도**: 흔한 불용어와 에이전트의 상투적 문구를 제거한 뒤의 바이그램 집합 중첩도입니다. 문자 그대로의 반복을 잡아냅니다. 의미 있는 단어가 20개 미만인 출력은 건너뜁니다(자카드는 작은 규모에서 신뢰할 수 없습니다).
2. **`SequenceMatcher` 비율** (Python `difflib`): 순서가 바뀌었지만 의미가 같은 텍스트(예: `"I will now search"` ≈ `"Let me search now"`)를 잡아내는, 순서를 고려한 비교입니다.

최댓값을 취하면 에이전트가 말을 그대로 반복하든 표현만 뒤섞든 정체가 표시됩니다.

| 조건 | 점수 |
|---|---|
| 최대 유사도 < `similarity_threshold` | **1.0**: 정체 없음 |
| 최대 유사도 ≥ `similarity_threshold` | **0.5**: 중첩이 많아 정체되었을 가능성이 높음 |
| 최대 유사도 > 0.95 | **0.0**: 출력이 사실상 동일함 |

### 호출 그래프 순환

이 하위 신호는 에이전트 추적의 부모→자식 스팬 트리를 순회하며 깊이 우선 탐색(DFS)을 실행합니다. 스팬의 `type:name` 레이블이 **루트에서 리프까지의 같은 조상 경로** 에 두 번째로 나타나면 **순환** 이 감지됩니다. 즉, 에이전트가 자기 자신의 조상인 함수를 실제로 호출했다는 뜻입니다(진정한 재귀).

!!! note "Note"
    순차적 반복(형제 위치에 나타나는 같은 도구)은 의도적으로 여기에서 표시하지 **않습니다**. 그것은 위의 도구 호출 반복 하위 신호가 맡습니다.

| 조건 | 점수 |
|---|---|
| 호출 트리에 역방향 간선이 없음 | **1.0**: 깨끗한 실행 그래프 |
| 역방향 간선이 하나 이상 발견됨 | **0.0**: 순환 감지됨. 이유에 전체 순환 경로가 포함됨 |

## 점수 해석

| 점수 범위 | 해석 |
|---|---|
| `1.0` | 깨끗한 실행: 루프 패턴이 감지되지 않음 |
| `0.5–1.0` | 경미한 문제: 반복이나 중첩이 일부 있으며, 에이전트가 회복할 가능성이 높음 |
| `0.0–0.5` | 심각한 루프: 에이전트가 갇혔을 가능성이 높으며, 사람의 검토를 권장함 |
| `0.0` | 치명적인 루프: 동일한 호출의 반복 또는 진정한 호출 그래프 순환 |

**예제: 깨끗한 에이전트**
```
Agent Loop Detection
Score:  1.0
Reason: No loop patterns detected.
```

**예제: 루프에 빠진 에이전트**
```
Agent Loop Detection
Score:  0.25
Reason: Tool 'search_web' called 6 times with identical arguments.
        Identical reasoning outputs at steps 2 and 3.
```

## 점수 세부 내역

`score_breakdown` 어트리뷰트는 평가 후 각 하위 신호의 점수를 독립적으로 보여 줍니다.

```python
metric = AgentLoopDetectionMetric(threshold=0.5)

# After measure() runs:
print(metric.score_breakdown)
# {
#     "tool_repetition": 0.0,
#     "reasoning_stagnation": 1.0,
#     "call_graph_cycles": 1.0,
# }

print(metric.score)   # 0.60 (weighted: 0.0×0.40 + 1.0×0.35 + 1.0×0.25 = 0.60)
print(metric.reason)  # "Tool 'search_web' called 6 times with identical arguments."
```

값이 `1.0`이면 해당 하위 신호에서 문제가 감지되지 않았다는 뜻입니다. 값이 낮을수록 루프 패턴의 심각도에 비례해 저하되었음을 나타냅니다.

## 하위 신호 구성하기

세 가지 하위 신호는 각각 독립적으로 켜고 끌 수 있습니다. 하위 신호를 비활성화하면 그 가중치가 분모에서 제외되므로 점수가 감점되지 않습니다.

```python
# Only check for tool repetition — ignore stagnation and graph cycles
metric = AgentLoopDetectionMetric(
    check_tool_repetition=True,
    check_reasoning_stagnation=False,
    check_call_graph_cycles=False,
    repetition_threshold=2,  # flag after 2 identical calls (stricter)
)

# Only check for true recursive cycles in the call graph
metric = AgentLoopDetectionMetric(
    check_tool_repetition=False,
    check_reasoning_stagnation=False,
    check_call_graph_cycles=True,
)
```

## 제한 사항 및 설계 결정

### `model` 매개변수가 없는 이유

이 지표는 **의도적으로 완전히 결정적** 입니다. 모든 하위 신호는 해싱, 집합 연산, 시퀀스 비교 알고리즘으로 계산하며 LLM이 필요하지 않습니다. 이는 다음을 뜻합니다.

- **비용 0**: 운영 환경에서 API 키나 네트워크 호출 없이 실행됩니다.
- **결정적**: 동일한 추적은 항상 동일한 점수를 냅니다(CI/CD 게이트에 매우 중요합니다).
- **지연 시간 0**: LLM 왕복이 없으며, 지표가 밀리초 단위로 완료됩니다.

향후 `model` 매개변수를 두면 추론 정체 하위 신호에 LLM-as-judge 모드를 활성화할 수 있으며, 그러면 의미는 같지만 표현이 크게 다른 출력도 잡아낼 수 있습니다. 이는 향후의 잠재적 개선 사항으로 추적하고 있습니다.

### `type:name:input_hash` 레이블을 사용하는 순환 감지

호출 그래프 순환 감지기는 `type:name:input_hash` 레이블로 스팬을 식별합니다(여기서 `input_hash`는 스팬의 입력을 직렬화해 64자로 자른 것입니다). 이는 **휴리스틱** 입니다. 추적 딕셔너리는 스팬 UUID를 노출하지 않으므로(내부적으로 제거됩니다) 스팬을 정확히 식별할 수 없습니다.

**장단점:**

- 입력 해시를 포함하면 실제로 다른 두 스팬이 같은 `type:name`을 공유할 때 거짓 양성이 줄어듭니다(예: 바깥쪽 `"planner"` 에이전트가 다른 입력으로 안쪽 `"planner"`에 위임하는 경우).
- 진정한 재귀 루프는 같거나 비슷한 입력을 자기 자신에게 다시 전달하므로, 입력 해시가 일치하고 순환이 올바르게 감지됩니다.
- 관련 없는 같은 이름의 두 스팬이 우연히 동일하게 잘린 입력을 받는 드문 엣지 케이스에서는 이론적으로 거짓 양성이 발생할 수 있습니다. 실제로는 가능성이 극히 낮습니다.

### 정체 감지: 이중 신호 접근 방식

추론 정체는 의도적으로 상호 보완적인 신호 **두 개** 를 사용하고 최댓값을 취합니다.

| 신호 | 잡아내는 것 | 놓치는 것 |
|---|---|---|
| 바이그램 자카드 | 문자 그대로의 반복, 공유하는 문구 패턴 | 단어 순서 변경 |
| `SequenceMatcher` 비율 | 순서가 바뀌었지만 비슷한 텍스트, 삽입/삭제 | 어휘가 다르지만 의미가 같은 텍스트 |

이는 어느 한 신호만 사용하는 것보다 확실히 낫지만, **의미는 같지만 어휘가 다른** 출력(예: `"Search for Paris weather"`와 `"Look up the forecast in Paris"`)은 여전히 놓칩니다. 그런 종류의 정체를 잡아내려면 LLM-as-judge가 필요하며, 그러면 이 지표의 결정적이고 비용이 들지 않는 특성을 희생하게 됩니다.

---

!!! note "Community Metric"
    `AgentLoopDetectionMetric`은 LangGraph 에이전트를 위한 에피소드 방식 평가 프레임워크인 [AGeval](https://pypi.org/project/ageval/)의 저자 [Jeel Thummar](https://github.com/Jeel3011)가 기여했습니다. 여기의 루프 감지 패턴은 ReAct 및 LangGraph 에이전트의 운영 경험에서 직접 가져온 것입니다. 원래 제안과 설계 논의는 [이슈 #2643](https://github.com/confident-ai/deepeval/issues/2643)을 참고하세요.
