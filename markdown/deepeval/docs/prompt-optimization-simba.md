<!-- 원문: https://deepeval.com/docs/prompt-optimization-simba | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# SIMBA

**SIMBA(Stochastic Introspective Mini-Batch Ascent)**는 같은 이름의 DSPy 최적화기를 응용한 `deepeval`의 프롬프트 최적화 알고리즘입니다. 분산이 큰 예시, 즉 정확히 같은 입력에 대해 모델이 때로는 성공하고 때로는 실패하는 사례를 찾아내고, 그 대비를 사용해 프롬프트의 지시를 다시 작성하거나 검증된 퓨샷 데모를 주입해 프롬프트를 개선합니다.

핵심 통찰은 **불확실성이 프롬프트의 잘못된 점을 가장 많이 드러낸다**는 것입니다. 모델이 어떤 입력을 일관되게 통과하거나 일관되게 실패하면 진단 신호가 거의 없습니다. 그러나 같은 입력에서 실행마다 결과가 달라지면, 좋은 실행 추적과 나쁜 실행 추적의 차이가 프롬프트에서 무엇을 다르게 말해야 하는지 정확히 짚어 줍니다.

!!! info "Info"
    SIMBA라는 이름은 두 가지 특징에서 왔습니다. **Stochastic**(확률적)은 미니배치를 무작위로 샘플링하고 전략을 무작위로 선택한다는 뜻이고, **Introspective**(내성적)는 LLM을 사용해 대비되는 실행 추적을 분석하고 스스로를 다시 작성한다는 뜻입니다. 이 두 특징이 합쳐져, 단순한 지시 수정만으로는 충분하지 않은 복잡한 작업에서 특히 효과적입니다.

## SIMBA로 프롬프트 최적화하기

SIMBA로 프롬프트를 최적화하려면 `optimize()` 메서드에 `SIMBA` 알고리즘 인스턴스를 제공합니다.

```python
from deepeval.metrics import AnswerRelevancyMetric
from deepeval.prompt import Prompt
from deepeval.optimizer import PromptOptimizer
from deepeval.optimizer.algorithms import SIMBA

prompt = Prompt(text_template="You are a helpful assistant - now answer this. {input}")

def model_callback(prompt: Prompt, golden) -> str:
    prompt_to_llm = prompt.interpolate(input=golden.input)
    return your_llm(prompt_to_llm)

optimizer = PromptOptimizer(
    algorithm=SIMBA(),
    model_callback=model_callback,
    metrics=[AnswerRelevancyMetric()],
)

optimized_prompt = optimizer.optimize(prompt=prompt, goldens=goldens)
```

완료 ✅. 방금 `SIMBA`를 사용해 프롬프트 최적화를 실행했습니다.

## SIMBA 사용자 지정하기

`SIMBA` 생성자에 매개변수를 직접 전달해 SIMBA의 동작을 사용자 지정할 수 있습니다.

```python
from deepeval.optimizer.algorithms import SIMBA

simba = SIMBA(
    iterations=8,
    minibatch_size=15,
    num_candidates=4,
    num_samples=3,
    minibatch_full_eval_steps=4,
    random_state=42,
)
```

`SIMBA` 인스턴스를 만들 때 선택적 매개변수는 **6개**입니다.

- [선택 사항] `iterations`: 실행할 최적화 단계의 전체 수입니다. 단계마다 새 미니배치를 샘플링하고, 후보를 생성하고, 평가합니다. 기본값은 `8`입니다.
- [선택 사항] `minibatch_size`: 반복마다 샘플링하는 골든의 수입니다. 배치가 클수록 분산 신호를 더 많이 포착하지만 비용이 늘어납니다. 기본값은 `15`입니다.
- [선택 사항] `num_candidates`: 반복마다 내성 분석을 하고 후보를 생성할 어려운 예시(분산이 가장 큰 버킷)의 수입니다. 기본값은 `4`입니다.
- [선택 사항] `num_samples`: 분산을 측정할 때 골든마다 실행할 독립적인 궤적의 수입니다. 샘플이 많을수록 분산 추정치를 더 신뢰할 수 있지만 비용이 커집니다. 기본값은 `3`입니다.
- [선택 사항] `minibatch_full_eval_steps`: N번 반복할 때마다, 그리고 마지막 반복에서는 항상 전체 데이터셋 검증을 실행합니다. 기본값은 `4`입니다.
- [선택 사항] `random_state`: 재현성을 제어합니다. `int` 시드나 `random.Random` 인스턴스를 전달할 수 있습니다. 미니배치 샘플링, 전략 선택, 후보 순서에 영향을 줍니다.

