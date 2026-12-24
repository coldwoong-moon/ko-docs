<!-- 원문: https://deepeval.com/docs/evaluation-eval-modes | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 평가 모드

`deepeval`에서 **평가 모드**(eval mode)는 LLM-as-a-judge 지표와 분류기를 누가 심사할지, 즉 LLM 단독으로 할지, LLM과 Jev가 함께 할지, Jev 단독으로 할지 결정합니다. Jev는 TypeSafe AI의 System One 모델입니다. 텍스트를 생성하는 대신, 범위가 정해진 질문(예/아니요, 척도 평점, 집합에서 선택지 하나)에 보정된 확률로 답합니다.

## 빠른 요약

모든 LLM-as-a-judge 지표는 단계별로 동작합니다. 심사에 필요한 테스트 케이스의 조각(답변의 진술, 답변의 주장, 에이전트가 받은 작업)을 **추출하고**, 각 조각에 대해 **결정하고**, 그 결정을 **점수**로 바꾸고, **이유**를 작성합니다. 평가 모드는 각 단계를 누가 수행할지 설정합니다.

| 평가 모드       | 추출 | 결정 | 이유                   | 필요한 것              |
| --------------- | ------- | ------ | ------------------------ | ------------------ |
| `llm`(기본값) | LLM     | LLM    | LLM                      | LLM 키         |
| `hybrid`        | LLM     | Jev    | LLM                      | LLM 키와 Jev |
| `system_one`    | 없음    | Jev    | Jev의 답변으로 구성 | Jev만           |

```mermaid
flowchart LR
    tc[Test case] --> extract[Extract]
    extract --> decide[Decide]
    decide --> score[Score]
    score --> reason[Reason]
```

`llm`에서는 각 상자가 LLM 호출입니다(방정식인 점수 제외). `hybrid`에서는 결정 상자가 Jev로 갑니다. `system_one`에서는 전체 사슬이 원시 테스트 케이스에 대한 **Jev 요청 하나**로 합쳐집니다.

## 평가 모드 설정하기

평가 모드는 지표마다 다음 순서로 결정됩니다.

1. 지표의 `eval_mode` 인수.
2. CLI나 환경으로 설정하는 `DEEPEVAL_EVAL_MODE` 설정.
3. 기본 대체값(`llm`).

CLI로 모든 지표에 설정합니다(`.env.local`에 유지하려면 `--save=dotenv`를 추가하세요).

<!-- -->

=== "Python"

    ```bash
    deepeval set-eval-mode hybrid
    deepeval set-eval-mode system_one
    deepeval set-eval-mode llm  # back to the default
    ```

=== "TypeScript"

    ```bash
    npx deepeval set-eval-mode hybrid
    npx deepeval set-eval-mode system_one
    npx deepeval set-eval-mode llm  # back to the default
    ```

<!-- -->

또는 단일 지표에 대해 재정의할 수 있으며, 이렇게 하면 한 실행에서 모드를 섞을 수 있습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics import AnswerRelevancyMetric, FaithfulnessMetric

    metrics = [
        FaithfulnessMetric(eval_mode="system_one"),
        AnswerRelevancyMetric(eval_mode="llm"),
    ]
    ```

=== "TypeScript"

    ```typescript
    import { AnswerRelevancyMetric, FaithfulnessMetric } from "deepeval/metrics";

    const metrics = [
      new FaithfulnessMetric({ evalMode: "system_one" }),
      new AnswerRelevancyMetric({ evalMode: "llm" }),
    ];
    ```

<!-- -->

=== "Python"

    !!! caution "Caution"
        [분류기](classifiers-introduction.md)에는 `hybrid` 모드가 없습니다. `deepeval set-eval-mode hybrid`에서는 `llm`으로 실행됩니다.

<!-- -->

`hybrid`와 `system_one`에는 TypeSafe AI 키가 필요합니다. [Jev 설정하기](https://deepeval.com/integrations/decision-models/typesafe-ai#setting-up-your-api-key)를 참고하세요. Jev를 지원하는 모든 지표는 Jev 모델을 선택하는 `system_one_model` 인수도 받으며, 기본값은 `jev-latest`입니다.

<!-- -->

=== "Python"

    `system_one_model`로 `OpenAIDecisionModel`을 전달해 Jev 대신 OpenAI의 Decisions API로 이런 결정을 내릴 수도 있습니다. [결정 모델로서의 OpenAI](../integrations/decision-models/openai.md)를 참고하세요.

=== "TypeScript"

    TypeScript SDK는 선택적 피어 의존성인 TypeSafe AI의 공식 클라이언트를 통해 Jev와 통신합니다. `deepeval`과 함께 설치한 다음 키를 구성하세요.

    ```bash
    npm install @typesafe-ai/sdk
    npx deepeval set-typesafe --prompt-api-key
    ```

<!-- -->

### LLM-as-a-judge

기본값인 `llm`에서는 **[LLM 심사자](metrics-introduction.md#configure-llm-judges)가 모든 단계를 실행합니다**. 테스트 케이스에서 심사할 것을 추출하고, 각 항목에 대한 판정을 내리고, 결과 점수를 설명합니다.

아래 다이어그램은 전형적인 추출 후 결정 지표를 보여 줍니다. 모든 지표가 정확히 이 알고리즘을 따르는 것은 아니므로(일부는 한 단계로 결정하고, 다른 일부는 루브릭으로 점수를 매깁니다), 모든 지표의 명세가 아니라 LLM이 어디에 관여하는지 보여 주는 그림으로 이해하세요.

```mermaid
sequenceDiagram
    participant Metric
    participant LLM

    Metric->>LLM: Extract claims, statements, ...
    LLM-->>Metric: Extracted items
    Metric->>LLM: Decide a verdict per item
    LLM-->>Metric: Verdicts
    Metric->>Metric: Compute score
    Metric->>LLM: Write the reason
    LLM-->>Metric: Reason
