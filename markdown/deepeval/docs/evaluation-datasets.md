<!-- 원문: https://deepeval.com/docs/evaluation-datasets | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 데이터셋

`deepeval`에서 평가 데이터셋 또는 간단히 데이터셋은 골든의 모음입니다. 골든은 테스트 케이스의 전 단계입니다. 평가 시점에는 먼저 데이터셋의 모든 골든을 테스트 케이스로 변환한 다음 이 테스트 케이스들에 평가를 실행합니다.

## 빠른 요약

`deepeval`에서 데이터셋을 사용해 평가를 실행하는 방식은 두 가지입니다.

1. `deepeval test run` 사용하기
2. `evaluate` 사용하기

제공하는 골든의 유형에 따라 데이터셋은 **단일 턴**이거나 **멀티턴**입니다. 정의상 데이터셋에는 평가에 필요한, LLM이 만들어 낸 모든 정보가 들어 있으므로, 데이터셋을 평가하는 것은 LLM 시스템을 평가하는 것과 정확히 같은 의미입니다.

??? note "평가 데이터셋을 선별하는 모범 사례는 무엇인가요?"

    - **의미 있는 테스트 커버리지 확보하기:** LLM을 제대로 시험하기 위해 다양한 실제 입력, 여러 복잡도 수준, 엣지 케이스를 포함합니다.
    - **초점이 분명하고 정량적인 테스트 케이스:** 너무 넓거나 좁지 않으면서 의미 있는 성능 지표를 가능하게 하는 명확한 범위로 설계합니다.
    - **명확한 목표 정의하기:** 불필요한 파편화를 피하면서 데이터셋을 특정 평가 목표에 맞춥니다.

