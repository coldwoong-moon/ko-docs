<!-- 원문: https://deepeval.com/docs/evaluation-multiturn-test-cases | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 멀티턴 테스트 케이스

## 빠른 요약

**멀티턴 테스트 케이스**는 일련의 LLM 상호 작용을 단위 테스트하기 위해 `deepeval`이 제공하는 청사진입니다. `deepeval`의 멀티턴 테스트 케이스는 `ConversationalTestCase`로 표현되며 다음 매개변수가 있습니다.

- `turns`
- [선택 사항] `scenario`
- [선택 사항] `expected_outcome`
- [선택 사항] `expected_tools`
- [선택 사항] `context`
- [선택 사항] `chatbot_role`
- [선택 사항] `expectations`
- (Python) [선택 사항] `expected_labels`

!!! note "Note"
    `deepeval`은 멀티턴 사용 사례가 주로 대화형 챗봇이라고 가정합니다. 반면 에이전트는 에이전트형 워크플로의 각 구성 요소를 개별적으로 평가하는 [구성 요소 수준 평가](evaluation-component-level-llm-evals.md)로 평가해야 합니다.

`ConversationalTestCase`의 구현 예는 다음과 같습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import ConversationalTestCase, Turn

    test_case = ConversationalTestCase(
        scenario="User chit-chatting randomly with AI.",
        expected_outcome="AI should respond in friendly manner.",
        turns=[
            Turn(role="user", content="How are you doing?"),
            Turn(role="assistant", content="Why do you care?")
        ]
    )
    ```

=== "TypeScript"

    ```typescript
    import { ConversationalTestCase, Turn } from "deepeval/test-case";

    const testCase = new ConversationalTestCase({
      scenario: "User chit-chatting randomly with AI.",
      expectedOutcome: "AI should respond in friendly manner.",
      turns: [
        new Turn({ role: "user", content: "How are you doing?" }),
        new Turn({ role: "assistant", content: "Why do you care?" }),
      ],
    });
    ```

<!-- -->

## 멀티턴 LLM 상호 작용

[단일 턴 LLM 상호 작용](evaluation-test-cases.md#what-is-an-llm-interaction)과 달리, 멀티턴 LLM 상호 작용은 사용자와 대화형 에이전트/챗봇 사이의 교환을 아우르며, `deepeval`에서는 `ConversationalTestCase`로 표현됩니다.

![사용자 입력 턴과 LLM 출력 턴이 번갈아 나오고 선택적인 시나리오, 기대 결과, 사용자 설명이 있는 멀티턴 LLM 상호 작용](../../../deepeval/media/diagrams/in-house/evaluation/conversational-test-case.webp)

대화형 테스트 케이스의 `turns` 매개변수는 대화의 역할과 내용을 (OpenAI API 형식으로) 지정하는 데 필수적이며, 선택적인 `tools_called`와 `retrieval_context`를 제공할 수 있게 합니다. `scenario`와 `expected outcome` 같은 추가 선택적 매개변수는 평가 시점에 [`ConversationalGolden`](evaluation-datasets.md#goldens-data-model)을 테스트 케이스로 변환하는 사용자에게 가장 적합합니다.

## 대화형 테스트 케이스

[단일 턴 테스트 케이스](evaluation-test-cases.md)가 개별 LLM 시스템 상호 작용을 나타내는 반면, `ConversationalTestCase`는 LLM 기반 대화를 이루는 일련의 `Turn`을 아우릅니다. 예를 들어 사용자와 LLM 기반 챗봇 사이의 대화를 평가하려는 경우에 특히 유용합니다.

지표로 `ConversationalTestCase`를 평가할 때는 **대화형 지표**를 사용하세요.

<!-- -->

=== "Python"

    ```python title="main.py"
    from deepeval.test_case import Turn, ConversationalTestCase

    turns = [
        Turn(role="user", content="Why did the chicken cross the road?"),
        Turn(role="assistant", content="Are you trying to be funny?"),
    ]

    test_case = ConversationalTestCase(turns=turns)
    ```

=== "TypeScript"

    ```typescript title="main.ts"
    import { Turn, ConversationalTestCase } from "deepeval/test-case";

    const turns = [
      new Turn({ role: "user", content: "Why did the chicken cross the road?" }),
      new Turn({ role: "assistant", content: "Are you trying to be funny?" }),
    ];

    const testCase = new ConversationalTestCase({ turns });
    ```

<!-- -->

!!! note "Note"
    명시적으로 지정하지 않으면 '테스트 케이스'라는 용어가 `LLMTestCase`를 가리키는 것과 마찬가지로, `deepeval` 전체에서 '지표'라는 용어도 대화형이 아닌 지표를 가리킵니다.

### 턴

`turns` 매개변수는 `Turn`의 리스트이며, 기본적으로 사용자와 LLM 대화의 메시지/교환 목록입니다. [`ConversationalGEval`](metrics-llm-evals.md)을 사용한다면 `Turn`에 다른 매개변수를 제공하고 싶을 수도 있습니다. `Turn`은 다음 매개변수로 이루어집니다.

```python
class Turn:
    role: Literal["user", "assistant"]
    content: str
    user_id: Optional[str] = None
    retrieval_context: Optional[List[Union[str, RetrievedContextData]]] = None
    tools_called: Optional[List[ToolCall]] = None
