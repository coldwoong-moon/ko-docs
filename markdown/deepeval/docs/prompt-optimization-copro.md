<!-- 원문: https://deepeval.com/docs/prompt-optimization-copro | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# COPRO

**COPRO(Co-operative Prompt Optimizer)**는 같은 이름의 DSPy 최적화기를 응용한 `deepeval`의 프롬프트 최적화 알고리즘입니다. **좌표 상승법(Coordinate Ascent)**을 사용해 프롬프트를 반복해서 개선합니다. 깊이 단계마다 후보 배치를 평가하고, 성능이 가장 좋은 후보를 새 기준선으로 확정하고, 점수가 매겨진 기록과 지표 피드백을 사용해 점점 더 목표가 분명한 다음 배치를 생성합니다.

핵심 통찰은 새 세대의 후보가 **이전에 무엇이 실패했고** **왜 실패했는지**를 알고 만들어질 때 프롬프트 최적화가 가장 효율적이라는 것입니다. COPRO는 변형을 맹목적으로 생성하는 대신, 과거의 모든 프롬프트 시도, 그 점수, 어디에서 점수를 잃었는지 설명하는 구체적인 지표 피드백으로 이루어진 전체 진단 기록을 최적화기 LLM에 제공합니다. 따라서 이어지는 각 후보 배치는 알려진 약점을 직접 해결합니다.

!!! info "Info"
    **좌표 상승법**이라는 용어는 수학적 최적화에서 왔습니다. 고전적인 좌표 상승법에서는 다른 변수를 고정한 채 한 번에 변수 하나를 최적화하며 목적 함수를 한 차원씩 올라갑니다. COPRO는 이 개념을 프롬프트 공간에 적용합니다. 깊이 단계마다 성능이 가장 좋은 프롬프트를 새 기준선으로 고정하고, 확정된 개선 위에 다음 세대의 후보를 만듭니다. 헤매지 않고 꾸준히 올라가는 방식입니다.

## COPRO로 프롬프트 최적화하기

COPRO로 프롬프트를 최적화하려면 `optimize()` 메서드에 `COPRO` 알고리즘 인스턴스를 제공합니다.

```python
from deepeval.metrics import AnswerRelevancyMetric
from deepeval.prompt import Prompt
from deepeval.optimizer import PromptOptimizer
from deepeval.optimizer.algorithms import COPRO

prompt = Prompt(text_template="You are a helpful assistant - now answer this. {input}")

def model_callback(prompt: Prompt, golden) -> str:
    prompt_to_llm = prompt.interpolate(input=golden.input)
    return your_llm(prompt_to_llm)

optimizer = PromptOptimizer(
    algorithm=COPRO(),
    model_callback=model_callback,
    metrics=[AnswerRelevancyMetric()],
)

optimized_prompt = optimizer.optimize(prompt=prompt, goldens=goldens)
```

완료 ✅. 방금 `COPRO`를 사용해 프롬프트 최적화를 실행했습니다.

## COPRO 사용자 지정하기

`COPRO` 생성자에 매개변수를 직접 전달해 COPRO의 동작을 사용자 지정할 수 있습니다.

```python
from deepeval.optimizer.algorithms import COPRO

copro = COPRO(
    depth=4,
    breadth=7,
    minibatch_size=25,
    random_state=42,
)
```

`COPRO` 인스턴스를 만들 때 선택적 매개변수는 **4개**입니다.

- [선택 사항] `depth`: 실행할 좌표 상승 단계의 수입니다. 단계마다 새 후보 배치를 평가하고, 가장 좋은 후보를 다음 단계의 기준선으로 확정합니다. 기본값은 `4`입니다.
- [선택 사항] `breadth`: 깊이 단계마다 생성하고 평가하는 프롬프트 후보의 수입니다. 값이 클수록 단계마다 프롬프트 공간을 더 많이 탐색하지만 비용이 늘어납니다. 기본값은 `7`입니다.
- [선택 사항] `minibatch_size`: 후보 평가를 위해 깊이 단계마다 샘플링하는 골든의 수입니다. 배치가 클수록 점수를 더 신뢰할 수 있습니다. 각 단계의 가장 좋은 후보에는 항상 전체 데이터셋 검증을 실행합니다. 기본값은 `25`입니다.
- [선택 사항] `random_state`: 재현성을 제어합니다. `int` 시드나 `random.Random` 인스턴스를 전달할 수 있습니다. 미니배치 샘플링과 후보 중복 제거에 영향을 줍니다. 기본값은 임의의 값입니다.