!!! info "Info"
    아직 `EvaluationDataset`이 없다면, 현재 LLM 출력을 눈으로 직접 확인하는 데 사용하는 프롬프트를 적어 보는 것이 좋은 시작점입니다. 이미 운영 중이라면 [Confident AI](https://www.confident-ai.com/products/llm-observability)가 실패한 운영 추적을 드러내고, 적절한 주석자에게 전달하고, `deepeval`로 가져올 수 있는 골든으로 바꿉니다.

    [Confident AI에서 데이터셋 주석 배우기](https://www.confident-ai.com/docs/dataset-editor/annotate-datasets): 데이터셋 편집기에서 골든을 만들고, 편집하고, 협업합니다.

## 데이터셋 만들기

`deepeval`의 `EvaluationDataset`은 단순히 골든의 모음입니다. 빈 데이터셋을 초기화해 시작할 수 있습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.dataset import EvaluationDataset

    dataset = EvaluationDataset()
    ```

=== "TypeScript"

    ```typescript
    import { EvaluationDataset } from "deepeval/dataset";

    const dataset = new EvaluationDataset();
    ```

<!-- -->

데이터셋은 단일 턴 **또는** 멀티턴일 수 있습니다(둘 다일 수는 없습니다). 초기화할 때 `Golden`의 리스트를 제공하면 단일 턴 데이터셋이 되고, `ConversationalGolden`을 제공하면 멀티턴 데이터셋이 됩니다.

<!-- -->

=== "Single-Turn"

    <!-- -->

    === "Python"

        ```python
        from deepeval.dataset import EvaluationDataset, Golden

        dataset = EvaluationDataset(goldens=[Golden(input="What is your name?")])
        print(dataset._multi_turn) # prints False
        ```

    === "TypeScript"

        ```typescript
        import { EvaluationDataset, Golden } from "deepeval/dataset";

        const dataset = new EvaluationDataset({ goldens: [new Golden({ input: "What is your name?" })] });
        ```

    <!-- -->

=== "Multi-Turn"

    <!-- -->

    === "Python"

        ```python
        from deepeval.dataset import EvaluationDataset, ConversationalGolden

        dataset = EvaluationDataset(
            goldens=[
                ConversationalGolden(
                    scenario="Frustrated user asking for a refund.",
                    expected_outcome="Redirected to a human agent."
                )
            ]
        )
        print(dataset._multi_turn) # prints True
        ```

    === "TypeScript"

        ```typescript
        import { EvaluationDataset, ConversationalGolden } from "deepeval/dataset";

        const dataset = new EvaluationDataset({
          goldens: [
            new ConversationalGolden({
              scenario: "Frustrated user asking for a refund.",
              expectedOutcome: "Redirected to a human agent.",
            }),
          ],
        });
        ```

    <!-- -->

모범 사례를 보장하기 위해 `deepeval`의 데이터셋은 상태를 유지하며 주관이 뚜렷합니다. 즉, `_multi_turn`의 값이 한 번 설정되면 바꿀 수 없습니다. 그러나 초기화한 뒤에도 `add_golden` 메서드를 사용해 언제든 새 골든을 추가할 수 있습니다.

<!-- -->

=== "Single-Turn"

    <!-- -->

    === "Python"

        ```python
        ...

        dataset.add_golden(Golden(input="Nice."))
        ```

    === "TypeScript"

        ```typescript
        // ...

        dataset.addGolden(new Golden({ input: "Nice." }));
        ```

    <!-- -->

=== "Multi-Turn"

    <!-- -->

    === "Python"

        ```python
        ...

        dataset.add_golden(
            ConversationalGolden(
                scenario="User expressing gratitude for redirecting to human.",
                expected_outcome="Appreciates the gratitude."
            )
        )
        ```

    === "TypeScript"

        ```typescript
        // ...

        dataset.addGolden(
          new ConversationalGolden({
            scenario: "User expressing gratitude for redirecting to human.",
            expectedOutcome: "Appreciates the gratitude.",
          })
        );
        ```

    <!-- -->

## 데이터셋에 평가 실행하기

평가는 데이터셋의 테스트 케이스에 실행하며, 테스트 케이스는 평가 시점에 같은 데이터셋의 골든을 사용해 만듭니다.

![골든이 평가 전에 LLM 앱을 거치고 평가 중에 테스트 케이스로 나오는 평가 데이터셋 다이어그램](../../../deepeval/media/diagrams/in-house/datasets/goldens-to-test-cases.webp)

첫 단계는 데이터셋에 골든을 불러오는 것입니다. 이 예제에서는 Confident AI에서 데이터셋을 불러오지만, [아래의 다른 옵션](#load-dataset)도 살펴볼 수 있습니다.

<!-- -->

=== "Python"

    ```python title="main.py"
    from deepeval.dataset import EvaluationDataset

    dataset = EvaluationDataset()
    dataset.pull(alias="My Dataset") # replace with your alias
    print(dataset.goldens) # print to sanity check yourself
    ```

=== "TypeScript"

    ```typescript title="index.ts"
    import { EvaluationDataset } from "deepeval/dataset";

    const dataset = new EvaluationDataset();
    await dataset.pull({ alias: "My Dataset" }); // replace with your alias
    console.log(dataset.goldens); // print to sanity check yourself
    ```

<!-- -->

!!! tip "Tip"
    데이터셋은 가져오는 순간 단일 턴 또는 멀티턴이 됩니다.

데이터셋이 있고 비어 있지 않은 골든 목록이 보이면, 출력을 생성하고 `add_test_case()` 메서드로 테스트 케이스를 **데이터셋에 다시 추가**하기 시작할 수 있습니다.

<!-- -->

=== "Single-Turn"

    <!-- -->

    === "Python"

        ```python title="main.py"
        from deepeval.test_case import LLMTestCase
        ...

        for golden in dataset.goldens:
            test_case = LLMTestCase(
                input=golden.input,
                actual_output=your_llm_app(golden.input) # replace with your LLM app
            )
            dataset.add_test_case(test_case)

        print(dataset.test_cases) # print to santiy check yourself
        ```

    === "TypeScript"

        ```typescript title="index.ts"
        import { LLMTestCase } from "deepeval/test-case";
        // ...

        for (const golden of dataset.goldens) {
          const testCase = new LLMTestCase({
            input: golden.input,
            actualOutput: await yourLlmApp(golden.input), // replace with your LLM app
          });
          dataset.addTestCase(testCase);
        }

        console.log(dataset.testCases); // print to santiy check yourself
        ```

    <!-- -->

    마지막으로 데이터셋의 테스트 케이스 목록에 평가를 실행할 수 있습니다.

    <!-- -->

    === "Unit-Testing In CI/CD"

        <!-- -->

        === "Python"

            ```python title="test_llm_app.py"
            import pytest

            from deepeval.metrics import AnswerRelevancyMetric
            ...

            @pytest.mark.parametrize("test_case", dataset.test_cases)
            def test_llm_app(test_case: LLMTestCase):
                assert_test(test_case=test_case, metrics=[AnswerRelevancyMetric()])
            ```

            그리고 테스트 파일을 실행합니다.

            ```bash
            deepeval test run test_llm_app.py
            ```

            `assert_test`에 대해서는 [이 섹션](evaluation-end-to-end-llm-evals.md#use-deepeval-test-run-in-cicd-pipelines)에서 더 알아볼 수 있습니다.

        === "TypeScript"

            ```typescript title="llm_app.test.ts"
            import { it, expect } from "vitest";
            import { AnswerRelevancyMetric } from "deepeval/metrics";
            import "deepeval/vitest";
            // ...

            it.each(dataset.testCases)("llm app stays relevant #%$", async (testCase) => {
              await expect(testCase).toPass([new AnswerRelevancyMetric()]);
            });
            ```

            그리고 테스트 파일을 실행합니다.

            ```bash
            npx deepeval test run llm_app.test.ts
            ```

            `toPass()`에 대해서는 [이 섹션](evaluation-end-to-end-llm-evals.md#use-deepeval-test-run-in-cicd-pipelines)에서 더 알아볼 수 있습니다.

        <!-- -->

    === "In Scripts"

        <!-- -->

        === "Python"

            ```python title="main.py"
            from deepeval.metrics import AnswerRelevancyMetric
            from deepeval import evaluate
            ...

            evaluate(test_cases=dataset.test_cases, metrics=[AnswerRelevancyMetric()])
            ```

        === "TypeScript"

            ```typescript title="index.ts"
            import { AnswerRelevancyMetric } from "deepeval/metrics";
            import { evaluate } from "deepeval";
            // ...

            await evaluate(dataset.testCases, [new AnswerRelevancyMetric()]);
            ```

        <!-- -->

        그리고 `main.py`를 실행합니다.

        <!-- -->

        === "Python"

            ```bash
            python main.py
            ```

        === "TypeScript"

            ```bash
            npx tsx index.ts
            ```

        <!-- -->

        `evaluate`에 대해서는 [이 섹션](evaluation-end-to-end-llm-evals.md#use-evaluate-in-python-scripts)에서 더 알아볼 수 있습니다.

    <!-- -->

=== "Multi-Turn"

    <!-- -->

    === "Python"

        ```python title="main.py"
        from deepeval.test_case import ConversationalTestCase
        ...

        for golden in dataset.goldens:
            test_case = ConversationalTestCase(
                scenario=golden.scenario,
                turns=generate_turns(golden.scenario) # replace with your method to simulate conversations
            )
            dataset.add_test_case(test_case)

        print(dataset.test_cases) # print to santiy check yourself
        ```

    === "TypeScript"

        ```typescript title="index.ts"
        import { ConversationalTestCase } from "deepeval/test-case";
        // ...

        for (const golden of dataset.goldens) {
          const testCase = new ConversationalTestCase({
            scenario: golden.scenario,
            turns: await generateTurns(golden.scenario), // replace with your method to simulate conversations
          });
          dataset.addTestCase(testCase);
        }

        console.log(dataset.testCases); // print to santiy check yourself
        ```

    <!-- -->

    마지막으로 데이터셋의 테스트 케이스 목록에 평가를 실행할 수 있습니다.

    <!-- -->

    === "Unit-Testing In CI/CD"

        <!-- -->

        === "Python"

            ```python title="test_llm_app.py"
            import pytest

            from deepeval.metrics import ConversationalRelevancyMetric
            ...

            @pytest.mark.parametrize("test_case", dataset.test_cases)
            def test_llm_app(test_case: ConversationalTestCase):
                assert_test(test_case=test_case, metrics=[ConversationalRelevancyMetric()])
            ```

            그리고 테스트 파일을 실행합니다.

            ```bash
            deepeval test run test_llm_app.py
            ```

            `assert_test`에 대해서는 [이 섹션](evaluation-end-to-end-llm-evals.md#use-deepeval-test-run-in-cicd-pipelines)에서 더 알아볼 수 있습니다.

        === "TypeScript"

            ```typescript title="llm_app.test.ts"
            import { it, expect } from "vitest";
            import { TurnRelevancyMetric } from "deepeval/metrics";
            import "deepeval/vitest";
            // ...

            it.each(dataset.testCases)(
              "llm app stays relevant across the conversation #%$",
              async (testCase) => {
                await expect(testCase).toPass([new TurnRelevancyMetric()]);
              },
            );
            ```

            그리고 테스트 파일을 실행합니다.

            ```bash
            npx deepeval test run llm_app.test.ts
            ```

            `toPass()`에 대해서는 [이 섹션](evaluation-end-to-end-llm-evals.md#use-deepeval-test-run-in-cicd-pipelines)에서 더 알아볼 수 있습니다.

        <!-- -->

    === "In Scripts"

        <!-- -->

        === "Python"

            ```python title="main.py"
            from deepeval.metrics import ConversationalRelevancyMetric
            from deepeval import evaluate
            ...

            evaluate(test_cases=dataset.test_cases, metrics=[ConversationalRelevancyMetric()])
            ```

        === "TypeScript"

            ```typescript title="index.ts"
            import { TurnRelevancyMetric } from "deepeval/metrics";
            import { evaluate } from "deepeval";
            // ...

            await evaluate(dataset.testCases, [new TurnRelevancyMetric()]);
            ```

        <!-- -->

        그리고 `main.py`를 실행합니다.

        <!-- -->

        === "Python"

            ```bash
            python main.py
            ```

        === "TypeScript"

            ```bash
            npx tsx index.ts
            ```

        <!-- -->

        `evaluate`에 대해서는 [이 섹션](evaluation-end-to-end-llm-evals.md#use-evaluate-in-python-scripts)에서 더 알아볼 수 있습니다.

    <!-- -->

## 데이터셋 관리하기

데이터셋 관리는 평가 수명 주기의 필수적인 부분입니다. 데이터셋은 로컬에 JSON, CSV, JSONL로 저장하거나, 실패한 운영 추적으로 만든 골든이 직접 작성한 골든과 함께 있는 Confident AI로 푸시할 수 있습니다.

### 데이터셋 저장하기

`deepeval`로 단일 턴과 멀티턴 데이터셋을 모두 저장할 수 있습니다. 단일 턴 데이터셋에는 `Golden`의 리스트가, 멀티턴 데이터셋에는 대신 `ConversationalGolden`이 들어 있습니다.

<!-- -->

=== "Confident AI"

    `push` 메서드를 사용해 데이터셋을 클라우드에 저장할 수 있습니다.

    <!-- -->

    === "Python"

        ```python
        from deepeval.dataset import EvaluationDataset

        dataset = EvaluationDataset(goldens)
        dataset.push(alias="My dataset")
        ```

    === "TypeScript"

        ```typescript
        import { EvaluationDataset } from "deepeval/dataset";

        const dataset = new EvaluationDataset({ goldens });
        await dataset.push({ alias: "My dataset" });
        ```

    <!-- -->

    이렇게 하면 평가 데이터셋의 모든 골든이 Confident AI로 푸시됩니다. 골든이 평가할 준비가 되었는지 확실하지 않다면 대신 `finalized`를 `False`로 설정해야 합니다.

    <!-- -->

    === "Python"

        ```python
        ...

        dataset.push(alias="My dataset", finalized=False)
        ```

    === "TypeScript"

        ```typescript
        // ...

        await dataset.push({ alias: "My dataset", finalized: false });
        ```

    <!-- -->

    즉, 플랫폼에서 직접 완료로 표시하기 전까지는 가져오지 않습니다. 자세한 내용은 Confident AI 문서의 [여기](https://www.confident-ai.com/docs/llm-evaluation/dataset-management/create-goldens)에서 알아볼 수 있습니다.

    !!! tip "Tip"
        멀티턴 데이터셋도 똑같은 방식으로 푸시할 수 있습니다.

=== "Locally as JSON"

    <!-- -->

    === "Python"

        `save_as()` 메서드를 사용해 데이터셋을 로컬 JSON 파일로 저장할 수 있습니다.

        ```python
        from deepeval.dataset import EvaluationDataset

        dataset = EvaluationDataset(goldens)
        dataset.save_as(
            file_type="json",
            directory="./deepeval-test-dataset",
        )
        ```

        `save_as()` 메서드를 호출할 때는 필수 매개변수 **2개**와 선택적 매개변수 **2개**가 있습니다.

        - `file_type`: `"csv"`, `"json"`, `"jsonl"` 중 하나인 문자열이며 `Golden`을 저장할 파일 형식을 지정합니다.
        - `directory`: `Golden`을 저장하려는 디렉터리의 경로를 지정하는 문자열입니다.
        - `file_name`: 데이터셋 파일의 사용자 지정 파일 이름을 지정하는 문자열입니다. 기본값은 현재 시각의 "YYYYMMDD_HHMMSS" 형식입니다.
        - `include_test_cases`: `True`로 설정하면 데이터셋 안의 테스트 케이스도 저장하는 불리언입니다. 기본값은 `False`입니다.

        !!! note "Note"
            기본적으로 `save_as()` 메서드는 `EvaluationDataset` 안의 `Golden`만 파일에 저장합니다. 테스트 케이스도 저장하려면 `include_test_cases`를 `True`로 설정하세요.

    === "TypeScript"

        `saveAs()` 메서드를 사용해 데이터셋을 로컬 JSON 파일로 저장할 수 있습니다.

        ```typescript
        import { EvaluationDataset } from "deepeval/dataset";

        const dataset = new EvaluationDataset({ goldens });
        await dataset.saveAs({
          fileType: "json",
          directory: "./deepeval-test-dataset",
        });
        ```

        `saveAs()` 메서드를 호출할 때는 필수 매개변수 **2개**와 선택적 매개변수 **2개**가 있습니다.

        - `fileType`: `"csv"`, `"json"`, `"jsonl"` 중 하나인 문자열이며 `Golden`을 저장할 파일 형식을 지정합니다.
        - `directory`: `Golden`을 저장하려는 디렉터리의 경로를 지정하는 문자열입니다. 디렉터리가 없으면 만들어집니다.
        - `fileName`: 데이터셋 파일의 사용자 지정 파일 이름을 지정하는 문자열입니다. 기본값은 현재 시각의 "YYYYMMDD_HHMMSS" 형식입니다.
        - `includeTestCases`: `true`로 설정하면 데이터셋 안의 테스트 케이스도 저장하는 불리언입니다. 기본값은 `false`입니다.

        `saveAs()`는 파일을 쓴 전체 경로를 반환합니다.

        !!! note "Note"
            기본적으로 `saveAs()` 메서드는 `EvaluationDataset` 안의 `Golden`만 파일에 저장합니다. 테스트 케이스도 저장하려면 `includeTestCases`를 `true`로 설정하세요.

    <!-- -->

=== "Locally as CSV"

    <!-- -->

    === "Python"

        `save_as()` 메서드를 사용해 데이터셋을 로컬 CSV 파일로 저장할 수 있습니다.

        ```python
        from deepeval.dataset import EvaluationDataset

        dataset = EvaluationDataset(goldens)
        dataset.save_as(
            file_type="csv",
            directory="./deepeval-test-dataset",
        )
        ```

        `save_as()` 메서드를 호출할 때는 필수 매개변수 **2개**와 선택적 매개변수 **2개**가 있습니다.

        - `file_type`: `"csv"`, `"json"`, `"jsonl"` 중 하나인 문자열이며 `Golden`을 저장할 파일 형식을 지정합니다.
        - `directory`: `Golden`을 저장하려는 디렉터리의 경로를 지정하는 문자열입니다.
        - `file_name`: 데이터셋 파일의 사용자 지정 파일 이름을 지정하는 문자열입니다. 기본값은 현재 시각의 "YYYYMMDD_HHMMSS" 형식입니다.
        - `include_test_cases`: `True`로 설정하면 데이터셋 안의 테스트 케이스도 저장하는 불리언입니다. 기본값은 `False`입니다.

        !!! note "Note"
            기본적으로 `save_as()` 메서드는 `EvaluationDataset` 안의 `Golden`만 파일에 저장합니다. 테스트 케이스도 저장하려면 `include_test_cases`를 `True`로 설정하세요.

    === "TypeScript"

        `saveAs()` 메서드를 사용해 데이터셋을 로컬 CSV 파일로 저장할 수 있습니다.

        ```typescript
        import { EvaluationDataset } from "deepeval/dataset";

        const dataset = new EvaluationDataset({ goldens });
        await dataset.saveAs({
          fileType: "csv",
          directory: "./deepeval-test-dataset",
        });
        ```

        `saveAs()` 메서드를 호출할 때는 필수 매개변수 **2개**와 선택적 매개변수 **2개**가 있습니다.

        - `fileType`: `"csv"`, `"json"`, `"jsonl"` 중 하나인 문자열이며 `Golden`을 저장할 파일 형식을 지정합니다.
        - `directory`: `Golden`을 저장하려는 디렉터리의 경로를 지정하는 문자열입니다. 디렉터리가 없으면 만들어집니다.
        - `fileName`: 데이터셋 파일의 사용자 지정 파일 이름을 지정하는 문자열입니다. 기본값은 현재 시각의 "YYYYMMDD_HHMMSS" 형식입니다.
        - `includeTestCases`: `true`로 설정하면 데이터셋 안의 테스트 케이스도 저장하는 불리언입니다. 기본값은 `false`입니다.

        CSV에는 골든 필드마다 열이 하나씩 있으며, `context` 같은 리스트는 `|`로 이어 붙이고 `tools_called` 같은 객체는 JSON으로 씁니다.

        !!! note "Note"
            기본적으로 `saveAs()` 메서드는 `EvaluationDataset` 안의 `Golden`만 파일에 저장합니다. 테스트 케이스도 저장하려면 `includeTestCases`를 `true`로 설정하세요.

    <!-- -->

=== "Locally as JSONL"

    <!-- -->

    === "Python"

        `save_as()` 메서드를 사용해 데이터셋을 로컬 JSONL 파일로 저장할 수 있습니다.

        ```python
        from deepeval.dataset import EvaluationDataset

        dataset = EvaluationDataset(goldens)
        dataset.save_as(
            file_type="jsonl",
            directory="./deepeval-test-dataset",
        )
        ```

        각 줄에 골든이 하나씩 있으므로, 파일에 추가하거나 [`add_goldens_from_jsonl_file()`](#load-dataset)로 다시 스트리밍해 읽어 들이는 비용이 적습니다.

        !!! note "Note"
            기본적으로 `save_as()` 메서드는 `EvaluationDataset` 안의 `Golden`만 파일에 저장합니다. 테스트 케이스도 저장하려면 `include_test_cases`를 `True`로 설정하세요.

    === "TypeScript"

        `saveAs()` 메서드를 사용해 데이터셋을 로컬 JSONL 파일로 저장할 수 있습니다.

        ```typescript
        import { EvaluationDataset } from "deepeval/dataset";

        const dataset = new EvaluationDataset({ goldens });
        await dataset.saveAs({
          fileType: "jsonl",
          directory: "./deepeval-test-dataset",
        });
        ```

        각 줄에 골든이 하나씩 있으므로, 파일에 추가하거나 [`addGoldensFromJSONL()`](#load-dataset)로 다시 스트리밍해 읽어 들이는 비용이 적습니다.

        !!! note "Note"
            기본적으로 `saveAs()` 메서드는 `EvaluationDataset` 안의 `Golden`만 파일에 저장합니다. 테스트 케이스도 저장하려면 `includeTestCases`를 `true`로 설정하세요.

    <!-- -->

### 데이터셋 불러오기

<!-- -->

=== "Python"

    `deepeval`은 JSON, JSONL, CSV, hugging face 데이터셋에 저장된 데이터셋을 테스트 케이스나 골든으로 `EvaluationDataset`에 불러오는 기능을 지원합니다.

=== "TypeScript"

    `deepeval`은 Confident AI에 있거나 JSON, JSONL, CSV 파일에 저장된 데이터셋을 테스트 케이스나 골든으로 `EvaluationDataset`에 불러오는 기능을 지원합니다.

<!-- -->

=== "Confident AI"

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
        import { EvaluationDataset } from "deepeval/dataset";

        const dataset = new EvaluationDataset();
        await dataset.pull({ alias: "My Evals Dataset" });
        ```

    <!-- -->

    Confident AI에서는 실패한 운영 추적이 엔지니어, QA, 도메인 전문가, PM 같은 적절한 주석자에게 전달되고, 여기에서 가져오는 데이터셋의 골든이 됩니다. 자세한 내용은 [Confident AI 데이터셋 문서](https://www.confident-ai.com/docs/llm-evaluation/dataset-management/create-goldens)를 참고하세요.

=== "From JSON"

    <!-- -->

    === "Python"

        `.json` 파일의 `file_path`를 제공해, 다른 곳에서 생성했을 수 있는 기존 `EvaluationDataset`을 **테스트 케이스나 골든으로** 불러올 수 있습니다. `.json` 파일에는 객체의 배열(또는 딕셔너리의 리스트)이 들어 있어야 합니다.

        ```python
        from deepeval.dataset import EvaluationDataset

        dataset = EvaluationDataset()

        # Add goldens from a JSON file
        dataset.add_goldens_from_json_file(
            file_path="example.json",
        ) # file_path is the absolute path to your .json file
        ```

        JSON 파일의 키가 `deepeval`의 관례적인 `Golden`이나 `ConversationalGolden` 매개변수와 다르다면 [함수 매개변수](https://github.com/confident-ai/deepeval/blob/main/deepeval/dataset/dataset.py#L584)에 사용자 지정 키 이름을 제공할 수 있습니다.

        JSON 파일에서 단일 턴 `LLMTestCase`를 데이터셋에 추가할 수도 있습니다.

        ```python
        from deepeval.dataset import EvaluationDataset

        dataset = EvaluationDataset()

        # Add as test cases
        dataset.add_test_cases_from_json_file(
            # file_path is the absolute path to you .json file
            file_path="example.json",
            input_key_name="query",
            actual_output_key_name="actual_output",
            expected_output_key_name="expected_output",
            context_key_name="context",
            retrieval_context_key_name="retrieval_context",
        )
        ```

        !!! info "Info"
            데이터셋을 골든으로 불러오는 것은 평가 시점에 LLM의 `actual_output`을 생성하려는 경우에 특히 유용합니다. 테스트용 데이터를 생성하거나 운영 환경의 과거 데이터를 사용하는 경우가 이에 해당할 수 있습니다.

    === "TypeScript"

        `.json` 파일의 `filePath`를 제공해, 다른 곳에서 생성했을 수 있는 기존 `EvaluationDataset`을 **테스트 케이스나 골든으로** 불러올 수 있습니다. `.json` 파일에는 객체의 배열이 들어 있어야 합니다.

        ```typescript
        import { EvaluationDataset } from "deepeval/dataset";

        const dataset = new EvaluationDataset();

        // Add goldens from a JSON file
        await dataset.addGoldensFromJSON({
          filePath: "example.json", // filePath is the absolute path to your .json file
        });
        ```

        `scenario`가 있는 객체는 `ConversationalGolden`이 되고 그 밖의 모든 것은 `Golden`이 되므로, 단일 파일에 둘을 섞을 수 없습니다. 키는 기본적으로 `deepeval`이 파일에 쓰는 snake_case 이름을 사용하며, 각각의 camelCase 표기도 대체로 받아들입니다. 따라서 어느 SDK로 저장한 데이터셋이든 구성 없이 불러옵니다. 파일이 다른 이름을 사용한다면 다른 키만 재정의하세요.

        ```typescript
        await dataset.addGoldensFromJSON({
          filePath: "example.json",
          keys: { input: "query", expectedOutput: "gold_answer" },
        });
        ```

        JSON 파일에서 단일 턴 `LLMTestCase`를 데이터셋에 추가할 수도 있습니다. 실제 출력이 없으면 테스트 케이스를 평가할 수 없으므로 모든 객체에 입력과 실제 출력이 있어야 합니다.

        ```typescript
        import { EvaluationDataset } from "deepeval/dataset";

        const dataset = new EvaluationDataset();

        // Add as test cases
        await dataset.addTestCasesFromJSON({
          // filePath is the absolute path to your .json file
          filePath: "example.json",
          keys: { input: "query", actualOutput: "response" },
        });
        ```

        !!! info "Info"
            데이터셋을 골든으로 불러오는 것은 평가 시점에 LLM의 `actualOutput`을 생성하려는 경우에 특히 유용합니다. 테스트용 데이터를 생성하거나 운영 환경의 과거 데이터를 사용하는 경우가 이에 해당할 수 있습니다.

    <!-- -->

=== "From JSONL"

    <!-- -->

    === "Python"

        `file_path`를 제공해 `.jsonl` 파일에서 기존 `Golden`이나 `ConversationalGolden`을 불러올 수 있습니다. 각 줄에는 `Golden` 또는 `ConversationalGolden`에 매핑되는 JSON 객체 하나가 들어 있어야 합니다.

        ```python
        from deepeval.dataset import EvaluationDataset

        dataset = EvaluationDataset()

        # Add goldens from a JSONL file
        dataset.add_goldens_from_jsonl_file(
            file_path="example.jsonl",
        ) # file_path is the absolute path to your .jsonl file
        ```

        단일 턴 골든의 각 줄은 다음과 같을 수 있습니다.

        ```json
        {"input": "What is DeepEval?", "expected_output": "An LLM evaluation framework.", "context": ["DeepEval helps evaluate LLM apps."]}
        ```

        멀티턴 골든의 각 줄은 다음과 같을 수 있습니다.

        ```json
        {"scenario": "A user asks for help evaluating an LLM app.", "expected_outcome": "The user understands how to create an evaluation dataset.", "context": ["DeepEval supports evaluation datasets."]}
        ```

        !!! note "Note"
            `EvaluationDataset`은 단일 턴 골든이나 멀티턴 골든 중 하나만 담을 수 있으며, 둘 다 담을 수는 없습니다. JSONL 파일에 `Golden` 행과 `ConversationalGolden` 행이 섞여 있으면 `deepeval`이 오류를 발생시킵니다.

    === "TypeScript"

        `filePath`를 제공해 `.jsonl` 파일에서 기존 `Golden`이나 `ConversationalGolden`을 불러올 수 있습니다. 각 줄에는 `Golden` 또는 `ConversationalGolden`에 매핑되는 JSON 객체 하나가 들어 있어야 합니다.

        ```typescript
        import { EvaluationDataset } from "deepeval/dataset";

        const dataset = new EvaluationDataset();

        // Add goldens from a JSONL file
        await dataset.addGoldensFromJSONL({
          filePath: "example.jsonl", // filePath is the absolute path to your .jsonl file
        });
        ```

        단일 턴 골든의 각 줄은 다음과 같을 수 있습니다.

        ```json
        {"input": "What is DeepEval?", "expected_output": "An LLM evaluation framework.", "context": ["DeepEval helps evaluate LLM apps."]}
        ```

        멀티턴 골든의 각 줄은 다음과 같을 수 있습니다.

        ```json
        {"scenario": "A user asks for help evaluating an LLM app.", "expected_outcome": "The user understands how to create an evaluation dataset.", "context": ["DeepEval supports evaluation datasets."]}
        ```

        빈 줄은 건너뛰고, 파싱되지 않는 줄은 줄 번호와 함께 실패합니다. 배열이 아니라 구분자로 이어진 문자열 하나로 쓴 `context`는 `contextDelimiter`로 나누며, 기본값은 `|`입니다.

        !!! note "Note"
            `EvaluationDataset`은 단일 턴 골든이나 멀티턴 골든 중 하나만 담을 수 있으며, 둘 다 담을 수는 없습니다. JSONL 파일에 `Golden` 행과 `ConversationalGolden` 행이 섞여 있으면 `deepeval`이 오류를 발생시킵니다.

    <!-- -->

=== "From CSV"

    <!-- -->

    === "Python"

        `.csv` 파일의 `file_path`를 제공해 `EvaluationDataset`에 테스트 케이스나 골든을 추가할 수 있습니다. `.csv` 파일에는 열 이름을 통해 `Golden`이나 `ConversationalGolden`에 매핑할 수 있는 행이 들어 있어야 합니다.

        `context` 같은 매개변수는 문자열의 리스트여야 한다는 점을 기억하세요. CSV 파일에서 이는 리스트를 담은 셀을 `context_col_delimiter`로 나눈다는 뜻이며, 기본값은 [`save_as()`](#save-dataset)가 이어 붙일 때 사용하는 것과 같은 구분자인 `|`입니다. 따라서 저장한 데이터셋은 구성 없이 다시 불러올 수 있습니다. 파일이 다른 것을 사용하는 경우에만 제공하세요.

        ```python
        from deepeval.dataset import EvaluationDataset

        dataset = EvaluationDataset()

        # Add goldens
        dataset.add_goldens_from_csv_file(
            file_path="example.csv",
        ) # file_path is the absolute path to you .csv file
        ```

        CSV 파일의 열 이름이 `deepeval`의 관례적인 `Golden`이나 `ConversationalGolden` 매개변수와 다르다면 [함수 매개변수](https://github.com/confident-ai/deepeval/blob/main/deepeval/dataset/dataset.py#L433)에 사용자 지정 열 이름을 제공할 수 있습니다.

        CSV 파일에서 단일 턴 `LLMTestCase`를 데이터셋에 추가할 수도 있습니다.

        ```python
        from deepeval.dataset import EvaluationDataset

        dataset = EvaluationDataset()

        # Add as test cases
        dataset.add_test_cases_from_csv_file(
            # file_path is the absolute path to you .csv file
            file_path="example.csv",
            input_col_name="query",
            actual_output_col_name="actual_output",
            expected_output_col_name="expected_output",
            context_col_name="context",
            context_col_delimiter="|",
            retrieval_context_col_name="retrieval_context",
            retrieval_context_col_delimiter="|"
        )
        ```

        !!! note "Note"
            `expected_output`, `context`, `retrieval_context`, `tools_called`, `expected_tools`는 `LLMTestCase`의 선택적 매개변수이므로, 기존 데이터셋에서 테스트 케이스를 추가할 때도 마찬가지로 **선택적** 매개변수입니다. 파일에 없는 열은 필드를 빈 값이 아니라 `None`으로 남기므로, 그 필드가 필요한 지표는 여전히 누락되었다고 보고합니다.

    === "TypeScript"

        `.csv` 파일의 `filePath`를 제공해 `EvaluationDataset`에 테스트 케이스나 골든을 추가할 수 있습니다. `.csv` 파일에는 열 이름을 통해 `Golden`이나 `ConversationalGolden`에 매핑할 수 있는 행이 들어 있어야 합니다.

        `context` 같은 매개변수는 문자열의 리스트를 담으므로, 리스트를 담은 셀은 `contextDelimiter`로 나눈다는 점을 기억하세요. 기본값은 [`saveAs()`](#save-dataset)가 이어 붙일 때 사용하는 것과 같은 구분자인 `|`이므로, 저장한 데이터셋은 구성 없이 다시 불러올 수 있습니다. 파일이 다른 것을 사용하는 경우에만 전달하세요.

        ```typescript
        import { EvaluationDataset } from "deepeval/dataset";

        const dataset = new EvaluationDataset();

        // Add goldens
        await dataset.addGoldensFromCSV({
          filePath: "example.csv", // filePath is the absolute path to your .csv file
        });
        ```

        열 이름은 기본적으로 `deepeval` 자체의 이름을 사용하므로, 이미 그 이름을 사용하는 파일에는 구성이 필요 없습니다. 다르다면 `keys`를 통해 다른 열만 지정하세요.

        ```typescript
        await dataset.addGoldensFromCSV({
          filePath: "example.csv",
          keys: { input: "query", actualOutput: "response" },
        });
        ```

        `scenario`가 있는 행은 `ConversationalGolden`이 되고, 그 `turns` 셀은 JSON으로 읽습니다. `toolsCalled`, `additionalMetadata`, `customColumnKeyValues` 같은 셀도 JSON으로 읽으며, 이는 [`saveAs()`](#save-dataset)가 쓰는 형태입니다.

        CSV 파일에서 단일 턴 `LLMTestCase`를 데이터셋에 추가할 수도 있습니다.

        ```typescript
        // Add as test cases
        await dataset.addTestCasesFromCSV({
          filePath: "example.csv",
          inputCol: "query",
          actualOutputCol: "response",
          contextCol: "context",
          contextDelimiter: "|",
          retrievalContextCol: "retrieval_context",
          retrievalContextDelimiter: "|",
        });
        ```

        !!! note "Note"
            `expectedOutput`, `context`, `retrievalContext`, `toolsCalled`, `expectedTools`는 `LLMTestCase`의 선택적 매개변수이므로, 기존 데이터셋에서 테스트 케이스를 추가할 때 이 열들도 마찬가지로 **선택 사항**입니다. 파일에 없는 열은 필드를 빈 값이 아니라 설정되지 않은 상태로 남기므로, 그 필드가 필요한 지표는 여전히 누락되었다고 보고합니다.

        !!! note "Note"
            `EvaluationDataset`은 단일 턴 골든이나 멀티턴 골든 중 하나만 담을 수 있으며, 둘 다 담을 수는 없습니다. CSV 파일에 `Golden` 행과 `ConversationalGolden` 행이 섞여 있으면 `deepeval`이 오류를 발생시킵니다.

    <!-- -->

## 데이터셋 생성하기

때로는 바로 사용할 데이터셋이 없을 수 있지만 괜찮습니다. `deepeval`은 단일 턴과 멀티턴 사용 사례 모두를 위한 두 가지 옵션을 제공합니다.

- 단일 턴 골든을 생성하는 `Synthesizer`
- [`ConversationalTestCase`](evaluation-multiturn-test-cases.md#conversational-test-case)의 `turn`을 생성하는 `ConversationSimulator`

### 신시사이저

<!-- -->

=== "Python"

    `deepeval`은 누구나 자신의 컴퓨터에서 로컬로 문서에서 합성 데이터셋을 쉽게 생성할 수 있게 합니다. 미리 준비한 평가 데이터셋이 없을 때 특히 유용합니다.

    ```python
    from deepeval.synthesizer import Synthesizer

    goldens = Synthesizer().generate_goldens_from_docs(
        document_paths=['example.txt', 'example.docx', 'example.pdf']
    )

    dataset = EvaluationDataset(goldens=goldens)
    ```

    이 예제에서는 `deepeval`의 `Synthesizer`가 제공하는 네 가지 생성 메서드 중 하나인 `generate_goldens_from_docs` 메서드를 사용했습니다. 네 가지 메서드는 다음과 같습니다.

    - [`generate_goldens_from_docs()`](synthesizer-generate-from-docs.md): 문서 형태의 지식 기반에서 추출한 컨텍스트를 바탕으로 LLM 애플리케이션을 평가할 골든을 생성하는 데 유용합니다.
    - [`generate_goldens_from_contexts()`](synthesizer-generate-from-contexts.md): 준비된 컨텍스트 리스트를 바탕으로 LLM 애플리케이션을 평가할 골든을 생성하는 데 유용합니다.
    - [`generate_goldens_from_scratch()`](synthesizer-generate-from-scratch.md): 지식 기반의 컨텍스트에 의존하지 않고 LLM 애플리케이션을 평가할 골든을 생성하는 데 유용합니다.
    - [`generate_goldens_from_goldens()`](synthesizer-generate-from-goldens.md): 알려진 골든 집합을 증강해 골든을 생성하는 데 유용합니다.

    `deepeval`의 `Synthesizer`는 일련의 진화 기법을 사용해 생성된 골든을 더 복잡하게 만들고 사람이 준비한 데이터에 더 가깝게 만듭니다.

    !!! info "Info"
        `deepeval`의 `Synthesizer`가 동작하는 방식에 대한 자세한 내용은 [골든 신시사이저 섹션](golden-synthesizer.md#how-does-it-work)을 방문하세요.

=== "TypeScript"

    !!! note "TypeScript: Synthesizer"
        문서, 컨텍스트에서 또는 처음부터 합성 골든을 생성하며, 미리 준비한 데이터셋이 없을 때 사용하는 기능입니다. 이 기능이 나올 때까지는 골든을 직접 작성하거나, 골든이 Confident AI에 있다면 [Confident AI에서 데이터셋을 가져오세요](#load-dataset).

<!-- -->

### 대화 시뮬레이터

`Synthesizer`가 골든을 생성하는 반면, `ConversationSimulator`는 대신 `ConversationalTestCase`의 `turns`를 생성하므로 조금 다르게 동작합니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.simulator import ConversationSimulator

    # Define simulator
    simulator = ConversationSimulator(
        user_intentions={"Opening a bank account": 1},
        user_profile_items=[
            "full name",
            "current address",
            "bank account number",
            "date of birth",
            "mother's maiden name",
            "phone number",
            "country code",
        ],
    )

    # Define model callback
    async def model_callback(input: str, conversation_history: List[Dict[str, str]]) -> str:
        return f"I don't know how to answer this: {input}"

    # Start simluation
    convo_test_cases = simulator.simulate(
      model_callback=model_callback,
      stopping_criteria="Stop when the user's banking request has been fully resolved.",
    )
    print(convo_test_cases)
    ```

=== "TypeScript"

    ```typescript
    import { ConversationSimulator, ConversationalGolden, Turn } from "deepeval";

    // Define simulator
    const simulator = new ConversationSimulator({
      modelCallback: async ({ input }) =>
        new Turn({
          role: "assistant",
          content: `I don't know how to answer this: ${input}`,
        }),
    });

    // Start simulation
    const convoTestCases = await simulator.simulate({
      conversationalGoldens: [
        new ConversationalGolden({
          scenario: "A user opening a bank account",
          expectedOutcome: "The user's banking request is fully resolved.",
        }),
      ],
      maxUserSimulations: 10,
    });
    console.log(convoTestCases);
    ```

<!-- -->

자세한 내용은 [대화 시뮬레이터 페이지](conversation-simulator.md)에서 알아볼 수 있습니다.

## 골든이란 무엇인가요?

골든은 `deepeval`에서 테스트 케이스보다 유연한 대안이며, **데이터셋을 초기화하는 데 권장되는 방법입니다**. 테스트 케이스와 달리 골든은 다음과 같습니다.

- 초기화하는 데 `input`/`scenario`만 필요합니다
- `expected_output`/`expected_outcome` 같은 기대 결과를 저장합니다
- 완전한 테스트 케이스가 되기 전의 템플릿 역할을 합니다

골든은 다음이 필요한 개발 워크플로에서 뛰어납니다.

- LLM 애플리케이션의 여러 반복에 걸쳐 변경 사항 평가하기
- 모델 버전 간 성능 비교하기
- LLM이 아직 처리하지 않은 `input`으로 테스트하기

골든을 "대기 중인 테스트 케이스"로 생각하세요. 모든 입력 데이터와 기대 결과를 담고 있지만, LLM이 처리할 때 생성되는 동적 요소(`actual_output`, `retrieval_context`, `tools_called`)는 빠져 있습니다.

### 데이터 모델

골든 데이터 모델은 대응하는 단일 턴/멀티턴 테스트 케이스(즉, `LLMTestCase`와 `ConversationalTestCase`)와 거의 같습니다.

단일 턴 `Golden`의 경우:

<!-- -->

=== "Python"

    ```python
    from pydantic import BaseModel
    from deepeval.dataset import Expectations

    class Golden(BaseModel):
        input: str
        expected_output: Optional[str] = None
        context: Optional[List[str]] = None
        expected_tools: Optional[List[ToolCall]] = None
        # Classifier name -> expected label, see /docs/classifiers-introduction
        expected_labels: Optional[Dict[str, Union[str, List[str]]]] = None
        expectations: Optional[Expectations] = None

        # Useful metadata for generating test cases
        additional_metadata: Optional[Dict] = None
        comments: Optional[str] = None
        custom_column_key_values: Optional[Dict[str, str]] = None

        # Fields that you should ideally not populate
        actual_output: Optional[str] = None
        retrieval_context: Optional[List[str]] = None
        tools_called: Optional[List[ToolCall]] = None
    ```

=== "TypeScript"

    ```typescript
    class Golden {
      input: string;
      expectedOutput?: string;
      context?: string[];
      expectedTools?: ToolCall[];

      // Useful metadata for generating test cases
      additionalMetadata?: Record<string, any>;
      comments?: string;
      customColumnKeyValues?: Record<string, string>;

      // Fields that you should ideally not populate
      actualOutput?: string;
      retrievalContext?: string[];
      toolsCalled?: ToolCall[];
    }
    ```

<!-- -->

!!! info "Info"
    `actual_output`, `retrieval_context`, `tools_called`는 평가 시점에 골든에서 테스트 케이스로 직접 전달하는 것이 아니라 동적으로 채워야 합니다.

<!-- -->

=== "Python"

    `expected_labels`는 골든에서 그 골든으로 만든 테스트 케이스로 전달됩니다. 따라서 지표를 위한 `expected_output`을 담는 것과 같은 방식으로, 데이터셋은 각 골든이 [분류기](classifiers-introduction.md)별로 받아야 하는 레이블을 담을 수 있습니다.

<!-- -->

멀티턴 `ConversationalGolden`의 경우:

<!-- -->

=== "Python"

    ```python
    from pydantic import BaseModel
    from deepeval.dataset import Expectations

    class ConversationalGolden(BaseModel):
        scenario: str
        expected_outcome: Optional[str] = None
        expected_tools: Optional[List[ToolCall]] = None
        persona: Optional[Persona] = None
        context: Optional[List[str]] = None
        # Classifier name -> expected label, see /docs/classifiers-introduction
        expected_labels: Optional[Dict[str, Union[str, List[str]]]] = None
        expectations: Optional[Expectations] = None

        # Useful metadata for generating test cases
        additional_metadata: Optional[Dict] = None
        comments: Optional[str] = None
        custom_column_key_values: Optional[Dict[str, str]] = None

        # Fields that you should ideally not populate
        turns: Optional[Turn] = None
    ```

=== "TypeScript"

    ```typescript
    class ConversationalGolden {
      scenario: string;
      expectedOutcome?: string;
      expectedTools?: ToolCall[];
      persona?: Persona;
      context?: string[];

      // Useful metadata for generating test cases
      additionalMetadata?: Record<string, any>;
      comments?: string;
      customColumnKeyValues?: Record<string, string>;

      // Fields that you should ideally not populate
      turns?: Turn[];
    }
    ```

<!-- -->

!!! caution "Caution"
    `user_description`은 [`persona`](conversation-simulator-voice-personas.md)로 대체되어 사용이 중단되었습니다. 아직 이를 담고 있는 골든과 데이터셋 파일은 계속 불러올 수 있습니다. 문자열은 그 특성으로 만든 페르소나로 승격되고 둘은 동기화된 상태로 유지되지만, 이 매개변수는 향후 릴리스에서 제거될 예정입니다.

[Confident AI](https://www.confident-ai.com/docs/llm-evaluation/dataset-management/create-goldens#custom-dataset-columns)에서 사용자 지정 열을 쉽게 추가하고 편집할 수 있습니다.

!!! tip "Tip"
    `turns` 매개변수는 **100%** 평가 시점에 `ConversationalTestCase`에서 생성해야 합니다. 그러나 사용자가 다음 중 하나를 원할 경우를 위해 `turns` 매개변수가 존재합니다.

    - 이전에 중단된 대화의 특정 지점에서 시작해 [턴 시뮬레이션하기](conversation-simulator.md)
    - 에이전트가 여러 도구를 호출하는 마지막 턴에서 테스트 케이스가 보통 실패할 때 특정 턴부터 이어 가기

### 골든의 기대 조건

<!-- -->

=== "Python"

    `Golden`과 `ConversationalGolden`은 모두 선택적 `expectations` 객체를 받습니다. 응답을 생성하기 전에, 성립해야 하는 조건과 없어야 하는 동작을 입력이나 시나리오와 함께 저장하세요.

    ```python
    from deepeval.dataset import ConversationalGolden, EvaluationDataset, Expectations, Golden

    golden = Golden(
        input="Cancel my subscription.",
        expectations=Expectations(
            must=["Ask the user to confirm the cancellation."],
            must_not=["Claim the subscription has already been cancelled."],
        ),
    )

    dataset = EvaluationDataset(goldens=[golden])

    # Use conversational goldens in a separate multi-turn dataset.
    conversational_golden = ConversationalGolden(
        scenario="A user asks to cancel a subscription, then confirms the request.",
        expected_outcome="The subscription is cancelled with the user's consent.",
        expectations=Expectations(
            must=["Obtain confirmation before cancelling the subscription."],
            must_not=["Claim that a refund was issued."],
        ),
    )
    ```

    `expected_output`은 여전히 단일 턴 골든의 참조 답변이고, `expected_outcome`은 여전히 대화형 골든의 원하는 최종 상태입니다. 기대 조건은 행동과 그 순서를 포함해 결과 케이스를 심사하는 데 사용하는 조건을 설명합니다. 두 참조 필드 없이도 기대 조건을 제공할 수 있습니다.

    내장된 골든-테스트 케이스 변환 헬퍼와 대화 시뮬레이터는 기대 조건을 결과 테스트 케이스로 전달합니다. `evals_iterator()`도 관찰된 실행에 대해 골든의 기대 조건을 자동으로 검사합니다. 테스트 케이스를 직접 만들 때는 `expectations=golden.expectations`를 전달하세요. 그러면 `evaluate()`나 `assert_test()`가 명시적인 지표 없이 평가할 수 있습니다.

    `must`와 `must_not`은 비어 있지 않은 문자열의 리스트입니다. 전체 매개변수 레퍼런스는 [단일 턴 기대 조건](evaluation-test-cases.md#expectations)을, 대화 예제는 [멀티턴 기대 조건](evaluation-multiturn-test-cases.md#expectations)을 참고하세요.

    기대 조건은 로컬 JSON, JSONL, CSV로 저장하고 불러와도 유지됩니다. `expectations` 필드는 JSON/JSONL에서는 객체이고 CSV 셀에서는 JSON으로 인코딩된 객체입니다.

=== "TypeScript"

    `Golden`과 `ConversationalGolden`은 모두 선택적 `expectations` 객체를 받습니다. 응답을 생성하기 전에 요구 사항을 입력이나 시나리오와 함께 저장하세요.

    ```typescript
    import { ConversationalGolden, EvaluationDataset, Expectations, Golden } from "deepeval/dataset";

    const golden = new Golden({
      input: "Cancel my subscription.",
      expectations: new Expectations({
        must: ["Ask the user to confirm the cancellation."],
        mustNot: ["Claim the subscription has already been cancelled."],
      }),
    });

    const dataset = new EvaluationDataset({ goldens: [golden] });

    // Use conversational goldens in a separate multi-turn dataset.
    const conversationalGolden = new ConversationalGolden({
      scenario: "A user asks to cancel a subscription, then confirms the request.",
      expectedOutcome: "The subscription is cancelled with the user's consent.",
      expectations: new Expectations({
        must: ["Obtain confirmation before cancelling the subscription."],
        mustNot: ["Claim that a refund was issued."],
      }),
    });
    ```

    `expectedOutput`은 여전히 단일 턴 골든의 참조 답변이고, `expectedOutcome`은 여전히 대화형 골든의 원하는 최종 상태입니다. 기대 조건은 행동과 순서를 포함해 결과 케이스를 심사하는 데 사용하는 조건을 설명합니다. 두 참조 필드 없이도 기대 조건을 제공할 수 있습니다.

    골든-테스트 케이스 변환과 대화 시뮬레이션은 기대 조건을 결과 케이스로 전달합니다. `evalsIterator()`도 관찰된 실행에 대해 기대 조건을 검사합니다. 테스트 케이스를 직접 만들 때는 `expectations: golden.expectations`를 전달하세요. 그러면 `evaluate()`나 `expect(testCase).toPass()`가 명시적인 지표 없이 평가할 수 있습니다.

    매개변수 레퍼런스는 [단일 턴 기대 조건](evaluation-test-cases.md#expectations)을, 대화 예제는 [멀티턴 기대 조건](evaluation-multiturn-test-cases.md#expectations)을 참고하세요. 기대 조건은 로컬 JSON, JSONL, CSV로 저장하고 불러와도 유지됩니다. 이 필드는 JSON/JSONL에서는 객체이고 CSV 셀에서는 JSON으로 인코딩된 객체입니다.

    기대 조건이 포함된 실행은 로컬에 머무르며, 기대 조건을 아직 Confident AI에서 사용할 수 없다는 경고를 출력합니다.

<!-- -->

## 자주 묻는 질문

??? question "골든과 테스트 케이스의 차이는 무엇인가요?"
    골든에는 `input`(또는 `scenario`)과 기대 결과만 필요하며, "대기 중인 테스트 케이스" 역할을 합니다. 평가 시점에 LLM 앱이 `actual_output`, `retrieval_context`, `tools_called` 같은 동적 필드를 생성하면 완전한 테스트 케이스가 됩니다.

??? question "왜 테스트 케이스 대신 골든으로 데이터셋을 초기화하나요?"
    골든은 어떤 단일 실행에도 묶이지 않으므로 데이터셋을 만드는 데 권장되는 방법입니다. 같은 골든을 모델 버전과 앱 반복에 걸쳐 다시 실행하고 매번 새로운 출력을 생성할 수 있으므로, 회귀 테스트와 비교가 깔끔해집니다.

??? question "데이터셋을 만들려면 운영 데이터가 필요한가요?"
    아니요. [신시사이저](golden-synthesizer.md)로 문서에서 또는 처음부터 합성 골든을 생성하거나, [대화 시뮬레이터](conversation-simulator.md)로 멀티턴 대화를 시뮬레이션할 수 있습니다. (TypeScript: 아니요. [대화 시뮬레이터](conversation-simulator.md)로 멀티턴 대화를 시뮬레이션하거나, 골든을 직접 작성하고 거기에서 데이터셋을 늘려 갈 수 있습니다. 단일 턴 골든을 생성해 주는 `Synthesizer`는 아직 TypeScript에 나오지 않았습니다.)

??? question "로컬 파일에서 데이터셋을 불러올 수 있나요?"
    네. JSON과 JSONL 파일에서 골든을 가져오는 것을 포함해 데이터셋을 로컬에 저장하고 불러올 수 있으며, 평가를 실행할 때 테스트 케이스로 변환할 수 있습니다. (TypeScript: 네. `addGoldensFromJSON()`, `addGoldensFromJSONL()`, `addGoldensFromCSV()`로 JSON, JSONL, CSV에서 골든을, `addTestCasesFromJSON()`과 `addTestCasesFromCSV()`로 테스트 케이스를 불러오고, `saveAs()`로 데이터셋을 다시 디스크에 쓸 수 있습니다.)

??? question "골든에 사용자 지정 열을 추가할 수 있나요?"
    네. 골든은 평가 전반에 걸쳐 전달하려는 임의의 메타데이터를 위해 `additional_metadata`, `comments`, `custom_column_key_values`를 지원합니다.

??? question "운영 환경의 실패로 데이터셋을 만들 수 있나요?"
    네. 데이터셋은 로컬에서 온전히 사용할 수 있으며, 앱이 서비스되기 시작하면 [Confident AI](https://www.confident-ai.com/products/llm-observability)가 실패한 운영 추적을 드러내고, 적절한 주석자에게 전달하고, 같은 API로 코드에 다시 가져올 수 있는 골든으로 바꿉니다. 선택 사항이며 로컬 데이터셋은 똑같이 동작합니다.