## SIMBA는 어떻게 작동하나요?

```mermaid
sequenceDiagram
    participant User as User / Prompt
    participant SIMBA as SIMBA Engine
    participant Proposer as SIMBAProposer
    participant Scorer as Scorer

    activate SIMBA
    User->>SIMBA: Start optimization
    SIMBA->>SIMBA: Initialize root config (current_best)

    loop Iterations
        SIMBA->>SIMBA: Sample stochastic minibatch
        SIMBA->>Scorer: Execute num_samples trajectories per golden
        activate Scorer
        Scorer-->>SIMBA: Traces with scores + feedback
        deactivate Scorer
        SIMBA->>SIMBA: Sort buckets by max_to_avg_gap (high variance first)

        loop Top num_candidates buckets
            SIMBA->>SIMBA: Choose strategy (rule or demo)
            alt strategy = rule
                SIMBA->>Proposer: rewrite_from_introspection(worse_trace, better_trace)
                activate Proposer
                Proposer-->>SIMBA: Rewritten prompt candidate
                deactivate Proposer
            else strategy = demo
                SIMBA->>Proposer: append_a_demo(inputs, best_output)
                activate Proposer
                Proposer-->>SIMBA: Prompt + injected demo
                deactivate Proposer
            end
        end

        SIMBA->>Scorer: score_minibatch(each candidate, minibatch)
        activate Scorer
        Scorer-->>SIMBA: Candidate scores
        deactivate Scorer
        SIMBA->>SIMBA: Pick best minibatch candidate

        alt Full eval step or final iteration
            SIMBA->>Scorer: score_pareto(best_candidate, all goldens)
            activate Scorer
            Scorer-->>SIMBA: Full validation scores
            deactivate Scorer
            alt avg_full_score > global_best
                SIMBA->>SIMBA: Accept — update current_best, archive scores
            else
                SIMBA->>SIMBA: Reject candidate
            end
        end
    end

    SIMBA->>SIMBA: Final sweep — pick highest avg from validation archive
    SIMBA-->>User: Optimized Prompt + OptimizationReport
    deactivate SIMBA
```

SIMBA는 설정할 수 있는 횟수(`iterations`)만큼 실행됩니다. 반복마다 모델이 가장 불확실해하는 예시를 겨냥하고, 그 불확실성에서 새 후보 프롬프트를 생성하고, 전체 데이터셋에서 현재 최고 프롬프트보다 성능이 좋으면 가장 좋은 후보를 수락합니다. 정확한 상위 수준 흐름은 다음과 같습니다.

1. **궤적 샘플링**: 골든마다 독립적인 추적을 여러 번 실행하고 점수 분산을 측정합니다
2. **버킷 정렬**: 변동성에 따라 예시의 순위를 매기며, 가장 불확실한 예시가 먼저 옵니다
3. **내성 분석과 후보 생성**: 분산이 가장 큰 예시마다 전략(다시 쓰기 또는 데모)을 적용해 새 후보 프롬프트를 만듭니다
4. **미니배치 평가**: 같은 미니배치에서 모든 후보의 점수를 매기고 가장 좋은 것을 고릅니다
5. **주기적인 전체 검증**: N번 반복할 때마다 가장 좋은 미니배치 후보를 전체 데이터셋에서 검증하고, 개선되면 수락합니다
6. **최종 선택**: 평균 실제 검증 점수가 가장 높은 프롬프트를 반환합니다

