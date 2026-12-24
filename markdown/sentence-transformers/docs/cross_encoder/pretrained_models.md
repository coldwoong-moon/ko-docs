<!-- 원문: https://www.sbert.net/docs/cross_encoder/pretrained_models.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 사전 학습 모델

Cross Encoder Hugging Face 조직을 통해 다양한 사전 학습 Cross Encoder 모델을 공개했습니다. 또한 수많은 커뮤니티 Cross Encoder 모델이 Hugging Face Hub에 공개되어 있습니다.

- **원본 모델**: [Cross Encoder Hugging Face 조직](https://huggingface.co/models?library=sentence-transformers&author=cross-encoder).
- **커뮤니티 모델**: [Hugging Face의 모든 Cross Encoder 모델](https://huggingface.co/models?library=sentence-transformers&pipeline_tag=text-ranking).

!!! note

    `sentence-transformers` 라이브러리 태그는 네 가지 모델 유형이 모두 공유하며, Cross Encoder는 그 위에 적용할 깔끔한 단일 필터가 없는 유일한 유형입니다. 위의 커뮤니티 링크는 `text-ranking` 파이프라인 태그를 사용하며, 리랭커는 포함하지만 이 페이지 아래쪽에 있는 분류 모델은 포함하지 않습니다. 최근 버전으로 학습한 모델에는 `cross-encoder` 태그도 붙지만, 이 페이지의 모델 대부분은 그 태그보다 먼저 나왔습니다. Sparse Encoder와 Multi-Vector Encoder 모델에는 `sparse`와 `multi-vector`가 이에 해당하며, 라이브러리 태그만 사용했을 때 반환되는 모델의 대부분은 밀집 Sentence Transformer 모델입니다.

이 모델들은 모두 다음과 같이 쉽게 다운로드해 사용할 수 있습니다.

!!! info "모델 불러오기"

    `hf auth login`으로 로그인하면 Hugging Face Hub의 속도 제한이 완화되고, 계정이 읽을 수 있는 비공개 모델이나 접근 제한(gated) 모델에 접근할 수 있습니다. [로그인 안내](../installation.md#log-in-to-hugging-face)를 참고하세요.


```python
from sentence_transformers import CrossEncoder
import torch

# Load https://huggingface.co/cross-encoder/ms-marco-MiniLM-L6-v2
model = CrossEncoder("cross-encoder/ms-marco-MiniLM-L6-v2", activation_fn=torch.nn.Sigmoid())
scores = model.predict([
    ("How many people live in Berlin?", "Berlin had a population of 3,520,031 registered inhabitants in an area of 891.82 square kilometers."),
    ("How many people live in Berlin?", "Berlin is well known for its museums."),
])
# => array([0.9998173 , 0.01312432], dtype=float32)
```

Cross-Encoder는 쌍을 입력으로 요구하고 점수(Sigmoid 활성화 함수를 사용하면 0~1)를 출력합니다. 대부분의 모델은 텍스트 쌍을 다루지만, 일부는 이미지 같은 텍스트가 아닌 입력도 지원합니다([멀티모달 리랭커](#multimodal-rerankers) 참고). Cross-Encoder는 개별 문장에는 동작하지 않으며 개별 텍스트의 임베딩을 계산하지 않습니다.

## MS MARCO

[MS MARCO 구절 검색](https://github.com/microsoft/MSMARCO-Passage-Ranking)은 Bing 검색 엔진의 실제 사용자 쿼리와 관련 텍스트 구절 주석이 있는 대규모 데이터세트입니다. 이 데이터세트로 학습한 모델은 검색 시스템의 리랭커로 매우 효과적입니다.

!!! note

    이 모델들을 `activation_fn=torch.nn.Sigmoid()`로 초기화하면 모델이 0과 1 사이의 점수를 반환하도록 강제할 수 있습니다. 그렇지 않으면 원시 값은 대략 -10과 10 사이일 수 있습니다.


| 모델 이름 | NDCG@10(TREC DL 19) | MRR@10(MS Marco Dev) | 초당 문서 수 |
| --- | :---: | :---: | ---: |
| [cross-encoder/ms-marco-TinyBERT-L2-v2](https://huggingface.co/cross-encoder/ms-marco-TinyBERT-L2) | 69.84 | 32.56 | 9000
| [cross-encoder/ms-marco-MiniLM-L2-v2](https://huggingface.co/cross-encoder/ms-marco-MiniLM-L2-v2) | 71.01 | 34.85 | 4100
| [cross-encoder/ms-marco-MiniLM-L4-v2](https://huggingface.co/cross-encoder/ms-marco-MiniLM-L4-v2) | 73.04 | 37.70 | 2500
| **[cross-encoder/ms-marco-MiniLM-L6-v2](https://huggingface.co/cross-encoder/ms-marco-MiniLM-L6-v2)** | 74.30 | 39.01 | 1800
| [cross-encoder/ms-marco-MiniLM-L12-v2](https://huggingface.co/cross-encoder/ms-marco-MiniLM-L12-v2) | 74.31 | 39.02 | 960
| [cross-encoder/ms-marco-electra-base](https://huggingface.co/cross-encoder/ms-marco-electra-base) | 71.99 | 36.41 | 340 |

사용법에 관한 자세한 내용은 [검색과 재순위화](../../examples/sentence_transformer/applications/retrieve_rerank/README.md)를 참고하세요.

## SQuAD (QNLI)

QNLI는 [SQuAD 데이터세트](https://rajpurkar.github.io/SQuAD-explorer/)([HF](https://huggingface.co/datasets/rajpurkar/squad))를 기반으로 하며 [GLUE 벤치마크](https://huggingface.co/papers/1804.07461)([HF](https://huggingface.co/datasets/nyu-mll/glue))에서 도입되었습니다. 주석자가 Wikipedia의 구절을 받아 그 구절로 답할 수 있는 질문을 만들었습니다. 이 모델들은 구절이 질문에 답하면 더 높은 점수를 출력합니다.

| 모델 이름 | QNLI 개발 세트 정확도 |
| --- | :---: |
| [cross-encoder/qnli-distilroberta-base](https://huggingface.co/cross-encoder/qnli-distilroberta-base) | 90.96 |
| [cross-encoder/qnli-electra-base](https://huggingface.co/cross-encoder/qnli-electra-base) | 93.21 |

## STSbenchmark

다음 모델은 이렇게 사용할 수 있습니다.

```python
from sentence_transformers import CrossEncoder

model = CrossEncoder("cross-encoder/stsb-roberta-base")
scores = model.predict([("It's a wonderful day outside.", "It's so sunny today!"), ("It's a wonderful day outside.", "He drove to work earlier.")])
# => array([0.60443085, 0.00240758], dtype=float32)
```

주어진 문장 쌍의 의미적 유사도를 나타내는 0...1 점수를 반환합니다.

| 모델 이름 | STSbenchmark 테스트 성능 |
| --- | :---: |
| [cross-encoder/stsb-TinyBERT-L4](https://huggingface.co/cross-encoder/stsb-TinyBERT-L4) | 85.50 |
| [cross-encoder/stsb-distilroberta-base](https://huggingface.co/cross-encoder/stsb-distilroberta-base) | 87.92 |
| [cross-encoder/stsb-roberta-base](https://huggingface.co/cross-encoder/stsb-roberta-base) | 90.17 |
| [cross-encoder/stsb-roberta-large](https://huggingface.co/cross-encoder/stsb-roberta-large) | 91.47 |

## Quora 중복 질문

이 모델들은 [Quora 중복 질문 데이터세트](https://huggingface.co/datasets/sentence-transformers/quora-duplicates)로 학습했습니다. STSb 모델처럼 사용할 수 있으며, 두 질문이 중복 질문일 확률을 나타내는 0...1 점수를 제공합니다.

| 모델 이름 | 개발 세트 평균 정밀도 |
| --- | :---: |
| [cross-encoder/quora-distilroberta-base](https://huggingface.co/cross-encoder/quora-distilroberta-base) | 87.48 |
| [cross-encoder/quora-roberta-base](https://huggingface.co/cross-encoder/quora-roberta-base) | 87.80 |
| [cross-encoder/quora-roberta-large](https://huggingface.co/cross-encoder/quora-roberta-large) | 87.91 |

!!! note

    이 모델은 질문 유사도에는 동작하지 않습니다. "How to learn Java?"와 "How to learn Python?"은 중복 질문이 아니므로 낮은 점수를 받습니다. 질문 유사도에는 Quora 데이터세트로 학습한 [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer)가 훨씬 의미 있는 결과를 냅니다.


## NLI

두 문장이 주어졌을 때 서로 모순되는지, 한쪽이 다른 쪽을 함의하는지, 중립인지 판단합니다. 다음 모델은 [SNLI](https://huggingface.co/datasets/stanfordnlp/snli)와 [MultiNLI](https://huggingface.co/datasets/nyu-mll/multi_nli) 데이터세트로 학습했습니다.

| 모델 이름 | MNLI mismatched 세트 정확도 |
| --- | :---: |
| [cross-encoder/nli-deberta-v3-base](https://huggingface.co/cross-encoder/nli-deberta-v3-base) | 90.04 |
| [cross-encoder/nli-deberta-base](https://huggingface.co/cross-encoder/nli-deberta-base) | 88.08 |
| [cross-encoder/nli-deberta-v3-xsmall](https://huggingface.co/cross-encoder/nli-deberta-v3-xsmall) | 87.77 |
| [cross-encoder/nli-deberta-v3-small](https://huggingface.co/cross-encoder/nli-deberta-v3-small) | 87.55 |
| [cross-encoder/nli-roberta-base](https://huggingface.co/cross-encoder/nli-roberta-base) | 87.47 |
| [cross-encoder/nli-MiniLM2-L6-H768](https://huggingface.co/cross-encoder/nli-MiniLM2-L6-H768) | 86.89 |
| [cross-encoder/nli-distilroberta-base](https://huggingface.co/cross-encoder/nli-distilroberta-base) | 83.98 |

```python
from sentence_transformers import CrossEncoder

model = CrossEncoder("cross-encoder/nli-deberta-v3-base")
scores = model.predict([
    ("A man is eating pizza", "A man eats something"),
    ("A black race car starts up in front of a crowd of people.", "A man is driving down a lonely road."),
])

# Convert scores to labels
label_mapping = ["contradiction", "entailment", "neutral"]
labels = [label_mapping[score_max] for score_max in scores.argmax(axis=1)]
# => ['entailment', 'contradiction']
```

## 멀티모달 리랭커

멀티모달 리랭커는 이미지, 비디오, 오디오, 텍스트 등 서로 다른 모달리티가 포함된 쌍의 점수를 계산할 수 있습니다. 이 모델들은 텍스트 전용 디코더 리랭커와 같은 [`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer) + [`LogitScore`](https://www.sbert.net/docs/package_reference/cross_encoder/modules.html#sentence_transformers.cross_encoder.modules.LogitScore) 아키텍처를 사용하지만, 텍스트가 아닌 입력을 처리할 수 있는 멀티모달 백본을 씁니다. 모델이 특정 모달리티를 지원하는지는 [`modalities`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.modalities)와 [`supports()`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.supports)로 확인할 수 있습니다.


!!! note "참고"

    추론 안내와 작성 시점에 지원되는 멀티모달 모델의 개요는 [멀티모달 임베딩과 리랭커 모델](https://huggingface.co/blog/multimodal-sentence-transformers) 블로그 글을 참고하세요.


다음은 몇 가지 커뮤니티 모델입니다.

- [Qwen/Qwen3-VL-Reranker-2B](https://huggingface.co/Qwen/Qwen3-VL-Reranker-2B)
- [Qwen/Qwen3-VL-Reranker-8B](https://huggingface.co/Qwen/Qwen3-VL-Reranker-8B)
- [nvidia/llama-nemotron-rerank-vl-1b-v2](https://huggingface.co/nvidia/llama-nemotron-rerank-vl-1b-v2)
- [jinaai/jina-reranker-m0](https://huggingface.co/jinaai/jina-reranker-m0)

사용 예제는 [Cross Encoder > 사용법](usage/usage.md)을, 자체 멀티모달 리랭커를 파인튜닝하려면 `examples/cross_encoder/training/multimodal/`의 학습 스크립트를 참고하세요.

## 커뮤니티 모델

커뮤니티의 주목할 만한 모델은 다음과 같습니다.

- [BAAI/bge-reranker-base](https://huggingface.co/BAAI/bge-reranker-base)
- [BAAI/bge-reranker-large](https://huggingface.co/BAAI/bge-reranker-large)
- [BAAI/bge-reranker-v2-m3](https://huggingface.co/BAAI/bge-reranker-v2-m3)
- [BAAI/bge-reranker-v2-gemma](https://huggingface.co/BAAI/bge-reranker-v2-gemma)
- [BAAI/bge-reranker-v2-minicpm-layerwise](https://huggingface.co/BAAI/bge-reranker-v2-minicpm-layerwise)
- [jinaai/jina-reranker-v1-tiny-en](https://huggingface.co/jinaai/jina-reranker-v1-tiny-en)
- [jinaai/jina-reranker-v1-turbo-en](https://huggingface.co/jinaai/jina-reranker-v1-turbo-en)
- [mixedbread-ai/mxbai-rerank-xsmall-v1](https://huggingface.co/mixedbread-ai/mxbai-rerank-xsmall-v1)
- [mixedbread-ai/mxbai-rerank-base-v1](https://huggingface.co/mixedbread-ai/mxbai-rerank-base-v1)
- [mixedbread-ai/mxbai-rerank-large-v1](https://huggingface.co/mixedbread-ai/mxbai-rerank-large-v1)
- [maidalun1020/bce-reranker-base_v1](https://huggingface.co/maidalun1020/bce-reranker-base_v1)
- [Alibaba-NLP/gte-reranker-modernbert-base](https://huggingface.co/Alibaba-NLP/gte-reranker-modernbert-base)
- [Alibaba-NLP/gte-multilingual-reranker-base](https://huggingface.co/Alibaba-NLP/gte-multilingual-reranker-base)
