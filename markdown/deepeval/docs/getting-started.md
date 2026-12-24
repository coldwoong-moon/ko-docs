<!-- 원문: https://deepeval.com/docs/getting-started | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# DeepEval 5분 빠른 시작

이 빠른 시작은 DeepEval 설치부터 첫 평가 통과까지 몇 분 안에 안내합니다. 작은 테스트 케이스를 만들고, 지표를 선택하고, `deepeval test run`으로 실행합니다.

이 빠른 시작을 마치면 다음을 할 수 있어야 합니다.

- 테스트 케이스, 지표, `deepeval test run`으로 첫 로컬 평가를 실행합니다.
- 추적을 사용해 AI 에이전트의 전체 궤적을 평가하고 내부 구성 요소를 진단합니다.
- 데이터셋, 통합, 운영 모니터링에 대해 다음에 어디로 가야 하는지 압니다.

DeepEval이 처음인가요? 이 프레임워크에 대해 더 알아보려면 [소개](introduction.md)를 확인하세요.

!!! tip "코딩 에이전트에게 맡기고 싶은가요?"
    이 페이지는 DeepEval을 **직접** 설정하는 과정을 안내합니다. **Cursor, Claude Code, Codex, Windsurf** 또는 다른 AI 코딩 도구에 스킬을 설치하고, 코딩 에이전트가 테스트 스위트를 작성하고, `deepeval test run`을 실행하고, 실패를 반복해서 개선하게 하고 싶다면 대신 **[바이브 코더를 위한 5분 빠른 시작 →](vibe-coder-quickstart.md)**에서 시작하세요.

## 설치

<!-- -->

=== "Python"

    새로 만든 가상 환경에서 다음을 실행합니다.

    ```bash
    pip install -U deepeval
    ```

    `deepeval`은 Pytest에 연결되므로, `deepeval test run`은 `pytest`와 같은 방식으로 평가 파일을 수집하고 실행합니다.