```

### 하이브리드

`hybrid`에서는 LLM이 추출하고 이유를 작성하며, **그 사이의 모든 결정은 Jev가 내립니다**. 그런 다음 지표의 방정식이 `llm`에서와 같은 방식으로 Jev의 결정을 점수로 바꾸므로, 두 모드는 같은 척도로 점수를 매깁니다.

```mermaid
sequenceDiagram
    participant Metric
    participant LLM
    participant Jev

    Metric->>LLM: Extract claims, statements, ...
    LLM-->>Metric: Extracted items
    Metric->>Jev: One question per item, in one request
    Jev-->>Metric: P(yes) or a rating per question
    Metric->>Metric: Map to verdicts, compute score
    Metric->>LLM: Write the reason
    LLM-->>Metric: Reason
```

결정은 세 가지 형태 중 하나를 취합니다.

- **항목별 판정**(주장, 진술, 의견 등): 항목마다 예/아니요 질문 하나.
- **단일 판정**(턴별, 대화 창별 등): 예/아니요 질문 하나.
- **등급 점수**(작업 완료, 단계 효율성 등): LLM 루브릭의 수준에 대한 평점 질문 하나이며 `0`에서 `1`로 매핑됩니다. 지표가 점수와 이유를 같은 단계에서 작성하는 경우, 이유에는 Jev의 점수와 신뢰도가 보고됩니다.

예/아니요 답변은 $P(\text{yes})$에 임곗값을 적용해 판정이 됩니다.

| 판정 선택지             | `yes`           | `borderline`     | `no`            |
| --------------------------- | --------------- | ---------------- | --------------- |
| `yes` / `no`                | `P(yes) >= 0.5` | 사용하지 않음         | `P(yes) < 0.5`  |
| `yes` / `borderline` / `no` | `P(yes) > 0.65` | `0.35`에서 `0.65` | `P(yes) < 0.35` |

!!! tip "Tip"
    실행 도중 Jev 호출이 실패하면(속도 제한, 너무 큰 테스트 케이스, 네트워크 오류) LLM이 대신 그 결정을 내립니다. 거부된 키처럼 재시도해도 나아지지 않는 실패의 경우, 해당 측정의 나머지는 계속 LLM이 처리합니다. 무엇이 왜 대체되었는지 확인하세요.

    <!-- -->

    === "Python"

        ```python
        metric.measure(test_case)
        print(metric.system_one_fallback_reason)  # None when Jev made every decision
        ```

        TypeSafe AI 키나 SDK가 없으면 지표를 만들 때 실패합니다.

    === "TypeScript"

        ```typescript
        await metric.measure(testCase);
        console.log(metric.systemOneFallbackReason); // undefined when Jev made every decision
        ```

        TypeSafe AI 키가 없으면 지표를 만들 때 실패합니다. `@typesafe-ai/sdk`가 없으면 첫 Jev 호출에서 실패하며, `hybrid`에서는 다른 실패와 마찬가지로 그 호출이 LLM으로 대체됩니다.

    <!-- -->

### Jev-as-a-judge

`system_one`에서는 **Jev가 요청 하나로 전체 지표를 실행합니다**. LLM을 만들거나 호출하지 않으므로 LLM API 키가 필요하지 않습니다.

```mermaid
sequenceDiagram
    participant Metric
    participant Jev

    Metric->>Jev: Raw test case + the metric's questions
    Jev-->>Metric: An answer per question
    Metric->>Metric: Weighted mean, reason from the answers
