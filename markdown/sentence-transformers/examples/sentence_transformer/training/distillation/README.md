<!-- 원문: https://www.sbert.net/examples/sentence_transformer/training/distillation/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모델 증류

이 페이지에는 SentenceTransformer 모델을 **더 빠르고 저렴하고 가볍게** 만드는 예제가 있습니다. 이런 가벼운 모델은 후속 작업에서 원래 모델 성능의 97.5%~100%를 달성합니다.

## 지식 증류

지식 증류는 교사 모델에서 학생 모델로 지식을 전달하는 과정을 말합니다. 문장 임베딩을 새로운 언어로 확장하는 데 사용할 수도 있지만([Making Monolingual Sentence Embeddings Multilingual using Knowledge Distillation](https://huggingface.co/papers/2004.09813)), 전통적인 접근 방식은 느리지만 성능이 좋은 교사 모델과 빠른 학생 모델을 두는 것입니다.

빠른 학생 모델은 교사 모델을 모방하며, 이를 통해 높은 성능을 달성합니다.

<img src="https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/monolingual-distillation.png" alt="Knowledge Distillation" width="550"/>

학생 모델을 만드는 두 가지 방법을 구현했습니다.

1. [model_distillation.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/distillation/model_distillation.py): TinyBERT나 BERT-Small 같은 가벼운 트랜스포머 모델을 사용해 더 큰 교사를 모방합니다. [`EmbedDistillLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#embeddistillloss)로 학습하며, 이 손실에는 선택적인 학습 가능한 투영이 있어 학생과 교사의 임베딩 차원이 같을 필요가 없습니다. 학생은 학습 후에도 원래의 (더 작은) 출력 차원을 유지합니다.
2. [model_distillation_layer_reduction.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/distillation/model_distillation_layer_reduction.py): 교사 모델을 가져와 일부 레이어(예: 4개 레이어)만 남깁니다. [`MSELoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#mseloss)로 학습합니다. 레이어를 줄인 학생은 교사의 은닉 크기를 물려받으므로 투영이 필요하지 않으며, 같은 차원에서 그대로 교체해 사용할 수 있습니다.

방법 2)는 교사의 가중치를 대부분 유지하므로 보통 더 잘 동작합니다. 방법 1에서는 학생의 모든 가중치를 처음부터 조정해야 합니다.

## 속도와 성능의 절충

작은 모델은 더 빠르지만 후속 작업에서 평가하면 성능이 (약간) 더 나쁩니다. 이 절충 관계를 가늠할 수 있도록, 레이어 수를 달리한 [stsb-roberta-base](https://huggingface.co/sentence-transformers/stsb-roberta-base) 모델의 수치를 몇 가지 보여 드립니다.

| 레이어 | STSbenchmark 성능 | 성능 감소 |속도(V100-GPU에서 초당 문장 수) |
| --- |:---:|:---:|:---:|
| 교사: 12 | 85.44 | - | 2300 |
| 8 | 85.54 | +0.1% | 3200 (~1.4x) |
| 6 | 85.23 | -0.2% | 4000 (~1.7x) |
| 4 | 84.92 | -0.6% | 5300 (~2.3x) |
| 3 | 84.39 | -1.2% | 6500 (~2.8x) |
| 2 | 83.32 | -2.5% | 7700 (~3.3x) |
| 1 | 80.86 | -5.4% | 9200 (~4.0x) |

## 차원 축소

!!! warning

    이 글을 쓴 이후 임베딩 크기를 줄이는 기본 접근 방식으로 [임베딩 양자화](../../applications/embedding-quantization/README.md)가 도입되었습니다. [Thakur et al.](https://huggingface.co/papers/2205.11498)에 따라 PCA보다 그 접근 방식을 권장합니다.


기본적으로 사전 학습된 모델은 크기가 768(베이스 모델) 또는 1024(라지 모델)인 임베딩을 출력합니다. 하지만 수백만 개의 임베딩을 저장하면 상당한 메모리/저장 공간이 필요할 수 있습니다.

**[dimensionality_reduction.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/distillation/dimensionality_reduction.py)**에는 주성분 분석(PCA)을 사용해 임베딩 차원을 임의의 크기로 줄이는 간단한 예제가 있습니다. 이 예제에서는 768차원을 128차원으로 줄여 저장 공간 요구량을 6분의 1로 줄입니다. STS 벤치마크 데이터세트에서 성능은 85.44에서 84.96으로 약간만 떨어집니다.

이 차원 축소 기법은 기존 모델에 쉽게 적용할 수 있습니다. 임베딩 크기를 32까지 줄여 저장 공간 요구량을 24분의 1로 줄일 수도 있습니다(성능은 81.82로 감소).

참고: 이 기법은 모델 실행 시간이나 메모리 요구량을 개선하지 않습니다. [시맨틱 검색](../../applications/semantic-search/README.md) 등을 위해 임베딩을 저장하는 데 필요한 공간만 줄입니다.

## 양자화

[양자화된 모델](https://pytorch.org/docs/stable/quantization.html)은 연산의 일부 또는 전부를 부동소수점 값 대신 정수로 실행합니다. 이를 통해 모델을 더 작게 만들고 많은 하드웨어 플랫폼에서 고성능 벡터화 연산을 사용할 수 있습니다.

**CPU**에서 실행하는 모델에서는 모델이 40% 작아지고 추론 시간이 빨라질 수 있습니다. CPU에 따라 속도가 15%에서 400%까지 향상됩니다. PyTorch는 (현재로서는) GPU에서 모델 양자화를 지원하지 않습니다.

예제는 [model_quantization.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/distillation/model_quantization.py)를 참고하세요.

!!! note

    Sentence Transformers의 양자화 지원은 아직 개선 중입니다.