## COPRO는 어떻게 작동하나요?

```mermaid
sequenceDiagram
    participant User as User / Prompt
    participant COPRO as COPRO Engine
    participant Proposer as COPROProposer
    participant Scorer as Scorer

    activate COPRO
    User->>COPRO: Start optimization
    COPRO->>Proposer: propose_bootstrap(prompt, breadth)
    activate Proposer
    Proposer-->>COPRO: Zero-shot candidates (+ original)
    deactivate Proposer

    loop Depth Steps 1..depth
        COPRO->>COPRO: Sample stochastic minibatch
        COPRO->>Scorer: Evaluate all candidates on minibatch
        activate Scorer
        Scorer-->>COPRO: (score, metric_feedback) per candidate
        deactivate Scorer
        COPRO->>COPRO: Sort candidates by score — pick best
        COPRO->>COPRO: Update history_log with top breadth results

        COPRO->>Scorer: score_pareto(best_candidate, all goldens)
        activate Scorer
        Scorer-->>COPRO: Full validation scores
        deactivate Scorer
        COPRO->>COPRO: Update archive — accept if beats global best

        alt Not final depth step
            COPRO->>Proposer: propose_from_history(best_candidate, history_log, breadth)
            activate Proposer
            Proposer-->>COPRO: Next batch of candidates
            deactivate Proposer
        end
    end

    COPRO->>COPRO: Final sweep — pick highest avg from validation archive
    COPRO-->>User: Optimized Prompt + OptimizationReport
    deactivate COPRO
```

COPRO는 `depth`개의 단계를 실행합니다. 단계마다 `breadth`개의 후보로 이루어진 배치를 평가하고, 가장 좋은 것을 선택하고, 전체 데이터셋에서 검증한 다음, 점수가 매겨진 기록을 사용해 다음 배치를 제안합니다. 정확한 상위 수준 흐름은 다음과 같습니다.

1. **부트스트랩**: 제로샷 변형을 사용해 원본 프롬프트에서 초기 후보 `breadth`개를 생성합니다
2. **평가**: 확률적 미니배치에서 모든 후보의 점수를 매기고 후보별 지표 피드백을 추출합니다
3. **확정**: 미니배치에서 가장 좋은 후보를 골라 전체 데이터셋 검증을 실행합니다
4. **제안**: 점수가 매겨진 기록을 다시 LLM에 제공해 목표가 분명한 다음 배치를 생성합니다
5. **반복**: `depth`개의 단계마다 2~4단계를 실행합니다
6. **최종 선택**: 모든 단계에서 평균 실제 검증 점수가 가장 높은 프롬프트를 반환합니다

```mermaid
flowchart TD
    subgraph COPRO [COPRO: Informed Coordinate Ascent]
        A[Original Prompt] --> B[Bootstrap: Generate breadth Zero-Shot Candidates]
        B --> C[Evaluate All Candidates on Minibatch]
        C --> D[Rank by Score + Extract Metric Feedback]
        D --> E[Validate Best on Full Dataset]
        E --> F{Beats Global Best?}
        F -- Yes --> G[Accept: Update Archive]
        F -- No --> H[Archive Score Only]
        G --> I{Final Depth Step?}
        H --> I
        I -- No --> J[Propose Next Batch from Scored History]
        J --> C
        I -- Yes --> K[Final Sweep: Return Best from Archive]
    end
```

### 1단계: 부트스트랩

좌표 상승 루프를 시작하기 전에, COPRO는 **제로샷 변형**을 사용해 원본 프롬프트에서 `breadth`개의 초기 후보 프롬프트 세트를 생성합니다. `COPROProposer`가 이를 두 번의 과정으로 수행합니다.

**과정 1: 지침 생성.** 제안기는 최적화기 LLM에게 서로 다른 "변형 지침" `breadth`개를 떠올리도록 요청합니다. 변형 지침은 프롬프트를 의미 있게 바꾸기 위한 상위 수준의 전략입니다. 예는 다음과 같습니다.