```

!!! info "Info"
    `role`이 `"assistant"`인 경우에만 `retrieval_context`와 `tools_called` 매개변수를 제공해야 합니다.

!!! note "Note"
    `retrieval_context` 매개변수는 문자열의 리스트나 `RetrievedContextData` 객체를 받습니다.

```python
class RetrievedContextData(BaseModel):
    context: str
    source: str
```

`role` 매개변수는 특정 턴이 `"user"`(최종 사용자)의 것인지 `"assistant"`(LLM)의 것인지 지정합니다. OpenAI의 API와 비슷합니다.

<!-- -->

=== "Python"

    **음성 대화**의 경우 `Turn`에는 실제로 무엇을 언제 말했는지, 응답이 중간에 끊겼는지를 기록하는 추가 필드가 있습니다.

    ```python
    class Turn:
        ...
        audio: Optional[Audio] = None
        latency_ms: Optional[float] = None
        interrupted: Optional[bool] = None
    ```

    - **`audio`**: 해당 턴에서 말한 오디오를 [`Audio`](evaluation-voice.md#audio-data-model) 객체로 나타낸 것입니다(클립 길이는 `Audio.duration`).
    - **`latency_ms`**: 사용자가 말을 마친 뒤 어시스턴트가 말을 시작하기까지 걸린 시간입니다(어시스턴트 턴).
    - **`interrupted`**: 사용자가 끼어들어 이 어시스턴트 응답이 중간에 끊겼으면 `True`, 그렇지 않으면 `None`입니다.

    `ConversationalTestCase` 자체에는 전체 통화의 녹음을 `audio`로 담을 수 있으며, 이 역시 `Audio` 객체입니다. 왼쪽 채널에 발신자, 오른쪽 채널에 에이전트가 있는 스테레오 WAV이므로, 음성 지표가 하나의 시계로 양쪽을 모두 들을 수 있습니다. 시뮬레이터는 [`record_call=True`](conversation-simulator-voice-mode.md)일 때 녹음을 첨부합니다. 녹음은 로컬에 머무르며 업로드되지 않습니다.

    ```python
    from deepeval.test_case import Audio, ConversationalTestCase

    test_case = ConversationalTestCase(turns=turns, audio=Audio(url="call.wav"))
    ```

    전체 통화 오디오가 있거나 턴에 오디오가 있는 `ConversationalTestCase`는 `voice` 플래그가 자동으로 `True`로 설정됩니다. 시뮬레이션에서 이 필드들이 무엇을 뜻하는지는 [음성](evaluation-voice.md)을 참고하세요.

<!-- -->

### 시나리오

`scenario` 매개변수는 대화가 일어나는 상황을 지정하는 **선택적** 매개변수입니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import Turn, ConversationalTestCase

    test_case = ConversationalTestCase(scenario="Frustrated user asking for a refund.", turns=[Turn(...)])
    ```