```mermaid
flowchart TD
    subgraph SIMBA [SIMBA: Variance-Driven Introspective Ascent]
        A[Initialize Prompt] --> B[Sample Minibatch]
        B --> C[Run num_samples Trajectories per Golden]
        C --> D[Sort Buckets by Score Variance]
        D --> E[Introspect Top Buckets]
        E --> F{Strategy?}
        F -- Rule --> G[Rewrite Prompt via LLM Introspection]
        F -- Demo --> H[Inject Verified Few-Shot Demo]
        G --> I[Evaluate Candidates on Minibatch]
        H --> I
        I --> J{Full Eval Step?}
        J -- Yes --> K[Validate on Full Dataset]
        J -- No --> B
        K --> L{Beats Global Best?}
        L -- Yes --> M[Accept: Update Current Best]
        L -- No --> N[Reject Candidate]
        M --> B
        N --> B
    end
```

### 단계 1: 궤적 샘플링

반복을 시작할 때마다 SIMBA는 골든에서 무작위 미니배치를 뽑은 다음, 배치의 모든 예시에 대해 현재 최고 프롬프트를 **독립적으로 `num_samples`번 실행**합니다.

각 실행은 다음을 기록합니다.

- 모델의 실제 출력
- 복합 지표 점수(제공한 지표들의 평균)
- 점수를 잃은 이유를 설명하는 지표별 이유

이 `num_samples`번의 실행이 골든마다 하나의 **버킷**을 이룹니다. SIMBA는 버킷마다 다음을 계산합니다.

| 통계 | 설명 |
| --- | --- |
| `max_score` | 이 골든의 모든 궤적 중 최고 점수 |
| `min_score` | 모든 궤적 중 최저 점수 |
| `avg_score` | 모든 궤적의 평균 점수 |
| `max_to_avg_gap` | `max_score - avg_score`. 주요 분산 신호 |

### 단계 2: 버킷 정렬

버킷은 **`max_to_avg_gap`의 내림차순**으로 정렬됩니다. 이렇게 하면 때로는 좋은 답을, 때로는 나쁜 답을 내는, 모델이 가장 일관되지 않은 예시가 드러납니다.

!!! tip "Tip"
    `max_to_min_gap`이 아니라 `max_to_avg_gap`인 이유는 무엇일까요? 평균과의 차이는 이상치 궤적 하나에 더 견고합니다. 추적 하나만 우연히 점수가 높고 나머지는 모두 나빴다면, 최대-평균 차이는 좋은 결과가 일관된 신호가 아니라 요행이었음을 올바르게 반영합니다. DSPy SIMBA 논문은 `max_to_min_gap`과 `max_to_avg_gap`을 모두 보조 정렬 키로 사용하지만, deepeval의 SIMBA는 `max_to_avg_gap`을 주요 신호로 우선합니다.

**예시: `num_samples=3`, `minibatch_size=4`일 때의 버킷 순위**

| 골든 | 궤적 점수 | max | avg | max_to_avg_gap | 우선순위 |
| --- | --- | --- | --- | --- | --- |
| G₁ | [1.0, 0.5, 0.5] | 1.0 | 0.67 | **0.33** | 🥇 1위 |
| G₂ | [0.8, 0.7, 0.75] | 0.8 | 0.75 | 0.05 | 🥉 3위 |
| G₃ | [0.9, 0.3, 0.6] | 0.9 | 0.6 | **0.30** | 🥈 2위 |
| G₄ | [0.2, 0.2, 0.2] | 0.2 | 0.2 | 0.00 | 4위 |

이 예시에서는 다음과 같습니다.

- **G₁**이 최우선입니다. 모델이 가끔 완전히 맞히지만(1.0) 대개는 그렇지 않습니다(0.5). 이 입력에 대해 프롬프트는 *거의* 다 왔으므로 고치면 가치가 큽니다.
- **G₃**이 두 번째입니다. 0.9와 0.3 사이의 큰 분산은 실제 비일관성을 보여 줍니다.
- **G₂**는 우선순위가 낮습니다. 모델이 일관되게 잘하고 있어(점수가 0.75 부근에 모임) 배울 여지가 많지 않습니다.
- **G₄**는 우선순위가 가장 낮습니다. 모델이 일관되게 실패합니다. 장기적으로는 유용하지만, *배울* 성공한 추적이 없으므로 결정적 대체 경로에만 사용할 수 있습니다(아래 참고).

