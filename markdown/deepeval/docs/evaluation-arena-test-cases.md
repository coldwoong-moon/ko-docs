<!-- 원문: https://deepeval.com/docs/evaluation-arena-test-cases | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 아레나 테스트 케이스

## 빠른 요약

**아레나 테스트 케이스**는 LLM 앱의 어느 반복 버전이 더 나은 성능을 냈는지 비교할 수 있도록 `deepeval`이 제공하는 청사진입니다. 각 참가자의 `LLMTestCase`를 비교하는 방식으로 동작하며, 현재는 단일 턴 텍스트 기반 비교를 위한 `LLMTestCase`만 지원합니다.

!!! info "Info"
    `ConversationalTestCase` 지원이 곧 제공됩니다.

`ArenaTestCase`는 현재 `ArenaGEval` 지표로만 실행되며, `Contestant`의 리스트만 제공하면 됩니다.

<!-- -->

=== "Python"

    ```python title="main.py"
    from deepeval.test_case import ArenaTestCase, LLMTestCase, Contestant

    test_case = ArenaTestCase(contestants=[
        Contestant(
            name="GPT-4",
            hyperparameters={"model": "gpt-4"},
            test_case=LLMTestCase(
                input="What is the capital of France?",
                actual_output="Paris",
            ),
        ),
        Contestant(
            name="Claude-4",
            hyperparameters={"model": "claude-4"},
            test_case=LLMTestCase(
                input="What is the capital of France?",
                actual_output="Paris is the capital of France.",
            ),
        ),
        Contestant(
            name="Gemini-2.5",
            hyperparameters={"model": "gemini-2.5-flash"},
            test_case=LLMTestCase(
                input="What is the capital of France?",
                actual_output="Absolutely! The capital of France is Paris 😊",
            ),
        ),
    ])
    ```

=== "TypeScript"

    ```typescript title="main.ts"
    import { ArenaTestCase, LLMTestCase, Contestant } from "deepeval/test-case";

    const testCase = new ArenaTestCase({
      contestants: [
        new Contestant({
          name: "GPT-4",
          hyperparameters: { model: "gpt-4" },
          testCase: new LLMTestCase({
            input: "What is the capital of France?",
            actualOutput: "Paris",
          }),
        }),
        new Contestant({
          name: "Claude-4",
          hyperparameters: { model: "claude-4" },
          testCase: new LLMTestCase({
            input: "What is the capital of France?",
            actualOutput: "Paris is the capital of France.",
          }),
        }),
        new Contestant({
          name: "Gemini-2.5",
          hyperparameters: { model: "gemini-2.5-flash" },
          testCase: new LLMTestCase({
            input: "What is the capital of France?",
            actualOutput: "Absolutely! The capital of France is Paris 😊",
          }),
        }),
      ],
    });
    ```

<!-- -->

참가자들에 걸쳐 제공하는 모든 `input`과 `expected_output`은 **반드시** 일치해야 합니다.

!!! tip "Tip"
    중복된 `input`을 `ArenaTestCase` 클래스로 옮기지 않고 `LLMTestCase`에 여러 번 포함하기로 한 이유가 궁금하다면, `LLMTestCase`가 기존 생태계와 잘 통합되기 때문입니다.

    `input`이나 `expected_output`이 일치하지 않으면 `deepeval`이 오류를 발생시키므로 예상치 못한 오류를 걱정할 필요도 없습니다.

## 아레나 테스트 케이스

`ArenaTestCase`는 `Contestant`의 리스트인 간단한 `contestants` 인수를 받습니다.

<!-- -->

