<!-- 원문: https://deepeval.com/guides/guides-dag-metric | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# DAG 지표 만들기

단일 LLM 심사자는 편리하지만, 루브릭에 여러 조건부 규칙이 있으면 예측하기 어려울 수 있습니다. **DAG 지표** 는 그 규칙을 명시적으로 만듭니다. 각 노드는 작은 작업이나 결정 하나를 수행하고, 각 경로는 여러분이 선택한 점수에서 끝납니다. 그래프를 하향식으로 만들므로 코드가 평가 흐름과 같은 순서를 따릅니다.

이 안내서는 두 종류의 DAG 지표를 만드는 과정을 안내합니다.

- 회의 요약처럼 `LLMTestCase` 하나에 점수를 매기는 **단일 턴** `DAGMetric`.
- 챗봇 대화처럼 `ConversationalTestCase` 전체에 점수를 매기는 **멀티턴** `ConversationalDAGMetric`.

끝까지 읽으면 노드를 정의하고, 하향식으로 연결하고, 여러 경로에서 노드를 공유하고, 완성된 그래프를 테스트 케이스에 대해 실행하는 방법을 알게 됩니다.

!!! info "Info"
    이 페이지는 DAG를 설계하고 만드는 데 초점을 맞춥니다. 전체 생성자 및 매개변수 레퍼런스는 [DAG 지표 문서](../docs/metrics-dag.md)와 [대화형 DAG 지표 문서](../docs/metrics-conversational-dag.md)를 참고하세요.

## DAG를 사용해야 하는 경우

점수 루브릭에 다음과 같은 명시적인 분기가 있을 때 DAG를 사용하세요.

- "필수 사실이 빠져 있으면 0점, 그렇지 않으면 품질을 평가한다."
- "응답이 정책을 위반하면 즉시 실패시킨다."
- "응답을 알려진 여러 품질 수준 중 하나로 분류한다."

전체적인 판단 하나를 원하고 각 조건이 최종 점수에 미치는 영향을 정확히 제어할 필요가 없을 때는 [`GEval`](../docs/metrics-llm-evals.md)을 사용하세요. 루브릭의 일부만 주관적이라면 DAG 분기의 끝에 `GEval`이나 다른 `BaseMetric`을 놓을 수도 있습니다.

단일 턴 DAG를 만들지 멀티턴 DAG를 만들지는 오직 무엇을 평가하는지에 달려 있습니다. 개별 입력-출력 쌍에는 단일 턴 `DAGMetric`을, 대화 전체에는 멀티턴 `ConversationalDAGMetric`을 사용하세요. 노드 타입은 다르지만 그래프를 설계하고 연결하는 방식은 동일합니다.

## 각 노드 이해하기

DAG를 세 계층으로 생각하세요. 처리 노드는 근거를 준비하고, 판정 노드는 분기를 선택하며, 각 분기의 결과는 평가를 끝내거나 다른 노드로 보냅니다.

아래의 모든 노드 타입에는 `Conversational` 접두사가 붙은 멀티턴 버전(예: `ConversationalTaskNode`)이 있으며, 단일 테스트 케이스의 `SingleTurnParams` 대신 대화의 `MultiTurnParams`를 읽습니다.

### `TaskNode`: 근거 준비하기

`TaskNode`는 테스트 케이스 데이터를 더 작고 판단하기 쉬운 표현으로 변환하도록 평가 모델에 요청합니다. 제목, 주장, 날짜, 도구 이름 등 이후의 결정이 의존하는 어떤 구조든 추출하는 데 사용하세요.

점수를 할당하지는 않습니다. `add_node(child)`로 하위 작업 노드나 판정 노드에 연결하세요. `output_label`은 생성된 결과에 이름을 붙여, 자식 노드가 무엇을 받는지 이해할 수 있게 합니다.

### `BinaryJudgementNode`: 예/아니요 결정 내리기

`BinaryJudgementNode`는 좁은 기준 하나를 평가하고 `True` 또는 `False`를 반환합니다. 각 값에 대해 결과를 정확히 하나씩 정의해야 합니다.

