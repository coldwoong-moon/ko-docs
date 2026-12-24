<!-- 원문: https://www.sbert.net/examples/sentence_transformer/training/ms_marco/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# MS MARCO

[MS MARCO Passage Ranking](https://github.com/microsoft/MSMARCO-Passage-Ranking)은 정보 검색용 모델을 학습하기 위한 대규모 데이터세트입니다. Bing 검색 엔진의 실제 검색 쿼리 약 50만 개와 그 쿼리에 답하는 관련 텍스트 단락으로 이루어집니다.

이 페이지에서는 이 데이터세트로 Sentence Transformer 모델을 **학습**해, 쿼리(핵심어, 구, 질문)가 주어졌을 때 텍스트 단락을 검색하는 데 사용하는 방법을 보여 줍니다.

이 모델들의 사용법이 궁금하다면 [응용 - 검색과 재순위화](../../applications/retrieve_rerank/README.md)를 참고하세요.

직접 모델을 학습하지 않고 바로 사용할 수 있는 **사전 학습된 모델**이 있습니다. 자세한 내용은 [사전 학습된 모델 > MSMARCO Passage 모델](../../../../docs/sentence_transformer/pretrained_models.md#msmarco-passage-models)을 참고하세요.

## 바이 인코더

대규모 모음에서 적합한 문서를 검색하려면 Sentence Transformer(바이 인코더라고도 함) 모델을 사용해야 합니다. 문서들은 고정 크기의 임베딩으로 독립적으로 인코딩됩니다. 쿼리도 같은 벡터 공간에 임베딩됩니다. 그러면 코사인 유사도나 내적을 사용해 관련 문서를 찾을 수 있습니다.

![BiEncoder](https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/BiEncoder.png)

이 페이지에서는 MS MARCO 데이터세트로 **바이 인코더를 학습**하는 두 가지 전략을 설명합니다.

### MultipleNegativesRankingLoss

**학습 코드: [train_bi_encoder_mnrl.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/ms_marco/train_bi_encoder_mnrl.py)**

[`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)를 사용할 때는 트리플렛 `(query, positive_passage, negative_passage)`를 제공합니다. 여기서 `positive_passage`는 쿼리와 관련된 단락이고 `negative_passage`는 쿼리와 관련 없는 단락입니다. 말뭉치의 모든 쿼리, 포지티브 단락, 네거티브 단락의 임베딩을 계산한 다음, 다음 목표를 최적화합니다. `` (query, positive_passage)` pair must be close in the vector space, while ``(query, negative_passage)\`\`는 벡터 공간에서 멀어야 합니다.

학습을 더 개선하기 위해 **배치 내 네거티브**를 사용합니다.


![MultipleNegativesRankingLoss](https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/MultipleNegativeRankingLoss.png)

모든 `queries`, `positive_passages`, `negative_passages`를 벡터 공간에 임베딩합니다. 일치하는 `(query_i, positive_passage_i)`는 가까워야 하고, `query`와 배치의 다른 모든 트리플렛에 있는 다른 모든 (포지티브/네거티브) 단락 사이의 거리는 멀어야 합니다. 배치 크기가 64이면 쿼리 하나를 64+64=128개의 단락과 비교하며, 그중 단 하나의 단락만 가깝고 나머지 127개는 벡터 공간에서 멀어야 합니다.

**학습을 개선**하는 한 가지 방법은 **어려운 네거티브**라고도 하는 아주 좋은 네거티브를 고르는 것입니다. 이 네거티브는 포지티브 단락과 매우 비슷해 보이지만 쿼리와는 관련이 없어야 합니다.

어려운 네거티브는 다음과 같이 찾습니다. 기존 검색 시스템(예: 어휘 검색 및 다른 바이 인코더 검색 시스템)을 사용해 각 쿼리와 가장 관련 있는 단락을 찾습니다. 그런 다음 강력한 [cross-encoder/ms-marco-MiniLM-L6-v2](https://huggingface.co/cross-encoder/ms-marco-MiniLM-L6-v2) [Cross-Encoder](../../../cross_encoder/applications/README.md)를 사용해, 찾은 `(query, passage)` 쌍의 점수를 계산합니다. 이런 쌍 1억 6천만 개의 점수를 [MS MARCO Mined Triplet 데이터세트 컬렉션](https://huggingface.co/collections/sentence-transformers/ms-marco-mined-triplets-6644d6f1ff58c5103fe65f23)에서 제공합니다.

[`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)를 사용할 때는 트리플렛 `(query, positive_passage, negative_passage)`의 `negative_passage`가 실제로 쿼리와 관련이 없도록 해야 합니다. 안타깝게도 MS MARCO 데이터세트는 **중복이 매우 심하며**, 쿼리당 평균 한 개의 단락만 관련 있다고 표시되어 있어도 실제로는 사람이 관련 있다고 여길 단락이 많이 들어 있습니다. 이런 단락이 **네거티브로 전달되지 않도록** 해야 합니다. 이를 위해 관련 단락과 마이닝한 어려운 네거티브의 CrossEncoder 점수 사이에 일정한 임계값을 보장합니다. 기본적으로 임계값은 3으로 설정합니다. `(query, positive_passage)`가 CrossEncoder에서 9점을 받으면 CrossEncoder 점수가 6점 미만인 네거티브만 고려합니다. 이 임계값 덕분에 트리플렛에 실제 네거티브를 사용하게 됩니다.


이 데이터는 [MS MARCO Mined Triplet 데이터세트 컬렉션](https://huggingface.co/collections/sentence-transformers/ms-marco-mined-triplets-6644d6f1ff58c5103fe65f23)의 아무 데이터세트로 이동해 `triplet-hard` 하위 집합을 사용하면 찾을 수 있습니다. 모든 데이터세트를 합치면 1억 7,570만 개의 트리플렛입니다. 원본 데이터는 [여기](https://huggingface.co/datasets/sentence-transformers/msmarco-hard-negatives)에서 찾을 수 있습니다. 다음과 같이 일부를 불러오세요.

```python
from datasets import load_dataset

train_dataset = load_dataset("sentence-transformers/msmarco-co-condenser-margin-mse-sym-mnrl-mean-v1", "triplet-hard", split="train")
# Dataset({
#     features: ['query', 'positive', 'negative'],
#     num_rows: 11662655
# })
print(train_dataset[0])
# {'query': 'what are the liberal arts?', 'positive': 'liberal arts. 1. the academic course of instruction at a college intended to provide general knowledge and comprising the arts, humanities, natural sciences, and social sciences, as opposed to professional or technical subjects.', 'negative': "Rather than preparing students for a specific career, liberal arts programs focus on cultural literacy and hone communication and analytical skills. They often cover various disciplines, ranging from the humanities to social sciences. 1  Program Levels in Liberal Arts: Associate degree, Bachelor's degree, Master's degree."}
```

### MarginMSE

**학습 코드: [train_bi_encoder_margin_mse.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/ms_marco/train_bi_encoder_margin_mse.py)**

[`MarginMSELoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MarginMSELoss)는 [Hofstätter et al](https://huggingface.co/papers/2010.02666)의 논문을 기반으로 합니다. [`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)로 학습할 때처럼 트리플렛 `(query, passage1, passage2)`를 사용할 수 있습니다. 하지만 [`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)와 달리 passage1과 passage2가 반드시 엄격한 포지티브/네거티브일 필요는 없으며, 주어진 쿼리에 둘 다 관련이 있거나 둘 다 없을 수도 있습니다.

그런 다음 `(query, passage1)`과 `(query, passage2)`의 [Cross-Encoder](../../../cross_encoder/applications/README.md) 점수를 계산합니다. 이런 쌍 1억 6천만 개의 점수를 [msmarco-hard-negatives 데이터세트](https://huggingface.co/datasets/sentence-transformers/msmarco-hard-negatives)에서 제공합니다. 이어서 거리를 계산합니다. `CE_distance = CEScore(query, passage1) - CEScore(query, passage2)`.

Sentence Transformer(즉, 바이 인코더) 학습에서는 `query`, `passage1`, `passage2`를 임베딩으로 인코딩한 다음 `(query, passage1)`과 `(query, passage2)`의 내적을 측정합니다. 여기서도 거리를 측정합니다. `BE_distance = DotScore(query, passage1) - DotScore(query, passage2)`

그런 다음 바이 인코더가 예측한 거리가 Cross-Encoder가 예측한 거리에 가까워지도록 합니다. 즉, `CE_distance`와 `BE_distance` 사이의 평균 제곱 오차(MSE)를 최적화합니다.

[`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)와 비교한 [`MarginMSELoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MarginMSELoss)의 **장점**은 `positive` 단락과 `negative` 단락이 **필요하지 않다**는 것입니다. 앞에서 언급했듯이 MS MARCO에는 중복이 있어 많은 단락의 내용이 같거나 비슷합니다. [`MarginMSELoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MarginMSELoss)를 사용하면 관련 있는 두 단락으로도 문제없이 학습할 수 있습니다. 이 경우 `CE_distance`가 더 작으며, 바이 인코더도 두 단락을 벡터 공간에서 더 가깝게 배치할 것으로 기대합니다.

[`MarginMSELoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MarginMSELoss)의 **단점**은 학습 시간이 더 오래 걸린다는 것입니다. 좋은 결과를 얻으려면 훨씬 더 많은 에포크가 필요합니다. 배치 크기가 64인 [`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)에서는 쿼리 하나를 128개의 단락과 비교합니다. [`MarginMSELoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MarginMSELoss)에서는 쿼리 하나를 두 단락하고만 비교합니다.


### MarginMSE + MultipleNegativesRanking

**학습 코드: [train_bi_encoder_margin_mse_mnrl.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/ms_marco/train_bi_encoder_margin_mse_mnrl.py)**

[`MarginMSELoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MarginMSELoss)와 [`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)를 결합하면 교사 증류를 유지하면서 순수한 MarginMSE에는 없는 배치 내 대조 신호를 되살립니다. 이것이 대표적인 `sentence-transformers/msmarco-distilbert-margin-mse-mnrl-mean-v1` 모델 계열의 바탕이 된 레시피입니다. 어려운 네거티브는 [MS MARCO Mined Triplets 컬렉션](https://huggingface.co/collections/sentence-transformers/ms-marco-mined-triplets-6644d6f1ff58c5103fe65f23)의 13개 데이터세트에서 마이닝합니다. 두 손실은 `compute_loss_from_embeddings`를 통해 순전파 한 번을 공유하므로 최대 메모리는 손실이 하나일 때와 같습니다. 두 손실 모두 정규화하지 않은 임베딩 방식에 맞게 원시 내적으로 점수를 계산합니다. MNRL은 `similarity_fct=dot_score, scale=1.0`을 사용하므로 기본값인 `cos_sim`을 통해 크기 정규화가 슬그머니 다시 들어오지 않습니다.