=== "Python"

    ```python
    contestant_1 = Contestant(
        name="GPT-4",
        hyperparameters={"model": "gpt-4"},
        test_case=LLMTestCase(
            input="What is the capital of France?",
            actual_output="Paris",
        ),
    )

    contestant_2 = Contestant(
        name="Claude-4",
        hyperparameters={"model": "claude-4"},
        test_case=LLMTestCase(
            input="What is the capital of France?",
            actual_output="Paris is the capital of France.",
        ),
    )

    contestant_3 = Contestant(
        name="Gemini-2.5",
        hyperparameters={"model": "gemini-2.5-flash"},
        test_case=LLMTestCase(
            input="What is the capital of France?",
            actual_output="Absolutely! The capital of France is Paris 😊",
        ),
    )

    test_case = ArenaTestCase(contestants=[contestant_1, contestant_2, contestant_3])
    ```

=== "TypeScript"

    ```typescript
    const contestant1 = new Contestant({
      name: "GPT-4",
      hyperparameters: { model: "gpt-4" },
      testCase: new LLMTestCase({
        input: "What is the capital of France?",
        actualOutput: "Paris",
      }),
    });

    const contestant2 = new Contestant({
      name: "Claude-4",
      hyperparameters: { model: "claude-4" },
      testCase: new LLMTestCase({
        input: "What is the capital of France?",
        actualOutput: "Paris is the capital of France.",
      }),
    });

    const contestant3 = new Contestant({
      name: "Gemini-2.5",
      hyperparameters: { model: "gemini-2.5-flash" },
      testCase: new LLMTestCase({
        input: "What is the capital of France?",
        actualOutput: "Absolutely! The capital of France is Paris 😊",
      }),
    });

    const testCase = new ArenaTestCase({
      contestants: [contestant1, contestant2, contestant3],
    });
    ```

<!-- -->

### 참가자

