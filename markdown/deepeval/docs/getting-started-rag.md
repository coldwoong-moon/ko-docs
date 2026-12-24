<!-- 원문: https://deepeval.com/docs/getting-started-rag | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# RAG 평가 빠른 시작

RAG QA, 요약기, 고객 지원 챗봇 같은 검색 증강 생성(RAG) 파이프라인과 시스템을 `deepeval`로 평가하는 방법을 배웁니다.

## 개요

RAG 평가는 검색기와 생성기를 별도의 구성 요소로 평가하는 것을 포함합니다. RAG 파이프라인에서는 최종 출력이 LLM에 제공한 컨텍스트만큼만 좋을 수 있기 때문입니다.

**이 5분 빠른 시작에서는 다음 방법을 배웁니다.**

- RAG 파이프라인을 종단 간으로 평가하기
- 검색기와 생성기를 별도의 구성 요소로 테스트하기
- 멀티턴 RAG 평가하기

## 동작 방식

## 설치

<!-- -->

=== "Python"

    ```bash
    pip install -U deepeval[inspect]
    ```

    ??? note "`[inspect]` 하위 모듈이 필요한가요?"

        `[inspect]` 하위 모듈은 선택 사항이며 `deepeval`의 패키지 크기를 부풀릴 수 있으므로, 개발 환경이 아닌 곳에서는 `[inspect]`와 함께 `deepeval`을 설치하지 않는 것을 강력히 권장합니다.