| 지침 예시 | 효과 |
| --- | --- |
| "Reframe the prompt to require step-by-step reasoning before the final answer" | 사고의 사슬을 강제하는 지시를 생성합니다 |
| "Condense instructions into a highly direct, concise format" | 더 짧고 공격적인 지시 스타일을 만들어 냅니다 |
| "Add strict output formatting constraints" | 지시가 출력 구조를 명확히 규정하게 합니다 |
| "Explicitly call out common mistakes to avoid" | 오류를 의식하는 방어적인 지시를 생성합니다 |

**과정 2: 후보 생성.** 제안기는 지침마다 별도의 LLM 호출을 해 실제로 다시 작성된 프롬프트를 만듭니다. 이 호출들은 **비동기 경로에서 동시에** 실행되므로 부트스트랩 단계가 순차 생성보다 훨씬 빠릅니다.

평가를 시작하기 전에 **원본 프롬프트는 항상 후보 0으로 삽입됩니다**. 이는 최적화기가 언제든 되돌아갈 수 있는 기준선을 보장하고, 첫 번째 깊이 단계에 공정한 기준점이 있도록 합니다.

!!! tip "Tip"
    두 번의 과정으로 지침을 만드는 접근 방식은 후보들이 겉으로만 다른 것이 아니라 **진정으로 다양하도록** 보장합니다. 프롬프트를 작성하기 전에 먼저 상위 수준의 전략(지침)을 확정하면, LLM이 표현만 다른 변형을 만들 가능성이 줄어듭니다. 중복되거나 거의 중복되는 후보(유사도 90% 이상)는 자동으로 걸러집니다.

### 2단계: 좌표 상승 루프

루프는 `depth`개의 단계를 실행합니다. 각 단계에는 평가, 확정, 제안이라는 세 하위 단계가 있습니다.

#### 단계 2a: 평가

각 깊이 단계를 시작할 때 COPRO는 골든에서 무작위 미니배치를 뽑고, 현재 배치의 **모든 후보**를 그 미니배치로 평가합니다. 후보마다 두 가지를 기록합니다.

1. **점수**: 미니배치의 모든 골든에 걸친 평균 지표 점수
2. **지표 피드백**: 실패한 예시의 지표별 이유로 만든, 점수를 잃은 이유를 정확히 설명하는 진단 문자열

지표 피드백은 더 단순한 최적화기보다 나아진 핵심 부분입니다. COPRO는 점수만 기록하는 대신 다음과 같은 설명을 기록합니다.

```
[Input]: Translate "Good morning" to French
[Expected]: Bonjour
[Actual Model Output]: Good morning in French is "Bonjour." Have a nice day!
[Evaluation Reasons]:
- AnswerRelevancyMetric (Score: 0.4): Response contains unnecessary filler beyond the requested translation.
```

이 피드백은 제안 단계로 전달되어, 다음 세대의 후보가 여기에서 확인된 실패 모드를 명시적으로 겨냥하게 합니다.

#### 단계 2b: 확정

점수를 매긴 뒤 후보들을 미니배치 점수로 순위를 매깁니다. **점수가 가장 높은 후보**를 선택한 다음 `score_pareto`를 사용해 **전체 골든 데이터셋**에서 평가합니다. 이 전체 데이터셋 점수는 검증 기록 보관소에 저장됩니다.

전체 데이터셋 평균이 현재 `global_best_score`를 넘으면 그 후보를 새로운 최고 후보로 수락합니다. 모든 깊이 단계가 전체 데이터셋 점수를 기록하므로, 최종 선택에서 각 단계의 확정된 승자를 동등한 조건으로 비교할 수 있습니다.

!!! info "Info"
    COPRO는 주기적으로만이 아니라 **모든 깊이 단계**에서 가장 좋은 후보에 전체 데이터셋 검증을 실행합니다. 따라서 COPRO의 검증은 단계마다 평가가 더 많이 드는 대신 SIMBA나 MIPROv2보다 철저합니다. 좌표 상승을 신뢰할 수 있는 이유도 여기에 있습니다. 확정된 각 기준선은 미니배치로 추정한 것이 아니라 실제로 검증된 것입니다.

#### 단계 2c: 제안

마지막 깊이 단계가 아니라면 COPRO는 `breadth`개의 후보로 이루어진 다음 배치를 생성합니다. 부트스트랩과 같은 두 과정의 제안기를 사용하지만, 이번에는 전체 `history_log`를 전달합니다. 이는 이전 모든 단계에서 나온 상위 `breadth`개의 (프롬프트, 점수, metric_feedback) 삼중쌍을 정렬한, 크기가 제한된 기록입니다.