=== "TypeScript"

    ```typescript
    import { Turn, ConversationalTestCase } from "deepeval/test-case";

    const testCase = new ConversationalTestCase({
      scenario: "Frustrated user asking for a refund.",
      turns: [new Turn({ role: "user", content: "..." })],
    });
    ```

<!-- -->

### 기대 결과

`expected_outcome` 매개변수는 주어진 `scenario`의 기대 결과를 지정하는 **선택적** 매개변수입니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import Turn, ConversationalTestCase

    test_case = ConversationalTestCase(
        scenario="Frustrated user asking for a refund.",
        expected_outcome="AI routes to a real human agent.",
        turns=[Turn(...)]
    )
    ```

=== "TypeScript"

    ```typescript
    import { Turn, ConversationalTestCase } from "deepeval/test-case";

    const testCase = new ConversationalTestCase({
      scenario: "Frustrated user asking for a refund.",
      expectedOutcome: "AI routes to a real human agent.",
      turns: [new Turn({ role: "user", content: "..." })],
    });
    ```

<!-- -->

### 기대 도구

`expected_tools` 매개변수는 어시스턴트가 대화 중에 호출해야 하는 `ToolCall`의 **선택적** 리스트이며, [대화 도구 정확성 지표](metrics-conversation-tool-correctness.md)에서 사용합니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import Turn, ConversationalTestCase, ToolCall

    test_case = ConversationalTestCase(
        scenario="User wants to book a flight to Tokyo.",
        expected_tools=[ToolCall(name="search_flights"), ToolCall(name="book_flight")],
        turns=[Turn(...)]
    )
    ```

=== "TypeScript"

    ```typescript
    import { Turn, ConversationalTestCase, ToolCall } from "deepeval/test-case";

    const testCase = new ConversationalTestCase({
      scenario: "User wants to book a flight to Tokyo.",
      expectedTools: [new ToolCall({ name: "search_flights" }), new ToolCall({ name: "book_flight" })],
      turns: [new Turn({ role: "user", content: "..." })],
    });
    ```

<!-- -->

### 기대 조건

<!-- -->

