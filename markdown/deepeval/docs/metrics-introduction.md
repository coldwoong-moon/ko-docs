<!-- 원문: https://deepeval.com/docs/metrics-introduction | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# LLM 평가 지표 소개

`deepeval`은 빠르게 시작할 수 있도록 바로 사용할 수 있는 최첨단(SOTA) 지표를 50개 이상 제공합니다. 본질적으로 테스트 케이스가 측정하려는 대상을 나타낸다면, 지표는 관심 있는 특정 기준을 재는 자의 역할을 합니다.

## 빠른 요약

`deepeval`에 미리 정의된 거의 모든 지표는 **QAG**(질문-답변-생성), **DAG**(심층 비순환 그래프), **G-Eval** 같은 기법과 함께 **LLM-as-a-judge**를 사용합니다(LLM 대신 System One 모델인 Jev가 점수를 매기는 [**JevEval**](metrics-jev-eval.md)은 예외).

대부분은 더 이상 나눌 수 없는 상호 작용을 나타내는 [테스트 케이스](evaluation-test-cases.md)에 점수를 매기고, [궤적 지표](evaluation-trajectory-based-llm-evals.md)는 AI 에이전트가 만들어 낸, 순서가 있는 전체 추적에 점수를 매깁니다.

`deepeval`의 모든 지표는 해당하는 방정식에 따라 **0에서 1 사이의 점수**와 점수의 **이유**를 출력합니다. 지표는 평가 점수가 `threshold` 이상일 때만 성공하며, 이 임곗값의 기본값은 모든 지표에서 `0.5`입니다.

<!-- -->

=== "Custom metrics"

    사용자 지정 지표를 사용하면 LLM-as-a-Judge(및 Jev-as-a-Judge) 지표의 최첨단 구현으로 **사용자 지정 기준**을 일상 언어로 정의할 수 있습니다.

    - JevEval
    - G-Eval
    - DAG(심층 비순환 그래프)
    - Arena G-Eval
    - 직접 만들기, 100% 직접 코딩한 지표(예: BLEU, ROUGE를 사용하려는 경우)

    LLM 평가 파이프라인에 사용자 지정 지표를 **최소 하나** 두는 것을 목표로 하세요.

=== "AI Agents"

    에이전트형 지표는 서로 다른 두 범위에서 AI 에이전트를 평가합니다.

    **궤적 지표**는 [LLM 추적](evaluation-llm-tracing.md)으로 포착한, 순서가 있는 결정과 행동의 전체 사슬을 분석합니다.

    - 작업 완료(Task Completion): 에이전트가 작업을 성공적으로 완수했는지 평가합니다.
    - 단계 효율성(Step Efficiency): 에이전트가 불필요하거나 중복된 단계를 피했는지 평가합니다.
    - 계획 준수(Plan Adherence): 에이전트가 생성한 계획을 따랐는지 평가합니다.
    - 계획 품질(Plan Quality): 생성된 계획이 논리적이고 완전하고 효율적이었는지 평가합니다.

    **구성 요소 수준 행동 지표**는 그 궤적 안에서 도구 선택과 인수에 관한 LLM 결정 하나를 평가합니다.

    - 도구 정확성(Tool Correctness): 에이전트가 올바른 도구를 선택했는지 평가합니다.
    - 인수 정확성(Argument Correctness): 그 도구에 올바른 인수를 제공했는지 평가합니다.

    전반적인 실행 품질에는 [궤적 기반 평가](evaluation-trajectory-based-llm-evals.md)를, 개별 행동을 진단하는 데는 [구성 요소 수준 평가](evaluation-component-level-llm-evals.md)를 사용하세요.

=== "Voice Agents"

    음성 지표는 각 턴에 첨부된 오디오를 사용해 같은 `ConversationalTestCase`에서 말로 이루어진 대화를 평가합니다([자세히 알아보기](evaluation-voice.md)).

    - 음성 자연스러움, 음성 명료도, 음성 일관성, 오디오 무결성, 오디오 결함: 에이전트가 어떻게 들렸는지 평가합니다.
    - 턴 교대 자연스러움, 에이전트 응답성: 지연 시간과 끼어들기를 포함해 언제 말했는지 평가합니다.
    - 전사 정확도: 에이전트의 음성 텍스트 변환이 발신자의 말을 정확히 들었는지 평가합니다.
    - 음성 신뢰성: 응답성과 오디오 무결성의 선택적 요약입니다.

    무엇을 말했는지는 여전히 턴 관련성 같은 멀티턴 지표가 통화 전사를 바탕으로 심사합니다.

=== "Chatbots (multi-turn)"

    멀티턴 지표의 주된 사용 사례는 챗봇 평가이며, 대신 `ConversationalTestCase`를 사용합니다. 다음이 포함됩니다.

    - 지식 유지(Knowledge Retention)
    - 역할 준수(Role Adherence)
    - 대화 완결성(Conversation Completeness)
    - 대화 관련성(Conversation Relevancy)

    멀티턴 지표는 대화를 전체로 평가하며, 이때 이전 컨텍스트를 고려합니다.

=== "RAG"

    RAG(검색 증강 생성) 지표는 **검색기와 생성기 구성 요소**에 각각 독립적으로 초점을 맞춥니다.

    - 검색기:

      - 컨텍스트 관련성(Contextual Relevancy)
      - 컨텍스트 정밀도(Contextual Precision)
      - 컨텍스트 재현율(Contextual Recall)

    - 생성기:
      - 답변 관련성(Answer Relevancy)
      - 충실성(Faithfulness)