#### 결정적 대체

`max_to_avg_gap == 0`이면(모든 궤적의 점수가 같으면) SIMBA는 모델이 이미 완벽했는지(`max_score >= 0.99`) 확인합니다. 그렇다면 버킷을 건너뜁니다. 그렇지 않으면 골든의 `expected_output`이나 `expected_outcome`을, 모델의 실제(실패한) 출력과 대비할 합성 "완벽" 추적으로 대신 사용합니다. 정답을 사용할 수 없으면 버킷을 완전히 건너뜁니다.

### 단계 3: 내성 분석과 후보 생성

상위 `num_candidates`개의 버킷마다 SIMBA는 두 가지 개선 전략 중 하나를 무작위로 골라 현재 최고 프롬프트에 적용합니다.

#### 전략 1: 규칙(프롬프트 다시 쓰기)

SIMBA는 버킷의 **더 나쁜 추적**과 **더 좋은 추적**을 `SIMBAProposer`에 전달하고, 이는 LLM을 호출해 전체 프롬프트를 깊이 있는 내성 분석으로 다시 작성합니다.

LLM에는 다음이 제공됩니다.

- 원본 프롬프트 지시
- **실패한 궤적**: 입력 → 나쁜 출력 → 점수 → 지표 피드백
- **성공한 궤적**: 입력 → 좋은 출력 → 점수 → 지표 피드백

LLM은 근본 원인을 진단하는 `discussion` 필드를 만들어 냅니다. 이 필드는 두 결과를 가른 로직, 형식, 제약 조건 적용의 정확한 차이를 식별합니다. 그런 다음 실패를 구조적으로 막도록 프롬프트를 처음부터 다시 작성한 `revised_prompt`를 만들어 냅니다.

!!! info "Info"
    끝에 규칙을 덧붙이기만 하는 더 단순한 접근 방식과 달리, SIMBA의 다시 쓰기는 프롬프트를 **전체적으로 재구성**합니다. 목표는 나중에 생각난 듯 교정 사항을 덧붙이는 것이 아니라, 학습한 제약 조건을 핵심 지시에 자연스럽게 녹여 넣는 것입니다.

#### 전략 2: 데모(퓨샷 주입)

SIMBA는 버킷에서 **점수가 가장 높은 궤적**을 가져와 형식을 갖춘 퓨샷 예시로 프롬프트에 직접 주입합니다.

```
[Example]
Input: <the golden's input>
Output: <the best trajectory's output>
```

이 예시는 시스템 메시지(리스트 형식 프롬프트의 경우)나 텍스트 템플릿의 끝(텍스트 프롬프트의 경우)에 덧붙습니다. 주입된 데모는 검증된 것입니다. `expected_output`이 아니라 지표에서 높은 점수를 얻은 실제 실행에서 나왔습니다.

#### 전략 선택

전략은 버킷마다 같은 확률로 **무작위로** 선택됩니다. 이 확률성은 의도된 것입니다. 최적화기가 한 가지 개선 메커니즘에 과적합되는 것을 막고, 반복에 걸쳐 지시 품질과 데모 품질을 모두 탐색하도록 보장합니다.

### 단계 4: 미니배치 평가

(상위 버킷마다 하나씩) 최대 `num_candidates`개의 새 프롬프트 설정을 생성한 다음, SIMBA는 궤적 샘플링에 사용한 것과 **같은 미니배치**에서 모두 평가합니다. 미니배치 전체에 걸친 각 후보의 평균 지표 점수로 이번 반복의 승자를 결정합니다.

이 단계에서 점수가 가장 높은 후보 하나만 전체 검증으로 넘어갑니다.

### 단계 5: 주기적인 전체 검증