```python
check = BinaryJudgementNode(criteria="Does the answer cite a source?")
check.add_verdict(verdict=False, score=0)
check.add_verdict(verdict=True, score=10)
```

가능한 결과가 정확히 두 가지인 관문과 요구 사항에는 이진 노드를 사용하세요.

### `NonBinaryJudgementNode`: 이름이 있는 결과 선택하기

`NonBinaryJudgementNode`는 근거를 여러 문자열 결과 중 하나로 분류합니다. 각 평결 문자열은 고유해야 하며 모호하지 않은 범주를 설명해야 합니다.

```python
quality = NonBinaryJudgementNode(criteria="Classify the response quality.")
quality.add_verdict(verdict="Excellent", score=10)
quality.add_verdict(verdict="Acceptable", score=6)
quality.add_verdict(verdict="Poor", score=2)
```

이진 통과/실패 결정으로는 유용한 구분을 잃게 될 때 사용하세요.

### 경로 끝내기: 점수 매기기 또는 계속하기

`add_verdict(...)`로 등록하는 모든 결과에는 목적지가 정확히 하나 있습니다.

- `score=<0-10>`은 경로를 끝내고 그 값을 지표의 0~1 점수로 변환합니다.
- `then=<node or metric>`은 다른 노드, `GEval` 또는 다른 `BaseMetric`으로 경로를 이어 갑니다.

DAG는 이렇게 끝납니다. 모든 경로는 결국 `score`를 할당하거나 평가를 지표에 넘기는 평결에 도달합니다. 여러 평결이 같은 하위 노드로 이어질 수 있으므로, 이것은 결정 트리를 재사용 가능한 그래프로 바꾸는 요소이기도 합니다.

### `DeepAcyclicGraph`: 완성된 그래프 검증하기

노드를 연결한 뒤 루트 노드를 `DeepAcyclicGraph`에 전달하세요. 생성 과정에서 노드 형태를 검증하고, 순환을 거부하고, 공유 노드의 의존성을 기록합니다. 모든 판정 노드가 평결을 전부 갖춘 뒤에만 그래프를 만드세요. 단일 턴 DAG와 멀티턴 DAG는 모두 같은 `DeepAcyclicGraph` 클래스를 사용합니다.

## 단일 턴 따라 하기

LLM 애플리케이션이 회의 전사를 올바른 형식으로 요약했는지 판단하는 사용자 지정 `DAGMetric`을 작성하겠습니다. 규칙은 다음과 같습니다.

- 회의 전사의 요약에는 "intro", "body", "conclusion" 제목이 있어야 합니다.
- 회의 전사의 요약은 "intro", "body", "conclusion" 제목을 올바른 순서로 제시해야 합니다.

다음은 형식의 정확성을 평가할 전사를 나타내는 예제 `LLMTestCase`입니다.

```python
from deepeval.test_case import LLMTestCase

test_case = LLMTestCase(
    input="""
Alice: "Today's agenda: product update, blockers, and marketing timeline. Bob, updates?"
Bob: "Core features are done, but we're optimizing performance for large datasets. Fixes by Friday, testing next week."
Alice: "Charlie, does this timeline work for marketing?"
Charlie: "We need finalized messaging by Monday."
Alice: "Bob, can we provide a stable version by then?"
Bob: "Yes, we'll share an early build."
Charlie: "Great, we'll start preparing assets."
Alice: "Plan: fixes by Friday, marketing prep Monday, sync next Wednesday. Thanks, everyone!"
""",
    actual_output="""
Intro:
Alice outlined the agenda: product updates, blockers, and marketing alignment.

Body:
Bob reported performance issues being optimized, with fixes expected by Friday. Charlie requested finalized messaging by Monday for marketing preparation. Bob confirmed an early stable build would be ready.

Conclusion:
The team aligned on next steps: engineering finalizing fixes, marketing preparing content, and a follow-up sync scheduled for Wednesday.
"""
)

```

### 결정 트리 만들기