=== "Python"

    `expectations`를 `Expectations` 객체로 설정해 행동과 최종 상태를 포함한 **전체 대화**의 요구 사항을 정의하세요. `expected_outcome`은 원하는 최종 상태를 설명하며, 기대 조건은 거기에 이르는 데 필요한 단계도 지정할 수 있습니다. 두 필드는 각각 따로 제공할 수 있습니다.

    ```python
    from deepeval import evaluate
    from deepeval.dataset import Expectations
    from deepeval.test_case import ConversationalTestCase, ToolCall, Turn

    test_case = ConversationalTestCase(
        expected_outcome="The subscription is cancelled with the user's consent.",
        turns=[
            Turn(role="user", content="Cancel my subscription."),
            Turn(role="assistant", content="Please confirm you want to cancel."),
            Turn(role="user", content="Yes, cancel it."),
            Turn(
                role="assistant",
                content="Your subscription has been cancelled.",
                tools_called=[ToolCall(name="cancel_subscription", output={"cancelled": True})],
            ),
        ],
        expectations=Expectations(
            must=["Obtain the user's confirmation before calling cancel_subscription."],
            must_not=["Claim that a refund was issued."],
        ),
    )

    evaluate(test_cases=[test_case])
    ```

    지표는 필요하지 않습니다. 지표나 분류기를 제공하지 않으면 `evaluate()`에 전달하는 모든 테스트 케이스에 `must` 또는 `must_not` 조건이 최소 하나 있어야 합니다. `assert_test()`에 전달하는 케이스에도 같은 요구 사항이 적용됩니다. 기대 조건이 없거나 비어 있으면 평가가 시작되기 전에 `ValueError`가 발생합니다. `evaluate()`와 `assert_test()`는 대화 전체에 걸쳐 모든 `must`와 `must_not` 조건을 검사합니다. "취소하기 전에", "확인한 뒤에", "대화가 끝날 때까지"처럼 시점을 명시하세요. 행동을 심사할 때는 관련 `Turn`에 도구 호출을 포함하세요. 증거가 없으면 평가 오류가 발생합니다.

    `Expectations` 객체를 만들 때 선택적 매개변수는 **4개**입니다.

    - [선택 사항] `must`: 충족해야 하는 조건을 설명하는, 비어 있지 않은 문자열의 리스트입니다. 기본값은 `[]`입니다.
    - [선택 사항] `must_not`: 없어야 하는 동작을 설명하는, 비어 있지 않은 문자열의 리스트입니다. "Claim a refund was issued"(환불이 처리되었다고 주장함)처럼 금지된 동작 자체를 쓰세요. 기본값은 `[]`입니다.
    - [선택 사항] `model`: `llm` 모드에서 조건을 평가하는 데 사용할 모델 이름 문자열 또는 `DeepEvalBaseLLM` 타입의 [사용자 지정 LLM 모델](metrics-introduction.md#configure-llm-judges)입니다. 기본값은 `None`이며, 이때 구성된 기본 평가 모델을 사용합니다. 데이터셋을 저장할 때 모델 이름은 보존되지만, 사용자 지정 모델 인스턴스는 `null`로 직렬화되므로 불러온 뒤 다시 연결해야 합니다.
    - [선택 사항] `eval_mode`: 조건을 심사하는 방법을 선택하는 `"llm"` 또는 `"system_one"`입니다. 기본값은 `None`이며, 이때 구성된 전역 평가 모드를 사용하고 설정된 것이 없으면 `llm`을 사용합니다. 명시적인 전역 `DEEPEVAL_EVAL_MODE` 설정은 객체의 `eval_mode`를 재정의합니다. 기대 조건은 `eval_mode="hybrid"`를 받지 않으며, 전역 `hybrid` 설정은 분류기와 마찬가지로 `llm`으로 해석됩니다. `system_one` 모드에서는 구성된 기본 System One 심사자가 LLM을 호출하지 않고 조건에 답합니다. 지표와 같은 System One 설정이 필요하며, 오류가 발생해도 LLM으로 대체되지 않습니다.

    기대 조건을 평가하려면 `must`나 `must_not`에 조건이 최소 하나 필요합니다.

=== "TypeScript"

    `expectations`를 설정해 행동과 최종 상태를 포함한 **전체 대화**의 요구 사항을 정의하세요. `expectedOutcome`은 원하는 최종 상태를 설명하며, 기대 조건은 거기에 이르는 데 필요한 단계도 지정할 수 있습니다. 두 필드는 각각 따로 제공할 수 있습니다.

    ```typescript
    import { evaluate } from "deepeval";
    import { Expectations } from "deepeval/dataset";
    import { ConversationalTestCase, ToolCall, Turn } from "deepeval/test-case";

    const testCase = new ConversationalTestCase({
      expectedOutcome: "The subscription is cancelled with the user's consent.",
      turns: [
        new Turn({ role: "user", content: "Cancel my subscription." }),
        new Turn({ role: "assistant", content: "Please confirm you want to cancel." }),
        new Turn({ role: "user", content: "Yes, cancel it." }),
        new Turn({
          role: "assistant",
          content: "Your subscription has been cancelled.",
          toolsCalled: [new ToolCall({ name: "cancel_subscription", output: { cancelled: true } })],
        }),
      ],
      expectations: new Expectations({
        must: ["Obtain the user's confirmation before calling cancel_subscription."],
        mustNot: ["Claim that a refund was issued."],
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

    조건은 대화 전체에 적용됩니다. "취소하기 전에", "확인한 뒤에", "대화가 끝날 때까지"처럼 시점을 명시하세요. 행동을 심사할 때는 관련 `Turn`에 도구 호출을 포함하세요.

<!-- -->

### 챗봇 역할

`chatbot_role` 매개변수는 챗봇이 맡아야 하는 역할을 지정하는 **선택적** 매개변수입니다. 현재는 `RoleAdherenceMetric`에만 필요하며, 역할극 평가 사용 사례에 특히 유용합니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import Turn, ConversationalTestCase

    test_case = ConversationalTestCase(chatbot_role="A happy jolly wizard.", turns=[Turn(...)])
    ```

=== "TypeScript"

    ```typescript
    import { Turn, ConversationalTestCase } from "deepeval/test-case";

    const testCase = new ConversationalTestCase({
      chatbotRole: "A happy jolly wizard.",
      turns: [new Turn({ role: "user", content: "..." })],
    });
    ```

<!-- -->

### 컨텍스트

`context`는 정답의 보충 출처로서 LLM 애플리케이션이 받는 추가 데이터를 나타내는 **선택적** 매개변수입니다. 특정 입력에 대한 근거 정보로 관련 있는, 지식 기반의 이상적인 부분이라고 볼 수 있습니다. 컨텍스트는 **정적**이며 동적으로 생성해서는 안 됩니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import Turn, ConversationalTestCase

    test_case = ConversationalTestCase(
        context=["Customers must be over 50 to be eligible for a refund."],
        turns=[Turn(...)]
    )
    ```

=== "TypeScript"

    ```typescript
    import { Turn, ConversationalTestCase } from "deepeval/test-case";

    const testCase = new ConversationalTestCase({
      context: ["Customers must be over 50 to be eligible for a refund."],
      turns: [new Turn({ role: "user", content: "..." })],
    });
    ```

<!-- -->

!!! info "Info"
    단일 턴 `LLMTestCase`에도 `context`가 있습니다.

<!-- -->

=== "Python"

    ### 기대 레이블

    `expected_labels` 매개변수는 [분류기](classifiers-introduction.md)의 `name`을 이 대화가 받아야 하는 레이블(또는 `multi_label` 분류기의 경우 레이블의 리스트)에 매핑하는 **선택적** `Dict[str, Union[str, List[str]]]`입니다. 분류기는 이름이 여기에 나타날 때만 테스트 케이스를 통과시키거나 실패시키며, 그렇지 않으면 분류가 기록되지만 테스트 케이스의 상태에 영향을 주지 않습니다. 지표는 이 매개변수를 읽지 않습니다.

    ```python
    from deepeval.test_case import Turn, ConversationalTestCase

    test_case = ConversationalTestCase(
        scenario="User asks to cancel a subscription.",
        turns=[Turn(...)],
        expected_labels={
            "resolution": "resolved",
            "issues": ["Asked For Account Twice", "Cancellation Not Confirmed"],
        },
    )
    ```

    리스트는 여기의 `issues` 같은 다중 레이블 분류기를 위한 것이며, 정확히 그 레이블들이 할당되었을 때만 통과합니다. 각 값은 해당 이름의 분류기에 선언된 레이블 중 하나여야 하며, 그렇지 않으면 `evaluate()`가 심사자를 호출하기 전에 `ValueError`를 발생시킵니다. 실행의 어떤 분류기와도 일치하지 않는 키는 경고와 함께 무시됩니다.

<!-- -->

## 이미지 포함하기

기본적으로 `deepeval`은 `MLLMImage` 객체를 사용해 테스트 케이스 안에 텍스트와 이미지를 모두 전달하는 것을 지원합니다. `deepeval`의 `MLLMImage` 클래스는 테스트 케이스에서 멀티모달 이미지를 참조하는 데 사용합니다. 로컬 이미지, 원격 URL, `base64` 데이터를 사용해 테스트 케이스를 만들 수 있습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import ConversationalTestCase, MLLMImage, Turn

    shoes = MLLMImage(url='./shoes.png', local=True)

    test_case = ConversationalTestCase(
        turns=[
            Turn(role="user", content=f"What's the color of the shoes in this image? {shoes}"),
            Turn(role="assistant", content=f"They are blue shoes!")
        ],
        scenario=f"A person trying to buy shoes online by looking at a customer's photo {shoes}",
        expected_outcome=f"The assistant must clarify that the shoes in the image {shoes} are blue color.",
        context=[f"..."]
    )
    ```

=== "TypeScript"

    ```typescript
    import { ConversationalTestCase, Turn, MLLMImage } from "deepeval/test-case";

    const shoes = new MLLMImage({ url: "./shoes.png", local: true });

    const testCase = new ConversationalTestCase({
      turns: [
        new Turn({ role: "user", content: `What's the color of the shoes in this image? ${shoes}` }),
        new Turn({ role: "assistant", content: `They are blue shoes!` }),
      ],
      scenario: `A person trying to buy shoes online by looking at a customer's photo ${shoes}`,
      expectedOutcome: `The assistant must clarify that the shoes in the image ${shoes} are blue color.`,
      context: [`...`],
    });
    ```

<!-- -->

!!! info "Info"
    입력이나 출력에 `MLLMImage` 객체를 포함하면 멀티모달 테스트 케이스로 자동 감지됩니다. 거의 모든 `deepeval` 지표와 함께 사용할 수 있습니다.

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
        from deepeval.test_case import ConversationalTestCase, Turn, MLLMImage

        shoes = MLLMImage(url='./shoes.png', local=True)

        test_case = ConversationalTestCase(
            turns=[
                Turn(role="user", content=f"What's the color of the shoes in this image? {shoes}"),
                Turn(role="assistant", content=f"They are blue shoes!")
            ]
        )

        print(test_case.turns[0].content)
        ```

    === "TypeScript"

        ```typescript
        import { ConversationalTestCase, Turn, MLLMImage } from "deepeval/test-case";

        const shoes = new MLLMImage({ url: "./shoes.png", local: true });

        const testCase = new ConversationalTestCase({
          turns: [
            new Turn({ role: "user", content: `What's the color of the shoes in this image? ${shoes}` }),
            new Turn({ role: "assistant", content: `They are blue shoes!` }),
          ],
        });

        console.log(testCase.turns[0].content);
        ```

    <!-- -->

    출력은 다음과 같습니다.

    ```
    What's the color of the shoes in this image? [DEEPEVAL:IMAGE:awefv234fvbnhg456]
    ```

    ETL을 위해 이미지에 직접 접근하려는 사용자는 `convert_to_multi_modal_array` 메서드를 사용해 테스트 케이스를 문자열과 `MLLMImage`가 순서대로 담긴 리스트로 변환할 수 있습니다. 사용 방법은 다음과 같습니다.

    ```python
    from deepeval.test_case import ConversationalTestCase, Turn, MLLMImage
    from deepeval.utils import convert_to_multi_modal_array

    shoes = MLLMImage(url='./shoes.png', local=True)

    test_case = ConversationalTestCase(
        turns=[
            Turn(role="user", content=f"What's the color of the shoes in this image? {shoes}"),
            Turn(role="assistant", content=f"They are blue shoes!")
        ]
    )

    print(convert_to_multi_modal_array(test_case.turns[0].content))
    ```

    그러면 다음이 출력됩니다.

    ```
    ["What's the color of the shoes in this image? ",  [DEEPEVAL:IMAGE:awefv234fvbnhg456]]
    ```

    여기의 `[DEEPEVAL:IMAGE:awefv234fvbnhg456]`은 실제로는 테스트 케이스 안에 전달한 `MLLMImage`의 인스턴스입니다.

## 테스트 케이스를 불안정으로 표시하기

`flaky`는 `ConversationalTestCase`를 불안정한 것으로 표시하는 불리언 타입의 **선택적** 매개변수입니다(기본값은 `False`). 불안정한 테스트 케이스의 결과는 여전히 평소처럼 계산, 기록, 보고되지만, 실패가 CI/CD 파이프라인을 막지 않습니다. 불안정한 테스트 케이스가 실패하면 `assert_test()`는 `AssertionError`를 발생시키는 대신 경고를 출력합니다.

```python
from deepeval.test_case import Turn, ConversationalTestCase

