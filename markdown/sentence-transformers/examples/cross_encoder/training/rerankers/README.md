<!-- 원문: https://www.sbert.net/examples/cross_encoder/training/rerankers/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 리랭커

리랭커 모델은 대개 출력 클래스가 1개인 [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder) 모델입니다. 즉, 텍스트 쌍(쿼리, 답변)이 주어지면 모델이 점수 하나를 출력합니다. 이 점수는 대략 -10.0과 10.0 사이의 float 점수이거나 0...1로 제한된 점수이며, 답변이 쿼리에 답하는 데 얼마나 도움이 되는지를 나타냅니다.

많은 리랭커 모델이 MS MARCO로 학습됩니다.

- [MS MARCO 사전 학습된 Cross Encoder](../../../../docs/cross_encoder/pretrained_models.md#ms-marco)
- [Cross Encoder > 학습 예제 > MS MARCO](../ms_marco/README.md)


하지만 대부분의 경우 자신의 데이터세트로 학습할 때 가장 좋은 결과를 얻습니다. 그래서 이 페이지에는 자신의 데이터에 맞게 활용할 수 있는 예제 학습 스크립트가 몇 가지 있습니다.

- **[training_gooaq_bce.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/cross_encoder/training/rerankers/training_gooaq_bce.py)**:
    이 예제는 효율적인 `SentenceTransformers`를 사용해 [GooAQ](https://huggingface.co/datasets/sentence-transformers/gooaq) 데이터세트에서 마이닝한, 레이블이 있는 쌍 데이터에 [`BinaryCrossEntropyLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.BinaryCrossEntropyLoss)를 사용합니다.

    모델은 [`CrossEncoderNanoBEIREvaluator`](https://www.sbert.net/docs/package_reference/cross_encoder/evaluation.html#sentence_transformers.cross_encoder.evaluation.CrossEncoderNanoBEIREvaluator)를 통해 [MS MARCO](https://huggingface.co/datasets/sentence-transformers/NanoMSMARCO-bm25), [NFCorpus](https://huggingface.co/datasets/sentence-transformers/NanoNFCorpus-bm25), [NQ](https://huggingface.co/datasets/sentence-transformers/NanoNQ-bm25)의 하위 집합에서 평가됩니다. 또한 GooAQ 개발 세트에서 효율적인 `SentenceTransformers`의 상위 100개 결과를 재순위화할 때의 성능 향상도 평가합니다.

- **[training_gooaq_cmnrl.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/cross_encoder/training/rerankers/training_gooaq_cmnrl.py)**:
    이 예제는 [GooAQ](https://huggingface.co/datasets/sentence-transformers/gooaq) 데이터세트에서 불러온 포지티브 쌍 데이터에 [`CachedMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.CachedMultipleNegativesRankingLoss)를 사용합니다.

    모델은 [`CrossEncoderNanoBEIREvaluator`](https://www.sbert.net/docs/package_reference/cross_encoder/evaluation.html#sentence_transformers.cross_encoder.evaluation.CrossEncoderNanoBEIREvaluator)를 통해 [MS MARCO](https://huggingface.co/datasets/sentence-transformers/NanoMSMARCO-bm25), [NFCorpus](https://huggingface.co/datasets/sentence-transformers/NanoNFCorpus-bm25), [NQ](https://huggingface.co/datasets/sentence-transformers/NanoNQ-bm25)의 하위 집합에서 평가됩니다.

- **[training_gooaq_lambda.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/cross_encoder/training/rerankers/training_gooaq_lambda.py)**:
    이 예제는 효율적인 `SentenceTransformers`를 사용해 [GooAQ](https://huggingface.co/datasets/sentence-transformers/gooaq) 데이터세트에서 마이닝한, 레이블이 있는 리스트 데이터에 [`LambdaLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.LambdaLoss)를 사용합니다.

    모델은 [`CrossEncoderNanoBEIREvaluator`](https://www.sbert.net/docs/package_reference/cross_encoder/evaluation.html#sentence_transformers.cross_encoder.evaluation.CrossEncoderNanoBEIREvaluator)를 통해 [MS MARCO](https://huggingface.co/datasets/sentence-transformers/NanoMSMARCO-bm25), [NFCorpus](https://huggingface.co/datasets/sentence-transformers/NanoNFCorpus-bm25), [NQ](https://huggingface.co/datasets/sentence-transformers/NanoNQ-bm25)의 하위 집합에서 평가됩니다. 또한 GooAQ 개발 세트에서 효율적인 `SentenceTransformers`의 상위 100개 결과를 재순위화할 때의 성능 향상도 평가합니다.

- **[training_nq_bce.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/cross_encoder/training/rerankers/training_nq_bce.py)**:
    이 예제는 `training_gooaq_bce.py`와 거의 같은 학습 스크립트를 사용하지만 더 작은 [NQ(natural questions)](https://huggingface.co/datasets/sentence-transformers/natural-questions) 데이터세트를 사용합니다.


## BinaryCrossEntropyLoss

[`BinaryCrossEntropyLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.BinaryCrossEntropyLoss)는 매우 강력하면서도 간단한 손실입니다. 텍스트 쌍(예: (쿼리, 답변) 쌍)이 주어지면 이 손실은 [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder) 모델을 사용해 예측 점수를 계산합니다. 그리고 이를 골드(또는 실버, 즉 어떤 모델로 정한) 레이블과 비교해, 모델이 잘할수록 더 낮은 손실을 계산합니다.


## CachedMultipleNegativesRankingLoss

[`CachedMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.CachedMultipleNegativesRankingLoss)(GradCache를 사용한 InfoNCE라고도 함)는 일반적인 [`BinaryCrossEntropyLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.BinaryCrossEntropyLoss)보다 더 복잡합니다. 포지티브 쌍(즉, (쿼리, 답변) 쌍)이나 트리플렛(즉, (쿼리, 올바른_답변, 잘못된_답변) 트리플렛)을 받은 다음, 배치에 있는 다른 질문의 답변을 가져와 쿼리마다 `num_negatives`개의 잘못된 답변을 무작위로 추가로 찾습니다. 이를 흔히 "배치 내 네거티브"라고 합니다.

그런 다음 손실은 방금 선택한 잘못된 답변을 *포함해* 모든 (쿼리, 답변) 쌍의 점수를 계산합니다. 이어서 교차 엔트로피 손실을 사용해, (무작위로 선택한) 모든 잘못된 답변에 대해 (쿼리, 올바른_답변)의 점수가 (쿼리, 잘못된_답변)보다 높아지게 합니다.

[`CachedMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.CachedMultipleNegativesRankingLoss)는 [GradCache](https://huggingface.co/papers/2101.06983)라는 접근 방식을 사용해 메모리 사용량을 지나치게 늘리지 않고 미니배치로 점수를 계산할 수 있습니다. 이 손실은 이런 영리한 미니배치 지원이 없어 많은 메모리가 필요한 "표준" [`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.MultipleNegativesRankingLoss)(InfoNCE라고도 함) 손실보다 권장됩니다.

이 손실에서는 `activation_fn`과 `scale`을 실험해 볼 필요가 있습니다. `scale=10.0`을 사용한 [`torch.nn.Sigmoid`](https://pytorch.org/docs/stable/generated/torch.nn.Sigmoid.html)는 괜찮게 동작하고, scale=1.0을 사용한 [`torch.nn.Identity`](https://pytorch.org/docs/stable/generated/torch.nn.Identity.html)도 동작하며, \`mGTE \<https://huggingface.co/papers/2407.19669>\_ 논문 저자들은 [`torch.nn.Tanh`](https://pytorch.org/docs/stable/generated/torch.nn.Tanh.html)를 `scale=10.0`과 함께 사용할 것을 제안합니다.


## 추론

[tomaarsen/reranker-ModernBERT-base-gooaq-bce](https://huggingface.co/tomaarsen/reranker-ModernBERT-base-gooaq-bce) 모델은 첫 번째 스크립트로 학습했습니다. 직접 학습하기 전에 모델을 사용해 보고 싶다면 다음 스크립트를 자유롭게 사용하세요.

```python
from sentence_transformers import CrossEncoder

# Download from the 🤗 Hub
model = CrossEncoder("tomaarsen/reranker-ModernBERT-base-gooaq-bce")

# Get scores for pairs of texts
pairs = [
    ["how to obtain a teacher's certificate in texas?", 'Some aspiring educators may be confused about the difference between teaching certification and teaching certificates. Teacher certification is another term for the licensure required to teach in public schools, while a teaching certificate is awarded upon completion of an academic program.'],
    ["how to obtain a teacher's certificate in texas?", '["Step 1: Obtain a Bachelor\'s Degree. One of the most important Texas teacher qualifications is a bachelor\'s degree. ... ", \'Step 2: Complete an Educator Preparation Program (EPP) ... \', \'Step 3: Pass Texas Teacher Certification Exams. ... \', \'Step 4: Complete a Final Application and Background Check.\']'],
    ["how to obtain a teacher's certificate in texas?", "Washington Teachers Licensing Application Process Official transcripts showing proof of bachelor's degree. Proof of teacher program completion at an approved teacher preparation school. Passing scores on the required examinations. Completed application for teacher certification in Washington."],
    ["how to obtain a teacher's certificate in texas?", 'Teacher education programs may take 4 years to complete after which certification plans are prepared for a three year period. During this plan period, the teacher must obtain a Standard Certification within 1-2 years. Learn how to get certified to teach in Texas.'],
    ["how to obtain a teacher's certificate in texas?", 'In Texas, the minimum age to work is 14. Unlike some states, Texas does not require juvenile workers to obtain a child employment certificate or an age certificate to work. A prospective employer that wants one can request a certificate of age for any minors it employs, obtainable from the Texas Workforce Commission.'],
]
scores = model.predict(pairs)
print(scores)
# [0.00121048 0.97105724 0.00536712 0.8632406  0.00168043]

# Or rank different texts based on similarity to a single text
ranks = model.rank(
    "how to obtain a teacher's certificate in texas?",
    [
        "[\"Step 1: Obtain a Bachelor's Degree. One of the most important Texas teacher qualifications is a bachelor's degree. ... \", 'Step 2: Complete an Educator Preparation Program (EPP) ... ', 'Step 3: Pass Texas Teacher Certification Exams. ... ', 'Step 4: Complete a Final Application and Background Check.']",
        "Teacher education programs may take 4 years to complete after which certification plans are prepared for a three year period. During this plan period, the teacher must obtain a Standard Certification within 1-2 years. Learn how to get certified to teach in Texas.",
        "Washington Teachers Licensing Application Process Official transcripts showing proof of bachelor's degree. Proof of teacher program completion at an approved teacher preparation school. Passing scores on the required examinations. Completed application for teacher certification in Washington.",
        "Some aspiring educators may be confused about the difference between teaching certification and teaching certificates. Teacher certification is another term for the licensure required to teach in public schools, while a teaching certificate is awarded upon completion of an academic program.",
        "In Texas, the minimum age to work is 14. Unlike some states, Texas does not require juvenile workers to obtain a child employment certificate or an age certificate to work. A prospective employer that wants one can request a certificate of age for any minors it employs, obtainable from the Texas Workforce Commission.",
    ],
)
print(ranks)
# [
#     {'corpus_id': 0, 'score': 0.97105724},
#     {'corpus_id': 1, 'score': 0.8632406},
#     {'corpus_id': 2, 'score': 0.0053671156},
#     {'corpus_id': 4, 'score': 0.0016804343},
#     {'corpus_id': 3, 'score': 0.0012104829},
# ]
```
