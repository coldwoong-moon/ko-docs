<!-- 원문: https://www.sbert.net/examples/sentence_transformer/applications/semantic-search/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 시맨틱 검색

시맨틱 검색은 검색 쿼리와 검색 대상 말뭉치의 의미를 이해해 검색 정확도를 높이려고 합니다. 어휘 일치를 기준으로만 문서를 찾을 수 있는 키워드 검색 엔진과 달리, 시맨틱 검색은 동의어, 약어, 맞춤법 오류가 있어도 잘 동작할 수 있습니다.

## 배경

시맨틱 검색의 기본 개념은 문장이든 단락이든 문서든 말뭉치의 모든 항목을 벡터 공간에 임베딩하는 것입니다. 검색할 때 쿼리를 같은 벡터 공간에 임베딩하고 말뭉치에서 가장 가까운 임베딩을 찾습니다. 이 항목들은 쿼리와 의미적 유사도가 높을 것입니다.

![SemanticSearch](https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/SemanticSearch.png)

## 대칭 시맨틱 검색과 비대칭 시맨틱 검색

구성에서 **매우 중요한 구분**은 *대칭* 시맨틱 검색과 *비대칭 시맨틱 검색*입니다.

- **대칭 시맨틱 검색**에서는 쿼리와 말뭉치의 항목이 길이가 비슷하고 담긴 내용의 양도 같습니다. 비슷한 질문을 검색하는 것이 한 예입니다. 쿼리가 *"How to learn Python online?"*이고 *"How to learn Python on the web?"* 같은 항목을 찾으려는 경우입니다. 대칭 작업에서는 쿼리와 말뭉치의 항목을 서로 바꿀 수도 있습니다.
    - 관련 학습 예제: [Quora 중복 질문](../../training/quora_duplicate_questions/README.md).
    - 적합한 모델: [사전 학습 문장 임베딩 모델](../../../../docs/sentence_transformer/pretrained_models.md)