`minibatch_full_eval_steps`번 반복할 때마다(그리고 마지막 반복에서는 항상) SIMBA는 가장 좋은 미니배치 후보를 **전체 골든 데이터셋**으로 검증합니다. 이 실제 점수는 검증 기록 보관소에 저장됩니다.

전체 데이터셋 평균이 현재 `global_best_score`를 넘으면 후보를 **수락**합니다. 그러면 이후 모든 궤적을 샘플링하는 새 `current_best`가 됩니다. 그렇지 않으면 거부합니다.

!!! tip "Tip"
    주기적인 전체 평가는 운 좋은 미니배치 승리와 진정한 프롬프트 개선을 구분해 줍니다. 작은 샘플에서 점수가 높은 후보는 단지 쉬운 배치를 만났을 수도 있습니다. 전체 데이터셋 점수만이 개선이 실제인지 확인해 줍니다.

**예시: `minibatch_full_eval_steps=4`로 8번 반복하는 동안의 수락 결정**

| 반복 | 전체 평가? | 전체 점수 | 전역 최고 | 결과 |
| --- | --- | --- | --- | --- |
| 1 | 아니요 | — | — | 보류 |
| 2 | 아니요 | — | — | 보류 |
| 3 | 아니요 | — | — | 보류 |
| 4 | ✅ 예 | 0.71 | 0.0 (루트) | ✅ 수락 |
| 5 | 아니요 | — | 0.71 | 보류 |
| 6 | 아니요 | — | 0.71 | 보류 |
| 7 | 아니요 | — | 0.71 | 보류 |
| 8 (마지막) | ✅ 예 | 0.68 | 0.71 | ❌ 거부 |

이 예시에서 반복 4의 후보는 루트를 이기므로 수락됩니다. 반복 8의 후보는 점수가 괜찮지만 반복 4에서 이미 수락된 결과를 개선하지 못하므로 거부됩니다.

### 단계 6: 최종 선택

모든 반복이 끝나면 SIMBA는 전체 검증 기록 보관소(`pareto_score_table`)에 **최종 점검**을 수행합니다. 전체 데이터셋 평균 점수가 가장 높은 설정을 골라 최적화된 프롬프트로 반환합니다. 전체 평가가 한 번도 실행되지 않았다면(예: 모든 반복을 건너뛴 경우) 마지막 `current_best` 설정으로 대체합니다.

## SIMBA를 사용해야 하는 경우

SIMBA는 다음과 같은 경우에 특히 효과적입니다.

| 시나리오 | SIMBA가 도움이 되는 이유 |
| --- | --- |
| **특정 입력에서 모델이 일관되지 않음** | 분산 탐색이 비일관성을 일으키는 예시를 직접 겨냥합니다 |
| **작업에 지시 개선과 퓨샷 예시가 모두 필요함** | SIMBA는 둘을 동시에 최적화합니다 |
| **복잡한 다단계 작업이 있음** | 내성 분석에 기반한 다시 쓰기가 추론 경로를 전체적으로 재구성합니다 |
| **빠른 반복을 원함** | 미니배치 기반 평가가 반복당 비용을 낮게 유지합니다 |
| **정답 레이블을 사용할 수 있음** | 분산이 0인 실패 예시에 결정적 대체를 사용할 수 있습니다 |

## SIMBA와 다른 알고리즘 비교

| 측면 | SIMBA | GEPA | MIPROv2 |
| --- | --- | --- | --- |
| **탐색 전략** | 분산 기반 내성적 상승 | 파레토 기반 진화 | 베이지안 최적화(TPE) |
| **피드백 신호** | 궤적 간 점수 분산 | 실패/성공에 대한 LLM 진단 | (지시, 데모) 시행별 미니배치 점수 |
| **데모를 최적화하나?** | ✅ 예(데모 주입 전략) | ❌ 아니요 | ✅ 예(부트스트랩된 데모 세트) |
| **지시를 최적화하나?** | ✅ 예(규칙/다시 쓰기 전략) | ✅ 예(성찰적 변이) | ✅ 예(제안 단계) |
| **후보 생성** | 반복마다 어려운 예시에서 | 반복마다 성찰적 다시 쓰기로 | 모두 사전에(제안 단계) |
| **적합한 용도** | 일관되지 않은 모델 동작, 복잡한 작업 | 다양한 문제 유형, 다목적 | 큰 탐색 공간, 퓨샷 비중이 큰 작업 |

