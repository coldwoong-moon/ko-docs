<!-- 원문: https://arize.com/docs/phoenix/evaluation/server-evals/code-evaluators/embedding-distance | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 임베딩 거리

임베딩 API를 사용해 두 문자열 사이의 의미적 유사도를 채점합니다.

모델 출력과 참조를 임베딩 모델로 임베딩한 다음 코사인 유사도를 보고합니다. 자유 텍스트 출력에 대한 표준적인 퍼지 매칭 확인 방법입니다. 의미가 일치하는 한 표현의 차이는 실패로 간주되지 않아야 합니다.

이 예제는 **OpenAI**의 `text-embedding-3-small`을 사용합니다. 같은 형태가 모든 HTTP 임베딩 엔드포인트에서 동작합니다. 제공자를 바꾸려면 클라이언트와 모델 이름을 교체하세요.

## 코드

=== "Python"

    ```python
    import math
    import os

    from openai import OpenAI

    _MODEL = "text-embedding-3-small"
    _client = OpenAI(api_key=os.environ["OPENAI_API_KEY"])

    def _embed(text):
        response = _client.embeddings.create(model=_MODEL, input=text)
        return response.data[0].embedding

    def _cosine(a, b):
        dot = sum(x * y for x, y in zip(a, b))
        norm_a = math.sqrt(sum(x * x for x in a))
        norm_b = math.sqrt(sum(y * y for y in b))
        if norm_a == 0.0 or norm_b == 0.0:
            return 0.0
        return dot / (norm_a * norm_b)

    def evaluate(output, reference):
        if not output or not reference:
            return {
                "label": "missing",
                "score": 0.0,
                "explanation": "Missing output or reference.",
            }

        similarity = _cosine(_embed(str(output)), _embed(str(reference)))
        return {
            "score": similarity,
            "explanation": (
                f"Cosine similarity {similarity:.4f} (model={_MODEL})."
            ),
        }
    ```

    **샌드박스 의존성**: 샌드박스 설정의 Dependencies 필드에 한 줄에 패키지 하나씩 붙여 넣으세요.

    ```
    openai
    ```

## 입력 매핑

| 매개변수 | 바인딩 대상 |
|-----------|---------|
| `output` | 채점할 모델 출력. 보통 `output`입니다. |
| `reference` | 정답 문자열. 보통 `reference`입니다. |

## 출력 설정

`-1.0`부터 `1.0`까지 범위의 연속형 점수(코사인 유사도). 최적화 방향: **maximize**.

실제로 OpenAI의 text-embedding-3 모델은 자연어 쌍에서 음수가 아닌 유사도를 생성하므로, 낮은 쪽 임계값(예: "충분히 가까움"을 뜻하는 `0.7`)과 함께 `0.0` – `1.0` 범위를 사용하는 것도 합리적입니다.

## 런타임 요구 사항

| 설정 | 값 |
|---------|-------|
| 샌드박스 | 언어에 맞는 **호스팅** 백엔드. Python: **E2B**, **Daytona — Python**, **Vercel Sandbox — Python** 또는 **Modal**. TypeScript: **Daytona — TypeScript** 또는 **Vercel Sandbox — TypeScript**(로컬 Deno 샌드박스는 `--no-npm`으로 시작되어 `openai` 패키지를 설치할 수 없습니다). |
| 의존성 | Python: `openai`. TypeScript: `openai`(npm). 샌드박스 설정을 만들 때 **Dependencies** 아래에 추가하세요. |
| 인터넷 접근 | **필수**. 설정에서 **Allow Internet Access**를 켜세요. 샌드박스가 `api.openai.com`에 접근할 수 있어야 합니다. |
| 환경 변수 | `OPENAI_API_KEY`. 리터럴 값이 아니라 [Settings → Secrets](../../../settings/secrets.md)의 키에 대한 **비밀 참조**로 설정하는 것이 좋습니다. |

!!! warning

    각 `evaluate(...)` 호출은 임베딩 요청을 **두 번** 보냅니다(`output`에 한 번, `reference`에 한 번). 큰 데이터셋에서 실행할 때는 다음을 고려하세요.

    - 기본값이 콜드 스타트 설치와 두 번의 API 호출에 너무 빠듯하면 샌드박스 설정의 **Timeout**을 늘리세요.
    - 업스트림 제공자의 속도 제한과 토큰당 비용을 주시하세요. 프로덕션 규모에서는 빠르게 누적됩니다.
    - `reference`가 여러 예제에서 고정되어 있으면(예: 공유 골든 답변) 임베딩을 한 번 미리 계산해 예제에 저장하세요. 그러면 평가자는 행마다 API 호출이 한 번만 필요하고, 출력도 미리 임베딩하면 전혀 필요하지 않습니다.

## 다음 단계

- [코드 평가자](../code-evaluators.md): 이 코드로 Phoenix에서 코드 평가자를 만듭니다.
- [데이터셋 평가자](../../../datasets-and-experiments/how-to-experiments/how-to-dataset-evaluators.md): 데이터셋에 평가자를 연결해 각 실험을 평가합니다.