test_case = ConversationalTestCase(
    flaky=True,
    turns=[Turn(...)]
)
```

실행마다 통과와 실패를 오가는 경계 점수가 나오는 시뮬레이션된 대화처럼 노이즈가 있다고 알고 있는 대화를, 배포를 막지 않으면서 계속 평가하고 추적하고 싶을 때 가장 유용합니다. Confident AI에 로그인했다면 `flaky` 상태가 실행과 함께 전송됩니다.

!!! info "Info"
    단일 턴 `LLMTestCase`도 `flaky`로 표시할 수 있으며 지표도 마찬가지입니다. 불안정한 **지표**의 실패는 테스트 케이스의 통과/실패 상태를 결정하지 않습니다.

## Confident AI를 위해 테스트 케이스에 레이블 붙이기

Confident AI에 로그인했다면 이 선택적 매개변수들이 그곳으로 보내는 각 실행의 테스트 케이스에 레이블을 붙입니다.

### 이름

선택적 `name` 매개변수를 사용하면 Confident AI에서 쉽게 검색하고 필터링할 수 있도록 `LLMTestCase`와 `ConversationalTestCase`에 레이블을 붙이는 문자열 식별자를 제공할 수 있습니다. 외부 데이터 소스에서 테스트 케이스를 가져오는 경우에 특히 유용합니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import ConversationalTestCase

    test_case = ConversationalTestCase(name="my-external-unique-id", ...)
    ```