=== "TypeScript"

    ```bash
    npm install --save-dev deepeval
    ```

    ??? note "`inspect`를 위해 추가로 필요한 것이 있나요?"

        아니요. 추적 트리 TUI는 [Ink](https://github.com/vadimdemedes/ink)로 만들어졌으며, 이는 `npm install`이 기본적으로 가져오는 선택적 의존성으로 선언되어 있습니다. `--omit=optional`로 설치했다면 `npm install ink react`로 다시 추가하세요.

<!-- -->

원한다면 `deepeval login`을 실행해 테스트 실행을 Confident AI로도 보낼 수 있습니다.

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

## CI/CD에서 RAG 단위 테스트하기

RAG 평가를 시작하는 가장 빠른 방법은 단위 테스트입니다. `deepeval`은 `assert_test()`와 `deepeval test run` 명령을 통해 `pytest`에 연결되므로, 개발 중에는 로컬에서, 그리고 푸시나 PR마다 실패한 지표가 빌드를 실패시킵니다.

### 데이터셋 만들기

`deepeval`의 [데이터셋](evaluation-datasets.md)은 테스트 시점에 RAG 파이프라인을 호출할 입력인 [`Golden`](evaluation-datasets.md#what-are-goldens)을 저장합니다.

<!-- -->

=== "In Code"

    <!-- -->

    === "Python"

        ```python
        from deepeval.dataset import Golden, EvaluationDataset

        goldens = [
            Golden(input="What is your name?"),
            Golden(input="Choose a number between 1 and 100"),
            # ...
        ]

        dataset = EvaluationDataset(goldens=goldens)
        ```

    === "TypeScript"

        ```typescript

        const goldens = [
          new Golden({ input: "What is your name?" }),
          new Golden({ input: "Choose a number between 1 and 100" }),
          // ...
        ];

        const dataset = new EvaluationDataset({ goldens });
        ```

    <!-- -->

    데이터셋은 이 실행 동안에만 존재하며 푸시하거나 저장하지 않습니다. 빠른 시작과 일회성 평가에 알맞습니다.

=== "Pull from Confident AI"

    코드 한 줄로 Confident AI에서 데이터셋을 가져올 수 있습니다.

    <!-- -->

    === "Python"

        ```python
        from deepeval.dataset import EvaluationDataset

        dataset = EvaluationDataset()
        dataset.pull(alias="My Evals Dataset")
        ```

    === "TypeScript"

        ```typescript

        const dataset = new EvaluationDataset();
        await dataset.pull({ alias: "My Evals Dataset" });
        ```

    <!-- -->

    Confident AI에서는 실패한 운영 추적이 엔지니어, QA, 도메인 전문가, PM 같은 적절한 주석자에게 전달되고, 여기에서 가져오는 데이터셋의 골든이 됩니다. 자세한 내용은 [Confident AI 데이터셋 문서](https://www.confident-ai.com/docs/llm-evaluation/dataset-management/create-goldens)를 참고하세요.

=== "Load from CSV"

    <!-- -->

    === "Python"

        ```python
        from deepeval.dataset import EvaluationDataset

        dataset = EvaluationDataset()
        dataset.add_goldens_from_csv_file(
            file_path="example.csv",
            input_col_name="query",
        )
        ```

    === "TypeScript"

        ```typescript

        const dataset = new EvaluationDataset();
        await dataset.addGoldensFromCSV({
          filePath: "example.csv",
          keys: { input: "query" },
        });
        ```

        열 이름은 기본적으로 `deepeval` 자체의 이름을 사용하므로, `keys`에는 다른 것만 지정하면 됩니다.

    <!-- -->

    `context`와 `tools_called` 열을 불러오거나 모든 열의 이름을 바꾸는 등 고급 옵션은 [데이터셋 불러오기](evaluation-datasets.md#load-dataset)를 참고하세요.

=== "Load from JSON"

    <!-- -->

    === "Python"

        ```python
        from deepeval.dataset import EvaluationDataset

        dataset = EvaluationDataset()
        dataset.add_goldens_from_json_file(
            file_path="example.json",
            input_key_name="query",
        )
        ```

    === "TypeScript"

        ```typescript

        const dataset = new EvaluationDataset();
        await dataset.addGoldensFromJSON({
          filePath: "example.json",
          keys: { input: "query" },
        });
        ```

    <!-- -->

    `context`와 `tools_called` 키를 불러오거나 `.jsonl` 파일에서 골든을 한 줄씩 읽는 등 고급 옵션은 [데이터셋 불러오기](evaluation-datasets.md#load-dataset)를 참고하세요.

<!-- -->

!!! note "Note"
    `EvaluationDataset`은 단일 턴 골든이나 멀티턴 골든 중 하나만 담으며, 둘을 함께 담지 않습니다. 둘을 섞은 파일은 오류를 일으킵니다.

### 테스트 파일 작성하기

RAG 파이프라인의 코드를 수정할 수 있는지에 따라 고르세요.

- **추적 없이**: 배포되었거나 블랙박스인 시스템을 테스트하는 경우입니다(예: QA 엔지니어로서). 파이프라인의 출력으로 `LLMTestCase`를 직접 만드세요.
- **추적 사용**: 코드를 소유한 경우입니다. 한 번 계측하면 `deepeval`이 추적에서 테스트 케이스를 자동으로 만들며, 테스트 케이스마다 전체 추적이 있습니다.

<!-- -->

=== "Without Tracing"

    <!-- -->

    === "Python"

        ```python title="test_rag.py"
        import pytest
        from deepeval import assert_test
        from deepeval.dataset import Golden
        from deepeval.test_case import LLMTestCase
        from deepeval.metrics import AnswerRelevancyMetric, FaithfulnessMetric
        from your_app import rag_pipeline  # returns (answer, retrieved_chunks)

        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_rag(golden: Golden):
            answer, retrieved_chunks = rag_pipeline(golden.input)
            test_case = LLMTestCase(
                input=golden.input,
                actual_output=answer,
                retrieval_context=retrieved_chunks,
            )
            assert_test(test_case=test_case, metrics=[AnswerRelevancyMetric(), FaithfulnessMetric()])
        ```

    === "TypeScript"

        ```typescript title="rag.test.ts"
        import { it, expect } from "vitest";
        import { AnswerRelevancyMetric, FaithfulnessMetric } from "deepeval/metrics";
        import { LLMTestCase } from "deepeval/test-case";
        import { Golden } from "deepeval/dataset";
        import { ragPipeline } from "./your-app"; // returns { answer, retrievedChunks }
        import "deepeval/vitest";

        it.each(dataset.goldens as Golden[])(
          "answers grounded in what it retrieved #%$",
          async (golden) => {
            const { answer, retrievedChunks } = await ragPipeline(golden.input);
            const testCase = new LLMTestCase({
              input: golden.input,
              actualOutput: answer,
              retrievalContext: retrievedChunks,
            });
            await expect(testCase).toPass([
              new AnswerRelevancyMetric(),
              new FaithfulnessMetric(),
            ]);
          },
        );
        ```

    <!-- -->

    `retrieval_context`는 매우 중요합니다. `FaithfulnessMetric` 같은 RAG 지표는 평가 시점에 검색된 청크를 기준으로 평가합니다.

=== "With Tracing"

    <!-- -->

    === "Python"

        ```python title="test_rag.py"
        import pytest
        from deepeval import assert_test
        from deepeval.dataset import Golden
        from deepeval.tracing import observe, update_current_trace
        from deepeval.metrics import AnswerRelevancyMetric, FaithfulnessMetric

        @observe()
        def rag_pipeline(query: str) -> str:
            chunks = retrieve(query)  # your retrieval logic, @observe optional
            answer = generate(query, chunks)  # your LLM call, @observe optional
            update_current_trace(input=query, output=answer, retrieval_context=chunks)
            return answer

        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_rag(golden: Golden):
            rag_pipeline(golden.input)
            assert_test(golden=golden, metrics=[AnswerRelevancyMetric(), FaithfulnessMetric()])
        ```

        `assert_test()`에는 골든만 필요합니다. 테스트 케이스는 포착된 추적에서 만들어집니다. 같은 설정으로 아래의 [검색기 및 생성기 평가](#evaluate-retriever--generator)도 할 수 있습니다.

    === "TypeScript"

        ```typescript title="rag.test.ts"
        import { it, expect } from "vitest";
        import { AnswerRelevancyMetric, FaithfulnessMetric } from "deepeval/metrics";
        import { observe, updateCurrentTrace } from "deepeval/tracing";
        import { Golden } from "deepeval/dataset";
        import "deepeval/vitest";

        const ragPipeline = observe({
          fn: async (query: string): Promise<string> => {
            const chunks = await retrieve(query); // your retrieval logic, observe optional
            const answer = await generate(query, chunks); // your LLM call, observe optional
            updateCurrentTrace({
              input: query,
              output: answer,
              retrievalContext: chunks,
            });
            return answer;
          },
        });

        it.each(dataset.goldens as Golden[])(
          "answers grounded in what it retrieved #%$",
          async (golden) => {
            await ragPipeline(golden.input);
            await expect(golden).toPass([
              new AnswerRelevancyMetric(),
              new FaithfulnessMetric(),
            ]);
          },
        );
        ```

        `toPass()`에는 골든만 필요합니다. 테스트 케이스는 포착된 추적에서 만들어집니다. 같은 설정으로 아래의 [검색기 및 생성기 평가](#evaluate-retriever--generator)도 할 수 있습니다.

    <!-- -->

### 테스트 파일 실행하기

<!-- -->

=== "Python"

    ```bash
    deepeval test run test_rag.py
    ```

=== "TypeScript"

    ```bash
    npx deepeval test run rag.test.ts
    ```

<!-- -->

- 이 명령을 `.yml`에 넣어 푸시나 PR마다 실행하세요. 전체 파이프라인 예제는 [CI/CD에서 단위 테스트하기](evaluation-unit-testing-in-ci-cd.md#yaml-file-for-cicd-evals)를 참고하세요.
- 테스트 실행은 로컬에 저장됩니다. `deepeval inspect`는 스팬별 점수와 지표 이유가 있는 추적 트리 TUI에서 이를 엽니다.

## `evaluate()`로 RAG 평가하기

`pytest`보다 스크립트나 노트북을 선호하나요? `evaluate()`는 `assert_test()`와 같은 엔진을 함수 호출로 제공합니다. 테스트 케이스를 직접 만들기 때문에 RAG 파이프라인을 **전혀 계측할 필요가 없습니다**. 배포된 블랙박스 시스템을 평가하기에 이상적입니다.

<!-- -->

=== "Python"

    ```python title="main.py"
    from deepeval import evaluate
    from deepeval.test_case import LLMTestCase
    from deepeval.metrics import AnswerRelevancyMetric, FaithfulnessMetric
    from your_app import rag_pipeline  # returns (answer, retrieved_chunks)
    ...

    test_cases = []
    for golden in dataset.goldens:
        answer, retrieved_chunks = rag_pipeline(golden.input)
        test_cases.append(
            LLMTestCase(
                input=golden.input,
                actual_output=answer,
                retrieval_context=retrieved_chunks,
            )
        )

    evaluate(test_cases=test_cases, metrics=[AnswerRelevancyMetric(), FaithfulnessMetric()])
    ```

=== "TypeScript"

    ```typescript title="main.ts"
    import { AnswerRelevancyMetric, FaithfulnessMetric } from "deepeval/metrics";
    import { LLMTestCase } from "deepeval/test-case";
    import { Golden } from "deepeval/dataset";
    import { ragPipeline } from "./your-app"; // returns { answer, retrievedChunks }
    import { evaluate } from "deepeval";
    ...

    const testCases: LLMTestCase[] = [];
    for (const golden of dataset.goldens as Golden[]) {
      const { answer, retrievedChunks } = await ragPipeline(golden.input);
      testCases.push(
        new LLMTestCase({
          input: golden.input,
          actualOutput: answer,
          retrievalContext: retrievedChunks,
        }),
      );
    }

    await evaluate(testCases, [
      new AnswerRelevancyMetric(),
      new FaithfulnessMetric(),
    ]);
    ```

<!-- -->

✅ 완료했습니다. 각 테스트 케이스는 모든 지표로 점수가 매겨지고, 결과는 이 시점의 RAG 파이프라인 품질에 대한 스냅샷인 테스트 실행으로 모입니다.

??? note "어떤 RAG 지표를 사용해야 하나요?"

    `deepeval`은 5개의 RAG 지표를 제공합니다. 생성기에 초점을 맞춘 지표는 다음과 같습니다.

    - [답변 관련성(Answer Relevancy)](metrics-answer-relevancy.md)
    - [충실성(Faithfulness)](metrics-faithfulness.md)

    검색기에 초점을 맞춘 지표는 다음과 같습니다.

    - [컨텍스트 관련성(Contextual Relevancy)](metrics-contextual-relevancy.md)
    - [컨텍스트 정밀도(Contextual Precision)](metrics-contextual-precision.md)
    - [컨텍스트 재현율(Contextual Recall)](metrics-contextual-recall.md)

    컨텍스트 정밀도와 재현율에는 테스트 케이스의 `expected_output`도 필요합니다. 고르는 방법은 [RAG 평가 안내서](../guides/guides-rag-evaluation.md)를 참고하세요.

## 검색기와 생성기 평가하기

종단 간 점수 하나로는 나쁜 답변이 나쁜 검색에서 왔는지 나쁜 생성에서 왔는지 알 수 없습니다. 코드를 소유하고 있다면 파이프라인의 구성 요소를 추적하고 지표를 직접 연결하세요.

<!-- -->

=== "Python"

    ```python title="main.py"
    from deepeval.dataset import EvaluationDataset, Golden
    from deepeval.tracing import observe, update_current_span
    from deepeval.metrics import ContextualRelevancyMetric, AnswerRelevancyMetric

    @observe(metrics=[ContextualRelevancyMetric()])
    def retriever(query: str) -> list[str]:
        chunks = ["..."]  # your retrieval logic here
        update_current_span(input=query, retrieval_context=chunks)
        return chunks

    @observe(metrics=[AnswerRelevancyMetric()])
    def generator(query: str, chunks: list[str]) -> str:
        answer = "..."  # your LLM call here
        update_current_span(input=query, output=answer)
        return answer

    @observe()
    def rag_pipeline(query: str) -> str:
        chunks = retriever(query)
        return generator(query, chunks)

    dataset = EvaluationDataset(goldens=[Golden(input="How do I reset my password?")])

    for golden in dataset.evals_iterator():
        rag_pipeline(golden.input)
    ```

=== "TypeScript"

    ```typescript title="main.ts"
    import {
      AnswerRelevancyMetric,
      ContextualRelevancyMetric,
    } from "deepeval/metrics";
    import { observe, updateCurrentSpan } from "deepeval/tracing";
    import { EvaluationDataset, Golden } from "deepeval/dataset";

    const retriever = observe({
      type: "retriever",
      metrics: [new ContextualRelevancyMetric()],
      fn: async (query: string): Promise<string[]> => {
        const chunks = ["..."]; // your retrieval logic here
        updateCurrentSpan({ input: query, retrievalContext: chunks });
        return chunks;
      },
    });

    const generator = observe({
      type: "llm",
      metrics: [new AnswerRelevancyMetric()],
      fn: async (query: string, chunks: string[]): Promise<string> => {
        const answer = "..."; // your LLM call here
        updateCurrentSpan({ input: query, output: answer });
        return answer;
      },
    });

    const ragPipeline = observe({
      fn: async (query: string): Promise<string> => {
        const chunks = await retriever(query);
        return generator(query, chunks);
      },
    });

    const dataset = new EvaluationDataset({
      goldens: [new Golden({ input: "How do I reset my password?" })],
    });

    for await (const golden of dataset.evalsIterator()) {
      await ragPipeline((golden as Golden).input);
    }
    ```

<!-- -->

✅ 완료했습니다. 평범한 루프면 충분합니다.

- **검색기 스팬**: `retrieval_context`를 기준으로 `ContextualRelevancyMetric` 같은 검색기 지표로 점수를 매깁니다.
- **생성기 스팬**: `actual_output`을 기준으로 `AnswerRelevancyMetric` 같은 생성기 지표로 점수를 매깁니다.
- **종단 간 평가도 원하나요?** `evals_iterator()`에 `metrics=[...]`를 전달하세요. 추적 점수와 스팬 점수가 하나의 테스트 실행에 공존합니다.
- **CI/CD에서 사용하나요?** 루프를 `pytest` 테스트 안의 `assert_test(golden=golden)`으로 바꾸세요. 지표는 스팬에 그대로 남습니다.

프레임워크 통합을 포함한 전체 기능은 [구성 요소 수준 평가](evaluation-component-level-llm-evals.md)를 참고하세요.

## 멀티턴 RAG 평가하기

고객 지원 봇처럼 RAG에 의존하는 챗봇에서는 평가 단위가 전체 대화이며, 각 어시스턴트 턴은 자체 `retrieval_context`를 지닙니다.

### 데이터셋 만들기

멀티턴 데이터셋은 미리 작성된 턴이 아니라 시뮬레이션할 시나리오인 [`ConversationalGolden`](evaluation-datasets.md)을 저장합니다.

<!-- -->

=== "In Code"

    <!-- -->

    === "Python"

        ```python
        from deepeval.dataset import ConversationalGolden, EvaluationDataset, Persona

        goldens = [
            ConversationalGolden(
                scenario="Andy Byron wants to purchase a VIP ticket to a Coldplay concert.",
                expected_outcome="Successful purchase of a ticket.",
                persona=Persona(characteristics="Andy Byron is the CEO of Astronomer."),
            ),
            # ...
        ]

        dataset = EvaluationDataset(goldens=goldens)
        ```

    === "TypeScript"

        ```typescript
        import {
          ConversationalGolden,
          EvaluationDataset,
          Persona,
        } from "deepeval/dataset";

        const goldens = [
          new ConversationalGolden({
            scenario:
              "Andy Byron wants to purchase a VIP ticket to a Coldplay concert.",
            expectedOutcome: "Successful purchase of a ticket.",
            persona: new Persona({
              characteristics: "Andy Byron is the CEO of Astronomer.",
            }),
          }),
          // ...
        ];

        const dataset = new EvaluationDataset({ goldens });
        ```

    <!-- -->

    멀티턴 골든은 미리 작성된 턴이 아니라 시뮬레이션할 시나리오를 설명합니다.

=== "Pull from Confident AI"

    코드 한 줄로 Confident AI에서 데이터셋을 가져올 수 있습니다.

    <!-- -->

    === "Python"

        ```python
        from deepeval.dataset import EvaluationDataset

        dataset = EvaluationDataset()
        dataset.pull(alias="My Multi-Turn Dataset")
        ```

    === "TypeScript"

        ```typescript

        const dataset = new EvaluationDataset();
        await dataset.pull({ alias: "My Multi-Turn Dataset" });
        ```

    <!-- -->

    Confident AI에서는 실패한 운영 추적이 엔지니어, QA, 도메인 전문가, PM 같은 적절한 주석자에게 전달되고, 여기에서 가져오는 데이터셋의 골든이 됩니다. 자세한 내용은 [Confident AI 데이터셋 문서](https://www.confident-ai.com/docs/llm-evaluation/dataset-management/create-goldens)를 참고하세요.

=== "Load from CSV"

    <!-- -->

    === "Python"

        ```python
        from deepeval.dataset import EvaluationDataset

        dataset = EvaluationDataset()
        dataset.add_goldens_from_csv_file(
            file_path="conversations.csv",
            scenario_col_name="scenario",
            expected_outcome_col_name="expected_outcome",
            user_description_col_name="user_description",
        )
        ```

    === "TypeScript"

        ```typescript

        const dataset = new EvaluationDataset();
        await dataset.addGoldensFromCSV({ filePath: "conversations.csv" });
        ```

        `scenario` 열이 있는 행은 `ConversationalGolden`이 되므로, 열이 이미 `deepeval`의 이름을 사용한다면 `keys`를 재정의할 필요가 없습니다.

    <!-- -->

    `turns`와 `context` 열을 불러오거나 모든 열의 이름을 바꾸는 등 고급 옵션은 [데이터셋 불러오기](evaluation-datasets.md#load-dataset)를 참고하세요.

=== "Load from JSON"

    <!-- -->

    === "Python"

        ```python
        from deepeval.dataset import EvaluationDataset

        dataset = EvaluationDataset()
        dataset.add_goldens_from_json_file(
            file_path="conversations.json",
            scenario_key_name="scenario",
            expected_outcome_key_name="expected_outcome",
            persona_key_name="persona",
        )
        ```

    === "TypeScript"

        ```typescript

        const dataset = new EvaluationDataset();
        await dataset.addGoldensFromJSON({ filePath: "conversations.json" });
        ```

    <!-- -->

    `turns`와 `context` 키를 불러오거나 `.jsonl` 파일에서 골든을 한 줄씩 읽는 등 고급 옵션은 [데이터셋 불러오기](evaluation-datasets.md#load-dataset)를 참고하세요.

<!-- -->

!!! note "Note"
    `EvaluationDataset`은 단일 턴 골든이나 멀티턴 골든 중 하나만 담으며, 둘을 함께 담지 않습니다. 둘을 섞은 파일은 오류를 일으킵니다.

### 대화 시뮬레이션하기

각 응답을 **`retrieval_context`를 포함한** `Turn`으로 반환하는 `model_callback`으로 RAG 챗봇을 감싼 다음, `ConversationSimulator`가 대화를 생성하게 합니다.

<!-- -->

=== "Python"

    ```python title="main.py"
    from typing import List
    from deepeval.test_case import Turn
    from deepeval.simulator import ConversationSimulator

    async def model_callback(input: str, turns: List[Turn], thread_id: str) -> Turn:
        # Replace with your RAG chatbot; returns (answer, retrieved_chunks)
        answer, retrieved_chunks = await your_rag_chatbot(input, turns, thread_id)
        return Turn(role="assistant", content=answer, retrieval_context=retrieved_chunks)

    simulator = ConversationSimulator(model_callback=model_callback)
    test_cases = simulator.simulate(
        conversational_goldens=dataset.goldens,
        max_user_simulations=10,
    )
    ```

=== "TypeScript"

    ```typescript title="main.ts"
    import { ConversationalGolden } from "deepeval/dataset";
    import { ConversationSimulator } from "deepeval";
    import { Turn } from "deepeval/test-case";

    const simulator = new ConversationSimulator({
      modelCallback: async ({ input, turns, threadId }): Promise<Turn> => {
        // Replace with your RAG chatbot; returns { answer, retrievedChunks }
        const { answer, retrievedChunks } = await yourRagChatbot(
          input,
          turns,
          threadId,
        );
        return new Turn({
          role: "assistant",
          content: answer,
          retrievalContext: retrievedChunks,
        });
      },
    });

    const testCases = await simulator.simulate({
      conversationalGoldens: dataset.goldens as ConversationalGolden[],
      maxUserSimulations: 10,
    });
    ```

<!-- -->

각 어시스턴트 턴의 `retrieval_context`가 있어야 RAG 지표가 턴별로 근거를 확인할 수 있습니다.

### 평가 실행하기

멀티턴 RAG 지표로 시뮬레이션된 대화에 점수를 매깁니다.

<!-- -->

=== "Python"

    ```python title="main.py"
    from deepeval import evaluate
    from deepeval.metrics import TurnFaithfulnessMetric, TurnContextualRelevancyMetric
    ...

    evaluate(test_cases=test_cases, metrics=[TurnFaithfulnessMetric(), TurnContextualRelevancyMetric()])
    ```

=== "TypeScript"

    ```typescript title="main.ts"
    import {
      TurnContextualRelevancyMetric,
      TurnFaithfulnessMetric,
    } from "deepeval/metrics";
    import { evaluate } from "deepeval";
    ...

    await evaluate(testCases, [
      new TurnFaithfulnessMetric(),
      new TurnContextualRelevancyMetric(),
    ]);
    ```

<!-- -->

✅ 완료했습니다. 각 어시스턴트 턴은 검색한 청크를 기준으로 평가됩니다.

- `TurnFaithfulnessMetric`: 각 응답이 `retrieval_context`에 계속 근거하나요?
- `TurnContextualRelevancyMetric`: 검색된 청크가 대화의 그 시점에 관련 있었나요?
- `TurnRelevancyMetric` 같은 일반 대화형 지표도 추가하세요. 멀티턴의 전체 기능은 [챗봇 빠른 시작](getting-started-chatbots.md)을 참고하세요.

## 다음 단계

첫 RAG 평가를 실행했으니 이제 다음을 해야 합니다.

1. **지표 사용자 지정하기**: 사용 사례에 따라 5개의 [RAG 지표](metrics-introduction.md)를 모두 포함합니다.
2. **데이터셋 준비하기**: 데이터셋이 없다면 시작점으로 [하나를 생성](golden-synthesizer.md)합니다.

운영 환경에서는 [Confident AI](https://www.confident-ai.com/products/llm-observability)가 아직 어떤 평가도 다루지 않는 실패한 추적을 드러내고, 실패 유형으로 묶고, 다음 RAG 평가를 위한 골든으로 바꿉니다.

[운영 환경의 RAG 평가](https://www.confident-ai.com/docs/llm-tracing/introduction): 모든 운영 추적의 검색과 생성에 평가를 실행합니다.
