<!-- 원문: https://bge-model.com/bge/bge_v1_v1.5.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# BGE v1과 v1.5

BGE v1과 v1.5는 BERT 기반의 인코더 전용 모델 시리즈입니다. 공개 당시 같은 크기의 모델 중 최고 성능을 달성했습니다.

## BGE

첫 번째 BGE 모델 그룹은 2023년 8월에 공개되었습니다. `bge-large-en`과 `bge-large-zh`는 공개 당시 MTEB와 C-MTEB 벤치마크에서 1위를 차지했습니다.

| 모델 | 언어 | 매개변수 | 모델 크기 | 설명 |
|---|---|---|---|---|
| [BAAI/bge-large-en](https://huggingface.co/BAAI/bge-large-en) | 영어 | 335M | 1.34 GB | 텍스트를 벡터로 매핑하는 임베딩 모델 |
| [BAAI/bge-base-en](https://huggingface.co/BAAI/bge-base-en) | 영어 | 109M | 438 MB | base 규모이지만 능력은 BAAI/bge-large-en과 비슷한 모델 |
| [BAAI/bge-small-en](https://huggingface.co/BAAI/bge-small-en) | 영어 | 33.4M | 133 MB | small 규모이지만 경쟁력 있는 성능을 내는 모델 |
| [BAAI/bge-large-zh](https://huggingface.co/BAAI/bge-large-zh) | 중국어 | 326M | 1.3 GB | 텍스트를 벡터로 매핑하는 임베딩 모델 |
| [BAAI/bge-base-zh](https://huggingface.co/BAAI/bge-base-zh) | 중국어 | 102M | 409 MB | base 규모이지만 능력은 BAAI/bge-large-zh와 비슷한 모델 |
| [BAAI/bge-small-zh](https://huggingface.co/BAAI/bge-small-zh) | 중국어 | 24M | 95.8 MB | small 규모이지만 경쟁력 있는 성능을 내는 모델 |

## BGE-v1.5

이후 지시문 없이도 검색 능력을 높이고 유사도 분포 문제를 완화하기 위해 2023년 9월에 `bge-*-v1.5` 모델을 공개했습니다. 임베딩 품질과 모델 크기의 균형이 좋아 지금도 가장 인기 있는 임베딩 모델입니다.

| 모델 | 언어 | 매개변수 | 모델 크기 | 설명 |
|---|---|---|---|---|
| [BAAI/bge-large-en-v1.5](https://huggingface.co/BAAI/bge-large-en-v1.5) | 영어 | 335M | 1.34 GB | 유사도 분포가 더 합리적이고 성능이 더 좋은 버전 1.5 |
| [BAAI/bge-base-en-v1.5](https://huggingface.co/BAAI/bge-base-en-v1.5) | 영어 | 109M | 438 MB | 유사도 분포가 더 합리적이고 성능이 더 좋은 버전 1.5 |
| [BAAI/bge-small-en-v1.5](https://huggingface.co/BAAI/bge-small-en-v1.5) | 영어 | 33.4M | 133 MB | 유사도 분포가 더 합리적이고 성능이 더 좋은 버전 1.5 |
| [BAAI/bge-large-zh-v1.5](https://huggingface.co/BAAI/bge-large-zh-v1.5) | 중국어 | 326M | 1.3 GB | 유사도 분포가 더 합리적이고 성능이 더 좋은 버전 1.5 |
| [BAAI/bge-base-zh-v1.5](https://huggingface.co/BAAI/bge-base-zh-v1.5) | 중국어 | 102M | 409 MB | 유사도 분포가 더 합리적이고 성능이 더 좋은 버전 1.5 |
| [BAAI/bge-small-zh-v1.5](https://huggingface.co/BAAI/bge-small-zh-v1.5) | 중국어 | 24M | 95.8 MB | 유사도 분포가 더 합리적이고 성능이 더 좋은 버전 1.5 |

## 사용법

BGE v1 또는 v1.5 모델로 추론하려면 다음과 같이 모델을 불러옵니다.

```python
from FlagEmbedding import FlagModel

model = FlagModel('BAAI/bge-base-en-v1.5')

sentences = ["Hello world", "I am inevitable"]
embeddings = model.encode(sentences)
```

!!! tip

    위와 같이 문장 몇 개만 인코딩하는 간단한 작업에는 여러 GPU보다 CPU나 단일 GPU를 사용하는 편이 더 빠릅니다.

CPU 사용:

```python
# make no GPU visible
import os
os.environ['CUDA_VISIBLE_DEVICES'] = ''

# or claim the devices during initialize the model
model = FlagModel('BAAI/bge-base-en-v1.5', devices='cpu')
```

단일 GPU 사용:

```python
# select one sigle card to be visible
import os
os.environ['CUDA_VISIBLE_DEVICES'] = '0'

# or claim the devices during initialize the model
model = FlagModel('BAAI/bge-base-en-v1.5', devices=0)
```

유용한 링크:

[API](https://bge-model.com/API/inference/embedder/encoder_only/BaseEmbedder.html)

[튜토리얼](https://github.com/FlagOpen/FlagEmbedding/blob/master/Tutorials/1_Embedding/1.2.3_BGE_v1%261.5.ipynb)

[예제](https://github.com/FlagOpen/FlagEmbedding/tree/master/examples/inference/embedder/encoder_only)
