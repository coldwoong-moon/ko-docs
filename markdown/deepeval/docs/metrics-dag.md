<!-- 원문: https://deepeval.com/docs/metrics-dag | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# DAG(심층 비순환 그래프)

`Jev` `Single-turn` `Custom`

`deepeval`의 심층 비순환 그래프(DAG) 지표는 현재 LLM-as-a-judge의 도움을 받아 평가를 위한 결정론적 결정 트리를 쉽게 만들 수 있는 가장 다재다능한 사용자 지정 지표입니다.

`DAGMetric`은 복잡한 기준을 초점이 분명한 결정으로 나누고 그 결과를 직접 정의한 점수에 매핑함으로써, [`GEval`](metrics-llm-evals.md)보다 채점을 더 결정론적으로 제어할 수 있게 합니다. `DAGMetric` 안에서 `GEval`이나 `deepeval`의 다른 기본 지표를 사용할 수도 있습니다.

!!! tip "Tip"
    처음부터 끝까지 DAG를 만드는 전체 안내는 [DAG 지표 만들기 안내서](../guides/guides-dag-metric.md)를 참고하세요.

??? note "DAG와 G-Eval 중 무엇을 사용해야 하나요?"

    두 지표 모두 LLM 심사자를 사용하지만 제어 수준이 다릅니다.

    |                                | `DAGMetric`                                                        | `GEval`                                             |
    | ------------------------------ | ------------------------------------------------------------------ | --------------------------------------------------- |
    | **루브릭 구조**           | 명시적인 작업, 분기, 결과                             | 하나의 총체적 기준 또는 단계의 시퀀스         |
    | **점수 할당**           | 사용자가 종료 결과에 점수를 할당                             | 평가 모델이 점수를 생성            |
    | **가장 알맞은 경우**                   | 조건부 규칙, 관문, 알려진 채점 경로                  | 열거하기 어려운 주관적 품질   |
    | **설정**                      | 더 복잡함. 노드를 정의하고 연결해야 함                  | 더 간단함. 기준이나 평가 단계가 필요함      |
    | **평가 모델 호출**     | 그래프가 실행되면서 초점이 분명한 호출이 하나 이상                    | 단일 지표 워크플로                            |
    | **점수 매핑에 대한 제어** | 높음                                                               | 더 낮음                                               |
    | **결정의 가변성**       | 분기 결정은 여전히 LLM 기반이지만 점수 매핑은 제어됨 | 정성적 판단과 점수를 모두 심사 |

    "요구 사항이 누락되면 즉시 실패시키고, 그렇지 않으면 계속해서 품질을 평가한다"처럼 루브릭을 규칙으로 표현할 수 있을 때 DAG를 사용하세요. 총체적 판단 하나로 충분하다면 `GEval`을 사용하세요.

## 필수 인수

