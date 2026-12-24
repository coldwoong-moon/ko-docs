<!-- 원문: https://deepeval.com/docs/evaluation-introduction | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# LLM 평가 소개

## 빠른 요약

평가는 LLM 애플리케이션 출력을 테스트하는 과정을 말합니다. 크게 보면 LLM 앱에는 **두 가지** 유형이 있습니다.

- **단일 턴**: 각 상호 작용이 입력 하나와 출력 하나로 이루어집니다. 단일 단계 AI 에이전트나 RAG QA 앱이 그 예입니다.
- **멀티턴**: 각 상호 작용이 주고받는 대화입니다. 고객 지원 AI 에이전트, 챗봇, 음성 에이전트가 그 예입니다.

어느 유형이든 다음에서도 달라질 수 있습니다.

- **모달리티**: 입력과 출력은 텍스트, 이미지, 음성, 비디오일 수 있습니다.
- **데이터 접근**: LLM 앱은 도구 호출, MCP, RAG를 통해 외부 데이터를 가져올 수 있습니다.

각 유형에 대해 `deepeval`을 사용하는 이상적인 평가 워크플로와 필요한 구성 요소는 다음과 같습니다. 멀티턴 LLM 앱에는 평가할 대화를 생성하는 시뮬레이션 단계가 추가됩니다.

<!-- -->

=== "Single-Turn"

    - 테스트 케이스(`LLMTestCase`)
    - 지표
    - `Golden`의 평가 데이터셋
    - (Python) [선택 사항] 점수를 매기는 대신 닫힌 집합에서 각 테스트 케이스에 레이블을 붙이는 [분류기](classifiers-introduction.md)

    ```mermaid
    sequenceDiagram
        participant Dev as Developer
        participant DS as EvaluationDataset
        participant App as LLMApp
        participant DE as deepeval

        Dev->>DS: Generate or load goldens
        loop Evaluate, improve, re-run
            DS->>App: Run LLM app on each golden
            App->>DE: Produce test cases to evaluate
            DE->>DE: Run evals using metrics
            DE->>Dev: Report failing test cases + metric scores
            Dev->>App: Improve prompts, tools, or logic
        end
    ```

=== "Multi-Turn"

    - 테스트 케이스(`ConversationalTestCase`)
    - 멀티턴 지표
    - `ConversationalGolden`의 평가 데이터셋
    - 각 `ConversationalGolden`을 대화로 바꾸는 대화 시뮬레이터
    - (Python) [선택 사항] 점수를 매기는 대신 닫힌 집합에서 각 테스트 케이스에 레이블을 붙이는 [분류기](classifiers-introduction.md)

    ```mermaid
    sequenceDiagram
        participant Dev as Developer
        participant DS as EvaluationDataset
        participant Sim as ConversationSimulator
        participant App as LLMApp
        participant DE as deepeval

        Dev->>DS: Generate or load conversational goldens
        loop Evaluate, improve, re-run
            DS->>Sim: Provide scenarios to simulate
            loop Each turn
                Sim->>App: Send simulated user message
                App->>Sim: Return assistant response
            end
            Sim->>DE: Produce conversational test cases
            DE->>DE: Run evals using metrics
            DE->>Dev: Report failing test cases + metric scores
            Dev->>App: Improve prompts, tools, or logic
        end
    ```

<!-- -->

`deepeval`에는 **세 가지** 유형의 LLM 평가가 있습니다.

- [종단 간 평가](evaluation-end-to-end-llm-evals.md): LLM 시스템의 전체 입력과 출력을 평가합니다.

- [궤적 기반 평가](evaluation-trajectory-based-llm-evals.md): 에이전트가 내리는 결정과 행동의 전체 사슬을 하나의 단위로 평가합니다.

- [구성 요소 수준 평가](evaluation-component-level-llm-evals.md): LLM 시스템 내부의 개별 동작을 평가합니다.

세 가지 모두 CI/CD 파이프라인의 `deepeval test run`이나 스크립트의 `evaluate()` 함수를 통해 수행할 수 있습니다.

!!! note "Note"
    테스트 케이스는 보통 단일 `test_example.py` 파일에 있으며, 명령 하나만 실행하면 쉽게 실행할 수 있습니다.

    <!-- -->

    === "Python"

        ```bash
        deepeval test run test_example.py
        ```

    === "TypeScript"

        ```bash
        npx deepeval test run example.test.ts
        ```

    <!-- -->

