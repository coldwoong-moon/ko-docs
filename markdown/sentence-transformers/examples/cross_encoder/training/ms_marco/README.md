<!-- 원문: https://www.sbert.net/examples/cross_encoder/training/ms_marco/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# MS MARCO

[MS MARCO Passage Ranking](https://github.com/microsoft/MSMARCO-Passage-Ranking)은 정보 검색용 모델을 학습하기 위한 대규모 데이터세트입니다. Bing 검색 엔진의 실제 검색 쿼리 약 50만 개와 그 쿼리에 답하는 관련 텍스트 단락으로 이루어집니다. 이 페이지에서는 이 데이터세트로 Cross Encoder 모델을 **학습**해, 쿼리(핵심어, 구, 질문)가 주어졌을 때 텍스트 단락을 검색하는 데 사용하는 방법을 보여 줍니다.

이 모델들의 사용법이 궁금하다면 [응용 - 검색과 재순위화](../../../sentence_transformer/applications/retrieve_rerank/README.md)를 참고하세요. 직접 모델을 학습하지 않고 바로 사용할 수 있는 **사전 학습된 모델**이 있습니다. 자세한 내용은 [MS MARCO용 사전 학습된 Cross-Encoder](../../../../docs/cross_encoder/pretrained_models.md#ms-marco)를 참고하세요.

## Cross Encoder

[Cross Encoder](../../applications/README.md)는 쿼리와 관련 있을 수 있는 단락을 함께 받아, 그 단락이 주어진 쿼리와 얼마나 관련 있는지를 나타내는 점수를 반환합니다. 흔히 원시 출력 예측에 [`torch.nn.Sigmoid`](https://pytorch.org/docs/stable/generated/torch.nn.Sigmoid.html)를 적용해 0과 1 사이의 값으로 변환합니다.


![CrossEncoder](https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/CrossEncoder.png)

[`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder) 모델은 **재순위화**에 자주 사용합니다. 예를 들어 [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer) 모델 / BM25 / Elasticsearch로 검색한, 쿼리와 관련 있을 수 있는 단락 목록이 주어지면 Cross-Encoder가 가장 관련 있는 단락이 결과 목록의 맨 위에 오도록 목록의 순위를 다시 매깁니다.


## 학습 스크립트

MS MARCO로 [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder)를 학습하는, 다양한 손실 함수를 사용한 학습 스크립트를 여러 개 제공합니다.

모든 스크립트에서 모델은 [`CrossEncoderNanoBEIREvaluator`](https://www.sbert.net/docs/package_reference/cross_encoder/evaluation.html#sentence_transformers.cross_encoder.evaluation.CrossEncoderNanoBEIREvaluator)를 통해 [MS MARCO](https://huggingface.co/datasets/sentence-transformers/NanoMSMARCO-bm25), [NFCorpus](https://huggingface.co/datasets/sentence-transformers/NanoNFCorpus-bm25), [NQ](https://huggingface.co/datasets/sentence-transformers/NanoNQ-bm25)의 하위 집합에서 평가됩니다.


- **[training_ms_marco_bce_preprocessed.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/cross_encoder/training/ms_marco/training_ms_marco_bce_preprocessed.py)**:
    이 예제는 [전처리된 MS MARCO 데이터세트](https://huggingface.co/datasets/sentence-transformers/msmarco)에 [`BinaryCrossEntropyLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.BinaryCrossEntropyLoss)를 사용합니다.

- **[training_ms_marco_bce.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/cross_encoder/training/ms_marco/training_ms_marco_bce.py)**:
    이 예제도 [`BinaryCrossEntropyLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.BinaryCrossEntropyLoss)를 사용하지만, `label`이 1 또는 0인 `(query, answer)`로 변환하는 데이터세트 전처리를 학습 스크립트에서 수행합니다.

- **[training_ms_marco_cmnrl.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/cross_encoder/training/ms_marco/training_ms_marco_cmnrl.py)**:
    이 예제는 [`CachedMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.CachedMultipleNegativesRankingLoss)를 사용합니다. 스크립트는 데이터세트를 `(query, answer, negative_1, negative_2, negative_3, negative_4, negative_5)`로 전처리합니다.

- **[training_ms_marco_listnet.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/cross_encoder/training/ms_marco/training_ms_marco_listnet.py)**:
    이 예제는 [`ListNetLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.ListNetLoss)를 사용합니다. 스크립트는 데이터세트를 `labels`가 `[score1, score2, ..., scoreN]`인 `(query, [doc1, doc2, ..., docN])`으로 전처리합니다.

- **[training_ms_marco_lambda.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/cross_encoder/training/ms_marco/training_ms_marco_lambda.py)**:
    이 예제는 [`NDCGLoss2PPScheme`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.NDCGLoss2PPScheme) 손실 체계로 [`LambdaLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.LambdaLoss)를 사용합니다. 스크립트는 데이터세트를 `labels`가 `[score1, score2, ..., scoreN]`인 `(query, [doc1, doc2, ..., docN])`으로 전처리합니다.

- **[training_ms_marco_lambda_preprocessed.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/cross_encoder/training/ms_marco/training_ms_marco_lambda_preprocessed.py)**:
    이 예제는 [전처리된 MS MARCO 데이터세트](https://huggingface.co/datasets/sentence-transformers/msmarco)에 [`NDCGLoss2PPScheme`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.NDCGLoss2PPScheme) 손실 체계로 [`LambdaLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.LambdaLoss)를 사용합니다.

- **[training_ms_marco_lambda_hard_neg.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/cross_encoder/training/ms_marco/training_ms_marco_lambda_hard_neg.py)**:
    이 예제는 [`mine_hard_negatives()`](https://www.sbert.net/docs/package_reference/util/hard_negatives.html#sentence_transformers.util.hard_negatives.mine_hard_negatives)로 어려운 네거티브를 마이닝해 학습 데이터세트의 크기를 늘리는 방식으로 위 예제를 확장합니다.

- **[training_ms_marco_listmle.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/cross_encoder/training/ms_marco/training_ms_marco_listmle.py)**:
    이 예제는 [`ListMLELoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.ListMLELoss)를 사용합니다. 스크립트는 데이터세트를 `labels`가 `[score1, score2, ..., scoreN]`인 `(query, [doc1, doc2, ..., docN])`으로 전처리합니다.

- **[training_ms_marco_plistmle.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/cross_encoder/training/ms_marco/training_ms_marco_plistmle.py)**:
    이 예제는 기본 [`PListMLELambdaWeight`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.PListMLELambdaWeight) 위치 가중치로 [`PListMLELoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.PListMLELoss)를 사용합니다. 스크립트는 데이터세트를 `labels`가 `[score1, score2, ..., scoreN]`인 `(query, [doc1, doc2, ..., docN])`으로 전처리합니다.

- **[training_ms_marco_ranknet.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/cross_encoder/training/ms_marco/training_ms_marco_ranknet.py)**:
    이 예제는 [`RankNetLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.RankNetLoss)를 사용합니다. 스크립트는 데이터세트를 `labels`가 `[score1, score2, ..., scoreN]`인 `(query, [doc1, doc2, ..., docN])`으로 전처리합니다.

- **[training_ms_marco_adrmse.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/cross_encoder/training/ms_marco/training_ms_marco_adrmse.py)**:
    이 예제는 [RankZephyr로 순서를 매긴 MS MARCO 하위 집합](https://huggingface.co/datasets/sentence-transformers/msmarco)에 [`ADRMSELoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.ADRMSELoss)를 사용합니다. 이 손실이 설계된 목적인 LLM 증류 환경입니다. 문서별 점수는 LLM이 제공한 순서에서 도출합니다(최상위 문서가 가장 높은 점수를 받음).


이 학습 스크립트 중에서는 **[training_ms_marco_lambda_preprocessed.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/cross_encoder/training/ms_marco/training_ms_marco_lambda_preprocessed.py)**, **[training_ms_marco_lambda_hard_neg.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/cross_encoder/training/ms_marco/training_ms_marco_lambda_hard_neg.py)** 또는 **[training_ms_marco_bce_preprocessed.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/cross_encoder/training/ms_marco/training_ms_marco_bce_preprocessed.py)**가 가장 강력한 모델을 만들 것으로 짐작합니다. 경험상 `LambdaLoss`와 `BinaryCrossEntropyLoss`가 상당히 강력하기 때문입니다. 순위 학습 손실 중에서는 `LambdaLoss` > `PListMLELoss` > `ListNetLoss` > `RankNetLoss` > `ListMLELoss` 순으로 보이지만, 결과는 상황에 따라 다를 수 있습니다. Rank-DistiLLM 논문은 LLM으로 증류한 데이터에서 `ADRMSELoss`가 `RankNetLoss`와 nDCG@10 약 0.002 이내의 차이를 보인다고 보고합니다.

증류로 학습할 수도 있습니다. 자세한 내용은 [Cross Encoder > 학습 예제 > 증류](../distillation/README.md)를 참고하세요.

## 추론

다음과 같이 [MS MARCO용으로 사전 학습된 CrossEncoder 모델](../../../../docs/cross_encoder/pretrained_models.md#ms-marco) 중 아무것이나 사용해 추론을 수행할 수 있습니다.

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