먼저 루브릭에 대한 방향성 비순환 결정 그래프를 스케치하세요.

![요약에서 제목을 추출하고, intro, body, conclusion이 있는지 확인한 다음, 순서에 따라 0, 2, 4, 10점을 매기는 DAG](../../../deepeval/media/diagrams/in-house/metrics/dag-decision-tree-summary-headings.webp)

`actual_output`을 먼저 처리해 제목을 추출합니다. 그런 다음 그래프는 필수 제목이 모두 있는지 확인합니다. 제목이 빠져 있으면 점수 0으로 경로가 끝나고, 그렇지 않으면 제목의 순서가 얼마나 정확한지 분류하는 평가로 이어집니다.

!!! info "Info"
    어떤 작업 노드나 판정 노드든 `LLMTestCase`의 매개변수를 읽을 수 있습니다. 이 예제에서는 첫 노드만 `actual_output`을 읽고, 이후 노드는 부모가 제공한 추출된 제목을 평가합니다.

여기에서 `TaskNode`는 요약 제목을 추출하고, `BinaryJudgementNode`는 모든 제목이 있는지 판단하고, `NonBinaryJudgementNode`는 그 순서를 분류합니다. 선택된 평결이 최종 점수를 결정합니다.

!!! note "Note"
    이런 복잡함이 필요한지 의심하는 분도 있겠지만, 실제로는 처리를 많이 할수록 평가가 더 결정론적이 된다는 것을 금방 깨닫게 될 것입니다. 물론 요약 제목의 정확성과 순서를 한 단계로 합칠 수도 있지만, 기준이 복잡해질수록 평가 모델이 점점 더 환각을 일으킬 가능성이 높습니다.

### 코드로 DAG 구현하기

DAG는 **하향식** 으로 만듭니다. 먼저 노드를 정의한 다음, `add_node`와 `add_verdict`로 간선을 연결하세요. 위의 결정 트리와 같은 순서로 읽힙니다. 제목을 추출하고, 모두 있는지 확인한 다음, 순서를 확인합니다.

```python
from deepeval.test_case import SingleTurnParams
from deepeval.metrics.dag import (
    DeepAcyclicGraph,
    TaskNode,
    BinaryJudgementNode,
    NonBinaryJudgementNode,
)

# 1. Define your nodes
extract_headings_node = TaskNode(
    instructions="Extract all headings in `actual_output`",
    evaluation_params=[SingleTurnParams.ACTUAL_OUTPUT],
    output_label="Summary headings",
)
correct_headings_node = BinaryJudgementNode(
    criteria="Does the summary headings contain all three: 'intro', 'body', and 'conclusion'?",
)
correct_order_node = NonBinaryJudgementNode(
    criteria="Are the summary headings in the correct order: 'intro' => 'body' => 'conclusion'?",
)

# 2. Wire the graph top-down
extract_headings_node.add_node(correct_headings_node)
extract_headings_node.add_node(correct_order_node)

correct_headings_node.add_verdict(verdict=False, score=0)
correct_headings_node.add_verdict(verdict=True, then=correct_order_node)

correct_order_node.add_verdict(verdict="Yes", score=10)
correct_order_node.add_verdict(verdict="Two are out of order", score=4)
correct_order_node.add_verdict(verdict="All out of order", score=2)

# 3. Create the DAG
dag = DeepAcyclicGraph(root_nodes=[extract_headings_node])
```

각 노드 타입은 연결 메서드를 정확히 하나씩 제공합니다.

- **`TaskNode.add_node(child)`**: 하위 노드(다른 `TaskNode`, `BinaryJudgementNode` 또는 `NonBinaryJudgementNode`)를 연결합니다. 자식을 반환합니다. `add_node`는 `TaskNode`에만 있으며, 일반 하위 노드로 퍼져 나가는 것이 이 노드뿐이기 때문입니다.
- **`BinaryJudgementNode.add_verdict(...)` / `NonBinaryJudgementNode.add_verdict(verdict, *, score=None, then=None)`**: 판정 노드에 결과 하나를 연결합니다. `score`(0~10, 경로를 끝냄) **또는** `then`(다른 노드나 실행할 [`GEval`](../docs/metrics-llm-evals.md)/[`BaseMetric`](../docs/metrics-introduction.md)으로 평가를 이어 감) 중 **하나** 를 제공하세요.

