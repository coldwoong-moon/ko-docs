<!-- 원문: https://deepeval.com/docs/metrics-exact-match | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 정확한 일치

`Single-turn`

정확한 일치 지표는 LLM 애플리케이션의 `actual_output`이 `expected_output`과 정확히 일치하는지 측정합니다.

!!! note "Note"
    `ExactMatchMetric`은 평가에 LLM을 사용하지 **않습니다**. 순수하게 출력 사이의 **문자열 수준 동등성 검사** 만 수행합니다.

## 필수 인수

`ExactMatchMetric`을 사용하려면 [`LLMTestCase`](evaluation-test-cases.md#llm-test-case)를 만들 때 다음 인수를 제공해야 합니다.

- `input`
- `actual_output`
- `expected_output`

지표 계산에 테스트 케이스 매개변수를 어떻게 사용하는지 알아보려면 아래의 [계산 방법](#how-is-it-calculated) 섹션을 읽어 보세요.

## 사용법

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics import ExactMatchMetric
    from deepeval.test_case import LLMTestCase
    from deepeval import evaluate

    metric = ExactMatchMetric(
        threshold=1.0,
        verbose_mode=True,
    )

    test_case = LLMTestCase(
        input="Translate 'Hello, how are you?' in french",
        actual_output="Bonjour, comment ça va ?",
        expected_output="Bonjour, comment allez-vous ?"
    )

    # To run metric as a standalone
    # metric.measure(test_case)
    # print(metric.score, metric.reason)

    evaluate(test_cases=[test_case], metrics=[metric])
    ```

=== "TypeScript"

    ```typescript
    import { ExactMatchMetric } from "deepeval/metrics";
    import { LLMTestCase } from "deepeval/test-case";
    import { evaluate } from "deepeval";

    const metric = new ExactMatchMetric({
      threshold: 1.0,
      verboseMode: true,
    });

    const testCase = new LLMTestCase({
      input: "Translate 'Hello, how are you?' in french",
      actualOutput: "Bonjour, comment ça va ?",
      expectedOutput: "Bonjour, comment allez-vous ?",
    });

    // To run metric as a standalone
    // await metric.measure(testCase);
    // console.log(metric.score, metric.reason);

    await evaluate([testCase], [metric]);
    ```

<!-- -->

`ExactMatchMetric`을 만들 때 선택적 매개변수는 **3개**입니다.

- [선택 사항] `threshold`: 최소 통과 임곗값을 나타내는 숫자입니다. 지표를 [점수 전용 모드](metrics-introduction.md#metric-thresholds)로 실행하려면 `None`으로 설정할 수도 있습니다. 기본값은 `1.0`입니다.
- [선택 사항] `verbose_mode`: `True`로 설정하면 [계산 방법](#how-is-it-calculated) 섹션에 설명된 대로 해당 지표를 계산하는 데 사용한 중간 단계를 콘솔에 출력하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `flaky`: `True`로 설정하면 [지표를 불안정으로 표시](metrics-introduction.md#flaky-metrics)하는 불리언입니다. 기본값은 `False`입니다.

### 단독으로 사용하기

단일 테스트 케이스에 `ExactMatchMetric`을 단독으로 한 번만 실행할 수도 있습니다.

<!-- -->

=== "Python"

    ```python
    ...

    metric.measure(test_case)
    print(metric.score, metric.reason)
    ```

=== "TypeScript"

    ```typescript
    // ...

    await metric.measure(testCase);
    console.log(metric.score, metric.reason);
    ```

<!-- -->

## 계산 방법

`ExactMatchMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Exact Match Score} = \begin{cases} 1 & \text{if actual\_output = expected\_output}, \\ 0 & \text{otherwise} \end{cases}$$

`ExactMatchMetric`은 엄격한 동등성 검사를 수행해 `actual_output`이 `expected_output`과 일치하는지 판단합니다.

## 자주 묻는 질문

??? question "정확한 일치 지표는 LLM을 호출하거나 비용이 드나요?"
    아니요. `ExactMatchMetric`은 `actual_output`과 `expected_output` 사이의 단순한 문자열 동등성 검사입니다. 모델도 API 키도 없고, 토큰 비용이 0이며, 완전히 결정적입니다.

??? question "비교할 때 대소문자와 공백을 구분하나요?"
    네. 대소문자, 공백, 문장 부호, 악센트 등 어떤 차이든 있으면 점수가 `0`입니다. 예를 들어 `"Bonjour, comment ça va ?"`는 `"Bonjour, comment allez-vous ?"`와 일치하지 않습니다.

??? question "LLM 심사 지표 대신 정확한 일치를 언제 사용해야 하나요?"
    허용되는 답이 정확히 하나일 때입니다. 분류 레이블, enum 값, 정형화된 응답이 그 예입니다. 유효한 표현이 많은 개방형 출력에는 [답변 관련성](metrics-answer-relevancy.md) 같은 의미 기반 지표를 사용하세요.

??? question "출력이 맞아 보이는데도 실패하는 이유는 무엇인가요?"
    문자 하나하나가 일치해야 합니다. 비교한 문자열을 출력하고 끝의 줄바꿈, 둥근 따옴표, 앞쪽 공백처럼 눈에 보이지 않는 차이를 찾으려면 `verbose_mode=True`로 설정하세요.