```

추출 단계가 없습니다. 대신 각 지표는 원시 테스트 케이스(에이전트 지표의 경우 추적 포함)에 대한 소수의 범위가 정해진 질문(예/아니요, 평점, 선택)으로 정의됩니다. 모든 지표의 페이지는 "어떻게 계산하나요?"의 **"Jev-as-a-judge"** 아래에 질문을 나열합니다.

각 답변은 $[0, 1]$로 매핑되며, 점수는 그 가중 평균입니다.

$$\text{score} = \frac{\displaystyle\sum_i w_i \, v_i}{\displaystyle\sum_i w_i}$$

이유는 생성하는 것이 아니라 같은 답변으로 구성하므로, 같은 답변은 항상 같은 이유를 만들어 냅니다.

!!! caution "Caution"
    이 모드에서는 아무것도 LLM으로 대체되지 않습니다.

    - **너무 큰 테스트 케이스**(테스트 케이스와 질문을 합쳐 32k 토큰 초과, 또는 전체 요청이 64k 초과): 보내기 전에 잡아내며, 지표를 다시 `llm`으로 바꾸라고 알리는 오류를 발생시킵니다.
    - **그 밖의 Jev 오류**(재시도 후의 속도 제한, 거부된 키, 네트워크 오류): 있는 그대로 발생합니다.
    - **멀티모달 테스트 케이스**: Jev는 텍스트를 평가하므로 처음부터 예외가 발생합니다.

!!! info "Info"
    서로 다른 평가 모드의 점수는 같은 숫자가 아닙니다. `system_one` 점수는 LLM 사슬의 방정식이 아니라 Jev의 답변에서 나옵니다. 실행을 비교할 때는 지표를 하나의 평가 모드로 유지하세요.

## 신뢰도 점수

`hybrid`나 `system_one`에서 Jev가 심사한 모든 지표는 `metric.confidence`를 보고합니다. 이는 해당 측정에 대한 Jev의 답변 중 **가장 덜 확정적인** 것으로, `0`(동전 던지기)에서 `1`(확실함) 사이입니다. 애매한 질문이 하나만 있어도 점수를 다시 살펴볼 가치가 있으므로, 평균이 아니라 최솟값을 보고합니다.

<!-- -->

=== "Python"

    ```python
    metric.measure(test_case)
    if metric.confidence is not None and metric.confidence < 0.5:
        print("Jev was unsure:", metric.reason)
    ```

=== "TypeScript"

    ```typescript
    await metric.measure(testCase);
    if (metric.confidence != null && metric.confidence < 0.5) {
      console.log("Jev was unsure:", metric.reason);
    }
    ```

<!-- -->

평점과 선택에는 Jev가 보고하는 신뢰도가 붙습니다. 예/아니요 답변의 신뢰도는 $|2p - 1|$이며, 이는 결과가 두 가지일 때 Jev의 공식이 환원되는 값입니다. 신뢰도는 Jev가 맞았는지가 아니라 얼마나 확정적이었는지를 측정하며, 점수를 바꾸지 않습니다. `llm`에서는 `None`(TypeScript: `undefined`)입니다.

## 어떤 지표가 어떤 모드를 지원하나요

각 지표의 페이지에는 지원하는 평가 모드와 각 모드에서의 동작이 나와 있습니다. 예를 들면 다음과 같습니다.

- [`GEval`](metrics-llm-evals.md): 항상 `llm`으로 실행됩니다.
- [`JevEval`](metrics-jev-eval.md): 평가 모드와 관계없이 항상 Jev가 심사합니다.
- [`DAGMetric`](metrics-dag.md): Jev가 판정 노드를 결정하며, 작업 노드에 LLM이 필요하므로 `system_one`은 `hybrid`로 실행됩니다.
- [`FaithfulnessMetric`](metrics-faithfulness.md): 세 모드를 모두 지원합니다.
- [`TaskCompletionMetric`](metrics-task-completion.md): 세 모드를 모두 지원하며, `hybrid`에서는 Jev가 등급 점수를 매깁니다.

!!! info "Info"
    모든 지표가 LLM이나 Jev를 심사자로 사용하는 것은 아니므로, 그런 지표에는 평가 모드가 적용되지 않습니다. [오디오 무결성](metrics-audio-integrity.md) 같은 음성 지표가 한 예입니다. (TypeScript: [정확한 일치](metrics-exact-match.md) 같은 결정론적 지표가 한 예입니다.)

## 비용

지표의 `evaluation_cost`는 심사자가 청구하는 금액의 합이므로 평가 모드에 따라 달라집니다.

| 평가 모드    | 포함되는 비용                                                                               |
| ------------ | ------------------------------------------------------------------------------------------- |
| `llm`        | 추출, 결정, 이유 작성을 위한 LLM 토큰                                  |
| `hybrid`     | 추출과 이유 작성을 위한 LLM 토큰과 결정을 위한 Jev의 입력 토큰 |
| `system_one` | Jev의 입력 토큰만                                                                     |

Jev는 출력 토큰이 아니라 입력 토큰에 대해서만 요금을 청구합니다. [사용자 지정 모델](../guides/guides-using-custom-llms.md)처럼 LLM의 가격을 알 수 없으면 `llm`과 `hybrid`에서 `evaluation_cost`는 `None`입니다. (TypeScript: LLM의 가격을 알 수 없으면 `llm`과 `hybrid`에서 `evaluationCost`는 `undefined`입니다.)
