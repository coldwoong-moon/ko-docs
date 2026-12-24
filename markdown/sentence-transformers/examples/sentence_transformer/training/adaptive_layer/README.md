<!-- 원문: https://www.sbert.net/examples/sentence_transformer/training/adaptive_layer/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 적응형 레이어

임베딩 모델은 대개 12개(예: [sentence-transformers/all-mpnet-base-v2](https://huggingface.co/sentence-transformers/all-mpnet-base-v2))나 6개(예: [sentence-transformers/all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2))처럼 레이어가 많은 인코더 모델입니다. 임베딩을 얻으려면 이 레이어를 하나도 빠짐없이 통과해야 합니다. [2D Matryoshka Sentence Embeddings](https://huggingface.co/papers/2402.14776)(2DMSE) 프리프린트는 이 개념을 다시 살펴보고, 전체 레이어 중 일부만 사용해도 성능이 좋은 임베딩 모델을 학습하는 접근 방식을 제안합니다. 이렇게 하면 비교적 적은 성능 비용으로 추론 속도가 빨라집니다.

!!! note

    2DMSE 프리프린트는 나중에 갱신되어 [ESE: Espresso Sentence Embeddings](https://huggingface.co/papers/2402.14776)로 이름이 바뀌었습니다. Sentence Transformers의 적응형 레이어와 Matryoshka2d(적응형 레이어 + 마트료시카 임베딩) 구현은 초기 프리프린트를 기반으로 하며, 갱신된 ESE 논문을 구현하는 기여를 환영합니다.


## 사용 사례

2DMSE 논문에 따르면 적응형 레이어와 마트료시카 표현 학습으로 학습한 더 큰 모델에서 레이어 몇 개만 사용해도 표준 임베딩 모델처럼 학습한 더 작은 모델보다 성능이 뛰어날 수 있습니다.

## 결과

일반 임베딩 모델과 비교해 적응형 레이어 임베딩 모델에서 기대할 수 있는 성능을 살펴보겠습니다. 이 실험을 위해 두 모델을 학습했습니다.

- [tomaarsen/mpnet-base-nli-adaptive-layer](https://huggingface.co/tomaarsen/mpnet-base-nli-adaptive-layer): [microsoft/mpnet-base](https://huggingface.co/microsoft/mpnet-base)로 [adaptive_layer_nli.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/adaptive_layer/adaptive_layer_nli.py)를 실행해 학습했습니다.
- [tomaarsen/mpnet-base-nli](https://huggingface.co/tomaarsen/mpnet-base-nli): 앞의 모델과 거의 같지만 `MultipleNegativesRankingLoss` 위에 `AdaptiveLayerLoss`를 얹지 않고 `MultipleNegativesRankingLoss`만 사용했습니다. 이때도 베이스 모델로 [microsoft/mpnet-base](https://huggingface.co/microsoft/mpnet-base)를 사용합니다.

두 모델 모두 [SNLI](https://huggingface.co/datasets/stanfordnlp/snli)와 [MultiNLI](https://huggingface.co/datasets/nyu-mll/multi_nli) 데이터세트를 합친 AllNLI 데이터세트로 학습했습니다. 여러 임베딩 차원을 사용해 [STSBenchmark](https://huggingface.co/datasets/mteb/stsbenchmark-sts) 테스트 세트에서 이 모델들을 평가했습니다. 결과를 다음 그림에 나타냈습니다.

![adaptive_layer_results](https://huggingface.co/tomaarsen/mpnet-base-nli-adaptive-layer/resolve/main/adaptive_layer_results.png)

첫 번째 그림은 모델의 레이어 수를 줄일 때 적응형 레이어 모델이 성능을 훨씬 더 잘 유지함을 보여 줍니다. 레이어 수를 1개까지 줄여도 성능의 80%가 유지됨을 보여 주는 두 번째 그림에서도 이를 분명히 알 수 있습니다.

마지막으로 세 번째 그림은 제 테스트에서 GPU와 CPU 디바이스의 예상 속도 향상 비율을 보여 줍니다. 보시다시피 레이어의 절반을 제거하면 STSB에서 약 15%의 성능(스피어만 상관계수 ~86 -> ~75)을 잃는 대신 속도가 약 2배 빨라집니다. 레이어를 더 많이 제거하면 CPU에서 성능상의 이점이 더 커지며, 성능 손실 20%로 5배에서 10배의 속도 향상을 충분히 얻을 수 있습니다.

## 학습

적응형 레이어를 지원하는 학습은 매우 간단합니다. 어떤 손실 함수를 마지막 레이어에만 적용하는 대신, 같은 손실 함수를 이전 레이어들의 풀링된 임베딩에도 적용합니다. 또한 마지막이 아닌 레이어의 임베딩을 마지막 레이어의 임베딩과 일치시키는 것이 목표인 KL 발산 손실을 사용합니다. 이는 [지식 증류](../distillation/README.md#knowledge-distillation)의 흥미로운 접근 방식으로 볼 수 있으며, 다만 마지막 레이어가 교사 모델이고 그 앞의 레이어들이 학생 모델입니다.

예를 들어 12개 레이어로 이루어진 [microsoft/mpnet-base](https://huggingface.co/microsoft/mpnet-base)는 이제 12개 레이어 각각을 거친 뒤에 의미 있는 임베딩을 만들도록 학습됩니다.

```python
from sentence_transformers import SentenceTransformer
from sentence_transformers.sentence_transformer.losses import CoSENTLoss, AdaptiveLayerLoss

# Loading in fp32 is preferred for training if your memory can handle it
model = SentenceTransformer("microsoft/mpnet-base", model_kwargs={"torch_dtype": "float32"})

base_loss = CoSENTLoss(model=model)
loss = AdaptiveLayerLoss(model=model, loss=base_loss)
```

- **레퍼런스**: [`AdaptiveLayerLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#adaptivelayerloss)

`AdaptiveLayerLoss`로 학습해도 사용하지 않을 때보다 눈에 띄게 느리지는 않습니다.

또한 이를 `MatryoshkaLoss`와 결합하면, 만들어진 모델의 레이어 수뿐만 아니라 출력 차원의 크기도 줄일 수 있습니다. 출력 차원을 줄이는 방법에 관한 자세한 내용은 [마트료시카 임베딩](../matryoshka/README.md)도 참고하세요. Sentence Transformers에서는 이 두 손실의 결합을 `Matryoshka2dLoss`라고 하며, 더 간단히 학습할 수 있도록 단축 형태를 제공합니다.

```python
from sentence_transformers import SentenceTransformer
from sentence_transformers.sentence_transformer.losses import CoSENTLoss, Matryoshka2dLoss

model = SentenceTransformer("microsoft/mpnet-base", model_kwargs={"torch_dtype": "float32"})

base_loss = CoSENTLoss(model=model)
loss = Matryoshka2dLoss(model=model, loss=base_loss, matryoshka_dims=[768, 512, 256, 128, 64])
```

- **레퍼런스**: [`Matryoshka2dLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#matryoshka2dloss)

## 추론

적응형 레이어 손실로 모델을 학습한 뒤에는 모델 레이어를 원하는 수로 잘라 낼 수 있습니다. 이를 위해서는 모델 자체를 약간 수술해야 하며, 모델마다 구조가 조금씩 다르므로 단계도 모델에 따라 조금 다릅니다.

먼저 다음과 같이 모델을 불러오고 내부의 `transformers` 모델에 접근합니다.

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("tomaarsen/mpnet-base-nli-adaptive-layer")

# We can access the underlying model with `model.transformers_model`
print(model.transformers_model)
```

```
MPNetModel(
  (embeddings): MPNetEmbeddings(
    (word_embeddings): Embedding(30527, 768, padding_idx=1)
    (position_embeddings): Embedding(514, 768, padding_idx=1)
    (LayerNorm): LayerNorm((768,), eps=1e-05, elementwise_affine=True)
    (dropout): Dropout(p=0.1, inplace=False)
  )
  (encoder): MPNetEncoder(
    (layer): ModuleList(
      (0-11): 12 x MPNetLayer(
        (attention): MPNetAttention(
          (attn): MPNetSelfAttention(
            (q): Linear(in_features=768, out_features=768, bias=True)
            (k): Linear(in_features=768, out_features=768, bias=True)
            (v): Linear(in_features=768, out_features=768, bias=True)
            (o): Linear(in_features=768, out_features=768, bias=True)
            (dropout): Dropout(p=0.1, inplace=False)
          )
          (LayerNorm): LayerNorm((768,), eps=1e-05, elementwise_affine=True)
          (dropout): Dropout(p=0.1, inplace=False)
        )
        (intermediate): MPNetIntermediate(
          (dense): Linear(in_features=768, out_features=3072, bias=True)
          (intermediate_act_fn): GELUActivation()
        )
        (output): MPNetOutput(
          (dense): Linear(in_features=3072, out_features=768, bias=True)
          (LayerNorm): LayerNorm((768,), eps=1e-05, elementwise_affine=True)
          (dropout): Dropout(p=0.1, inplace=False)
        )
      )
    )
    (relative_attention_bias): Embedding(32, 12)
  )
  (pooler): MPNetPooler(
    (dense): Linear(in_features=768, out_features=768, bias=True)
    (activation): Tanh()
  )
)
```

이 출력은 모델에 따라 다릅니다. 인코더에서 반복되는 레이어를 찾습니다. 이 MPNet 모델에서는 `model.transformers_model.encoder.layer`에 저장되어 있습니다. 그런 다음 모델을 슬라이싱해 처음 몇 개의 레이어만 남겨 모델 속도를 높일 수 있습니다.

```python
new_num_layers = 3
model.transformers_model.encoder.layer = model.transformers_model.encoder.layer[:new_num_layers]
```

그런 다음 [`SentenceTransformers.encode`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode)를 사용해 추론을 실행할 수 있습니다.

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("tomaarsen/mpnet-base-nli-adaptive-layer")
new_num_layers = 3
model.transformers_model.encoder.layer = model.transformers_model.encoder.layer[:new_num_layers]

embeddings = model.encode(
    [
        "The weather is so nice!",
        "It's so sunny outside!",
        "He drove to the stadium.",
    ]
)
# Similarity of the first sentence with the other two
similarities = model.similarity(embeddings[0], embeddings[1:])
# => tensor([[0.7761, 0.1655]])
# compared to tensor([[ 0.7547, -0.0162]]) for the full model
```

보시다시피 레이어를 3개만 사용했는데도 관련 있는 문장 사이의 유사도가 관련 없는 문장보다 훨씬 높습니다. 이 스크립트를 로컬에 복사해 `new_num_layers`를 수정하면서 유사도의 차이를 관찰해 보세요.

## 학습 중 평가

학습 중에 더 적은 레이어로 평가하려면 뒤쪽 레이어를 일시적으로 제거하고 나중에 복원하세요. 아래 서브클래스는 [추론](#inference)의 MPNet 레이어 경로를 사용합니다. 다른 아키텍처에서는 이 경로를 맞게 바꿔야 합니다.

```python
from sentence_transformers.sentence_transformer.evaluation import EmbeddingSimilarityEvaluator


class MPNetLayerEvaluator(EmbeddingSimilarityEvaluator):
    def __init__(self, *args, num_layers: int, **kwargs):
        super().__init__(*args, **kwargs)
        self.num_layers = num_layers

    def __call__(self, model, *args, **kwargs):
        encoder = model.transformers_model.encoder
        all_layers = encoder.layer
        encoder.layer = all_layers[: self.num_layers]
        try:
            return super().__call__(model, *args, **kwargs)
        finally:
            encoder.layer = all_layers
```

[adaptive_layer_sts.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/adaptive_layer/adaptive_layer_sts.py)의 `dev_evaluator`처럼 만들되 `num_layers`를 추가하고 트레이너에 전달하세요. 여러 레이어 수를 평가하려면 이름이 서로 다른 평가기들을 [SequentialEvaluator](https://www.sbert.net/docs/package_reference/base/evaluation.html)로 결합하세요.

이 서브클래스는 단일 프로세스 학습에만 사용하세요. [DDP](../../../../docs/sentence_transformer/training/distributed.md)에서는 0번 프로세스만 모델을 잘라 내므로, 평가할 때 레이어 수가 다른 임베딩이 섞이게 됩니다.

## 코드 예제

[`AdaptiveLayerLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#adaptivelayerloss)를 실제로 적용하는 예제로 다음 스크립트를 참고하세요.

- **[adaptive_layer_nli.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/adaptive_layer/adaptive_layer_nli.py)**: 이 예제는 `MultipleNegativesRankingLoss`와 `AdaptiveLayerLoss`를 함께 사용해 자연어 추론(NLI) 데이터로 강력한 임베딩 모델을 학습합니다. [NLI](../nli/README.md) 문서를 응용한 것입니다.
- **[adaptive_layer_sts.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/adaptive_layer/adaptive_layer_sts.py)**: 이 예제는 CoSENTLoss와 AdaptiveLayerLoss를 함께 사용해 STSBenchmark 데이터세트의 학습 세트로 임베딩 모델을 학습합니다. [STS](../sts/README.md) 문서를 응용한 것입니다.

[`Matryoshka2dLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#matryoshka2dloss)를 적용하는 방법은 다음 스크립트를 참고하세요.

- **[2d_matryoshka_nli.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/matryoshka/2d_matryoshka_nli.py)**: 이 예제는 `MultipleNegativesRankingLoss`와 `Matryoshka2dLoss`를 함께 사용해 자연어 추론(NLI) 데이터로 강력한 임베딩 모델을 학습합니다. [NLI](../nli/README.md) 문서를 응용한 것입니다.
- **[2d_matryoshka_sts.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/matryoshka/2d_matryoshka_sts.py)**: 이 예제는 `CoSENTLoss`와 `Matryoshka2dLoss`를 함께 사용해 STSBenchmark 데이터세트의 학습 세트로 임베딩 모델을 학습합니다. [STS](../sts/README.md) 문서를 응용한 것입니다.
