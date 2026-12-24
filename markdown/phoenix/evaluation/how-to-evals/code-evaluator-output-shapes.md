<!-- 원문: https://arize.com/docs/phoenix/evaluation/how-to-evals/code-evaluator-output-shapes | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 코드 평가자 출력 형태

코드 평가자는 여러 형태를 반환할 수 있습니다. Phoenix는 각 형태를 `label`, `score`, `explanation` 필드가 있는 `EvaluationResult`에 매핑합니다.

!!! info

    이 형태는 Phoenix가 관리하고 샌드박스에서 실행하는 코드 **서버 평가자**에 적용됩니다. `create_evaluator` / `createEvaluator`로 작성한 코드 **SDK 평가자**는 [코드 평가자](code-evaluators.md)를 참고하세요.

## 트리플 축약 모델

코드 평가자의 모든 반환 값은 **트리플** `(label, score, explanation)`로 정규화됩니다. Phoenix는 이를 두 단계로 적용합니다.

1. **1단계: 추출**: 원시 반환 값을 형태에 따라 `Triple`에 매핑합니다(단독 스칼라 또는 키별 딕셔너리).
2. **2단계: 검증**: 평가자의 출력 설정(범주형, 연속형 또는 없음)에 비추어 트리플을 확인합니다.

명확하게 매핑할 수 없는 값은 `ValueError`를 발생시키며, 그 메시지는 설정된 출력 유형에서 허용되는 모든 형태를 나열합니다.

## 출력 설정별 허용 형태

### 범주형 출력 설정

범주형 설정은 고정된 `{label, score}` 쌍의 집합을 정의합니다. 평가자는 설정된 레이블 중 하나를 반환해야 하며, Phoenix가 연결된 점수를 자동으로 조회합니다.

**단독 문자열(권장):**

=== "Python"

    ```python
    return "pass"
    ```

**레이블과 선택적 설명이 있는 딕셔너리:**

=== "Python"

    ```python
    return {"label": "pass", "explanation": "The output matched the expected format."}
    ```

참고:

- 레이블은 설정된 값 중 하나와 정확히 일치해야 합니다. 인식되지 않는 레이블은 `ValueError`를 발생시킵니다.
- 설정의 조회 값과 충돌하는 `score` 키를 딕셔너리에 포함하면 `ValueError`가 발생합니다.
- 자유 형식의 `explanation` 문자열은 항상 허용되며 `EvaluationResult.explanation`으로 그대로 전달됩니다.
- 튜플 축약형(`return ("pass", 1.0)`)은 허용되지 **않습니다**. 추가 필드를 제공해야 하면 딕셔너리 형식을 사용하세요.

### 연속형 출력 설정

연속형 설정은 반환된 값이 선택적 `lower_bound` / `upper_bound` 범위 안의 유한한 숫자인지 검증합니다. 레이블은 선택 사항이며 자유 형식입니다.

**단독 숫자(권장):**

=== "Python"

    ```python
    return 0.85
    ```

**점수와 선택적 설명이 있는 딕셔너리:**

=== "Python"

    ```python
    # score in range 0.0 - 1.0
    return {"score": 0.85, "explanation": "High confidence based on keyword match."}
    ```

참고:

- `bool` 값은 숫자로 취급되지 **않으며** `ValueError`를 발생시킵니다.
- `NaN`과 `Infinity`는 거부됩니다.
- 딕셔너리 형식에서는 숫자 점수와 함께 자유 형식의 문자열 레이블이 허용됩니다.
- 튜플 축약형은 허용되지 **않습니다**.

### 출력 설정 없음

출력 설정을 지정하지 않으면 Phoenix는 느슨하게 값을 그대로 전달합니다.

| 반환 값 | 결과 |
|---|---|
| `str` | `label=<value>` |
| `int` 또는 `float` | `score=<value>` |
| `bool` | `label="True"` 또는 `label="False"`(숫자 아님) |
| `None` | `(label=None, score=None)` |
| `{"label": ..., "score": ..., "explanation": ...}` | 키별 트리플 |

**목록과 임의의 중첩 객체는 거부됩니다.** 이전에는 조용히 레이블 문자열로 변환되어 잘못된 설정을 가렸습니다. 대신 인식되는 형태를 반환하세요.

## `explanation` 필드

허용되는 모든 형태에 `explanation` 문자열을 포함할 수 있습니다. Phoenix는 이를 변경 없이 `EvaluationResult.explanation`으로 전달합니다.

=== "Python"

    ```python
    return {"label": "fail", "explanation": "Response contained prohibited content."}
    ```

설명은 Phoenix UI에서 레이블, 점수와 함께 표시되며 평가 결과 API에서 사용할 수 있습니다.

## 다중 출력 평가자

평가자에 **여러 출력 설정**이 있으면(예: 유해성용 하나와 안전성용 하나) Phoenix는 두 가지 라우팅 모드를 지원합니다.

### 공유 값(기본값)

단일 값을 반환합니다. Phoenix는 같은 반환 값을 각 출력 설정에 독립적으로 적용합니다.

=== "Python"

    ```python
    return "pass"  # applied to every output config
    ```

### 설정별 라우팅 딕셔너리

키가 모든 출력 설정의 이름과 일치하는 딕셔너리를 반환합니다. Phoenix는 각 값을 해당 설정으로 라우팅합니다.

=== "Python"

    ```python
    return {
        "toxicity": 0.1,
        "safety": "pass",
        "explanation": "Content appears safe.",  # shared fallback
    }
    ```

라우팅 규칙은 다음과 같습니다.

- 딕셔너리에는 **모든** 출력 설정 이름의 키가 있어야 합니다. 일부만 일치하면 라우팅 딕셔너리가 아니라 공유 값으로 취급됩니다.
- 최상위 `"explanation"` 키는 **공유 폴백**으로 동작합니다. 설정별 하위 값에 설명이 없으면 최상위 값으로 채워집니다.
- 설정별 하위 값 자체가 자체 `"explanation"` 키를 가진 딕셔너리일 수 있습니다. 설정별 설명이 공유 폴백보다 우선합니다.

**설정별 설명 예제:**

=== "Python"

    ```python
    return {
        "toxicity": {"score": 0.9, "explanation": "Contains slurs."},
        "safety": "fail",
        "explanation": "Overall content is unsafe.",  # only used for safety
    }
    ```

### 다중 출력의 이름 지정 규칙

각 출력 설정은 `{evaluator_name}.{config_name}`이라는 이름의 별도 `EvaluationResult`를 생성합니다. 예를 들어 `toxicity`와 `safety` 설정이 있는 `content-check`라는 평가자는 `content-check.toxicity`와 `content-check.safety`라는 두 결과를 생성합니다.

## 오류 메시지

반환 값이 허용되는 형태와 일치하지 않으면 `ValueError` 메시지가 설정된 출력 유형에 유효한 모든 형태를 평가자의 언어로 나열합니다. 예를 들어 Python에서 값이 `["pass", "fail"]`인 범주형 설정은 다음을 생성합니다.

```
Label 'unknown' not in categorical output config values ['pass', 'fail'].
Valid shapes:
  return "pass"
  return {"label": "pass", "explanation": "..."}
```

이를 통해 문서를 참고하지 않고도 불일치를 쉽게 찾아 고칠 수 있습니다.

## 다음 단계

- [실험](../../datasets-and-experiments/overview-datasets.md): 데이터셋을 만들고 그 데이터셋에서 애플리케이션의 버전을 비교합니다.
- [코드 평가자](../server-evals/code-evaluators.md): Phoenix에서 코드 평가자를 만듭니다.
