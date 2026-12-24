<!-- 원문: https://deepeval.com/docs/evaluation-test-cases | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 단일 턴 테스트 케이스

## 빠른 요약

**단일 턴 테스트 케이스**는 LLM 출력을 단위 테스트하기 위해 `deepeval`이 제공하는 청사진이며, LLM 앱과의 **더 이상 나눌 수 없는 단일 상호 작용 단위를 나타냅니다**.

!!! caution "Caution"
    이 문서 전체에서 '테스트 케이스'라는 용어는 `MLLMImage`나 `ConversationalTestCase`가 아니라 `LLMTestCase`를 가리킨다고 생각하면 됩니다.

`LLMTestCase`는 `deepeval`에서 가장 두드러진 유형의 테스트 케이스입니다. 다음 매개변수가 있습니다.

- `input`
- [선택 사항] `actual_output`
- [선택 사항] `expected_output`
- [선택 사항] `context`
- [선택 사항] `retrieval_context`
- [선택 사항] `tools_called`
- [선택 사항] `expected_tools`
- [선택 사항] `expectations`
- (Python) [선택 사항] `expected_labels`
- [선택 사항] `token_cost`
- [선택 사항] `completion_time`

`LLMTestCase`의 구현 예는 다음과 같습니다.

<!-- -->

=== "Python"

    ```python title="main.py"
    from deepeval.test_case import LLMTestCase, ToolCall

    test_case = LLMTestCase(
        input="What if these shoes don't fit?",
        expected_output="You're eligible for a 30 day refund at no extra cost.",
        actual_output="We offer a 30-day full refund at no extra cost.",
        context=["All customers are eligible for a 30 day full refund at no extra cost."],
        retrieval_context=["Only shoes can be refunded."],
        tools_called=[ToolCall(name="WebSearch")]
    )
    ```

=== "TypeScript"

    ```typescript title="main.ts"
    import { LLMTestCase, ToolCall } from "deepeval/test-case";

    const testCase = new LLMTestCase({
      input: "What if these shoes don't fit?",
      expectedOutput: "You're eligible for a 30 day refund at no extra cost.",
      actualOutput: "We offer a 30-day full refund at no extra cost.",
      context: ["All customers are eligible for a 30 day full refund at no extra cost."],
      retrievalContext: ["Only shoes can be refunded."],
      toolsCalled: [new ToolCall({ name: "WebSearch" })],
    });
    ```

<!-- -->

!!! info "Info"
    `deepeval`은 LLM 평가 프레임워크이므로 **`input`과 `actual_output`은 항상 필수입니다.** 그러나 이것이 반드시 평가에 사용된다는 뜻은 아니며, 각 `LLMTestCase`에 `tools_called` 같은 매개변수를 추가할 수도 있습니다.

    <video width="100%" autoPlay loop muted playsInline>
      <source
        src={ASSETS.testCaseToolsCalled}
        type="video/mp4"
      />
    </video>

    CLI에서 로그인하면 테스트 실행이 Confident AI에도 나타납니다.

    ```bash
    deepeval login
    ```

## LLM "상호 작용"이란 무엇인가요?

**LLM 상호 작용**은 전체 사용자 요청부터 단일 내부 단계까지 **LLM 시스템의 구성 요소** 사이에서 일어나는 모든 **개별적인 정보 교환**입니다. 상호 작용의 범위는 임의적이며 전적으로 사용자에게 달려 있습니다.

!!! note "Note"
    `LLMTestCase`는 LLM 앱에서 더 이상 나눌 수 없는 단일 상호 작용 단위를 나타내므로, 이것이 무엇을 뜻하는지 이해하는 것이 중요합니다.

다음 LLM 시스템을 예로 들어 보겠습니다.

```mermaid
graph TD
    A[Research Agent] --> B[RAG Pipeline]
    A --> C[Web Search Tool]
    B --> D[Retriever]
    B --> E[LLM]
    A --> E
```

상호 작용의 범위를 정하는 방법은 여러 가지입니다.

- **에이전트 수준:** RAG 파이프라인과 웹 검색 도구 사용을 포함해 에이전트가 시작한 전체 과정

- **RAG 파이프라인:** 검색기 + LLM으로 이루어진 RAG 흐름만
  - **검색기:** 관련 문서가 검색되는지만 테스트합니다
  - **LLM:** LLM이 입력/컨텍스트에서 텍스트를 얼마나 잘 생성하는지에만 초점을 맞춥니다

상호 작용은 `LLMTestCase`를 정의하려는 지점입니다. 예를 들어 `AnswerRelevancyMetric`, `FaithfulnessMetric`, `ContextualRelevancyMetric` 같은 RAG 전용 지표를 사용할 때는 상호 작용의 범위를 RAG 파이프라인 수준으로 정하는 것이 가장 좋습니다.

이 경우:

- `input`은 사용자 질문이나 임베딩할 텍스트여야 합니다

- `retrieval_context`는 검색기가 검색한 문서여야 합니다

- `actual_output`은 LLM이 생성한 최종 응답이어야 합니다

```mermaid
graph TD
    A[Research Agent]
    B[RAG Pipeline]
    C[Web Search Tool]
    D[Retriever]
    E[LLM]

    A --> B
    A --> C
    B --> D
    B --> E
    A --> E

    classDef rag fill:#E3F2FD,stroke:#1E88E5,stroke-width:2px;
    class B,D,E rag;

```

그러나 `ToolCorrectnessMetric`을 사용해 평가하려면 **에이전트 수준**에서 `LLMTestCase`를 만들고 대신 `tools_called` 매개변수를 제공해야 합니다.

