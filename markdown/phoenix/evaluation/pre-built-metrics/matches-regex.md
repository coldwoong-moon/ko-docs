<!-- 원문: https://arize.com/docs/phoenix/evaluation/pre-built-metrics/matches-regex | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 정규식 일치

출력이 정규식 패턴과 일치하는지 평가합니다

## 개요

**MatchesRegex** 평가자는 출력에 지정한 정규식 패턴과 일치하는 부분 문자열이 있는지 확인하는 코드 기반 평가자입니다. 출력 형식을 검증하거나, 특정 콘텐츠 패턴을 감지하거나, 필수 요소를 확인하는 데 유용합니다.

!!! note

    이 평가자는 **Python**에서만 내장 평가자로 사용할 수 있습니다. TypeScript의 경우 `createEvaluator`로 동등한 평가자를 만드는 방법을 보여 주는 [아래 사용 예제](#usage-examples)를 참고하세요.

### 사용 시기

다음이 필요할 때 MatchesRegex 평가자를 사용합니다.

- **출력 형식 검증** - 응답이 예상 패턴(URL, 이메일, 날짜)을 따르는지 확인합니다
- **특정 콘텐츠 감지** - 출력에서 전화번호, ID 또는 기타 구조화된 데이터를 찾습니다
- **형식 규칙 적용** - 출력에 필수 요소가 있는지 확인합니다
- **패턴 기반 품질 확인** - 인용, 코드 블록 또는 기타 패턴이 있는지 확인합니다

!!! info

    이 평가자는 Python의 `re` 모듈을 사용하는 코드 기반 평가자입니다. 정확한 문자열 일치에는 대신 [exact_match](exact-match.md)를 사용하세요.

## 지원되는 수준

| 수준 | 지원 | 참고 |
|-------|-----------|-------|
| **스팬** | 예 | 모든 스팬 출력을 정규식 패턴에 비추어 평가합니다. |

## 입력 요구 사항

MatchesRegex 평가자에는 하나의 입력이 필요합니다.

| 필드 | 타입 | 설명 |
|-------|------|-------------|
| `output` | `string` | 정규식 패턴에 비추어 평가할 텍스트 |

### 생성자 인수

| 인수 | 타입 | 설명 |
|----------|------|-------------|
| `pattern` | `str` 또는 `Pattern` | 정규식 패턴(문자열 또는 컴파일된 것) |
| `name` | `str`(선택 사항) | 사용자 지정 평가자 이름(기본값: "matches_regex") |
| `include_explanation` | `bool`(선택 사항) | 설명에 일치 세부 정보 포함(기본값: True) |

## 출력 해석

평가자는 다음 속성이 있는 `Score` 객체를 반환합니다.

| 속성 | 값 | 설명 |
|----------|-------|-------------|
| `score` | `1.0` 또는 `0.0` | 패턴이 일치하면 1.0, 일치하지 않으면 0.0 |
| `explanation` | `string` | 발견된 일치 수 또는 "no match" 메시지 |
| `kind` | `"code"` | 코드 기반 평가자임을 나타냅니다 |
| `direction` | `"maximize"` | 점수가 높을수록 좋습니다 |

## 사용 예제

=== "Python"

    ```python
    import re
    from phoenix.evals.metrics import MatchesRegex

    # Create evaluator with a URL detection pattern
    url_pattern = re.compile(r"https?://[^\s]+")
    contains_url = MatchesRegex(pattern=url_pattern)

    # Inspect the evaluator's requirements
    print(contains_url.describe())

    # Evaluate output with a URL
    eval_input = {"output": "Check out https://github.com/Arize-ai/phoenix!"}
    scores = contains_url.evaluate(eval_input)
    print(scores[0])
    # Score(name='matches_regex', score=1.0, explanation='There are 1 matches...', ...)

    # Evaluate output without a URL
    eval_input = {"output": "This text has no links."}
    scores = contains_url.evaluate(eval_input)
    print(scores[0].score)  # 0.0
    ```

### 일반적인 패턴 예제

```python
import re
from phoenix.evals.metrics import MatchesRegex

# Email detection
email_pattern = re.compile(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}")
contains_email = MatchesRegex(pattern=email_pattern, name="contains_email")

# Phone number detection (US format)
phone_pattern = re.compile(r"\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}")
contains_phone = MatchesRegex(pattern=phone_pattern, name="contains_phone")

# Code block detection (markdown)
code_block_pattern = re.compile(r"```[\s\S]*?```")
contains_code = MatchesRegex(pattern=code_block_pattern, name="contains_code_block")

# JSON object detection
json_pattern = re.compile(r"\{[^{}]*\}")
contains_json = MatchesRegex(pattern=json_pattern, name="contains_json")
```

### 문자열 패턴 사용하기

컴파일된 정규식 대신 문자열로 패턴을 전달할 수 있습니다.

```python
from phoenix.evals.metrics import MatchesRegex

# String pattern (will be compiled automatically)
date_evaluator = MatchesRegex(
    pattern=r"\d{4}-\d{2}-\d{2}",
    name="contains_date"
)

eval_input = {"output": "The event is scheduled for 2024-03-15."}
scores = date_evaluator.evaluate(eval_input)
print(scores[0].score)  # 1.0
```

## Phoenix와 함께 사용하기

### 트레이스 평가하기

Phoenix에 수집된 트레이스에서 평가를 실행하고 결과를 주석으로 기록합니다.

- [Phoenix 트레이스 평가하기](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md)

### 실험 실행하기

Phoenix 실험에서 MatchesRegex 평가자를 사용합니다.

- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md)

## API 레퍼런스

- **Python**: [MatchesRegex](https://arize-phoenix.readthedocs.io/projects/evals/api/evals.html#module-phoenix.evals.metrics)

## 다음 단계

- [트레이스에 평가 실행하기](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md): 이 평가자로 프로젝트의 스팬을 평가하고 결과를 기록합니다.
- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md): 이 평가자로 실험의 각 실행을 평가합니다.
