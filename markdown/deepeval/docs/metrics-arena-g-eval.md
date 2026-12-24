<!-- 원문: https://deepeval.com/docs/metrics-arena-g-eval | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Arena G-Eval

`Single-turn` `Custom` `Multimodal`

Arena G-Eval은 `deepeval`의 인기 있는 [`GEval` 지표](metrics-llm-evals.md)를 응용한 버전으로, 대신 어떤 `LLMTestCase`가 더 나은 성능을 보였는지 고르기 위한 것입니다.

!!! info "Info"
    편향을 막기 위해 `ArenaGEval`은 눈가림을 하고 위치를 무작위로 섞은 n쌍 비교 방식의 LLM-as-a-Judge를 사용해, LLM 앱의 여러 반복 버전을 "참가자"로 나타내고 그중 가장 성능이 좋은 것을 고릅니다.

## 필수 인수

`ArenaGEval` 지표를 사용하려면 [`ArenaTestCase`](evaluation-arena-test-cases.md)를 만들 때 다음 인수를 제공해야 합니다.

- `contestants`

평가 기준이 `expected_output`과 `context` 같은 매개변수에 의존한다면 `contestants`의 `LLMTestCase`에 이런 추가 인수도 제공해야 합니다.

## 사용법

가장 좋은 `LLMTestCase`를 고르는 사용자 지정 지표를 만들려면, `ArenaGEval` 클래스를 인스턴스화하고 일상 언어로 평가 기준을 정의하기만 하면 됩니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import ArenaTestCase, LLMTestCase, SingleTurnParams, Contestant
    from deepeval.metrics import ArenaGEval
    from deepeval import compare

    a_test_case = ArenaTestCase(
        contestants=[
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
            )
        ]
    )
    metric = ArenaGEval(
        name="Friendly",
        criteria="Choose the winner of the more friendly contestant based on the input and actual output",
        evaluation_params=[
            SingleTurnParams.INPUT,
            SingleTurnParams.ACTUAL_OUTPUT,
        ],
    )

    compare(test_cases=[a_test_case], metric=metric)
    ```

=== "TypeScript"

    ```typescript
    import {
      ArenaTestCase,
      Contestant,
      LLMTestCase,
      SingleTurnParams,
    } from "deepeval/test-case";
    import { ArenaGEval } from "deepeval/metrics";
    import { compare } from "deepeval";

    const aTestCase = new ArenaTestCase({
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
      ],
    });
    const metric = new ArenaGEval({
      name: "Friendly",
      criteria: "Choose the winner of the more friendly contestant based on the input and actual output",
      evaluationParams: [
        SingleTurnParams.INPUT,
        SingleTurnParams.ACTUAL_OUTPUT,
      ],
    });

    await compare([aTestCase], metric);
    ```

<!-- -->

=== "Python"

    `ArenaGEval` 클래스를 인스턴스화할 때는 필수 매개변수 **3개**와 선택적 매개변수 **5개**가 있습니다.

=== "TypeScript"

    `ArenaGEval` 클래스를 인스턴스화할 때는 필수 매개변수 **3개**와 선택적 매개변수 **3개**가 있습니다.

<!-- -->

- `name`: 지표의 이름입니다. 평가에 영향을 주지 **않습니다**.
- `criteria`: 각 테스트 케이스의 구체적인 평가 측면을 설명하는 글입니다.
- `evaluation_params`: `SingleTurnParams` 타입의 리스트입니다. 평가와 관련 있는 매개변수만 포함하세요.
- [선택 사항] `evaluation_steps`: LLM이 평가를 위해 밟아야 하는 정확한 단계를 설명하는 문자열의 리스트입니다. `evaluation_steps`를 제공하지 않으면 `ConversationalGEval`이 제공된 `criteria`를 바탕으로 일련의 `evaluation_steps`를 대신 생성합니다. `evaluation_steps`와 `criteria` 중 **하나만** 제공할 수 있으며 둘 다 제공할 수는 없습니다.
- [선택 사항] `model`: 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](metrics-introduction.md#configure-llm-judges)입니다. 기본값은 `gpt-5.4`입니다.
- (Python) [선택 사항] `async_mode`: `True`로 설정하면 [`measure()` 메서드 안에서 동시 실행](metrics-introduction.md#using-metrics-async)을 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `verbose_mode`: `True`로 설정하면 [계산 방법](#how-is-it-calculated) 섹션에 설명된 대로 해당 지표를 계산하는 데 사용한 중간 단계를 콘솔에 출력하는 불리언입니다. 기본값은 `False`입니다.

!!! danger "Danger"
    정확하고 유효한 결과를 얻으려면 `criteria`/`evaluation_steps`에 언급된 평가 매개변수만 `evaluation_params`의 구성원으로 포함해야 합니다.

### 단독으로

단일 테스트 케이스에 `ArenaGEval`을 단독으로 한 번만 실행할 수도 있습니다.

<!-- -->

=== "Python"

    ```python
    ...

    metric.measure(a_test_case)
    print(metric.winner, metric.reason)
    ```

=== "TypeScript"

    ```typescript
    // ...

    await metric.measure(aTestCase);
    console.log(metric.winner, metric.reason);
    ```

<!-- -->

## 계산 방법

`ArenaGEval`은 [`GEval`](metrics-llm-evals.md)을 응용한 버전입니다. 따라서 `GEval`과 마찬가지로 `ArenaGEval` 지표는 두 단계 알고리즘이며, 먼저 주어진 `criteria`를 바탕으로 사고 사슬(CoT)을 사용해 일련의 `evaluation_steps`를 생성한 다음, 각 `LLMTestCase`에 있는 `evaluation_params`를 바탕으로 생성된 `evaluation_steps`를 사용해 승자를 결정합니다.

## 자주 묻는 질문

??? question "각 출력에 따로 점수를 매기는 대신 `ArenaGEval`은 언제 사용해야 하나요?"
    어떤 프롬프트, 모델, 구성이 더 나은지처럼 질문이 *상대적*일 때입니다. `contestants`를 직접 맞대어 비교하고 승자를 지정하므로, 노이즈 범위 안에 있을 수 있는 출력별 [GEval](metrics-llm-evals.md) 점수를 비교하는 것보다 더 신뢰할 수 있습니다.

??? question "위치 편향과 장황함 편향을 어떻게 피하나요?"
    눈가림을 하고 위치를 무작위로 섞은 n쌍 비교 방식의 LLM-as-a-Judge를 사용합니다. 이름과 순서를 숨기고 섞으므로, 심사자가 먼저 나오거나 더 긴 출력을 선호할 수 없습니다.

??? question "`ArenaGEval`에 `score`나 `threshold`가 없는 이유는 무엇인가요?"
    기준을 통과하는 대신 순위를 매기므로 `GEval`과 달리 `threshold`나 `strict_mode`가 없습니다. 숫자 `score`가 아니라 `metric.winner`와 `metric.reason`을 읽으세요.

??? question "여러 참가자를 한 번에 비교하려면 어떻게 하나요?"
    `Contestant`의 리스트(각각 `LLMTestCase`와 `hyperparameters`를 감쌈)로 [ArenaTestCase](evaluation-arena-test-cases.md)를 만들어 `compare()`에 전달하세요. 일회성 실행에는 `measure()`를 사용하세요.