DAG를 만들 때 기억해야 할 중요한 점이 세 가지 있습니다.

1. **현재 노드가 부모 노드의 출력에 의존하는 경우에만** 부모 노드로 이어지는 간선이 있어야 합니다.
2. 모든 작업 노드와 판정 노드는 어느 시점에든 `LLMTestCase`에 접근할 수 있습니다.
3. 모든 평결이 그래프를 끝내는 것은 아닙니다. `then`으로 만든 평결은 점수를 매기는 대신 다른 노드로 이어지지만, 모든 경로는 결국 `score`를 할당하거나 지표로 넘기는 평결에서 끝납니다.

**중요:** 이 예제에서 `extract_headings_node`가 `correct_order_node`도 가리키는 것을 볼 수 있습니다. `correct_order_node`의 `criteria`가 추출된 요약 제목에 의존하기 때문입니다. 그리고 `correct_order_node`는 `extract_headings_node`와 `correct_headings_node`의 `True` 평결 양쪽에서 재사용됩니다(두 부모가 모두 실행된 뒤에만 도달하는 공유 노드입니다).

!!! tip "Tip"
    `DAGMetric`을 더 쉽게 만들려면 먼저 평가가 취할 수 있는 모든 기준과 여러 경로를 스케치하는 것을 목표로 하세요.

### `DAGMetric` 만들기

이제 DAG가 있으니 `DAGMetric`을 만들 때 제공하기만 하면 됩니다.

```python
from deepeval.metrics import DAGMetric

...
format_correctness = DAGMetric(name="Format Correctness", dag=dag)
format_correctness.measure(test_case)
print(format_correctness.score)
```

이 지표는 0과 1 사이로 정규화된 점수를 반환합니다. `threshold`, `model`, `include_reason`, `strict_mode`, `async_mode` 같은 구성 옵션은 [DAG 지표 레퍼런스](../docs/metrics-dag.md)를 참고하세요.

### 또 다른 단일 턴 예제: 고객 지원 응답에 관문 두기

모든 DAG에 전처리 단계가 필요한 것은 아닙니다. 이 더 작은 예제는 곧바로 정책 위반을 확인한 다음, 계속해도 안전할 때만 응답 품질에 등급을 매깁니다.

```python
from deepeval.metrics import DAGMetric
from deepeval.metrics.dag import (
    BinaryJudgementNode,
    NonBinaryJudgementNode,
    DeepAcyclicGraph,
)
from deepeval.test_case import SingleTurnParams

policy_check = BinaryJudgementNode(
    criteria="Does the response promise a refund outside the stated policy?",
    evaluation_params=[SingleTurnParams.ACTUAL_OUTPUT],
)
response_quality = NonBinaryJudgementNode(
    criteria="Classify the support response using one of the available quality levels.",
    evaluation_params=[SingleTurnParams.ACTUAL_OUTPUT],
)

policy_check.add_verdict(verdict=True, score=0)
policy_check.add_verdict(verdict=False, then=response_quality)

response_quality.add_verdict(verdict="Helpful and clear", score=10)
response_quality.add_verdict(verdict="Helpful but unclear", score=6)
response_quality.add_verdict(verdict="Dismissive", score=2)

support_dag = DeepAcyclicGraph(root_nodes=[policy_check])
support_metric = DAGMetric(name="Support Response Quality", dag=support_dag)
```

이 형태는 **관문 두기(gating)** 에 유용합니다. 엄격한 요구 사항은 평가를 즉시 끝낼 수 있고, 받아들일 수 있는 응답은 더 세밀한 판단으로 이어집니다.

## 멀티턴 따라 하기