**예시: 깊이 단계 3에서 기록 로그의 모습**

| 시도 | 점수 | 지표 피드백 요약 |
| --- | --- | --- |
| P₃ᵦ | 0.81 | 예시 1/25개에서 사소한 형식 문제 |
| P₂ₐ | 0.74 | 구조화된 출력에서 JSON 스키마를 지속적으로 누락 |
| P₁ᵦ | 0.71 | 장황한 응답이 간결성 지표 실패를 유발 |
| P₂ᵦ | 0.68 | 멀티홉 질문에서 단계별 추론 부족 |
| ... | ... | ... |

제안기는 순위가 매겨진 이 기록을 보고, 점수가 가장 높은 시도의 **성공적인 특성을 보존**하면서 **실패 패턴을 명시적으로 고치는** 지침을 생성합니다(예: "previous attempts failed the JSON schema metric — add a strict output format constraint"). 따라서 이어지는 각 깊이 단계의 후보는 제로샷 부트스트랩보다 목표가 분명하고 진단에 기반합니다.

### 3단계: 최종 선택

`depth`개의 단계를 모두 마치면 COPRO는 전체 검증 기록 보관소에 **최종 점검**을 수행합니다. 확정된 모든 깊이 단계 승자 중 전체 데이터셋 평균 점수가 가장 높은 설정을 고릅니다. 이것이 `_extract_optimized_set` 단계입니다. 나중 깊이 단계가 이전 단계보다 나쁜 결과를 내더라도(미니배치 잡음 때문에 가능합니다) 항상 전역적으로 가장 좋은 검증된 프롬프트를 반환하도록 보장합니다.

**예시: 깊이 단계 4개에 걸친 좌표 상승 진행**

| 깊이 | 평가한 후보 | 최고 미니배치 점수 | 전체 데이터셋 점수 | 수락 여부 |
| --- | --- | --- | --- | --- |
| 1 | 8 (7 + 원본) | 0.68 | 0.65 | ✅ (루트) |
| 2 | 7 | 0.74 | 0.71 | ✅ |
| 3 | 7 | 0.79 | 0.76 | ✅ |
| 4 | 7 | 0.77 | 0.73 | ❌ |

이 예시에서 깊이 단계 4는 미니배치에서는 유망해 보이는 후보(0.77)를 만들어 내지만, 전체 데이터셋에서는 깊이 단계 3의 확정된 기준선(0.76)보다 성능이 낮습니다(0.73). 최종 점검은 깊이 단계 3의 결과를 최적화된 프롬프트로 올바르게 선택합니다.

## COPRO를 사용해야 하는 경우

COPRO는 다음과 같은 경우에 특히 효과적입니다.

| 시나리오 | COPRO가 도움이 되는 이유 |
| --- | --- |
| **지시의 품질이 가장 중요한 요인** | COPRO는 지시 텍스트를 다듬는 데 전적으로 집중합니다 |
| **명확한 지표 피드백이 있음** | 후보별 진단 피드백 덕분에 각 세대의 목표가 더 분명해집니다 |
| **예측할 수 있는 단조로운 개선을 원함** | 좌표 상승법은 각 개선을 확정한 다음 그 위에 쌓아 갑니다 |
| **작은 데이터셋** | 골든이 너무 많지 않으면 단계마다 전체 데이터셋을 검증하는 방식이 잘 작동합니다 |
| **빠른 수렴이 필요함** | 깊이 단계는 얕고 집중적이며, 보통 3~5단계면 충분합니다 |

## COPRO와 다른 알고리즘 비교

| 측면 | COPRO | SIMBA | GEPA | MIPROv2 |
| --- | --- | --- | --- | --- |
| **탐색 전략** | 정보에 기반한 좌표 상승 | 분산 기반 내성적 상승 | 파레토 기반 진화 | 베이지안 최적화(TPE) |
| **피드백 신호** | 후보별 점수 + 지표 피드백 | 궤적 간 점수 분산 | 실패/성공에 대한 LLM 진단 | 시행별 미니배치 점수 |
| **지시를 최적화하나?** | ✅ 예 | ✅ 예 | ✅ 예 | ✅ 예 |
| **데모를 최적화하나?** | ❌ 아니요 | ✅ 예 | ❌ 아니요 | ✅ 예 |
| **후보 생성** | 두 과정의 지침 + 다시 쓰기 | 반복마다 어려운 예시에서 | 반복마다 성찰적 변이로 | 모두 사전에(제안 단계) |
| **전체 평가 빈도** | 깊이 단계마다 | N번 반복마다 | 수락된 후보마다 | N번 시행마다 |
| **적합한 용도** | 지시에 집중한 빠른 최적화 | 일관되지 않은 모델 동작, 복잡한 작업 | 다양한 문제 유형, 다목적 | 큰 탐색 공간, 퓨샷 비중이 큰 작업 |

