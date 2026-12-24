<!-- 원문: https://deepeval.com/docs/metrics-pattern-match | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 패턴 일치

`Single-turn` `Referenceless`

패턴 일치 지표는 LLM 애플리케이션의 `actual_output`이 **주어진 정규 표현식 패턴과 일치하는지** 측정합니다. 모델이 특정 형식, 구조 또는 구문으로 출력을 생성하는 능력을 테스트하는 데 유용합니다.

!!! note "Note"
    `PatternMatchMetric`은 평가에 LLM을 사용하지 **않습니다**. **정규 표현식 일치** 를 사용해 `actual_output`이 제공된 패턴을 따르는지 확인합니다.

## 필수 인수

`PatternMatchMetric`을 사용하려면 [`LLMTestCase`](evaluation-test-cases.md#llm-test-case)를 만들 때 다음 인수를 제공해야 합니다.

- `input`
- `actual_output`

지표 계산에 테스트 케이스 매개변수를 어떻게 사용하는지 알아보려면 아래의 [계산 방법](#how-is-it-calculated) 섹션을 읽어 보세요.

## 사용법

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics import PatternMatchMetric
    from deepeval.test_case import LLMTestCase
    from deepeval import evaluate

    # Pattern: expects a valid email format
    metric = PatternMatchMetric(
        pattern=r"^[\w\.-]+@[\w\.-]+\.\w+$",
        ignore_case=False,
        threshold=1.0,
        verbose_mode=True
    )

    test_case = LLMTestCase(
        input="Generate a valid email address.",
        actual_output="example.user@domain.com"
    )

    # To run metric as a standalone
    # metric.measure(test_case)
    # print(metric.score, metric.reason)

    evaluate(test_cases=[test_case], metrics=[metric])
    ```

=== "TypeScript"

    ```typescript
    import { PatternMatchMetric } from "deepeval/metrics";
    import { LLMTestCase } from "deepeval/test-case";
    import { evaluate } from "deepeval";

    // Pattern: expects a valid email format
    const metric = new PatternMatchMetric({
      pattern: "^[\\w\\.-]+@[\\w\\.-]+\\.\\w+$",
      ignoreCase: false,
      threshold: 1.0,
      verboseMode: true,
    });

    const testCase = new LLMTestCase({
      input: "Generate a valid email address.",
      actualOutput: "example.user@domain.com",
    });

    // To run metric as a standalone
    // await metric.measure(testCase);
    // console.log(metric.score, metric.reason);

    await evaluate([testCase], [metric]);
    ```

<!-- -->

`PatternMatchMetric`을 만들 때 필수 매개변수가 **1개**, 선택적 매개변수가 **4개** 있습니다.

- `pattern`: `actual_output`이 일치해야 하는 정규 표현식 패턴을 나타내는 문자열입니다.
- [선택 사항] `ignore_case`: `True`로 설정하면 대소문자를 구분하는 패턴 일치를 수행하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `threshold`: 최소 통과 임곗값을 나타내는 숫자입니다. 지표를 [점수 전용 모드](metrics-introduction.md#metric-thresholds)로 실행하려면 `None`으로 설정할 수도 있습니다. 기본값은 `1.0`입니다.
- [선택 사항] `verbose_mode`: `True`로 설정하면 [계산 방법](#how-is-it-calculated) 섹션에 설명된 대로 해당 지표를 계산하는 데 사용한 중간 단계를 콘솔에 출력하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `flaky`: `True`로 설정하면 [지표를 불안정으로 표시](metrics-introduction.md#flaky-metrics)하는 불리언입니다. 기본값은 `False`입니다.

### 단독으로 사용하기

단일 테스트 케이스에 `PatternMatchMetric`을 단독으로 한 번만 실행할 수도 있습니다.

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

`PatternMatchMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Pattern Match Score} = \begin{cases} 1 & \text{if actual output fully matches the regex pattern}, \\ 0 & \text{otherwise} \end{cases}$$

일치 여부는 Python에 내장된 정규 표현식 엔진 `re.fullmatch`를 사용해 판단하며, 이를 통해 `actual_output`이 제공된 `pattern`과 일치하는지 확인합니다.

## 자주 묻는 질문

??? question "패턴이 출력의 일부와 분명히 일치하는데도 실패하는 이유는 무엇인가요?"
    `re.fullmatch`를 사용하므로 `pattern`은 부분 문자열이 아니라 **전체** `actual_output`과 일치해야 합니다. `\d+`는 `"The code is 1234"`에서 실패합니다. 일부와 일치시키려면 `.*`로 감싸세요(예: `.*\d+.*`).

??? question "패턴 일치 지표는 LLM을 호출하거나 비용이 드나요?"
    아니요. `PatternMatchMetric`은 순수한 정규식 일치를 사용합니다. 모델도 API 키도 없고, 토큰 비용이 0이며, 완전히 결정적입니다.

??? question "패턴 일치에서 대소문자를 구분하지 않게 할 수 있나요?"
    네. `actual_output`을 `pattern`과 대조할 때 대소문자를 무시하려면 `ignore_case=True`로 설정하세요. 기본값은 `False`입니다.

??? question "정확한 일치 대신 패턴 일치를 언제 사용해야 하나요?"
    출력이 고정된 문자열이 아니라 *형태* 를 따라야 할 때입니다. 이메일, 날짜, 전화번호, ID가 그 예입니다. 문자 그대로의 답이 하나뿐이라면 [정확한 일치](metrics-exact-match.md)를 사용하세요.
