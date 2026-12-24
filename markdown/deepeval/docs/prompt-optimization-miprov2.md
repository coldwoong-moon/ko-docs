<!-- 원문: https://deepeval.com/docs/prompt-optimization-miprov2 | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# MIPROv2

**MIPROv2(Multiprompt Instruction PRoposal Optimizer Version 2)**는 DSPy 논문 [Optimizing Instructions and Demonstrations for Multi-Stage Language Model Programs](https://arxiv.org/pdf/2406.11695)를 응용한 `deepeval`의 프롬프트 최적화 알고리즘입니다. 지능적인 지시 제안과 퓨샷 데모 부트스트래핑을 결합하고, 베이지안 최적화를 사용해 최적의 프롬프트 설정을 찾습니다.

핵심 통찰은 **지시**(LLM이 해야 할 일)와 **데모**(퓨샷 예시)가 모두 성능에 큰 영향을 주며, 최적의 조합을 찾으려면 수동 조정이 아니라 체계적인 탐색이 필요하다는 것입니다.

!!! info "Info"
    MIPROv2에는 베이지안 최적화를 위한 `optuna` 패키지가 필요합니다. 다음과 같이 설치하세요.

    ```bash
    pip install optuna
    ```

## MIPROv2로 프롬프트 최적화하기

MIPROv2로 프롬프트를 최적화하려면 `optimize()` 메서드에 `MIPROV2` 알고리즘 인스턴스를 제공하기만 하면 됩니다.

```python
from deepeval.metrics import AnswerRelevancyMetric
from deepeval.prompt import Prompt
from deepeval.optimizer import PromptOptimizer
from deepeval.optimizer.algorithms import MIPROV2

prompt = Prompt(text_template="You are a helpful assistant - now answer this. {input}")

def model_callback(prompt: Prompt, golden) -> str:
    prompt_to_llm = prompt.interpolate(input=golden.input)
    return your_llm(prompt_to_llm)

optimizer = PromptOptimizer(
    algorithm=MIPROV2(), # Provide MIPROv2 here as the algorithm
    model_callback=model_callback,
    metrics=[AnswerRelevancyMetric()],
)

optimized_prompt = optimizer.optimize(prompt=prompt, goldens=goldens)
```

완료 ✅. 방금 `MIPROv2`를 사용해 프롬프트 최적화를 실행했습니다.

## MIPROv2 사용자 지정하기

`MIPROV2` 생성자에 매개변수를 직접 전달해 MIPROv2의 동작을 사용자 지정할 수 있습니다.

```python
from deepeval.optimizer.algorithms import MIPROV2

miprov2 = MIPROV2(
    num_candidates=10,
    num_trials=30,
    minibatch_size=25,
    max_bootstrapped_demonstrations=4,
    max_labeled_demonstrations=4,
    num_demonstration_sets=5,
    random_state=42,
)
```

`MIPROV2` 인스턴스를 만들 때 선택적 매개변수는 **8개**입니다.

- [선택 사항] `num_candidates`: 제안 단계에서 생성할 다양한 지시 후보의 수입니다. 기본값은 `10`입니다.
- [선택 사항] `num_trials`: 실행할 베이지안 최적화 시행의 수입니다. 시행마다 서로 다른 (instruction, demo_set) 조합을 평가합니다. 기본값은 `30`입니다.
- [선택 사항] `minibatch_size`: 평가를 위해 시행마다 샘플링하는 골든의 수입니다. 배치가 클수록 점수를 더 신뢰할 수 있지만 비용이 늘어납니다. 기본값은 `25`입니다.
- [선택 사항] `minibatch_full_eval_steps`: N번 시행할 때마다 모든 골든으로 전체 평가를 실행합니다. 주기적으로 정확한 점수 추정치를 제공합니다. 기본값은 `10`입니다.
- [선택 사항] `max_bootstrapped_demonstrations`: 데모 세트당 부트스트랩된 데모(검증을 통과한 모델 생성 출력)의 최대 수입니다. 기본값은 `4`입니다.
- [선택 사항] `max_labeled_demonstrations`: 데모 세트당 레이블이 있는 데모(골든의 `expected_output`에서 가져옴)의 최대 수입니다. 기본값은 `4`입니다.
- [선택 사항] `num_demonstration_sets`: 만들 서로 다른 데모 세트 설정의 수입니다. 세트가 많을수록 최적화기가 탐색할 다양성이 커집니다. 기본값은 `5`입니다.
- [선택 사항] `random_state`: 재현성을 제어합니다. `int` 시드나 `random.Random` 인스턴스를 전달할 수 있습니다. 후보 생성, 데모 부트스트래핑, 미니배치 샘플링, TPE 샘플링에 영향을 줍니다.

## MIPROv2는 어떻게 작동하나요?

```mermaid
sequenceDiagram
    participant User as User / Prompt
    participant MIPRO as MIPROv2 Engine
    participant Proposer as InstructionProposer
    participant Bootstrapper as DemonstrationBootstrapper
    participant Optuna as TPESampler
    participant Scorer as Scorer

    activate MIPRO
    User->>MIPRO: Start optimization
    MIPRO->>MIPRO: Initialize proposer + bootstrapper
    MIPRO->>Proposer: propose(Prompt, goldens, num_candidates)
    activate Proposer
    Proposer-->>MIPRO: Instruction candidates (includes baseline)
    deactivate Proposer

    MIPRO->>Bootstrapper: bootstrap(Prompt, goldens)
    activate Bootstrapper
    Bootstrapper-->>MIPRO: Demonstration sets (includes 0-shot)
    deactivate Bootstrapper

    MIPRO->>Optuna: create_study(direction='maximize')

    loop Trials 1..num_trials
        MIPRO->>Optuna: suggest(instr_idx, demo_idx)
        Optuna-->>MIPRO: Selected Configuration Indices

        MIPRO->>MIPRO: Build config + sample minibatch
        MIPRO->>Scorer: score_minibatch(config, minibatch)
        activate Scorer
        Scorer-->>MIPRO: Minibatch Score
        deactivate Scorer
        MIPRO->>Optuna: tell(trial, score)

        alt Full eval step or final trial
            MIPRO->>MIPRO: Read study.best_trial and build config
            MIPRO->>Scorer: score_pareto(best_config, goldens)
            activate Scorer
            Scorer-->>MIPRO: Full Validation Scores
            deactivate Scorer
            MIPRO->>MIPRO: Update archive and running best
        end
    end

    MIPRO->>MIPRO: Pick best full-evaluated config (fallback if needed)
    MIPRO-->>User: Optimized Prompt + OptimizationReport
    deactivate MIPRO
```

MIPROv2는 **두 단계**로 작동합니다. 탐색 공간을 만드는 **제안 단계**와, 베이지안 최적화로 그 공간을 탐색하는 **최적화 단계**입니다.

변이를 통해 프롬프트를 반복해서 진화시키는 GEPA와 달리, MIPROv2는 모든 지시 후보를 한 번에 생성한 다음 (지시, 데모) 조합의 공간을 지능적으로 탐색합니다.

```mermaid
flowchart TD
    subgraph MIPROv2 [MIPROv2: Bayesian Joint Search]
        AA[Initialize Prompt & Goldens] --> BB[Propose Diverse Candidates & Bootstrap Demos]
        BB --> CC[Sample TPE Parameters Instruction x Demo]
        CC --> DD[Evaluate Minibatch Score]
        DD --> EE{Periodic Full Eval?}
        EE -- Yes --> FF[Test on Full Dataset]
        EE -- No --> CC
        FF --> GG[Update Pareto Score Archive]
        GG --> CC
    end
```

### 1단계: 제안

제안 단계는 시작할 때 한 번 실행되며 두 단계로 이루어집니다.

1. **지시 제안**: 다양한 지시 후보를 생성합니다(기준선 + 변형)
2. **데모 부트스트래핑**: 골든에서 여러 데모 세트를 만듭니다

#### 단계 1a: 지시 제안

지시 제안기는 원본 프롬프트에서 시작한 다음, 다양성을 장려하기 위해 서로 다른 "팁"과 함께 변형을 생성하도록 최적화기 LLM에 요청합니다.

| 팁 예시 | 효과 |
| --- | --- |
| "Be concise and direct" | 더 짧고 초점이 분명한 지시를 생성합니다 |
| "Use step-by-step reasoning" | 사고의 사슬을 강조하는 지시를 생성합니다 |
| "Focus on clarity and precision" | 명시적이고 모호하지 않은 지시를 생성합니다 |
| "Consider edge cases and exceptions" | 견고하고 방어적인 지시를 생성합니다 |

원본 프롬프트는 항상 후보 `0`(기준선)으로 유지되므로, 최적화는 언제든 원본으로 되돌아갈 수 있습니다.

#### 단계 1b: 데모 부트스트래핑

부트스트래퍼는 후보 퓨샷 데모 묶음 세트를 만듭니다. 다음을 수행합니다.

- 현재 프롬프트를 실행하고 모든 지표를 통과한 출력만 남겨 **부트스트랩된 데모**를 수집합니다
- `expected_output`/`expected_outcome`에서 **레이블이 있는 데모**를 수집합니다
- 이 풀들에서 `num_demonstration_sets`개의 혼합 세트를 만듭니다

**0샷 옵션**(빈 데모 세트)이 항상 포함되므로, 최적화기는 데모가 도움이 되는지 해가 되는지 테스트할 수 있습니다.

!!! tip "Tip"
    데모 부트스트래핑은 작업이 예시에서 이점을 얻을 때 특히 강력합니다. 복잡한 추론이나 형식 지정 작업에서는 적절한 퓨샷 데모가 성능을 극적으로 높일 수 있습니다.

### 2단계: 베이지안 최적화

제안이 끝나면 MIPROv2는 **Optuna TPE**를 사용해 `(instruction_idx, demonstration_set_idx)` 조합을 탐색합니다.

#### 베이지안 최적화란?

베이지안 최적화는 평가 비용이 큰 함수의 최댓값을 찾는, 샘플 효율적인 전략입니다. 모든 조합을 빠짐없이 테스트하는 대신 다음과 같이 합니다.

1. 관찰한 시행을 바탕으로 목적 함수의 **대리 모델을 만듭니다**
2. **대리 모델을 사용해** 아직 시도하지 않은 조합 중 가장 유망한 것을 예측합니다
3. **가장 유망한 조합을 평가**하고 대리 모델을 갱신합니다
4. 예산(`num_trials`)이 소진될 때까지 **반복합니다**

!!! info "Info"
    **TPE(Tree-structured Parzen Estimator)**는 Optuna의 기본 샘플러입니다. 각 매개변수 값에 대해 좋은 결과와 나쁜 결과의 확률을 모델링하고, 지금까지 본 최고 결과를 개선할 가능성이 높은 설정을 샘플링합니다.

#### 시행 평가

각 최적화 시행은 다음을 수행합니다.

1. (TPE의 안내에 따라) 지시와 데모 세트 인덱스를 **샘플링**합니다
2. 그 지시와 데모 세트를 결합해 프롬프트 설정을 **만듭니다**
3. 확률적 미니배치에서 **점수를 매깁니다**(`score_minibatch`)
4. 시행 점수를 Optuna에 다시 **보고합니다**(`study.tell`)

미니배치 채점은 빠르지만 잡음이 있습니다. `minibatch_full_eval_steps`번 시행할 때마다(그리고 마지막 시행에서는 항상) MIPROv2는 Optuna의 현재 최고 시행에 전체 데이터셋 채점(`score_pareto`)을 실행하고 그 실제 검증 점수를 저장합니다.

#### 예시: 시행의 진행

`num_candidates=5`, `num_demonstration_sets=4`인 일반적인 최적화는 다음과 같을 수 있습니다.

| 시행 | 지시 | 데모 세트 | 점수 | 비고 |
| --- | --- | --- | --- | --- |
| 1 | 0 (원본) | 0 (0샷) | 0.65 | 기준선 |
| 2 | 2 | 3 | 0.72 | 초기 탐색 |
| 3 | 4 | 1 | 0.68 | 다른 조합 시도 |
| 4 | 2 | 3 | 0.74 | TPE가 유망한 영역으로 돌아옴 |
| 5 | 2 | 2 | 0.71 | 근처 탐색 |
| ... | ... | ... | ... | ... |
| 20 | 2 | 3 | **0.78** | 최고의 조합 발견 |

TPE가 대안을 계속 탐색하면서도 유망한 조합(지시 2, 데모 세트 3)을 다시 방문하는 경향이 있다는 점에 주목하세요.

### 최종 선택

모든 시행이 끝나면 다음을 수행합니다.

1. **전체 평가 기록 보관소**(`pareto_score_table`)를 **훑어** 전체 데이터셋 평균 점수가 가장 높은 것을 고릅니다
2. 필요하면 지금까지의 최고 설정으로 **대체합니다**
3. 데모가 인라인으로 렌더링된, 승리한 설정의 프롬프트를 **반환합니다**

반환된 프롬프트에는 최고의 지시와 최고의 데모가 모두 들어 있어 운영 환경에서 바로 사용할 수 있습니다.

## MIPROv2를 사용해야 하는 경우

MIPROv2는 다음과 같은 경우에 특히 효과적입니다.

| 시나리오 | MIPROv2가 도움이 되는 이유 |
| --- | --- |
| **퓨샷 예시가 중요함** | MIPROv2는 지시와 데모를 함께 최적화합니다 |
| **큰 탐색 공간** | 베이지안 최적화는 많은 조합을 효율적으로 탐색합니다 |
| **비용이 큰 평가** | 미니배치 샘플링은 신호를 유지하면서 비용을 줄입니다 |
| **재현성이 필요함** | 고정된 랜덤 시드는 동일한 결과를 냅니다 |

## MIPROv2와 GEPA 비교

| 측면 | MIPROv2 | GEPA |
| --- | --- | --- |
| **탐색 전략** | 베이지안 최적화(TPE) | 파레토 기반 진화 |
| **후보 생성** | 모두 사전에(제안 단계) | 반복적인 변이 |
| **퓨샷 데모** | 함께 최적화 | 포함하지 않음 |
| **다양성 메커니즘** | 다양한 팁 + 여러 데모 세트 | 파레토 프런티어 샘플링 |
| **적합한 용도** | 예시가 도움이 되는 작업 | 문제 유형이 다양한 작업 |

퓨샷 데모가 작업에 중요하거나, 효율적으로 탐색할 큰 후보 공간이 있다면 **MIPROv2**를 선택하세요.

여러 문제 유형에 걸쳐 다양성을 유지해야 하거나, 작업이 퓨샷 예시에서 이점을 얻지 못한다면 **GEPA**를 선택하세요.

## 자주 묻는 질문

??? question "MIPROv2는 무엇이며 언제 사용해야 하나요?"
    `MIPROv2`는 프롬프트의 지시와 퓨샷 데모를 함께 최적화하며, 베이지안 최적화를 사용해 (지시, 데모 세트) 조합의 공간을 탐색합니다. 퓨샷 예시가 작업에 중요하거나, 효율적으로 탐색하고 싶은 큰 후보 공간이 있을 때 사용하세요.

??? question "MIPROv2를 실행하려면 무엇을 설치해야 하나요?"
    MIPROv2에는 베이지안 최적화를 위한 `optuna` 패키지가 필요합니다. `MIPROV2` 인스턴스를 만들기 전에 `pip install optuna`로 설치하세요.

??? question "MIPROv2는 GEPA와 어떻게 다른가요?"
    변이를 통해 프롬프트를 반복해서 진화시키고 데모는 건드리지 않는 [GEPA](prompt-optimization-gepa.md)와 달리, `MIPROV2`는 제안 단계에서 모든 지시 후보를 미리 생성한 다음 TPE로 (지시, 데모) 조합을 탐색합니다. MIPROv2는 퓨샷 데모를 함께 최적화하고, GEPA는 파레토 프런티어를 통한 지시의 다양성에 집중합니다.

??? question "부트스트랩된 데모와 레이블이 있는 데모의 차이는 무엇인가요?"
    부트스트랩된 데모는 모든 지표를 통과한 모델 생성 출력이며 `max_bootstrapped_demonstrations`(기본값 `4`)로 상한이 정해집니다. 레이블이 있는 데모는 [골든](evaluation-datasets.md#what-are-goldens)의 `expected_output`에서 가져오며 `max_labeled_demonstrations`(기본값 `4`)로 상한이 정해집니다. MIPROv2는 둘을 섞어 `num_demonstration_sets`개의 세트를 만들고 항상 0샷 옵션을 포함합니다.

??? question "MIPROv2 실행 비용은 어떻게 제어하나요?"
    주요 조절 수단은 최적화 예산을 정하는 `num_trials`(기본값 `30`), 시행당 비용과 신뢰도를 맞바꾸는 `minibatch_size`(기본값 `25`), 전체 데이터셋 평가의 실행 빈도를 제어하는 `minibatch_full_eval_steps`(기본값 `10`)입니다. 신호가 약해지는 대신 비용을 줄이려면 이 값들을 낮추세요.

??? question "MIPROv2 결과를 재현할 수 있게 하려면 어떻게 하나요?"
    `random_state`를 `int` 시드나 `random.Random` 인스턴스로 전달하세요. 후보 생성, 데모 부트스트래핑, 미니배치 샘플링, TPE 샘플링에 영향을 주므로 고정된 시드는 동일한 결과를 냅니다.
