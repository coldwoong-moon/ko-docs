<!-- 원문: https://www.sbert.net/examples/sentence_transformer/training/matryoshka/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 마트료시카 임베딩

!!! note "참고"

    개념, 학습 루프, 그 결과로 얻는 품질과 차원의 절충 관계를 이야기 형식으로 살펴보려면 [🪆 Introduction to Matryoshka Embedding Models](https://huggingface.co/blog/matryoshka) 블로그 글을 참고하세요.


밀집 임베딩 모델은 일반적으로 768이나 1024 같은 고정 크기의 임베딩을 만듭니다. 따라서 이후의 모든 계산(클러스터링, 분류, 시맨틱 검색, 검색, 재순위화 등)을 이 전체 임베딩에서 수행해야 합니다. [마트료시카 표현 학습(Matryoshka Representation Learning)](https://huggingface.co/papers/2205.13147)은 이 발상을 다시 살펴보고, 훨씬 작은 크기로 잘라도 여전히 유용한 임베딩을 만드는 모델을 학습하는 해결책을 제안합니다. 이렇게 하면 (대량) 처리 속도가 상당히 빨라집니다.

## 사용 사례

특히 흥미로운 사용 사례는 처리를 두 단계로 나누는 것입니다. 1) 훨씬 작은 벡터로 전처리한 다음 2) 남은 벡터를 전체 크기로 처리합니다("후보 추리기와 재순위화"라고도 함). 또한 마트료시카 모델을 사용하면 원하는 저장 비용, 처리 속도, 성능에 맞게 임베딩 솔루션의 규모를 조정할 수 있습니다.

## 결과

일반 임베딩 모델과 비교해 마트료시카 임베딩 모델에서 실제로 기대할 수 있는 성능을 살펴보겠습니다. 이 실험을 위해 두 모델을 학습했습니다.