`Contestant`는 LLM 앱의 특정 버전에서 나온 [llm 상호 작용](evaluation-test-cases.md#what-is-an-llm-interaction)의 단일 단위를 나타냅니다. `test_case`, 테스트 케이스를 생성하는 데 사용한 LLM 앱 버전을 식별하는 `name`, 그리고 선택적으로 LLM 버전과 관련된 `hyperparameters`를 받습니다.

```python
from deepeval.test_case import Contestant, LLMTestCase
from deepeval.prompt import Prompt

contestant_1 = Contestant(
    name="GPT-4",
    test_case=LLMTestCase(
        input="What is the capital of France?",
        actual_output="Paris",
    ),
    hyperparameters={
        "model": "gpt-4",
        "prompt": Prompt(alias="test_prompt", text_template="You are a helpful assistant."),
    },
)
```

## 이미지 포함하기

기본적으로 `deepeval`은 `MLLMImage` 객체를 사용해 테스트 케이스 안에 텍스트와 이미지를 모두 전달하는 것을 지원합니다. `deepeval`의 `MLLMImage` 클래스는 테스트 케이스에서 멀티모달 이미지를 참조하는 데 사용합니다. 로컬 이미지, 원격 URL, `base64` 데이터를 사용해 테스트 케이스를 만들 수 있습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import ArenaTestCase, LLMTestCase, Contestant, MLLMImage

    shoes = MLLMImage(url='./shoes.png', local=True)

    test_case = ArenaTestCase(contestants=[
        Contestant(
            name="GPT-4",
            hyperparameters={"model": "gpt-4"},
            test_case=LLMTestCase(
                input=f"What's in this image? {shoes}",
                actual_output="That's a red shoe",
            ),
        ),
        Contestant(
            name="Claude-4",
            hyperparameters={"model": "claude-4"},
            test_case=LLMTestCase(
                input=f"What's in this image? {shoes}",
                actual_output="The image shows a pair of red shoes",
            ),
        )
    ])
    ```

=== "TypeScript"

    ```typescript
    import {
      ArenaTestCase,
      LLMTestCase,
      Contestant,
      MLLMImage,
    } from "deepeval/test-case";

    const shoes = new MLLMImage({ url: "./shoes.png", local: true });

    const testCase = new ArenaTestCase({
      contestants: [
        new Contestant({
          name: "GPT-4",
          hyperparameters: { model: "gpt-4" },
          testCase: new LLMTestCase({
            input: `What's in this image? ${shoes}`,
            actualOutput: "That's a red shoe",
          }),
        }),
        new Contestant({
          name: "Claude-4",
          hyperparameters: { model: "claude-4" },
          testCase: new LLMTestCase({
            input: `What's in this image? ${shoes}`,
            actualOutput: "The image shows a pair of red shoes",
          }),
        }),
      ],
    });
    ```

<!-- -->

!!! info "Info"
    `LLMTestCase`의 입력이나 출력에 `MLLMImage` 객체를 포함하면 멀티모달 테스트 케이스로 자동 감지됩니다. 평소처럼 [`ArenaGEval`](metrics-arena-g-eval.md) 지표를 사용해 멀티모달 테스트 케이스에 평가를 실행할 수 있습니다.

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

## 평가에 테스트 케이스 사용하기

[`ArenaGEval` 지표](metrics-arena-g-eval.md)는 `ArenaTestCase`를 사용하는 유일한 지표이며, 참가자 리스트에서 "승자"를 고릅니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics import ArenaTestCase, SingleTurnParams
    ...

    arena_geval = ArenaGEval(
        name="Friendly",
        criteria="Choose the winner of the more friendly contestant based on the input and actual output",
        evaluation_params=[
            SingleTurnParams.INPUT,
            SingleTurnParams.ACTUAL_OUTPUT,
        ],
    )

    compare(test_cases=[test_case], metric=arena_geval)
    ```

=== "TypeScript"

    ```typescript
    import { SingleTurnParams } from "deepeval/test-case";
    import { ArenaGEval } from "deepeval/metrics";
    import { compare } from "deepeval";
    // ...

    const arenaGEval = new ArenaGEval({
      name: "Friendly",
      criteria:
        "Choose the winner of the more friendly contestant based on the input and actual output",
      evaluationParams: [SingleTurnParams.INPUT, SingleTurnParams.ACTUAL_OUTPUT],
    });

    await compare([testCase], arenaGEval);
    ```

<!-- -->

`ArenaTestCase`는 (편향 없는 심사를 위해) 참가자 이름을 자동으로 가리고 순서를 무작위로 바꾸어 평가를 간소화합니다.

## 자주 묻는 질문

??? question "`ArenaTestCase`는 무엇에 사용하나요?"
    단일 출력에 따로 점수를 매기는 대신, 같은 입력에 대한 여러 후보(참가자)를 비교해 승자를 고릅니다. 모델, 프롬프트, 구성을 일대일로 비교해 선택하는 데 이상적입니다.

??? question "어떤 지표가 `ArenaTestCase`와 함께 동작하나요?"
    [`ArenaGEval`](metrics-arena-g-eval.md) 지표가 `ArenaTestCase`를 사용하는 유일한 지표입니다. `criteria`를 사용해 `compare()`로 이긴 참가자를 고릅니다.

??? question "`deepeval`은 특정 참가자에 대한 편향을 어떻게 방지하나요?"
    ArenaTestCase는 심사하기 전에 참가자 이름을 자동으로 가리고 순서를 무작위로 바꾸므로, 심사자가 이름이나 위치의 영향을 받을 수 없습니다.

??? question "아레나 평가와 일반 단일 턴 평가의 차이는 무엇인가요?"
    일반 `LLMTestCase`는 지표 임곗값을 기준으로 출력 하나에 점수를 매깁니다(절대 채점). 아레나 테스트 케이스는 상대적입니다. 단일 출력이 통과하는지가 아니라 같은 입력에 대해 어느 후보가 가장 좋은지를 묻습니다.

??? question "아레나 테스트 케이스에 이미지를 포함할 수 있나요?"
    네. 각 참가자는 `MLLMImage` 객체를 포함할 수 있으므로 멀티모달 출력에 대해 일대일 비교를 실행할 수 있습니다.