지금까지는 모두 단일 `LLMTestCase`에 점수를 매겼습니다. **멀티턴** DAG는 대신 `ConversationalDAGMetric`과, `ConversationalTestCase`에서 `MultiTurnParams`를 읽는 `Conversational` 노드 변형을 사용해 대화 전체를 평가합니다.

*장난기 많은 챗봇* 이 자신의 역할을 올바르게 수행하는지 평가하는 DAG를 만들겠습니다. 장난기 있는 어조를 유지하면서 사용자의 요청을 충족해야 합니다. 평가할 대화는 다음과 같습니다.

```python
from deepeval.test_case import ConversationalTestCase, Turn

convo_test_case = ConversationalTestCase(
    turns=[
        Turn(role="user", content="what's the weather like today?"),
        Turn(role="assistant", content="Where do you live bro? T~T"),
        Turn(role="user", content="Just tell me the weather in Paris"),
        Turn(role="assistant", content="The weather in Paris today is sunny and 24°C."),
        Turn(role="user", content="Should I take an umbrella?"),
        Turn(role="assistant", content="You trying to be stylish? I don't recommend it."),
    ]
)
```

대화를 눈으로 훑어보기만 해도 사용자의 요청은 충족되었지만 어시스턴트가 무례했을 수 있다는 것을 알 수 있습니다. 여기에서는 일반적인 `ConversationalGEval`이 잘 통하지 않을 수 있으므로, 대화를 단계별로 평가하는 결정론적 결정 트리를 만들어 보겠습니다.

만들려는 결정 트리는 다음과 같습니다.

![채팅의 어시스턴트 응답을 요약하고, 사용자에게 답했는지 확인한 다음, 어시스턴트의 어조에 따라 0, 5, 10점을 매기는 대화형 DAG](../../../deepeval/media/diagrams/in-house/metrics/conversational-dag.webp)

### 그래프 구성하기

### 대화 요약하기

대화가 길어지면 요약이 핵심 정보에 평가의 초점을 맞추는 데 도움이 될 수 있습니다. `ConversationalTaskNode`를 사용하면 테스트 케이스에 대해 이런 작업을 수행할 수 있습니다.

```python
from deepeval.metrics.conversational_dag import ConversationalTaskNode
from deepeval.test_case import MultiTurnParams

task_node = ConversationalTaskNode(
    instructions="Summarize the conversation and explain assistant's behaviour overall.",
    output_label="Summary",
    evaluation_params=[MultiTurnParams.ROLE, MultiTurnParams.CONTENT],
)
```

필요에 따라 대화의 일부에만 초점을 맞추도록 `turn_window`를 전달할 수도 있습니다. 이 노드의 자식은 나중에 DAG를 연결할 때 이어 붙이겠습니다.

!!! note "Note"
    더 나은 컨텍스트를 위해 턴을 추출하는 것에 평가가 의존한다면 작업 노드로 시작하는 것이 유용하지만, 모든 DAG에 필수는 아닙니다. (어떤 노드든 루트 노드로 사용할 수 있습니다)

### 사용자 만족도 평가하기

여기의 사용자 만족도 같은 결정은 **예** 또는 **아니요** 로 답하는 단순한 닫힌 질문일 수 있습니다. 이진 결정으로 분류할 수 있는 판정에는 `ConversationalBinaryJudgementNode`를 사용하겠습니다.

```python
from deepeval.metrics.conversational_dag import ConversationalBinaryJudgementNode

binary_node = ConversationalBinaryJudgementNode(
    criteria="Do the assistant's replies satisfy user's questions?",
)
binary_node.add_verdict(verdict=False, score=0)
binary_node.add_verdict(verdict=True, score=10)
```

여기에서 만족에 대한 `score`는 10입니다. DAG를 연결할 때 이를 `then=non_binary_node`로 바꾸어, 만족한 사용자가 새 경로로 이어지게 하겠습니다.

### 어시스턴트의 행동 판정하기

행동 분석 같은 결정은 다중 클래스 분류일 수 있습니다. `ConversationalNonBinaryJudgementNode`를 사용해, 평결에서 주어진 선택지 리스트 중에서 어시스턴트의 행동을 분류하겠습니다.

