<!-- 원문: https://docs.ragas.io/en/stable/concepts/metrics/overview/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 지표 개요

## 지표가 중요한 이유

측정하지 않는 것은 개선할 수 없습니다. 지표는 반복 개선을 가능하게 하는 피드백 루프입니다.

AI 시스템의 발전은 많은 실험을 실행하는 데 달려 있으며, 각 실험은 성능을 개선하는 방법에 대한 가설입니다. 그러나 명확하고 신뢰할 수 있는 지표가 없으면 성공한 실험(새 점수와 이전 점수의 차이가 양수인 실험)과 실패한 실험을 구분할 수 없습니다.

지표는 나침반 역할을 합니다. 개선을 정량화하고, 성능 저하를 감지하고, 최적화 노력을 사용자 영향과 비즈니스 가치에 맞출 수 있게 해 줍니다.

지표는 AI 애플리케이션의 성능을 평가하는 데 사용하는 정량적 척도입니다. 지표는 주어진 테스트 데이터에 대해 애플리케이션과 이를 구성하는 개별 구성 요소가 얼마나 잘 동작하는지 평가하는 데 도움을 줍니다. 애플리케이션 개발과 배포 과정 전반에서 비교, 최적화, 의사 결정을 위한 수치적 근거를 제공합니다. 지표는 다음을 위해 매우 중요합니다.

1. **구성 요소 선택**: 지표를 사용하면 LLM, 검색기, 에이전트 구성 같은 AI 애플리케이션의 여러 구성 요소를 자신의 데이터로 비교하고 여러 선택지 중 가장 좋은 것을 고를 수 있습니다.
2. **오류 진단과 디버깅**: 지표는 애플리케이션의 어느 부분이 오류나 최적이 아닌 성능을 일으키는지 파악하는 데 도움을 주어 디버깅과 개선을 더 쉽게 합니다.
3. **지속적인 모니터링과 유지 관리**: 지표를 사용하면 시간에 따른 AI 애플리케이션의 성능을 추적할 수 있어, 데이터 드리프트, 모델 성능 저하, 사용자 요구 사항 변화 같은 문제를 감지하고 대응하는 데 도움이 됩니다.

## AI 애플리케이션 지표의 유형

### 1. 종단 간 지표

종단 간(end-to-end) 지표는 AI 애플리케이션을 블랙박스로 취급하고 사용자의 관점에서 전체 시스템 성능을 평가합니다. 이 지표들은 오직 시스템의 최종 출력만을 바탕으로 사용자가 중요하게 여기는 핵심 결과를 정량화합니다.

예:

- 답변 정확성: 검색 증강 생성(RAG) 시스템이 제공한 답변이 정확한지 측정합니다.
- 인용 정확도: RAG 시스템이 인용한 참고 자료가 올바르게 식별되었고 관련이 있는지 평가합니다.

종단 간 지표를 최적화하면 사용자의 기대에 직접 부합하는 실질적인 개선을 얻을 수 있습니다.

### 2. 구성 요소 수준 지표

구성 요소 수준 지표는 AI 시스템의 개별 부분을 독립적으로 평가합니다. 이 지표들은 바로 조치로 이어질 수 있고 대상을 정한 개선을 돕지만, 최종 사용자의 만족도와 반드시 직접적인 상관관계가 있는 것은 아닙니다.

예:

- 검색 정확도: RAG 시스템이 관련 정보를 얼마나 효과적으로 검색하는지 측정합니다. 검색 정확도가 낮으면(예: 50%) 이 구성 요소를 개선해 전체 시스템 성능을 높일 수 있다는 신호입니다. 그러나 구성 요소 하나를 개선하는 것만으로 더 나은 종단 간 결과가 보장되지는 않습니다.

### 3. 비즈니스 지표

비즈니스 지표는 AI 시스템의 성능을 조직의 목표와 맞추고 실질적인 비즈니스 성과를 정량화합니다. 이 지표들은 보통 배포 기간(며칠/몇 주/몇 달) 이후에 계산되는 후행 지표입니다.

예:

- 티켓 감소율: AI 어시스턴트 배포로 지원 티켓이 줄어든 비율을 측정합니다.

## Ragas 지표의 유형

<figure markdown="span">
  ![Component-wise Evaluation](../../../../../ragas/_static/imgs/metrics_mindmap.png.webp){width="600"}
  <figcaption>지표 마인드맵</figcaption>
</figure>

**지표는 내부에서 사용하는 메커니즘에 따라 두 가지 범주로 분류할 수 있습니다**.

&nbsp;&nbsp;&nbsp;&nbsp; **LLM 기반 지표**: 이 지표들은 내부적으로 LLM을 사용해 평가합니다. 점수나 결과에 이르기 위해 하나 이상의 LLM 호출이 수행될 수 있습니다. LLM이 같은 입력에 대해 항상 같은 결과를 반환하지 않을 수 있으므로 이 지표들은 다소 비결정적일 수 있습니다. 반면 이 지표들은 더 정확하고 사람의 평가에 더 가까운 것으로 나타났습니다.