=== "Safety"

    안전성 지표는 LLM 보안에 더 가깝습니다. 다음이 포함됩니다.

    - 편향(Bias)
    - 유해성(Toxicity)
    - 조언 금지(Non-Advice)
    - 오용(Misuse)
    - PII 유출(PIILeakage)
    - 역할 위반(Role Violation)

    완전한 LLM 레드팀 테스트를 위해 `deepeval`은 AI 에이전트와 LLM 앱에 대한 적대적 공격을 시뮬레이션하고 취약점별로 점수를 매기기도 합니다. [레드팀 테스트](https://deepeval.com/docs/red-teaming-introduction)를 참고하세요.

=== "Image"

    `deepeval`의 지표는 기본적으로 멀티모달이며, 이미지를 대상으로 하는 지표는 테스트 케이스에 반드시 이미지가 있어야 하는 지표입니다. 다음이 포함됩니다.

    - 이미지 일관성(Image Coherence)
    - 이미지 유용성(Image Helpfulness)
    - 이미지 참조(Image Reference)
    - 텍스트-이미지 변환(Text-to-Image)
    - 이미지 편집(Image-Editing)

    멀티모달 지표에는 `LLMTestCase`에 [`MLLMImage`](evaluation-test-cases.md#mllmimage-data-model)가 필요합니다.

=== "Others"

    특정 사용 사례에 맞춘 것은 아니지만 일부 사용 사례에서 여전히 유용합니다.

    - 환각(Hallucination)
    - JSON 정확성(Json Correctness)
    - 요약(Summarization)
    - Ragas

<!-- -->

!!! info "Info"
    **대부분의 지표에는 테스트 케이스의 매개변수가 1~2개만 필요합니다**. 따라서 각 지표의 문서 페이지를 방문해 무엇이 필요한지 알아보는 것이 중요합니다.

지표는 앱의 블랙박스 결과, 에이전트의 전체 궤적, 개별 구성 요소에 점수를 매길 수 있습니다. 이 첫 번째 예제는 지표와 테스트 케이스를 제공해 **종단 간** 평가를 실행합니다.

<!-- -->

=== "Python"

    ```python title="main.py"
    from deepeval.metrics import AnswerRelevancyMetric
    from deepeval.test_case import LLMTestCase
    from deepeval import evaluate

    evaluate(
        metrics=[AnswerRelevancyMetric()],
        test_cases=[LLMTestCase(input="What's `deepeval`?", actual_output="Your favorite eval framework's favorite evals framework.")]
    )
    ```

=== "TypeScript"

    ```typescript title="main.ts"
    import { AnswerRelevancyMetric } from "deepeval/metrics";
    import { LLMTestCase } from "deepeval/test-case";
    import { evaluate } from "deepeval";

    await evaluate(
      [
        new LLMTestCase({
          input: "What's `deepeval`?",
          actualOutput: "Your favorite eval framework's favorite evals framework.",
        }),
      ],
      [new AnswerRelevancyMetric()]
    );
    ```

<!-- -->

평가를 실행하기 전에 (CLI에서 `deepeval login`으로) Confident AI에 로그인했다면 테스트 실행이 그곳에도 나타납니다.

[Confident AI에서 평가 실행하기](https://www.confident-ai.com/docs/llm-evaluation/dashboards/testing-reports): deepeval로 실행하는 모든 지표에 대해 공유할 수 있는 테스트 보고서를 얻습니다.

## 왜 `deepeval` 지표인가요?

제공하는 지표가 다양하다는 점 외에도, `deepeval`의 지표는 다음과 같은 이유로 다른 구현보다 한 단계 앞서 있습니다.

- 연구로 뒷받침되는 LLM-as-as-Judge입니다(`GEval`).
- (Python) 생성된 텍스트 대신 보정된 확률로 System One 모델이 점수를 매기는 Jev-as-a-Judge(`JevEval`) 같은 최첨단 평가 기법을 지원합니다.
- 세계에서 가장 많이 사용되는 지표 중 하나입니다(일일 평가 2,000만 건 이상).
- (`DAGMetric`을 사용하면) 결정론적인 지표 점수가 가능합니다.
- 평가 중에 LLM을 극도로 제한된 작업에만 사용해 점수의 무작위성과 불안정성을 크게 줄이므로 매우 신뢰할 수 있습니다.
- 계산된 점수에 대해 포괄적인 이유를 제공합니다.

<!-- -->

=== "Python"

    !!! tip "Tip"
        점수 대신 직접 정의한 집합에서 레이블을 할당하는 **범주형** LLM-as-a-judge를 원한다면 [분류기](classifiers-introduction.md)를 살펴보세요. 같은 `evaluate()` 호출에서 지표와 분류기를 함께 사용할 수 있습니다.

<!-- -->

## 첫 지표 만들기

### 사용자 지정 지표

`deepeval`은 누구나 자연어로 LLM이 평가하는 사용자 지정 지표를 만들 수 있는 최첨단 LLM 평가 프레임워크인 G-Eval과, 직접 정의한 범위가 정해진 질문에 LLM 대신 System One 모델인 Jev로 점수를 매기는 JevEval을 제공합니다. 둘 다 단일 턴과 멀티턴 평가에 사용할 수 있습니다.

<!-- -->

=== "G-Eval"

    <!-- -->

    === "Python"

        ```python
        from deepeval.test_case import LLMTestCase, SingleTurnParams
        from deepeval.metrics import GEval

        test_case = LLMTestCase(input="...", actual_output="...", expected_output="...")
        correctness = GEval(
            name="Correctness",
            criteria="Correctness - determine if the actual output is correct according to the expected output.",
            evaluation_params=[SingleTurnParams.ACTUAL_OUTPUT, SingleTurnParams.EXPECTED_OUTPUT],
            strict_mode=True
        )

        correctness.measure(test_case)
        print(correctness.score, correctness.reason)
        ```

    === "TypeScript"

        ```typescript
        import { LLMTestCase, SingleTurnParams } from "deepeval/test-case";
        import { GEval } from "deepeval/metrics";

        const testCase = new LLMTestCase({
          input: "...",
          actualOutput: "...",
          expectedOutput: "...",
        });
        const correctness = new GEval({
          name: "Correctness",
          criteria:
            "Correctness - determine if the actual output is correct according to the expected output.",
          evaluationParams: [
            SingleTurnParams.ACTUAL_OUTPUT,
            SingleTurnParams.EXPECTED_OUTPUT,
          ],
          strictMode: true,
        });

        await correctness.measure(testCase);
        console.log(correctness.score, correctness.reason);
        ```

    <!-- -->

=== "JevEval"

    <!-- -->

    === "Python"

        ```python
        from deepeval.metrics.jev_eval import Noul, Score
        from deepeval.test_case import LLMTestCase, SingleTurnParams
        from deepeval.metrics import JevEval

        test_case = LLMTestCase(input="...", actual_output="...", expected_output="...")
        correctness = JevEval(
            name="Correctness",
            evaluation_params=[SingleTurnParams.ACTUAL_OUTPUT, SingleTurnParams.EXPECTED_OUTPUT],
            questions=[
                Noul("actual_output contains no fact that contradicts expected_output.", weight=2),
                Score(
                    "How closely does actual_output match expected_output?",
                    levels=["Contradicts it", "Mostly wrong", "Mostly right", "Fully matches"],
                ),
            ],
        )

        correctness.measure(test_case)
        print(correctness.score, correctness.reason)
        ```

    === "TypeScript"

        ```typescript
        import { LLMTestCase, SingleTurnParams } from "deepeval/test-case";
        import { JevEval, Noul, Score } from "deepeval/metrics";

        const testCase = new LLMTestCase({
          input: "...",
          actualOutput: "...",
          expectedOutput: "...",
        });
        const correctness = new JevEval({
          name: "Correctness",
          evaluationParams: [
            SingleTurnParams.ACTUAL_OUTPUT,
            SingleTurnParams.EXPECTED_OUTPUT,
          ],
          questions: [
            new Noul({
              statement:
                "actual_output contains no fact that contradicts expected_output.",
              weight: 2,
            }),
            new Score({
              question: "How closely does actual_output match expected_output?",
              levels: ["Contradicts it", "Mostly wrong", "Mostly right", "Fully matches"],
            }),
          ],
        });

        await correctness.measure(testCase);
        console.log(correctness.score, correctness.reason);
        ```

    <!-- -->

내부적으로 G-Eval은 먼저 일련의 평가 단계를 생성한 다음, 이 단계를 `LLMTestCase`의 정보와 함께 평가에 사용합니다. JevEval은 생성을 완전히 건너뛰고 질문을 Jev에 보내며, Jev가 반환한 보정된 확률을 `deepeval`이 점수로 바꿉니다. 자세한 내용은 [G-Eval](metrics-llm-evals.md)과 [JevEval](metrics-jev-eval.md) 문서 페이지를 방문하세요.

!!! tip "Tip"
    결정 트리 기반 LLM-as-a-Judge를 찾고 있다면 [심층 비순환 그래프(DAG)](metrics-dag.md) 지표를 살펴보세요.

### 기본 지표

<!-- -->

=== "AI Agents"

    `deepeval`에는 AI 에이전트를 평가하기 위한 지표가 여섯 개 있습니다. 필요한 범위에 따라 고르세요.

    **궤적 지표**는 전체 실행이 함께 어떻게 동작하는지 평가합니다.

    - **작업 완료:** 에이전트가 작업을 성공적으로 완료했는지 평가합니다.
    - **단계 효율성:** 에이전트가 불필요하거나 중복된 단계 없이 작업을 완료했는지 평가합니다.
    - **계획 준수:** 에이전트가 실행 중에 생성한 계획을 따랐는지 평가합니다.
    - **계획 품질:** 생성된 계획이 논리적이고 완전하고 효율적이었는지 평가합니다.

    **구성 요소 수준 행동 지표**는 개별 LLM 도구 호출 결정을 평가합니다.

    - **도구 정확성:** 에이전트가 올바른 도구를 선택했는지 평가합니다.
    - **인수 정확성:** 에이전트가 그 도구에 올바른 인수를 제공했는지 평가합니다.

    궤적 지표는 순서가 있는 전체 추적을 분석하므로 [추적](evaluation-llm-tracing.md)이 필요합니다. 에이전트를 실행할 때 `evals_iterator()`에 전달하세요.

    <!-- -->

    === "Python"

        ```python title="main.py"
        from deepeval.dataset import EvaluationDataset, Golden
        from deepeval.metrics import TaskCompletionMetric
        from deepeval.tracing import observe

        @observe()
        def trip_planner_agent(input):

            @observe()
            def itinerary_generator(destination, days):
                return ["Eiffel Tower", "Louvre Museum", "Montmartre"][:days]

            return itinerary_generator("Paris", 2)

        dataset = EvaluationDataset(goldens=[Golden(input="Plan a two-day trip to Paris")])

        for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric(threshold=0.5)]):
            trip_planner_agent(golden.input)
        ```

    === "TypeScript"

        ```typescript title="main.ts"
        import { EvaluationDataset, Golden } from "deepeval/dataset";
        import { TaskCompletionMetric } from "deepeval/metrics";
        import { observe } from "deepeval/tracing";

        const itineraryGenerator = observe({
          fn: async (destination: string, days: number) =>
            ["Eiffel Tower", "Louvre Museum", "Montmartre"].slice(0, days),
        });

        const tripPlannerAgent = observe({
          fn: async (input: string) => await itineraryGenerator("Paris", 2),
        });

        const dataset = new EvaluationDataset({
          goldens: [new Golden({ input: "Plan a two-day trip to Paris" })],
        });

        for await (const golden of dataset.evalsIterator({
          metrics: [new TaskCompletionMetric({ threshold: 0.5 })],
        })) {
          await tripPlannerAgent((golden as Golden).input);
        }
        ```

    <!-- -->

=== "Chatbots"

    챗봇에는 "대화형"(또는 멀티턴) 지표가 필요하며 다음이 포함됩니다.

    - **대화 완결성:** 대화가 사용자의 요구를 충족하는지 평가합니다.
    - **대화 관련성:** 생성된 출력이 사용자 입력과 관련 있는지 측정합니다.
    - **역할 준수:** 챗봇이 대화 내내 역할을 유지하는지 평가합니다.
    - **지식 유지:** 챗봇이 대화 내내 알게 된 지식을 유지할 수 있는지 평가합니다.

    대화형 지표에는 일반 `LLMTestCase` 대신 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md#conversational-test-case)도 사용해야 합니다.

    <!-- -->

    === "Python"

        ```python title="main.py"
        from deepeval.test_case import Turn, ConversationalTestCase
        from deepeval.metrics import ConversationalGEval

        convo_test_case = ConversationalTestCase(turns=[Turn(role="...", content="..."), Turn(role="...", content="...")])
        role_adherence = RoleAdherenceMetric(threshold=0.5)

        role_adherence.measure(convo_test_case)
        print(role_adherence.score, role_adherence.reason)
        ```

    === "TypeScript"

        ```typescript title="main.ts"
        import { Turn, ConversationalTestCase } from "deepeval/test-case";
        import { RoleAdherenceMetric } from "deepeval/metrics";

        const convoTestCase = new ConversationalTestCase({
          turns: [
            new Turn({ role: "user", content: "..." }),
            new Turn({ role: "assistant", content: "..." }),
          ],
        });
        const roleAdherence = new RoleAdherenceMetric({ threshold: 0.5 });

        await roleAdherence.measure(convoTestCase);
        console.log(roleAdherence.score, roleAdherence.reason);
        ```

    <!-- -->

=== "RAG"

    가장 많이 사용하는 RAG 지표는 다음과 같습니다.

    - **답변 관련성:** 생성된 답변이 사용자 쿼리와 관련 있는지 평가합니다.
    - **충실성:** 생성된 답변이 제공된 컨텍스트와 사실적으로 일치하는지 측정합니다.
    - **컨텍스트 관련성:** 검색된 컨텍스트가 사용자 쿼리와 관련 있는지 평가합니다.
    - **컨텍스트 재현율:** 검색된 컨텍스트가 관련 정보를 모두 담고 있는지 평가합니다.
    - **컨텍스트 정밀도:** 검색된 컨텍스트가 정밀하고 초점이 맞는지 측정합니다.

    `deepeval.metrics` 모듈에서 간단히 임포트할 수 있습니다.

    <!-- -->

    === "Python"

        ```python title="main.py"
        from deepeval.metrics import AnswerRelevancyMetric
        from deepeval.test_case import LLMTestCase

        test_case = LLMTestCase(input="...", actual_output="...")
        relevancy = AnswerRelevancyMetric(threshold=0.5)

        relevancy.measure(test_case)
        print(relevancy.score, relevancy.reason)
        ```

    === "TypeScript"

        ```typescript title="main.ts"
        import { AnswerRelevancyMetric } from "deepeval/metrics";
        import { LLMTestCase } from "deepeval/test-case";

        const testCase = new LLMTestCase({ input: "...", actualOutput: "..." });
        const relevancy = new AnswerRelevancyMetric({ threshold: 0.5 });

        await relevancy.measure(testCase);
        console.log(relevancy.score, relevancy.reason);
        ```

    <!-- -->

=== "Images"

    <!-- -->

    === "Python"

        ```python
        from deepeval.test_case import LLMTestCase, MLLMImage
        from deepeval.metrics import ImageCoherenceMetric

        test_case = LLMTestCase(input=f"What does this image say? {MLLMImage(...)}", actual_output="No idea!")
        image_coherence = ImageCoherenceMetric(threshold=0.5)

        image_coherence.measure(test_case)
        print(image_coherence.score, image_coherence.reason)
        ```

    === "TypeScript"

        ```typescript
        import { LLMTestCase, MLLMImage } from "deepeval/test-case";
        import { ImageCoherenceMetric } from "deepeval/metrics";

        const testCase = new LLMTestCase({
          input: `What does this image say? ${new MLLMImage({ url: "..." })}`,
          actualOutput: "No idea!",
        });
        const imageCoherence = new ImageCoherenceMetric({ threshold: 0.5 });

        await imageCoherence.measure(testCase);
        console.log(imageCoherence.score, imageCoherence.reason);
        ```

    <!-- -->

=== "Safety"

    <!-- -->

    === "Python"

        ```python
        from deepeval.test_case import LLMTestCase
        from deepeval.metrics import BiasMetric

        test_case = LLMTestCase(input="...", actual_output="...")
        bias = BiasMetric(threshold=0.5)

        bias.measure(test_case)
        print(bias.score, bias.reason)
        ```

    === "TypeScript"

        ```typescript
        import { LLMTestCase } from "deepeval/test-case";
        import { BiasMetric } from "deepeval/metrics";

        const testCase = new LLMTestCase({ input: "...", actualOutput: "..." });
        const bias = new BiasMetric({ threshold: 0.5 });

        await bias.measure(testCase);
        console.log(bias.score, bias.reason);
        ```

    <!-- -->

## 지표 선택하기

지표를 선택할 때 고려할 지표 범주는 다음과 같습니다.

- **사용자 지정 지표**는 사용 사례에 특화되고 아키텍처와 무관합니다.
  - G-Eval: 정확성, 일관성, 어조 같은 **주관적** 기준에 가장 적합하며 설정하기 쉽습니다.
  - DAG: **객관적이거나 혼합된** 기준(예: 어조보다 형식을 먼저 확인)을 위한 **결정 트리** 지표입니다.
  - 단순함을 원하면 G-Eval로 시작하고, 더 많은 제어를 원하면 DAG를 사용하세요. `BaseMetric`의 하위 클래스를 만들어 직접 지표를 만들 수도 있습니다.
- **일반 지표**는 시스템에 특화되고 사용 사례와 무관합니다.
  - 에이전트 궤적 지표: 전체 추적에 걸쳐 작업 완료, 실행 효율성, 계획, 계획 준수를 평가합니다.
  - 에이전트 구성 요소 지표: 개별 행동 단계에서 도구 선택과 인수 생성을 평가합니다.
  - 멀티턴 지표: 전반적인 대화 품질을 측정합니다.
  - 음성 지표: 음성 에이전트가 어떻게 들리고 턴 교대를 어떻게 처리하는지 측정합니다.
  - RAG 지표: 검색기와 생성기를 따로 측정합니다.
  - 여러 구성 요소로 이루어진 LLM 시스템에는 이들을 조합하세요.
- **참조 기반과 무참조 비교**:
  - 참조 기반 지표에는 **정답 데이터**가 필요합니다(예: 컨텍스트 재현율이나 도구 정확성).
  - 무참조 지표는 **레이블이 지정된 데이터 없이** 동작하므로 온라인 평가나 운영 환경 평가에 이상적입니다.
  - 필수 매개변수는 각 지표의 문서를 확인하세요.

!!! info "Info"
    운영 환경에서 지표를 실행한다면 레이블이 지정된 데이터가 존재하지 않으므로 *반드시* 무참조 지표를 선택해야 합니다.

지표를 정할 때는 아무리 끌리더라도 다음 구성으로 **지표를 5개 이하**로 제한하세요.

- 시스템에 특화된 일반 지표 **2~3개**(예: AI 에이전트에는 작업 완료, RAG에는 컨텍스트 정밀도)
- 사용 사례에 특화된 사용자 지정 지표 **1~2개**(예: 의료 챗봇에는 유용성, 요약에는 형식 정확성)

목표는 스스로 우선순위를 정하고 평가 기준을 명확하게 정의하도록 만드는 것입니다. 이는 `deepeval`을 사용하는 데 도움이 될 뿐 아니라 LLM 애플리케이션에서 무엇을 가장 중요하게 여기는지 이해하는 데도 도움이 됩니다.

```mermaid
graph TD
    A{Choose Metrics}
    A --> B[Generic Metrics]
    A --> C[Custom Metrics]
    B --> D[Max 3 Metrics for System]
    C --> E[Max 2 Metrics for Use Case]
    D --> F[Validate & Iterate]
    E --> F
    F --> G[Constantly reassess if still relevant for use case]
```

확신이 서지 않는다면 다음과 같은 추가 아이디어가 있습니다.

- **AI 에이전트**: 전반적인 궤적 품질을 위해 `TaskCompletionMetric`으로 시작하고, 실행 경로가 중요하면 `StepEfficiencyMetric`, `PlanAdherenceMetric`, `PlanQualityMetric`을 추가하고, 개별 LLM 도구 호출 결정을 진단하려면 `ToolCorrectnessMetric`이나 `ArgumentCorrectnessMetric`을 사용하세요.
- **챗봇**: 전반적인 대화 품질을 평가하기 위해 `ConversationCompletenessMetric`을 구현하세요.
- **RAG**: `AnswerRelevancyMetric`(`actual_output`이 `input`에 부합하는지 평가)과 `FaithfulnessMetric`(`retrieval_context`를 기준으로 환각을 확인)에 집중하세요.
- **사용자 지정 요구 사항**: 표준 지표가 요구에 맞지 않으면 `G-Eval`이나 `DAG` 프레임워크로 사용자 지정 평가를 만드세요.

LLM 모델이 힘든 일을 대부분 맡는 경우에는 사용 사례에 특화된 지표가 더 많은 것도 드문 일이 아닙니다.

## 평가 모드로 심사자 선택하기

<!-- -->

=== "Python"

    모든 내장 LLM-as-a-judge 지표는 LLM 단독으로, LLM과 [Jev](https://deepeval.com/integrations/decision-models/typesafe-ai)가 함께, 또는 Jev 단독으로 심사할 수 있습니다. Jev는 텍스트를 생성하는 대신 범위가 정해진 질문에 보정된 확률로 답하는 System One 모델이며, [**평가 모드**](evaluation-eval-modes.md)로 셋 중 무엇을 사용할지 고릅니다.

    | 평가 모드       | 누가 무엇을 하는가                                                                                                                                         |
    | --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
    | `llm`(기본값) | LLM이 전체 지표를 실행합니다.                                                                                                                        |
    | `hybrid`        | LLM이 추출하고 이유를 작성하며, Jev가 결정을 내립니다. Jev 호출이 실패하면 LLM이 대신 그 결정을 내립니다.                         |
    | `system_one`    | Jev가 **요청 하나로** 전체 지표를 실행하고, 그 답변으로 이유를 구성합니다. LLM을 호출하지 않으므로 LLM API 키가 필요 없습니다. |

    CLI에서 모든 지표의 모드를 바꾸거나, 단일 지표에 `eval_mode`를 전달해 재정의하세요.

    ```bash
    deepeval set-eval-mode hybrid
    deepeval set-eval-mode system_one
    deepeval set-eval-mode llm  # back to the default
    ```

<!-- -->

### LLM 심사자 구성하기

`deepeval`에서는 OpenAI, Azure OpenAI, Ollama, Anthropic, Gemini, LiteLLM 등 **어떤** LLM 심사자든 사용할 수 있습니다. 자체 LLM API를 `deepeval`의 `DeepEvalBaseLLM` 클래스로 감싸 원하는 어떤 모델이든 사용할 수도 있습니다. 전체 안내서는 [여기를 클릭하세요](../guides/guides-using-custom-llms.md).

<!-- -->

=== "Python"

    <!-- -->

    === "Open AI"

        `deepeval`의 LLM 지표에 OpenAI를 사용하려면 CLI에서 `OPENAI_API_KEY`를 제공하세요.

        ```bash
        export OPENAI_API_KEY=<your-openai-api-key>
        ```

        또는 노트북 환경(Jupyter나 Colab)에서 작업한다면 셀에서 `OPENAI_API_KEY`를 설정하세요.

        ```bash
        %env OPENAI_API_KEY=<your-openai-api-key>
        ```

        !!! caution "Caution"
            노트북 환경에서 작업할 때는 `API_KEYS`를 환경 변수로 설정하면서 따옴표를 **포함하지 마세요**.

    === "Azure Open AI"

        `deepeval`에서는 LLM을 사용해 평가하는 지표에 Azure OpenAI를 사용할 수도 있습니다. CLI에서 다음 명령을 실행하면 **모든** LLM 기반 지표에 Azure OpenAI를 사용하도록 `deepeval` 환경이 구성됩니다.

        ```bash
        deepeval set-azure-openai \
            --base-url=<endpoint> \ # e.g. https://example-resource.azure.openai.com/
            --model=<model_name> \ # e.g. gpt-4.1
            --deployment-name=<deployment_name> \  # e.g. Test Deployment
            --api-version=<api_version> \ # e.g. 2025-01-01-preview
            --model-version=<model_version> # e.g. 2024-11-20
        ```

        !!! info "Info"
            OpenAI API 버전은 구조화된 출력이 출시된 `2024-08-01-preview` 이상이어야 합니다.

        `model-version`은 **선택 사항**입니다. Azure OpenAI 사용을 중단하고 일반 OpenAI로 돌아가고 싶다면 다음을 실행하세요.

        ```bash
        deepeval unset-azure-openai
        ```

    === "Ollama"

        !!! note "Note"
            시작하기 전에 [Ollama 모델](https://ollama.com/search)이 설치되어 실행 중인지 확인하세요. 앞의 링크를 클릭하면 사용 가능한 모델의 전체 목록도 볼 수 있습니다.

            ```bash
            ollama run deepseek-r1:1.5b
            ```

        지표에 **Ollama** 모델을 사용하려면 CLI에서 `deepeval set-ollama --model=<model>`을 실행하세요. 예를 들면 다음과 같습니다.

        ```bash
        deepeval set-ollama --model=deepseek-r1:1.5b
        ```

        사용자 지정 포트를 정의했다면 원하는 경우 로컬 Ollama 모델 인스턴스의 **기본 URL**을 지정할 수 있습니다. 기본값은 `http://localhost:11434`로 설정되어 있습니다.

        ```bash
        deepeval set-ollama --model=deepseek-r1:1.5b \
            --base-url="http://localhost:11434"
        ```

        로컬 Ollama 모델 사용을 중단하고 OpenAI로 돌아가려면 다음을 실행하세요.

        ```bash
        deepeval unset-ollama
        ```

        !!! caution "Caution"
            `deepeval set-ollama` 명령은 LLM 모델을 구성하는 데만 사용합니다. 신시사이저에 Ollama의 사용자 지정 임베딩 모델을 사용하려면 [안내서의 이 섹션을 참고하세요](../guides/guides-using-custom-embedding-models.md).

    === "Gemini"

        `deepeval`에서 Gemini 모델을 사용하려면 CLI에서 다음 명령을 실행하세요.

        ```bash
        deepeval set-gemini \
            --model=<model_name> # e.g. "gemini-2.0-flash-001"
        ```

    === "Custom LLM example"

        `deepeval`에서는 평가에 **어떤** 사용자 지정 LLM이든 사용할 수 있습니다. langchain의 채팅 모델 통합, Hugging Face의 `transformers` 라이브러리, 심지어 GGML 형식의 LLM까지 포함됩니다.

        다음과 같이 즐겨 쓰는 모델이 모두 포함됩니다.

        - Azure OpenAI
        - AWS Bedrock을 통한 Claude
        - Google Vertex AI
        - Mistral 7B

        모든 예제는 [여기](../guides/guides-using-custom-llms.md#more-examples)에서 볼 수 있으며, 아래는 langchain의 `AzureChatOpenAI` 모듈을 통해 사용자 지정 Azure OpenAI 모델을 평가에 사용하는 간단한 예입니다.

        ```python
        from langchain_openai import AzureChatOpenAI
        from deepeval.models.base_model import DeepEvalBaseLLM

        class AzureOpenAI(DeepEvalBaseLLM):
            def __init__(
                self,
                model
            ):
                self.model = model

            def load_model(self):
                return self.model

            def generate(self, prompt: str) -> str:
                chat_model = self.load_model()
                return chat_model.invoke(prompt).content

            async def a_generate(self, prompt: str) -> str:
                chat_model = self.load_model()
                res = await chat_model.ainvoke(prompt)
                return res.content

            def get_model_name(self):
                return "Custom Azure OpenAI Model"

        # Replace these with real values
        custom_model = AzureChatOpenAI(
            openai_api_version=api_version,
            azure_deployment=azure_deployment,
            azure_endpoint=azure_endpoint,
            openai_api_key=openai_api_key,
        )
        azure_openai = AzureOpenAI(model=custom_model)
        print(azure_openai.generate("Write me a joke"))
        ```

        사용자 지정 LLM 평가 모델을 만들 때는 **항상** 다음을 지켜야 합니다.

        - `DeepEvalBaseLLM`을 상속합니다.
        - 사용자 지정 모델 이름을 나타내는 문자열을 반환하기만 하는 `get_model_name()` 메서드를 구현합니다.
        - 모델 객체를 반환하는 역할을 하는 `load_model()` 메서드를 구현합니다.
        - 사용자 지정 LLM에 대한 프롬프트 역할을 하는 문자열 타입의 매개변수가 **단 하나만** 있는 `generate()` 메서드를 구현합니다.
        - `generate()` 메서드는 사용자 지정 LLM의 최종 출력 문자열을 반환해야 합니다. 이 예제에서는 모델 생성 결과에 접근하기 위해 `chat_model.invoke(prompt).content`를 호출했지만, 이는 사용자 지정 모델 객체의 구현에 따라 달라질 수 있습니다.
        - `generate()`와 같은 함수 시그니처로 `a_generate()` 메서드를 구현합니다. **이 메서드는 비동기 메서드입니다**. 이 예제에서는 LangChain의 채팅 모델이 제공하는 비동기 래퍼인 `await chat_model.ainvoke(prompt)`를 호출했습니다.

        !!! tip "Tip"
            `a_generate()` 메서드는 지표를 비동기로 실행하거나 평가를 비동기로 실행할 때 `deepeval`이 LLM 출력을 생성하는 데 사용합니다.

            사용자 지정 모델 객체에 비동기 인터페이스가 없다면 `generate()`의 코드를 그대로 재사용하세요(자세한 내용은 `Mistral7B` 예제로 스크롤하세요). 그러나 그렇게 하면 지표에서 `async_mode`를 켰는지와 관계없이 `a_generate()`가 블로킹 과정이 됩니다.

        마지막으로 LLM-Eval의 평가에 사용하는 방법은 다음과 같습니다.

        ```python
        from deepeval.metrics import AnswerRelevancyMetric
        ...

        metric = AnswerRelevancyMetric(model=azure_openai)
        ```

        !!! note "Note"
            Azure OpenAI 명령은 모든 LLM-Eval에 전역으로 Azure OpenAI를 사용하도록 `deepeval`을 구성하지만, 사용자 지정 LLM은 지표를 인스턴스화할 때마다 설정해야 합니다. 사용하려는 지표의 `model` 매개변수를 통해 사용자 지정 LLM 인스턴스를 제공하는 것을 잊지 마세요.

        !!! caution "Caution"
            사용자 지정 모델을 사용할 때 평가가 예상대로 동작한다고 **보장할 수 없습니다**. 평가에는 높은 수준의 추론과, 유효한 JSON 형식으로 응답을 출력하는 등의 지시를 따르는 능력이 필요하기 때문입니다. [**사용자 지정 LLM이 유효한 JSON을 더 잘 출력하게 하려면 이 안내서를 읽으세요**](../guides/guides-using-custom-llms.md).

            또는 JSON 오류가 발생하고 이를 무시하고 싶다면 [테스트 실행 중에 `-c`와 `-i` 플래그](evaluation-flags-and-configs.md#flags-for-deepeval-test-run)를 사용하세요.

            ```bash
            deepeval test run test_example.py -i -c
            ```

            `-i` 플래그는 오류를 무시하고 `-c` 플래그는 로컬 `deepeval` 캐시를 활용하므로, 부분적으로 성공한 테스트 실행에서 오류가 나지 않은 테스트 케이스를 다시 실행할 필요가 없습니다.

    <!-- -->

=== "TypeScript"

    <!-- -->

    === "Open AI"

        `deepeval`의 LLM 지표에 OpenAI를 사용하려면 CLI에서 `OPENAI_API_KEY`를 제공하세요.

        ```bash
        export OPENAI_API_KEY=<your-openai-api-key>
        ```

        또는 `deepeval`이 임포트 시점에 `.env.local`을 불러온 다음 `.env`를 자동으로 불러오므로, 키를 셸에 전혀 두지 않을 수도 있습니다.

        ```bash
        # .env.local
        OPENAI_API_KEY=<your-openai-api-key>
        ```

    === "Vercel AI SDK"

        [Vercel AI SDK](https://deepeval.com/integrations/models/ai-sdk)는 `set-*` 명령이 아니라 코드에서 구성하며, AI SDK의 `LanguageModel`을 `AISDKModel`로 감쌉니다. 평가에 사용하려는 공급자와 함께 AI SDK 코어 패키지를 설치하세요.

        ```bash
        npm install ai @ai-sdk/openai
        ```

        각 AI SDK 공급자는 해당 공급자의 관례에 따라 환경에서 자체 API 키를 읽습니다.

        ```bash
        # .env.local
        OPENAI_API_KEY=<your-openai-api-key>
        ```

        그런 다음 감싼 모델을 원하는 지표에 전달합니다.

        ```typescript

        const model = new AISDKModel({ model: openai("gpt-4o"), temperature: 0 });
        const answerRelevancy = new AnswerRelevancyMetric({ model });
        ```

        !!! tip "Tip"
            `deepeval`에는 OpenAI, Anthropic, Gemini 및 몇몇 다른 공급자를 위해 미리 만들어진 모델 클래스가 있지만, 모든 공급자를 다루지는 않습니다. 심사에 사용하려는 Mistral, Cohere, Groq, Together 같은 공급자가 없다면 해당 AI SDK 패키지를 설치하고 `AISDKModel`로 감싸서 사용할 수 있습니다.

    === "Anthropic"

        `deepeval`의 LLM 지표에 Anthropic 모델을 사용하려면 CLI에서 `ANTHROPIC_API_KEY`를 제공하세요.

        ```bash
        export ANTHROPIC_API_KEY=<your-anthropic-api-key>
        ```

        그런 다음 **모든** LLM 기반 지표의 심사에 사용할 Claude 모델을 선택합니다.

        ```bash
        npx deepeval set-anthropic --model=claude-sonnet-4-6
        ```

        Anthropic 사용을 중단하고 OpenAI로 돌아가려면 다음을 실행하세요.

        ```bash
        npx deepeval unset-anthropic
        ```

    === "Azure Open AI"

        `deepeval`에서는 LLM을 사용해 평가하는 지표에 Azure OpenAI를 사용할 수도 있습니다. CLI에서 다음 명령을 실행하면 **모든** LLM 기반 지표에 Azure OpenAI를 사용하도록 `deepeval` 환경이 구성됩니다.

        ```bash
        npx deepeval set-azure-openai \
            --base-url=<endpoint> \ # e.g. https://example-resource.azure.openai.com/
            --model=<model_name> \ # e.g. gpt-4.1
            --deployment-name=<deployment_name> \  # e.g. Test Deployment
            --api-version=<api_version> \ # e.g. 2025-01-01-preview
            --model-version=<model_version> # e.g. 2024-11-20
        ```

        !!! info "Info"
            OpenAI API 버전은 구조화된 출력이 출시된 `2024-08-01-preview` 이상이어야 합니다.

        `model-version`은 **선택 사항**입니다. Azure OpenAI 사용을 중단하고 일반 OpenAI로 돌아가고 싶다면 다음을 실행하세요.

        ```bash
        npx deepeval unset-azure-openai
        ```

    === "Ollama"

        !!! note "Note"
            시작하기 전에 [Ollama 모델](https://ollama.com/search)이 설치되어 실행 중인지 확인하세요. 앞의 링크를 클릭하면 사용 가능한 모델의 전체 목록도 볼 수 있습니다.

            ```bash
            ollama run deepseek-r1:1.5b
            ```

        지표에 **Ollama** 모델을 사용하려면 CLI에서 `npx deepeval set-ollama --model=<model>`을 실행하세요. 예를 들면 다음과 같습니다.

        ```bash
        npx deepeval set-ollama --model=deepseek-r1:1.5b
        ```

        사용자 지정 포트를 정의했다면 원하는 경우 로컬 Ollama 모델 인스턴스의 **기본 URL**을 지정할 수 있습니다. 기본값은 `http://localhost:11434`로 설정되어 있습니다.

        ```bash
        npx deepeval set-ollama --model=deepseek-r1:1.5b \
            --base-url="http://localhost:11434"
        ```

        로컬 Ollama 모델 사용을 중단하고 OpenAI로 돌아가려면 다음을 실행하세요.

        ```bash
        npx deepeval unset-ollama
        ```

    === "Custom LLM example"

        `deepeval`에서는 평가에 **어떤** 사용자 지정 LLM이든 사용할 수 있습니다. LangChain의 채팅 모델 통합에 있는 LLM, Vercel AI SDK를 통해 접근할 수 있는 모든 공급자, 직접 서빙하는 모델이 포함됩니다.

        다음과 같이 즐겨 쓰는 모델이 모두 포함됩니다.

        - Azure OpenAI
        - AWS Bedrock을 통한 Claude
        - Google Vertex AI
        - Mistral 7B

        모든 예제는 [여기](../guides/guides-using-custom-llms.md#more-examples)에서 볼 수 있으며, 아래는 LangChain의 `AzureChatOpenAI` 모듈을 통해 사용자 지정 Azure OpenAI 모델을 평가에 사용하는 간단한 예입니다.

        ```typescript

        class AzureOpenAI extends DeepEvalBaseLLM {
          constructor(private model: AzureChatOpenAI) {
            super();
          }

          async generate<T = string>(
            prompt: string,
            schema?: ZodType<T>,
          ): Promise<GenerationResult<T>> {
            // A schema is passed whenever the metric needs structured output
            if (schema) {
              const structured = this.model.withStructuredOutput(schema);
              return { output: (await structured.invoke(prompt)) as T, cost: null };
            }
            const response = await this.model.invoke(prompt);
            return { output: String(response.content) as T, cost: null };
          }

          getModelName(): string {
            return "Custom Azure OpenAI Model";
          }
        }

        // Replace these with real values
        const customModel = new AzureChatOpenAI({
          azureOpenAIApiVersion: apiVersion,
          azureOpenAIApiDeploymentName: azureDeployment,
          azureOpenAIEndpoint: azureEndpoint,
          azureOpenAIApiKey: openaiApiKey,
        });
        const azureOpenAI = new AzureOpenAI(customModel);
        console.log(await azureOpenAI.generate("Write me a joke"));
        ```

        사용자 지정 LLM 평가 모델을 만들 때는 **항상** 다음을 지켜야 합니다.

        - `DeepEvalBaseLLM`을 확장합니다.
        - 사용자 지정 모델 이름을 나타내는 문자열을 반환하기만 하는 `getModelName()` 메서드를 구현합니다.
        - 항상 `async`인 `generate()` 메서드를 구현합니다. 따라 만들어야 할 `generate()` / `a_generate()` 구분이 없고, 구현할 `loadModel()`도 없습니다.
        - `generate()`에서 `{ output, cost }`를 반환합니다. 공급자가 비용을 보고하지 않으면 `cost`는 `null`일 수 있습니다.
        - 선택적 `schema` 인수를 존중합니다. 지표는 구조화된 출력이 필요할 때마다 zod 스키마를 전달하며, `output`이 문자열이 아니라 파싱된 객체이기를 기대합니다.

        !!! tip "Tip"
            공급자가 구조화된 출력을 기본으로 만들 수 없다면 프롬프트에서 JSON을 요청하고 응답을 직접 `schema.parse()`에 통과시키세요. `deepeval`의 내장 모델이 바로 이렇게 합니다.

        마지막으로 LLM-Eval의 평가에 사용하는 방법은 다음과 같습니다.

        ```typescript
        // ...

        const metric = new AnswerRelevancyMetric({ model: azureOpenAI });
        ```

        !!! note "Note"
            Azure OpenAI 명령은 모든 LLM-Eval에 전역으로 Azure OpenAI를 사용하도록 `deepeval`을 구성하지만, 사용자 지정 LLM은 지표를 인스턴스화할 때마다 설정해야 합니다. 사용하려는 지표의 `model` 매개변수를 통해 사용자 지정 LLM 인스턴스를 제공하는 것을 잊지 마세요.

        !!! caution "Caution"
            사용자 지정 모델을 사용할 때 평가가 예상대로 동작한다고 **보장할 수 없습니다**. 평가에는 높은 수준의 추론과, 유효한 JSON 형식으로 응답을 출력하는 등의 지시를 따르는 능력이 필요하기 때문입니다. [**사용자 지정 LLM이 유효한 JSON을 더 잘 출력하게 하려면 이 안내서를 읽으세요**](../guides/guides-using-custom-llms.md).

            또는 JSON 오류가 발생하고 이를 무시하고 싶다면 [테스트 실행 중에 `-c`와 `-i` 플래그](evaluation-flags-and-configs.md#flags-for-deepeval-test-run)를 사용하세요.

            ```bash
            npx deepeval test run chatbot.test.ts -i -c
            ```

            `-i` 플래그는 오류를 무시하고 `-c` 플래그는 로컬 `deepeval` 캐시를 활용하므로, 부분적으로 성공한 테스트 실행에서 오류가 나지 않은 테스트 케이스를 다시 실행할 필요가 없습니다.

    <!-- -->

=== "Python"

    ### Jev 구성하기

    `hybrid`와 `system_one` [평가 모드](evaluation-eval-modes.md), 그리고 [`JevEval`](metrics-jev-eval.md)에서 Jev를 사용하려면 TypeSafe AI 키를 설정하세요.

    ```bash
    export TYPESAFE_API_KEY=<your-typesafe-api-key>
    ```

    또는 CLI로 저장하세요. 이때 Jev 모델도 고를 수 있습니다.

    ```bash
    deepeval set-typesafe --prompt-api-key --save=dotenv
    ```

    사용할 수 있는 Jev 모델은 [TypeSafe AI 통합](https://deepeval.com/integrations/decision-models/typesafe-ai)을 참고하세요.

<!-- -->

## 지표 사용하기

지표를 사용하는 방법은 네 가지입니다.

1. [종단 간](evaluation-end-to-end-llm-evals.md) 평가: LLM 시스템을 블랙박스로 취급하고 시스템의 입력과 출력을 평가합니다.
2. [궤적 기반](evaluation-trajectory-based-llm-evals.md) 평가: AI 에이전트가 거친, 순서가 있는 전체 단계의 사슬을 평가합니다.
3. [구성 요소 수준](evaluation-component-level-llm-evals.md) 평가: 대신 LLM 앱의 개별 구성 요소에 지표를 둡니다.
4. 일회성(또는 단독) 평가: 지표를 개별적으로 실행합니다.

### 종단 간 평가

LLM 시스템의 종단 간 평가를 실행하려면 [테스트 케이스](evaluation-test-cases.md)의 리스트와 함께 블랙박스 지표를 제공하세요.

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics import AnswerRelevancyMetric
    from deepeval.test_case import LLMTestCase
    from deepeval import evaluate

    test_case = LLMTestCase(input="...", actual_output="...")

    evaluate(test_cases=[test_case], metrics=[AnswerRelevancyMetric()])
    ```

=== "TypeScript"

    ```typescript
    import { AnswerRelevancyMetric } from "deepeval/metrics";
    import { LLMTestCase } from "deepeval/test-case";
    import { evaluate } from "deepeval";

    const testCase = new LLMTestCase({ input: "...", actualOutput: "..." });

    await evaluate([testCase], [new AnswerRelevancyMetric()]);
    ```

<!-- -->

[`evaluate()` 함수](evaluation-introduction.md#evaluating-without-pytest)나 `deepeval test run`이 **평가를 실행하는 가장 좋은 방법입니다**. 캐싱, 병렬화, 비용 추적, 오류 처리 등 수많은 기능을 바로 사용할 수 있습니다.

!!! tip "Tip"
    [`deepeval test run`](evaluation-introduction.md#evaluating-with-pytest)은 CI/CD 파이프라인에서 평가를 실행할 수 있게 하는 `deepeval`의 기본 Pytest 통합입니다.

### 궤적 기반 평가

궤적 지표는 에이전트의 전체 추적에 있는 계획, 모델 호출, 도구, 핸드오프, 중간 단계 간의 관계를 분석합니다. **궤적(Trajectory)** 태그가 붙은 지표인 작업 완료, 단계 효율성, 계획 준수, 계획 품질에는 [LLM 추적](evaluation-llm-tracing.md)이 필요합니다.

`evals_iterator()`에 궤적 지표를 전달한 다음, 각 골든에 대해 추적되는 에이전트를 한 번씩 호출하세요.

<!-- -->

=== "Python"

    ```python
    from deepeval.dataset import EvaluationDataset, Golden
    from deepeval.metrics import TaskCompletionMetric
    from app import my_agent

    dataset = EvaluationDataset(
        goldens=[Golden(input="Plan a three-day trip to Paris")]
    )

    for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
        my_agent(golden.input)
    ```

=== "TypeScript"

    ```typescript
    import { EvaluationDataset, Golden } from "deepeval/dataset";
    import { TaskCompletionMetric } from "deepeval/metrics";
    import { myAgent } from "./app";

    const dataset = new EvaluationDataset({
      goldens: [new Golden({ input: "Plan a three-day trip to Paris" })],
    });

    for await (const golden of dataset.evalsIterator({
      metrics: [new TaskCompletionMetric()],
    })) {
      await myAgent((golden as Golden).input);
    }
    ```

<!-- -->

각 지표는 에이전트가 끝난 뒤 순서가 있는 전체 추적을 받습니다. 계측 예제, CI/CD 사용법, 궤적 지표와 구성 요소 지표를 조합하는 방법은 [궤적 기반 평가](evaluation-trajectory-based-llm-evals.md)를 참고하세요.

### 구성 요소 수준 평가

원하는 지표로 LLM 시스템의 구성 요소 수준 평가를 실행하려면, 구성 요소에 `@observe` 데코레이터를 붙이고 런타임에 [테스트 케이스](evaluation-test-cases.md)를 만들기만 하면 됩니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.tracing import observe, update_current_span
    from deepeval.dataset import EvaluationDataset, Golden
    from deepeval.metrics import AnswerRelevancyMetric

    # 1. observe() decorator traces LLM components
    @observe()
    def llm_app(input: str):
        # 2. Supply metric at any component
        @observe(metrics=[AnswerRelevancyMetric()])
        def nested_component():
            # 3. Create test case at runtime
            update_current_span(test_case=LLMTestCase(...))
            pass

        nested_component()

    # 4. Create dataset
    dataset = EvaluationDataset(goldens=[Golden(input="Test input")])

    # 5. Loop through dataset
    for goldens in dataset.evals_iterator():
        # Call LLM app
        llm_app(golden.input)
    ```

=== "TypeScript"

    ```typescript
    import { observe, updateCurrentSpan } from "deepeval/tracing";
    import { EvaluationDataset, Golden } from "deepeval/dataset";
    import { AnswerRelevancyMetric } from "deepeval/metrics";
    import { LLMTestCase } from "deepeval/test-case";

    // 2. Supply metric at any component
    const nestedComponent = observe({
      metrics: [new AnswerRelevancyMetric()],
      fn: async () => {
        // 3. Create test case at runtime
        updateCurrentSpan({
          testCase: new LLMTestCase({ input: "...", actualOutput: "..." }),
        });
      },
    });

    // 1. observe() traces LLM components
    const llmApp = observe({
      fn: async (input: string) => {
        await nestedComponent();
      },
    });

    // 4. Create dataset
    const dataset = new EvaluationDataset({
      goldens: [new Golden({ input: "Test input" })],
    });

    // 5. Loop through dataset
    for await (const golden of dataset.evalsIterator()) {
      // Call LLM app
      await llmApp((golden as Golden).input);
    }
    ```

<!-- -->

### 통합과 함께 지표 사용하기

`deepeval`의 프레임워크 통합은 지표가 평가하는 추적과 스팬을 포착하므로, 실행 구조를 직접 다시 만들지 않고도 전체 에이전트 궤적이나 프레임워크가 내보내는 개별 구성 요소에 점수를 매길 수 있습니다.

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

종단 간 평가나 궤적 기반 평가에는 `evals_iterator()`에 지표를 전달하세요. 구성 요소 수준 평가에는 프레임워크가 내보내는 스팬에 지표를 연결하거나 준비하세요. 각 통합 안내서는 해당 프레임워크에서 지원하는 패턴을 보여 줍니다.

[모든 프레임워크 통합 둘러보기 →](../integrations/index.md)

### 일회성 평가

각 지표를 개별적으로 실행할 수도 있습니다. [직접 만드는 사용자 지정 지표](metrics-custom.md)를 포함한 `deepeval`의 모든 지표는 다음과 같습니다.

- `metric.measure()` 메서드로 실행할 수 있습니다.
- `metric.score`로 0에서 1 사이의 점수에 접근할 수 있습니다.
- `metric.reason`으로 점수의 이유에 접근할 수 있습니다.
- `metric.is_successful()`로 상태에 접근할 수 있습니다.
- Pytest를 사용하든 사용하지 않든 테스트 케이스나 전체 데이터셋을 평가하는 데 사용할 수 있습니다.
- 성공의 기준이 되는 [`threshold`](#metric-thresholds)가 있습니다. `metric.is_successful()`은 `metric.score`가 `threshold`보다 위/아래일 때만 참입니다.
- [`flaky`](#flaky-metrics) 프로퍼티가 있으며, 켜면 지표의 판정이 테스트 케이스의 통과/실패 상태를 결정하지 않게 됩니다.
- `strict_mode` 프로퍼티가 있으며, 켜면 `metric.score`를 이진 점수로 강제합니다.
- `verbose_mode` 프로퍼티가 있으며, 켜면 지표가 실행될 때마다 지표 로그를 출력합니다.

또한 `deepeval`의 모든 지표는 기본적으로 비동기로 실행됩니다.

<!-- -->

=== "Python"

    지표를 인스턴스화할 때 `async_mode` 매개변수로 이 동작을 구성할 수 있습니다.

<!-- -->

!!! tip "Tip"
    지표가 어떻게 계산되는지, 지표를 실행하기 위해 `LLMTestCase`를 만들 때 무엇이 필요한지 알아보려면 개별 지표 페이지를 방문하세요.

간단한 예제는 다음과 같습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics import AnswerRelevancyMetric
    from deepeval.test_case import LLMTestCase

    # Initialize a test case
    test_case = LLMTestCase(...)

    # Initialize metric with threshold
    metric = AnswerRelevancyMetric(threshold=0.5)
    metric.measure(test_case)

    print(metric.score, metric.reason)
    ```

=== "TypeScript"

    ```typescript
    import { AnswerRelevancyMetric } from "deepeval/metrics";
    import { LLMTestCase } from "deepeval/test-case";

    // Initialize a test case
    const testCase = new LLMTestCase({ input: "...", actualOutput: "..." });

    // Initialize metric with threshold
    const metric = new AnswerRelevancyMetric({ threshold: 0.5 });
    await metric.measure(testCase);

    console.log(metric.score, metric.reason);
    ```

<!-- -->

`deepeval`의 모든 지표는 점수와 함께 `reason`을 제공합니다.

## 비동기로 지표 사용하기

<!-- -->

=== "Python"

    지표의 `async_mode=True`이면(모든 지표의 기본값) `metric.measure()`를 호출할 때 내부 알고리즘이 동시에 실행됩니다. 다만 `measure()` **안의** 작업은 동시에 실행되지만, `metric.measure()` 호출 자체는 여전히 메인 스레드를 차단한다는 점에 유의해야 합니다.

=== "TypeScript"

    `deepeval`의 모든 지표는 이미 비동기이므로 켤 것이 없습니다. 지표의 알고리즘은 여러 LLM 호출로 이루어지며, `measure()`는 서로 의존하지 않는 호출을 하나씩 차례로 실행하는 대신 동시에 보냅니다.

    !!! info "Info"
        [`FaithfulnessMetric` 알고리즘](metrics-faithfulness.md#how-is-it-calculated)을 예로 들어 보겠습니다.

        1. `actualOutput`에 있는 **모든 사실적 주장을 추출합니다**.
        2. `retrievalContext`에 있는 **모든 사실적 진실을 추출합니다**.
        3. **추출한 주장과 진실을 비교해** 최종 점수와 이유를 생성합니다.

        1단계와 2단계는 독립적이므로 동시에 실행되고, 3단계만 둘을 기다립니다. 작성하는 `await`는 호출 하나이지만, 그 아래에서는 알고리즘이 허용하는 만큼 병렬로 실행됩니다.

<!-- -->

=== "Python"

    !!! info "Info"
        [`FaithfulnessMetric` 알고리즘](metrics-faithfulness.md#how-is-it-calculated)을 예로 들어 보겠습니다.

        1. `actual_output`에 있는 **모든 사실적 주장을 추출합니다**.
        2. `retrieval_context`에 있는 **모든 사실적 진실을 추출합니다**.
        3. **추출한 주장과 진실을 비교해** 최종 점수와 이유를 생성합니다.

        ```python
        from deepeval.metrics import FaithfulnessMetric
        ...

        metric = FaithfulnessMetric(async_mode=True)
        metric.measure(test_case)
        print("Metric finished!")
        ```

        `async_mode=True`이면 1단계와 2단계가 서로 독립적이므로 동시에(즉, 같은 시점에) 실행되고, `async_mode=False`이면 대신 1단계와 2단계가 순차적으로(즉, 하나씩 차례로) 실행됩니다.

        두 경우 모두 "Metric finished!"는 `metric.measure()`의 실행이 끝나기를 기다린 뒤에 출력되지만, `async_mode`를 `True`로 설정하면 `async_mode=True`가 `metric.measure()`를 더 빨리 실행하게 하므로 출력문이 더 일찍 나타납니다.

<!-- -->

=== "Python"

    메인 스레드를 차단하지 **않고** 여러 지표를 한 번에 측정하려면 대신 비동기 `a_measure()` 메서드를 사용하세요.

=== "TypeScript"

    즉, 제어해야 할 것은 지표를 동시에 실행할지 여부가 아니라 한 번에 몇 개를 실행할지입니다. `measure()` 호출로 이루어진 큰 `Promise.all()`을 await하면 모든 요청이 평가 모델로 동시에 전송되며, 이는 속도 제한 오류에 이르는 가장 빠른 길입니다. 대신 한 번에 진행되는 지표의 수를 제한해 속도를 조절하세요.

<!-- -->

=== "Python"

    ```python
    import asyncio

    ...

    # Remember to use async
    async def long_running_function():
        # These will all run at the same time
        await asyncio.gather(
            metric1.a_measure(test_case),
            metric2.a_measure(test_case),
            metric3.a_measure(test_case),
            metric4.a_measure(test_case)
        )
        print("Metrics finished!")

    asyncio.run(long_running_function())
    ```

=== "TypeScript"

    ```typescript
    // ...

    const metrics = [metric1, metric2, metric3, metric4];
    const maxConcurrent = 2;

    // Run at most `maxConcurrent` metrics at the same time
    for (let i = 0; i < metrics.length; i += maxConcurrent) {
      const batch = metrics.slice(i, i + maxConcurrent);
      await Promise.all(batch.map((metric) => metric.measure(testCase)));
    }
    console.log("Metrics finished!");
    ```

    직접 `measure()`를 호출하는 대신 [`evaluate()`](evaluation-end-to-end-llm-evals.md)로 지표를 실행한다면 `asyncConfig`로 같은 한도를 설정하세요.

    ```typescript
    await evaluate([testCase], metrics, {
      asyncConfig: { maxConcurrent: 2 },
    });
    ```

<!-- -->

## 지표 판정 디버깅하기

지표를 초기화할 때 `deepeval`의 **모든** 지표에서 `verbose_mode`를 켜면, `measure()`나 `a_measure()` 메서드(TypeScript: `measure()`)를 호출할 때마다 지표를 디버깅할 수 있습니다.

<!-- -->

=== "Python"

    ```python
    ...

    metric = AnswerRelevancyMetric(verbose_mode=True)
    metric.measure(test_case)
    ```

=== "TypeScript"

    ```typescript
    // ...

    const metric = new AnswerRelevancyMetric({ verboseMode: true });
    await metric.measure(testCase);
    ```

<!-- -->

!!! note "Note"
    `verbose_mode`를 켜면 `measure()`나 `a_measure()`(TypeScript: `measure()`)를 호출할 때마다 지표의 내부 동작이 출력됩니다.

## 지표 프롬프트 사용자 지정하기

`deepeval`의 모든 지표는 지표마다 고유한 기본 프롬프트 템플릿과 함께 LLM-as-a-judge 평가를 사용합니다. `deepeval`은 각 지표에 잘 설계된 알고리즘을 갖추고 있지만, 평가 정확도와 안정성을 높이기 위해 이 프롬프트 템플릿을 사용자 지정할 수 있습니다. 원하는 지표의 `evaluation_template` 매개변수로 사용자 지정 템플릿 클래스를 제공하기만 하면 됩니다(아래 예제).

!!! info "Info"
    예를 들어 `AnswerRelevancyMetric`에서 무엇을 "관련 있다"고 볼지에 대한 저희의 견해에 동의하지 않을 수 있습니다. 이 기능을 사용하면 `deepeval`의 기본 평가 프롬프트에 담긴 모든 견해를 재정의할 수 있습니다.

`deepeval`의 기본 지표는 대체로 대부분의 사용자 지정 LLM보다 강력한 OpenAI의 모델에 최적화되어 있으므로, [사용자 지정 LLM을 사용할 때](../guides/guides-using-custom-llms.md) 이 기능이 특히 유용합니다.

!!! note "Note"
    즉, ([JSON 제한](../guides/guides-using-custom-llms.md#json-confinement-for-custom-llms)과 함께) 성능이 낮은 모델에서 나오는 유효하지 않은 JSON 출력을 더 잘 처리하고, 사용자 지정 LLM 심사자의 인컨텍스트 학습에 더 나은 예시를 제공해 지표 정확도를 높일 수 있습니다.

사용자 지정 `AnswerRelevancyTemplate`을 정의하고 `evaluation_params` 매개변수를 통해 `AnswerRelevancyMetric`에 주입하는 간단한 예제는 다음과 같습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics.answer_relevancy import AnswerRelevancyTemplate
    from deepeval.metrics import AnswerRelevancyMetric

    # Define custom template
    class CustomTemplate(AnswerRelevancyTemplate):
        @staticmethod
        def generate_statements(actual_output: str):
            return f"""Given the text, breakdown and generate a list of statements presented.

    Example:
    Our new laptop model features a high-resolution Retina display for crystal-clear visuals.

    {{
        "statements": [
            "The new laptop model has a high-resolution Retina display."
        ]
    }}
    ===== END OF EXAMPLE ======

    Text:
    {actual_output}

    JSON:
    """

    # Inject custom template to metric
    metric = AnswerRelevancyMetric(evaluation_template=CustomTemplate)
    metric.measure(...)
    ```

=== "TypeScript"

    ```typescript
    import { AnswerRelevancyMetric } from "deepeval/metrics";

    // Inject custom template to metric
    const metric = new AnswerRelevancyMetric({
      evaluationTemplate: {
        generateStatements: ({ actualOutput }) =>
          `Given the text, breakdown and generate a list of statements presented.

    Example:
    Our new laptop model features a high-resolution Retina display for crystal-clear visuals.

    {
        "statements": [
            "The new laptop model has a high-resolution Retina display."
        ]
    }
    ===== END OF EXAMPLE ======

    Text:
    ${actualOutput}

    JSON:
    `,
      },
    });
    await metric.measure(testCase);
    ```

<!-- -->

!!! tip "Tip"
    더 자세한 방법의 예시는 각 개별 지표 페이지의 **템플릿 사용자 지정하기** 섹션에서 찾을 수 있습니다. 이 섹션에는 코드 예제와 현재 사용 중인 기본 템플릿을 보여 주는 `deepeval`의 GitHub 링크가 있습니다.

## 지표 임곗값

모든 지표는 통과 여부를 결정하는 `threshold` 매개변수(기본값은 `0.5`)를 받습니다. `metric.is_successful()`은 `metric.score`가 `threshold`에 도달할 때만 `True`입니다. 모든 지표는 같은 방향으로 점수를 매깁니다. 1은 통과, 0은 실패이며 `threshold`는 항상 최솟값입니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics import AnswerRelevancyMetric

    metric = AnswerRelevancyMetric(threshold=0.7)
    ```

=== "TypeScript"

    ```typescript
    import { AnswerRelevancyMetric } from "deepeval/metrics";

    const metric = new AnswerRelevancyMetric({ threshold: 0.7 });
    ```

<!-- -->

`threshold=None`으로 설정해 지표를 **점수 전용 모드**로 실행할 수도 있습니다. 점수와 이유는 여전히 계산, 기록, 보고되지만 지표는 통과/실패에 대한 의견을 갖지 않습니다. `metric.is_successful()`은 `None`(TypeScript: `undefined`)을 반환하며, 지표는 테스트 케이스의 통과/실패 상태에 전혀 관여하지 않습니다.

<!-- -->

=== "Python"

    ```python
    metric = AnswerRelevancyMetric(threshold=None)
    ```

=== "TypeScript"

    ```typescript
    const metric = new AnswerRelevancyMetric({ threshold: null });
    ```

<!-- -->

!!! caution "Caution"
    모든 테스트 케이스는 통과하거나 실패할 수 있어야 하므로, 각 `evaluate()` 또는 `assert_test()` 호출에는 **`threshold`가 있는 불안정하지 않은 지표가 최소 하나** 필요합니다.

<!-- -->

=== "Python"

    !!! info "Info"
        [분류기](classifiers-introduction.md)에도 같은 정보 제공 모드가 있습니다. 분류기의 `name`이 테스트 케이스의 [`expected_labels`](classifiers-introduction.md#expected-labels)에 없으면, 레이블과 이유는 기록하지만 테스트 케이스의 통과/실패 상태에는 영향을 주지 않습니다.

<!-- -->

## 불안정한 지표

모든 지표는 `flaky` 매개변수(기본값은 `False`)도 받습니다. 불안정한 지표는 일반 지표와 똑같이 동작합니다. 점수, 이유, 판정이 모두 계산되고 보고되지만, 그 실패는 **테스트 케이스의 통과/실패 상태를 결정하지 않습니다**.

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics import AnswerRelevancyMetric

    metric = AnswerRelevancyMetric(threshold=0.7, flaky=True)
    ```

=== "TypeScript"

    ```typescript
    import { AnswerRelevancyMetric } from "deepeval/metrics";

    const metric = new AnswerRelevancyMetric({ threshold: 0.7, flaky: true });
    ```

<!-- -->

이는 실행마다 통과와 실패를 오가는 경계선 점수가 나오는 지표처럼, 노이즈가 많다는 것을 알지만 배포를 막지 않으면서 계속 측정하고 추적하고 싶은 지표에 유용합니다. 불안정한 지표의 통과/실패 횟수는 테스트 실행 결과에 따로 표시되며, `flaky` 상태는 Confident AI에도 기록됩니다.

!!! info "Info"
    테스트 케이스도 [불안정으로 표시](evaluation-test-cases.md#mark-test-cases-as-flaky)할 수 있습니다. 불안정한 테스트 케이스가 실패하면 `assert_test()`는 `AssertionError`를 발생시키는 대신 경고를 출력합니다. (TypeScript: `expect(testCase).toPass()`가 테스트를 실패시키는 대신 경고를 출력합니다.)

## LLM-as-a-judge가 아닌 지표는 어떤가요?

<!-- -->

=== "Python"

    언어 모델을 전혀 사용하지 않고 사용자 지정 기준을 심사하려면 [`JevEval`](metrics-jev-eval.md)을 사용하세요. 질문을 작성하면 System One 모델인 Jev가 각 질문에 보정된 확률로 답하고, `deepeval`이 고정된 방정식으로 이를 점수로 바꿉니다. 따라서 사고 사슬도, 생성된 텍스트도, 파싱할 점수도 없습니다.

<!-- -->

**ROUGE**, **BLEU**, **BLEURT** 등을 사용하려 한다면, [이 안내서](metrics-custom.md)를 따라 사용자 지정 지표를 만들고 `deepeval`에서 제공하는 `scorer` 모듈을 채점에 사용할 수 있습니다.

[`scorer` 모듈](https://github.com/confident-ai/deepeval/blob/main/deepeval/scorer/scorer.py)은 사용할 수 있지만 문서화되어 있지 않습니다. 저희의 경험상, 출력을 평가하는 데 높은 수준의 추론이 필요한 LLM 지표로는 이런 채점기가 유용하지 않기 때문입니다.

## 자주 묻는 질문

??? question "지표를 몇 개 사용해야 하나요?"
    5개 이하입니다. 대략 시스템에 대한 일반 지표(예: AI 에이전트 또는 RAG 지표) **2~3개**와 사용 사례에 대한 사용자 지정 지표 **1~2개**입니다. 개수를 제한하면 실제로 중요하게 여기는 것의 우선순위를 정하게 됩니다.

??? question "deepeval의 모든 지표가 LLM을 사용하나요?"
    대부분 사용하며, **LLM-as-a-judge**(QAG, G-Eval)입니다. [JevEval](metrics-jev-eval.md)은 예외입니다. System One 모델인 Jev가 점수를 매기며 채점 경로에 LLM이 없습니다. [DAGMetric](metrics-dag.md)은 완전히 결정론적일 수 있고, ROUGE/BLEU 같은 통계적 채점기는 `scorer` 모듈로 [사용자 지정 지표](metrics-custom.md)를 만들어 사용합니다.

??? question "운영 환경에서는 어떤 지표를 사용할 수 있나요?"
    운영 환경에는 레이블이 지정된 데이터가 없으므로 **무참조** 지표만 사용할 수 있습니다. 참조 기반 지표(예: [컨텍스트 재현율](metrics-contextual-recall.md), [도구 정확성](metrics-tool-correctness.md))에는 정답 데이터가 필요하며 개발용입니다.

??? question "사용자 지정 지표에 G-Eval과 DAG 중 무엇을 사용해야 하나요?"
    주관적 기준(정확성, 어조)에는 설정하기 쉬운 [G-Eval](metrics-llm-evals.md)을 사용하세요. [DAG](metrics-dag.md)는 객관적이거나 혼합된 기준을 위한 결정 트리이며 결정론적인 점수를 제공합니다. G-Eval로 시작하고 더 많은 제어가 필요하면 DAG로 옮겨 가세요.

??? question "자체 LLM을 심사자로 사용할 수 있나요?"
    네. `model` 매개변수로 OpenAI, Azure, Ollama, Gemini, LiteLLM 등 어떤 모델이든 전달하거나, `DeepEvalBaseLLM`의 하위 클래스를 만들어 자체 모델을 감싸세요. [사용자 지정 LLM 안내서](../guides/guides-using-custom-llms.md)를 참고하세요.

??? question "모니터링을 위해 운영 환경에서 지표를 실행하려면 어떻게 하나요?"
    운영 환경에서는 미리 만든 테스트 케이스가 아니라 실시간 LLM [추적](evaluation-llm-tracing.md)과 스팬에 **무참조** 지표를 실행합니다. 궤적 지표는 전체 에이전트 경로에, 구성 요소 지표는 선택한 스팬에 점수를 매길 수 있습니다. [Confident AI](https://www.confident-ai.com/products/llm-observability)에서는 모든 운영 추적에 평가가 실행되어 실패한 것을 표시하고, 실패한 추적은 다음 평가를 위한 골든으로 바꿀 수 있는 실패 유형으로 묶입니다.

??? question "모니터링을 위해 추적에 지표를 실행할 수 있나요?"
    네. [추적을 설정하면](evaluation-llm-tracing.md) 지표가 스팬과 추적에 자동으로 점수를 매길 수 있습니다. 순서가 있는 전체 추적에 대한 지표는 [궤적 기반](evaluation-trajectory-based-llm-evals.md)이고, 개별 스팬에 대한 지표는 [구성 요소 수준](evaluation-component-level-llm-evals.md)입니다. 이미 운영 중이라면 Confident AI가 아직 아무도 평가를 작성하지 않은 실패한 운영 추적을 드러내므로, 이를 다음 평가를 위한 골든으로 만들 수 있습니다.

??? question "어떤 지표가 전체 에이전트 궤적을 평가하나요?"
    **궤적(Trajectory)** 태그가 붙은 지표가 순서가 있는 전체 추적을 평가합니다. `TaskCompletionMetric`, `StepEfficiencyMetric`, `PlanAdherenceMetric`, `PlanQualityMetric`입니다. 이 지표에는 추적이 필요하며, 분리된 구성 요소 하나를 측정하는 대신 평가 이터레이터나 테스트 단언에 전달합니다.