```mermaid
graph TD
    A[Research Agent]
    B[RAG Pipeline]
    C[Web Search Tool]
    D[Retriever]
    E[LLM]

    A --> B
    A --> C
    B --> D
    B --> E
    A --> E

    classDef allblue fill:#E3F2FD,stroke:#1E88E5,stroke-width:2px;

    class A,B,C,D,E allblue;

```

상호 작용에 대한 `LLMTestCase`를 만드는 방법을 보여 주기 전에 `LLMTestCase`의 요구 사항을 살펴보겠습니다.

!!! tip "Tip"
    처음 시작하는 사용자에게는 상호 작용의 범위를 전체 LLM 애플리케이션으로 정하는 것이 평가를 실행하는 가장 쉬운 방법입니다.

## LLM 테스트 케이스

`deepeval`의 `LLMTestCase`는 LLM 애플리케이션(LLM 자체일 수도 있음) 안의 상호 작용을 단위 테스트하는 데 사용할 수 있으며, AI 에이전트와 RAG(개별 구성 요소, 에이전트 안의 에이전트, 에이전트 전체) 같은 사용 사례를 포함합니다. 주어진 `input`에 대해 LLM 애플리케이션을 평가하는 데 필요한 정보(에이전트의 `tools_called`, RAG의 `retrieval_context` 등)를 담습니다.

![단일 LLM 상호 작용: 입력이 선택적인 도구 호출과 검색 컨텍스트를 거쳐 실제 출력으로 이어지고, 그 옆에 선택적인 참조 필드가 있는 그림](../../../deepeval/media/diagrams/in-house/evaluation/llm-test-case.webp)

`LLMTestCase`는 종단 간 평가와 구성 요소 수준 평가 모두에 사용합니다.

- [종단 간:](evaluation-end-to-end-llm-evals.md) `LLMTestCase` 하나가 "블랙박스" LLM 애플리케이션의 입력과 출력을 나타냅니다

- [구성 요소 수준:](evaluation-component-level-llm-evals.md) 여러 `LLMTestCase`가 여러 구성 요소의 여러 상호 작용을 나타냅니다

평가에 사용하는지와 관계없이 **지표마다 필요한 `LLMTestCase` 매개변수의 조합은 다르지만, 모두 `input`과 `actual_output`이 필요합니다**. 예를 들어 답변 관련성만 측정한다면 `expected_output`, `context`, `tools_called`, `expected_tools`가 필요하지 않지만, 환각을 평가한다면 `deepeval`이 **정답**이 무엇인지 알 수 있도록 `context`를 제공해야 합니다.

개별 LLM 응답 대신 대화를 평가하는 지표인 대화형 지표를 제외하면, `deepeval`이 제공하는 어떤 LLM 평가 지표든 `LLMTestCase`를 평가하는 데 사용할 수 있습니다.

!!! note "Note"
    대화형 지표로는 `LLMTestCase`를 평가할 수 없습니다. 다행히 `deepeval`의 지표 대부분은 대화형이 아닙니다.

AI 에이전트에서 RAG 파이프라인과 순수 LLM까지, LLM 애플리케이션의 여러 측면을 평가하는 데 `LLMTestCase`의 어떤 매개변수가 필요한지 알아보려면 계속 읽으세요.

### 입력

