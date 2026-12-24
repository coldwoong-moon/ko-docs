<!-- 원문: https://www.sbert.net/examples/cross_encoder/applications/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Cross-Encoder

SentenceTransformers는 문장 쌍 점수 계산과 문장 쌍 분류 작업을 위한 Cross-Encoder 불러오기도 지원합니다.

## Cross-Encoder와 바이 인코더 비교

먼저 바이 인코더와 Cross-Encoder의 차이를 이해하는 것이 중요합니다.

**바이 인코더**는 주어진 문장의 문장 임베딩을 생성합니다. 문장 A와 B를 BERT에 독립적으로 전달하면 문장 임베딩 u와 v가 나옵니다. 그런 다음 코사인 유사도로 이 문장 임베딩을 비교할 수 있습니다.

![BiEncoder](https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/Bi_vs_Cross-Encoder.png)

반면 **Cross-Encoder**에서는 두 문장을 동시에 Transformer 네트워크에 전달합니다. 그러면 입력 문장 쌍의 유사도를 나타내는 0과 1 사이의 출력값이 생성됩니다.

**Cross-Encoder는 문장 임베딩을 생성하지 않습니다**. 또한 개별 문장을 Cross-Encoder에 전달할 수 없습니다.

[논문](https://huggingface.co/papers/1908.10084)에 자세히 나와 있듯이 Cross-Encoder는 바이 인코더보다 성능이 좋습니다. 그러나 인덱싱하거나 코사인 유사도로 효율적으로 비교할 수 있는 임베딩을 생성하지 않으므로, 많은 응용에서는 실용적이지 않습니다.

## Cross-Encoder와 바이 인코더는 언제 사용하나요?

Cross-Encoder는 점수를 계산할 문장 쌍의 집합이 미리 정해져 있을 때마다 사용할 수 있습니다. 예를 들어 문장 쌍 100개가 있고 이 쌍들의 유사도 점수를 얻으려는 경우입니다.

바이 인코더([문장 임베딩 계산하기](../../sentence_transformer/applications/computing-embeddings/README.md) 참고)는 효율적으로 비교하기 위해 벡터 공간의 문장 임베딩이 필요할 때 사용합니다. 정보 검색 / 시맨틱 검색이나 군집화가 그 예입니다. 이런 응용에 Cross-Encoder는 잘못된 선택입니다. CrossEncoder로 문장 10,000개를 군집화하려면 약 5천만 개의 문장 조합에 대한 유사도 점수를 계산해야 하며 약 65시간이 걸립니다. 바이 인코더를 사용하면 각 문장의 임베딩을 계산하는 데 5초밖에 걸리지 않으며, 그런 다음 군집화를 수행할 수 있습니다.

## Cross-Encoder 사용법

Cross-Encoder를 사용하는 방법은 매우 쉽습니다.

```python
from sentence_transformers.cross_encoder import CrossEncoder

model = CrossEncoder("cross-encoder/ms-marco-MiniLM-L6-v2")
scores = model.predict([["My first", "sentence pair"], ["Second text", "pair"]])
```

`model.predict`에 문장 **쌍**의 리스트를 전달합니다. Cross-Encoder는 개별 문장에는 동작하지 않으므로 문장 쌍을 전달해야 한다는 점에 유의하세요.

모델 이름으로는 Hugging Face [AutoModel](https://huggingface.co/transformers/model_doc/auto.html) 클래스와 호환되는 모든 모델이나 경로를 전달할 수 있습니다.

쿼리와 말뭉치의 가능한 모든 문장 사이의 점수를 계산하는 전체 예제는 [cross_encoder_usage.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/cross_encoder/applications/cross_encoder_usage.py)를 참고하세요.

## 바이 인코더와 Cross-Encoder 결합하기

Cross-Encoder는 바이 인코더보다 성능이 높지만 큰 데이터세트로 잘 확장되지 않습니다. 이때 Cross-Encoder와 바이 인코더를 결합하는 것이 합리적일 수 있습니다. 예를 들어 정보 검색 / 시맨틱 검색 시나리오에서는 먼저 효율적인 바이 인코더로 쿼리와 가장 비슷한 문장을 상위 100개 정도 검색합니다. 그런 다음 Cross-Encoder로 모든 (query, hit) 조합의 점수를 계산해 이 100개 결과를 재순위화합니다.

바이 인코더와 Cross-Encoder의 결합에 관한 자세한 내용은 [응용 - 정보 검색](../../sentence_transformer/applications/retrieve_rerank/README.md)을 참고하세요.

## Cross-Encoder 학습하기

자체 Cross-Encoder 모델을 학습하는 방법은 [Cross-Encoder 학습](../../../docs/cross_encoder/training_overview.md)을 참고하세요.