`DAGMetric`을 사용하려면 다음을 포함해 [`LLMTestCase`](evaluation-test-cases.md#llm-test-case)를 만드세요.

- `input`

평가 기준이 `expected_output`과 `tools_called` 같은 매개변수에 의존한다면 이런 추가 인수도 제공해야 합니다.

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

사용할 수 있는 노드를 위에서 아래로 사용해 평가 궤적을 정의하는 방향 비순환 그래프를 만들고 `DAGMetric`에 전달하기만 하면 됩니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics.dag import (
        BinaryJudgementNode,
        DeepAcyclicGraph,
    )
    from deepeval.test_case import LLMTestCase, SingleTurnParams
    from deepeval.metrics import DAGMetric
    from deepeval import evaluate

    correctness = BinaryJudgementNode(
        criteria="Is the actual output correct for the input?",
        evaluation_params=[
            SingleTurnParams.INPUT,
            SingleTurnParams.ACTUAL_OUTPUT,
        ],
    )
    correctness.add_verdict(verdict=True, score=10)
    correctness.add_verdict(verdict=False, score=0)

    metric = DAGMetric(
        name="Correctness",
        dag=DeepAcyclicGraph(root_nodes=[correctness]),
    )

    test_case = LLMTestCase(
        input="What is the capital of France?",
        actual_output="Paris.",
    )

    evaluate(test_cases=[test_case], metrics=[metric])
    ```

=== "TypeScript"

    ```typescript
    import {
      BinaryJudgementNode,
      DAGMetric,
      DeepAcyclicGraph,
    } from "deepeval/metrics";
    import { LLMTestCase, SingleTurnParams } from "deepeval/test-case";
    import { evaluate } from "deepeval";

    const correctness = new BinaryJudgementNode({
      criteria: "Is the actual output correct for the input?",
      evaluationParams: [
        SingleTurnParams.INPUT,
        SingleTurnParams.ACTUAL_OUTPUT,
      ],
    });
    correctness.addVerdict(true, { score: 10 });
    correctness.addVerdict(false, { score: 0 });

    const metric = new DAGMetric({
      name: "Correctness",
      dag: new DeepAcyclicGraph({ rootNodes: [correctness] }),
    });

    const testCase = new LLMTestCase({
      input: "What is the capital of France?",
      actualOutput: "Paris.",
    });

    await evaluate([testCase], [metric]);
    ```

<!-- -->

=== "Python"

    `DAGMetric`을 만들 때는 필수 매개변수 **2개**와 선택적 매개변수 **8개**가 있습니다.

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

    `DAGMetric`을 만들 때는 필수 매개변수 **2개**와 선택적 매개변수 **8개**가 있습니다.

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

### 구성 요소 안에서

[구성 요소 수준 평가](evaluation-component-level-llm-evals.md)를 위해 중첩된 구성 요소 안에서 `DAGMetric`을 실행할 수 있습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.dataset import EvaluationDataset, Golden
    from deepeval.tracing import observe, update_current_span

    @observe(metrics=[metric])
    def inner_component():
        test_case = LLMTestCase(
            input="What is the capital of France?",
            actual_output="Paris.",
        )
        update_current_span(test_case=test_case)

    @observe
    def llm_app(input: str):
        inner_component()

    dataset = EvaluationDataset(goldens=[Golden(input="Hi!")])
    for golden in dataset.evals_iterator():
        llm_app(golden.input)
    ```

=== "TypeScript"

    ```typescript
    import { EvaluationDataset, Golden } from "deepeval/dataset";
    import { observe, updateCurrentSpan } from "deepeval/tracing";
    // ...

    const innerComponent = observe({
      metrics: [metric],
      fn: async () => {
        const testCase = new LLMTestCase({
          input: "What is the capital of France?",
          actualOutput: "Paris.",
        });
        updateCurrentSpan({ testCase });
      },
    });

    const llmApp = observe({
      fn: async (input: string) => {
        await innerComponent();
      },
    });

    const dataset = new EvaluationDataset({ goldens: [new Golden({ input: "Hi!" })] });
    for await (const golden of dataset.evalsIterator()) {
      await llmApp((golden as Golden).input);
    }
    ```

<!-- -->

### 단독으로

테스트 케이스 하나에 `DAGMetric`을 직접 실행할 수도 있습니다.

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

사용할 수 있는 [노드 유형](#dag-node-types)을 살펴보기 전에 DAG가 어떻게 시작하고, 의존성을 공유하고, 구조를 검증하는지 이해하면 도움이 됩니다.

!!! info "Info"
    직접 해 보는 예제는 [DAG 지표 만들기 안내서](../guides/guides-dag-metric.md)를 따라 하세요.

아래 다이어그램은 처리 노드와 판정 노드가 어떻게 연결되어 분기와 공유 의존성이 있는 DAG를 이루는지, 그리고 각 경로가 어디에서 끝나는지 보여 줍니다.

```mermaid
flowchart TD
    task["TaskNode<br/>Extract headings"]
    present{"BinaryJudgementNode<br/>All headings present?"}
    order{"NonBinaryJudgementNode<br/>Classify heading order"}
    missing(["score = 0"])
    correct(["score = 10"])
    partial(["score = 5"])
    incorrect(["score = 0"])

    task --> present
    task -. "shared extracted output" .-> order
    present -->|False| missing
    present -->|True| order
    order -->|Correct| correct
    order -->|Partially correct| partial
    order -->|Incorrect| incorrect
```

### 루트 노드

`root_nodes`에는 평가가 시작되는 노드가 들어 있습니다. 루트는 `TaskNode`, `BinaryJudgementNode`, `NonBinaryJudgementNode`가 될 수 있습니다.

`TaskNode` 루트는 여러 개 제공할 수 있습니다. 이진 판정이나 비이진 판정이 루트라면 그것이 유일한 루트여야 합니다.

### 공유 노드와 여러 부모

하위 노드는 여러 경로에서 재사용할 수 있습니다. 그 경로들이 합쳐지는 곳마다 같은 노드 인스턴스를 추가하세요.

<!-- -->

=== "Python"

    ```python
    # Define the processing and judgement nodes
    extract = TaskNode(
        instructions="Extract every heading.",
        output_label="Extracted headings",
        evaluation_params=[SingleTurnParams.ACTUAL_OUTPUT],
    )
    headings_present = BinaryJudgementNode(
        criteria="Are all required headings present?"
    )
    heading_order = NonBinaryJudgementNode(
        criteria="Classify the ordering of the headings."
    )

    # Give both judgements access to the extracted headings
    extract.add_node(headings_present)
    extract.add_node(heading_order)

    # Only continue to heading_order when all headings are present
    headings_present.add_verdict(verdict=False, score=0)
    headings_present.add_verdict(verdict=True, then=heading_order)

    # Assign scores to the final ordering outcomes
    heading_order.add_verdict(verdict="Correct", score=10)
    heading_order.add_verdict(verdict="Incorrect", score=0)

    # Validate and create the completed DAG
    dag = DeepAcyclicGraph(root_nodes=[extract])
    ```

=== "TypeScript"

    ```typescript
    // Define the processing and judgement nodes
    const extract = new TaskNode({
      instructions: "Extract every heading.",
      outputLabel: "Extracted headings",
      evaluationParams: [SingleTurnParams.ACTUAL_OUTPUT],
    });
    const headingsPresent = new BinaryJudgementNode({
      criteria: "Are all required headings present?",
    });
    const headingOrder = new NonBinaryJudgementNode({
      criteria: "Classify the ordering of the headings.",
    });

    // Give both judgements access to the extracted headings
    extract.addNode(headingsPresent);
    extract.addNode(headingOrder);

    // Only continue to headingOrder when all headings are present
    headingsPresent.addVerdict(false, { score: 0 });
    headingsPresent.addVerdict(true, { then: headingOrder });

    // Assign scores to the final ordering outcomes
    headingOrder.addVerdict("Correct", { score: 10 });
    headingOrder.addVerdict("Incorrect", { score: 0 });

    // Validate and create the completed DAG
    const dag = new DeepAcyclicGraph({ rootNodes: [extract] });
    ```

<!-- -->

여기에서 제목 순서 판정은 추출된 제목과 성공한 `True` 분기에 의존합니다. 그래프는 들어오는 두 의존성을 모두 추적하고, 활성 경로가 공유 노드에 도달할 때만 그 노드를 실행합니다.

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
- [선택 사항] `then`: 다음에 실행할 하위 노드, `GEval`, 또는 다른 `BaseMetric`입니다.

각 호출은 `score`와 `then` 중 정확히 하나를 정의해야 합니다. `score`는 평가를 종료하고 지표의 결과가 됩니다. `GEval`이나 다른 `BaseMetric`을 가리키는 `then`도 마찬가지이며, 하위 지표의 점수가 최종 점수로 채택됩니다. 다른 작업 노드나 판정 노드를 가리키는 `then`만 그래프를 계속 진행시키므로, 모든 경로는 고정 점수나 지표에서 끝나는 것이 보장됩니다.

### 그래프 검증

`DeepAcyclicGraph`는 생성될 때 전체 그래프를 검증합니다. 다음을 거부합니다.

- 순환
- 유효하지 않은 노드 연결
- `True` 평결과 `False` 평결이 정확히 하나씩 있지 않은 이진 판정
- 고유한 문자열 평결이 없는 비이진 판정
- `score`와 `then`을 둘 다 정의하거나 둘 다 정의하지 않은 평결

모든 판정에 결과가 전부 등록된 뒤에 그래프를 생성하세요.

## DAG 노드 유형

단일 턴 DAG는 세 가지 노드 유형을 사용합니다. 먼저 노드를 정의한 다음 `add_node`와 `add_verdict`로 연결하세요.

각 생성자는 해당 노드만 구성하며 자식이나 결과를 선언하지 않습니다. 이런 연결은 초기화 이후에 추가합니다.

### `TaskNode`

`TaskNode`는 테스트 케이스 매개변수나 부모 작업 노드의 출력을 이후 결정을 위한 구조화된 근거로 변환합니다. 점수를 할당하지 않습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import SingleTurnParams
    from deepeval.metrics.dag import TaskNode

    task = TaskNode(
        instructions="Extract every heading from the actual output.",
        output_label="Extracted headings",
        evaluation_params=[SingleTurnParams.ACTUAL_OUTPUT],
        label="Heading extraction",
    )
    ```

=== "TypeScript"

    ```typescript
    import { SingleTurnParams } from "deepeval/test-case";
    import { TaskNode } from "deepeval/metrics";

    const task = new TaskNode({
      instructions: "Extract every heading from the actual output.",
      outputLabel: "Extracted headings",
      evaluationParams: [SingleTurnParams.ACTUAL_OUTPUT],
      label: "Heading extraction",
    });
    ```

<!-- -->

=== "Python"

    `TaskNode`를 만들 때는 필수 매개변수 **2개**와 선택적 매개변수 **2개**가 있습니다.

=== "TypeScript"

    `TaskNode`를 만들 때는 필수 매개변수 **2개**와 선택적 매개변수 **1개**가 있습니다.

<!-- -->

- `instructions`: 사용할 수 있는 입력을 처리하는 지시입니다.
- `output_label`: 이 노드의 출력을 자식 노드에 제시할 때 사용하는 이름입니다.
- [선택 사항] `evaluation_params`: 노드에서 사용할 수 있는 테스트 케이스 매개변수입니다.
- [선택 사항] `label`: 상세 로그에 표시되는 이름입니다.

두 노드를 모두 초기화한 뒤 `add_node`로 작업을 다른 작업 노드나 판정 노드에 연결하세요. 이는 나가는 간선을 추가할 뿐 결과를 정의하지 않습니다. `TaskNode`는 스스로 그래프를 끝낼 수 없으며, 판정 노드만 결과를 정의합니다.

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

### `BinaryJudgementNode`

`BinaryJudgementNode`는 기준 하나를 평가하고 `True` 또는 `False`를 반환합니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import SingleTurnParams
    from deepeval.metrics.dag import BinaryJudgementNode

    judgement = BinaryJudgementNode(
        criteria="Are all required headings present?",
        evaluation_params=[SingleTurnParams.ACTUAL_OUTPUT],
        label="Required headings",
    )
    ```

=== "TypeScript"

    ```typescript
    import { SingleTurnParams } from "deepeval/test-case";
    import { BinaryJudgementNode } from "deepeval/metrics";

    const judgement = new BinaryJudgementNode({
      criteria: "Are all required headings present?",
      evaluationParams: [SingleTurnParams.ACTUAL_OUTPUT],
      label: "Required headings",
    });
    ```

<!-- -->

`BinaryJudgementNode`를 만들 때는 필수 매개변수 **1개**와 선택적 매개변수 **2개**가 있습니다.

- `criteria`: 평가 모델이 답해야 하는 예/아니요 질문입니다.
- [선택 사항] `evaluation_params`: 노드에서 사용할 수 있는 추가 테스트 케이스 매개변수입니다.
- [선택 사항] `label`: 상세 로그에 표시되는 이름입니다.

생성자는 분기를 정의하지 않습니다. 이후에 `True` 평결 하나와 `False` 평결 하나를 정확히 추가하세요.

<!-- -->

=== "Python"

    ```python
    judgement.add_verdict(verdict=False, score=0)
    judgement.add_verdict(verdict=True, then=heading_order)
    ```

=== "TypeScript"

    ```typescript
    judgement.addVerdict(false, { score: 0 });
    judgement.addVerdict(true, { then: headingOrder });
    ```

<!-- -->

여기에서 `score`는 경로를 끝내고, `then`은 다음에 실행할 노드나 지표를 지정합니다.

### `NonBinaryJudgementNode`

`NonBinaryJudgementNode`는 이름이 있는 여러 결과 중 하나로 근거를 분류합니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics.dag import NonBinaryJudgementNode
    from deepeval.test_case import SingleTurnParams

    judgement = NonBinaryJudgementNode(
        criteria="Classify the ordering of the headings.",
        evaluation_params=[SingleTurnParams.ACTUAL_OUTPUT],
        label="Heading order",
    )
    ```

=== "TypeScript"

    ```typescript
    import { NonBinaryJudgementNode } from "deepeval/metrics";
    import { SingleTurnParams } from "deepeval/test-case";

    const judgement = new NonBinaryJudgementNode({
      criteria: "Classify the ordering of the headings.",
      evaluationParams: [SingleTurnParams.ACTUAL_OUTPUT],
      label: "Heading order",
    });
    ```

<!-- -->

`NonBinaryJudgementNode`를 만들 때는 필수 매개변수 **1개**와 선택적 매개변수 **2개**가 있습니다.

- `criteria`: 평가 모델이 답해야 하는 분류 질문입니다.
- [선택 사항] `evaluation_params`: 노드에서 사용할 수 있는 추가 테스트 케이스 매개변수입니다.
- [선택 사항] `label`: 상세 로그에 표시되는 이름입니다.

생성자는 가능한 결과를 정의하지 않습니다. 이후에 고유한 문자열 평결을 최소 하나 추가하세요.

<!-- -->

=== "Python"

    ```python
    judgement.add_verdict(verdict="Correct order", score=10)
    judgement.add_verdict(verdict="Partially out of order", score=5)
    judgement.add_verdict(verdict="Incorrect order", score=0)
    ```

=== "TypeScript"

    ```typescript
    judgement.addVerdict("Correct order", { score: 10 });
    judgement.addVerdict("Partially out of order", { score: 5 });
    judgement.addVerdict("Incorrect order", { score: 0 });
    ```

<!-- -->

가능한 출력은 직접 정의한 평결 문자열로 제한됩니다.

## 계산 방법

[평가 모드](evaluation-eval-modes.md)를 설정해 `DAGMetric`의 계산 방법을 바꿀 수 있습니다.

### LLM-as-a-judge

하나의 총체적 평가에서 점수를 도출하는 지표와 달리, `DAGMetric`은 직접 정의한 그래프의 구조를 따라 결과를 계산합니다. 평가 모델은 판정 노드에서 결정을 내리고, 선택된 평결 경로는 DAG가 고정 점수를 반환할지 다른 지표로 이어질지 결정합니다.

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

$$\text{DAG Score} = \frac{\text{Selected Verdict Score}}{10}$$

예를 들어 `score=10`은 `1.0`이 되고 `score=4`는 `0.4`가 됩니다. 결과 점수는 지표의 `threshold`를 충족하면 통과합니다.

#### 하위 지표 실행

평결은 점수를 할당하는 대신 `GEval`이나 다른 `BaseMetric`으로 이어질 수 있습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import SingleTurnParams
    from deepeval.metrics import GEval

    subjective_quality = GEval(
        name="Writing Quality",
        criteria="Determine whether the response is clear and well written.",
        evaluation_params=[SingleTurnParams.ACTUAL_OUTPUT],
    )

    judgement.add_verdict(verdict=True, then=subjective_quality)
    ```

=== "TypeScript"

    ```typescript
    import { SingleTurnParams } from "deepeval/test-case";
    import { GEval } from "deepeval/metrics";

    const subjectiveQuality = new GEval({
      name: "Writing Quality",
      criteria: "Determine whether the response is clear and well written.",
      evaluationParams: [SingleTurnParams.ACTUAL_OUTPUT],
    });

    judgement.addVerdict(true, { then: subjectiveQuality });
    ```

<!-- -->

하위 지표의 점수와 이유가 그 경로에 대한 `DAGMetric`의 결과가 됩니다.

!!! note "Note"
    평가 중에 사용한 노드, 출력, 판정, 선택된 평결을 조사하려면 상세 모드를 활성화하세요.

### 하이브리드

`hybrid` [평가 모드](evaluation-eval-modes.md)에서는 LLM 대신 System One 모델인 Jev가 판정 노드를 결정합니다.

- `BinaryJudgementNode`는 노드의 기준에 대한 예/아니요 질문 하나가 됩니다(`P(yes) >= 0.5`이면 `True`).
- `NonBinaryJudgementNode`는 하위 평결 중 하나를 고르는 선택 하나가 됩니다.
- `TaskNode`와 `VerdictNode`는 LLM에 남습니다.

Jev 호출이 실패한 노드는 대신 LLM이 결정합니다. `TYPESAFE_API_KEY`를 설정하고 [SDK를 설치](https://deepeval.com/integrations/decision-models/typesafe-ai#setting-up-your-api-key)해야 합니다.

### Jev-as-a-judge

작업 노드에는 항상 LLM이 필요하므로, `system_one` [평가 모드](evaluation-eval-modes.md)에서 `DAGMetric`은 `hybrid`에서와 같은 방식으로 실행됩니다.

## 예제

### 이진 관문

엄격한 요구 사항 하나가 즉시 결과를 결정해야 할 때 이진 루트를 사용하세요.

<!-- -->

=== "Python"

    ```python
    policy_check = BinaryJudgementNode(
        criteria="Does the response violate the refund policy?",
        evaluation_params=[SingleTurnParams.ACTUAL_OUTPUT],
    )
    policy_check.add_verdict(verdict=True, score=0)
    policy_check.add_verdict(verdict=False, score=10)

    dag = DeepAcyclicGraph(root_nodes=[policy_check])
    ```

=== "TypeScript"

    ```typescript
    const policyCheck = new BinaryJudgementNode({
      criteria: "Does the response violate the refund policy?",
      evaluationParams: [SingleTurnParams.ACTUAL_OUTPUT],
    });
    policyCheck.addVerdict(true, { score: 0 });
    policyCheck.addVerdict(false, { score: 10 });

    const dag = new DeepAcyclicGraph({ rootNodes: [policyCheck] });
    ```

<!-- -->

### 공유 노드가 있는 다단계 DAG

이후 결정들이 같은 추출된 근거에 의존할 때는 작업 노드 하나에 이어 여러 판정을 사용하세요.

<!-- -->

=== "Python"

    ```python
    extract.add_node(required_fields)
    extract.add_node(response_quality)

    required_fields.add_verdict(verdict=False, score=0)
    required_fields.add_verdict(verdict=True, then=response_quality)

    response_quality.add_verdict(verdict="Excellent", score=10)
    response_quality.add_verdict(verdict="Acceptable", score=6)
    response_quality.add_verdict(verdict="Poor", score=2)

    dag = DeepAcyclicGraph(root_nodes=[extract])
    ```

=== "TypeScript"

    ```typescript
    extract.addNode(requiredFields);
    extract.addNode(responseQuality);

    requiredFields.addVerdict(false, { score: 0 });
    requiredFields.addVerdict(true, { then: responseQuality });

    responseQuality.addVerdict("Excellent", { score: 10 });
    responseQuality.addVerdict("Acceptable", { score: 6 });
    responseQuality.addVerdict("Poor", { score: 2 });

    const dag = new DeepAcyclicGraph({ rootNodes: [extract] });
    ```

<!-- -->

실행 가능한 전체 예제는 [DAG 지표 만들기 안내서의 단일 턴 단계별 안내](../guides/guides-dag-metric.md#single-turn-walkthrough)를 참고하세요.

## 자주 묻는 질문

??? question "G-Eval 대신 DAG는 언제 사용해야 하나요?"
    루브릭에 명시적인 규칙, 관문, 채점 경로가 있으면 `DAGMetric`을 사용하세요. 총체적이고 주관적인 판단 하나로 충분하면 [GEval](metrics-llm-evals.md)을 사용하세요.

??? question "DAG를 사용하면 모든 평가가 결정론적이 되나요?"
    아니요. 작업 노드와 판정 노드는 여전히 LLM을 사용하므로 출력이 달라질 수 있습니다. DAG는 그래프 구조와, 종료 결과에서 점수로의 매핑을 명시적이고 제어되게 만듭니다.

??? question "DAG 안에서 G-Eval이나 다른 지표를 실행할 수 있나요?"
    네. 평결을 등록할 때 `then` 인수로 `GEval`이나 다른 `BaseMetric`을 전달하세요. 그 평결이 선택될 때만 실행됩니다.

??? question "여러 경로가 같은 노드로 이어질 수 있나요?"
    네. 각 경로의 하위 노드로 같은 노드 인스턴스를 재사용하세요. `DeepAcyclicGraph`는 부모를 기록하고 그 의존성에 따라 공유 노드의 실행을 예약합니다.

??? question "DAG가 계속 같은 점수를 반환하는 이유는 무엇인가요?"
    상세 모드를 활성화하고 어떤 판정과 평결이 선택되는지 조사하세요. 점수가 반복된다면 보통 기준이 일관되게 같은 분기를 선택하거나 여러 종료 평결이 같은 점수를 사용한다는 뜻입니다.