ragas의 모든 LLM 기반 지표는 `MetricWithLLM` 클래스를 상속합니다. 이 지표들은 점수를 매기기 전에 LLM 객체가 설정되어 있어야 합니다.

```python
from ragas.metrics import FactualCorrectness

scorer = FactualCorrectness(llm=evaluation_llm)
```

각 LLM 기반 지표에는 [Prompt 객체](../../components/prompt.md)로 작성된 관련 프롬프트도 있습니다. 도메인과 사용 사례에 맞게 이 프롬프트를 사용자 지정할 수 있습니다. 자세한 내용은 [지표의 프롬프트 수정하기](../../../howtos/customizations/metrics/modifying-prompts-metrics.md) 안내서에서 알아보세요.


&nbsp;&nbsp;&nbsp;&nbsp; **비LLM 기반 지표**: 이 지표들은 평가에 내부적으로 LLM을 사용하지 않습니다. 결정적이며, LLM 없이 AI 애플리케이션의 성능을 평가하는 데 사용할 수 있습니다. 문자열 유사도, BLEU 점수 같은 전통적인 방법으로 AI 애플리케이션의 성능을 평가합니다. 그래서 이 지표들은 사람의 평가와 상관관계가 더 낮은 것으로 알려져 있습니다.

ragas의 모든 비LLM 기반 지표는 `Metric` 클래스를 상속합니다.

**지표는 평가하는 데이터의 유형에 따라 크게 두 가지 범주로 분류할 수 있습니다**.