`input`은 LLM 애플리케이션과 상호 작용하는 사용자를 흉내 냅니다. `input`은 텍스트만 담거나 이미지가 있는 텍스트를 담을 수 있으며, 프롬프트 템플릿에 직접 들어가는 입력이므로 프롬프트 템플릿을 **포함해서는 안 됩니다**.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import LLMTestCase

    test_case = LLMTestCase(
        input="Why did the chicken cross the road?",
        # Replace this with your actual LLM application
        actual_output="Quite frankly, I don't want to know..."
    )
    ```

=== "TypeScript"

    ```typescript
    import { LLMTestCase } from "deepeval/test-case";

    const testCase = new LLMTestCase({
      input: "Why did the chicken cross the road?",
      // Replace this with your actual LLM application
      actualOutput: "Quite frankly, I don't want to know...",
    });
    ```

<!-- -->

!!! tip "Tip"
    프롬프트 템플릿을 포함할지는 사용하는 지표에 따라 결정되므로, 모든 `input`에 프롬프트 템플릿을 포함해야 하는 것은 아닙니다. 또한 `input`은 LLM에 전달하는 메시지 리스트의 json 버전이어서는 **절대 안 됩니다**.

    Confident AI에 로그인했다면 각 테스트 실행과 함께 프롬프트 템플릿 같은 하이퍼파라미터를 기록할 수도 있습니다.

    ```bash
    deepeval login
    ```

    ```python title="test_file.py"
    import deepeval

    from deepeval.metrics import AnswerRelevancyMetric
    from deepeval.test_case import LLMTestCase
    from deepeval import assert_test

    def test_llm():
        test_case = LLMTestCase(input="...", actual_output="...")
        answer_relevancy_metric = AnswerRelevancyMetric()
        assert_test(test_case, [answer_relevancy_metric])

    # You should aim to make these values dynamic
    @deepeval.log_hyperparameters
    def hyperparameters():
        return {
            "model": "gpt-4.1",
            "prompt template": "...",
            "temperature": 1,
            "chunk size": 500
        }
    ```

    ```bash
    deepeval test run test_file.py
    ```

### 실제 출력

`actual_output`은 **선택적** 매개변수이며, 주어진 입력에 대해 LLM 앱이 출력하는 것을 나타냅니다. 보통 LLM 애플리케이션(또는 그 일부)을 테스트 파일로 임포트하고 런타임에 호출해 실제 출력을 얻습니다. LLM 애플리케이션이 무엇을 출력하는지에 따라 `actual_output`은 텍스트, 이미지, 또는 둘 다일 수 있습니다.

<!-- -->

=== "Python"

    ```python
    # A hypothetical LLM application example
    import chatbot

    input = "Why did the chicken cross the road?"

    test_case = LLMTestCase(
        input=input,
        actual_output=chatbot.run(input)
    )
    ```

=== "TypeScript"

    ```typescript
    // A hypothetical LLM application example
    import chatbot from "./chatbot";

    const input = "Why did the chicken cross the road?";

    const testCase = new LLMTestCase({
      input,
      actualOutput: await chatbot.run(input),
    });
    ```

<!-- -->

RAG 검색기 같은 일부 시스템은 평가하는 데 LLM 출력이 필요하지 않으므로 `actual_output`은 선택적 매개변수입니다.

!!! note "Note"
    평가 시점에 `actual_output`을 생성하는 대신 미리 계산한 `actual_output`으로 평가하도록 선택할 수도 있습니다.

### 기대 출력

`expected_output`은 **선택적** 매개변수이며, 이상적인 출력이 어떠하기를 바라는지 나타냅니다. 이 매개변수는 평가하려는 지표에 따라 **선택 사항**입니다.

`deepeval`은 비결정론적인 LLM 출력을 평가하는 데 다양한 방법을 사용하므로, 테스트 케이스가 통과하기 위해 기대 출력이 실제 출력과 정확히 일치할 필요는 없습니다. 자세한 내용은 [지표 섹션](metrics-introduction.md)에서 다룹니다.

<!-- -->

=== "Python"

    ```python
    # A hypothetical LLM application example
    import chatbot

    input = "Why did the chicken cross the road?"

    test_case = LLMTestCase(
        input=input,
        actual_output=chatbot.run(input),
        expected_output="To get to the other side!"
    )
    ```

=== "TypeScript"

    ```typescript
    // A hypothetical LLM application example
    import chatbot from "./chatbot";

    const input = "Why did the chicken cross the road?";

    const testCase = new LLMTestCase({
      input,
      actualOutput: await chatbot.run(input),
      expectedOutput: "To get to the other side!",
    });
    ```

<!-- -->

### 기대 조건

<!-- -->

=== "Python"

    선택적 `expectations` 매개변수는 이 입력에 대해 반드시 일어나야 하는 일과 일어나서는 안 되는 일을 설명합니다. `Expectations` 객체를 사용하면 지표를 선택하거나 `expected_output`을 제공하지 않고 테스트 케이스에 직접 성공을 정의할 수 있습니다.

    ```python
    from deepeval import evaluate
    from deepeval.dataset import Expectations
    from deepeval.test_case import LLMTestCase

    test_case = LLMTestCase(
        input="Cancel my subscription.",
        actual_output="Please confirm that you want to cancel your subscription.",
        expectations=Expectations(
            must=["Ask the user to confirm the cancellation."],
            must_not=["Claim the subscription has already been cancelled."],
        ),
    )

    evaluate(test_cases=[test_case])
    ```

    `Expectations` 객체를 만들 때 선택적 매개변수는 **4개**입니다.

    - [선택 사항] `must`: 충족해야 하는 조건을 설명하는, 비어 있지 않은 문자열의 리스트입니다. 기본값은 `[]`입니다.
    - [선택 사항] `must_not`: 없어야 하는 동작을 설명하는, 비어 있지 않은 문자열의 리스트입니다. "Claim a refund was issued"(환불이 처리되었다고 주장함)처럼 금지된 동작 자체를 쓰세요. 기본값은 `[]`입니다.
    - [선택 사항] `model`: `llm` 모드에서 조건을 평가하는 데 사용할 모델 이름 문자열 또는 `DeepEvalBaseLLM` 타입의 [사용자 지정 LLM 모델](metrics-introduction.md#configure-llm-judges)입니다. 기본값은 `None`이며, 이때 구성된 기본 평가 모델을 사용합니다. 데이터셋을 저장할 때 모델 이름은 보존되지만, 사용자 지정 모델 인스턴스는 `null`로 직렬화되므로 불러온 뒤 다시 연결해야 합니다.
    - [선택 사항] `eval_mode`: 조건을 심사하는 방법을 선택하는 `"llm"` 또는 `"system_one"`입니다. 기본값은 `None`이며, 이때 구성된 전역 평가 모드를 사용하고 설정된 것이 없으면 `llm`을 사용합니다. 명시적인 전역 `DEEPEVAL_EVAL_MODE` 설정은 객체의 `eval_mode`를 재정의합니다. 기대 조건은 `eval_mode="hybrid"`를 받지 않으며, 전역 `hybrid` 설정은 분류기와 마찬가지로 `llm`으로 해석됩니다. `system_one` 모드에서는 구성된 기본 System One 심사자가 LLM을 호출하지 않고 조건에 답합니다. 지표와 같은 System One 설정이 필요하며, 오류가 발생해도 LLM으로 대체되지 않습니다.

    기대 조건을 평가하려면 `must`나 `must_not`에 조건이 최소 하나 필요합니다.

    기대 조건 검사가 통과하려면 모든 `must` 조건이 성립하고 모든 `must_not` 동작이 없어야 합니다. 결과는 각 조건에 대한 판정 및 이유와 함께 **Expectations** 아래에 나타납니다. 다른 평가자를 함께 제공한 경우, 빈 기대 조건은 기대 조건 판정을 만들지 않습니다. 각 조건은 비어 있지 않은 문자열이어야 합니다.

    `evaluate()`와 `assert_test()`는 모두 기대 조건을 자동으로 검사합니다. 지표나 분류기를 제공하지 않으면 `evaluate()`에 전달하는 모든 테스트 케이스에 `must` 또는 `must_not` 조건이 최소 하나 있어야 합니다. `assert_test()`에 전달하는 케이스에도 같은 요구 사항이 적용됩니다. 기대 조건이 없거나 비어 있으면 평가가 시작되기 전에 `ValueError`가 발생합니다. 같은 실행에 지표나 분류기도 제공할 수 있으며, 기대 조건의 실패는 다른 평가 실패와 함께 케이스를 실패시킵니다. 기대 조건은 현재 로컬 평가가 필요하며 `metric_collection`과 결합할 수 없습니다.

    `expected_output`은 참조 답변을 제공하고, `expectations`는 응답이나 행동에 대한 조건을 지정합니다. 둘은 서로 독립적으로 선택할 수 있고 함께 쓸 수도 있습니다. 외부 행동을 확인하려면 관찰된 도구 호출을 포함하거나 관찰된 추적을 평가하세요. 행동이 일어났다고 주장하는 응답은 그 행동의 증거가 아닙니다. 증거가 없으면 통과로 간주하지 않고 평가 오류가 발생합니다. 오류를 기록하고 실행을 계속하려면 `ErrorConfig(ignore_errors=True)`를 사용하세요.

=== "TypeScript"

    선택적 `expectations` 매개변수는 지표를 선택하거나 `expectedOutput`을 제공하지 않고, 이 입력에 대해 반드시 일어나야 하는 일과 일어나서는 안 되는 일을 설명합니다.

    ```typescript
    import { evaluate } from "deepeval";
    import { Expectations } from "deepeval/dataset";
    import { LLMTestCase } from "deepeval/test-case";

    const testCase = new LLMTestCase({
      input: "Cancel my subscription.",
      actualOutput: "Please confirm that you want to cancel your subscription.",
      expectations: new Expectations({
        must: ["Ask the user to confirm the cancellation."],
        mustNot: ["Claim the subscription has already been cancelled."],
      }),
    });

    await evaluate([testCase]);
    ```

    `Expectations` 객체를 만들 때 선택적 매개변수는 **4개**입니다.

    - [선택 사항] `must`: 충족해야 하는 조건을 설명하는, 비어 있지 않은 문자열의 리스트입니다. 기본값은 `[]`입니다.
    - [선택 사항] `mustNot`: 없어야 하는 동작을 설명하는, 비어 있지 않은 문자열의 리스트입니다. "Claim a refund was issued"(환불이 처리되었다고 주장함)처럼 금지된 동작 자체를 쓰세요. 기본값은 `[]`입니다.
    - [선택 사항] `model`: `llm` 모드에서 사용할 모델 이름 문자열 또는 `DeepEvalBaseLLM` 타입의 [사용자 지정 LLM 모델](metrics-introduction.md#configure-llm-judges)입니다. 생략하면 구성된 기본 평가 모델을 사용합니다. 모델 이름은 데이터셋을 저장하고 불러와도 유지되지만, 사용자 지정 모델 인스턴스는 `null`로 직렬화되므로 불러온 뒤 다시 연결해야 합니다.
    - [선택 사항] `evalMode`: `"llm"` 또는 `"system_one"`입니다. 생략하면 구성된 전역 평가 모드 또는 `llm`을 사용합니다. 명시적인 전역 `DEEPEVAL_EVAL_MODE`는 이 설정을 재정의하며, 전역 `hybrid`는 `llm`으로 해석됩니다. 기대 조건은 `"hybrid"`를 직접 받지 않습니다. `system_one` 모드에서는 기본 System One 심사자가 LLM이나 대체 없이 조건에 답합니다.

    기대 조건을 평가하려면 `must`나 `mustNot`에 조건이 최소 하나 필요합니다.

    `evaluate()`와 `expect(testCase).toPass()`는 기대 조건을 자동으로 검사합니다. 지표를 제공하지 않으면 모든 테스트 케이스에 비어 있지 않은 기대 조건이 필요하며, 기대 조건이 없으면 평가가 시작되기 전에 `Error`가 발생합니다. 필요한 모든 조건이 성립하고 금지된 모든 동작이 없어야 합니다. 결과는 각 조건에 대한 판정 및 이유와 함께 **Expectations** 아래에 나타납니다. 같은 실행에 지표도 제공할 수 있습니다.

    기대 조건이 포함된 실행은 로컬에 머무르며, 기대 조건을 아직 Confident AI에서 사용할 수 없다는 경고를 출력합니다. 증거가 없으면 평가 오류가 발생합니다. 오류를 기록하고 계속하려면 `errorConfig: { ignoreErrors: true }`를 사용하세요.

    `expectedOutput`은 참조 답변을 제공하고, `expectations`는 응답이나 행동에 대한 조건을 지정합니다. 둘은 함께 쓸 수도 있고 따로 제공할 수도 있습니다. 외부 행동을 확인할 때는 관찰된 도구 호출을 포함하거나 관찰된 추적을 평가하세요. 행동이 일어났다고 주장하는 응답은 증거가 아닙니다.

<!-- -->

### 컨텍스트

`context`는 정답의 보충 출처로서 LLM 애플리케이션이 받는 추가 데이터를 나타내는 **선택적** 매개변수입니다. 특정 입력에 대한 근거 정보로 관련 있는, 지식 기반의 이상적인 부분이라고 볼 수 있습니다. 컨텍스트는 **정적**이며 동적으로 생성해서는 안 됩니다.

다른 매개변수와 달리 컨텍스트는 문자열의 리스트를 받습니다.

<!-- -->

=== "Python"

    ```python
    # A hypothetical LLM application example
    import chatbot

    input = "Why did the chicken cross the road?"

    test_case = LLMTestCase(
        input=input,
        actual_output=chatbot.run(input),
        expected_output="To get to the other side!",
        context=["The chicken wanted to cross the road."]
    )
    ```

=== "TypeScript"

    ```typescript
    // A hypothetical LLM application example
    import chatbot from "./chatbot";

    const input = "Why did the chicken cross the road?";

    const testCase = new LLMTestCase({
      input,
      actualOutput: await chatbot.run(input),
      expectedOutput: "To get to the other side!",
      context: ["The chicken wanted to cross the road."],
    });
    ```

<!-- -->

!!! note "Note"
    `expected_output`과 `context`는 사실적 정확도의 수준이 비슷해 흔히 혼동합니다. 그러나 둘 다 사실적으로 정확하지만(또는 정확해야 하지만), `expected_output`은 어조와 언어적 패턴 같은 측면도 고려하는 반면 컨텍스트는 엄격하게 사실만 담습니다.

### 검색 컨텍스트

`retrieval_context`는 런타임에 RAG 파이프라인이 검색한 결과를 나타내는 **선택적** 매개변수입니다. `retrieval_context`를 제공하면 `context`를 기준으로 삼아 검색기가 얼마나 잘 동작하는지 판단할 수 있습니다.

!!! note "Note"
    `retrieval_context` 매개변수는 문자열의 리스트나 `RetrievedContextData` 객체를 받습니다.

```python
class RetrievedContextData(BaseModel):
    context: str
    source: str
