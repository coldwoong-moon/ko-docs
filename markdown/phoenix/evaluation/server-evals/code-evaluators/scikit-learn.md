<!-- 원문: https://arize.com/docs/phoenix/evaluation/server-evals/code-evaluators/scikit-learn | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# scikit-learn 텍스트 유사도

API 호출 없이 scikit-learn의 HashingVectorizer와 코사인 유사도를 사용해 오프라인으로 텍스트 유사도를 채점합니다.

임베딩 기반 유사도의 오프라인 대안입니다. `HashingVectorizer`는 토큰을 고정 크기의 특성 공간으로 직접 해시하므로 학습된 어휘도, 모델 다운로드도, 네트워크도 필요 없고, 각 `evaluate(...)` 호출은 독립적으로 완결됩니다. L2 정규화 이후 코사인 유사도는 두 텍스트가 같은 토큰을 얼마나 공유하는지 측정합니다.

다음과 같은 경우에 사용하세요.

- 두 짧은 텍스트 사이의 저렴하고 결정적인 퍼지 매칭을 원합니다.
- 외부 임베딩 API가 너무 느리거나, 너무 비싸거나, 사용할 수 없습니다(에어갭 샌드박스).
- 정확한 일치나 정규식 일치는 너무 깨지기 쉽지만 완전한 시맨틱 임베딩은 과합니다.

이것은 진정한 시맨틱 임베딩이 아니라 토큰 중첩 점수입니다. 동의어와 바꿔 쓴 표현은 서로 다르게 보입니다. 의미 기반 일치는 [임베딩 거리](embedding-distance.md)를 참고하세요.

## 코드

=== "Python"

    ```python
    from sklearn.feature_extraction.text import HashingVectorizer
    from sklearn.metrics.pairwise import cosine_similarity

    _vectorizer = HashingVectorizer(
        n_features=2**18,
        analyzer="word",
        norm="l2",
        alternate_sign=False,
    )

    def evaluate(output, reference):
        if not output or not reference:
            return {
                "label": "missing",
                "score": 0.0,
                "explanation": "Missing output or reference.",
            }

        vectors = _vectorizer.transform([str(output), str(reference)])
        similarity = float(cosine_similarity(vectors[0], vectors[1])[0, 0])
        return {
            "score": similarity,
            "explanation": f"Token-overlap cosine similarity {similarity:.4f}.",
        }
    ```

    벡터화기 설정에 대한 참고 사항:

    - **`alternate_sign=False`**: sklearn의 부호 있는 해싱 기법을 비활성화합니다. 기본값(`True`)은 분류기 특성에는 도움이 되지만 코사인 유사도에는 잡음을 더합니다. 끄면 각 셀이 해시된 토큰의 음수가 아닌 개수로 유지됩니다.
    - **`norm="l2"`**: 각 벡터를 L2 정규화해 코사인 유사도가 자연스럽게 `[0.0, 1.0]` 범위에 들어가게 합니다.
    - **`n_features=2**18`**: 262,144개의 해시 버킷. 짧은 텍스트에서 충돌을 무시할 수 있을 만큼 크고 비용이 저렴할 만큼 작습니다.

    **샌드박스 의존성**: 샌드박스 설정의 Dependencies 필드에 한 줄에 패키지 하나씩 붙여 넣으세요.

    ```
    scikit-learn
    ```

## 입력 매핑

| 매개변수 | 바인딩 대상 |
|-----------|---------|
| `output` | 채점할 모델 출력. 보통 `output`입니다. |
| `reference` | 정답 문자열. 보통 `reference`입니다. |

## 출력 설정

`0.0`부터 `1.0`까지 범위의 연속형 점수. 최적화 방향: **maximize**.

## 런타임 요구 사항

| 설정 | 값 |
|---------|-------|
| 샌드박스 | **Python(scikit-learn 버전)**: 호스팅 백엔드인 **E2B**, **Daytona — Python**, **Vercel Sandbox — Python** 또는 **Modal**. 프로세스 내 WebAssembly 샌드박스는 `scikit-learn`을 설치할 수 없습니다(그 환경에서 사용할 수 없는 `scipy`와 `numpy`를 가져오기 때문입니다). **TypeScript(표준 라이브러리 버전)**: 프로세스 내 **Deno** 샌드박스를 포함한 모든 TS 백엔드. |
| 의존성 | Python: `scikit-learn`(`scipy`와 `numpy`를 전이적으로 가져옵니다). TypeScript: 없음. 표준 라이브러리만 사용합니다. |
| 인터넷 접근 | Python: 실행 시점에는 필요하지 않지만, 콜드 설치 때 샌드박스가 PyPI에서 휠을 가져옵니다. TypeScript: 필요하지 않습니다. |
| 환경 변수 | 없음. |

!!! warning

    Python `scikit-learn` 설치는 큰 의존성으로, 콜드 스타트에서 30~60초와 약 150 MB가 필요합니다. 콜드 실행마다 이 비용을 치르지 않으려면 제공자가 웜 캐시할 수 있도록 여러 실험에서 같은 샌드박스 설정을 재사용하거나, 스냅샷(Daytona)이나 영구 기본 이미지를 지원하는 백엔드를 선택하세요. TypeScript 버전은 설치할 것이 없으므로 콜드 스타트 비용이 없습니다.

## 변형

- **문자 n-gram**: 코드, 식별자, 짧은 조각에는 보통 `HashingVectorizer(analyzer="char_wb", ngram_range=(2, 4))`가 단어 토큰보다 견고합니다.
- **TF-IDF**: 학습에 사용할 대표적인 말뭉치(예: 데이터셋의 모든 예제)가 있으면 `TfidfVectorizer`가 드문 토큰에 더 큰 가중치를 줍니다. 호출별 평가자 안에서 말뭉치에 `fit`하기는 번거로우므로, 이 방법을 사용한다면 미리 학습해 피클로 저장한 벡터화기를 디스크에서 불러오세요.
- **분류 지표**: `output`과 `reference`가 자유 텍스트가 아니라 클래스 레이블이면 본문을 `sklearn.metrics.f1_score`나 `accuracy_score`로 바꾸세요.

## 다음 단계

- [코드 평가자](../code-evaluators.md): 이 코드로 Phoenix에서 코드 평가자를 만듭니다.
- [데이터셋 평가자](../../../datasets-and-experiments/how-to-experiments/how-to-dataset-evaluators.md): 데이터셋에 평가자를 연결해 각 실험을 평가합니다.