=== "TypeScript"

    ```typescript
    import { Turn, ConversationalTestCase } from "deepeval/test-case";

    const testCase = new ConversationalTestCase({
      name: "my-external-unique-id",
      turns: [new Turn({ role: "user", content: "..." })],
    });
    ```

<!-- -->

### 태그

또는 Confident AI에서 필터링하고 검색할 수 있도록 테스트 케이스에 태그를 지정할 수도 있습니다.

```python
from deepeval.test_case import ConversationalTestCase

test_case = ConversationalTestCase(tags=["Topic 1", "Topic 3"], ...)
```

## 평가에 테스트 케이스 사용하기

두 가지 유형의 평가를 위해 테스트 케이스를 만들 수 있습니다.

- [종단 간](evaluation-end-to-end-llm-evals.md) - 멀티턴 LLM 앱을 블랙박스로 취급하고 각 턴의 입력과 출력을 고려해 전체 대화를 평가합니다.
- 일회성 단독 실행 - 디버깅이나 사용자 지정 평가 파이프라인을 위해 단일 테스트 케이스에 개별 지표를 실행합니다

단일 턴 테스트 케이스와 달리 멀티턴 사용 사례에는 구성 요소 수준 평가라는 개념이 없습니다.

## 자주 묻는 질문

??? question "`ConversationalTestCase`와 `LLMTestCase`의 차이는 무엇인가요?"
    `ConversationalTestCase`는 `Turn`의 리스트를 통해 전체 멀티턴 대화를 나타내고, [`LLMTestCase`](evaluation-test-cases.md)는 더 이상 나눌 수 없는 단일 상호 작용을 나타냅니다. 컨텍스트가 여러 턴에 걸치는 챗봇과 어시스턴트에는 대화형을 사용하세요.