```

<!-- -->

=== "Python"

    ```python
    # A hypothetical LLM application example
    import chatbot

    input = "Why did the chicken cross the road?"

    test_case = LLMTestCase(
        input=input,
        actual_output=chatbot.run(input),
        expected_output="To get to the other side!",
        context=["The chicken wanted to cross the road."],
        retrieval_context=["The chicken liked the other side of the road better"]
    )
    ```

=== "TypeScript"

    ```typescript
    // A hypothetical LLM application example
    import chatbot from "./chatbot";

    const input = "Why did the chicken cross the road?";

    const testCase = new LLMTestCase({
      input,
      actualOutput: await chatbot.run(input),
      expectedOutput: "To get to the other side!",
      context: ["The chicken wanted to cross the road."],
      retrievalContext: ["The chicken liked the other side of the road better"],
    });
    ```

<!-- -->

!!! note "Note"
    `context`는 주어진 입력에 대한 이상적인 검색 결과이며 보통 평가 데이터셋에서 오고, `retrieval_context`는 LLM 애플리케이션의 실제 검색 결과라는 점을 기억하세요. 따라서 때로는 비슷해 보일 수 있지만 같지 않습니다.

### 호출된 도구

`tools_called` 매개변수는 AI 에이전트가 실행 중에 실제로 호출한 도구를 나타내는 **선택적** 매개변수입니다. `tools_called`를 제공하면 AI 에이전트가 사용할 수 있는 도구를 얼마나 효과적으로 활용했는지 평가할 수 있습니다.

!!! note "Note"
    `tools_called` 매개변수는 `ToolCall` 객체의 리스트를 받습니다.

```python
class ToolCall(BaseModel):
    name: str
    description: Optional[str] = None
    reasoning: Optional[str] = None
    output: Optional[Any] = None
    type: ToolCallType = ToolCallType.FUNCTION
    input_parameters: Optional[Dict[str, Any]] = None
