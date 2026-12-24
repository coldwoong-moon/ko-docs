<!-- 원문: https://www.sbert.net/examples/sentence_transformer/training/multimodal/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 멀티모달 학습

!!! note "참고"

    추론 과정을 따라가 보려면 [멀티모달 임베딩과 리랭커 모델](https://huggingface.co/blog/multimodal-sentence-transformers) 블로그 글을, 이 페이지에서 설명하는 스크립트를 바탕으로 만든 전체 시각적 문서 검색 학습 예제는 [멀티모달 임베딩과 리랭커 모델 학습과 파인튜닝](https://huggingface.co/blog/train-multimodal-sentence-transformers) 블로그 글을 참고하세요.


Sentence Transformer 모델은 멀티모달 입력(텍스트, 이미지, 오디오, 비디오)을 처리할 수 있으므로, 텍스트로 이미지 검색하기나 오디오와 텍스트 매칭 같은 교차 모달 검색 작업이 가능합니다. 핵심은 [`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer) 모듈의 자동 모달리티 감지입니다. 이 모듈은 내부 모델의 프로세서를 검사해 지원되는 모달리티를 판단한 다음, 각 모달리티의 전처리를 투명하게 처리합니다.

따라서 멀티모달 학습은 텍스트 전용 학습과 똑같은 파이프라인, 즉 같은 손실, 같은 트레이너, 같은 평가 도구를 사용합니다. 데이터 콜레이터가 멀티모달 전처리를 자동으로 처리합니다.


## 지원되는 입력 유형

모달리티 지원 여부는 [`model.modalities`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.modalities)와 [`model.supports()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.supports)로 확인하세요. 허용되는 표현, 메타데이터, 모달리티를 결합하는 예제는 [입력 형식](../../../../docs/input_formats.md)을 참고하세요.

## 학습

멀티모달 모델 학습은 텍스트 전용 모델 학습과 같은 단계를 따릅니다. 호환되는 손실 함수라면 무엇이든 사용할 수 있으며, 트레이너와 데이터 콜레이터가 특별한 설정 없이 멀티모달 입력을 처리합니다. 데이터세트는 열마다 다른 모달리티를 섞을 수 있습니다. 예를 들어 텍스트 문자열이 있는 "query" 열과 PIL 이미지가 있는 "document" 열을 함께 둘 수 있습니다.

### 학습 예제: 문서 스크린샷 임베딩

[training_visual_document_retrieval.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/multimodal/training_visual_document_retrieval.py) 스크립트는 시각적 문서 검색을 위해 쿼리와 문서 스크린샷의 쌍으로 [Qwen/Qwen3-VL-Embedding-2B](https://huggingface.co/Qwen/Qwen3-VL-Embedding-2B)를 파인튜닝합니다. 동작 방식은 다음과 같습니다.

**1. 모델 불러오기**: 효율적인 학습 설정으로 모델을 불러옵니다.

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer(
    "Qwen/Qwen3-VL-Embedding-2B",
    model_kwargs={"attn_implementation": "flash_attention_2", "torch_dtype": "bfloat16"},
    processor_kwargs={"min_pixels": 28 * 28, "max_pixels": 600 * 600},
)
```

`model_kwargs`는 더 빠른 학습을 위해 Flash Attention 2와 bfloat16 정밀도를 활성화합니다. `processor_kwargs`는 이미지 해상도의 범위를 제어합니다. `max_pixels`가 작을수록 이미지의 세부 정보를 잃는 대신 메모리 사용량이 줄어듭니다.

**2. 데이터세트 불러오기**: 텍스트 쿼리와 문서 스크린샷 이미지가 짝지어진 [tomaarsen/llamaindex-vdr-en-train-preprocessed](https://huggingface.co/datasets/tomaarsen/llamaindex-vdr-en-train-preprocessed) 데이터세트를 불러옵니다.

```python
from datasets import load_dataset

train_dataset = load_dataset("tomaarsen/llamaindex-vdr-en-train-preprocessed", "train", split="train")
eval_dataset = load_dataset("tomaarsen/llamaindex-vdr-en-train-preprocessed", "eval", split="train")
```

**3. 손실 함수 정의하기**: [`MatryoshkaLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MatryoshkaLoss)로 감싼 [`CachedMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.CachedMultipleNegativesRankingLoss)를 사용합니다. 이 조합은 배치 내 네거티브를 사용해 검색용으로 모델을 학습하면서, 더 작은 차원으로 잘라도 효과적인 임베딩을 만들게 합니다.

```python
from sentence_transformers.sentence_transformer.losses import CachedMultipleNegativesRankingLoss, MatryoshkaLoss

loss = CachedMultipleNegativesRankingLoss(model, mini_batch_size=1)
loss = MatryoshkaLoss(model, loss, matryoshka_dims=[2048, 1536, 1024, 512, 256, 128, 64])
```

**4. 평가하기**: 이미지 말뭉치에 대한 텍스트 쿼리로 [`InformationRetrievalEvaluator`](https://www.sbert.net/docs/package_reference/sentence_transformer/evaluation.html#sentence_transformers.sentence_transformer.evaluation.InformationRetrievalEvaluator)를 사용해 교차 모달 검색 성능을 측정합니다.

```python
from sentence_transformers.sentence_transformer.evaluation import InformationRetrievalEvaluator

eval_evaluator = InformationRetrievalEvaluator(
    queries=eval_queries,       # dict of text queries
    corpus=eval_corpus,         # dict of PIL images
    relevant_docs=eval_relevant_docs,
    name="vdr-eval-hard",
)
```

**5. 학습하기**: 표준 [`SentenceTransformerTrainer`](https://www.sbert.net/docs/package_reference/sentence_transformer/trainer.html#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer)를 사용합니다.

```python
from sentence_transformers.sentence_transformer.trainer import SentenceTransformerTrainer

trainer = SentenceTransformerTrainer(
    model=model,
    args=args,
    train_dataset=train_dataset,
    eval_dataset=eval_dataset,
    loss=loss,
    evaluator=eval_evaluator,
)
trainer.train()
```

학습한 뒤에는 마트료시카 차원별로 모델을 따로 평가해 성능과 효율성의 절충 관계를 측정할 수 있습니다.


## 참고 자료

- [`CachedMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.CachedMultipleNegativesRankingLoss)
- [`MatryoshkaLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MatryoshkaLoss)
- [`InformationRetrievalEvaluator`](https://www.sbert.net/docs/package_reference/sentence_transformer/evaluation.html#sentence_transformers.sentence_transformer.evaluation.InformationRetrievalEvaluator)
- [학습 개요](../../../../docs/sentence_transformer/training_overview.md)
- [손실 개요](../../../../docs/sentence_transformer/loss_overview.md)
- [사전 학습된 모델](../../../../docs/sentence_transformer/pretrained_models.md)
