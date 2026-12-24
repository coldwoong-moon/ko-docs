<!-- 원문: https://www.sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 검색과 재순위화

[시맨틱 검색](../semantic-search/README.md)에서는 SentenceTransformer로 쿼리, 문장, 단락의 임베딩을 계산하는 방법과 이를 시맨틱 검색에 사용하는 방법을 살펴보았습니다. 질문 답변 검색 같은 복잡한 검색 작업에서는 **검색과 재순위화**를 사용해 검색을 크게 개선할 수 있습니다.

## 검색과 재순위화 파이프라인

다음 정보 검색 / 질문 답변 검색 파이프라인은 매우 잘 동작합니다. 모든 구성 요소를 이 문서에서 제공하고 설명합니다.

![InformationRetrieval](https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/InformationRetrieval.png)

검색 쿼리가 주어지면 먼저 **검색 시스템**을 사용해 쿼리와 관련이 있을 수 있는 결과를 100개 정도로 넉넉하게 검색합니다. 검색에는 Elasticsearch 같은 벡터 엔진을 사용한 어휘 검색이나, [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer)(바이 인코더라고도 함)를 사용한 밀집 검색을 쓸 수 있습니다. 그러나 검색 시스템은 검색 쿼리와 그다지 관련이 없는 문서를 검색할 수도 있습니다. 따라서 두 번째 단계에서 [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder) 기반 **리랭커**를 사용해 주어진 검색 쿼리에 대한 모든 후보의 관련성 점수를 계산합니다. 출력은 사용자에게 보여 줄 수 있는 순위가 매겨진 결과 목록입니다.


## 검색: 바이 인코더

후보 집합을 검색할 때는 어휘 검색(예: [Elasticsearch](https://www.elastic.co/elasticsearch/))을 사용하거나, Sentence Transformers에 구현된 바이 인코더를 사용할 수 있습니다.

어휘 검색은 문서 모음에서 쿼리 단어와 글자 그대로 일치하는 것을 찾습니다. 동의어, 두문자어, 철자 변형은 인식하지 못합니다. 반면 시맨틱 검색(또는 밀집 검색)은 검색 쿼리를 벡터 공간에 인코딩하고 벡터 공간에서 가까운 문서 임베딩을 검색합니다.

![SemanticSearch](https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/SemanticSearch.png)

시맨틱 검색은 어휘 검색의 단점을 극복하며 동의어와 두문자어를 인식할 수 있습니다. 시맨틱 검색을 구현하는 여러 방법은 [시맨틱 검색 문서](../semantic-search/README.md)를 살펴보세요.

## 리랭커: Cross-Encoder

검색기는 항목이 수백만 개인 큰 문서 모음에서도 효율적이어야 합니다. 그러나 관련 없는 후보를 반환할 수도 있습니다. Cross-Encoder 기반 리랭커는 사용자에게 제공되는 최종 결과를 크게 개선할 수 있습니다. 쿼리와 후보 문서를 동시에 트랜스포머 네트워크에 전달하면, 문서가 주어진 쿼리와 얼마나 관련이 있는지를 나타내는 0과 1 사이의 점수 하나를 출력합니다.

![CrossEncoder](https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/CrossEncoder.png)

Cross-Encoder의 장점은 쿼리와 문서 전체에 걸쳐 어텐션을 수행하므로 성능이 더 높다는 것입니다. 수천 또는 수백만 개의 (query, document) 쌍의 점수를 계산하면 상당히 느립니다. 따라서 검색기로 후보 집합(예: 100개)을 만든 다음 Cross-Encoder로 재순위화합니다.

## 예제 스크립트

- **[retrieve_rerank_simple_wikipedia.ipynb](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/applications/retrieve_rerank/retrieve_rerank_simple_wikipedia.ipynb)** [ [Colab 버전](https://colab.research.google.com/github/huggingface/sentence-transformers/blob/main/examples/sentence_transformer/applications/retrieve_rerank/retrieve_rerank_simple_wikipedia.ipynb) ]: 이 스크립트는 더 작은 [Simple English Wikipedia](https://simple.wikipedia.org/wiki/Main_Page)를 문서 모음으로 사용해 사용자의 질문 / 검색 쿼리에 답을 제공합니다. 먼저 모든 Wikipedia 문서를 단락으로 나누고 바이 인코더로 인코딩합니다. 새 쿼리 / 질문이 입력되면 같은 바이 인코더로 인코딩하고 코사인 유사도가 가장 높은 단락을 검색합니다([시맨틱 검색](../semantic-search/README.md) 참고). 그런 다음 검색된 후보의 점수를 Cross-Encoder 리랭커로 계산하고, Cross-Encoder 점수가 가장 높은 구절 5개를 사용자에게 보여 줍니다.

* **[in_document_search_crossencoder.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/applications/retrieve_rerank/in_document_search_crossencoder.py):** 단락이 몇 개뿐이라면 검색 단계를 수행하지 않습니다. 예를 들어 단일 문서 안에서 검색하려는 경우입니다. 이 예제에서는 유럽에 관한 Wikipedia 문서를 단락으로 나눕니다. 그런 다음 Cross-Encoder 리랭커로 검색 쿼리 / 질문과 모든 단락의 점수를 계산합니다. 쿼리와 가장 관련이 있는 구절을 반환합니다.

## 사전 학습된 바이 인코더(검색)

바이 인코더는 단락과 검색 쿼리의 임베딩을 독립적으로 생성합니다. 다음과 같이 사용할 수 있습니다.

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("sentence-transformers/multi-qa-mpnet-base-dot-v1")

docs = [
    "My first paragraph. That contains information",
    "Python is a programming language.",
]
document_embeddings = model.encode(docs)

query = "What is Python?"
query_embedding = model.encode(query)
```

임베딩을 비교하는 방법에 관한 자세한 내용은 [시맨틱 검색](../semantic-search/README.md)을 참고하세요.

다음을 기반으로 한 사전 학습 모델을 제공합니다.

- **MS MARCO:** Bing 검색 엔진의 실제 사용자 쿼리 50만 개. [MS MARCO 모델](https://www.sbert.net/docs/pretrained-models/msmarco-v3.html)을 참고하세요.

## 사전 학습된 Cross-Encoder(리랭커)

사전 학습된 Cross Encoder 모델은 [MS MARCO Cross-Encoder](../../../../docs/cross_encoder/pretrained_models.md#ms-marco)를 참고하세요.