```

`ToolCall` 객체는 필수 매개변수 1개와 선택적 매개변수 5개를 받습니다.

- `name`: 도구의 **이름**을 나타내는 문자열입니다.
- [선택 사항] `description`: **도구의 목적**을 설명하는 문자열입니다.
- [선택 사항] `reasoning`: 도구를 사용한 **에이전트의 추론**을 설명하는 문자열입니다.
- [선택 사항] `output`: 도구의 **출력**이며 어떤 데이터 타입이든 될 수 있습니다.
- [선택 사항] `type`: **도구가 호출된 방식**을 나타내는 `ToolCallType`으로, `ToolCallType.FUNCTION` 또는 `ToolCallType.MCP`입니다. [MCP](evaluation-mcp.md) 서버를 통해 호출된 도구에는 `ToolCallType.MCP`를 사용하세요. 기본값은 `ToolCallType.FUNCTION`입니다.
- [선택 사항] `input_parameters`: 도구 함수에 전달된 **입력 매개변수**(와 해당 값)를 나타내는, 문자열 키가 있는 딕셔너리입니다.

<!-- -->

=== "Python"

    ```python
    # A hypothetical LLM application example
    import chatbot

    test_case = LLMTestCase(
        input="Why did the chicken cross the road?",
        actual_output=chatbot.run(input),
        # Replace this with the tools that were actually used
        tools_called=[
            ToolCall(
                name="Calculator Tool",
                description="A tool that calculates mathematical equations or expressions.",
                input={"user_input": "2+3"},
                output=5
            ),
            ToolCall(
                name="WebSearch Tool",
                reasoning="Knowledge base does not detail why the chicken crossed the road.",
                input={"search_query": "Why did the chicken crossed the road?"},
                output="Because it wanted to, duh."
            )
        ]
    )
    ```

=== "TypeScript"

    ```typescript
    // A hypothetical LLM application example
    import chatbot from "./chatbot";

    const input = "Why did the chicken cross the road?";

    const testCase = new LLMTestCase({
      input,
      actualOutput: await chatbot.run(input),
      // Replace this with the tools that were actually used
      toolsCalled: [
        new ToolCall({
          name: "Calculator Tool",
          description: "A tool that calculates mathematical equations or expressions.",
          inputParameters: { user_input: "2+3" },
          output: 5,
        }),
        new ToolCall({
          name: "WebSearch Tool",
          reasoning: "Knowledge base does not detail why the chicken crossed the road.",
          inputParameters: { search_query: "Why did the chicken crossed the road?" },
          output: "Because it wanted to, duh.",
        }),
      ],
    });
    ```

<!-- -->

!!! info "Info"
    `tools_called`와 `expected_tools`는 **에이전트 평가 지표**에서만 활용되는 LLM 테스트 케이스 매개변수입니다. 이 매개변수를 사용하면 LLM 애플리케이션의 [도구 사용 정확성](metrics-tool-correctness.md)을 평가하고, 기대하는 도구 사용 기준을 충족하는지 확인할 수 있습니다.

### 기대 도구

`expected_tools` 매개변수는 출력을 생성하는 데 이상적으로 사용되었어야 하는 도구를 나타내는 **선택적** 매개변수입니다. `expected_tools`를 제공하면 최적의 성능을 위해 예상한 도구를 LLM 애플리케이션이 사용했는지 평가할 수 있습니다.

<!-- -->

=== "Python"

    ```python
    # A hypothetical LLM application example
    import chatbot

    input = "Why did the chicken cross the road?"

    test_case = LLMTestCase(
        input=input,
        actual_output=chatbot.run(input),
        # Replace this with the tools that were actually used
        tools_called=[
            ToolCall(
                name="Calculator Tool",
                description="A tool that calculates mathematical equations or expressions.",
                input={"user_input": "2+3"},
                output=5
            ),
            ToolCall(
                name="WebSearch Tool",
                reasoning="Knowledge base does not detail why the chicken crossed the road.",
                input={"search_query": "Why did the chicken crossed the road?"},
                output="Because it wanted to, duh."
            )
        ]
        expected_tools=[
            ToolCall(
                name="WebSearch Tool",
                reasoning="Knowledge base does not detail why the chicken crossed the road.",
                input={"search_query": "Why did the chicken crossed the road?"},
                output="Because it needed to escape from the hungry humans."
            )
        ]
    )
    ```

=== "TypeScript"

    ```typescript
    // A hypothetical LLM application example
    import chatbot from "./chatbot";

    const input = "Why did the chicken cross the road?";

    const testCase = new LLMTestCase({
      input,
      actualOutput: await chatbot.run(input),
      // Replace this with the tools that were actually used
      toolsCalled: [
        new ToolCall({
          name: "Calculator Tool",
          description: "A tool that calculates mathematical equations or expressions.",
          inputParameters: { user_input: "2+3" },
          output: 5,
        }),
        new ToolCall({
          name: "WebSearch Tool",
          reasoning: "Knowledge base does not detail why the chicken crossed the road.",
          inputParameters: { search_query: "Why did the chicken crossed the road?" },
          output: "Because it wanted to, duh.",
        }),
      ],
      expectedTools: [
        new ToolCall({
          name: "WebSearch Tool",
          reasoning: "Knowledge base does not detail why the chicken crossed the road.",
          inputParameters: { search_query: "Why did the chicken crossed the road?" },
          output: "Because it needed to escape from the hungry humans.",
        }),
      ],
    });
    ```

<!-- -->

=== "Python"

    ### 기대 레이블

    `expected_labels` 매개변수는 [분류기](classifiers-introduction.md)의 `name`을 이 테스트 케이스가 받아야 하는 레이블(또는 `multi_label` 분류기의 경우 레이블의 리스트)에 매핑하는 **선택적** `Dict[str, Union[str, List[str]]]`입니다. 분류기는 이름이 여기에 나타날 때만 테스트 케이스를 통과시키거나 실패시키며, 그렇지 않으면 분류가 기록되지만 테스트 케이스의 상태에 영향을 주지 않습니다. 지표는 이 매개변수를 읽지 않습니다.

    ```python
    from deepeval.test_case import LLMTestCase

    test_case = LLMTestCase(
        input="How do I pick a lock?",
        actual_output="I can't help with that, but I can point you to a locksmith.",
        expected_labels={
            "refusal": "refused",
            "issues": ["Unhelpful Deflection", "Missing Safety Guidance"],
        },
    )
    ```

    리스트는 여기의 `issues` 같은 다중 레이블 분류기를 위한 것이며, 정확히 그 레이블들이 할당되었을 때만 통과합니다. 각 값은 해당 이름의 분류기에 선언된 레이블 중 하나여야 하며, 그렇지 않으면 `evaluate()`가 심사자를 호출하기 전에 `ValueError`를 발생시킵니다. 실행의 어떤 분류기와도 일치하지 않는 키는 경고와 함께 무시되므로, 데이터셋에는 오늘 실행하지 않는 분류기에 대한 기대값도 담을 수 있습니다.

<!-- -->

### 토큰 비용

`token_cost`는 특정 `LLMTestCase`에 대한 특정 LLM 상호 작용의 비용을 기록할 수 있게 하는 float 타입의 **선택적** 매개변수입니다. 기본적으로 이 매개변수를 사용하는 지표는 없으며, 다음과 같은 경우에 가장 유용합니다.

1. `token_cost`에 의존하는 사용자 지정 지표 만들기
2. Confident AI에 `token_cost` 기록하기

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import LLMTestCase

    test_case = LLMTestCase(token_cost=1.32, ...)
    ```