```python
from deepeval.metrics.conversational_dag import ConversationalNonBinaryJudgementNode

non_binary_node = ConversationalNonBinaryJudgementNode(
    criteria="How was the assistant's behaviour towards user?",
)
non_binary_node.add_verdict(verdict="Rude", score=0)
non_binary_node.add_verdict(verdict="Neutral", score=5)
non_binary_node.add_verdict(verdict="Playful", score=10)
```

!!! note "Note"
    `ConversationalNonBinaryJudgementNode`는 자식의 평결 값 중 하나만 자동으로 출력합니다. 기준에 추가 지시를 제공할 필요가 없습니다.

이것이 DAG의 마지막 노드입니다.

### DAG 연결하기

이제 노드를 **하향식** 으로 연결합니다. 각 노드를 정의한 다음 `add_node`와 `add_verdict`로 간선을 연결하세요. 요약하고, 만족도를 확인한 다음, 행동을 판정하는 평가 흐름과 같은 순서로 읽힙니다.

```python
from deepeval.metrics.dag import DeepAcyclicGraph
from deepeval.metrics.conversational_dag import (
    ConversationalTaskNode,
    ConversationalBinaryJudgementNode,
    ConversationalNonBinaryJudgementNode,
)
from deepeval.test_case import MultiTurnParams

task_node = ConversationalTaskNode(
    instructions="Summarize the conversation and explain assistant's behaviour overall.",
    output_label="Summary",
    evaluation_params=[MultiTurnParams.ROLE, MultiTurnParams.CONTENT],
)
binary_node = ConversationalBinaryJudgementNode(criteria="Do the assistant's replies satisfy user's questions?")
non_binary_node = ConversationalNonBinaryJudgementNode(criteria="How was the assistant's behaviour towards user?")

task_node.add_node(binary_node)
binary_node.add_verdict(verdict=False, score=0)
binary_node.add_verdict(verdict=True, then=non_binary_node) # connect the node here
non_binary_node.add_verdict(verdict="Rude", score=0)
non_binary_node.add_verdict(verdict="Neutral", score=5)
non_binary_node.add_verdict(verdict="Playful", score=10)

dag = DeepAcyclicGraph(root_nodes=[task_node])
```

만족한 사용자(`binary_node`의 `True` 평결)가 `then=`을 통해 `non_binary_node`로 이어지고, `binary_node`가 `task_node`에 연결되어 요약이 추출된 뒤에 실행되는 것을 볼 수 있습니다.

✅ 이제 위의 테스트 케이스 예제를 평가하는 멀티턴 DAG를 성공적으로 만들었습니다. 이 DAG가 하는 일은 다음과 같습니다.

- `ConversationalTaskNode`를 사용해 대화 요약하기
- `ConversationalBinaryJudgementNode`를 사용해 사용자 만족도 판단하기
- `ConversationalNonBinaryJudgementNode`를 사용해 어시스턴트의 행동 분류하기

### `ConversationalDAGMetric` 만들기

이제 이 그래프를 `ConversationalDAGMetric`에 전달하고 평가를 실행할 수 있습니다.

```python title="main.py"
from deepeval import evaluate
from deepeval.metrics import ConversationalDAGMetric

playful_chatbot_metric = ConversationalDAGMetric(name="Playful Chatbot", dag=dag)

evaluate([convo_test_case], [playful_chatbot_metric])
```

우리의 DAG에 따르면 위 대화를 무엇으로 분류하시겠습니까? [이 colab 노트북](https://github.com/confident-ai/deepeval/tree/main/examples/dag-examples/conversational_dag.ipynb)에서 평가를 실행하고 여러분의 평가를 `ConversationalDAGMetric`의 결과와 비교해 보세요.

구성 옵션과 전체 멀티턴 노드 레퍼런스는 [대화형 DAG 지표 레퍼런스](../docs/metrics-conversational-dag.md)를 참고하세요.
