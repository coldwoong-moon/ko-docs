<!-- 원문: https://deepeval.com/docs/metrics-conversational-dag | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 대화형 DAG

`Jev` `Multi-turn` `Custom`

`deepeval`의 대화형 심층 비순환 그래프(DAG) 지표는 현재 LLM-as-a-judge의 도움을 받아 멀티턴 평가를 위한 결정론적 결정 트리를 쉽게 만들 수 있는 가장 다재다능한 사용자 지정 지표입니다.

`ConversationalDAGMetric`은 복잡한 기준을 초점이 분명한 결정으로 나누고 그 결과를 직접 정의한 점수에 매핑함으로써, [`ConversationalGEval`](metrics-llm-evals.md)보다 채점을 더 결정론적으로 제어할 수 있게 합니다. `ConversationalDAGMetric` 안에서 `ConversationalGEval`이나 `deepeval`의 다른 멀티턴 지표를 사용할 수도 있습니다.

!!! tip "Tip"
    처음부터 끝까지 대화형 DAG를 만드는 전체 안내는 [DAG 지표 만들기 안내서의 멀티턴 단계별 안내](../guides/guides-dag-metric.md#multi-turn-walkthrough)를 참고하세요.

??? note "대화형 DAG와 G-Eval 중 무엇을 사용해야 하나요?"

    두 지표 모두 LLM 심사자를 사용하지만 제어 수준이 다릅니다.

    |                                | `ConversationalDAGMetric`                                          | `ConversationalGEval`                               |
    | ------------------------------ | ------------------------------------------------------------------ | --------------------------------------------------- |
    | **루브릭 구조**           | 명시적인 작업, 분기, 결과                             | 하나의 총체적 기준 또는 단계의 시퀀스         |
    | **점수 할당**           | 사용자가 종료 결과에 점수를 할당                             | 평가 모델이 점수를 생성            |
    | **가장 알맞은 경우**                   | 조건부 규칙, 관문, 알려진 채점 경로                  | 열거하기 어려운 주관적 품질   |
    | **설정**                      | 더 복잡함. 노드를 정의하고 연결해야 함                  | 더 간단함. 기준이나 평가 단계가 필요함      |
    | **평가 모델 호출**     | 그래프가 실행되면서 초점이 분명한 호출이 하나 이상                    | 단일 지표 워크플로                            |
    | **점수 매핑에 대한 제어** | 높음                                                               | 더 낮음                                               |
    | **결정의 가변성**       | 분기 결정은 여전히 LLM 기반이지만 점수 매핑은 제어됨 | 정성적 판단과 점수를 모두 심사 |

    "사용자가 만족하지 않았으면 즉시 실패시키고, 그렇지 않으면 계속해서 어조를 평가한다"처럼 루브릭을 규칙으로 표현할 수 있을 때 대화형 DAG를 사용하세요. 대화에 대한 총체적 판단 하나로 충분하다면 `ConversationalGEval`을 사용하세요.

## 필수 인수

`ConversationalDAGMetric`을 사용하려면 다음을 포함해 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 만드세요.

- `turns`

평가 기준이 `retrieval_context`와 `tools_called` 같은 매개변수에 의존한다면 `turns`에 이런 추가 인수도 제공해야 합니다.

## 사용법

먼저 [평가 모드](evaluation-eval-modes.md)를 설정합니다.

<!-- -->

=== "Python"

    ```bash
    deepeval set-eval-mode llm         # LLM-as-a-judge (default)
    deepeval set-eval-mode hybrid      # LLM extracts, Jev decides
    deepeval set-eval-mode system_one  # Jev-as-a-judge, no LLM
    ```

=== "TypeScript"

    ```bash
    npx deepeval set-eval-mode llm         # LLM-as-a-judge (default)
    npx deepeval set-eval-mode hybrid      # LLM extracts, Jev decides
    npx deepeval set-eval-mode system_one  # Jev-as-a-judge, no LLM
    ```

<!-- -->

사용할 수 있는 노드를 위에서 아래로 사용해 평가 궤적을 정의하는 방향 비순환 그래프를 만들고 `ConversationalDAGMetric`에 전달하기만 하면 됩니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics.conversational_dag import ConversationalBinaryJudgementNode
    from deepeval.test_case import ConversationalTestCase, Turn, MultiTurnParams
    from deepeval.metrics import ConversationalDAGMetric
    from deepeval.metrics.dag import DeepAcyclicGraph
    from deepeval import evaluate

    satisfaction = ConversationalBinaryJudgementNode(
        criteria="Do the assistant's replies satisfy the user's questions?",
        evaluation_params=[MultiTurnParams.ROLE, MultiTurnParams.CONTENT],
    )
    satisfaction.add_verdict(verdict=True, score=10)
    satisfaction.add_verdict(verdict=False, score=0)

    metric = ConversationalDAGMetric(
        name="User Satisfaction",
        dag=DeepAcyclicGraph(root_nodes=[satisfaction]),
    )

    test_case = ConversationalTestCase(
        turns=[
            Turn(role="user", content="What's the weather in Paris?"),
            Turn(role="assistant", content="Sunny and 24°C today."),
        ]
    )

    evaluate(test_cases=[test_case], metrics=[metric])
    ```

=== "TypeScript"

    ```typescript
    import {
      ConversationalBinaryJudgementNode,
      ConversationalDAGMetric,
      DeepAcyclicGraph,
    } from "deepeval/metrics";
    import {
      ConversationalTestCase,
      Turn,
      MultiTurnParams,
    } from "deepeval/test-case";
    import { evaluate } from "deepeval";

    const satisfaction = new ConversationalBinaryJudgementNode({
      criteria: "Do the assistant's replies satisfy the user's questions?",
      evaluationParams: [MultiTurnParams.ROLE, MultiTurnParams.CONTENT],
    });
    satisfaction.addVerdict(true, { score: 10 });
    satisfaction.addVerdict(false, { score: 0 });

    const metric = new ConversationalDAGMetric({
      name: "User Satisfaction",
      dag: new DeepAcyclicGraph({ rootNodes: [satisfaction] }),
    });

    const testCase = new ConversationalTestCase({
      turns: [
        new Turn({ role: "user", content: "What's the weather in Paris?" }),
        new Turn({ role: "assistant", content: "Sunny and 24°C today." }),
      ],
    });

    await evaluate([testCase], [metric]);
    ```

<!-- -->

=== "Python"

    `ConversationalDAGMetric`을 만들 때는 필수 매개변수 **2개**와 선택적 매개변수 **8개**가 있습니다.

    - `name`: 지표의 이름을 나타내는 문자열입니다.
    - `dag`: 실행할 `DeepAcyclicGraph`입니다.
    - [선택 사항] `threshold`: 최소 통과 점수입니다. 지표를 [점수 전용 모드](metrics-introduction.md#metric-thresholds)로 실행하려면 `None`으로 설정할 수도 있습니다. 기본값은 `0.5`입니다.
    - [선택 사항] `model`: OpenAI 모델 이름 또는 `DeepEvalBaseLLM` 타입의 [사용자 지정 평가 모델](metrics-introduction.md#configure-llm-judges)입니다. 기본값은 `gpt-5.4`입니다.
    - [선택 사항] `include_reason`: 최종 점수에 대한 이유를 생성할지 여부입니다. 기본값은 `True`입니다.
    - [선택 사항] `strict_mode`: `True`이면 임곗값을 `1`로 설정합니다. 기본값은 `False`입니다.
    - (Python) [선택 사항] `async_mode`: `measure()`가 그래프를 비동기로 실행할지 여부입니다. 기본값은 `True`입니다.
    - [선택 사항] `verbose_mode`: 점수를 계산하는 데 사용한 노드와 결과를 출력할지 여부입니다. 기본값은 `False`입니다.
    - [선택 사항] `flaky`: `True`로 설정하면 [지표를 불안정으로 표시](metrics-introduction.md#flaky-metrics)하는 불리언입니다. 기본값은 `False`입니다.
    - [선택 사항] `system_one_model`: 사용할 Jev 모델이며, 문자열 또는 `DeepEvalBaseSystemOneModel`입니다. `hybrid` 또는 `system_one` `eval_mode`에서만 사용됩니다. 기본값은 `jev-latest`입니다.
    - [선택 사항] `eval_mode`: `llm`, `hybrid`, `system_one` 중 하나이며, LLM과 Jev 중 누가 판정 노드를 결정할지 선택합니다. `system_one`은 `hybrid`로 실행됩니다. 기본값은 구성된 [평가 모드](evaluation-eval-modes.md)입니다(설정하지 않으면 `llm`).

=== "TypeScript"

    `ConversationalDAGMetric`을 만들 때는 필수 매개변수 **2개**와 선택적 매개변수 **8개**가 있습니다.

    - `name`: 지표의 이름을 나타내는 문자열입니다.
    - `dag`: 실행할 `DeepAcyclicGraph`입니다.
    - [선택 사항] `threshold`: 최소 통과 점수입니다. 기본값은 `0.5`입니다.
    - [선택 사항] `model`: OpenAI 모델 이름 또는 `DeepEvalBaseLLM` 타입의 [사용자 지정 평가 모델](metrics-introduction.md#configure-llm-judges)입니다. 기본값은 `gpt-5.4`입니다.
    - [선택 사항] `includeReason`: 최종 점수에 대한 이유를 생성할지 여부입니다. 기본값은 `true`입니다.
    - [선택 사항] `strictMode`: `true`이면 임곗값을 `1`로 설정합니다. 기본값은 `false`입니다.
    - [선택 사항] `verboseMode`: 점수를 계산하는 데 사용한 노드와 결과를 출력할지 여부입니다. 기본값은 `false`입니다.
    - [선택 사항] `showIndicator`: 그래프가 실행되는 동안 진행 표시기를 보여 줄지 여부입니다. 기본값은 `true`입니다.
    - [선택 사항] `systemOneModel`: 사용할 Jev 모델이며, 문자열 또는 `DeepEvalBaseSystemOneModel`입니다. `hybrid` 또는 `system_one` `evalMode`에서만 사용됩니다. 기본값은 `jev-latest`입니다.
    - [선택 사항] `evalMode`: `llm`, `hybrid`, `system_one` 중 하나이며, LLM과 Jev 중 누가 판정 노드를 결정할지 선택합니다. `system_one`은 `hybrid`로 실행됩니다. 기본값은 구성된 [평가 모드](evaluation-eval-modes.md)입니다(설정하지 않으면 `llm`).

<!-- -->

### 단독으로

테스트 케이스 하나에 `ConversationalDAGMetric`을 직접 실행할 수도 있습니다.

<!-- -->

=== "Python"

    ```python
    metric.measure(test_case)
    print(metric.score, metric.reason)
    ```

=== "TypeScript"

    ```typescript
    await metric.measure(testCase);
    console.log(metric.score, metric.reason);
    ```

<!-- -->

## DAG 개념

사용할 수 있는 [노드 유형](#dag-node-types)을 살펴보기 전에 대화형 DAG가 어떻게 시작하고, 턴의 범위를 정하고, 구조를 검증하는지 이해하면 도움이 됩니다.

아래 다이어그램은 처리 노드와 판정 노드가 어떻게 연결되어 분기되는 결과로 전체 대화를 평가하는지, 그리고 각 경로가 어디에서 끝나는지 보여 줍니다.

```mermaid
flowchart TD
    task["ConversationalTaskNode<br/>Summarize the conversation"]
    satisfied{"ConversationalBinaryJudgementNode<br/>User satisfied?"}
    behaviour{"ConversationalNonBinaryJudgementNode<br/>Classify assistant behaviour"}
    unsatisfied(["score = 0"])
    rude(["score = 0"])
    neutral(["score = 5"])
    playful(["score = 10"])

    task --> satisfied
    satisfied -->|False| unsatisfied
    satisfied -->|True| behaviour
    behaviour -->|Rude| rude
    behaviour -->|Neutral| neutral
    behaviour -->|Playful| playful
```

### 루트 노드

`root_nodes`에는 평가가 시작되는 노드가 들어 있습니다. 루트는 `ConversationalTaskNode`, `ConversationalBinaryJudgementNode`, `ConversationalNonBinaryJudgementNode`가 될 수 있습니다.

`ConversationalTaskNode` 루트는 여러 개 제공할 수 있습니다. 이진 판정이나 비이진 판정이 루트라면 그것이 유일한 루트여야 합니다.

### 턴 창

모든 작업 노드나 판정 노드는 모든 턴 대신 대화의 일부 구간에 초점을 맞출 수 있습니다. 노드가 보는 범위를 제한하려면 양 끝을 포함하는 두 인덱스로 이루어진 `turn_window`를 전달하세요.

<!-- -->

=== "Python"

    ```python
    task = ConversationalTaskNode(
        instructions="Summarize the assistant's replies in one paragraph.",
        output_label="Summary",
        evaluation_params=[MultiTurnParams.ROLE, MultiTurnParams.CONTENT],
        turn_window=(0, 6),
    )
    ```

=== "TypeScript"

    ```typescript
    const task = new ConversationalTaskNode({
      instructions: "Summarize the assistant's replies in one paragraph.",
      outputLabel: "Summary",
      evaluationParams: [MultiTurnParams.ROLE, MultiTurnParams.CONTENT],
      turnWindow: [0, 6],
    });
    ```

<!-- -->

인사말이나 최종 해결처럼 확인 항목이 대화의 일부에만 적용될 때 턴 창을 사용하세요.

![대화형 테스트 케이스에서 턴의 창이 노드에 전달되고, 그 노드가 DAG의 나머지에 앞서 어시스턴트의 응답을 요약하는 그림](../../../deepeval/media/diagrams/in-house/metrics/conversational-dag-turns-window.webp)

### 공유 노드와 여러 부모

하위 노드는 여러 경로에서 재사용할 수 있습니다. 그 경로들이 합쳐지는 곳마다 같은 노드 인스턴스를 추가하세요. 그래프는 들어오는 모든 의존성을 추적하고, 활성 경로가 공유 노드에 도달할 때만 그 노드를 실행합니다.

### 평결에 도달하기

DAG에는 단일 종료 노드가 없습니다. 대신 그래프를 지나는 모든 경로는 판정 노드에 `add_verdict`로 등록한 결과 중 하나에서 끝납니다.

<!-- -->

=== "Python"

    ```python
    judgement.add_verdict(verdict=False, score=0)          # ends the path with a score
    judgement.add_verdict(verdict=True, then=another_node) # continues to another node or metric
    ```

=== "TypeScript"

    ```typescript
    judgement.addVerdict(false, { score: 0 });          // ends the path with a score
    judgement.addVerdict(true, { then: anotherNode });  // continues to another node or metric
    ```

<!-- -->

평결(verdict)을 등록할 때는 필수 인수 **1개**와 선택적 인수 **2개**가 있습니다.

- `verdict`: 이진 판정의 경우 불리언, 비이진 판정의 경우 고유한 문자열입니다.
- [선택 사항] `score`: 경로를 끝내는 `0`에서 `10` 사이의 정수입니다.
- [선택 사항] `then`: 다음에 실행할 하위 노드, `ConversationalGEval`, 또는 다른 `BaseConversationalMetric`입니다.

각 호출은 `score`와 `then` 중 정확히 하나를 정의해야 합니다. `score`는 평가를 종료하고 지표의 결과가 됩니다. `ConversationalGEval`이나 다른 `BaseConversationalMetric`을 가리키는 `then`도 마찬가지이며, 하위 지표의 점수가 최종 점수로 채택됩니다. 다른 작업 노드나 판정 노드를 가리키는 `then`만 그래프를 계속 진행시키므로, 모든 경로는 고정 점수나 지표에서 끝나는 것이 보장됩니다.

### 그래프 검증

`DeepAcyclicGraph`는 생성될 때 전체 그래프를 검증합니다. 다음을 거부합니다.

- 순환
- 유효하지 않은 노드 연결
- `True` 평결과 `False` 평결이 정확히 하나씩 있지 않은 이진 판정
- 고유한 문자열 평결이 없는 비이진 판정
- `score`와 `then`을 둘 다 정의하거나 둘 다 정의하지 않은 평결

모든 판정에 결과가 전부 등록된 뒤에 그래프를 생성하세요.

## DAG 노드 유형

멀티턴 DAG는 세 가지 노드 유형을 사용합니다. 먼저 노드를 정의한 다음 `add_node`와 `add_verdict`로 연결하세요.

각 생성자는 해당 노드만 구성하며 자식이나 결과를 선언하지 않습니다. 이런 연결은 초기화 이후에 추가합니다.

### `ConversationalTaskNode`

`ConversationalTaskNode`는 대화나 부모 작업 노드의 출력을 이후 결정을 위한 구조화된 근거로 변환합니다. 점수를 할당하지 않습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics.conversational_dag import ConversationalTaskNode
    from deepeval.test_case import MultiTurnParams

    task = ConversationalTaskNode(
        instructions="Summarize the conversation and explain the assistant's behaviour overall.",
        output_label="Summary",
        evaluation_params=[MultiTurnParams.ROLE, MultiTurnParams.CONTENT],
        label="Conversation summary",
    )
    ```

=== "TypeScript"

    ```typescript
    import { ConversationalTaskNode } from "deepeval/metrics";
    import { MultiTurnParams } from "deepeval/test-case";

    const task = new ConversationalTaskNode({
      instructions: "Summarize the conversation and explain the assistant's behaviour overall.",
      outputLabel: "Summary",
      evaluationParams: [MultiTurnParams.ROLE, MultiTurnParams.CONTENT],
      label: "Conversation summary",
    });
    ```

<!-- -->

=== "Python"

    `ConversationalTaskNode`를 만들 때는 필수 매개변수 **2개**와 선택적 매개변수 **3개**가 있습니다.

=== "TypeScript"

    `ConversationalTaskNode`를 만들 때는 필수 매개변수 **2개**와 선택적 매개변수 **2개**가 있습니다.

<!-- -->

- `instructions`: 대화를 처리하는 지시입니다.
- `output_label`: 이 노드의 출력을 자식 노드에 제시할 때 사용하는 이름입니다.
- [선택 사항] `evaluation_params`: 노드에서 사용할 수 있는 `MultiTurnParams`의 리스트입니다.
- [선택 사항] `turn_window`: 노드를 대화의 일부 구간으로 제한하는, 양 끝을 포함하는 두 인덱스입니다.
- [선택 사항] `label`: 상세 로그에 표시되는 이름입니다.

두 노드를 모두 초기화한 뒤 `add_node`로 작업을 다른 작업 노드나 판정 노드에 연결하세요. 이는 나가는 간선을 추가할 뿐 결과를 정의하지 않습니다. `ConversationalTaskNode`는 스스로 그래프를 끝낼 수 없으며, 판정 노드만 결과를 정의합니다.

<!-- -->

=== "Python"

    ```python
    task.add_node(judgement)
    ```

=== "TypeScript"

    ```typescript
    task.addNode(judgement);
    ```

<!-- -->

### `ConversationalBinaryJudgementNode`

`ConversationalBinaryJudgementNode`는 대화에 대해 기준 하나를 평가하고 `True` 또는 `False`를 반환합니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics.conversational_dag import ConversationalBinaryJudgementNode
    from deepeval.test_case import MultiTurnParams

    judgement = ConversationalBinaryJudgementNode(
        criteria="Do the assistant's replies satisfy the user's questions?",
        evaluation_params=[MultiTurnParams.ROLE, MultiTurnParams.CONTENT],
        label="User satisfaction",
    )
    ```

=== "TypeScript"

    ```typescript
    import { ConversationalBinaryJudgementNode } from "deepeval/metrics";
    import { MultiTurnParams } from "deepeval/test-case";

    const judgement = new ConversationalBinaryJudgementNode({
      criteria: "Do the assistant's replies satisfy the user's questions?",
      evaluationParams: [MultiTurnParams.ROLE, MultiTurnParams.CONTENT],
      label: "User satisfaction",
    });
    ```

<!-- -->

`ConversationalBinaryJudgementNode`를 만들 때는 필수 매개변수 **1개**와 선택적 매개변수 **3개**가 있습니다.

- `criteria`: 평가 모델이 답해야 하는 예/아니요 질문입니다.
- [선택 사항] `evaluation_params`: 노드에서 사용할 수 있는 `MultiTurnParams`의 리스트입니다.
- [선택 사항] `turn_window`: 노드를 대화의 일부 구간으로 제한하는, 양 끝을 포함하는 두 인덱스입니다.
- [선택 사항] `label`: 상세 로그에 표시되는 이름입니다.

생성자는 분기를 정의하지 않습니다. 이후에 `True` 평결 하나와 `False` 평결 하나를 정확히 추가하세요.

<!-- -->

=== "Python"

    ```python
    judgement.add_verdict(verdict=False, score=0)
    judgement.add_verdict(verdict=True, then=behaviour_node)
    ```

=== "TypeScript"

    ```typescript
    judgement.addVerdict(false, { score: 0 });
    judgement.addVerdict(true, { then: behaviourNode });
    ```

<!-- -->

여기에서 `score`는 경로를 끝내고, `then`은 다음에 실행할 노드나 지표를 지정합니다.

!!! caution "Caution"
    `criteria`에 출력이 `True`나 `False`여야 한다고 명시할 필요가 없습니다.

### `ConversationalNonBinaryJudgementNode`

`ConversationalNonBinaryJudgementNode`는 이름이 있는 여러 결과 중 하나로 대화를 분류합니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics.conversational_dag import ConversationalNonBinaryJudgementNode
    from deepeval.test_case import MultiTurnParams

    judgement = ConversationalNonBinaryJudgementNode(
        criteria="How was the assistant's behaviour towards the user?",
        evaluation_params=[MultiTurnParams.ROLE, MultiTurnParams.CONTENT],
        label="Assistant behaviour",
    )
    ```

=== "TypeScript"

    ```typescript
    import { ConversationalNonBinaryJudgementNode } from "deepeval/metrics";
    import { MultiTurnParams } from "deepeval/test-case";

    const judgement = new ConversationalNonBinaryJudgementNode({
      criteria: "How was the assistant's behaviour towards the user?",
      evaluationParams: [MultiTurnParams.ROLE, MultiTurnParams.CONTENT],
      label: "Assistant behaviour",
    });
    ```

<!-- -->

`ConversationalNonBinaryJudgementNode`를 만들 때는 필수 매개변수 **1개**와 선택적 매개변수 **3개**가 있습니다.

- `criteria`: 평가 모델이 답해야 하는 분류 질문입니다.
- [선택 사항] `evaluation_params`: 노드에서 사용할 수 있는 `MultiTurnParams`의 리스트입니다.
- [선택 사항] `turn_window`: 노드를 대화의 일부 구간으로 제한하는, 양 끝을 포함하는 두 인덱스입니다.
- [선택 사항] `label`: 상세 로그에 표시되는 이름입니다.

생성자는 가능한 결과를 정의하지 않습니다. 이후에 고유한 문자열 평결을 최소 하나 추가하세요.

<!-- -->

=== "Python"

    ```python
    judgement.add_verdict(verdict="Rude", score=0)
    judgement.add_verdict(verdict="Neutral", score=5)
    judgement.add_verdict(verdict="Playful", score=10)
    ```

=== "TypeScript"

    ```typescript
    judgement.addVerdict("Rude", { score: 0 });
    judgement.addVerdict("Neutral", { score: 5 });
    judgement.addVerdict("Playful", { score: 10 });
    ```

<!-- -->

가능한 출력은 직접 정의한 평결 문자열로 제한됩니다.

!!! caution "Caution"
    `criteria`에 무엇을 출력할지에 대한 선택지를 명시할 필요가 없습니다.

## 계산 방법

[평가 모드](evaluation-eval-modes.md)를 설정해 `ConversationalDAGMetric`의 계산 방법을 바꿀 수 있습니다.

### LLM-as-a-judge

하나의 총체적 평가에서 점수를 도출하는 지표와 달리, `ConversationalDAGMetric`은 직접 정의한 그래프의 구조를 따라 결과를 계산합니다. 평가 모델은 판정 노드에서 결정을 내리고, 선택된 평결 경로는 DAG가 고정 점수를 반환할지 다른 지표로 이어질지 결정합니다.

#### 실행 순서

그래프는 의존성 순서대로 실행됩니다. 작업 노드가 먼저 근거를 만들고, 판정 노드가 기준을 평가하고, 선택된 평결이 평가를 끝낼지 계속할지 결정합니다.

<!-- -->

=== "Python"

    `async_mode=True`이면 독립적인 분기가 동시에 실행될 수 있습니다.

=== "TypeScript"

    독립적인 분기는 항상 동시에 실행됩니다.

<!-- -->

#### 분기 선택

판정 노드의 출력과 일치하는 평결만 따라갑니다. 이진 판정은 `True` 평결이나 `False` 평결을 선택하고, 비이진 판정은 구성된 문자열 평결 중 하나를 선택합니다.

#### 점수 계산

종료 평결의 `score`는 `0`~`10` 범위에서 지표의 `0`~`1` 범위로 정규화됩니다.

$$\text{Conversational DAG Score} = \frac{\text{Selected Verdict Score}}{10}$$

예를 들어 `score=10`은 `1.0`이 되고 `score=4`는 `0.4`가 됩니다. 결과 점수는 지표의 `threshold`를 충족하면 통과합니다.

#### 하위 지표 실행

평결은 점수를 할당하는 대신 `ConversationalGEval`이나 다른 `BaseConversationalMetric`으로 이어질 수 있습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import MultiTurnParams
    from deepeval.metrics import ConversationalGEval

    politeness = ConversationalGEval(
        name="Politeness",
        criteria="Determine whether the assistant remains polite throughout the conversation.",
        evaluation_params=[MultiTurnParams.CONTENT],
    )

    judgement.add_verdict(verdict=True, then=politeness)
    ```

=== "TypeScript"

    ```typescript
    import { MultiTurnParams } from "deepeval/test-case";
    import { ConversationalGEval } from "deepeval/metrics";

    const politeness = new ConversationalGEval({
      name: "Politeness",
      criteria: "Determine whether the assistant remains polite throughout the conversation.",
      evaluationParams: [MultiTurnParams.CONTENT],
    });

    judgement.addVerdict(true, { then: politeness });
    ```

<!-- -->

하위 지표의 점수와 이유가 그 경로에 대한 `ConversationalDAGMetric`의 결과가 됩니다.

!!! note "Note"
    평가 중에 사용한 노드, 출력, 판정, 선택된 평결을 조사하려면 상세 모드를 활성화하세요.

### 하이브리드

`hybrid` [평가 모드](evaluation-eval-modes.md)에서는 LLM 대신 System One 모델인 Jev가 판정 노드를 결정합니다.

- `ConversationalBinaryJudgementNode`는 노드의 기준에 대한 예/아니요 질문 하나가 됩니다(`P(yes) >= 0.5`이면 `True`).
- `ConversationalNonBinaryJudgementNode`는 하위 평결 중 하나를 고르는 선택 하나가 됩니다.
- `ConversationalTaskNode`와 `ConversationalVerdictNode`는 LLM에 남습니다.

Jev 호출이 실패한 노드는 대신 LLM이 결정합니다. `TYPESAFE_API_KEY`를 설정하고 [SDK를 설치](https://deepeval.com/integrations/decision-models/typesafe-ai#setting-up-your-api-key)해야 합니다.

### Jev-as-a-judge

작업 노드에는 항상 LLM이 필요하므로, `system_one` [평가 모드](evaluation-eval-modes.md)에서 `ConversationalDAGMetric`은 `hybrid`에서와 같은 방식으로 실행됩니다.

## 예제

### 이진 관문

엄격한 요구 사항 하나가 즉시 결과를 결정해야 할 때 이진 루트를 사용하세요.

<!-- -->

=== "Python"

    ```python
    resolution_check = ConversationalBinaryJudgementNode(
        criteria="Was the user's issue resolved by the end of the conversation?",
        evaluation_params=[MultiTurnParams.ROLE, MultiTurnParams.CONTENT],
    )
    resolution_check.add_verdict(verdict=False, score=0)
    resolution_check.add_verdict(verdict=True, score=10)

    dag = DeepAcyclicGraph(root_nodes=[resolution_check])
    ```

=== "TypeScript"

    ```typescript
    const resolutionCheck = new ConversationalBinaryJudgementNode({
      criteria: "Was the user's issue resolved by the end of the conversation?",
      evaluationParams: [MultiTurnParams.ROLE, MultiTurnParams.CONTENT],
    });
    resolutionCheck.addVerdict(false, { score: 0 });
    resolutionCheck.addVerdict(true, { score: 10 });

    const dag = new DeepAcyclicGraph({ rootNodes: [resolutionCheck] });
    ```

<!-- -->

### 요약이 있는 다단계 DAG

이후 결정들이 같은 요약된 대화에 의존할 때는 작업 노드에 이어 판정들을 사용하세요.

<!-- -->

=== "Python"

    ```python
    summary.add_node(satisfaction)

    satisfaction.add_verdict(verdict=False, score=0)
    satisfaction.add_verdict(verdict=True, then=behaviour)

    behaviour.add_verdict(verdict="Rude", score=0)
    behaviour.add_verdict(verdict="Neutral", score=5)
    behaviour.add_verdict(verdict="Playful", score=10)

    dag = DeepAcyclicGraph(root_nodes=[summary])
    ```

=== "TypeScript"

    ```typescript
    summary.addNode(satisfaction);

    satisfaction.addVerdict(false, { score: 0 });
    satisfaction.addVerdict(true, { then: behaviour });

    behaviour.addVerdict("Rude", { score: 0 });
    behaviour.addVerdict("Neutral", { score: 5 });
    behaviour.addVerdict("Playful", { score: 10 });

    const dag = new DeepAcyclicGraph({ rootNodes: [summary] });
    ```

<!-- -->

실행 가능한 전체 예제는 [DAG 지표 만들기 안내서의 멀티턴 단계별 안내](../guides/guides-dag-metric.md#multi-turn-walkthrough)를 참고하세요.

## 자주 묻는 질문

??? question "`ConversationalGEval` 대신 멀티턴 DAG를 사용할 가치가 있는 때는 언제인가요?"
    단일한 총체적 점수가 중요한 것을 가릴 때입니다. 예를 들어 요청은 충족되었지만 어시스턴트가 무례했던 경우입니다. [ConversationalGEval](metrics-llm-evals.md)은 이를 하나의 모호한 점수로 평균 내지만, DAG는 별도의 결정론적 분기에서 만족도와 어조를 확인합니다.

??? question "턴 창은 무엇을 하며 언제 설정해야 하나요?"
    노드를 0번부터 6번 턴까지처럼 대화의 일부 구간으로 제한하는, 양 끝을 포함하는 턴 인덱스의 선택적 쌍입니다. 인사말이나 최종 해결처럼 확인 항목이 대화의 일부에만 적용될 때 설정하세요.

??? question "분기 하나가 끝나는 대신 더 많은 확인으로 이어지게 하려면 어떻게 하나요?"
    평결을 등록할 때 `score` 대신 `then`을 전달하세요. 예를 들어 더 평가하려면 `True` 평결의 `then`이 `ConversationalNonBinaryJudgementNode`를 가리키게 하세요. 하나만 제공하고 절대 둘 다 제공하지 마세요.

??? question "여기에서 단일 턴 DAG 노드를 재사용할 수 있나요?"
    아니요. 대화형 변형인 `ConversationalTaskNode`, `ConversationalBinaryJudgementNode`, `ConversationalNonBinaryJudgementNode`를 사용하세요. 이들은 `MultiTurnParams`를 받으며 `ConversationalGEval`을 리프로 포함할 수 있습니다.