&nbsp;&nbsp;&nbsp;&nbsp; **단일 턴 지표**: 이 지표들은 사용자와 AI 사이의 단일 턴 상호 작용을 바탕으로 AI 애플리케이션의 성능을 평가합니다. ragas에서 단일 턴 평가를 지원하는 모든 지표는 [SingleTurnMetric](https://docs.ragas.io/en/stable/references/metrics/#ragas.metrics.base.SingleTurnMetric) 클래스를 상속하며 `single_turn_ascore` 메서드로 점수를 매깁니다. 입력으로는 [Single Turn Sample](https://docs.ragas.io/en/stable/references/evaluation_schema/#ragas.dataset_schema.SingleTurnSample) 객체를 받습니다.

```python
from ragas.metrics import FactualCorrectness

scorer = FactualCorrectness()
await scorer.single_turn_ascore(sample)
```

&nbsp;&nbsp;&nbsp;&nbsp; **멀티턴 지표**: 이 지표들은 사용자와 AI 사이의 여러 턴 상호 작용을 바탕으로 AI 애플리케이션의 성능을 평가합니다. ragas에서 멀티턴 평가를 지원하는 모든 지표는 [MultiTurnMetric](https://docs.ragas.io/en/stable/references/metrics/#ragas.metrics.base.MultiTurnMetric) 클래스를 상속하며 `multi_turn_ascore` 메서드로 점수를 매깁니다. 입력으로는 [Multi Turn Sample](https://docs.ragas.io/en/stable/references/evaluation_schema/#ragas.dataset_schema.MultiTurnSample) 객체를 받습니다.

```python
from ragas.metrics import AgentGoalAccuracy
from ragas import MultiTurnSample

scorer = AgentGoalAccuracy()
await scorer.multi_turn_ascore(sample)
```

### 출력 유형

Ragas에서는 지표가 만들어 내는 출력의 유형에 따라 지표를 분류합니다. 이 분류는 각 지표가 어떻게 동작하는지, 그 결과를 어떻게 해석하거나 집계할 수 있는지 명확히 하는 데 도움을 줍니다. 세 가지 유형은 다음과 같습니다.

#### 1. 이산 지표

미리 정의된 범주형 클래스 목록에서 하나의 값을 반환합니다. 클래스 사이에 암시적인 순서는 없습니다. 흔한 사용 사례로는 출력을 pass/fail이나 good/okay/bad 같은 범주로 분류하는 것이 있습니다. 이산 지표는 사용자 지정 프롬프트를 직접 받으므로 빠른 사용자 지정 평가에 이상적입니다.

예:
```python
from ragas.metrics import discrete_metric


@discrete_metric(name="response_quality", allowed_values=["pass", "fail"])
def my_metric(predicted: str, expected: str) -> str:
    return "pass" if predicted.lower() == expected.lower() else "fail"
```

기존 컬렉션 지표(Faithfulness, FactualCorrectness 등)의 프롬프트를 수정하려면 [지표의 프롬프트 수정하기](../../../howtos/customizations/metrics/modifying-prompts-metrics.md)를 참고하세요.

#### 2. 수치 지표

지정된 범위 안의 정수 또는 float 값을 반환합니다. 수치 지표는 평균, 합계, 최빈값 같은 집계 함수를 지원하므로 통계 분석에 유용합니다.

```python
from ragas.metrics import numeric_metric


@numeric_metric(name="response_accuracy", allowed_values=(0, 1))
def my_metric(predicted: float, expected: float) -> float:
    return abs(predicted - expected) / max(expected, 1e-5)


my_metric.score(predicted=0.8, expected=1.0)  # Returns a float value
```

#### 3. 순위 지표

여러 출력을 한 번에 평가하고 정의된 기준에 따라 순위가 매겨진 목록을 반환합니다. 같은 파이프라인에서 나온 여러 출력을 서로 비교하는 것이 목표일 때 유용합니다.

```python
from ragas.metrics import ranking_metric


@ranking_metric(name="response_ranking", allowed_values=[0, 1])
def my_metric(responses: list) -> list:
    response_lengths = [len(response) for response in responses]
    sorted_indices = sorted(
        range(len(response_lengths)), key=lambda i: response_lengths[i]
    )
    return sorted_indices


my_metric.score(
    responses=["short", "a bit longer", "the longest response"]
)  # Returns a ranked list of indices
```

## 지표 설계 원칙

AI 애플리케이션을 위한 효과적인 지표를 설계하려면 신뢰성, 해석 가능성, 관련성을 보장하기 위한 핵심 원칙을 따라야 합니다. 다음은 ragas에서 지표를 설계할 때 따르는 다섯 가지 핵심 원칙입니다.

**1. 단일 측면에 집중**
하나의 지표는 AI 애플리케이션 성능의 특정 측면 하나만 대상으로 해야 합니다. 그래야 지표를 해석할 수 있고 조치로 이어질 수 있으며, 무엇을 측정하는지 명확히 알 수 있습니다.

**2. 직관적이고 해석 가능함**
지표는 이해하고 해석하기 쉽게 설계해야 합니다. 명확하고 직관적인 지표는 결과를 전달하고 의미 있는 결론을 도출하기 쉽게 만듭니다.

**3. 효과적인 프롬프트 흐름**
대규모 언어 모델(LLM)을 사용해 지표를 개발할 때는 사람의 평가와 밀접하게 맞는 똑똑한 프롬프트 흐름을 사용하세요. 복잡한 작업을 구체적인 프롬프트가 있는 더 작은 하위 작업으로 나누면 지표의 정확도와 관련성을 높일 수 있습니다.

**4. 견고성**
LLM 기반 지표에는 원하는 결과를 반영하는 퓨샷 예시를 충분히 포함하세요. 이는 LLM이 따를 컨텍스트와 지침을 제공해 지표의 견고성을 높입니다.

**5. 일관된 점수 범위**
지표의 점수 값을 정규화하거나 0에서 1 사이처럼 특정 범위 안에 들도록 하는 것이 매우 중요합니다. 이는 여러 지표를 비교하기 쉽게 하고, 평가 프레임워크 전반에서 일관성과 해석 가능성을 유지하는 데 도움이 됩니다.

이 원칙들은 AI 애플리케이션을 평가할 때 효과적일 뿐 아니라 실용적이고 의미 있는 지표를 만들기 위한 토대가 됩니다.

## 애플리케이션에 맞는 지표 선택하기

### 1. 종단 간 지표를 우선하기

먼저 전반적인 사용자 만족도를 반영하는 지표에 집중하세요. 사실 정확성, 응답 어조, 설명의 깊이 등 많은 측면이 사용자 만족도에 영향을 주지만, 처음에는 사용자에게 가장 큰 가치를 주는 몇 가지 차원(예: RAG 기반 어시스턴트의 답변 정확도와 인용 정확도)에 집중하세요.

### 2. 해석 가능성 보장하기

팀 전체가 해석하고 추론할 수 있을 만큼 명확한 지표를 설계하세요. 예를 들면 다음과 같습니다.

- text-to-SQL 시스템의 실행 정확도: 생성된 SQL 쿼리가 도메인 전문가가 작성한 정답 쿼리와 정확히 같은 데이터셋을 반환하나요?

### 3. 주관적 지표보다 객관적 지표를 중시하기

주관적 판단을 최소화하고 객관적 기준이 있는 지표를 우선하세요. 팀원들이 각자 독립적으로 샘플에 레이블을 붙이고 일치 수준을 측정해 객관성을 평가하세요. 평가자 간 일치도가 높으면(≥80%) 객관성이 더 높다는 뜻입니다.

### 4. 약한 신호 여러 개보다 강한 신호 몇 개

약한 신호를 제공하고 명확한 의사 결정을 방해하는 지표가 늘어나지 않게 하세요. 대신 강하고 신뢰할 수 있는 신호를 제공하는 더 적은 수의 지표를 선택하세요. 예를 들면 다음과 같습니다.

- 대화형 AI에서는 목표 정확도(사용자가 AI와 상호 작용한 목적이 달성되었는지) 같은 단일 지표가 일관성이나 유용성 같은 여러 개의 약한 대리 지표보다 시스템 성능을 더 잘 나타내는 대리 지표가 됩니다.