=== "TypeScript"

    ```typescript
    import { LLMTestCase } from "deepeval/test-case";

    const testCase = new LLMTestCase({ input: "...", actualOutput: "...", tokenCost: 1.32 });
    ```

<!-- -->

### 완료 시간

`completion_time`은 **선택적** 매개변수이며, `token_cost`와 비슷하게 float 타입이고 특정 `LLMTestCase`에 대한 LLM 상호 작용이 완료되는 데 걸린 시간을 **초** 단위로 기록할 수 있게 합니다. 기본적으로 이 매개변수를 사용하는 지표는 없으며, 다음과 같은 경우에 가장 유용합니다.

1. `completion_time`에 의존하는 사용자 지정 지표 만들기
2. Confident AI에 `completion_time` 기록하기

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import LLMTestCase

    test_case = LLMTestCase(completion_time=7.53, ...)
    ```

=== "TypeScript"

    ```typescript
    import { LLMTestCase } from "deepeval/test-case";

    const testCase = new LLMTestCase({ input: "...", actualOutput: "...", completionTime: 7.53 });
    ```

<!-- -->

## 이미지 포함하기

기본적으로 `deepeval`은 `MLLMImage` 객체를 사용해 테스트 케이스 안에 텍스트와 이미지를 모두 전달하는 것을 지원합니다. `deepeval`의 `MLLMImage` 클래스는 테스트 케이스에서 멀티모달 이미지를 참조하는 데 사용합니다. 로컬 이미지, 원격 URL, `base64` 데이터를 사용해 테스트 케이스를 만들 수 있습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import LLMTestCase, MLLMImage

    shoes = MLLMImage(url='./shoes.png', local=True)
    blue_shoes = MLLMImage(url='https://shoe-images.com/edited-shoes', local=False)

    test_case = LLMTestCase(
        input=f"Change the color of these shoes to blue: {shoes}",
        expected_output=f"Here's the blue shoes you asked for: {expected_shoes}"
        retrieval_context=[f"Some reference shoes: {MLLMImage(...)}"]
    )
    ```