=== "TypeScript"

    프로젝트에서 다음을 실행합니다.

    ```bash
    npm install --save-dev deepeval
    ```

    패키지에는 `deepeval` 바이너리가 들어 있으므로 아래의 모든 명령은 `npx`를 통해 실행됩니다. `deepeval`은 [Vitest](https://vitest.dev)에 연결되므로, `npx deepeval test run`은 `vitest`와 같은 방식으로 평가 파일을 수집하고 실행합니다.

<!-- -->

!!! info "Info"
    이 빠른 시작의 모든 것은 로컬에서 실행됩니다. 추적과 테스트 실행을 [Confident AI](https://www.confident-ai.com/products/llm-observability)로도 보내려면 로그인하세요.

    <!-- -->

    === "Python"

        ```bash
        deepeval login
        ```

    === "TypeScript"

        ```bash
        npx deepeval login
        ```

    <!-- -->

CI나 다른 비대화형 환경에서는 `deepeval login --api-key ...`로 기존 키를 전달하세요.

??? note "환경 변수 구성하기"

    DeepEval은 환경 파일을 (임포트 시점에) 자동으로 불러옵니다

    - **우선순위:** 기존 프로세스 환경 -> `.env.local` -> `.env`
    - **사용하지 않기:** `DEEPEVAL_DISABLE_DOTENV=1`을 설정합니다

    `env` 설정에 대한 자세한 내용은 [여기](evaluation-flags-and-configs.md#environment-flags)에서 확인할 수 있습니다.

    ```bash
    # quickstart
    cp .env.example .env.local
    # then edit .env.local (ignored by git)
    ```

## 첫 테스트 실행 만들기

첫 **종단 간 평가**를 실행할 테스트 파일을 만듭니다.

<!-- -->

=== "Single-Turn"

    `deepeval`의 [LLM 테스트 케이스](evaluation-test-cases.md#llm-test-case)는 **LLM 앱 상호 작용의 단일 단위**를 나타내며, `input`과 `actual_output`(LLM이 생성한 출력) 같은 필수 필드와 `expected_output` 같은 선택적 필드를 담습니다.

    ![단일 LLM 상호 작용: 입력이 선택적인 도구 호출과 검색 컨텍스트를 거쳐 실제 출력으로 이어지고, 그 옆에 선택적인 참조 필드가 있는 그림](../../../deepeval/media/diagrams/in-house/evaluation/llm-test-case.webp)

    터미널에서 `touch test_example.py`를 실행하고 다음 코드를 붙여넣습니다.

    <!-- -->

    === "LLM-as-a-judge"

        이 예제를 실행하기 전에 `OPENAI_API_KEY`를 환경 변수로 설정하세요(또는 [다른 LLM을 구성](metrics-introduction.md#configure-llm-judges)하세요).

        <!-- -->

        === "Python"

            ```python title="test_example.py"
            from deepeval import assert_test
            from deepeval.test_case import LLMTestCase, SingleTurnParams
            from deepeval.metrics import GEval

            def test_correctness():
                correctness_metric = GEval(
                    name="Correctness",
                    criteria="Determine if the 'actual output' is correct based on the 'expected output'.",
                    evaluation_params=[SingleTurnParams.ACTUAL_OUTPUT, SingleTurnParams.EXPECTED_OUTPUT],
                    threshold=0.5
                )
                test_case = LLMTestCase(
                    input="I have a persistent cough and fever. Should I be worried?",
                    # Replace this with the actual output from your LLM application
                    actual_output="A persistent cough and fever could be a viral infection or something more serious. See a doctor if symptoms worsen or don't improve in a few days.",
                    expected_output="A persistent cough and fever could indicate a range of illnesses, from a mild viral infection to more serious conditions like pneumonia or COVID-19. You should seek medical attention if your symptoms worsen, persist for more than a few days, or are accompanied by difficulty breathing, chest pain, or other concerning signs."
                )
                assert_test(test_case, [correctness_metric])
            ```

        === "TypeScript"

            ```typescript title="example.test.ts"
            import { it, expect } from "vitest";
            import { LLMTestCase, SingleTurnParams } from "deepeval/test-case";
            import { GEval } from "deepeval/metrics";
            import "deepeval/vitest";

            it("gives medically sound advice", async () => {
              const correctnessMetric = new GEval({
                name: "Correctness",
                criteria:
                  "Determine if the 'actual output' is correct based on the 'expected output'.",
                evaluationParams: [
                  SingleTurnParams.ACTUAL_OUTPUT,
                  SingleTurnParams.EXPECTED_OUTPUT,
                ],
                threshold: 0.5,
              });
              const testCase = new LLMTestCase({
                input: "I have a persistent cough and fever. Should I be worried?",
                // Replace this with the actual output from your LLM application
                actualOutput:
                  "A persistent cough and fever could be a viral infection or something more serious. See a doctor if symptoms worsen or don't improve in a few days.",
                expectedOutput:
                  "A persistent cough and fever could indicate a range of illnesses, from a mild viral infection to more serious conditions like pneumonia or COVID-19. You should seek medical attention if your symptoms worsen, persist for more than a few days, or are accompanied by difficulty breathing, chest pain, or other concerning signs.",
              });
              await expect(testCase).toPass([correctnessMetric]);
            });
            ```

            `deepeval/vitest`를 임포트하면 `toPass()` 매처가 등록됩니다. `npx deepeval test run`이 이를 대신 주입하므로, 이 임포트는 같은 파일을 `vitest`로 직접 실행할 때만 의미가 있습니다.

        <!-- -->

    === "Jev-as-a-judge"

        이 예제를 실행하기 전에 `TYPESAFE_API_KEY`를 환경 변수로 설정하세요([Jev 구성하기](metrics-introduction.md#configure-jev)). LLM 키는 필요하지 않습니다.

        <!-- -->

        === "Python"

            ```python title="test_example.py"
            from deepeval.metrics.jev_eval import Noul, Score
            from deepeval.test_case import LLMTestCase, SingleTurnParams
            from deepeval.metrics import JevEval
            from deepeval import assert_test

            def test_correctness():
                correctness_metric = JevEval(
                    name="Correctness",
                    evaluation_params=[SingleTurnParams.ACTUAL_OUTPUT, SingleTurnParams.EXPECTED_OUTPUT],
                    questions=[
                        Noul("No fact in actual_output contradicts a fact in expected_output.", weight=2),
                        Score(
                            "How much of the detail in expected_output is present in actual_output?",
                            levels=["Almost none", "Some", "Most", "All of it"],
                        ),
                    ],
                    threshold=0.5,
                )
                test_case = LLMTestCase(
                    input="I have a persistent cough and fever. Should I be worried?",
                    # Replace this with the actual output from your LLM application
                    actual_output="A persistent cough and fever could be a viral infection or something more serious. See a doctor if symptoms worsen or don't improve in a few days.",
                    expected_output="A persistent cough and fever could indicate a range of illnesses, from a mild viral infection to more serious conditions like pneumonia or COVID-19. You should seek medical attention if your symptoms worsen, persist for more than a few days, or are accompanied by difficulty breathing, chest pain, or other concerning signs.",
                )
                assert_test(test_case, [correctness_metric])
            ```

        === "TypeScript"

            ```typescript title="example.test.ts"
            import { it, expect } from "vitest";
            import { LLMTestCase, SingleTurnParams } from "deepeval/test-case";
            import { JevEval, Noul, Score } from "deepeval/metrics";
            import "deepeval/vitest";

            it("gives medically sound advice", async () => {
              const correctnessMetric = new JevEval({
                name: "Correctness",
                evaluationParams: [
                  SingleTurnParams.ACTUAL_OUTPUT,
                  SingleTurnParams.EXPECTED_OUTPUT,
                ],
                questions: [
                  new Noul({
                    statement:
                      "No fact in actual_output contradicts a fact in expected_output.",
                    weight: 2,
                  }),
                  new Score({
                    question:
                      "How much of the detail in expected_output is present in actual_output?",
                    levels: ["Almost none", "Some", "Most", "All of it"],
                  }),
                ],
                threshold: 0.5,
              });
              const testCase = new LLMTestCase({
                input: "I have a persistent cough and fever. Should I be worried?",
                // Replace this with the actual output from your LLM application
                actualOutput:
                  "A persistent cough and fever could be a viral infection or something more serious. See a doctor if symptoms worsen or don't improve in a few days.",
                expectedOutput:
                  "A persistent cough and fever could indicate a range of illnesses, from a mild viral infection to more serious conditions like pneumonia or COVID-19. You should seek medical attention if your symptoms worsen, persist for more than a few days, or are accompanied by difficulty breathing, chest pain, or other concerning signs.",
              });
              await expect(testCase).toPass([correctnessMetric]);
            });
            ```

        <!-- -->

    그런 다음 프로젝트의 루트 디렉터리에서 `deepeval test run`을 실행해 LLM 앱을 **종단 간**으로 평가합니다.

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

    축하합니다! 테스트 케이스가 통과했을 것입니다 ✅ 무슨 일이 일어났는지 나누어 살펴보겠습니다.

    - 변수 `input`은 사용자 입력을 흉내 내고, `actual_output`은 이 입력을 바탕으로 애플리케이션이 출력해야 하는 것을 나타내는 자리 표시자입니다.
    - 변수 `expected_output`은 주어진 `input`에 대한 이상적인 답변을 나타내며, [`GEval`](metrics-llm-evals.md)은 `deepeval`이 제공하는 연구 기반 지표로, 어떤 사용자 지정 지표로든 사람과 비슷한 정확도로 LLM 출력을 평가할 수 있게 합니다.
    - 이 예제에서 지표 `criteria`는 제공된 `expected_output`을 바탕으로 한 `actual_output`의 정확성이지만, 모든 지표에 `expected_output`이 필요한 것은 아닙니다.
    - 모든 지표 점수의 범위는 0에서 1이며, `threshold=0.5` 임곗값이 테스트의 통과 여부를 최종적으로 결정합니다.

    테스트 실행을 두 번 이상 하면 테스트 케이스를 나란히 비교해 **회귀를 잡아낼** 수 있습니다.

=== "Multi-Turn"

    `deepeval`의 [대화형 테스트 케이스](evaluation-multiturn-test-cases.md#conversational-test-case)는 **LLM 앱과의 멀티턴 상호 작용**을 나타내며, `turn` 형식으로 된 실제 대화와 선택적으로 대화가 일어난 시나리오 같은 정보를 담습니다.

    ![사용자 입력 턴과 LLM 출력 턴이 번갈아 나오고 선택적인 시나리오, 기대 결과, 사용자 설명이 있는 멀티턴 LLM 상호 작용](../../../deepeval/media/diagrams/in-house/evaluation/conversational-test-case.webp)

    터미널에서 `touch test_example.py`를 실행하고 다음 코드를 붙여넣습니다.

    <!-- -->

    === "LLM-as-a-judge"

        이 예제를 실행하기 전에 `OPENAI_API_KEY`를 환경 변수로 설정하세요(또는 [다른 LLM을 구성](metrics-introduction.md#configure-llm-judges)하세요).

        <!-- -->

        === "Python"

            ```python title="test_example.py"
            from deepeval import assert_test
            from deepeval.test_case import Turn, ConversationalTestCase
            from deepeval.metrics import ConversationalGEval

            def test_professionalism():
                professionalism_metric = ConversationalGEval(
                    name="Professionalism",
                    criteria="Determine whether the assistant has acted professionally based on the content.",
                    threshold=0.5
                )
                test_case = ConversationalTestCase(
                    turns=[
                        Turn(role="user", content="What is DeepEval?"),
                        Turn(role="assistant", content="DeepEval is an open-source LLM eval package.")
                    ]
                )
                assert_test(test_case, [professionalism_metric])
            ```

        === "TypeScript"

            ```typescript title="example.test.ts"
            import { it, expect } from "vitest";
            import {
              ConversationalTestCase,
              MultiTurnParams,
              Turn,
            } from "deepeval/test-case";
            import { ConversationalGEval } from "deepeval/metrics";
            import "deepeval/vitest";

            it("stays professional across the conversation", async () => {
              const professionalismMetric = new ConversationalGEval({
                name: "Professionalism",
                criteria:
                  "Determine whether the assistant has acted professionally based on the content.",
                evaluationParams: [MultiTurnParams.CONTENT],
                threshold: 0.5,
              });
              const testCase = new ConversationalTestCase({
                turns: [
                  new Turn({ role: "user", content: "What is DeepEval?" }),
                  new Turn({
                    role: "assistant",
                    content: "DeepEval is an open-source LLM eval package.",
                  }),
                ],
              });
              await expect(testCase).toPass([professionalismMetric]);
            });
            ```

        <!-- -->

    === "Jev-as-a-judge"

        이 예제를 실행하기 전에 `TYPESAFE_API_KEY`를 환경 변수로 설정하세요([Jev 구성하기](metrics-introduction.md#configure-jev)). LLM 키는 필요하지 않습니다.

        <!-- -->

        === "Python"

            ```python title="test_example.py"
            from deepeval.test_case import Turn, ConversationalTestCase, MultiTurnParams
            from deepeval.metrics.jev_eval import Noul, Score
            from deepeval.metrics import ConversationalJevEval
            from deepeval import assert_test

            def test_professionalism():
                professionalism_metric = ConversationalJevEval(
                    name="Professionalism",
                    evaluation_params=[MultiTurnParams.CONTENT],
                    questions=[
                        Noul("Every assistant turn in turns is polite and professional in tone.", weight=2),
                        Score(
                            "How professional is the assistant across turns?",
                            levels=["Unprofessional", "Mostly unprofessional", "Mostly professional", "Fully professional"],
                        ),
                    ],
                    threshold=0.5,
                )
                test_case = ConversationalTestCase(
                    turns=[
                        Turn(role="user", content="What is DeepEval?"),
                        Turn(role="assistant", content="DeepEval is an open-source LLM eval package.")
                    ]
                )
                assert_test(test_case, [professionalism_metric])
            ```

        === "TypeScript"

            ```typescript title="example.test.ts"
            import { it, expect } from "vitest";
            import {
              ConversationalTestCase,
              MultiTurnParams,
              Turn,
            } from "deepeval/test-case";
            import { ConversationalJevEval, Noul, Score } from "deepeval/metrics";
            import "deepeval/vitest";

            it("stays professional across the conversation", async () => {
              const professionalismMetric = new ConversationalJevEval({
                name: "Professionalism",
                evaluationParams: [MultiTurnParams.CONTENT],
                questions: [
                  new Noul({
                    statement:
                      "Every assistant turn in turns is polite and professional in tone.",
                    weight: 2,
                  }),
                  new Score({
                    question: "How professional is the assistant across turns?",
                    levels: [
                      "Unprofessional",
                      "Mostly unprofessional",
                      "Mostly professional",
                      "Fully professional",
                    ],
                  }),
                ],
                threshold: 0.5,
              });
              const testCase = new ConversationalTestCase({
                turns: [
                  new Turn({ role: "user", content: "What is DeepEval?" }),
                  new Turn({
                    role: "assistant",
                    content: "DeepEval is an open-source LLM eval package.",
                  }),
                ],
              });
              await expect(testCase).toPass([professionalismMetric]);
            });
            ```

        <!-- -->

    그런 다음 프로젝트의 루트 디렉터리에서 `deepeval test run`을 실행해 LLM 앱을 **종단 간**으로 평가합니다.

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

    🎉 축하합니다! 테스트 케이스가 통과했을 것입니다 ✅ 무슨 일이 일어났는지 나누어 살펴보겠습니다.

    - 변수 `role`은 최종 사용자와 LLM 애플리케이션을 구분하며, `content`에는 사용자의 입력이나 LLM의 출력이 들어 있습니다.
    - 이 예제에서 `criteria` 지표는 `content` 시퀀스의 전문성을 평가합니다.
    - 모든 지표 점수의 범위는 0에서 1이며, `threshold=0.5` 임곗값이 테스트의 통과 여부를 최종적으로 결정합니다.

    테스트 실행을 두 번 이상 하면 테스트 케이스를 나란히 비교해 **회귀를 잡아낼** 수 있습니다.

<!-- -->

### 결과 저장하기

테스트 실행은 로컬에 캐시되며, 결과를 저장할 위치를 선택할 수 있습니다. 로그인했다면 Confident AI에도 나타납니다.

<!-- -->

=== "Locally in JSON"

    `DEEPEVAL_RESULTS_FOLDER` 환경 변수를 원하는 상대 경로로 설정하기만 하면 됩니다. SQLite를 사용하는 방법을 포함해 `deepeval`이 로컬에 저장하는 모든 것은 [여기](evaluation-local-backend-storage.md)에서 설명합니다.

    ```bash
    # linux
    export DEEPEVAL_RESULTS_FOLDER="./data"

    # or windows
    set DEEPEVAL_RESULTS_FOLDER=.\data
    ```

=== "Confident AI"

    `deepeval view`를 실행해 방금 실행한 테스트 실행을 플랫폼에서 확인합니다.

    <!-- -->

    === "Python"

        ```bash
        deepeval view
        ```

    === "TypeScript"

        ```bash
        npx deepeval view
        ```

    <!-- -->

    `deepeval view` 명령을 사용하려면 위에서 실행한 테스트 실행이 로컬에 성공적으로 캐시되어 있어야 합니다. 오류가 발생하면 `deepeval login`으로 로그인한 뒤 새 테스트 실행을 하세요.

    <!-- -->

    === "Python"

        ```bash
        deepeval login
        ```

    === "TypeScript"

        ```bash
        npx deepeval login
        ```

    <!-- -->

    [Confident AI에서 전체 안내 보기](https://www.confident-ai.com/docs/getting-started/setup): 첫 평가를 실행하고 분석하는 전체 과정을 안내합니다.

<!-- -->

## AI 에이전트 평가하기

AI 에이전트는 결과를 내기 전에 여러 단계를 거치는 경우가 많습니다. 에이전트가 작업을 완료했는지, 어떻게 거기에 이르렀는지 평가하려면 먼저 [LLM 추적](evaluation-llm-tracing.md)으로 에이전트를 계측한 다음 전체 궤적에 점수를 매기세요.

### 데이터셋 만들기

에이전트를 대표하는 작업으로 작은 데이터셋을 만듭니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.dataset import EvaluationDataset, Golden

    dataset = EvaluationDataset(goldens=[Golden(input="Plan a three-day trip to Paris")])
    ```

=== "TypeScript"

    ```typescript
    import { EvaluationDataset, Golden } from "deepeval/dataset";

    const dataset = new EvaluationDataset({
      goldens: [new Golden({ input: "Plan a three-day trip to Paris" })],
    });
    ```

<!-- -->

### 계측하고 궤적 평가하기

각 예제는 에이전트를 계측하고, 골든마다 완전한 추적 하나를 포착하고, 전체 궤적에 `TaskCompletionMetric`을 적용합니다.

<!-- -->

=== "Python"

    아래에서 사용하는 스택을 고르고 코드 조각을 붙여넣어 실행하세요. 모든 통합에는 **Async** 샘플(기본값이며 골든을 동시에 실행함)과 **Sync** 샘플(한 번에 골든 하나씩 실행하며 디버깅이나 속도 제한이 있는 공급자에 유용함)이 함께 들어 있습니다.

=== "TypeScript"

    아래 코드 조각을 붙여넣고 실행하세요. 앱이 추적을 만들어 내는 대로 골든이 동시에 평가됩니다.

<!-- -->

=== "Python"

    <!-- -->

    === "Manual Instrumentation"

        최상위 함수를 `@observe`로 감싸고 `update_current_trace(...)`를 호출해 추적 수준의 테스트 케이스 필드를 설정합니다.

        <!-- -->

        === "Async"

            ```python title="main.py"
            import asyncio
            from deepeval.tracing import observe, update_current_trace
            from deepeval.metrics import TaskCompletionMetric
            ...

            @observe()
            async def my_ai_agent(query: str) -> str:
                answer = "..."  # await your LLM call here
                update_current_trace(input=query, output=answer)
                return answer

            for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
                task = asyncio.create_task(my_ai_agent(golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="main.py"
            from deepeval.evaluate import AsyncConfig
            from deepeval.tracing import observe, update_current_trace
            from deepeval.metrics import TaskCompletionMetric
            ...

            @observe()
            def my_ai_agent(query: str) -> str:
                answer = "..."  # call your LLM here
                update_current_trace(input=query, output=answer)
                return answer

            for golden in dataset.evals_iterator(
                metrics=[TaskCompletionMetric()],
                async_config=AsyncConfig(run_async=False),
            ):
                my_ai_agent(golden.input)
            ```

        <!-- -->

        `@observe`와 `update_current_trace`의 전체 기능은 [추적](evaluation-llm-tracing.md)을 참고하세요.

    === "LangChain"

        `create_agent`로 에이전트를 만든 다음, 루프 안에서 `deepeval`의 `CallbackHandler`를 에이전트의 `invoke` / `ainvoke` 메서드에 전달합니다.

        <!-- -->

        === "Async"

            ```python title="langchain_app.py"
            import asyncio
            from langchain.agents import create_agent
            from deepeval.integrations.langchain import CallbackHandler
            from deepeval.metrics import TaskCompletionMetric
            ...

            def multiply(a: int, b: int) -> int:
                """Multiply two numbers."""
                return a * b

            agent = create_agent(
                model="openai:gpt-4o-mini",
                tools=[multiply],
                system_prompt="Be concise.",
            )

            async def run_agent(prompt: str):
                return await agent.ainvoke(
                    {"messages": [{"role": "user", "content": prompt}]},
                    config={"callbacks": [CallbackHandler()]},
                )

            for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
                task = asyncio.create_task(run_agent(golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="langchain_app.py"
            from langchain.agents import create_agent
            from deepeval.evaluate import AsyncConfig
            from deepeval.integrations.langchain import CallbackHandler
            from deepeval.metrics import TaskCompletionMetric
            ...

            def multiply(a: int, b: int) -> int:
                """Multiply two numbers."""
                return a * b

            agent = create_agent(
                model="openai:gpt-4o-mini",
                tools=[multiply],
                system_prompt="Be concise.",
            )

            for golden in dataset.evals_iterator(
                metrics=[TaskCompletionMetric()],
                async_config=AsyncConfig(run_async=False),
            ):
                agent.invoke(
                    {"messages": [{"role": "user", "content": golden.input}]},
                    config={"callbacks": [CallbackHandler()]},
                )
            ```

        <!-- -->

        전체 기능은 [LangChain 통합](../integrations/frameworks/langchain.md)을 참고하세요.

    === "LangGraph"

        `StateGraph`를 연결한 다음, 루프 안에서 `deepeval`의 `CallbackHandler`를 그 `invoke` / `ainvoke` 메서드에 전달합니다.

        <!-- -->

        === "Async"

            ```python title="langgraph_app.py"
            import asyncio
            from langchain.chat_models import init_chat_model
            from langgraph.graph import StateGraph, MessagesState, START, END
            from deepeval.integrations.langchain import CallbackHandler
            from deepeval.metrics import TaskCompletionMetric
            ...

            llm = init_chat_model("openai:gpt-4o-mini")

            async def chatbot(state: MessagesState):
                return {"messages": [await llm.ainvoke(state["messages"])]}

            graph = (
                StateGraph(MessagesState)
                .add_node(chatbot)
                .add_edge(START, "chatbot")
                .add_edge("chatbot", END)
                .compile()
            )

            async def run_graph(prompt: str):
                return await graph.ainvoke(
                    {"messages": [{"role": "user", "content": prompt}]},
                    config={"callbacks": [CallbackHandler()]},
                )

            for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
                task = asyncio.create_task(run_graph(golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="langgraph_app.py"
            from langchain.chat_models import init_chat_model
            from langgraph.graph import StateGraph, MessagesState, START, END
            from deepeval.evaluate import AsyncConfig
            from deepeval.integrations.langchain import CallbackHandler
            from deepeval.metrics import TaskCompletionMetric
            ...

            llm = init_chat_model("openai:gpt-4o-mini")

            def chatbot(state: MessagesState):
                return {"messages": [llm.invoke(state["messages"])]}

            graph = (
                StateGraph(MessagesState)
                .add_node(chatbot)
                .add_edge(START, "chatbot")
                .add_edge("chatbot", END)
                .compile()
            )

            for golden in dataset.evals_iterator(
                metrics=[TaskCompletionMetric()],
                async_config=AsyncConfig(run_async=False),
            ):
                graph.invoke(
                    {"messages": [{"role": "user", "content": golden.input}]},
                    config={"callbacks": [CallbackHandler()]},
                )
            ```

        <!-- -->

        전체 기능은 [LangGraph 통합](../integrations/frameworks/langgraph.md)을 참고하세요.

    === "OpenAI"

        `from openai import OpenAI`를 `from deepeval.openai import OpenAI`(또는 `AsyncOpenAI`)로 그대로 바꿉니다. LLM 호출이 추적이 되도록 호출을 `with trace():`로 감싸세요.

        <!-- -->

        === "Async"

            ```python title="openai_app.py"
            import asyncio
            from deepeval.openai import AsyncOpenAI
            from deepeval.tracing import trace
            from deepeval.metrics import TaskCompletionMetric
            ...

            client = AsyncOpenAI()

            async def call_openai(prompt: str):
                with trace():
                    return await client.chat.completions.create(
                        model="gpt-4o-mini",
                        messages=[{"role": "user", "content": prompt}],
                    )

            for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
                task = asyncio.create_task(call_openai(golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="openai_app.py"
            from deepeval.openai import OpenAI
            from deepeval.tracing import trace
            from deepeval.evaluate import AsyncConfig
            from deepeval.metrics import TaskCompletionMetric
            ...

            client = OpenAI()

            for golden in dataset.evals_iterator(
                metrics=[TaskCompletionMetric()],
                async_config=AsyncConfig(run_async=False),
            ):
                with trace():
                    client.chat.completions.create(
                        model="gpt-4o-mini",
                        messages=[{"role": "user", "content": golden.input}],
                    )
            ```

        <!-- -->

        스트리밍과 도구 호출은 [OpenAI 통합](../integrations/frameworks/openai.md)을 참고하세요.

    === "Pydantic AI"

        `Agent`의 `instrument` 키워드에 `DeepEvalInstrumentationSettings()`를 전달합니다.

        <!-- -->

        === "Async"

            ```python title="pydanticai_agent.py"
            import asyncio
            from pydantic_ai import Agent
            from deepeval.integrations.pydantic_ai import DeepEvalInstrumentationSettings
            from deepeval.metrics import TaskCompletionMetric
            ...

            agent = Agent(
                "openai:gpt-4.1",
                system_prompt="Be concise.",
                instrument=DeepEvalInstrumentationSettings(),
            )

            for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
                task = asyncio.create_task(agent.run(golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="pydanticai_agent.py"
            from pydantic_ai import Agent
            from deepeval.evaluate import AsyncConfig
            from deepeval.integrations.pydantic_ai import DeepEvalInstrumentationSettings
            from deepeval.metrics import TaskCompletionMetric
            ...

            agent = Agent(
                "openai:gpt-4.1",
                system_prompt="Be concise.",
                instrument=DeepEvalInstrumentationSettings(),
            )

            for golden in dataset.evals_iterator(
                metrics=[TaskCompletionMetric()],
                async_config=AsyncConfig(run_async=False),
            ):
                agent.run_sync(golden.input)
            ```

        <!-- -->

        전체 기능은 [Pydantic AI 통합](../integrations/frameworks/pydanticai.md)을 참고하세요.

    === "AgentCore"

        에이전트를 만들기 전에 `instrument_agentcore()`를 호출합니다. 같은 호출이 AgentCore 안에서 실행되는 [Strands](https://strandsagents.com/) 에이전트도 계측합니다.

        <!-- -->

        === "Async"

            ```python title="agentcore_agent.py"
            import asyncio
            from strands import Agent
            from deepeval.integrations.agentcore import instrument_agentcore
            from deepeval.metrics import TaskCompletionMetric
            ...

            instrument_agentcore()

            agent = Agent(model="amazon.nova-lite-v1:0")

            for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
                task = asyncio.create_task(agent.invoke_async(golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="agentcore_agent.py"
            from strands import Agent
            from deepeval.evaluate import AsyncConfig
            from deepeval.integrations.agentcore import instrument_agentcore
            from deepeval.metrics import TaskCompletionMetric
            ...

            instrument_agentcore()

            agent = Agent(model="amazon.nova-lite-v1:0")

            for golden in dataset.evals_iterator(
                metrics=[TaskCompletionMetric()],
                async_config=AsyncConfig(run_async=False),
            ):
                agent(golden.input)
            ```

        <!-- -->

        전체 기능(`BedrockAgentCoreApp` 진입점 패턴 포함)은 [AgentCore 통합](https://deepeval.com/integrations/frameworks/agentcore)을 참고하세요.

    === "Strands"

        Strands 에이전트를 호출하기 전에 `instrument_strands()`를 호출합니다(AgentCore에서 호스팅되는 Strands에는 AgentCore 탭을 대신 사용하세요).

        <!-- -->

        === "Async"

            ```python title="strands_agent.py"
            import asyncio
            from strands import Agent
            from strands.models.openai import OpenAIModel
            from deepeval.integrations.strands import instrument_strands
            from deepeval.metrics import TaskCompletionMetric
            ...

            instrument_strands()

            agent = Agent(
                model=OpenAIModel(model_id="gpt-4o-mini"),
                system_prompt="You are a helpful assistant.",
            )

            for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
                task = asyncio.create_task(agent.invoke_async(golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="strands_agent.py"
            from strands import Agent
            from strands.models.openai import OpenAIModel
            from deepeval.evaluate import AsyncConfig
            from deepeval.integrations.strands import instrument_strands
            from deepeval.metrics import TaskCompletionMetric
            ...

            instrument_strands()

            agent = Agent(
                model=OpenAIModel(model_id="gpt-4o-mini"),
                system_prompt="You are a helpful assistant.",
            )

            for golden in dataset.evals_iterator(
                metrics=[TaskCompletionMetric()],
                async_config=AsyncConfig(run_async=False),
            ):
                agent(golden.input)
            ```

        <!-- -->

        전체 기능은 [Strands 통합](https://deepeval.com/integrations/frameworks/strands)을 참고하세요.

    === "Anthropic"

        `from anthropic import Anthropic`을 `from deepeval.anthropic import Anthropic`(또는 `AsyncAnthropic`)으로 그대로 바꿉니다. LLM 호출이 추적이 되도록 호출을 `with trace():`로 감싸세요.

        <!-- -->

        === "Async"

            ```python title="anthropic_app.py"
            import asyncio
            from deepeval.anthropic import AsyncAnthropic
            from deepeval.tracing import trace
            from deepeval.metrics import TaskCompletionMetric
            ...

            client = AsyncAnthropic()

            async def call_claude(prompt: str):
                with trace():
                    return await client.messages.create(
                        model="claude-sonnet-4-5",
                        max_tokens=1024,
                        messages=[{"role": "user", "content": prompt}],
                    )

            for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
                task = asyncio.create_task(call_claude(golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="anthropic_app.py"
            from deepeval.anthropic import Anthropic
            from deepeval.tracing import trace
            from deepeval.evaluate import AsyncConfig
            from deepeval.metrics import TaskCompletionMetric
            ...

            client = Anthropic()

            for golden in dataset.evals_iterator(
                metrics=[TaskCompletionMetric()],
                async_config=AsyncConfig(run_async=False),
            ):
                with trace():
                    client.messages.create(
                        model="claude-sonnet-4-5",
                        max_tokens=1024,
                        messages=[{"role": "user", "content": golden.input}],
                    )
            ```

        <!-- -->

        스트리밍과 도구 사용은 [Anthropic 통합](../integrations/frameworks/anthropic.md)을 참고하세요.

    === "LlamaIndex"

        LlamaIndex의 계측 디스패처에 `deepeval`의 이벤트 핸들러를 등록합니다. `agent.run(...)`은 비동기 전용이므로 동기 변형은 `asyncio.run(...)`을 사용합니다.

        <!-- -->

        === "Async"

            ```python title="llamaindex_agent.py"
            import asyncio
            from llama_index.llms.openai import OpenAI
            from llama_index.core.agent import FunctionAgent
            import llama_index.core.instrumentation as instrument
            from deepeval.integrations.llama_index import instrument_llama_index
            from deepeval.metrics import TaskCompletionMetric
            ...

            instrument_llama_index(instrument.get_dispatcher())

            def multiply(a: float, b: float) -> float:
                return a * b

            agent = FunctionAgent(
                tools=[multiply],
                llm=OpenAI(model="gpt-4o-mini"),
                system_prompt="You are a helpful calculator.",
            )

            for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
                task = asyncio.create_task(agent.run(golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="llamaindex_agent.py"
            import asyncio
            from llama_index.llms.openai import OpenAI
            from llama_index.core.agent import FunctionAgent
            import llama_index.core.instrumentation as instrument
            from deepeval.evaluate import AsyncConfig
            from deepeval.integrations.llama_index import instrument_llama_index
            from deepeval.metrics import TaskCompletionMetric
            ...

            instrument_llama_index(instrument.get_dispatcher())

            def multiply(a: float, b: float) -> float:
                return a * b

            agent = FunctionAgent(
                tools=[multiply],
                llm=OpenAI(model="gpt-4o-mini"),
                system_prompt="You are a helpful calculator.",
            )

            for golden in dataset.evals_iterator(
                metrics=[TaskCompletionMetric()],
                async_config=AsyncConfig(run_async=False),
            ):
                asyncio.run(agent.run(golden.input))
            ```

        <!-- -->

        전체 기능은 [LlamaIndex 통합](https://deepeval.com/integrations/frameworks/llamaindex)을 참고하세요.

    === "OpenAI Agents"

        `DeepEvalTracingProcessor`를 한 번 등록한 다음, `deepeval`의 `Agent`와 `function_tool` 심(shim)으로 에이전트를 만듭니다.

        <!-- -->

        === "Async"

            ```python title="openai_agents_app.py"
            import asyncio
            from agents import Runner, add_trace_processor
            from deepeval.openai_agents import Agent, DeepEvalTracingProcessor, function_tool
            from deepeval.metrics import TaskCompletionMetric
            ...

            add_trace_processor(DeepEvalTracingProcessor())

            @function_tool
            def get_weather(city: str) -> str:
                return f"It's always sunny in {city}!"

            agent = Agent(
                name="weather_agent",
                instructions="Answer weather questions concisely.",
                tools=[get_weather],
            )

            for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
                task = asyncio.create_task(Runner.run(agent, golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="openai_agents_app.py"
            from agents import Runner, add_trace_processor
            from deepeval.evaluate import AsyncConfig
            from deepeval.openai_agents import Agent, DeepEvalTracingProcessor, function_tool
            from deepeval.metrics import TaskCompletionMetric
            ...

            add_trace_processor(DeepEvalTracingProcessor())

            @function_tool
            def get_weather(city: str) -> str:
                return f"It's always sunny in {city}!"

            agent = Agent(
                name="weather_agent",
                instructions="Answer weather questions concisely.",
                tools=[get_weather],
            )

            for golden in dataset.evals_iterator(
                metrics=[TaskCompletionMetric()],
                async_config=AsyncConfig(run_async=False),
            ):
                Runner.run_sync(agent, golden.input)
            ```

        <!-- -->

        전체 기능은 [OpenAI Agents 통합](../integrations/frameworks/openai-agents.md)을 참고하세요.

    === "Google ADK"

        `LlmAgent`를 만들기 전에 `instrument_google_adk()`를 한 번 호출합니다. ADK의 `runner.run_async(...)`는 비동기 전용이므로 동기 변형은 `asyncio.run(...)`을 사용합니다.

        <!-- -->

        === "Async"

            ```python title="google_adk_agent.py"
            import asyncio
            from google.adk.agents import LlmAgent
            from google.adk.runners import InMemoryRunner
            from google.genai import types
            from deepeval.integrations.google_adk import instrument_google_adk
            from deepeval.metrics import TaskCompletionMetric
            ...

            instrument_google_adk()

            agent = LlmAgent(model="gemini-2.0-flash", name="assistant", instruction="Be concise.")
            runner = InMemoryRunner(agent=agent, app_name="deepeval-quickstart")

            async def run_agent(prompt: str) -> str:
                session = await runner.session_service.create_session(
                    app_name="deepeval-quickstart", user_id="demo-user",
                )
                message = types.Content(role="user", parts=[types.Part(text=prompt)])
                async for event in runner.run_async(
                    user_id="demo-user", session_id=session.id, new_message=message,
                ):
                    if event.is_final_response() and event.content:
                        return "".join(part.text for part in event.content.parts if getattr(part, "text", None))
                return ""

            for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
                task = asyncio.create_task(run_agent(golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="google_adk_agent.py"
            import asyncio
            from google.adk.agents import LlmAgent
            from google.adk.runners import InMemoryRunner
            from google.genai import types
            from deepeval.evaluate import AsyncConfig
            from deepeval.integrations.google_adk import instrument_google_adk
            from deepeval.metrics import TaskCompletionMetric
            ...

            instrument_google_adk()

            agent = LlmAgent(model="gemini-2.0-flash", name="assistant", instruction="Be concise.")
            runner = InMemoryRunner(agent=agent, app_name="deepeval-quickstart")

            async def run_agent(prompt: str) -> str:
                session = await runner.session_service.create_session(
                    app_name="deepeval-quickstart", user_id="demo-user",
                )
                message = types.Content(role="user", parts=[types.Part(text=prompt)])
                async for event in runner.run_async(
                    user_id="demo-user", session_id=session.id, new_message=message,
                ):
                    if event.is_final_response() and event.content:
                        return "".join(part.text for part in event.content.parts if getattr(part, "text", None))
                return ""

            for golden in dataset.evals_iterator(
                metrics=[TaskCompletionMetric()],
                async_config=AsyncConfig(run_async=False),
            ):
                asyncio.run(run_agent(golden.input))
            ```

        <!-- -->

        전체 기능은 [Google ADK 통합](https://deepeval.com/integrations/frameworks/google-adk)을 참고하세요.

    === "CrewAI"

        `instrument_crewai()`를 한 번 호출한 다음, `deepeval`의 `Crew`, `Agent`, `@tool` 심으로 크루를 만듭니다.

        <!-- -->

        === "Async"

            ```python title="crewai_app.py"
            import asyncio
            from crewai import Task
            from deepeval.integrations.crewai import instrument_crewai, Crew, Agent
            from deepeval.metrics import TaskCompletionMetric
            ...

            instrument_crewai()

            tutor = Agent(
                role="Math Tutor",
                goal="Answer math questions accurately and concisely.",
                backstory="An experienced tutor who explains simple math clearly.",
            )
            answer_task = Task(
                description="{question}",
                expected_output="An accurate, concise answer.",
                agent=tutor,
            )
            crew = Crew(agents=[tutor], tasks=[answer_task])

            for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
                task = asyncio.create_task(crew.kickoff_async({"question": golden.input}))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="crewai_app.py"
            from crewai import Task
            from deepeval.evaluate import AsyncConfig
            from deepeval.integrations.crewai import instrument_crewai, Crew, Agent
            from deepeval.metrics import TaskCompletionMetric
            ...

            instrument_crewai()

            tutor = Agent(
                role="Math Tutor",
                goal="Answer math questions accurately and concisely.",
                backstory="An experienced tutor who explains simple math clearly.",
            )
            task = Task(
                description="{question}",
                expected_output="An accurate, concise answer.",
                agent=tutor,
            )
            crew = Crew(agents=[tutor], tasks=[task])

            for golden in dataset.evals_iterator(
                metrics=[TaskCompletionMetric()],
                async_config=AsyncConfig(run_async=False),
            ):
                crew.kickoff({"question": golden.input})
            ```

        <!-- -->

        전체 기능은 [CrewAI 통합](https://deepeval.com/integrations/frameworks/crewai)을 참고하세요.

    <!-- -->

=== "TypeScript"

    `evalsIterator()`는 비동기 전용이므로 고를 수 있는 동기 변형이 없습니다. 골든은 동시에 평가되며 루프가 이를 기다립니다.

    <!-- -->

    === "Manual Instrumentation"

        최상위 함수를 `observe`로 감싸고 `updateCurrentTrace(...)`를 호출해 추적 수준의 테스트 케이스 필드를 설정합니다.

        ```typescript title="main.ts"
        ...

        const myAiAgent = observe({
          type: "agent",
          fn: async (query: string): Promise<string> => {
            const answer = "..."; // await your LLM call here
            updateCurrentTrace({ input: query, output: answer });
            return answer;
          },
        });

        for await (const golden of dataset.evalsIterator({
          metrics: [new TaskCompletionMetric()],
        })) {
          await myAiAgent((golden as Golden).input);
        }
        ```

        `observe`와 `updateCurrentTrace`의 전체 기능은 [추적](evaluation-llm-tracing.md)을 참고하세요.

    === "LangChain"

        `createAgent`로 에이전트를 만든 다음, 루프 안에서 `deepeval`의 `DeepEvalCallbackHandler`를 에이전트의 `invoke` 메서드에 전달합니다.

        ```typescript title="langchain-agent.ts"
        ...

        const agent = createAgent({
          model: "openai:gpt-4o-mini",
          tools: [multiply],
          systemPrompt: "Be concise.",
        });

        const handler = new DeepEvalCallbackHandler({});

        for await (const golden of dataset.evalsIterator({
          metrics: [new TaskCompletionMetric()],
        })) {
          await agent.invoke(
            { messages: [{ role: "user", content: (golden as Golden).input }] },
            { callbacks: [handler] },
          );
        }
        ```

        전체 기능은 [LangChain 통합](../integrations/frameworks/langchain.md)을 참고하세요.

    === "Mastra"

        `Mastra` 인스턴스의 `Observability` 구성에 `DeepEvalExporter`를 등록한 다음, 에이전트로 골든을 실행합니다.

        ```typescript title="mastra-agent.ts"
        ...

        const mastra = new Mastra({
          agents: { weatherAgent },
          observability: new Observability({
            configs: {
              deepeval: {
                serviceName: "weather-app",
                exporters: [new DeepEvalExporter()],
              },
            },
          }),
        });

        for await (const golden of dataset.evalsIterator({
          metrics: [new TaskCompletionMetric()],
        })) {
          await mastra.getAgent("weatherAgent").generate((golden as Golden).input);
        }
        ```

        `evalsIterator()`는 채점하기 전에 익스포터가 마무리되기를 기다리므로 평가 안에서 직접 플러시할 필요가 없습니다. 전체 기능은 [Mastra 통합](https://deepeval.com/integrations/frameworks/mastra)을 참고하세요.

    === "LangGraph"

        `StateGraph`를 연결한 다음, 루프 안에서 같은 `DeepEvalCallbackHandler`를 그 `invoke` 메서드에 전달합니다.

        ```typescript title="langgraph-agent.ts"
        ...

        const graph = new StateGraph(MessagesAnnotation)
          .addNode("chatbot", chatbot)
          .addEdge(START, "chatbot")
          .addEdge("chatbot", END)
          .compile();

        const handler = new DeepEvalCallbackHandler({});

        for await (const golden of dataset.evalsIterator({
          metrics: [new TaskCompletionMetric()],
        })) {
          await graph.invoke(
            { messages: [{ role: "user", content: (golden as Golden).input }] },
            { callbacks: [handler] },
          );
        }
        ```

        전체 기능은 [LangGraph 통합](../integrations/frameworks/langgraph.md)을 참고하세요.

    === "OpenAI"

        이미 생성하고 있는 클라이언트에 `instrumentOpenAI(client)`를 한 번 호출합니다. 그 클라이언트가 하는 모든 완성 또는 응답 호출이 추적 아래의 LLM 스팬이 됩니다.

        ```typescript title="openai-app.ts"
        ...

        const client = new OpenAI();
        instrumentOpenAI(client);

        for await (const golden of dataset.evalsIterator({
          metrics: [new TaskCompletionMetric()],
        })) {
          await client.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [{ role: "user", content: (golden as Golden).input }],
          });
        }
        ```

        전체 기능은 [OpenAI 통합](../integrations/frameworks/openai.md)을 참고하세요.

    === "OpenAI Agents"

        agents SDK에 `DeepEvalTracingProcessor`를 한 번 등록한 다음, 에이전트로 골든을 실행합니다.

        ```typescript title="openai-agents-app.ts"
        ...

        addTraceProcessor(new DeepEvalTracingProcessor());

        const agent = new Agent({
          name: "weatherAgent",
          instructions: "Answer weather questions concisely.",
          model: "gpt-4o-mini",
          tools: [getWeather],
        });

        for await (const golden of dataset.evalsIterator({
          metrics: [new TaskCompletionMetric()],
        })) {
          await run(agent, (golden as Golden).input);
        }
        ```

        전체 기능은 [OpenAI Agents 통합](../integrations/frameworks/openai-agents.md)을 참고하세요.

    === "Vercel AI SDK"

        시작할 때 `configureAiSdkTracing(...)`을 한 번 호출한 다음, 추적하려는 모든 호출의 `telemetry`에서 `@ai-sdk/otel`의 `OpenTelemetry` 통합에 그 추적기를 전달합니다.

        ```typescript title="ai-sdk-agent.ts"
        ...

        const telemetry = {
          integrations: [
            new OpenTelemetry({ tracer: configureAiSdkTracing({ name: "weather-app" }) }),
          ],
        };

        for await (const golden of dataset.evalsIterator({
          metrics: [new TaskCompletionMetric()],
        })) {
          await generateText({
            model: openai("gpt-4o-mini"),
            prompt: (golden as Golden).input,
            telemetry,
          });
        }
        ```

        `isEnabled`와 `tracer`가 없는 호출은 스팬을 전혀 내보내지 않습니다. 전체 기능은 [Vercel AI SDK 통합](https://deepeval.com/integrations/frameworks/ai-sdk)을 참고하세요.

    <!-- -->

그런 다음 파일을 실행합니다.

<!-- -->

=== "Python"

    ```bash
    python main.py
    ```

=== "TypeScript"

    ```bash
    npx tsx main.ts
    ```

<!-- -->

🎉 축하합니다! 평가가 실행되었을 것입니다 ✅ 일어난 일을 간단히 정리하면 다음과 같습니다.

- `evals_iterator()`가 데이터셋을 순회하며 골든마다 추적 하나를 포착했습니다.
- 통합의 어댑터(또는 `@observe`)가 스팬을 만들어(TypeScript에서는 통합(또는 `observe`)이) 에이전트의 내부 단계를 기록했습니다.
- `TaskCompletionMetric`이 에이전트가 끝난 뒤 순서가 있는 전체 추적을 분석했습니다.
- DeepEval이 모든 것을 하나의 테스트 실행으로 집계했습니다.

### 개별 구성 요소 평가하기

궤적 기반 평가는 전체 경로가 효과적이었는지 알려 줍니다. [구성 요소 수준 평가](evaluation-component-level-llm-evals.md)는 같은 추적을 사용해 한 번에 스팬 하나씩 점수를 매기며, 어떤 플래너, 검색기, 도구 호출, LLM 생성, 하위 에이전트가 실패를 일으켰는지 식별하도록 도와줍니다.

![중첩된 에이전트, 검색기, LLM, 도구 스팬의 추적으로, 일부는 자체 LLM 테스트 케이스와 지표에 연결되며 테스트 케이스 필드를 확대해 보여 주는 그림](../../../deepeval/media/diagrams/in-house/evaluation/component-level-evals.webp)

에이전트를 추적하게 되면 진단해야 하는 스팬에만 구성 요소 지표를 연결하세요. 궤적 점수와 구성 요소 점수는 같은 테스트 실행에서 함께 실행할 수 있습니다. 스택별 예제, 하위 에이전트 평가, 검색기 채점, 스팬 사용자 지정은 [구성 요소 수준 안내서](evaluation-component-level-llm-evals.md)를 참고하세요.

테스트 스위트 안에서 궤적 평가를 실행하려면 어서션에서 추적되는 에이전트를 호출하고 궤적 지표를 전달하세요. 스팬에 연결된 구성 요소 지표도 같은 테스트 중에 실행됩니다.

<!-- -->

=== "Python"

    ```python title="test_agent.py"
    from deepeval.metrics import TaskCompletionMetric
    from deepeval.dataset import Golden
    from deepeval import assert_test
    from agent import my_agent
    import pytest

    goldens = [Golden(input="Plan a three-day trip to Paris")]

    @pytest.mark.parametrize("golden", goldens)
    def test_agent(golden: Golden):
        my_agent(golden.input)
        assert_test(golden=golden, metrics=[TaskCompletionMetric()])
    ```

=== "TypeScript"

    ```typescript title="agent.test.ts"
    import { TaskCompletionMetric } from "deepeval/metrics";
    import { Golden } from "deepeval/dataset";
    import { myAgent } from "./agent";
    import { expect, it } from "vitest";
    import "deepeval/vitest";

    const goldens = [new Golden({ input: "Plan a three-day trip to Paris" })];

    it.each(goldens)("completes the agent trajectory #%$", async (golden) => {
      await expect(golden).toPass([new TaskCompletionMetric()], {
        task: (g) => myAgent(g.input),
      });
    });
    ```

<!-- -->

어느 쪽이든 다른 테스트 파일과 마찬가지로 `deepeval test run`으로 실행합니다.

!!! tip "Tip"
    모든 `evals_iterator()` 실행은 디스크에 스냅샷으로 저장되므로, 인수 없이 `deepeval inspect`를 실행하면 궤적 점수, 스팬별 점수, 지표 이유가 있는 추적 트리 TUI에서 열 수 있습니다. 자세한 내용은 [`deepeval inspect` 레퍼런스](command-line-interface.md#inspect)를 참고하세요.

    ![왼쪽에는 에이전트 추적의 스팬 트리, 오른쪽에는 오케스트레이터의 Task Completion 점수와 이유가 표시된 deepeval inspect TUI](../../../deepeval/media/screenshots/deepeval/inspect-trace-tree.webp)

## 운영 추적 평가하기

위의 테스트는 무엇을 테스트해야 할지 알고 있던 것을 다룹니다. 앱이 서비스되기 시작하면 같은 추적을 [Confident AI](https://www.confident-ai.com/products/llm-observability)로 보낼 수 있습니다. Confident AI는 **운영 환경의 추적, 스팬, 스레드(대화)**에 평가를 실행하고 실패한 것을 드러내므로, 이를 다음 테스트 케이스로 만들 수 있습니다.

[Confident AI에서 API 키](https://cloud.confident-ai.com)를 받아 CLI에 설정합니다.

```bash
CONFIDENT_API_KEY="confident_us..."
```

✅ 완료했습니다. 이제 AI 에이전트가 만들어 내는 모든 추적이 Confident AI로 전송되고, 실패한 추적이 그곳에 표시됩니다.

`deepeval`의 LLM 추적 구현은 **비침투적**이므로 코드의 어떤 부분에도 영향을 주지 않습니다.

<!-- -->

=== "Trace-Level Evals in Prod"

    추적 수준 평가는 [종단 간 평가](evaluation-end-to-end-llm-evals.md)로 관찰 가능한 결과에 점수를 매기거나, [궤적 기반 평가](evaluation-trajectory-based-llm-evals.md)로 에이전트의 전체 내부 경로를 분석할 수 있습니다.

    [운영 환경의 추적 수준 평가](https://www.confident-ai.com/docs/llm-tracing/introduction): 운영 추적의 전체 결과나 에이전트 궤적에 점수를 매깁니다.

=== "Span (component-level) Evals in Prod"

    스팬은 추적을 이루며, 스팬에 대한 평가는 LLM 앱의 개별 구성 요소를 평가하는 [구성 요소 수준 평가](evaluation-component-level-llm-evals.md)를 나타냅니다.

    [운영 환경의 스팬 수준 평가](https://www.confident-ai.com/docs/llm-tracing/introduction): 각 추적 안의 도구 호출이나 검색 같은 개별 구성 요소를 평가합니다.

=== "Thread (conversation) Evals in Prod"

    스레드는 **하나 이상의 추적**으로 이루어지며, 평가할 멀티턴 상호 작용을 나타냅니다.

    [운영 환경의 스레드(대화) 평가](https://www.confident-ai.com/docs/llm-tracing/introduction): 추적을 스레드로 묶어 전체 대화를 평가합니다.

<!-- -->

## 프레임워크 통합

이미 에이전트 프레임워크로 만들고 있나요? DeepEval 통합은 추적과 스팬을 포착하므로, 최소한의 계측으로 같은 지표를 사용해 전체 궤적과 개별 구성 요소를 평가할 수 있습니다.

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

## 다음 단계

- 반복 가능한 평가 스위트를 만들고 싶다면 핵심 개념을 배우세요.

  - [테스트 케이스](evaluation-test-cases.md)
  - [지표](metrics-introduction.md)
  - [데이터셋](evaluation-datasets.md)

- 시스템에 맞춘 경로를 원한다면 사용 사례별 빠른 시작을 따라 하세요.

  - [AI 에이전트](getting-started-agents.md)
  - [음성 에이전트](evaluation-voice.md)
  - [챗봇](getting-started-chatbots.md)
  - [RAG](getting-started-rag.md)

- 평가 하나를 넘어설 준비가 되면 다른 워크플로를 살펴보세요.

  - [합성 데이터 생성하기](https://deepeval.com/docs/synthesizer-introduction)
  - [대화 시뮬레이션하기](conversation-simulator.md)
  - LangChain, LangGraph, OpenAI, CrewAI 등과의 [통합 사용하기](../integrations/index.md)

이미 운영 중이라면 [Confident AI](https://www.confident-ai.com/products/llm-observability)가 아직 아무도 평가를 작성하지 않은 실패한 운영 추적을 드러내고, 다음 데이터셋을 위한 골든으로 바꿉니다.

## 자주 묻는 질문

??? question "평가가 왜 멈춰 있나요?"
    대부분의 LLM-as-a-judge 지표는 평가 모델을 호출합니다. 공급자가 속도 제한에 걸렸거나, 할당량을 다 썼거나, 응답이 느리면 평가가 멈춘 것처럼 보일 수 있습니다. 모델 공급자 키, 할당량, 네트워크 접근을 확인하세요.

??? question "이 빠른 시작에 Confident AI가 필요한가요?"
    아니요. DeepEval은 로컬에서 실행됩니다. Confident AI는 선택 사항이며, 앱이 운영에 들어간 뒤 실패한 추적을 드러내고 다음 평가로 바꿀 때 등장합니다.

??? question "이 테스트 파일은 어디에 두어야 하나요?"
    테스트 러너가 발견할 수 있는 곳이면 어디든 됩니다. 보통 앱 옆이나 `tests/` 폴더에 둡니다. 그런 다음 `deepeval test run path/to/test_file.py`를 실행하세요.

??? question "OpenAI 외의 모델을 사용할 수 있나요?"
    네. DeepEval은 평가를 위해 여러 모델 공급자와 사용자 지정/로컬 모델을 지원합니다. OpenAI는 많은 예제에서 가장 빠른 기본 경로일 뿐입니다.

??? question "이다음에는 무엇을 읽어야 하나요?"
    에이전트를 평가한다면 추적부터 시작하세요. 반복 가능한 평가 스위트를 만든다면 데이터셋과 지표부터 시작하세요.

<!-- -->

=== "Python"

    ## 전체 예제

    전체 예제는 [GitHub의 여기](https://github.com/confident-ai/deepeval/blob/main/examples/getting_started/test_example.py)에서 볼 수 있습니다.

<!-- -->
