<!-- 원문: https://arize.com/docs/phoenix/evaluation/server-evals/code-evaluators/json-distance | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# JSON 거리

출력 JSON과 골든 데이터셋의 참조 사이의 구조적 차이를 셉니다.

양쪽을 JSON으로 파싱하고 서로 다른 필드, 배열 요소, 스칼라 값의 수를 반환합니다. 점수 `0`은 두 구조가 동일함을 뜻하며, 점수가 높을수록 참조에서 벗어난 필드가 많습니다.

**골든 데이터셋**, 즉 올바른 모델 실행이 생성해야 하는 정확한 JSON과 짝을 이룬 예제가 있고, 출력이 완벽했는지뿐만 아니라 *얼마나 가까웠는지* 알고 싶을 때 사용하세요. 일반적인 사례는 다음과 같습니다.

- **구조화된 추출.** 모델이 문서에서 필드(송장 항목, 연락처 기록, 양식 데이터)를 추출하고, 각 예제에 사람이 직접 레이블을 지정한 JSON이 있습니다. 이진 일치는 "필드 하나가 틀림"과 "모두 틀림"을 같은 점수로 뭉뚱그립니다. 거리는 이 둘을 구분하므로 프롬프트나 모델을 변경하면서 회귀를 추적할 때 알맞습니다.
- **도구 호출 인수.** 에이전트가 내보내는 도구 호출의 `arguments` 객체가 올바르다고 알려진 페이로드와 일치해야 합니다. 필드별 거리는 모델이 인수 하나를 계속 누락하는지, 아니면 완전히 다른 형태를 환각하는지 정확히 짚어 줍니다.
- **프롬프트 변경 A/B.** 같은 골든 참조에 비추어 두 프롬프트 버전을 비교합니다. 품질이 바뀌면 평균 거리는 부드럽게 움직이지만, 대부분의 차이가 부분적이므로 평균 정확한 일치는 그렇지 않습니다.

전체 문서에 대한 엄격한 통과/실패만 필요하면 더 간단한 버전은 한 줄 `output == reference`입니다. 부분 점수가 중요할 때 거리를 사용하세요.

!!! tip

    Phoenix는 샌드박스 없이 실행되는 [내장 JSON 거리 평가자](../../../datasets-and-experiments/how-to-experiments/how-to-dataset-evaluators.md#built-in-code-evaluators)도 제공합니다. 일부 필드에 더 큰 가중치를 주거나, 키를 무시하거나, 비교하기 전에 값을 정규화하는 등 채점을 사용자 지정하려면 아래의 코드 평가자 버전을 사용하세요.

## 코드

=== "Python"

    ```python
    import json

    def evaluate(output, reference):
        try:
            actual = json.loads(output) if isinstance(output, str) else output
            expected = (
                json.loads(reference) if isinstance(reference, str) else reference
            )
        except (TypeError, ValueError) as exc:
            return {
                "label": "invalid",
                "score": None,
                "explanation": f"Failed to parse JSON: {exc}",
            }

        def distance(a, b):
            if isinstance(a, dict) and isinstance(b, dict):
                return sum(distance(a.get(k), b.get(k)) for k in set(a) | set(b))
            if isinstance(a, list) and isinstance(b, list):
                pairs = sum(distance(x, y) for x, y in zip(a, b))
                return pairs + abs(len(a) - len(b))
            return 0 if a == b else 1

        score = distance(actual, expected)
        return {
            "label": "match" if score == 0 else "mismatch",
            "score": float(score),
            "explanation": (
                "Output matches the reference exactly."
                if score == 0
                else f"{score} field(s) differ from the reference."
            ),
        }
    ```

객체와 배열 안으로 내려가면서 서로 다른 스칼라 리프마다 1점, 추가되거나 누락된 요소마다 1점을 셉니다. 중첩된 차이는 누적되므로 세 단계 아래에 있는 틀린 값도 최상위에 있는 값과 똑같이 계산됩니다.

## 입력 매핑

| 매개변수 | 바인딩 대상 |
|-----------|---------|
| `output` | 모델 출력. 보통 `output`이며, JSON이 더 큰 덩어리 안에 있으면 `output.tool_calls[0].arguments` 같은 중첩 경로입니다. |
| `reference` | 골든 데이터셋의 정답 JSON. 일반적으로 `reference`입니다. |

## 출력 설정

연속형 점수:

| 필드 | 값 |
|-------|-------|
| 점수 범위 | `0`(동일함)부터 상한 없음 |
| 최적화 방향 | **minimize** |
| 임계값 | 선택 사항. 예를 들어 `0`으로 설정하면 정확히 일치하지 않는 모든 결과가 회귀로 색이 지정됩니다. |

범주형 `label`은 참고용이며, `score`가 주된 신호입니다.

## 런타임 요구 사항

| 설정 | 값 |
|---------|-------|
| 샌드박스 | 모두 가능. 프로세스 내 **WebAssembly**(Python) 또는 **Deno**(TypeScript) 백엔드에서 동작합니다. |
| 의존성 | 없음. `json` / 내장 `JSON`을 사용합니다. |
| 인터넷 접근 | 필요하지 않습니다. |
| 환경 변수 | 없음. |

## 다음 단계

- [코드 평가자](../code-evaluators.md): 이 코드로 Phoenix에서 코드 평가자를 만듭니다.
- [데이터셋 평가자](../../../datasets-and-experiments/how-to-experiments/how-to-dataset-evaluators.md): 데이터셋에 평가자를 연결해 각 실험을 평가합니다.