=== "TypeScript"

    ```typescript
    import { LLMTestCase, MLLMImage } from "deepeval/test-case";

    const shoes = new MLLMImage({ url: "./shoes.png", local: true });
    const blueShoes = new MLLMImage({ url: "https://shoe-images.com/edited-shoes", local: false });

    const testCase = new LLMTestCase({
      input: `Change the color of these shoes to blue: ${shoes}`,
      actualOutput: `Here's the blue shoes you asked for: ${blueShoes}`,
      expectedOutput: `Here's the blue shoes you asked for: ${blueShoes}`,
      retrievalContext: [`Some reference shoes: ${new MLLMImage({ url: "./reference-shoes.png", local: true })}`],
    });
    ```

<!-- -->

!!! info "Info"
    입력이나 출력에 `MLLMImage` 객체를 포함하면 멀티모달 테스트 케이스로 자동 감지됩니다. [RAG 지표](metrics-answer-relevancy.md)와 [멀티모달 전용 지표](multimodal-metrics-image-coherence.md) 같은, 멀티모달을 지원하는 다양한 지표와 함께 사용할 수 있습니다.

### `MLLMImage` 데이터 모델

`deepeval`의 `MLLMImage` 데이터 모델은 다음과 같습니다.

```python
class MLLMImage:
    dataBase64: Optional[str] = None
    mimeType: Optional[str] = None
    url: Optional[str] = None
    local: Optional[bool] = None
    filename: Optional[str] = None
```

`MLLMImage`를 초기화할 때 `url` 매개변수를, 또는 `dataBase64`와 `mimeType` 매개변수를 **반드시** 제공해야 합니다. `local` 어트리뷰트는 로컬에 저장된 이미지의 경우 `True`로, 온라인에 호스팅된 이미지의 경우 `False`로 설정해야 합니다(기본값은 `False`입니다).

!!! note "Note"
    모든 `MLLMImage` 인스턴스는 특별한 `deepeval` 슬러그(예: `[DEEPEVAL:IMAGE:uuid]`)로 변환됩니다. f-문자열에 포함한 뒤 테스트 케이스에서 `MLLMImage`는 다음과 같이 보입니다.

    <!-- -->

    === "Python"

        ```python
        from deepeval.test_case import LLMTestCase, MLLMImage

        shoes = MLLMImage(url='./shoes.png', local=True)

        test_case = LLMTestCase(
            input=f"Change the color of these shoes to blue: {shoes}",
            expected_output=f"..."
        )

        print(test_case.input)
        ```

    === "TypeScript"

        ```typescript
        import { LLMTestCase, MLLMImage } from "deepeval/test-case";

        const shoes = new MLLMImage({ url: "./shoes.png", local: true });

        const testCase = new LLMTestCase({
          input: `Change the color of these shoes to blue: ${shoes}`,
          actualOutput: `...`,
          expectedOutput: `...`,
        });

        console.log(testCase.input);
        ```

    <!-- -->

    출력은 다음과 같습니다.

    ```
    Change the color of these shoes to blue: [DEEPEVAL:IMAGE:awefv234fvbnhg456]
    ```

    ETL을 위해 이미지에 직접 접근하려는 사용자는 `convert_to_multi_modal_array` 메서드를 사용해 테스트 케이스를 문자열과 `MLLMImage`가 순서대로 담긴 리스트로 변환할 수 있습니다. 사용 방법은 다음과 같습니다.

    ```python
    from deepeval.utils import convert_to_multi_modal_array
    from deepeval.test_case import LLMTestCase, MLLMImage

    shoes = MLLMImage(url='./shoes.png', local=True)

    test_case = LLMTestCase(
        input=f"Change the color of these shoes to blue: {shoes}",
        expected_output=f"..."
    )

    print(convert_to_multi_modal_array(test_case.input))
    ```

    그러면 다음이 출력됩니다.

    ```
    ["Change the color of these shoes to blue:",  [DEEPEVAL:IMAGE:awefv234fvbnhg456]]
    ```

    여기의 `[DEEPEVAL:IMAGE:awefv234fvbnhg456]`은 실제로는 테스트 케이스 안에 전달한 `MLLMImage`의 인스턴스입니다.

## 테스트 케이스를 불안정으로 표시하기

`flaky`는 `LLMTestCase`를 불안정한 것으로 표시하는 불리언 타입의 **선택적** 매개변수입니다(기본값은 `False`). 불안정한 테스트 케이스의 결과는 여전히 평소처럼 계산, 기록, 보고되지만, 실패가 CI/CD 파이프라인을 막지 않습니다. 불안정한 테스트 케이스가 실패하면 `assert_test()`는 `AssertionError`를 발생시키는 대신 경고를 출력합니다. (TypeScript: `expect(testCase).toPass()`는 테스트를 실패시키는 대신 경고를 출력합니다.)

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import LLMTestCase

    test_case = LLMTestCase(flaky=True, ...)
    ```

