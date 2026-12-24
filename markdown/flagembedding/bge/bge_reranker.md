<!-- 원문: https://bge-model.com/bge/bge_reranker.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# BGE-Reranker

임베딩 모델과 달리 리랭커(크로스 인코더)는 질문과 문서를 입력으로 받아 임베딩 대신 유사도를 직접 출력합니다. 정확도와 시간 비용의 균형을 맞추기 위해, 크로스 인코더는 다른 간단한 모델이 검색한 상위 k개 문서를 재순위화하는 데 널리 쓰입니다. 예를 들어 bge 임베딩 모델로 먼저 관련 문서 상위 100개를 검색한 다음, bge 리랭커로 상위 100개 문서를 재순위화해 최종 상위 3개 결과를 얻습니다.

첫 번째 BGE-Reranker 시리즈에는 large와 base 두 모델이 있습니다.

| 모델 | 언어 | 매개변수 | 모델 크기 | 설명 |
|---|---|---|---|---|
| [BAAI/bge-reranker-large](https://huggingface.co/BAAI/bge-reranker-large) | 영어와 중국어 | 560M | 2.24 GB | 더 큰 리랭커 모델로, 배포하기 쉽고 추론 성능이 더 좋습니다 |
| [BAAI/bge-reranker-base](https://huggingface.co/BAAI/bge-reranker-base) | 영어와 중국어 | 278M | 1.11 GB | 경량 리랭커 모델로, 배포하기 쉽고 추론이 빠릅니다 |

bge-reranker-large와 bge-reranker-base는 각각 [XLM-RoBERTa-Large](https://huggingface.co/FacebookAI/xlm-roberta-large)와 [XLM-RoBERTa-Base](https://huggingface.co/FacebookAI/xlm-roberta-base)를 베이스 모델로 사용했습니다. 고품질 영어 및 중국어 데이터로 학습했으며, 공개 당시 같은 크기의 모델 수준에서 최고 수준의 성능을 달성했습니다.

## 사용법

```python
from FlagEmbedding import FlagReranker

reranker = FlagReranker(
    'BAAI/bge-reranker-base', 
    query_max_length=256,
    use_fp16=True,
    devices=['cuda:1'],
)

score = reranker.compute_score(['I am happy to help', 'Assisting you is my pleasure'])
print(score)
```