모델이 실행마다 일관되지 않고 최적화기가 그 비일관성에서 직접 학습하기를 원한다면 **SIMBA**를 선택하세요.

작업이 다양한 문제 유형에 걸쳐 있고, 최적화기가 하나로 수렴하지 않고 다양한 프롬프트 전략 풀을 유지해야 한다면 **GEPA**를 선택하세요.

지시와 퓨샷 데모의 조합이 가장 중요한 요인이고, 그 결합 공간을 체계적으로 베이지안 탐색하기를 원한다면 **MIPROv2**를 선택하세요.

## 자주 묻는 질문

??? question "SIMBA는 무엇이며 언제 사용해야 하나요?"
    `SIMBA`(Stochastic Introspective Mini-Batch Ascent)는 모델이 때로는 성공하고 때로는 실패하는 입력, 즉 분산이 큰 예시를 찾아내고, 그 대비를 사용해 지시를 다시 작성하거나 검증된 퓨샷 데모를 주입합니다. 모델이 실행마다 일관되지 않거나, 작업이 지시 개선과 데모 모두에서 이점을 얻을 때 사용하세요.

??? question "SIMBA가 골든마다 여러 궤적을 실행하는 이유는 무엇인가요?"
    `num_samples`(기본값 `3`)는 분산을 측정하기 위해 SIMBA가 골든마다 실행하는 독립적인 실행의 수를 설정합니다. 샘플이 많을수록 분산 추정치를 더 신뢰할 수 있지만 비용이 늘어납니다. 이 실행들은 버킷을 이루며, 버킷의 `max_to_avg_gap`이 어떤 예시에서 학습할지 고르는 주요 신호가 됩니다.

??? question "SIMBA는 어떤 예시에서 학습할지 어떻게 고르나요?"
    버킷을 `max_to_avg_gap`(`max_score - avg_score`)의 내림차순으로 정렬해 가장 일관되지 않은 예시를 먼저 드러낸 다음, 상위 `num_candidates`개(기본값 `4`)의 버킷을 내성 분석합니다. 요행인 궤적 하나에 더 견고하므로 최대-최소 대신 평균과의 차이를 사용합니다.

??? question "SIMBA는 퓨샷 데모를 최적화하나요?"
    네. SIMBA는 버킷마다 두 전략 중 하나를 무작위로 선택합니다. 규칙 전략은 실패한 추적과 성공한 추적을 바탕으로 프롬프트를 전체적으로 다시 작성하고, 데모 전략은 점수가 가장 높은 궤적을 검증된 퓨샷 예시로 주입합니다. 데모는 `expected_output`이 아니라 점수가 높은 실제 실행에서 나옵니다.

??? question "골든의 모든 궤적이 같은 점수를 받으면 어떻게 되나요?"
    `max_to_avg_gap == 0`이면 SIMBA는 모델이 이미 완벽했는지(`max_score`가 최소 `0.99`) 확인하고, 그렇다면 버킷을 건너뜁니다. 그렇지 않으면 골든의 `expected_output`이나 `expected_outcome`을 대비할 합성 완벽 추적으로 대신 사용합니다. 정답이 없으면 버킷을 건너뜁니다.

??? question "SIMBA는 전체 데이터셋에서 후보를 얼마나 자주 검증하나요?"
    `minibatch_full_eval_steps`번(기본값 `4`) 반복할 때마다, 그리고 마지막 반복에서는 항상 SIMBA는 가장 좋은 미니배치 후보에 대해 모든 골든으로 `score_pareto`를 실행합니다. 전체 데이터셋 평균이 전역 최고 점수를 넘을 때만 후보를 새 `current_best`로 수락하므로, 운 좋은 미니배치 승리와 진정한 개선이 구분됩니다.
