<!-- 원문: https://www.sbert.net/docs/sentence_transformer/pretrained_models.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 사전 학습 모델

Sentence Transformers Hugging Face 조직을 통해 다양한 사전 학습 Sentence Transformers 모델을 제공합니다. 또한 6,000개가 넘는 커뮤니티 Sentence Transformers 모델이 Hugging Face Hub에 공개되어 있습니다. 모든 모델은 다음에서 찾을 수 있습니다.

- **원본 모델**: [Sentence Transformers Hugging Face 조직](https://huggingface.co/models?library=sentence-transformers&author=sentence-transformers).
- **커뮤니티 모델**: [Hugging Face의 모든 Sentence Transformer 모델](https://huggingface.co/models?library=sentence-transformers).

!!! note

    `sentence-transformers` 라이브러리 태그는 네 가지 모델 유형이 모두 공유하므로, 위의 커뮤니티 링크는 Cross Encoder, Sparse Encoder, Multi-Vector Encoder 모델도 반환합니다. 이 중 하나로 바로 가려면 `cross-encoder`, `sparse`, `multi-vector` 태그를 추가하세요.

!!! info "모델 불러오기"

    [Sentence Transformers Hugging Face 조직](https://huggingface.co/models?library=sentence-transformers&author=sentence-transformers)의 모델은 `sentence-transformers/` 접두사를 생략할 수 있습니다. 다른 조직의 모델은 아래의 `Qwen/Qwen3-Embedding-0.6B`처럼 전체 모델 ID를 포함하세요.

    `hf auth login`으로 로그인하면 Hugging Face Hub의 속도 제한이 완화되고, 계정이 읽을 수 있는 비공개 모델이나 접근 제한(gated) 모델에 접근할 수 있습니다. [로그인 안내](../installation.md#log-in-to-hugging-face)를 참고하세요.

이 모델들은 모두 다음과 같이 쉽게 다운로드해 사용할 수 있습니다.


```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("Qwen/Qwen3-Embedding-0.6B")

query = "Which planet is known as the Red Planet?"
documents = [
    "Jupiter is the largest planet in our solar system.",
    "Mars gets its reddish color from iron minerals in its soil.",
    "Photosynthesis lets plants turn sunlight into energy.",
]

query_embedding = model.encode_query(query)
document_embeddings = model.encode_document(documents)
print(query_embedding.shape, document_embeddings.shape)
# (1024,) (3, 1024)

scores = model.similarity(query_embedding, document_embeddings)[0]
for index in scores.argsort(descending=True):
    print(f"{scores[index]:.4f}: {documents[index]}")
# 0.6115: Mars gets its reddish color from iron minerals in its soil.
# 0.4360: Jupiter is the largest planet in our solar system.
# 0.1893: Photosynthesis lets plants turn sunlight into energy.
```

!!! note

    강력한 Sentence Transformer 모델을 찾을 때 [대규모 텍스트 임베딩 벤치마크 리더보드](https://huggingface.co/spaces/mteb/leaderboard)를 참고해 보세요. 다음 사항에 주의하세요.

    - **모델 크기**: 과도한 하드웨어 없이는 사용하기 어려울 수 있는 큰 모델을 필터링해 제외할 것을 권장합니다.
    - **실험이 핵심입니다**: 리더보드에서 성능이 좋은 모델이 실제 작업에서도 반드시 잘하는 것은 아니므로, 유망한 여러 모델을 실험하는 것이 **매우 중요합니다**.

!!! tip

    모델의 추론 속도를 최대 2~3배까지 높이는 방법은 [Sentence Transformer > 추론 속도 높이기](usage/efficiency.md)를 읽어 보세요.


## 원본 모델

다음 표는 일부 모델의 개요를 제공합니다. 문장 임베딩 품질(Performance Sentence Embeddings)과 검색 쿼리 및 단락 임베딩 품질(Performance Semantic Search)을 광범위하게 평가했습니다.

**all-*** 모델은 사용할 수 있는 모든 학습 데이터(10억 개가 넘는 학습 쌍)로 학습했으며 **범용** 모델로 설계되었습니다. [**sentence-transformers/all-mpnet-base-v2**](https://huggingface.co/sentence-transformers/all-mpnet-base-v2) 모델의 품질이 가장 좋으며, [**sentence-transformers/all-MiniLM-L6-v2**](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2)는 5배 빠르면서도 품질이 좋습니다. 평가한 원본 모델을 모두 보려면 *All models*를 켜세요.


[Iframe 예제](https://www.sbert.net/_static/html/models_en_sentence_embeddings.html)

---

## 시맨틱 검색 모델

다음 모델은 **시맨틱 검색**을 위해 특별히 학습되었습니다. 질문 / 검색 쿼리가 주어지면 관련 텍스트 구절을 찾을 수 있습니다. 자세한 내용은 [사용법 > 시맨틱 검색](../../examples/sentence_transformer/applications/semantic-search/README.md)을 참고하세요.

!!! info "문서"

    1. [sentence-transformers/multi-qa-mpnet-base-cos-v1](https://huggingface.co/sentence-transformers/multi-qa-mpnet-base-cos-v1)
    2. [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer)
    3. [`SentenceTransformer.encode`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode)
    4. [`SentenceTransformer.similarity`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.similarity)


```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("sentence-transformers/multi-qa-mpnet-base-cos-v1")

query_embedding = model.encode("How big is London")
passage_embeddings = model.encode([
    "London is known for its financial district",
    "London has 9,787,426 inhabitants at the 2011 census",
    "The United Kingdom is the fourth largest exporter of goods in the world",
])

similarity = model.similarity(query_embedding, passage_embeddings)
# => tensor([[0.4659, 0.6142, 0.2697]])
```


### Multi-QA 모델

다음 모델은 StackExchange, Yahoo Answers, Google과 Bing 검색 쿼리 등 다양한 출처와 분야의 [질문-답변 쌍 2억 1,500만 개](https://huggingface.co/sentence-transformers/multi-qa-MiniLM-L6-dot-v1#training)로 학습했습니다. 이 모델들은 여러 검색 작업과 분야에서 성능이 좋습니다.

다음 모델은 내적 유사도 점수와 함께 사용하도록 튜닝되었습니다.

| 모델 | 시맨틱 검색 성능(데이터세트 6개) | 초당 쿼리 수(GPU / CPU) | 
| --- | :---: | :---: |
| [sentence-transformers/multi-qa-mpnet-base-dot-v1](https://huggingface.co/sentence-transformers/multi-qa-mpnet-base-dot-v1) | 57.60 | 4,000 / 170 |
| [sentence-transformers/multi-qa-distilbert-dot-v1](https://huggingface.co/sentence-transformers/multi-qa-distilbert-dot-v1) | 52.51 | 7,000 / 350 |
| [sentence-transformers/multi-qa-MiniLM-L6-dot-v1](https://huggingface.co/sentence-transformers/multi-qa-MiniLM-L6-dot-v1) | 49.19 | 18,000 / 750 |

다음 모델은 길이가 1인 정규화된 벡터를 생성하며, 유사도 함수로 내적, 코사인 유사도, 유클리드 거리를 사용할 수 있습니다.

| 모델 | 시맨틱 검색 성능(데이터세트 6개) | 초당 쿼리 수(GPU / CPU) | 
| --- | :---: | :---: |
| [sentence-transformers/multi-qa-mpnet-base-cos-v1](https://huggingface.co/sentence-transformers/multi-qa-mpnet-base-cos-v1) | 57.46 | 4,000 / 170 |
| [sentence-transformers/multi-qa-distilbert-cos-v1](https://huggingface.co/sentence-transformers/multi-qa-distilbert-cos-v1) | 52.83 | 7,000 / 350 |
| [sentence-transformers/multi-qa-MiniLM-L6-cos-v1](https://huggingface.co/sentence-transformers/multi-qa-MiniLM-L6-cos-v1) | 51.83 | 18,000 / 750 |

### MSMARCO 구절 모델

다음 모델은 Bing 검색의 실제 쿼리 50만 개와 다양한 웹 출처의 관련 구절이 들어 있는 [MSMARCO 구절 순위 데이터세트](https://github.com/microsoft/MSMARCO-Passage-Ranking)로 학습했습니다. MSMARCO 데이터세트가 다양하므로 이 모델들은 다른 분야에서도 성능이 좋습니다.

다음 모델은 내적 유사도 점수와 함께 사용하도록 튜닝되었습니다.

| 모델 | MSMARCO MRR@10 개발 세트 | 시맨틱 검색 성능(데이터세트 6개) | 초당 쿼리 수(GPU / CPU) | 
| --- | :---: | :---: | :---: |
| [sentence-transformers/msmarco-bert-base-dot-v5](https://huggingface.co/sentence-transformers/msmarco-bert-base-dot-v5) | 38.08 | 52.11 | 4,000 / 170 |
| [sentence-transformers/msmarco-distilbert-dot-v5](https://huggingface.co/sentence-transformers/msmarco-distilbert-dot-v5) | 37.25 | 49.47 | 7,000 / 350 |
| [sentence-transformers/msmarco-distilbert-base-tas-b](https://huggingface.co/sentence-transformers/msmarco-distilbert-base-tas-b) | 34.43 | 49.25 | 7,000 / 350 |

다음 모델은 길이가 1인 정규화된 벡터를 생성하며, 유사도 함수로 내적, 코사인 유사도, 유클리드 거리를 사용할 수 있습니다.

| 모델 | MSMARCO MRR@10 개발 세트 | 시맨틱 검색 성능(데이터세트 6개) | 초당 쿼리 수(GPU / CPU) | 
| --- | :---: | :---: | :---: |
| [sentence-transformers/msmarco-distilbert-cos-v5](https://huggingface.co/sentence-transformers/msmarco-distilbert-cos-v5) | 33.79 | 44.98 | 7,000 / 350 |
| [sentence-transformers/msmarco-MiniLM-L12-cos-v5](https://huggingface.co/sentence-transformers/msmarco-MiniLM-L12-cos-v5) | 32.75 | 43.89 | 11,000 / 400 |
| [sentence-transformers/msmarco-MiniLM-L6-cos-v5](https://huggingface.co/sentence-transformers/msmarco-MiniLM-L6-cos-v5) | 32.27 | 42.16 | 18,000 / 750 |

[MSMARCO 모델 - 자세한 내용](https://www.sbert.net/docs/pretrained-models/msmarco-v5.html)

---

## 다국어 모델
다음 모델은 여러 언어로 된 같은 텍스트에 대해 비슷한 임베딩을 생성합니다. 입력 언어를 지정할 필요가 없습니다. 자세한 내용은 논문 [Making Monolingual Sentence Embeddings Multilingual using Knowledge Distillation](https://huggingface.co/papers/2004.09813)에 있습니다. 사용한 50개 이상의 언어는 다음과 같습니다. ar, bg, ca, cs, da, de, el, en, es, et, fa, fi, fr, fr-ca, gl, gu, he, hi, hr, hu, hy, id, it, ja, ka, ko, ku, lt, lv, mk, mn, mr, ms, my, nb, nl, pl, pt, pt-br, ro, ru, sk, sl, sq, sr, sv, th, tr, uk, ur, vi, zh-cn, zh-tw.

### 의미적 유사도 모델

다음 모델은 한 언어 안에서 또는 여러 언어 사이에서 의미가 비슷한 문장을 찾습니다.

- **[sentence-transformers/distiluse-base-multilingual-cased-v1](https://huggingface.co/sentence-transformers/distiluse-base-multilingual-cased-v1)**: [다국어 Universal Sentence Encoder](https://huggingface.co/papers/1907.04307)의 다국어 지식 증류 버전. 아랍어, 중국어, 네덜란드어, 영어, 프랑스어, 독일어, 이탈리아어, 한국어, 폴란드어, 포르투갈어, 러시아어, 스페인어, 튀르키예어 등 15개 언어를 지원합니다.
- **[sentence-transformers/distiluse-base-multilingual-cased-v2](https://huggingface.co/sentence-transformers/distiluse-base-multilingual-cased-v2)**: [다국어 Universal Sentence Encoder](https://huggingface.co/papers/1907.04307)의 다국어 지식 증류 버전. 50개 이상의 언어를 지원하지만 v1 모델보다 성능이 약간 떨어집니다.
- **[sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2](https://huggingface.co/sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2)** - [sentence-transformers/paraphrase-MiniLM-L12-v2](https://huggingface.co/sentence-transformers/paraphrase-MiniLM-L12-v2)의 다국어 버전으로, 50개 이상의 언어로 된 병렬 데이터로 학습했습니다.
- **[sentence-transformers/paraphrase-multilingual-mpnet-base-v2](https://huggingface.co/sentence-transformers/paraphrase-multilingual-mpnet-base-v2)** - [sentence-transformers/paraphrase-mpnet-base-v2](https://huggingface.co/sentence-transformers/paraphrase-mpnet-base-v2)의 다국어 버전으로, 50개 이상의 언어로 된 병렬 데이터로 학습했습니다.

### 이중 언어 텍스트 마이닝

이중 언어 텍스트 마이닝(bitext mining)은 두 언어에서 서로 번역된 문장 쌍을 찾는 과정입니다. 사용 사례가 이에 해당한다면 다음 모델의 성능이 가장 좋습니다.

- **[sentence-transformers/LaBSE](https://huggingface.co/sentence-transformers/LaBSE)** - [LaBSE](https://huggingface.co/papers/2007.01852) 모델. 109개 언어를 지원합니다. 여러 언어에서 번역 쌍을 찾는 데 잘 동작합니다. [여기](https://huggingface.co/papers/2004.09813)에 자세히 나와 있듯이, LaBSE는 서로 번역 관계가 아닌 문장 쌍의 유사도를 평가하는 데는 성능이 떨어집니다.

[학습 예제 > 다국어 모델](../../examples/sentence_transformer/training/multilingual/README.md)을 따르면 모델을 새로운 언어로 쉽게 확장할 수 있습니다.

## 멀티모달 모델

Sentence Transformers는 텍스트를 이미지, 오디오, 비디오와 함께 공동 벡터 공간에 임베딩할 수 있는 멀티모달 모델을 지원합니다. 이를 통해 텍스트로 이미지 검색, 이미지로 이미지 검색, 이미지 군집화, 제로샷 분류 같은 교차 모달 작업이 가능합니다.

!!! note "참고"

    추론 안내와 작성 시점에 지원되는 멀티모달 모델의 개요는 [멀티모달 임베딩과 리랭커 모델](https://huggingface.co/blog/multimodal-sentence-transformers) 블로그 글을 참고하세요.


!!! tip

    멀티모달 모델에는 추가 의존성이 필요합니다. 예를 들어 이미지 지원은 `pip install -U "sentence-transformers[image]"`로 설치합니다. 모든 옵션은 [설치](../installation.md)를 참고하세요.

모델이 지원하는 모달리티는 [`modalities`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.modalities) 프로퍼티와 [`supports()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.supports) 메서드로 확인할 수 있습니다.


```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("Qwen/Qwen3-VL-Embedding-2B")
print(model.modalities)
# => ['text', 'image', 'video', 'message']
print(model.supports("image"))
# => True
print(model.supports("audio"))
# => False
```

### 이미지와 텍스트 모델

이미지-텍스트 모델은 이미지와 텍스트를 모두 같은 벡터 공간에 임베딩합니다.

초기 Sentence Transformers 이미지-텍스트 모델은 CLIP을 기반으로 합니다. 텍스트로 이미지 검색, 이미지로 이미지 검색, 이미지 군집화, 제로샷 이미지 분류에 관한 자세한 내용은 [사용법 > 이미지 검색](../../examples/sentence_transformer/applications/image-search/README.md)을 참고하세요.

사용할 수 있는 CLIP 모델과 제로샷 ImageNet 검증 데이터세트에서의 Top 1 정확도는 다음과 같습니다.

| 모델 | Top 1 성능 |
| --- | :---: |
| [sentence-transformers/clip-ViT-L-14](https://huggingface.co/sentence-transformers/clip-ViT-L-14) | 75.4 |
| [sentence-transformers/clip-ViT-B-16](https://huggingface.co/sentence-transformers/clip-ViT-B-16) | 68.1 |
| [sentence-transformers/clip-ViT-B-32](https://huggingface.co/sentence-transformers/clip-ViT-B-32) | 63.3 |

다음 다국어 텍스트-이미지 모델도 제공합니다.

- **[sentence-transformers/clip-ViT-B-32-multilingual-v1](https://huggingface.co/sentence-transformers/clip-ViT-B-32-multilingual-v1)** - [다국어 지식 증류](https://huggingface.co/papers/2004.09813)를 사용한 [sentence-transformers/clip-ViT-B-32](https://huggingface.co/sentence-transformers/clip-ViT-B-32) 모델용 다국어 텍스트 인코더. 이 모델은 [sentence-transformers/clip-ViT-B-32](https://huggingface.co/sentence-transformers/clip-ViT-B-32) 모델의 이미지 벡터와 맞도록 50개 이상의 언어로 된 텍스트를 인코딩할 수 있습니다.

최신 멀티모달 모델은 내부 모델과 프로세서에서 지원되는 모달리티를 자동으로 감지하는 통합 [`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer) 모듈을 사용합니다. 이 모델들은 일반적으로 채팅 메시지를 통한 이미지-텍스트 혼합 입력을 비롯해 더 풍부한 입력 형식을 지원합니다. 대표적인 예는 다음과 같습니다.


- **[Qwen/Qwen3-VL-Embedding-2B](https://huggingface.co/Qwen/Qwen3-VL-Embedding-2B)** - 텍스트, 이미지, 그리고 메시지 형식을 통한 이미지-텍스트 혼합 입력을 지원하는 Qwen3-VL 기반 임베딩 모델입니다. 문서 스크린샷 임베딩과 교차 모달 검색에 유용합니다. 파인튜닝 예제는 [학습 예제 > 멀티모달](../../examples/sentence_transformer/training/multimodal/README.md)을 참고하세요.

VLM 기반 모델은 CLIP 모델보다 더 많은 모달리티와 입력 형식을 지원합니다. [`modalities`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.modalities)로 확인할 수 있습니다.


```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("Qwen/Qwen3-VL-Embedding-2B")
print(model.modalities)
# => ['text', 'image', 'video', 'message']
```

`"message"` 모달리티는 모델이 채팅 방식의 메시지 입력을 받는다는 뜻이며, 하나의 입력에 텍스트와 이미지를 결합할 수 있습니다. VLM 기반 모델은 이 방법으로 혼합된 멀티모달 콘텐츠를 처리합니다.

### 오디오와 비디오 모델

[`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer) 모듈은 내부 모델과 프로세서가 제공하는 경우 오디오와 비디오 모달리티도 지원합니다. 오디오 모델은 파일 경로, numpy/torch 배열, `"array"`와 `"sampling_rate"` 키가 있는 딕셔너리, `torchcodec.AudioDecoder` 인스턴스를 받고, 비디오 모델은 파일 경로, numpy/torch 배열, `"array"`와 `"video_metadata"` 키가 있는 딕셔너리, `torchcodec.VideoDecoder` 인스턴스를 받습니다. 사전 학습된 오디오 및 비디오 임베딩 모델이 Hugging Face Hub에 공개되면 다른 모델과 마찬가지로 [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer)로 불러올 수 있습니다.


## INSTRUCTOR 모델
[hkunlp/instructor-large](https://huggingface.co/hkunlp/instructor-large) 같은 일부 INSTRUCTOR 모델은 Sentence Transformers가 기본으로 지원합니다. 이 모델들은 지시문을 염두에 두고 학습했다는 점에서 특별합니다. 일반 Sentence Transformer 모델과 Instructor 모델의 가장 큰 차이는, 후자는 풀링 단계에 지시문 자체를 포함하지 않는다는 것입니다.

다음 모델은 별도 설정 없이 동작합니다.

* [hkunlp/instructor-base](https://huggingface.co/hkunlp/instructor-base)
* [hkunlp/instructor-large](https://huggingface.co/hkunlp/instructor-large)
* [hkunlp/instructor-xl](https://huggingface.co/hkunlp/instructor-xl)

이 모델들은 다음과 같이 사용할 수 있습니다.

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("hkunlp/instructor-large")
embeddings = model.encode(
    [
        "Dynamical Scalar Degree of Freedom in Horava-Lifshitz Gravity",
        "Comparison of Atmospheric Neutrino Flux Calculations at Low Energies",
        "Fermion Bags in the Massive Gross-Neveu Model",
        "QCD corrections to Associated t-tbar-H production at the Tevatron",
    ],
    prompt="Represent the Medicine sentence for clustering: ",
)
print(embeddings.shape)
# => (4, 768)
```

예를 들어 정보 검색에는 다음과 같이 사용합니다.

```python
from sentence_transformers import SentenceTransformer
from sentence_transformers.util import cos_sim

model = SentenceTransformer("hkunlp/instructor-large")
query = "where is the food stored in a yam plant"
query_instruction = (
    "Represent the Wikipedia question for retrieving supporting documents: "
)
corpus = [
    'Yams are perennial herbaceous vines native to Africa, Asia, and the Americas and cultivated for the consumption of their starchy tubers in many temperate and tropical regions. The tubers themselves, also called "yams", come in a variety of forms owing to numerous cultivars and related species.',
    "The disparate impact theory is especially controversial under the Fair Housing Act because the Act regulates many activities relating to housing, insurance, and mortgage loansâ€”and some scholars have argued that the theory's use under the Fair Housing Act, combined with extensions of the Community Reinvestment Act, contributed to rise of sub-prime lending and the crash of the U.S. housing market and ensuing global economic recession",
    "Disparate impact in United States labor law refers to practices in employment, housing, and other areas that adversely affect one group of people of a protected characteristic more than another, even though rules applied by employers or landlords are formally neutral. Although the protected classes vary by statute, most federal civil rights laws protect based on race, color, religion, national origin, and sex as protected traits, and some laws include disability status and other traits as well.",
]
corpus_instruction = "Represent the Wikipedia document for retrieval: "

query_embedding = model.encode(query, prompt=query_instruction)
corpus_embeddings = model.encode(corpus, prompt=corpus_instruction)
similarities = cos_sim(query_embedding, corpus_embeddings)
print(similarities)
# => tensor([[0.8835, 0.7037, 0.6970]])
```

그 밖의 모든 Instructor 모델은 1) `modules.json`에서 `InstructorEmbedding`을 참조하므로 불러올 수 없거나, 2) 불러온 후 `model.set_pooling_include_prompt(include_prompt=False)`를 호출해야 합니다.

## 과학 문헌 유사도 모델
[SPECTER](https://huggingface.co/papers/2004.07180)는 과학 논문 인용으로 학습한 모델이며, 두 출판물의 유사도를 추정하는 데 사용할 수 있습니다. 비슷한 논문을 찾는 데 활용할 수 있습니다.

- **[allenai-specter](https://huggingface.co/sentence-transformers/allenai-specter)** - [시맨틱 검색 Python 예제](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/applications/semantic-search/semantic_search_publications.py) / [시맨틱 검색 Colab 예제](https://colab.research.google.com/drive/12hfBveGHRsxhPIUMmJYrll2lFU4fOX06)