## 평가

평가(eval)는 `deepeval`에서 LLM 애플리케이션에 점수를 매기는 것입니다. 두 종류가 있습니다.

- [지표](metrics-introduction.md): 각 테스트 케이스에 점수를 매기는 **정량적** 평가입니다.
- (Python) [분류기](classifiers-introduction.md): 닫힌 집합에서 각 테스트 케이스에 레이블을 붙이는 **범주형** 평가입니다.

### 지표

지표는 정량적 평가입니다. 각 지표는 이유와 함께 0에서 1 사이의 점수를 반환하고, `threshold`를 기준으로 통과하거나 실패합니다. `deepeval`은 30개 이상의 지표를 제공하며, 대부분 LLM을 사용해 평가합니다(그 이유를 알아보려면 [지표 섹션](metrics-introduction.md#why-deepeval-metrics)을 방문하세요).

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics import AnswerRelevancyMetric

    answer_relevancy_metric = AnswerRelevancyMetric()
    ```

=== "TypeScript"

    ```typescript
    import { AnswerRelevancyMetric } from "deepeval/metrics";

    const answerRelevancyMetric = new AnswerRelevancyMetric();
    ```

<!-- -->

=== "Python"

    ### 분류기

    분류기는 범주형 평가입니다. 점수 대신, LLM 앱이 요청을 거절했는지(`refused`)처럼 닫힌 집합의 선택지 하나로 각 테스트 케이스에 레이블을 붙입니다. 지표 대신 언제 분류기를 사용해야 하는지 알아보려면 [분류기 섹션](classifiers-introduction.md)을 방문하세요.

    ```python
    from deepeval.classifiers import RefusalClassifier

    refusal_classifier = RefusalClassifier()
    ```

    !!! tip "Tip"
        지표와 분류기는 모두 기본적으로 LLM이 심사합니다. [평가 모드](evaluation-eval-modes.md)를 설정해 LLM을 심사자로 사용할지, Jev를 심사자로 사용할지, 둘을 함께 사용할지 선택하세요.

<!-- -->

`deepeval`의 평가를 실행하려면 테스트 케이스를 만들어야 합니다.

## 테스트 실행

LLM 평가를 실행하면 특정 시점의 LLM 애플리케이션을 벤치마크하는 테스트 케이스의 모음인 **테스트 실행**(test run)이 만들어집니다. Confident AI에 로그인했다면 테스트 실행이 그곳에도 나타납니다.

### 테스트 케이스

`deepeval`에서 테스트 케이스는 [LLM 상호 작용](evaluation-test-cases.md#what-is-an-llm-interaction)을 나타내며, 정의한 평가를 사용해 LLM 애플리케이션을 단위 테스트할 수 있게 합니다. 단일 턴 LLM 앱은 `LLMTestCase`로, 챗봇 같은 멀티턴 LLM 앱은 `ConversationalTestCase`로 평가합니다.

<!-- -->

=== "Single-Turn"

    <!-- -->

    === "Python"

        ```python
        from deepeval.metrics import AnswerRelevancyMetric
        from deepeval.test_case import LLMTestCase

        answer_relevancy_metric = AnswerRelevancyMetric()
        test_case = LLMTestCase(
          input="Who is the current president of the United States of America?",
          actual_output="Joe Biden",
          retrieval_context=["Joe Biden serves as the current president of America."]
        )

        answer_relevancy_metric.measure(test_case)
        print(answer_relevancy_metric.score)
        ```

    === "TypeScript"

        ```typescript
        import { AnswerRelevancyMetric } from "deepeval/metrics";
        import { LLMTestCase } from "deepeval/test-case";

        const answerRelevancyMetric = new AnswerRelevancyMetric();
        const testCase = new LLMTestCase({
          input: "Who is the current president of the United States of America?",
          actualOutput: "Joe Biden",
          retrievalContext: ["Joe Biden serves as the current president of America."],
        });

        await answerRelevancyMetric.measure(testCase);
        console.log(answerRelevancyMetric.score);
        ```

    <!-- -->

    이 예제에서 `input`은 RAG 기반 LLM 애플리케이션과의 사용자 상호 작용을 흉내 내고, `actual_output`은 LLM 애플리케이션의 출력이며, `retrieval_context`는 RAG 파이프라인에서 검색된 노드입니다.

=== "Multi-Turn"

    <!-- -->

    === "Python"

        ```python
        from deepeval.metrics import ConversationCompletenessMetric
        from deepeval.test_case import ConversationalTestCase, Turn

        conversation_completeness_metric = ConversationCompletenessMetric()
        test_case = ConversationalTestCase(
          scenario="User wants to cancel their subscription.",
          turns=[
            Turn(role="user", content="I want to cancel my plan."),
            Turn(role="assistant", content="Done. Your plan is cancelled effective today."),
          ]
        )

        conversation_completeness_metric.measure(test_case)
        print(conversation_completeness_metric.score)
        ```

    === "TypeScript"

        ```typescript
        import { ConversationCompletenessMetric } from "deepeval/metrics";
        import { ConversationalTestCase, Turn } from "deepeval/test-case";

        const conversationCompletenessMetric = new ConversationCompletenessMetric();
        const testCase = new ConversationalTestCase({
          scenario: "User wants to cancel their subscription.",
          turns: [
            new Turn({ role: "user", content: "I want to cancel my plan." }),
            new Turn({
              role: "assistant",
              content: "Done. Your plan is cancelled effective today.",
            }),
          ],
        });

        await conversationCompletenessMetric.measure(testCase);
        console.log(conversationCompletenessMetric.score);
        ```

    <!-- -->

    이 예제에서 `turns`는 사용자와 챗봇 사이의 대화이고, `scenario`는 사용자가 이루려는 것을 설명합니다.

<!-- -->

테스트 케이스는 판정을 내리는 모든 지표가 성공해야만 **통과합니다**. 두 플래그로 어떤 판정을 반영할지 제어할 수 있습니다.

- **`threshold=None`인 지표**는 여전히 점수와 이유를 계산하지만 통과/실패 의견이 없으며 테스트 케이스의 상태를 결정하지 않습니다. 모든 테스트 케이스는 통과하거나 실패해야 하므로, 각 평가에는 `threshold`가 있고 불안정으로 표시되지 않은 지표가 최소 하나 필요합니다.
- **불안정한(flaky) 테스트 케이스와 지표**(`flaky=True`)는 결과가 평소처럼 기록되고 보고되지만, 실패가 아무것도 막지 않습니다. 불안정한 지표의 실패는 테스트 케이스를 실패시키지 않으며, 불안정한 테스트 케이스가 실패하면 `assert_test()`는 예외를 발생시키는 대신 경고를 출력합니다.

## 데이터셋

`deepeval`의 데이터셋은 골든의 모음입니다. 하나 또는 여러 지표를 사용해 테스트 케이스의 모음을 평가할 수 있는 중앙화된 인터페이스를 제공합니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import LLMTestCase
    from deepeval.dataset import EvaluationDataset, Golden
    from deepeval.metrics import AnswerRelevancyMetric
    from deepeval import evaluate

    answer_relevancy_metric = AnswerRelevancyMetric()
    dataset = EvaluationDataset(goldens=[Golden(input="Who is the current president of the United States of America?")])

    for golden in dataset.goldens:
      dataset.add_test_case(
        LLMTestCase(
          input=golden.input,
          actual_output=you_llm_app(golden.input)
        )
      )

    evaluate(test_cases=dataset.test_cases, metrics=[answer_relevancy_metric])
    ```

=== "TypeScript"

    ```typescript
    import { EvaluationDataset, Golden } from "deepeval/dataset";
    import { AnswerRelevancyMetric } from "deepeval/metrics";
    import { LLMTestCase } from "deepeval/test-case";
    import { evaluate } from "deepeval";

    const answerRelevancyMetric = new AnswerRelevancyMetric();
    const dataset = new EvaluationDataset({
      goldens: [
        new Golden({
          input: "Who is the current president of the United States of America?",
        }),
      ],
    });

    for (const golden of dataset.goldens as Golden[]) {
      dataset.addTestCase(
        new LLMTestCase({
          input: golden.input,
          actualOutput: await yourLlmApp(golden.input),
        }),
      );
    }

    await evaluate(dataset.testCases, [answerRelevancyMetric]);
    ```

<!-- -->

!!! note "Note"
    개별 테스트 케이스를 평가하는 데는 평가 데이터셋을 만들 필요가 없습니다. 개별 테스트 케이스를 검증하는 방법은 [테스트 케이스 섹션](evaluation-test-cases.md#assert-a-test-case)을 방문하세요.

### 골든

골든은 아직 LLM 애플리케이션으로 실행하지 않은 테스트 케이스입니다. 입력과 기대 결과를 담고 있으며, LLM 앱이 출력을 만들어 내면 테스트 케이스가 됩니다. 단일 턴 LLM 앱은 `Golden`을 사용하고, 멀티턴 LLM 앱은 [시뮬레이터](#simulator)가 전체 대화로 바꾸는 `ConversationalGolden`을 사용합니다.

<!-- -->

=== "Single-Turn"

    <!-- -->

    === "Python"

        ```python
        from deepeval.dataset import Golden

        golden = Golden(
          input="Who is the current president of the United States of America?",
          expected_output="Joe Biden"
        )
        ```

    === "TypeScript"

        ```typescript
        import { Golden } from "deepeval/dataset";

        const golden = new Golden({
          input: "Who is the current president of the United States of America?",
          expectedOutput: "Joe Biden",
        });
        ```

    <!-- -->

=== "Multi-Turn"

    <!-- -->

    === "Python"

        ```python
        from deepeval.dataset import ConversationalGolden

        golden = ConversationalGolden(
          scenario="User wants to cancel their subscription.",
          expected_outcome="The plan is cancelled and the user receives a confirmation."
        )
        ```

    === "TypeScript"

        ```typescript
        import { ConversationalGolden } from "deepeval/dataset";

        const golden = new ConversationalGolden({
          scenario: "User wants to cancel their subscription.",
          expectedOutcome: "The plan is cancelled and the user receives a confirmation.",
        });
        ```

    <!-- -->

## 합성 데이터

`deepeval`은 평가에 쓸 데이터를 생성할 수 있으므로, 모든 골든이나 대화를 직접 작성할 필요가 없습니다.

### 신시사이저

<!-- -->

=== "Python"

    `deepeval`에서 `Synthesizer`를 사용하면 합성 데이터셋을 생성할 수 있습니다. 운영 데이터가 없거나 평가에 사용할 골든 데이터셋이 없을 때 특히 유용합니다.

    ```python
    from deepeval.synthesizer import Synthesizer
    from deepeval.dataset import EvaluationDataset

    synthesizer = Synthesizer()
    goldens = synthesizer.generate_goldens_from_docs(
      document_paths=['example.txt', 'example.docx', 'example.pdf']
    )

    dataset = EvaluationDataset(goldens=goldens)
    ```

    !!! info "Info"
        `deepeval`의 `Synthesizer`는 사용자 지정의 폭이 매우 넓으며, [여기](golden-synthesizer.md)에서 더 알아볼 수 있습니다.

=== "TypeScript"

    !!! note "TypeScript: Synthesizer"
        운영 데이터도 골든 데이터셋도 없을 때 합성 골든을 생성해 줍니다. 이 기능이 나올 때까지는 직접 작성한 골든으로 `EvaluationDataset`을 만들거나 [Confident AI에서 가져오세요](evaluation-datasets.md). 이 페이지의 나머지는 모두 똑같이 동작합니다.

<!-- -->

### 시뮬레이터

시뮬레이터는 챗봇 같은 멀티턴 LLM 앱을 평가할 때만 관련이 있습니다. `ConversationalGolden`을 받아 각 시나리오에서 사용자 역할을 하고, 챗봇의 응답을 턴별로 기록해 평가할 `ConversationalTestCase`를 만들어 냅니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.dataset import ConversationalGolden
    from deepeval.simulator import ConversationSimulator
    from deepeval.test_case import Turn

    async def model_callback(input: str) -> Turn:
      return Turn(role="assistant", content=your_chatbot(input))

    simulator = ConversationSimulator(model_callback=model_callback)
    test_cases = simulator.simulate(
      conversational_goldens=[
        ConversationalGolden(
          scenario="User wants to cancel their subscription.",
          expected_outcome="The plan is cancelled and the user receives a confirmation."
        )
      ]
    )
    ```

    !!! info "Info"
        `ConversationSimulator`는 페르소나, 사용자 지정 중지 로직, 음성 에이전트를 지원합니다. [여기](conversation-simulator.md)에서 더 알아볼 수 있습니다.

=== "TypeScript"

    ```typescript
    import { ConversationalGolden } from "deepeval/dataset";
    import { ConversationSimulator } from "deepeval";
    import { Turn } from "deepeval/test-case";

    const simulator = new ConversationSimulator({
      modelCallback: async ({ input }) =>
        new Turn({ role: "assistant", content: await yourChatbot(input) }),
    });

    const testCases = await simulator.simulate({
      conversationalGoldens: [
        new ConversationalGolden({
          scenario: "User wants to cancel their subscription.",
          expectedOutcome:
            "The plan is cancelled and the user receives a confirmation.",
        }),
      ],
    });
    ```

<!-- -->

## CI/CD에서 단위 테스트하기

<!-- -->

=== "Python"

    !!! caution "Caution"
        `deepeval`은 Pytest와 통합되지만, 예상치 못한 오류를 피하려면 `pytest` 명령으로 `LLMTestCase`를 직접 실행하지 **않는** 것을 강력히 권장합니다.

    `deepeval`은 Pytest 통합을 통해 Pytest를 사용하는 것처럼 평가를 실행할 수 있게 합니다. 테스트 파일을 만들기만 하면 됩니다.

    ```python title="test_example.py"
    from deepeval import assert_test
    from deepeval.dataset import EvaluationDataset, Golden
    from deepeval.test_case import LLMTestCase
    from deepeval.metrics import AnswerRelevancyMetric

    dataset = EvaluationDataset(goldens=[...])

    for golden in dataset.goldens:
      dataset.add_test_case(...) # convert golden to test case

    @pytest.mark.parametrize(
        "test_case",
        dataset.test_cases,
    )
    def test_customer_chatbot(test_case: LLMTestCase):
        assert_test(test_case, [AnswerRelevancyMetric()])
    ```

    그리고 CLI에서 `deepeval test run`으로 테스트 파일을 실행합니다.

    ```bash
    deepeval test run test_example.py
    ```

    `assert_test()` 함수를 호출할 때는 필수 매개변수 **2개**와 선택적 매개변수 **1개**가 있습니다.

    - `test_case`: `LLMTestCase`입니다
    - `metrics`: `BaseMetric` 타입의 지표 리스트입니다
    - [선택 사항] `run_async`: `True`로 설정하면 모든 지표의 동시 평가를 활성화하는 불리언입니다. 기본값은 `True`입니다.

    !!! info "Info"
        `@pytest.mark.parametrize`는 Pytest가 제공하는 데코레이터입니다. `EvaluationDataset`을 순회하며 각 테스트 케이스를 개별적으로 평가합니다.

=== "TypeScript"

    `deepeval`은 `toPass()` 매처를 통해 평가를 Vitest 테스트로 실행합니다. 테스트 파일을 만들기만 하면 됩니다.

    ```typescript title="example.test.ts"
    import { it, expect } from "vitest";
    import { EvaluationDataset, Golden } from "deepeval/dataset";
    import { AnswerRelevancyMetric } from "deepeval/metrics";
    import { LLMTestCase } from "deepeval/test-case";
    import "deepeval/vitest";

    const dataset = new EvaluationDataset({
      goldens: [new Golden({ input: "..." })],
    });

    for (const golden of dataset.goldens as Golden[]) {
      // convert golden to test case
      dataset.addTestCase(
        new LLMTestCase({ input: golden.input, actualOutput: "..." }),
      );
    }

    it.each(dataset.testCases)("AI app stays relevant #%$", async (testCase) => {
      await expect(testCase).toPass([new AnswerRelevancyMetric()]);
    });
    ```

    그리고 CLI에서 `npx deepeval test run`으로 테스트 파일을 실행합니다.

    ```bash
    npx deepeval test run example.test.ts
    ```

    테스트 케이스는 `expect()`에 전달하고, `toPass()`는 인수 하나를 받습니다.

    - `metrics`: 테스트 케이스에 동시에 실행되는 `BaseMetric` 타입의 지표 배열입니다

    !!! info "Info"
        `it.each`는 Vitest가 제공합니다. `EvaluationDataset`을 순회하며 테스트 케이스마다 테스트 하나를 등록하고, 제목의 `%$`는 데이터셋에서 해당 케이스의 위치로 치환되므로 각 테스트의 이름이 고유해집니다.

    !!! info "Info"
        `deepeval/vitest`를 임포트하면 `toPass()` 매처가 등록됩니다. `npx deepeval test run`은 이를 대신 주입하므로, 이 임포트는 같은 파일을 `vitest`로 직접 실행할 때만 의미가 있습니다.

<!-- -->

CI/CD에서 평가를 실행하는 전체 문서는 [종단 간](evaluation-end-to-end-llm-evals.md#use-deepeval-test-run-in-cicd-pipelines), [궤적 기반](evaluation-trajectory-based-llm-evals.md#in-cicd), [구성 요소 수준](evaluation-component-level-llm-evals.md#use-deepeval-test-run-in-cicd-pipelines) 평가 각각의 링크를 클릭하면 볼 수 있습니다.

이 명령을 CI/CD 워크플로의 `.yaml` 파일에 한 단계로 포함해 LLM 애플리케이션에 배포 전 검사를 실행할 수 있습니다.

## 스크립트에서 평가하기

<!-- -->

=== "Python"

    또는 `deepeval`의 `evaluate` 함수를 사용할 수 있습니다. 이 방식은 (노트북 환경에 있을 때) CLI를 사용하지 않아도 되며, 병렬 테스트 실행도 가능합니다.

    ```python
    from deepeval import evaluate
    from deepeval.metrics import AnswerRelevancyMetric
    from deepeval.dataset import EvaluationDataset

    dataset = EvaluationDataset(goldens=[...])
    for golden in dataset.goldens:
      dataset.add_test_case(...) # convert golden to test case

    evaluate(dataset, [AnswerRelevancyMetric()])
    ```

    `evaluate()` 함수를 호출할 때는 필수 매개변수 **2개**와 선택적 매개변수 **6개**가 있습니다.

    - `test_cases`: `LLMTestCase` **또는** `ConversationalTestCase`의 리스트, 혹은 `EvaluationDataset`입니다. 같은 테스트 실행에서 `LLMTestCase`와 `ConversationalTestCase`를 함께 평가할 수 없습니다.
    - `metrics`: `BaseMetric` 타입의 지표 리스트입니다.
    - [선택 사항] `hyperparameters`: `dict[str, Union[str, int, float]]` 타입의 딕셔너리입니다. 이 테스트 실행과 관련된 임의의 하이퍼파라미터를 기록할 수 있으며, 로그인했다면 Confident AI의 실행에 첨부됩니다.
    - [선택 사항] `identifier`: Confident AI에서 테스트 실행을 더 잘 식별할 수 있게 하는 문자열입니다.
    - [선택 사항] `async_config`: 평가 중의 [동시성 정도를 사용자 지정](evaluation-flags-and-configs.md#async-configs)할 수 있게 하는 `AsyncConfig` 타입의 인스턴스입니다. 기본값은 기본 `AsyncConfig` 값입니다.
    - [선택 사항] `display_config`: 평가 중에 콘솔에 [표시되는 내용을 사용자 지정](evaluation-flags-and-configs.md#display-configs)할 수 있게 하는 `DisplayConfig` 타입의 인스턴스입니다. 기본값은 기본 `DisplayConfig` 값입니다.
    - [선택 사항] `error_config`: 평가 중에 [오류를 처리하는 방법을 사용자 지정](evaluation-flags-and-configs.md#error-configs)할 수 있게 하는 `ErrorConfig` 타입의 인스턴스입니다. 기본값은 기본 `ErrorConfig` 값입니다.
    - [선택 사항] `cache_config`: 평가 중의 [캐싱 동작을 사용자 지정](evaluation-flags-and-configs.md#cache-configs)할 수 있게 하는 `CacheConfig` 타입의 인스턴스입니다. 기본값은 기본 `CacheConfig` 값입니다.

=== "TypeScript"

    또는 `deepeval`의 `evaluate` 함수를 사용할 수 있습니다. 이 방식은 CLI를 사용하지 않아도 되며, 여전히 지표를 동시에 실행합니다.

    ```typescript
    import { EvaluationDataset, Golden } from "deepeval/dataset";
    import { AnswerRelevancyMetric } from "deepeval/metrics";
    import { LLMTestCase } from "deepeval/test-case";
    import { evaluate } from "deepeval";

    const dataset = new EvaluationDataset({
      goldens: [new Golden({ input: "..." })],
    });

    for (const golden of dataset.goldens as Golden[]) {
      // convert golden to test case
      dataset.addTestCase(
        new LLMTestCase({ input: golden.input, actualOutput: "..." }),
      );
    }

    await evaluate(dataset.testCases, [new AnswerRelevancyMetric()]);
    ```

    `evaluate()` 함수를 호출할 때는 필수 인수 **2개**와 선택적 옵션 **5개**가 있습니다.

    - `testCases`: `LLMTestCase` **또는** `ConversationalTestCase`의 배열입니다. 같은 테스트 실행에서 `LLMTestCase`와 `ConversationalTestCase`를 함께 평가할 수 없습니다.
    - `metrics`: `BaseMetric` 타입의 지표 배열입니다.
    - [선택 사항] `asyncConfig`: `maxConcurrent`를 통해 동시성을 제한할 수 있게 하는 객체입니다. 기본값은 `20`입니다.
    - [선택 사항] `displayConfig`: 평가 중에 콘솔에 표시할 내용과 보고서를 파일에도 쓸지를 제어하는 객체입니다.
    - [선택 사항] `errorConfig`: `ignoreErrors`와 `skipOnMissingParams`를 통해 오류 처리 방법을 제어하는 객체입니다.
    - [선택 사항] `cacheConfig`: `writeCache`와 `useCache`를 통해 캐싱을 제어하는 객체입니다.
    - [선택 사항] `official`: `true`로 설정하면 이 실행을 Confident AI에서 데이터셋의 공식 테스트 실행으로 표시하는 불리언입니다.

<!-- -->

`evaluate()`에 대한 전체 문서는 [종단 간](evaluation-end-to-end-llm-evals.md#use-evaluate-in-python-scripts) 및 [구성 요소 수준](evaluation-component-level-llm-evals.md#use-evaluate-in-python-scripts) 평가 각각의 링크를 클릭하면 볼 수 있습니다.

!!! tip "Tip"
    [테스트 케이스 섹션](evaluation-test-cases.md#evaluate-test-cases-in-bulk)에서 보여 주듯이 `dataset`을 테스트 케이스의 리스트로 바꿀 수도 있습니다.

## 중첩된 구성 요소 평가하기

`deepeval`에서 추적을 설정하면 중첩된 구성 요소에도 지표를 실행할 수 있으며, 코드 10줄이 채 필요하지 않습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import LLMTestCase
    from deepeval.metrics import AnswerRelevancyMetric
    from deepeval.tracing import observe, update_current_span
    from openai import OpenAI

    client = OpenAI()

    @observe(metrics=[AnswerRelevancyMetric()])
    def complete(query: str):
      response = client.chat.completions.create(model="gpt-4o", messages=[{"role": "user", "content": query}]).choices[0].message.content

      update_current_span(
        test_case=LLMTestCase(input=query, actual_output=response)
      )
      return response
    ```

=== "TypeScript"

    ```typescript
    import { observe, updateCurrentSpan } from "deepeval/tracing";
    import { AnswerRelevancyMetric } from "deepeval/metrics";
    import { LLMTestCase } from "deepeval/test-case";
    import OpenAI from "openai";

    const client = new OpenAI();

    const complete = observe({
      metrics: [new AnswerRelevancyMetric()],
      fn: async (query: string) => {
        const completion = await client.chat.completions.create({
          model: "gpt-4o",
          messages: [{ role: "user", content: query }],
        });
        const response = completion.choices[0].message.content ?? "";

        updateCurrentSpan({
          testCase: new LLMTestCase({ input: query, actualOutput: response }),
        });
        return response;
      },
    });
    ```

<!-- -->

다음과 같은 경우에 특히 유용합니다.

- 구성 요소마다 다른 지표 집합을 실행하려는 경우
- 여러 구성 요소를 한꺼번에 평가하려는 경우
- `LLMTestCase`를 만들기 위해 반환된 변수를 위로 끌어올리려고 코드베이스를 다시 작성하고 싶지 않은 경우

기본적으로 `deepeval`은 `evaluate()`나 `assert_test()` 밖에서 LLM 애플리케이션을 실행할 때는 어떤 지표도 실행하지 않습니다. 추적을 사용한 평가의 전체 안내는 [이 페이지](evaluation-component-level-llm-evals.md)를 방문하세요.

## 프레임워크 통합

프레임워크 통합은 애플리케이션의 추적과 스팬을 포착하므로, 실행 구조를 직접 다시 만들지 않아도 `deepeval` 지표가 전체 에이전트 궤적이나 개별 구성 요소를 평가할 수 있습니다.

선택한 SDK에서 사용할 수 있는 몇 가지 예시는 다음과 같습니다.

<!-- -->

=== "Python"

    - [**LangChain**](../integrations/frameworks/langchain.md): 전체 에이전트 실행, 모델 호출, 도구, 검색기를 평가합니다.

    - [**Pydantic AI**](../integrations/frameworks/pydanticai.md): Pydantic AI 에이전트와 계측된 스팬을 평가합니다.

    - [**AWS AgentCore**](https://deepeval.com/integrations/frameworks/agentcore): AgentCore에서 호스팅되는 에이전트와 중첩된 스팬을 평가합니다.

    - [**Google ADK**](https://deepeval.com/integrations/frameworks/google-adk): ADK 에이전트 실행, 도구, 모델 호출을 평가합니다.

=== "TypeScript"

    - [**LangChain**](../integrations/frameworks/langchain.md): 전체 에이전트 실행, 모델 호출, 도구, 검색기를 평가합니다.

    - [**Mastra**](https://deepeval.com/integrations/frameworks/mastra): Mastra 에이전트와 OpenTelemetry 스팬을 평가합니다.

    - [**Vercel AI SDK**](https://deepeval.com/integrations/frameworks/ai-sdk): AI SDK 생성, 도구, 원격 측정 스팬을 평가합니다.

    - [**LangGraph**](../integrations/frameworks/langgraph.md): 그래프 궤적과 각 실행 안의 노드를 평가합니다.

<!-- -->

[모든 프레임워크 통합 둘러보기 →](../integrations/index.md)

## 자주 묻는 질문

??? question "LLM 평가에 필요한 세 가지 구성 요소는 무엇인가요?"
    [테스트 케이스](evaluation-test-cases.md)(점수를 매길 `input`과 `actual_output`), 하나 이상의 [지표](metrics-introduction.md), 그리고 선택적으로 그 지표를 여러 테스트 케이스에 한꺼번에 실행하기 위한 [평가 데이터셋](evaluation-datasets.md)입니다.

??? question "`deepeval`에서 종단 간 평가와 구성 요소 수준 평가는 각각 언제 실행해야 하나요?"
    시스템의 최종 입력과 출력에만 관심이 있다면 [종단 간](evaluation-end-to-end-llm-evals.md) 평가를 사용하세요. 정확히 어디에서 문제가 생기는지 보기 위해 개별 검색기, 도구, 에이전트에 점수를 매겨야 한다면 (`observe`를 통해) [구성 요소 수준](evaluation-component-level-llm-evals.md) 평가를 사용하세요.

??? question "평가를 실행하려면 `deepeval` 계정이나 API 키가 필요한가요?"
    아니요. `deepeval`은 완전히 로컬에서 실행됩니다. 보통 필요한 유일한 키는 LLM 심사자를 사용하는 지표를 위한 `OPENAI_API_KEY` 같은 LLM 공급자 키입니다. Confident AI 계정은 선택 사항이며 결과를 클라우드로 푸시할 때만 필요합니다.

??? question "평가를 CI/CD에서 실행해야 하나요, `evaluate()` 함수로 실행해야 하나요?"
    평가를 CI/CD의 게이트로 사용하려면 `deepeval test run`을, CLI 없이 병렬 실행을 원하는 스크립트에는 `evaluate()`를 사용하세요. 둘 다 같은 테스트 케이스에 같은 지표를 실행합니다.

??? question "`deepeval`은 기대 출력과 정확히 일치하지 않는 출력에 어떻게 점수를 매기나요?"
    `deepeval`의 30개 이상 지표 대부분은 문자열 일치가 아니라 G-Eval, DAG, QAG 같은 기법과 함께 LLM 심사자를 사용하므로, `expected_output`과 다르게 표현된 올바른 답변도 통과할 수 있습니다.

??? question "운영 환경에서 다음에 무엇을 평가할지 찾을 수 있나요?"
    네. 앱이 서비스되기 시작하면 [Confident AI](https://www.confident-ai.com/products/llm-observability)가 아직 아무도 평가를 작성하지 않은 실패한 운영 추적을 드러내고 다음 테스트 실행을 위한 골든으로 바꿉니다. 선택 사항이며, 로컬 실행은 이것이 있든 없든 똑같이 동작합니다.
