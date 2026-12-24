<!-- 원문: https://www.sbert.net/examples/sentence_transformer/applications/embedding-quantization/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 임베딩 양자화

임베딩은 규모를 키우기 어려울 수 있으며, 그 결과 비용이 많이 드는 해결책과 긴 지연 시간으로 이어집니다. 현재 많은 최신 모델은 1024차원의 임베딩을 만들고, 각 차원은 `float32`로 인코딩됩니다. 즉, 차원마다 4바이트가 필요합니다. 따라서 5천만 개의 벡터를 대상으로 검색을 수행하려면 약 200GB의 메모리가 필요합니다. 대규모에서는 복잡하고 비용이 많이 드는 해결책이 필요해지는 경향이 있습니다.

하지만 이 문제에 대응하는 새로운 접근 방식이 있습니다. 임베딩에 있는 개별 값 각각의 크기를 줄이는 것, 바로 **양자화**입니다. 양자화 실험에 따르면 성능을 상당 부분 유지하면서도 계산 속도를 크게 높이고 메모리, 저장 공간, 비용을 절약할 수 있습니다.

임베딩 양자화와 그 성능에 관해 자세히 알아보려면 Sentence Transformers와 mixedbread.ai의 [블로그 글](https://huggingface.co/blog/embedding-quantization)을 읽어 보세요.

## 이진 양자화

이진 양자화는 임베딩의 `float32` 값을 1비트 값으로 변환하는 것을 말하며, 메모리와 저장 공간 사용량을 32배 줄입니다. `float32` 임베딩을 이진으로 양자화하려면 정규화된 임베딩에 임계값 0을 적용하기만 하면 됩니다. 값이 0보다 크면 1로 만들고, 그렇지 않으면 0으로 변환합니다. 이런 이진 임베딩에서는 해밍 거리(Hamming Distance)를 사용해 효율적으로 검색할 수 있습니다. 해밍 거리는 두 이진 임베딩의 비트가 서로 다른 위치의 개수일 뿐입니다. 해밍 거리가 작을수록 임베딩이 가깝고, 따라서 문서의 관련성이 높습니다. 해밍 거리의 큰 장점은 CPU 사이클 2회로 쉽게 계산할 수 있어 매우 빠른 성능을 낼 수 있다는 점입니다.

[Yamada et al. (2021)](https://huggingface.co/papers/2106.00882)은 성능을 높이기 위해 *rerank*라고 부르는 점수 재계산(rescore) 단계를 도입했습니다. 이들은 `float32` 쿼리 임베딩을 이진 문서 임베딩과 내적으로 비교할 수 있다고 제안했습니다. 실제로는 먼저 이진 쿼리 임베딩과 이진 문서 임베딩으로 `rescore_multiplier * top_k`개의 결과, 즉 양쪽 모두 이진인 검색의 상위 결과 목록을 검색한 다음, 그 이진 문서 임베딩 목록의 점수를 `float32` 쿼리 임베딩으로 다시 계산합니다.

이 새로운 점수 재계산 단계를 적용하면 메모리와 디스크 공간 사용량을 32배 줄이고 검색 속도도 최대 32배 높이면서 전체 검색 성능의 최대 약 96%를 유지할 수 있습니다.

### Sentence Transformers의 이진 양자화

차원이 1024인 임베딩을 이진으로 양자화하면 1024비트가 됩니다. 실제로는 비트를 바이트로 저장하는 경우가 훨씬 더 흔하므로, 이진 임베딩으로 양자화할 때 `np.packbits`를 사용해 비트를 바이트로 묶습니다.

그 결과 실제로 차원이 1024인 `float32` 임베딩을 양자화하면 차원이 128인 `int8` 또는 `uint8` 임베딩이 나옵니다. Sentence Transformers로 양자화된 임베딩을 만드는 두 가지 방법은 아래를 참고하세요.

!!! info "참고 자료"

    1. [mixedbread-ai/mxbai-embed-large-v1](https://huggingface.co/mixedbread-ai/mxbai-embed-large-v1)
    2. [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer)
    3. [`SentenceTransformer.encode`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode)
    4. [`quantize_embeddings()`](https://www.sbert.net/docs/package_reference/util/quantization.html#sentence_transformers.util.quantization.quantize_embeddings)


```python
from sentence_transformers import SentenceTransformer
from sentence_transformers.quantization import quantize_embeddings

# 1. Load an embedding model
model = SentenceTransformer("mixedbread-ai/mxbai-embed-large-v1")

# 2a. Encode some text using "binary" quantization
binary_embeddings = model.encode(
    ["I am driving to the lake.", "It is a beautiful day."],
    precision="binary",
)

# 2b. or, encode some text without quantization & apply quantization afterwards
embeddings = model.encode(["I am driving to the lake.", "It is a beautiful day."])
binary_embeddings = quantize_embeddings(embeddings, precision="binary")
```

다음에서 기본 `float32` 임베딩과 이진 임베딩의 형상, 크기, `numpy` dtype 차이를 확인할 수 있습니다.

```python
>>> embeddings.shape
(2, 1024)
>>> embeddings.nbytes
8192
>>> embeddings.dtype
float32
>>> binary_embeddings.shape
(2, 128)
>>> binary_embeddings.nbytes
256
>>> binary_embeddings.dtype
int8
```

부호 없는 `uint8` 데이터 형식을 사용하는 이진으로 양자화하려면 `"ubinary"`를 선택할 수도 있습니다. 사용하는 벡터 라이브러리/데이터베이스에서 이 형식을 요구할 수 있습니다.

## 스칼라(int8) 양자화

`float32` 임베딩을 `int8`로 변환하려면 스칼라 양자화라는 과정을 사용합니다. 이 과정에서는 연속적인 `float32` 값의 범위를 256개의 구별되는 수준(-128~127)을 나타낼 수 있는 이산적인 `int8` 값의 집합에 매핑합니다. 이를 위해 임베딩으로 이루어진 큰 보정(calibration) 데이터세트를 사용합니다. 이 임베딩들의 범위, 즉 각 임베딩 차원의 `min`과 `max`를 계산합니다. 그런 다음 각 값을 분류할 단계(버킷)를 계산합니다.

검색 성능을 더 높이려면 이진 임베딩과 같은 점수 재계산 단계를 선택적으로 적용할 수 있습니다. 보정 데이터세트가 버킷을 정의하므로 성능에 큰 영향을 미친다는 점에 유의해야 합니다.

### Sentence Transformers의 스칼라 양자화

차원이 1024인 임베딩을 `int8`로 양자화하면 1024바이트가 됩니다. 실제로는 `uint8`이나 `int8` 중에서 선택할 수 있습니다. 보통은 사용하는 벡터 라이브러리/데이터베이스가 지원하는 형식에 따라 선택합니다.

실제로는 스칼라 양자화에 다음 중 하나를 제공하는 것이 좋습니다.

1. 한꺼번에 양자화할 대규모 임베딩 집합
1. 각 임베딩 차원의 `min`과 `max` 범위
1. `min`과 `max` 범위를 계산할 수 있는 임베딩의 대규모 보정 데이터세트

이 중 어느 것에도 해당하지 않으면 다음과 같은 경고가 표시됩니다.

```
Computing int8 quantization buckets based on 2 embeddings. int8 quantization is more stable with 'ranges' calculated from more embeddings or a 'calibration_embeddings' that can be used to calculate the buckets.
```

Sentence Transformers로 스칼라 양자화된 임베딩을 만드는 방법은 다음과 같습니다.

!!! info "참고 자료"

    1. [mixedbread-ai/mxbai-embed-large-v1](https://huggingface.co/mixedbread-ai/mxbai-embed-large-v1)
    2. [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer)
    3. [`SentenceTransformer.encode`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode)
    4. [`quantize_embeddings()`](https://www.sbert.net/docs/package_reference/util/quantization.html#sentence_transformers.util.quantization.quantize_embeddings)


```python
from sentence_transformers import SentenceTransformer
from sentence_transformers.quantization import quantize_embeddings
from datasets import load_dataset

# 1. Load an embedding model
model = SentenceTransformer("mixedbread-ai/mxbai-embed-large-v1")

# 2. Prepare an example calibration dataset
corpus = load_dataset("google-research-datasets/nq_open", split="train[:1000]")["question"]
calibration_embeddings = model.encode(corpus)

# 3. Encode some text without quantization & apply quantization afterwards
embeddings = model.encode(["I am driving to the lake.", "It is a beautiful day."])
int8_embeddings = quantize_embeddings(
    embeddings,
    precision="int8",
    calibration_embeddings=calibration_embeddings,
)
```

다음에서 기본 `float32` 임베딩과 `int8` 스칼라 임베딩의 형상, 크기, `numpy` dtype 차이를 확인할 수 있습니다.

```python
>>> embeddings.shape
(2, 1024)
>>> embeddings.nbytes
8192
>>> embeddings.dtype
float32
>>> int8_embeddings.shape
(2, 1024)
>>> int8_embeddings.nbytes
2048
>>> int8_embeddings.dtype
int8
```

### 이진 양자화와 스칼라 양자화 결합하기

이진 양자화와 스칼라 양자화를 결합하면 두 방식의 장점, 즉 이진 임베딩의 매우 빠른 속도와 점수를 재계산하는 스칼라 임베딩의 뛰어난 성능 보존을 모두 얻을 수 있습니다. Wikipedia의 텍스트 4,100만 개를 대상으로 이 접근 방식을 실제로 구현한 예는 아래의 [데모](#demo)를 참고하세요. 해당 구성의 파이프라인은 다음과 같습니다.

1. [`mixedbread-ai/mxbai-embed-large-v1`](https://huggingface.co/mixedbread-ai/mxbai-embed-large-v1) SentenceTransformer 모델로 쿼리를 임베딩합니다.
1. `sentence-transformers` 라이브러리의 [`quantize_embeddings`](https://www.sbert.net/docs/package_reference/util/quantization.html#sentence_transformers.util.quantization.quantize_embeddings) 함수로 쿼리를 이진으로 양자화합니다.
1. 양자화된 쿼리로 이진 인덱스(이진 임베딩 4,100만 개, 메모리/디스크 공간 5.2GB)를 검색해 상위 40개 문서를 찾습니다.
1. 디스크에 있는 int8 인덱스(int8 임베딩 4,100만 개, 메모리 0바이트, 디스크 공간 47.5GB)에서 상위 40개 문서를 즉석에서 불러옵니다.
1. float32 쿼리와 int8 임베딩으로 상위 40개 문서의 점수를 다시 계산해 상위 10개 문서를 얻습니다.
1. 상위 10개 문서를 점수순으로 정렬해 표시합니다.

이 접근 방식에서는 인덱스에 5.2GB의 메모리와 52GB의 디스크 공간을 사용합니다. 이는 메모리 200GB와 디스크 공간 200GB가 필요한 일반 검색보다 훨씬 적은 양입니다. 특히 규모를 더 키울수록 지연 시간과 비용이 모두 눈에 띄게 줄어듭니다.

## 추가 확장

임베딩 양자화는 [마트료시카 임베딩](../../training/matryoshka/README.md)처럼 검색 효율을 높이는 다른 접근 방식과 결합할 수 있습니다. 또한 [검색과 재순위화](../retrieve_rerank/README.md)도 양자화된 임베딩과 매우 잘 어울립니다. 즉, 여전히 Cross-Encoder로 재순위화할 수 있습니다.

## 데모

다음 데모는 이진 검색과 스칼라(`int8`) 점수 재계산을 결합한 `exact` 검색의 효율성을 보여 줍니다. 이 해결책에는 이진 인덱스용 메모리 5GB와 이진 및 스칼라 인덱스용 디스크 공간 50GB가 필요하며, 일반 `float32` 검색에 필요한 메모리와 디스크 공간 200GB보다 훨씬 적습니다. 게다가 검색 속도도 훨씬 빠릅니다.

<iframe
 src="https://sentence-transformers-quantized-retrieval.hf.space"
 frameborder="0"
 width="100%"
 height="1000"
></iframe>
<p></p> <!-- Force a newline -->

## 직접 해 보기

다음 스크립트를 사용해 검색 등에 쓰는 임베딩 양자화를 실험해 볼 수 있습니다. 세 가지 범주가 있습니다.

- **권장 검색**:
    - [semantic_search_recommended.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/applications/embedding-quantization/semantic_search_recommended.py): 이 스크립트는 위의 데모와 마찬가지로 이진 검색과 스칼라 점수 재계산을 결합해 저렴하고 효율적이며 성능이 좋은 검색을 수행합니다.
- **사용법**:
    - [semantic_search_faiss.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/applications/embedding-quantization/semantic_search_faiss.py): 이 스크립트는 [`semantic_search_faiss`](https://www.sbert.net/docs/package_reference/util/quantization.html#sentence_transformers.util.quantization.semantic_search_faiss) 유틸리티 함수를 사용해 FAISS로 이진 또는 스칼라 양자화, 검색, 점수 재계산을 수행하는 일반적인 사용법을 보여 줍니다.
    - [semantic_search_usearch.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/applications/embedding-quantization/semantic_search_usearch.py): 이 스크립트는 [`semantic_search_usearch`](https://www.sbert.net/docs/package_reference/util/quantization.html#sentence_transformers.util.quantization.semantic_search_usearch) 유틸리티 함수를 사용해 USearch로 이진 또는 스칼라 양자화, 검색, 점수 재계산을 수행하는 일반적인 사용법을 보여 줍니다.
- **벤치마크**:
    - [semantic_search_faiss_benchmark.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/applications/embedding-quantization/semantic_search_faiss_benchmark.py): 이 스크립트에는 FAISS를 사용하는 `float32` 검색, 이진 검색 + 점수 재계산, 스칼라 검색 + 점수 재계산의 검색 속도 벤치마크가 있습니다. [`semantic_search_faiss`](https://www.sbert.net/docs/package_reference/util/quantization.html#sentence_transformers.util.quantization.semantic_search_faiss) 유틸리티 함수를 사용합니다. 벤치마크에서는 특히 `ubinary`의 속도가 향상되었습니다.
    - [semantic_search_usearch_benchmark.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/applications/embedding-quantization/semantic_search_usearch_benchmark.py): 이 스크립트에는 USearch를 사용하는 `float32` 검색, 이진 검색 + 점수 재계산, 스칼라 검색 + 점수 재계산의 검색 속도 벤치마크가 있습니다. [`semantic_search_usearch`](https://www.sbert.net/docs/package_reference/util/quantization.html#sentence_transformers.util.quantization.semantic_search_usearch) 유틸리티 함수를 사용합니다. 실험에 따르면 최신 하드웨어에서 속도가 크게 향상되며, 특히 `int8`에서 그렇습니다.
