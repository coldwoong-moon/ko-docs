<!-- 원문: https://bge-model.com/bge/bge_reranker_v2.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# BGE-Reranker-v2

| 모델 | 언어 | 매개변수 | 모델 크기 | 설명 |
|---|---|---|---|---|
| [BAAI/bge-reranker-v2-m3](https://huggingface.co/BAAI/bge-reranker-v2-m3) | 다국어 | 568M | 2.27 GB | 경량 리랭커 모델로, 뛰어난 다국어 능력을 갖추고 있으며 배포하기 쉽고 추론이 빠릅니다. |
| [BAAI/bge-reranker-v2-gemma](https://huggingface.co/BAAI/bge-reranker-v2-gemma) | 다국어 | 2.51B | 10 GB | 다국어 환경에 적합하며, 영어와 다국어 능력 모두에서 좋은 성능을 냅니다. |
| [BAAI/bge-reranker-v2-minicpm-layerwise](https://huggingface.co/BAAI/bge-reranker-v2-minicpm-layerwise) | 다국어 | 2.72B | 10.9 GB | 다국어 환경에 적합하며, 출력에 쓸 계층을 자유롭게 선택할 수 있어 추론을 가속하기 쉽습니다. |
| [BAAI/bge-reranker-v2.5-gemma2-lightweight](https://huggingface.co/BAAI/bge-reranker-v2.5-gemma2-lightweight) | 다국어 | 2.72B | 10.9 GB | 다국어 환경에 적합하며, 출력에 쓸 계층, 압축 비율, 압축 계층을 자유롭게 선택할 수 있어 추론을 가속하기 쉽습니다. |

!!! tip

    사용 상황과 자원에 맞게 모델을 선택할 수 있습니다.

    - 다국어에는 `BAAI/bge-reranker-v2-m3`, `BAAI/bge-reranker-v2-gemma`, `BAAI/bge-reranker-v2.5-gemma2-lightweight`를 사용하세요.
    - 중국어 또는 영어에는 `BAAI/bge-reranker-v2-m3`와 `BAAI/bge-reranker-v2-minicpm-layerwise`를 사용하세요.
    - 효율이 중요하면 `BAAI/bge-reranker-v2-m3`와 `BAAI/bge-reranker-v2-minicpm-layerwise`의 낮은 계층을 사용하세요.
    - 더 나은 성능을 원하면 `BAAI/bge-reranker-v2-minicpm-layerwise`와 `BAAI/bge-reranker-v2-gemma`를 권장합니다.

    항상 실제 사용 사례로 테스트하고 속도와 품질의 균형이 가장 좋은 모델을 선택하세요!

## 사용법

**bge-reranker-v2-m3**

`bge-reranker-v2-m3`는 bge-reranker-base, bge-reranker-large와 같은 방법으로 사용합니다.

```python
from FlagEmbedding import FlagReranker

# Setting use_fp16 to True speeds up computation with a slight performance degradation
reranker = FlagReranker('BAAI/bge-reranker-v2-m3', use_fp16=True)

score = reranker.compute_score(['query', 'passage'])
# or set "normalize=True" to apply a sigmoid function to the score for 0-1 range
score = reranker.compute_score(['query', 'passage'], normalize=True)

print(score)
```

**bge-reranker-v2-gemma**

bge-reranker-v2-gemma에는 `FlagLLMReranker` 클래스를 사용합니다.

```python
from FlagEmbedding import FlagLLMReranker

# Setting use_fp16 to True speeds up computation with a slight performance degradation
reranker = FlagLLMReranker('BAAI/bge-reranker-v2-gemma', use_fp16=True)

score = reranker.compute_score(['query', 'passage'])
print(score)
```

**bge-reranker-v2-minicpm-layerwise**

bge-reranker-v2-minicpm-layerwise에는 `LayerWiseFlagLLMReranker` 클래스를 사용합니다.

```python
from FlagEmbedding import LayerWiseFlagLLMReranker

# Setting use_fp16 to True speeds up computation with a slight performance degradation
reranker = LayerWiseFlagLLMReranker('BAAI/bge-reranker-v2-minicpm-layerwise', use_fp16=True)

# Adjusting 'cutoff_layers' to pick which layers are used for computing the score.
score = reranker.compute_score(['query', 'passage'], cutoff_layers=[28]) 
print(score)
```

**bge-reranker-v2.5-gemma2-lightweight**

bge-reranker-v2.5-gemma2-lightweight에는 `LightWeightFlagLLMReranker` 클래스를 사용합니다.

```python
from FlagEmbedding import LightWeightFlagLLMReranker

# Setting use_fp16 to True speeds up computation with a slight performance degradation
reranker = LightWeightFlagLLMReranker('BAAI/bge-reranker-v2.5-gemma2-lightweight', use_fp16=True)

# Adjusting 'cutoff_layers' to pick which layers are used for computing the score.
score = reranker.compute_score(['query', 'passage'], cutoff_layers=[28], compress_ratio=2, compress_layer=[24, 40])
print(score)
```
