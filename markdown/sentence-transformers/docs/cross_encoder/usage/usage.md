<!-- 원문: https://www.sbert.net/docs/cross_encoder/usage/usage.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 사용법

Cross Encoder(리랭커라고도 함) 모델의 특징은 다음과 같습니다.

1. **입력 쌍**(보통 텍스트 쌍이지만 이미지-텍스트나 다른 모달리티도 가능)이 주어지면 **유사도 점수**를 계산합니다.
2. 일반적으로 Sentence Transformer(바이 인코더라고도 함) 모델보다 **성능이 뛰어납니다**.
3. 텍스트마다가 아니라 쌍마다 계산해야 하므로 Sentence Transformer 모델보다 대체로 **느립니다**.
4. 앞의 두 특징 때문에 Cross Encoder는 Sentence Transformer 모델의 **상위 k개 결과를 재순위화**하는 데 자주 사용됩니다.

Sentence Transformers를 [설치](../../installation.md)하고 나면 Cross Encoder 모델을 쉽게 사용할 수 있습니다.

!!! info "문서"

    1. [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder)
    2. [`CrossEncoder.predict`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.predict)
    3. [`CrossEncoder.rank`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.rank)
    4. [추론 속도 높이기](efficiency.md)

    !!! note

        MS Marco 모델은 0과 1 사이의 점수가 아니라 로짓을 반환합니다. 0과 1 사이의 점수를 얻으려면 `activation_fn=torch.nn.Sigmoid()`로 [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder)를 불러오세요. 이는 순위에 영향을 주지 않습니다.

    !!! tip

        `hf auth login`으로 로그인하면 Hugging Face Hub의 요청 한도가 높아지고, 계정이 읽을 수 있는 비공개 모델이나 접근 제한(gated) 모델에 접근할 수 있습니다. [로그인 안내](../../installation.md#log-in-to-hugging-face)를 참고하세요.

```python
from sentence_transformers import CrossEncoder

# 1. Load a pre-trained CrossEncoder model
model = CrossEncoder("cross-encoder/ms-marco-MiniLM-L6-v2")

# 2. Predict scores for a pair of sentences
scores = model.predict([
    ("How many people live in Berlin?", "Berlin had a population of 3,520,031 registered inhabitants in an area of 891.82 square kilometers."),
    ("How many people live in Berlin?", "Berlin is well known for its museums."),
])
# => array([ 8.607138 , -4.3200774], dtype=float32)

# 3. Rank a list of passages for a query
query = "How many people live in Berlin?"
passages = [
    "Berlin had a population of 3,520,031 registered inhabitants in an area of 891.82 square kilometers.",
    "Berlin is well known for its museums.",
    "In 2014, the city state Berlin had 37,368 live births (+6.6%), a record number since 1991.",
    "The urban area of Berlin comprised about 4.1 million people in 2014, making it the seventh most populous urban area in the European Union.",
    "The city of Paris had a population of 2,165,423 people within its administrative city limits as of January 1, 2019",
    "An estimated 300,000-420,000 Muslims reside in Berlin, making up about 8-11 percent of the population.",
    "Berlin is subdivided into 12 boroughs or districts (Bezirke).",
    "In 2015, the total labour force in Berlin was 1.85 million.",
    "In 2013 around 600,000 Berliners were registered in one of the more than 2,300 sport and fitness clubs.",
    "Berlin has a yearly total of about 135 million day visitors, which puts it in third place among the most-visited city destinations in the European Union.",
]
ranks = model.rank(query, passages)

# Print the scores
print("Query:", query)
for rank in ranks:
    print(f"{rank['score']:.2f}\t{passages[rank['corpus_id']]}")
"""
Query: How many people live in Berlin?
8.92    The urban area of Berlin comprised about 4.1 million people in 2014, making it the seventh most populous urban area in the European Union.
8.61    Berlin had a population of 3,520,031 registered inhabitants in an area of 891.82 square kilometers.
8.24    An estimated 300,000-420,000 Muslims reside in Berlin, making up about 8-11 percent of the population.
7.60    In 2014, the city state Berlin had 37,368 live births (+6.6%), a record number since 1991.
6.35    In 2013 around 600,000 Berliners were registered in one of the more than 2,300 sport and fitness clubs.
5.42    Berlin has a yearly total of about 135 million day visitors, which puts it in third place among the most-visited city destinations in the European Union.
3.45    In 2015, the total labour force in Berlin was 1.85 million.
0.33    Berlin is subdivided into 12 boroughs or districts (Bezirke).
-4.24   The city of Paris had a population of 2,165,423 people within its administrative city limits as of January 1, 2019
-4.32   Berlin is well known for its museums.
"""
```

일부 Cross Encoder 모델은 텍스트 쿼리와 이미지 문서 같은 멀티모달 쌍을 지원합니다. [`model.modalities`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.modalities)와 [`model.supports()`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.supports)로 모달리티 지원 여부를 확인하세요. 허용되는 표현, 메타데이터, 배치 처리는 [입력 형식](../../input_formats.md)을 참고하세요.

다음 예제는 텍스트 쿼리에 대해 이미지, 텍스트, 텍스트와 이미지를 결합한 문서의 순위를 매깁니다.

!!! info "모달리티 지원"

    ```python
    from sentence_transformers import CrossEncoder

    model = CrossEncoder("Qwen/Qwen3-VL-Reranker-2B")

    # List all supported modalities
    print(model.modalities)
    # ['text', 'image', 'video', 'message']

    # Check for a specific modality
    print(model.supports("image"))
    # True

    print(model.supports(("image", "text")))
    # True
    ```

```python
from sentence_transformers import CrossEncoder

model = CrossEncoder("Qwen/Qwen3-VL-Reranker-2B")

query = "A green car parked in front of a yellow building"
documents = [
    # Image documents (URL or local file path)
    "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/car.jpg",
    "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/bee.jpg",
    # Text document
    "A vintage Volkswagen Beetle painted in bright green sits in a driveway.",
    # Combined text + image document
    {
        "text": "A car in a European city",
        "image": "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/car.jpg",
    },
]

rankings = model.rank(query, documents)
for rank in rankings:
    print(f"{rank['score']:.4f}\t(document {rank['corpus_id']})")
"""
0.9375  (document 0)
0.5000  (document 3)
-1.2500 (document 2)
-2.4375 (document 1)
"""
```

이 예제에서 멀티모달 CrossEncoder는 텍스트 전용 CausalLM CrossEncoder와 같은 모듈식 아키텍처([`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer) + [`LogitScore`](https://www.sbert.net/docs/package_reference/cross_encoder/modules.html#sentence_transformers.cross_encoder.modules.LogitScore))를 사용하지만, [`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer) 모듈의 백본이 채팅 템플릿을 통해 이미지와 텍스트를 모두 처리할 수 있는 비전 언어 모델입니다.

**작업과 고급 사용법**

- [입력 형식](../../input_formats.md)
- [Cross-Encoder와 Bi-Encoder 비교](../../../examples/cross_encoder/applications/README.md)
- [검색과 재순위화](../../../examples/sentence_transformer/applications/retrieve_rerank/README.md)
- [사용자 정의 모델 만들기](custom_models.md)
