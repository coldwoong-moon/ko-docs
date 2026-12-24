<!-- 원문: https://arize.com/docs/phoenix/evaluation/pre-built-metrics/exact-match | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 정확한 일치

출력이 예상 값과 정확히 일치하는지 평가합니다

## 개요

**exact_match** 평가자는 출력이 예상 값과 정확히 같은지 확인하는 간단한 코드 기반 평가자입니다. 정규화 없이 엄격한 문자열 비교를 수행합니다.

!!! note

    이 평가자는 **Python**에서만 내장 평가자로 사용할 수 있습니다. TypeScript의 경우 `createEvaluator`로 동등한 평가자를 만드는 방법을 보여 주는 [아래 사용 예제](#usage-examples)를 참고하세요.

### 사용 시기

다음이 필요할 때 exact_match 평가자를 사용합니다.

- **정확한 출력 검증** - 응답이 예상 값과 문자 단위로 일치하는지 확인합니다
- **분류 작업 평가** - 범주형 출력이 예상 레이블과 일치하는지 확인합니다
- **결정적 출력 테스트** - 매번 동일해야 하는 출력을 검증합니다
- **빠른 정상 동작 확인** - LLM 비용 없이 빠르게 평가합니다

!!! info

    이 평가자는 직접 문자열 비교를 수행하는 코드 기반 평가자입니다. 의미적 유사도나 퍼지 매칭에는 대신 LLM 기반 평가자 사용을 고려하세요.

## 지원되는 수준

| 수준 | 지원 | 참고 |
|-------|-----------|-------|
| **스팬** | 예 | 모든 스팬 출력을 예상 값에 비추어 평가합니다. |

## 입력 요구 사항

exact_match 평가자에는 두 가지 입력이 필요합니다.

| 필드 | 타입 | 설명 |
|-------|------|-------------|
| `output` | `string` | 평가할 실제 출력 |
| `expected` | `string` | 비교할 예상 값 |

### 중요 참고 사항

- **정규화 없음**: 비교할 때 대소문자와 공백을 구분합니다
- **문자열 비교**: 두 입력을 모두 문자열로 비교합니다
- **부분 일치 없음**: 전체 문자열이 정확히 일치해야 합니다

## 출력 해석

평가자는 다음 속성이 있는 `Score` 객체를 반환합니다.

| 속성 | 값 | 설명 |
|----------|-------|-------------|
| `label` | `True` 또는 `False` | 문자열이 일치하는지 여부 |
| `score` | `1.0` 또는 `0.0` | 숫자 점수(1.0 = 일치, 0.0 = 불일치) |
| `kind` | `"code"` | 코드 기반 평가자임을 나타냅니다 |
| `direction` | `"maximize"` | 점수가 높을수록 좋습니다 |

## 사용 예제

=== "Python"

    ```python
    from phoenix.evals.metrics import exact_match

    # Basic usage with matching field names
    eval_input = {
        "output": "Paris",
        "expected": "Paris"
    }
    scores = exact_match.evaluate(eval_input)
    print(scores[0])
    # Score(name='exact_match', score=1.0, label=True, kind='code', ...)

    # Non-matching example
    eval_input = {
        "output": "paris",  # lowercase
        "expected": "Paris"  # uppercase
    }
    scores = exact_match.evaluate(eval_input)
    print(scores[0].score)  # 0.0 (case-sensitive comparison)
    ```

### 대소문자를 구분하지 않는 일치 구현하기

대소문자를 구분하지 않는 일치가 필요하면 먼저 입력을 정규화하세요.

```python
from phoenix.evals.metrics import exact_match

eval_input = {
    "output": "PARIS".lower(),
    "expected": "paris"
}
scores = exact_match.evaluate(eval_input)
print(scores[0].score)  # 1.0
```

또는 정규화가 있는 사용자 지정 평가자를 만드세요.

```python
from phoenix.evals.evaluators import Score, create_evaluator

@create_evaluator(name="exact_match_normalized", kind="code")
def exact_match_normalized(output: str, expected: str) -> Score:
    """Case-insensitive exact match with whitespace normalization."""
    normalized_output = output.strip().lower()
    normalized_expected = expected.strip().lower()
    correct = normalized_output == normalized_expected
    return Score(score=float(correct))
```

## Phoenix와 함께 사용하기

### 트레이스 평가하기

Phoenix에 수집된 트레이스에서 평가를 실행하고 결과를 주석으로 기록합니다.

- [Phoenix 트레이스 평가하기](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md)

### 실험 실행하기

Phoenix 실험에서 exact_match 평가자를 사용합니다.

- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md)

## API 레퍼런스

- **Python**: [exact_match](https://arize-phoenix.readthedocs.io/projects/evals/api/evals.html#module-phoenix.evals.metrics)

## 다음 단계

- [트레이스에 평가 실행하기](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md): 이 평가자로 프로젝트의 스팬을 평가하고 결과를 기록합니다.
- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md): 이 평가자로 실험의 각 실행을 평가합니다.
