<!-- 원문: https://deepeval.com/docs/prompt-optimization-gepa | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# GEPA

**GEPA(Genetic-Pareto)**는 DSPy 논문 [GEPA: Genetic Pareto Optimization of LLM Prompts](https://arxiv.org/pdf/2507.19457)를 응용한 `deepeval`의 프롬프트 최적화 알고리즘입니다. 진화적 최적화와 다목적 파레토 선택을 결합해, 다양한 문제 유형에 걸쳐 다양성을 유지하면서 프롬프트를 체계적으로 개선합니다.

핵심 통찰은 프롬프트마다 뛰어난 문제 유형이 다를 수 있다는 것입니다. 코드 생성에 최적화된 프롬프트는 창의적인 글쓰기에서 고전할 수 있고, 그 반대도 마찬가지입니다. GEPA는 하나의 "최고" 프롬프트로 수렴하는 대신 다양한 후보 프롬프트 풀을 유지해 이 문제를 해결합니다.

!!! info "Info"
    **파레토(Pareto)**라는 단어는 경제학과 다목적 최적화에서 왔습니다. 여러 골든에서 프롬프트를 비교한다고 생각해 보세요. 다른 골든의 점수를 낮추지 않고는 한 골든의 점수를 높일 방법이 없을 때 그 프롬프트는 **파레토 최적**(또는 "비지배적")입니다.

    GEPA의 파레토 선택은 최적화가 지역 최댓값에 수렴하는 것을 막습니다.

## GEPA로 프롬프트 최적화하기

GEPA로 프롬프트를 최적화하려면 `optimize()` 메서드에 `GEPA` 알고리즘 인스턴스를 제공하기만 하면 됩니다.

```python
from deepeval.metrics import AnswerRelevancyMetric
from deepeval.prompt import Prompt
from deepeval.optimizer import PromptOptimizer
from deepeval.optimizer.algorithms import GEPA

prompt = Prompt(text_template="You are a helpful assistant - now answer this. {input}")

def model_callback(prompt: Prompt, golden) -> str:
    prompt_to_llm = prompt.interpolate(input=golden.input)
    return your_llm(prompt_to_llm)

optimizer = PromptOptimizer(
    algorithm=GEPA(), # Provide GEPA here as the algorithm
    model_callback=model_callback,
    metrics=[AnswerRelevancyMetric()],
)

optimized_prompt = optimizer.optimize(prompt=prompt, goldens=goldens)
```

완료 ✅. 방금 `GEPA`를 사용해 프롬프트 최적화를 실행했습니다.

!!! note "Note"
    `GEPA`는 이미 `algorithm`의 기본값이므로, `GEPA`의 실행 방식을 설정하려는 경우가 아니면 인수로 명시적으로 전달할 필요가 없습니다.

## GEPA 사용자 지정하기

`GEPA` 생성자에 인수를 직접 전달해 GEPA의 동작을 사용자 지정할 수 있습니다.

```python
from deepeval.optimizer.algorithms import GEPA

gepa = GEPA(
    iterations=10,
    pareto_size=5,
    minibatch_size=4,
    patience=4,
    random_seed=42,
)
```

`GEPA` 인스턴스를 만들 때 선택적 매개변수는 **9개**입니다.

- [선택 사항] `iterations`: 전체 변이 시도 횟수입니다. 기본값은 `5`입니다.
- [선택 사항] `pareto_size`: 파레토 검증 세트(`D_pareto`)의 골든 수입니다. 기본값은 `3`입니다.
- [선택 사항] `minibatch_size`: 반복마다 피드백을 위해 뽑는 골든의 수입니다. 사용할 수 있는 데이터에 맞게 자동으로 제한됩니다. 기본값은 `8`입니다.
- [선택 사항] `patience`: 자식이 이 횟수만큼 연속으로 거부되면 일찍 멈춥니다. 기본값은 `3`입니다.
- [선택 사항] `random_seed`: 재현성을 위한 시드입니다. 골든 분할, 미니배치 샘플링, 파레토 부모 선택, 동점 처리를 제어합니다. 재현 가능한 실행을 얻으려면 고정된 값(예: `42`)을 설정하세요. 기본값은 `time.time_ns()`입니다.
- [선택 사항] `tie_breaker`: 동점을 처리하는 정책입니다(`PREFER_ROOT`, `PREFER_CHILD`, `RANDOM` 중 하나). 기본값은 `PREFER_CHILD`입니다.
- [선택 사항] `aggregate_instances`: 순위/동점 처리를 위해 프롬프트의 골든별 파레토 점수를 스칼라로 집계하는 함수입니다. 기본값은 `mean_of_all`입니다.
- [선택 사항] `reflection_model`: 진단/피드백 생성에 사용하는 LLM입니다. 기본값은 `"gpt-4o-mini"`입니다.
- [선택 사항] `mutation_model`: 프롬프트를 다시 작성하는 데 사용하는 LLM입니다. 기본값은 `"gpt-4o"`입니다.
- [선택 사항] `scorer`: 사용자 지정 채점기 인스턴스입니다. 대부분의 워크플로에서는 `PromptOptimizer`가 주입합니다.

## GEPA는 어떻게 작동하나요?

```mermaid
flowchart TD
    subgraph GEPA [GEPA: Diagnostic Hill-Climbing]
        A[Initialize Prompt] --> B[Evaluate on Pareto Archive]
        B --> C[Diagnosis: Failures & Successes]
        C --> D[Mutate Prompt via Rewriter]
        D --> E[Score Minibatch Candidate]
        E --> F{Accepted by Pareto?}
        F -- Yes --> G[Add to Archive]
        F -- No --> H[Discard Candidate]
        G --> B
        H --> B
    end
```

GEPA는 하나의 "최고" 프롬프트를 강요하는 대신 **다양한 후보 프롬프트 집단**을 유지하고, [파레토 선택](#step-2-pareto-selection)을 사용해 여러 전략의 탐색과 검증된 개선의 활용 사이에서 균형을 맞춥니다. 이렇게 하면 최적화가 지역 최댓값에 갇히지 않습니다.

```mermaid
sequenceDiagram
    participant User as User / Prompt
    participant GEPA as GEPA Engine
    participant Scorer as Scorer
    participant Rewriter as Rewriter

    activate GEPA
    User->>GEPA: Start iteration
    GEPA->>GEPA: Split goldens -> D_feedback + D_pareto
    GEPA->>Scorer: score_pareto(root, D_pareto) (once)
    activate Scorer
    Scorer-->>GEPA: Root Pareto scores
    deactivate Scorer

    loop Iterations
        GEPA->>GEPA: Pick parent from Pareto frontier
        GEPA->>GEPA: Draw minibatch from D_feedback
        GEPA->>Scorer: get_minibatch_feedback(parent, minibatch)
        activate Scorer
        Scorer-->>GEPA: Diagnosis feedback
        deactivate Scorer

        GEPA->>Scorer: score_minibatch(parent, minibatch)
        Scorer-->>GEPA: Parent minibatch score

        GEPA->>Rewriter: rewrite(parent, feedback)
        activate Rewriter
        Rewriter-->>GEPA: Child prompt
        deactivate Rewriter

        alt child unchanged or type changed
            GEPA->>GEPA: Skip iteration
        else child valid
            GEPA->>Scorer: score_minibatch(child, minibatch)
            Scorer-->>GEPA: Child minibatch score
            alt child <= parent on minibatch
                GEPA->>GEPA: Skip child
            else child > parent
                GEPA->>Scorer: score_pareto(child, D_pareto)
                Scorer-->>GEPA: Child Pareto scores
                alt child non-dominated
                    GEPA->>GEPA: Accept child, update archive, prune dominated
                else dominated
                    GEPA->>GEPA: Reject child (update patience counter)
                end
            end
        end
    end

    GEPA-->>User: Best Prompt & OptimizationReport
    deactivate GEPA
```

알고리즘은 설정할 수 있는 횟수(`iterations`)만큼 실행됩니다. 반복마다 새 프롬프트 변형 하나를 진화시킨 다음 유지할지 결정합니다. 정확한 상위 수준 흐름은 다음과 같습니다.

1. **골든 분할**: 골든을 고정된 검증 세트(`D_pareto`)와 피드백 세트(`D_feedback`)로 나눕니다
2. **부모 선택**: 빈도 가중 선택을 사용해 파레토 프런티어에서 부모를 샘플링합니다
3. **피드백과 다시 쓰기**: 미니배치의 점수를 매기고, 진단을 수집하고, 자식 프롬프트를 생성합니다
4. **필터링 + 수락**: 바뀌지 않았거나 약한 후보를 거부한 다음 파레토 수락을 실행합니다
5. **최종 선택**: 집계 점수로 최고의 프롬프트를 고릅니다(동점 처리 정책 사용)

### 단계 1: 골든 분할

최적화를 시작하기 전에 GEPA는 골든을 서로 겹치지 않는 두 부분 집합으로 나눕니다.

- **`D_pareto`**(검증 세트): **모든** 프롬프트 후보의 점수를 매기는 데 사용하는, `pareto_size`개의 골든으로 이루어진 고정된 부분 집합입니다. GEPA는 모든 프롬프트를 같은 골든으로 평가해 공정한 비교를 보장합니다. 따라서 점수 차이는 샘플링 운이 아니라 실제 프롬프트 품질을 반영합니다.
- **`D_feedback`**(피드백 세트): 변이 중에 미니배치를 샘플링하는 데 사용하는 나머지 골든입니다. 검증 세트를 오염시키지 않으면서 다양한 학습 신호를 제공합니다.

이러한 학습/검증 분할은 과적합을 피하는 데 핵심적입니다. 프롬프트는 피드백 골든을 바탕으로 변이되지만, 따로 떼어 둔 검증 성능을 바탕으로 선택됩니다.

### 단계 2: 파레토 선택

반복마다 GEPA는 변이시킬 **부모 프롬프트**를 선택해야 합니다. 평균 점수가 가장 높은 프롬프트(지역 최적값일 수 있음)를 단순히 고르는 대신, GEPA는 **파레토 기반 선택**을 사용해 다양성을 유지합니다. 파레토 선택은 두 단계로 이루어집니다.

1. **비지배적 프롬프트 찾기**: 파레토 프런티어에 있는 모든 프롬프트를 식별합니다
2. **프런티어에서 샘플링하기**: 빈도 가중 샘플링으로 부모를 선택합니다

!!! tip "Tip"
    **파레토 프런티어**는 모든 비지배적 프롬프트의 집합입니다. *모든* 골든에서 어떤 프롬프트를 이기는 다른 프롬프트가 없다면 그 프롬프트는 프런티어에 있습니다. 일부 골든 유형에서는 뛰어나고 다른 유형에서는 약할 수 있습니다. GEPA는 항상 하나의 "최고" 프롬프트를 고르는 대신 이 프런티어에서 샘플링해 다양한 최적화 전략을 탐색합니다.

#### 비지배적 프롬프트 찾기

어떤 프롬프트가 모든 골든에서 다른 프롬프트보다 점수가 높거나 같고, 적어도 하나에서 확실히 더 높으면 그 프롬프트를 **지배**합니다. 프롬프트가 비지배적이면(즉, 이를 지배하는 다른 프롬프트가 없으면) 파레토 프런티어에 있습니다.

아래 표에서 점수는 각 프롬프트와 골든 쌍에 대해 (제공한 `metrics`에서 나온) 집계된 지표 점수를 나타냅니다.

**예시 1: 지배.** P₁은 모든 골든에서 점수가 더 높으므로 P₀을 지배합니다.

| 프롬프트 | 골든 1 | 골든 2 | 골든 3 | 평균 | 프런티어에 있나? |
| --- | --- | --- | --- | --- | --- |
| P₀ | 0.60 | 0.55 | 0.50 | 0.55 | ❌ (P₁에 지배됨) |
| P₁ | 0.75 | 0.70 | 0.65 | 0.70 | ✅ |

**예시 2: 지배 없음.** 각각 다른 골든에서 이기므로 어느 프롬프트도 다른 프롬프트를 지배하지 않습니다.

| 프롬프트 | 골든 1 | 골든 2 | 골든 3 | 평균 | 프런티어에 있나? |
| --- | --- | --- | --- | --- | --- |
| P₀ | 0.9 | 0.6 | 0.7 | 0.73 | ✅ |
| P₁ | 0.7 | 0.8 | 0.7 | 0.73 | ✅ |

그 밖의 엣지 케이스는 다음과 같습니다.

- 모든 골든에서 동점: 두 프롬프트 모두 프런티어에 남습니다(어느 쪽도 지배하지 않음)
- 한 프롬프트가 일부에서 이기고 나머지는 동점: 이긴 프롬프트가 지배합니다(예: P₀의 점수가 [0.8, 0.7, 0.7]이고 P₁의 점수가 [0.7, 0.7, 0.7]이면 P₀이 P₁을 지배함)
- 빈 프런티어: 불가능합니다. 항상 적어도 하나의 비지배적 프롬프트가 있습니다

#### 프런티어에서 샘플링하기

GEPA는 각 프롬프트가 `D_pareto` 골든 전체에서 "이기는"(가장 높은 점수를 얻는) 빈도에 비례하는 확률로 파레토 프런티어에서 부모를 샘플링합니다. 이렇게 하면 다음 사이에서 균형이 맞습니다.

- **탐색**: 모든 비지배적 프롬프트에 선택될 기회가 있어 성급한 수렴을 막습니다
- **활용**: 더 자주 이기는 프롬프트가 부모로 선택될 가능성이 더 큽니다

#### 예시: 4번 반복한 뒤의 파레토 테이블

`pareto_size=3`으로 4번 반복한 뒤 파레토 점수 테이블은 다음과 같을 수 있습니다.

| 프롬프트 | 골든 1 | 골든 2 | 골든 3 | 평균 | 승리 | 프런티어에 있나? |
| --- | --- | --- | --- | --- | --- | --- |
| P₀ (루트) | 0.60 | 0.55 | 0.50 | 0.55 | 0 | ❌ (P₁에 지배됨) |
| P₁ | 0.75 | 0.70 | 0.60 | 0.68 | 0 | ❌ (P₄에 지배됨) |
| P₂ | 0.65 | **0.85** | 0.55 | 0.68 | 1 | ✅ |
| P₃ | 0.60 | 0.60 | **0.80** | 0.67 | 1 | ✅ |
| P₄ | **0.80** | 0.75 | 0.70 | 0.75 | 1 | ✅ |

이 예시에서는 다음과 같습니다.

- **P₀**(원본 프롬프트)은 모든 골든에서 점수가 더 높은 P₁에 지배됩니다
- **P₁**은 역시 모든 골든에서 점수가 더 높은 P₄에 지배되므로, P₁도 프런티어에서 제외됩니다
- **P₂**는 골든 2 유형의 문제(예: 추론 작업)에 특화되어 있지만 다른 유형에서는 고전합니다
- **P₃**은 골든 3 유형의 문제(예: 창의적 작업)에 특화되어 있지만 다른 곳에서는 점수가 더 낮습니다
- **P₄**는 평균이 가장 높지만 P₂나 P₃을 지배하지는 않습니다. 골든 2에서는 P₂에, 골든 3에서는 P₃에 집니다

파레토 프런티어에는 **P₂, P₃, P₄**가 있습니다. 각각 정확히 골든 하나에서 이기므로 **선택 확률이 같습니다**(각 33%). P₄의 평균 점수가 가장 높지만, GEPA는 특화된 전략을 탐색하기 위해 여전히 P₂나 P₃을 부모로 선택할 수 있습니다. GEPA는 이런 방식으로 지역 최적값을 피하고 프롬프트의 다양성을 유지합니다.

### 단계 3: 피드백과 다시 쓰기

부모 프롬프트를 선택하면 GEPA는 **피드백 기반 다시 쓰기**로 자식 프롬프트를 만듭니다.

1. **미니배치 샘플링**: `D_feedback`에서 최대 `minibatch_size`개의 예시를 뽑습니다
2. **진단**: 부모에 대한 채점기 피드백(`get_minibatch_feedback`)을 수집합니다
3. **기준 점수**: 같은 미니배치에서 부모의 점수를 매깁니다
4. **다시 쓰기**: 재작성기를 사용해 진단에서 자식 프롬프트를 생성합니다
5. **기본 필터**: 자식이 사실상 바뀌지 않았거나 프롬프트 유형이 다르면 건너뜁니다

이렇게 하면 변이의 목표가 분명하게 유지됩니다. 변경은 무작위 프롬프트 편집이 아니라 지표 피드백에 따라 이루어집니다.

### 단계 4: 수락

GEPA는 두 관문으로 수락을 적용합니다.

1. **미니배치 관문**: 자식은 같은 미니배치에서 부모를 확실히 이겨야 합니다.
2. **파레토 관문**: `D_pareto`에서 자식은 다음 둘 모두에 대해 비지배적이어야 합니다.
   - 부모 프롬프트 설정
   - 기록 보관소에 있는 모든 기존 설정

수락되면 GEPA는 다음을 수행합니다.

1. 자식을 프롬프트 설정 그래프에 추가합니다
2. 자식의 파레토 점수를 기록 보관소에 넣습니다
3. 새 자식에 지배되는 기록 보관소 항목을 제거합니다

파레토 관문에서 거부되면 GEPA는 연속 거부 카운터를 늘리고, 카운터가 `patience`에 도달하면 일찍 멈출 수 있습니다.

### 단계 5: 최종 선택

모든 반복이 끝나면 GEPA는 후보 풀에서 **최종 최적화된 프롬프트**를 선택합니다.

1. **점수 집계**: 모든 `D_pareto` 골든에 걸친 각 프롬프트의 점수를 집계합니다(기본적으로 평균)
2. **후보 순위 매기기**: 집계 점수로 프롬프트의 순위를 매깁니다
3. **동점 처리**: 여러 프롬프트가 최고 점수로 동점이면 `tie_breaker` 정책이 승자를 결정합니다(기본값은 `PREFER_CHILD`이며, 더 최근에 진화한 프롬프트를 우선합니다)

승리한 프롬프트가 최적화된 결과로 반환됩니다.

## 자주 묻는 질문

??? question "GEPA는 무엇이며 언제 사용해야 하나요?"
    `GEPA`(Genetic-Pareto)는 진화적 최적화와 다목적 파레토 선택을 결합해 다양한 후보 풀을 유지하면서 프롬프트를 개선합니다. 작업이 여러 문제 유형에 걸쳐 있고, 일부 [골든](evaluation-datasets.md#what-are-goldens)에서만 잘하는 하나의 프롬프트로 성급하게 수렴하는 것을 피하고 싶을 때 사용하세요.

??? question "최적화기에 `GEPA()`를 명시적으로 전달해야 하나요?"
    아니요. `GEPA`는 이미 [PromptOptimizer](prompt-optimization-introduction.md)의 `algorithm` 인수 기본값이므로, 실행 방식을 사용자 지정하려는 경우에만 `GEPA` 인스턴스를 만들어 전달하면 됩니다.

??? question "GEPA 실행을 재현할 수 있게 하려면 어떻게 하나요?"
    `GEPA` 생성자에 고정된 `random_seed`(예: `42`)를 설정하세요. 골든 분할, 미니배치 샘플링, 파레토 부모 선택, 동점 처리를 제어합니다. 기본적으로 `time.time_ns()`를 사용하므로 시드를 고정하지 않으면 실행마다 달라집니다.

??? question "`pareto_size`와 `minibatch_size`의 차이는 무엇인가요?"
    `pareto_size`(기본값 `3`)는 공정한 비교를 위해 모든 후보의 점수를 매기는, 따로 떼어 둔 검증 세트 `D_pareto`의 골든 수입니다. `minibatch_size`(기본값 `8`)는 피드백과 변이를 이끌기 위해 반복마다 `D_feedback`에서 뽑는 골든의 수입니다. 과적합을 피하기 위해 두 세트는 서로 겹치지 않습니다.

??? question "GEPA는 언제 일찍 멈출지 어떻게 결정하나요?"
    GEPA는 연속으로 거부된 자식을 추적합니다. 자식이 파레토 관문에서 거부되면 거부 카운터를 늘리고, 카운터가 `patience`(기본값 `3`)에 도달하면 모든 `iterations`(기본값 `5`)를 소진하기 전에 탐색을 일찍 멈춥니다.

??? question "최종 점수에서 프롬프트가 동점이면 어떻게 되나요?"
    최종 선택에서는 프롬프트를 집계된 `D_pareto` 점수로 순위를 매깁니다(기본적으로 `aggregate_instances`를 통한 평균). 여러 프롬프트가 최고 점수로 동점이면 `tie_breaker` 정책이 승자를 결정합니다. 기본값인 `PREFER_CHILD`는 더 최근에 진화한 프롬프트를 우선하며, `PREFER_ROOT`와 `RANDOM`도 사용할 수 있습니다.

??? question "GEPA는 프롬프트를 진단하고 다시 작성하는 데 어떤 모델을 사용하나요?"
    GEPA는 서로 다른 LLM 두 개를 사용합니다. `reflection_model`(기본값 `"gpt-4o-mini"`)은 진단과 피드백을 생성하고, `mutation_model`(기본값 `"gpt-4o"`)은 그 피드백으로 프롬프트를 다시 작성합니다. `GEPA` 인스턴스를 만들 때 어느 쪽이든 재정의할 수 있습니다.
