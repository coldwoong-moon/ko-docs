<!-- 원문: https://arize.com/docs/phoenix/evaluation/how-to-evals/code-evaluators | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 코드 평가자

모든 평가에 LLM이 필요한 것은 아닙니다. 데이터셋에 대해 기본적인 확인이나 계산을 수행하는 평가자를 만들면, LLM 평가와 함께 애플리케이션을 개선하는 유용한 신호를 제공할 수 있습니다.

LLM을 사용하지 않는 이러한 평가는 점수의 `kind="code"` 플래그로 표시됩니다.

!!! info

    **프로그래밍 방식 코드 평가자**는 Python이나 TypeScript로 작성하고 `arize-phoenix-evals` SDK로 실행하는 함수입니다. 코드 없이 Phoenix UI에서 자동으로 실행되는 결정적 확인이 필요하다면 [서버 평가자](../server-evals/overview.md)를 참고하세요.

    Phoenix UI 코드 평가자가 받는 반환 형태의 전체 목록(범주형, 연속형, 다중 출력 라우팅, `explanation` 필드)은 [코드 평가자 출력 형태](code-evaluator-output-shapes.md)를 참고하세요.

### `create_evaluator` 사용하기

편의를 위해 `create_evaluator` 데코레이터로 간단한 동기 또는 비동기 함수를 평가자로 변환할 수 있습니다. 이 함수는 `Score` 객체를 직접 반환하거나 점수로 변환할 수 있는 값을 반환할 수 있습니다.

다음 예제에서 데코레이트된 평가 함수와 코루틴은 불리언을 반환하며, 평가자로 사용하면 점수 값이 `1` 또는 `0`이고 해당 레이블이 `True` 또는 `False`인 `Score`로 변환됩니다.

=== "Python"

    ```python
    from phoenix.evals import create_evaluator

    @create_evaluator(
        name="exact-match", kind="code", direction="maximize"
    )
    def exact_match(input: str, output: str) -> bool:
        return input == output

    exact_match.evaluate({"input": "hello world", "output": "hello world"})
    # [
    #     Score(
    #         name='exact-match',
    #         score=1,
    #         label=None,
    #         explanation=None,
    #         metadata={},
    #         kind='code',
    #         direction='maximize'
    #     )
    # ]

    @create_evaluator(
        name="contains-link", kind="code", direction="maximize"
    )
    async def contains_link(output: str) -> Score:
        link = "https://arize-phoenix.readthedocs.io/projects/evals/"
        return link in output
    ```

원래 함수는 테스트 목적으로 정의된 그대로 계속 사용할 수 있습니다.

=== "Python"

    ```python
    exact_match("hello", "world")
    # False

    await contains_link(
        "read the documentation here: "
        "https://arize-phoenix.readthedocs.io/projects/evals/"
    )
    # True
    ```

#### `Score` 객체 직접 반환하기

=== "Python"

    ```python
    from phoenix.evals import create_evaluator, Score
    from textdistance import levenshtein

    @create_evaluator(
        name="levenshtein-distance", kind="code", direction="minimize"
    )
    def levenshtein(output: str, expected: str) -> Score:
        distance = levenshtein(output, expected)
        return Score(
            name="levenshtein-distance",
            score=distance,
            explanation="Levenshtein distance between {output} and {expected}",
            kind="code",
            direction="minimize",
        )
    ```

#### 다른 `Score` 변환

`create_evaluator` / `createEvaluator` 함수는 여러 가지 함수 출력을 자동으로 점수로 변환합니다.

=== "Python"

    * Score 객체(변환 필요 없음)
    * 숫자(Score.score로 변환)
    * 불리언(정수 Score.score와 문자열 Score.label로 변환)
    * 짧은 문자열(단어 3개 이하, Score.label로 변환)
    * 긴 문자열(단어 4개 이상, Score.explanation으로 변환)
    * "score", "label", "explanation", "metadata" 키가 있는 딕셔너리
    * 값의 튜플(bool, 숫자, str 타입만 허용)

### 내장 분류 지표

분류와 레이블 지정 작업을 위해 Phoenix는 두 언어 모두에서 정밀도, 재현율, F-점수를 내장 코드 평가자로 제공하며, `macro`/`micro`/`weighted` 평균으로 이진 및 다중 클래스 분류를 지원합니다. 사용법, 기본 공식, 각 평균 전략을 선호해야 하는 경우는 [정밀도 / 재현율 / F-점수](../pre-built-metrics/precision-recall-fscore.md)를 참고하세요.

## 다음 단계

- [실험](../../datasets-and-experiments/overview-datasets.md): 데이터셋을 만들고 그 데이터셋에서 애플리케이션의 버전을 비교합니다.
- [미리 만들어진 평가자](../pre-built-metrics.md): 정확한 일치, 정규식, 정밀도와 재현율을 바로 사용할 수 있습니다.