- **비대칭 시맨틱 검색**에서는 보통 **짧은 쿼리**(질문이나 몇 개의 키워드 등)로 그 쿼리에 답하는 더 긴 단락을 찾으려고 합니다. 예를 들어 쿼리가 *"What is Python"*이고 *"Python is an interpreted, high-level and general-purpose programming language. Python's design philosophy ..."* 단락을 찾으려는 경우입니다. 비대칭 작업에서는 쿼리와 말뭉치의 항목을 서로 바꾸는 것이 보통 의미가 없습니다.
    - 관련 학습 예제: [MS MARCO](../../training/ms_marco/README.md)
    - 적합한 모델: [사전 학습 MS MARCO 모델](https://www.sbert.net/docs/pretrained-models/msmarco-v5.html)

작업 유형에 **맞는 모델을 선택하는 것**이 매우 중요합니다.

!!! tip

    비대칭 시맨틱 검색에서는 쿼리를 인코딩할 때 [`SentenceTransformer.encode_query`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode_query)를, 말뭉치를 인코딩할 때 [`SentenceTransformer.encode_document`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode_document)를 사용할 것을 권장합니다.

    더 일반적인 [`SentenceTransformer.encode`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode) 메서드는 두 가지 점에서 [`SentenceTransformer.encode_query`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode_query) 및 [`SentenceTransformer.encode_document`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode_document)와 다릅니다.

    1. `prompt_name`이나 `prompt`를 제공하지 않으면, 모델의 `prompts` 딕셔너리에 지정된 경우 미리 정의된 "query" 또는 "document" 프롬프트를 사용합니다.
    2. `task`를 "document"로 설정합니다. 모델에 [`Router`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Router) 모듈이 있으면 "query" 또는 "document" 작업 유형을 사용해 입력을 적절한 하위 모듈로 보냅니다.

    [`SentenceTransformer.encode`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode)는 가장 일반적인 메서드로 정보 검색을 포함한 모든 작업에 사용할 수 있으며, 모델이 미리 정의된 프롬프트나 작업 유형으로 학습되지 않았다면 세 메서드 모두 동일한 임베딩을 반환한다는 점에 유의하세요.


## 직접 구현하기

작은 말뭉치(항목 약 100만 개까지)에서는 직접 구현해 시맨틱 검색을 수행할 수 있습니다. [`SentenceTransformer.encode_document`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode_document)로 말뭉치의 임베딩을, [`SentenceTransformer.encode_query`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode_query)로 쿼리의 임베딩을 계산한 다음, [`SentenceTransformer.similarity`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.similarity)로 [의미적 텍스트 유사도](../../../../docs/sentence_transformer/usage/semantic_textual_similarity.md)를 계산합니다.


간단한 예제는 [semantic_search.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/applications/semantic-search/semantic_search.py)를 참고하세요.

!!! info "출력"

    ```text
    Query: How do artificial neural networks work?
    Top 5 most similar sentences in corpus:
    (Score: 0.5926) Neural networks are computing systems vaguely inspired by the biological neural networks that constitute animal brains.
    (Score: 0.5288) Deep learning is part of a broader family of machine learning methods based on artificial neural networks with representation learning.
    (Score: 0.4647) Machine learning is a field of study that gives computers the ability to learn without being explicitly programmed.
    (Score: 0.1381) Mars rovers are robotic vehicles designed to travel on the surface of Mars to collect data and perform experiments.
    (Score: 0.0912) Carbon capture technologies aim to collect CO2 emissions before they enter the atmosphere and store them underground.

    Query: What technology is used for modern space exploration?
    Top 5 most similar sentences in corpus:
    (Score: 0.3754) Mars rovers are robotic vehicles designed to travel on the surface of Mars to collect data and perform experiments.
    (Score: 0.3669) SpaceX's Starship is designed to be a fully reusable transportation system capable of carrying humans to Mars and beyond.
    (Score: 0.3452) The James Webb Space Telescope is the largest optical telescope in space, designed to conduct infrared astronomy.
    (Score: 0.2625) Renewable energy sources include solar, wind, hydro, and geothermal power that naturally replenish over time.
    (Score: 0.2275) Carbon capture technologies aim to collect CO2 emissions before they enter the atmosphere and store them underground.

    Query: How can we address climate change challenges?
    Top 5 most similar sentences in corpus:
    (Score: 0.3760) Global warming is the long-term heating of Earth's climate system observed since the pre-industrial period due to human activities.
    (Score: 0.3144) Carbon capture technologies aim to collect CO2 emissions before they enter the atmosphere and store them underground.
    (Score: 0.2948) Renewable energy sources include solar, wind, hydro, and geothermal power that naturally replenish over time.
    (Score: 0.0420) Machine learning is a field of study that gives computers the ability to learn without being explicitly programmed.
    (Score: 0.0411) Deep learning is part of a broader family of machine learning methods based on artificial neural networks with representation learning.
    ```

```python
"""
This is a simple application for sentence embeddings: semantic search

We have a corpus with various sentences. Then, for a given query sentence,
we want to find the most similar sentence in this corpus.

This script outputs for various queries the top 5 most similar sentences in the corpus.
"""

import torch

from sentence_transformers import SentenceTransformer

embedder = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")

# Corpus with example documents
corpus = [
    "Machine learning is a field of study that gives computers the ability to learn without being explicitly programmed.",
    "Deep learning is part of a broader family of machine learning methods based on artificial neural networks with representation learning.",
    "Neural networks are computing systems vaguely inspired by the biological neural networks that constitute animal brains.",
    "Mars rovers are robotic vehicles designed to travel on the surface of Mars to collect data and perform experiments.",
    "The James Webb Space Telescope is the largest optical telescope in space, designed to conduct infrared astronomy.",
    "SpaceX's Starship is designed to be a fully reusable transportation system capable of carrying humans to Mars and beyond.",
    "Global warming is the long-term heating of Earth's climate system observed since the pre-industrial period due to human activities.",
    "Renewable energy sources include solar, wind, hydro, and geothermal power that naturally replenish over time.",
    "Carbon capture technologies aim to collect CO2 emissions before they enter the atmosphere and store them underground.",
]
# Use "convert_to_tensor=True" to keep the tensors on GPU (if available)
corpus_embeddings = embedder.encode_document(corpus, convert_to_tensor=True)

# Query sentences:
queries = [
    "How do artificial neural networks work?",
    "What technology is used for modern space exploration?",
    "How can we address climate change challenges?",
]

# Find the closest 5 sentences of the corpus for each query sentence based on cosine similarity
top_k = min(5, len(corpus))
for query in queries:
    query_embedding = embedder.encode_query(query, convert_to_tensor=True)

    # We use cosine-similarity and torch.topk to find the highest 5 scores
    similarity_scores = embedder.similarity(query_embedding, corpus_embeddings)[0]
    scores, indices = torch.topk(similarity_scores, k=top_k)

    print("\nQuery:", query)
    print("Top 5 most similar sentences in corpus:")

    for score, idx in zip(scores, indices):
        print(f"(Score: {score:.4f})", corpus[idx])

    """
    # Alternatively, we can also use semantic_search to perform cosine similarity + topk
    from sentence_transformers.util import semantic_search
    hits = semantic_search(query_embedding, corpus_embeddings, top_k=5)
    hits = hits[0]      # Get the hits for the first query
    for hit in hits:
        print(corpus[hit['corpus_id']], "(Score: {:.4f})".format(hit['score']))
    """
```


## 최적화된 구현

시맨틱 검색을 직접 구현하는 대신 `semantic_search()` 함수를 사용할 수 있습니다.


이 함수는 다음 매개변수를 받습니다.

sentence_transformers.util.semantic_search


기본적으로 쿼리를 최대 100개까지 병렬로 처리합니다. 또한 말뭉치를 최대 50만 개 항목의 청크로 나눕니다. `query_chunk_size`와 `corpus_chunk_size`를 늘리면 큰 말뭉치에서 속도가 빨라지지만 필요한 메모리도 늘어납니다.

## 속도 최적화

`semantic_search()` 메서드의 속도를 최적화하려면 `query_embeddings`와 `corpus_embeddings`를 같은 GPU 디바이스에 두는 것이 좋습니다. 그러면 성능이 크게 향상됩니다. 또한 각 말뭉치 임베딩의 길이가 1이 되도록 정규화할 수 있습니다. 이 경우 점수를 계산할 때 내적을 사용할 수 있습니다.

```python
from sentence_transformers.util import dot_score, normalize_embeddings, semantic_search

corpus_embeddings = corpus_embeddings.to("cuda")
corpus_embeddings = normalize_embeddings(corpus_embeddings)

query_embeddings = query_embeddings.to("cuda")
query_embeddings = normalize_embeddings(query_embeddings)
hits = semantic_search(query_embeddings, corpus_embeddings, score_function=dot_score)
```


## Elasticsearch

[Elasticsearch](https://www.elastic.co/elasticsearch/)는 [밀집 벡터를 인덱싱](https://www.elastic.co/what-is/vector-search)하고 문서 점수 계산에 사용할 수 있습니다. 임베딩 벡터를 쉽게 인덱싱하고, 벡터와 함께 다른 데이터를 저장하고, 무엇보다도 임베딩에 [근사 최근접 이웃 검색](https://www.elastic.co/blog/introducing-approximate-nearest-neighbor-search-in-elasticsearch-8-0)(HNSW, 아래도 참고)을 사용해 관련 항목을 효율적으로 검색할 수 있습니다.

자세한 내용은 [semantic_search_quora_elasticsearch.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/applications/semantic-search/semantic_search_quora_elasticsearch.py)를 참고하세요.

## OpenSearch

[OpenSearch](https://opensearch.org/)는 벡터 검색 기능을 지원하는 커뮤니티 주도의 오픈 소스 검색 엔진입니다. 밀집 벡터를 인덱싱하고 근사 최근접 이웃 알고리즘으로 효율적인 유사도 검색을 수행할 수 있습니다. OpenSearch로 전통적인 키워드 기반 검색(BM25)과 시맨틱 검색을 모두 구현할 수 있으므로 두 방식을 비교하고 결합할 수 있습니다.

구현 예제는 [semantic_search_nq_opensearch.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/applications/semantic-search/semantic_search_nq_opensearch.py)를 참고하세요. Natural Questions 데이터세트로 OpenSearch를 사용하는 방법을 보여 주며, 시맨틱 검색과 BM25 검색 기능을 모두 시연합니다.

## 근사 최근접 이웃

(`semantic_search()`처럼) 정확한 최근접 이웃 검색을 사용하면 수백만 개의 임베딩이 있는 큰 말뭉치를 검색하는 데 시간이 오래 걸릴 수 있습니다.


이 경우 근사 최근접 이웃(Approximate Nearest Neighbor, ANN)이 도움이 될 수 있습니다. 이 방법은 데이터를 비슷한 임베딩끼리 모은 더 작은 부분으로 분할합니다. 이 인덱스는 효율적으로 검색할 수 있으며, 벡터가 수백만 개 있어도 유사도가 가장 높은 임베딩(최근접 이웃)을 밀리초 안에 검색할 수 있습니다. 다만 결과가 반드시 정확한 것은 아닙니다. 유사도가 높은 일부 벡터를 놓칠 수 있습니다.

모든 ANN 방법에는 보통 재현율과 속도의 절충을 결정하는 조정 가능한 매개변수가 하나 이상 있습니다. 가장 빠른 속도를 원하면 결과를 놓칠 가능성이 높아집니다. 높은 재현율을 원하면 검색 속도가 느려집니다.

널리 쓰이는 근사 최근접 이웃 라이브러리 세 가지는 [Annoy](https://github.com/spotify/annoy), [FAISS](https://github.com/facebookresearch/faiss), [hnswlib](https://github.com/nmslib/hnswlib/)입니다.

예제:

- [semantic_search_quora_hnswlib.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/applications/semantic-search/semantic_search_quora_hnswlib.py)
- [semantic_search_quora_annoy.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/applications/semantic-search/semantic_search_quora_annoy.py)
- [semantic_search_quora_faiss.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/applications/semantic-search/semantic_search_quora_faiss.py)

## 검색과 재순위화

복잡한 시맨틱 검색 시나리오에는 2단계 검색과 재순위화 파이프라인을 사용하는 것이 좋습니다.
![InformationRetrieval](https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/InformationRetrieval.png)

자세한 내용은 [검색과 재순위화](../retrieve_rerank/README.md)를 참고하세요.

## 예제

일반적인 사용 사례 몇 가지를 소개합니다.

### 비슷한 질문 검색

[semantic_search_quora_pytorch.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/applications/semantic-search/semantic_search_quora_pytorch.py) [ [Colab 버전](https://colab.research.google.com/drive/12cn5Oo0v3HfQQ8Tv6-ukgxXSmT3zl35A?usp=sharing) ]는 [Quora 중복 질문](https://www.quora.com/q/quoradata/First-Quora-Dataset-Release-Question-Pairs) 데이터세트를 기반으로 한 예제입니다. 사용자가 질문을 입력하면 코드가 `semantic_search`를 사용해 데이터세트에서 가장 비슷한 질문을 검색합니다. 모델로는 비슷한 질문을 식별하도록 학습되었고 50개 이상의 언어를 지원하는 [distilbert-multilingual-nli-stsb-quora-ranking](https://huggingface.co/sentence-transformers/distilbert-multilingual-nli-stsb-quora-ranking)을 사용합니다. 따라서 사용자는 50개 이상의 언어 중 어느 것으로든 질문을 입력할 수 있습니다. 검색 쿼리의 길이와 내용이 말뭉치의 질문과 같으므로 **대칭 검색 작업**입니다.

### 비슷한 출판물 검색

[semantic_search_publications.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/applications/semantic-search/semantic_search_publications.py) [ [Colab 버전](https://colab.research.google.com/drive/12hfBveGHRsxhPIUMmJYrll2lFU4fOX06?usp=sharing) ]는 비슷한 과학 출판물을 찾는 방법을 보여 주는 예제입니다. 말뭉치로는 EMNLP 2016 - 2018 학회에서 발표된 모든 출판물을 사용합니다. 검색 쿼리로 더 최근 출판물의 제목과 초록을 입력하고 말뭉치에서 관련 출판물을 찾습니다. [SPECTER](https://huggingface.co/sentence-transformers/allenai-specter) 모델을 사용합니다. 말뭉치의 논문이 제목과 초록으로 이루어져 있고 제목과 초록으로 검색하므로 **대칭 검색 작업**입니다.

### 질문과 답변 검색

[semantic_search_wikipedia_qa.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/applications/semantic-search/semantic_search_wikipedia_qa.py) [ [Colab 버전](https://colab.research.google.com/drive/11GunvCqJuebfeTlgbJWkIMT0xJH6PWF1?usp=sharing) ]: 이 예제는 [Natural Questions 데이터세트](https://huggingface.co/datasets/sentence-transformers/natural-questions)로 학습한 모델을 사용합니다. 이 데이터세트는 약 10만 개의 실제 Google 검색 쿼리와, 답을 제공하는 Wikipedia의 주석 달린 구절로 구성됩니다. **비대칭 검색 작업**의 예입니다. 말뭉치로는 메모리에 쉽게 들어가도록 더 작은 [Simple English Wikipedia](https://simple.wikipedia.org/wiki/Main_Page)를 사용합니다.

[retrieve_rerank_simple_wikipedia.ipynb](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/applications/retrieve_rerank/retrieve_rerank_simple_wikipedia.ipynb) [ [Colab 버전](https://colab.research.google.com/github/huggingface/sentence-transformers/blob/main/examples/sentence_transformer/applications/retrieve_rerank/retrieve_rerank_simple_wikipedia.ipynb) ]: 이 스크립트는 [검색과 재순위화](../retrieve_rerank/README.md) 전략을 사용하며 **비대칭 검색 작업**의 예입니다. 모든 Wikipedia 문서를 단락으로 나누고 바이 인코더로 인코딩합니다. 새 쿼리 / 질문이 입력되면 같은 바이 인코더로 인코딩하고 코사인 유사도가 가장 높은 단락을 검색합니다. 그런 다음 검색된 후보의 점수를 Cross-Encoder 리랭커로 계산하고, Cross-Encoder 점수가 가장 높은 구절 5개를 사용자에게 보여 줍니다. Bing 검색의 실제 쿼리 약 50만 개가 있는 [MS Marco 구절 재순위화](https://github.com/microsoft/MSMARCO-Passage-Ranking/) 데이터세트로 학습한 모델을 사용합니다.
