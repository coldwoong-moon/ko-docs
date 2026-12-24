<!-- 원문: https://arize.com/docs/phoenix/evaluation/server-evals/code-evaluators/regex-match | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 정규식 일치

출력이 정규식 패턴과 일치하면 통과합니다.

정규식을 컴파일하고 모델의 출력에 대해 이진 `match` / `mismatch`를 보고합니다. 모델 호출 비용을 들이지 않고 전화번호, 통화 문자열, UUID, 식별자 접두사 같은 형식 불변 조건을 확인하는 데 유용합니다.

코드가 필요 없는 방법으로는 [내장 정규식 평가자](../../../datasets-and-experiments/how-to-experiments/how-to-dataset-evaluators.md#built-in-code-evaluators)를 사용하세요. 캡처 그룹, 여러 대체 패턴, 더 풍부한 설명 등 로직을 확장하려면 아래 버전을 사용하세요.

## 코드

=== "Python"

    ```python
    import re

    def evaluate(output, pattern):
        if output is None:
            return {
                "label": "missing",
                "score": 0.0,
                "explanation": "Output is missing.",
            }

        try:
            compiled = re.compile(pattern)
        except re.error as exc:
            return {
                "label": "invalid_pattern",
                "score": 0.0,
                "explanation": f"Failed to compile regex {pattern!r}: {exc}",
            }

        match = compiled.search(str(output))
        if match is None:
            return {
                "label": "mismatch",
                "score": 0.0,
                "explanation": f"Output does not match /{pattern}/.",
            }
        return {
            "label": "match",
            "score": 1.0,
            "explanation": f"Matched substring: {match.group(0)!r}",
        }
    ```

`re.search`와 `String.match`는 모두 문자열의 어느 위치에서든 일치하는 부분을 찾습니다. *전체* 출력이 일치해야 하면 Python에서는 `re.fullmatch`로 바꾸고, TypeScript에서는 `^...$`로 패턴을 고정하세요.

## 입력 매핑

| 매개변수 | 바인딩 대상 |
|-----------|---------|
| `output` | 모델 출력. 보통 `output`입니다. |
| `pattern` | 모든 예제가 같은 패턴을 공유하면 **리터럴** 정규식 문자열(예: `^[A-Z]{3}-\d{4}$`)을, 패턴이 예제마다 다르면 데이터셋 경로(예: `metadata.expected_pattern`)를 사용합니다. |

## 출력 설정

범주형 레이블:

| 레이블 | 점수 |
|-------|-------|
| `match` | `1.0` |
| `mismatch` | `0.0` |
| `missing` | `0.0` |
| `invalid_pattern` | `0.0` |

최적화 방향: **maximize**.

## 런타임 요구 사항

| 설정 | 값 |
|---------|-------|
| 샌드박스 | 모두 가능. 프로세스 내 **WebAssembly**(Python) 또는 **Deno**(TypeScript) 백엔드에서 동작합니다. |
| 의존성 | 없음. `re` / 내장 `RegExp`를 사용합니다. |
| 인터넷 접근 | 필요하지 않습니다. |
| 환경 변수 | 없음. |

!!! warning

    신뢰할 수 없는 정규식 패턴은 치명적인 백트래킹(ReDoS)에 취약할 수 있습니다. `pattern`을 고정된 리터럴이 아니라 예제별 데이터셋 값에서 가져온다면 직접 제어하는 신뢰할 수 있는 열의 패턴을 사용하는 것이 좋습니다.

## 다음 단계

- [코드 평가자](../code-evaluators.md): 이 코드로 Phoenix에서 코드 평가자를 만듭니다.
- [데이터셋 평가자](../../../datasets-and-experiments/how-to-experiments/how-to-dataset-evaluators.md): 데이터셋에 평가자를 연결해 각 실험을 평가합니다.