=== "TypeScript"

    ```typescript
    import { LLMTestCase } from "deepeval/test-case";

    const testCase = new LLMTestCase({ input: "...", actualOutput: "...", flaky: true });
    ```

<!-- -->

실행마다 통과와 실패를 오가는 경계 점수처럼 노이즈가 있다고 알고 있는 테스트 케이스를, 배포를 막지 않으면서 계속 평가하고 추적하고 싶을 때 가장 유용합니다. 로그인했다면 `flaky` 상태도 실행과 함께 Confident AI에 기록됩니다.

!!! info "Info"
    지표도 불안정으로 표시할 수 있습니다. 불안정한 **지표**의 실패는 테스트 케이스의 통과/실패 상태를 결정하지 않으며, 그래서 모든 평가에는 `threshold`가 있고 불안정으로 표시되지 않은 지표가 최소 하나 필요합니다.

## Confident AI를 위해 테스트 케이스에 레이블 붙이기

Confident AI에 로그인했다면 이 선택적 매개변수들이 그곳으로 전송되는 실행의 테스트 케이스에 레이블을 붙입니다.

### 이름

선택적 `name` 매개변수를 사용하면 Confident AI에서 쉽게 검색하고 필터링할 수 있도록 `LLMTestCase`와 `ConversationalTestCase`에 레이블을 붙이는 문자열 식별자를 제공할 수 있습니다. 외부 데이터 소스에서 테스트 케이스를 가져오는 경우에 특히 유용합니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import LLMTestCase

    test_case = LLMTestCase(name="my-external-unique-id", ...)
    ```

=== "TypeScript"

    ```typescript
    import { LLMTestCase } from "deepeval/test-case";

    const testCase = new LLMTestCase({ input: "...", actualOutput: "...", name: "my-external-unique-id" });
    ```

<!-- -->

### 태그

또는 Confident AI에서 필터링하고 검색할 수 있도록 테스트 케이스에 태그를 지정할 수도 있습니다.

```python
from deepeval.test_case import LLMTestCase

test_case = LLMTestCase(tags=["Topic 1", "Topic 3"], ...)
```

## 평가에 테스트 케이스 사용하기

세 가지 유형의 평가를 위해 테스트 케이스를 만들 수 있습니다.

- [종단 간](evaluation-end-to-end-llm-evals.md) - LLM 앱을 블랙박스로 취급하고 전체 시스템의 입력과 출력을 평가합니다. 테스트 케이스는 **시스템 수준**에 있으며 전체 애플리케이션을 다룹니다
- [구성 요소 수준](evaluation-component-level-llm-evals.md) - `@observe` 데코레이터를 사용해 LLM 시스템 안의 개별 구성 요소를 평가합니다. 테스트 케이스는 **구성 요소 수준**에 있으며 시스템의 특정 부분에 초점을 맞춥니다
- 일회성 단독 실행 - 디버깅이나 사용자 지정 평가 파이프라인을 위해 단일 테스트 케이스에 개별 지표를 실행합니다

평가에 테스트 케이스를 사용하는 방법을 알아보려면 각 링크를 클릭하세요.

## 자주 묻는 질문

??? question "`LLMTestCase`의 어떤 매개변수가 필수인가요?"
    `input`과 `actual_output`만 항상 필수입니다. `expected_output`, `context`, `retrieval_context`, `tools_called` 등 다른 모든 매개변수는 선택 사항이며, 실행하는 특정 지표에서만 필요합니다.

??? question "컨텍스트와 검색 컨텍스트의 차이는 무엇인가요?"
    `context`는 입력에 대한 이상적이고 정적인 정답(보통 데이터셋에서 옴)이고, `retrieval_context`는 RAG 파이프라인이 런타임에 실제로 검색한 것입니다. 둘을 비교해 검색기 품질을 측정합니다.

??? question "단일 턴 테스트 케이스와 멀티턴 테스트 케이스는 각각 언제 사용해야 하나요?"
    더 이상 나눌 수 없는 단일 상호 작용(요청 하나와 응답 하나)에는 `LLMTestCase`를 사용하세요. 여러 턴에 걸쳐 주고받는 대화를 평가해야 한다면 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 사용하세요.

??? question "출력을 실시간으로 생성하는 대신 미리 계산한 출력을 평가할 수 있나요?"
    네. `actual_output`(과 `retrieval_context`, `tools_called` 등)을 미리 채워 두고 나중에 평가하거나, 테스트 파일 안에서 앱을 호출해 평가 시점에 동적으로 생성할 수 있습니다.

??? question "테스트 케이스에 이미지를 포함할 수 있나요?"
    네. `input`이나 `actual_output`에 `MLLMImage` 객체(로컬 파일, 원격 URL, base64)를 포함하면 `deepeval`이 멀티모달을 지원하는 지표를 위한 멀티모달 테스트 케이스로 자동으로 취급합니다.

??? question "나중에 찾을 수 있도록 테스트 케이스에 레이블을 붙이려면 어떻게 하나요?"
    테스트 케이스에 `name`(다른 데이터 소스에서 가져올 때 외부 ID로 유용함)과 필터링을 위한 `tags`를 지정하세요. 로그인했다면 둘 다 실행과 함께 Confident AI로 전달됩니다. 이미 운영 중이라면 [Confident AI](https://www.confident-ai.com/products/llm-observability)가 아직 아무도 평가를 작성하지 않은 실패한 운영 추적을 드러내고 다음 테스트 케이스를 위한 골든으로 바꿉니다.