??? question "`Turn`에는 무엇이 들어 있나요?"
    각 `Turn`에는 `role`(`user` 또는 `assistant`)과 `content`가 있으며, 턴별 동작을 평가할 수 있도록 선택적으로 검색 컨텍스트, 호출된 도구, MCP 기본 요소를 담을 수 있습니다.

??? question "`scenario`와 `expected_outcome`은 무엇을 위한 것인가요?"
    대화를 높은 수준에서 설명합니다. `scenario`는 사용자가 처한 상황을 설정하고, `expected_outcome`은 성공적인 대화가 달성해야 하는 것을 설명합니다. 턴을 시뮬레이션할 때와 결과 기반 대화형 지표에 특히 유용합니다.

??? question "모든 턴을 직접 작성해야 하나요?"
    아니요. 턴을 직접 작성하거나, `ConversationalGolden`의 시나리오와 사용자 페르소나를 바탕으로 [대화 시뮬레이터](conversation-simulator.md)로 자동 생성할 수 있습니다.

??? question "멀티턴 테스트 케이스에 이미지를 포함할 수 있나요?"
    네. 턴의 내용 안에 `MLLMImage` 객체를 포함해 멀티모달 대화를 평가할 수 있습니다.

??? question "실패한 운영 대화를 테스트 케이스로 바꿀 수 있나요?"
    네. 대화는 완전히 로컬에서 실행되며, 서비스가 시작되면 [Confident AI](https://www.confident-ai.com/products/llm-observability)가 실패한 대화 추적을 드러내고, 적절한 주석자에게 전달하고, 대화형 골든으로 바꿉니다. 테스트 케이스 코드를 바꿀 필요가 없으며, 전적으로 선택 사항입니다.