명확한 진단 피드백이 각 세대를 이끄는, 빠르고 목표가 분명한 지시 개선을 원한다면 **COPRO**를 선택하세요. 퓨샷 데모가 필요하지 않고 적은 수의 단계로 안정적으로 수렴하기를 원할 때 특히 적합합니다.

모델이 실행마다 일관되지 않고 최적화기가 그 비일관성에서 학습하기를 원하거나, 작업이 지시 개선과 주입된 데모 모두에서 이점을 얻는다면 **SIMBA**를 선택하세요.

작업이 다양한 문제 유형에 걸쳐 있고, 한 가지 접근 방식으로 성급하게 수렴하지 않으면서 다양한 프롬프트 전략 풀을 유지해야 한다면 **GEPA**를 선택하세요.

지시와 퓨샷 데모의 결합이 가장 중요한 요인이고 그 공간을 체계적으로 베이지안 탐색하기를 원한다면 **MIPROv2**를 선택하세요.

## 자주 묻는 질문

??? question "COPRO는 무엇이며 언제 사용해야 하나요?"
    `COPRO`(Co-operative Prompt Optimizer)는 좌표 상승법을 사용합니다. 깊이 단계마다 후보 배치를 평가하고, 가장 좋은 것을 새 기준선으로 확정하고, 점수가 매겨진 기록과 지표 피드백을 사용해 목표가 더 분명한 다음 배치를 생성합니다. 적은 수의 단계로 안정적이고 단조로운 개선을 얻는, 지시에 집중한 빠른 최적화에 사용하세요.

??? question "COPRO에서 `depth`와 `breadth`는 무엇을 제어하나요?"
    `depth`(기본값 `4`)는 좌표 상승 단계의 수이며, 각 단계는 가장 좋은 후보를 다음 단계의 기준선으로 확정합니다. `breadth`(기본값 `7`)는 단계마다 생성하고 평가하는 후보의 수입니다. `breadth`가 클수록 단계마다 프롬프트 공간을 더 많이 탐색하지만 비용이 늘어납니다.

??? question "COPRO는 퓨샷 데모를 최적화하나요?"
    아니요. COPRO는 지시 텍스트를 다듬는 데 전적으로 집중하며 데모를 주입하지 않습니다. 퓨샷 데모가 작업에 중요한 요인이라면 둘 다 데모를 최적화하는 [SIMBA](prompt-optimization-simba.md)나 [MIPROv2](prompt-optimization-miprov2.md)를 사용하세요.

??? question "COPRO는 지표 피드백을 어떻게 사용해 후보를 개선하나요?"
    COPRO는 깊이 단계마다 후보별로 점수와, 실패한 예시의 지표별 이유로 만든 진단용 지표 피드백 문자열을 모두 기록합니다. 순위가 매겨진 이 `history_log`는 `propose_from_history`를 통해 제안기에 다시 전달되므로, 다음 배치는 점수가 높은 시도의 특성을 보존하면서 알려진 실패 모드를 명시적으로 겨냥합니다.

??? question "COPRO는 전체 데이터셋 검증을 얼마나 자주 실행하나요?"
    모든 깊이 단계에서 실행합니다. COPRO는 각 단계의 가장 좋은 미니배치 후보에 대해 모든 골든으로 `score_pareto`를 실행하므로, 평가가 더 많이 드는 대신 SIMBA나 MIPROv2보다 철저하게 검증합니다. 확정된 각 기준선이 미니배치로 추정한 것이 아니라 실제로 검증된 것인 이유가 여기에 있습니다.

??? question "COPRO 실행을 재현할 수 있게 하려면 어떻게 하나요?"
    `random_state`를 `int` 시드나 `random.Random` 인스턴스로 전달하세요. 미니배치 샘플링과 후보 중복 제거에 영향을 줍니다. 기본적으로 임의의 값을 사용하므로, 반복 가능한 실행을 위해서는 고정하세요.