- [tomaarsen/mpnet-base-nli-matryoshka](https://huggingface.co/tomaarsen/mpnet-base-nli-matryoshka): [microsoft/mpnet-base](https://huggingface.co/microsoft/mpnet-base)로 [matryoshka_nli.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/matryoshka/matryoshka_nli.py)를 실행해 학습했습니다.
- [tomaarsen/mpnet-base-nli](https://huggingface.co/tomaarsen/mpnet-base-nli): 학습 손실이 `MultipleNegativesRankingLoss` 위에 `MatryoshkaLoss`를 얹은 것이 아니라 `MultipleNegativesRankingLoss`뿐이도록 수정한 [matryoshka_nli.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/matryoshka/matryoshka_nli.py)를 실행해 학습했습니다. 이때도 베이스 모델로 [microsoft/mpnet-base](https://huggingface.co/microsoft/mpnet-base)를 사용합니다.

두 모델 모두 [SNLI](https://huggingface.co/datasets/stanfordnlp/snli)와 [MultiNLI](https://huggingface.co/datasets/nyu-mll/multi_nli) 데이터세트를 합친 AllNLI 데이터세트로 학습했습니다. 여러 임베딩 차원을 사용해 [STSBenchmark](https://huggingface.co/datasets/mteb/stsbenchmark-sts) 테스트 세트에서 이 모델들을 평가했습니다. [matryoshka_eval_stsb.py](https://github.com/huggingface/sentence-transformers/blob/main/examples/sentence_transformer/training/matryoshka/matryoshka_eval_stsb.py)를 실행해 얻은 결과를 다음 그림에 나타냈습니다.

![results](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/blog/matryoshka/results.png)

위쪽 그림에서 마트료시카 모델이 모든 차원에서 표준 모델보다 더 높은 스피어만 유사도에 도달하는 것을 볼 수 있으며, 이는 이 작업에서 마트료시카 모델이 더 우수함을 나타냅니다.

또한 마트료시카 모델의 성능은 표준 모델보다 훨씬 천천히 떨어집니다. 이는 최대 성능 대비 각 임베딩 차원의 성능을 보여 주는 두 번째 그림에서 분명하게 나타납니다. **임베딩 크기의 8.3%에서도 마트료시카 모델은 성능의 98.37%를 유지하며**, 표준 모델의 96.46%보다 훨씬 높습니다.

이 결과는 마트료시카 모델의 임베딩을 잘라 내면 성능을 눈에 띄게 잃지 않으면서 1) 검색 같은 후속 작업의 속도를 크게 높이고 2) 저장 공간을 크게 절약할 수 있음을 나타냅니다.

## 학습

마트료시카 표현 학습(MRL)을 사용한 학습은 매우 간단합니다. 어떤 손실 함수를 전체 크기 임베딩에만 적용하는 대신, 같은 손실 함수를 임베딩의 잘라 낸 부분에도 적용합니다. 예를 들어 모델의 기본 임베딩 차원이 768이면 이제 768, 512, 256, 128, 64, 32차원에서 학습할 수 있습니다. 이 손실들을 각각 더하며, 선택적으로 가중치를 줄 수도 있습니다.

```python
from sentence_transformers import SentenceTransformer
from sentence_transformers.sentence_transformer.losses import CoSENTLoss, MatryoshkaLoss

# Loading in fp32 is preferred for training if your memory can handle it
model = SentenceTransformer("microsoft/mpnet-base", model_kwargs={"torch_dtype": "float32"})

base_loss = CoSENTLoss(model=model)
loss = MatryoshkaLoss(model=model, loss=base_loss, matryoshka_dims=[768, 512, 256, 128, 64])
```

- **레퍼런스**: [`MatryoshkaLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#matryoshkaloss)

또한 이를 `AdaptiveLayerLoss`와 결합하면, 만들어진 모델의 출력 차원 크기뿐만 아니라 레이어 수도 줄여 추론을 더 빠르게 할 수 있습니다. 모델 레이어 수를 줄이는 방법에 관한 자세한 내용은 [적응형 레이어](../adaptive_layer/README.md)도 참고하세요. Sentence Transformers에서는 이 두 손실의 결합을 `Matryoshka2dLoss`라고 하며, 더 간단히 학습할 수 있도록 단축 형태를 제공합니다.

```python
from sentence_transformers import SentenceTransformer
from sentence_transformers.sentence_transformer.losses import CoSENTLoss, Matryoshka2dLoss

model = SentenceTransformer("microsoft/mpnet-base", model_kwargs={"torch_dtype": "float32"})

base_loss = CoSENTLoss(model=model)
loss = Matryoshka2dLoss(model=model, loss=base_loss, matryoshka_dims=[768, 512, 256, 128, 64])
```

- **레퍼런스**: [`Matryoshka2dLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#matryoshka2dloss)

## 추론

마트료시카 손실로 모델을 학습한 뒤에는 [`SentenceTransformers.encode`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode)를 사용해 추론을 실행할 수 있습니다.

```python
from sentence_transformers import SentenceTransformer
import torch.nn.functional as F

matryoshka_dim = 64
model = SentenceTransformer(
    "nomic-ai/nomic-embed-text-v1.5",
    trust_remote_code=True,
    truncate_dim=matryoshka_dim,
)

embeddings = model.encode(
    [
        "search_query: What is TSNE?",
        "search_document: t-distributed stochastic neighbor embedding (t-SNE) is a statistical method for visualizing high-dimensional data by giving each datapoint a location in a two or three-dimensional map.",
        "search_document: Amelia Mary Earhart was an American aviation pioneer and writer.",
    ]
)
assert embeddings.shape[-1] == matryoshka_dim

similarities = model.similarity(embeddings[0], embeddings[1:])
# => tensor([[0.7839, 0.4933]])
```

보시다시피 매우 작은 마트료시카 차원을 적용했는데도 검색 쿼리와 올바른 문서 사이의 유사도가 관련 없는 문서보다 훨씬 높습니다. 이 스크립트를 로컬에 복사해 `matryoshka_dim`을 수정하면서 유사도의 차이를 관찰해 보세요.

**참고**: 임베딩은 더 작지만, 마트료시카 모델의 학습과 추론이 더 빠르거나 메모리 효율이 더 높거나 모델이 더 작은 것은 아닙니다. 만들어진 임베딩의 처리와 저장만 더 빠르고 저렴해집니다.

## 코드 예제

[`MatryoshkaLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#matryoshkaloss)를 실제로 적용하는 예제로 다음 스크립트를 참고하세요.

- **[matryoshka_nli.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/matryoshka/matryoshka_nli.py)**: 이 예제는 MultipleNegativesRankingLoss와 MatryoshkaLoss를 함께 사용해 자연어 추론(NLI) 데이터로 강력한 임베딩 모델을 학습합니다. [NLI](../nli/README.md) 문서를 응용한 것입니다.
- **[matryoshka_nli_reduced_dim.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/matryoshka/matryoshka_nli_reduced_dim.py)**: 이 예제는 MultipleNegativesRankingLoss와 MatryoshkaLoss를 함께 사용해 최대 출력 차원이 256으로 작은 강력한 임베딩 모델을 학습합니다. 자연어 추론(NLI) 데이터로 학습하며, [NLI](../nli/README.md) 문서를 응용한 것입니다.
- **[matryoshka_eval_stsb.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/matryoshka/matryoshka_eval_stsb.py)**: 이 예제는 [matryoshka_nli.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/matryoshka/matryoshka_nli.py)에서 MatryoshkaLoss로 학습한 임베딩 모델을 STSBenchmark 데이터세트의 테스트 세트에서 평가하고, 마트료시카로 학습하지 않은 모델과 비교합니다.
- **[matryoshka_sts.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/matryoshka/matryoshka_sts.py)**: 이 예제는 CoSENTLoss와 MatryoshkaLoss를 함께 사용해 STSBenchmark 데이터세트의 학습 세트로 임베딩 모델을 학습합니다. [STS](../sts/README.md) 문서를 응용한 것입니다.

[`Matryoshka2dLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#matryoshka2dloss)를 적용하는 방법은 다음 스크립트를 참고하세요.

- **[2d_matryoshka_nli.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/matryoshka/2d_matryoshka_nli.py)**: 이 예제는 `MultipleNegativesRankingLoss`와 `Matryoshka2dLoss`를 함께 사용해 자연어 추론(NLI) 데이터로 강력한 임베딩 모델을 학습합니다. [NLI](../nli/README.md) 문서를 응용한 것입니다.
- **[2d_matryoshka_sts.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/matryoshka/2d_matryoshka_sts.py)**: 이 예제는 `CoSENTLoss`와 `Matryoshka2dLoss`를 함께 사용해 STSBenchmark 데이터세트의 학습 세트로 임베딩 모델을 학습합니다. [STS](../sts/README.md) 문서를 응용한 것입니다.
