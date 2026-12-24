<!-- 원문: https://www.sbert.net/examples/sparse_encoder/applications/semantic_search/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 시맨틱 검색

시맨틱 검색은 전통적인 키워드 기반 검색을 넘어서는 검색 기법을 말합니다. 키워드의 정확한 일치에만 의존하는 대신, 쿼리와 검색 대상 문서의 의미와 맥락을 이해하려고 합니다. 따라서 정확한 키워드가 일치하지 않아도 더 관련성 높고 정확한 검색 결과를 얻을 수 있습니다.

희소 임베딩은 대부분의 값이 0이고 소수의 차원에만 0이 아닌(활성이라고도 하는) 값이 있는 표현입니다. 이는 일반적으로 모든 차원에 0이 아닌 값이 있는 밀집 임베딩과 대비됩니다. 전통적인 희소 임베딩 솔루션은 흔히 어휘 기반, 즉 용어나 구문의 정확한 일치에 의존합니다. 그러나 SPLADE를 비롯한 최신 희소 인코더 모델은 희소성을 유지하면서도 의미를 포착하는 임베딩을 생성할 수 있습니다.

검색 솔루션이 희소 임베딩의 차원 대다수가 0이라는 사실을 잘 활용한다면, 이런 임베딩으로 매우 효율적인 시맨틱 검색을 할 수 있습니다. 이 페이지에서는 시맨틱 검색을 직접 수행하는 예제와, SparseEncoder 모델을 널리 쓰이는 벡터 데이터베이스/검색 시스템과 통합하는 방법을 보여 줍니다.

시맨틱 검색에 익숙하지 않다면 밀집 임베딩 모델을 사용한 더 폭넓은 설명인 [Sentence Transformers > 시맨틱 검색](../../../sentence_transformer/applications/semantic-search/README.md)을 참고하세요.

## 직접 검색하기

희소 인코더로 시맨틱 검색을 직접 수행하는 방법은 간단하며, 몇 단계로만 이루어집니다.

1. **SparseEncoder 모델 불러오기**: Hugging Face Hub나 로컬 디렉터리에서 사전 학습된 희소 인코더 모델을 불러옵니다.
1. **말뭉치 인코딩**: 모델로 문서 집합(말뭉치)을 희소 임베딩으로 인코딩합니다.
1. **쿼리 인코딩**: 같은 모델로 사용자 쿼리를 희소 임베딩으로 인코딩합니다.
1. **유사도 계산**: 적절한 유사도 함수(예: 코사인 유사도, 내적)로 쿼리 임베딩과 말뭉치 임베딩 사이의 유사도를 계산합니다.
1. **결과 검색**: 유사도 점수를 기준으로 결과를 정렬하고 가장 관련이 있는 문서를 반환합니다.
1. **결과 분석**: 선택적으로 결과를 분석해 유사도 점수에 가장 많이 기여한 토큰을 파악합니다.

!!! info "문서"

    1. [`SparseEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder)
    2. [`SparseEncoder.encode_query`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.encode_query)
    3. [`SparseEncoder.encode_document`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.encode_document)
    4. `semantic_search()`
    5. [`SparseEncoder.similarity`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.similarity)
    6. [naver/splade-cocondenser-ensembledistil](https://huggingface.co/naver/splade-cocondenser-ensembledistil)

```python
from sentence_transformers import SparseEncoder
from sentence_transformers.util import semantic_search

# 1. Load a pretrained SparseEncoder model
model = SparseEncoder("naver/splade-cocondenser-ensembledistil")

# 2. Encode a corpus of texts using the SparseEncoder model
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
corpus_embeddings = model.encode_document(corpus, convert_to_tensor=True)

# 3. Encode the user queries using the same SparseEncoder model
queries = [
    "How do artificial neural networks work?",
    "What technology is used for modern space exploration?",
    "How can we address climate change challenges?",
]
query_embeddings = model.encode_query(queries, convert_to_tensor=True)

# 4. Use the similarity function to compute the similarity scores between the query and corpus embeddings
top_k = min(5, len(corpus))  # Find at most 5 sentences of the corpus for each query sentence
results = semantic_search(query_embeddings, corpus_embeddings, top_k=top_k, score_function=model.similarity)

# 5. Sort the results and print the top 5 most similar sentences for each query
for query_id, query in enumerate(queries):
    pointwise_scores = model.intersection(query_embeddings[query_id], corpus_embeddings)

    print(f"Query: {query}")
    for res in results[query_id]:
        corpus_id, score = res.values()
        sentence = corpus[corpus_id]

        pointwise_score = model.decode(pointwise_scores[corpus_id], top_k=10)

        token_scores = ", ".join([f'("{token.strip()}", {value:.2f})' for token, value in pointwise_score])

        print(f"Score: {score:.4f} - Sentence: {sentence} - Top influential tokens: {token_scores}")
    print("")
```


??? note "결과를 보려면 펼치세요"

    ```python
    """
    Query: How do artificial neural networks work?
    Score: 16.9053 - Sentence: Neural networks are computing systems vaguely inspired by the biological neural networks that constitute animal brains. - Top influential tokens: ("neural", 5.71), ("networks", 3.24), ("network", 2.93), ("brain", 2.10), ("computer", 0.50), ("##uron", 0.32), ("artificial", 0.27), ("technology", 0.27), ("communication", 0.27), ("connection", 0.21)
    Score: 13.6119 - Sentence: Deep learning is part of a broader family of machine learning methods based on artificial neural networks with representation learning. - Top influential tokens: ("artificial", 3.71), ("neural", 3.15), ("networks", 1.78), ("brain", 1.22), ("network", 1.12), ("ai", 1.07), ("machine", 0.39), ("robot", 0.20), ("technology", 0.20), ("algorithm", 0.18)
    Score: 2.7373 - Sentence: Machine learning is a field of study that gives computers the ability to learn without being explicitly programmed. - Top influential tokens: ("machine", 0.78), ("computer", 0.50), ("technology", 0.32), ("artificial", 0.22), ("robot", 0.21), ("ai", 0.20), ("process", 0.16), ("theory", 0.11), ("technique", 0.11), ("fuzzy", 0.06)
    Score: 2.1430 - Sentence: Carbon capture technologies aim to collect CO2 emissions before they enter the atmosphere and store them underground. - Top influential tokens: ("technology", 0.42), ("function", 0.41), ("mechanism", 0.21), ("sensor", 0.21), ("device", 0.18), ("process", 0.18), ("generator", 0.13), ("detection", 0.10), ("technique", 0.10), ("tracking", 0.05)
    Score: 2.0195 - Sentence: Mars rovers are robotic vehicles designed to travel on the surface of Mars to collect data and perform experiments. - Top influential tokens: ("robot", 0.67), ("function", 0.34), ("technology", 0.29), ("device", 0.23), ("experiment", 0.20), ("machine", 0.10), ("artificial", 0.08), ("design", 0.04), ("useful", 0.03), ("they", 0.02)

    Query: What technology is used for modern space exploration?
    Score: 10.4748 - Sentence: SpaceX's Starship is designed to be a fully reusable transportation system capable of carrying humans to Mars and beyond. - Top influential tokens: ("space", 4.40), ("technology", 1.15), ("nasa", 1.06), ("mars", 0.63), ("exploration", 0.52), ("spacecraft", 0.44), ("robot", 0.32), ("rocket", 0.28), ("astronomy", 0.27), ("travel", 0.26)
    Score: 9.3818 - Sentence: The James Webb Space Telescope is the largest optical telescope in space, designed to conduct infrared astronomy. - Top influential tokens: ("space", 3.89), ("nasa", 1.09), ("astronomy", 0.93), ("discovery", 0.48), ("instrument", 0.47), ("technology", 0.35), ("device", 0.26), ("spacecraft", 0.25), ("invented", 0.22), ("equipment", 0.22)
    Score: 8.5147 - Sentence: Mars rovers are robotic vehicles designed to travel on the surface of Mars to collect data and perform experiments. - Top influential tokens: ("technology", 1.39), ("mars", 0.79), ("exploration", 0.78), ("robot", 0.67), ("used", 0.66), ("nasa", 0.52), ("spacecraft", 0.44), ("device", 0.39), ("explore", 0.38), ("travel", 0.25)
    Score: 7.6993 - Sentence: Carbon capture technologies aim to collect CO2 emissions before they enter the atmosphere and store them underground. - Top influential tokens: ("technology", 1.99), ("tech", 1.76), ("technologies", 1.74), ("equipment", 0.32), ("device", 0.31), ("technological", 0.28), ("mining", 0.22), ("sensor", 0.19), ("tool", 0.18), ("software", 0.11)
    Score: 2.5526 - Sentence: Machine learning is a field of study that gives computers the ability to learn without being explicitly programmed. - Top influential tokens: ("technology", 1.52), ("machine", 0.27), ("robot", 0.21), ("computer", 0.18), ("engineering", 0.12), ("technique", 0.11), ("science", 0.05), ("technological", 0.05), ("techniques", 0.02), ("innovation", 0.01)

    Query: How can we address climate change challenges?
    Score: 9.5587 - Sentence: Global warming is the long-term heating of Earth's climate system observed since the pre-industrial period due to human activities. - Top influential tokens: ("climate", 3.21), ("warming", 2.87), ("weather", 1.58), ("change", 0.46), ("global", 0.41), ("environmental", 0.39), ("storm", 0.19), ("pollution", 0.15), ("environment", 0.11), ("adaptation", 0.08)
    Score: 1.3191 - Sentence: Carbon capture technologies aim to collect CO2 emissions before they enter the atmosphere and store them underground. - Top influential tokens: ("warming", 0.39), ("pollution", 0.34), ("environmental", 0.15), ("goal", 0.12), ("strategy", 0.07), ("monitoring", 0.07), ("protection", 0.06), ("greenhouse", 0.05), ("safety", 0.02), ("escape", 0.01)
    Score: 1.0774 - Sentence: Renewable energy sources include solar, wind, hydro, and geothermal power that naturally replenish over time. - Top influential tokens: ("conservation", 0.39), ("sustainability", 0.18), ("environmental", 0.18), ("sustainable", 0.13), ("agriculture", 0.13), ("alternative", 0.07), ("recycling", 0.00)
    Score: 0.2401 - Sentence: Machine learning is a field of study that gives computers the ability to learn without being explicitly programmed. - Top influential tokens: ("strategy", 0.10), ("success", 0.06), ("foster", 0.04), ("engineering", 0.03), ("innovation", 0.00), ("research", 0.00)
    Score: 0.1516 - Sentence: Deep learning is part of a broader family of machine learning methods based on artificial neural networks with representation learning. - Top influential tokens: ("strategy", 0.09), ("foster", 0.04), ("research", 0.01), ("approach", 0.01), ("engineering", 0.01)
    """
    ```


## 벡터 데이터베이스 검색

또는 일부 벡터 데이터베이스와 검색 엔진을 사용해 희소 인코더로 시맨틱 검색을 수행할 수 있습니다. 이런 시스템은 대규모 벡터 데이터를 효율적으로 처리하고 관련 문서를 빠르게 검색하도록 설계되었습니다. 임베딩의 희소성을 활용해 저장과 검색 연산을 최적화할 수 있습니다.

전체 구조는 직접 검색하는 것과 비슷하지만, 문서의 인덱싱과 검색을 벡터 데이터베이스가 처리합니다. 대략적인 단계는 다음과 같습니다.

1. **말뭉치 인코딩**: 데이터를 불러오고 사전 학습된 희소 인코더로 문서를 인코딩합니다.
1. **인덱싱**: 문서와 그 희소 임베딩을 벡터 데이터베이스에 인덱싱합니다.
1. **쿼리 인코딩**: 사용자 쿼리를 같은 희소 인코더로 인코딩합니다.
1. **검색**: 벡터 데이터베이스가 유사도 검색을 수행해 가장 관련이 있는 문서를 찾습니다.
1. **결과**: 유사도 점수와 문서 내용이 포함된 검색 결과를 반환합니다.

검색에서 희소 벡터의 장점은 다음과 같습니다.

- **효율성**: (대부분의 값이 0인) 희소 벡터는 밀집 벡터보다 효율적으로 저장하고 검색할 수 있습니다.
- **해석 가능성**: 희소 임베딩에서 0이 아닌 차원은 흔히 특정 토큰에 대응하므로, 어떤 토큰이 유사도 점수에 기여했는지 이해할 수 있습니다.
- **정확한 일치**: 희소 벡터는 밀집 임베딩에서 사라질 수 있는 정확한 용어 일치 신호를 보존할 수 있습니다.

## Qdrant 통합

이 예제는 희소 인코더로 문서를 효율적으로 인코딩하고 인덱싱하는 방법, 희소 벡터로 검색 쿼리를 구성하는 방법, 대화형 쿼리 인터페이스를 제공하는 방법을 통해 희소 벡터 검색용으로 Qdrant를 설정하는 방법을 보여 줍니다. [semantic_search_qdrant.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sparse_encoder/applications/semantic_search/semantic_search_qdrant.py) 또는 아래를 참고하세요.

### 사전 요구 사항

- 로컬에서 실행 중인(또는 접근 가능한) Qdrant. 자세한 내용은 [Qdrant 빠른 시작](https://qdrant.tech/documentation/quickstart/)을 참고하세요.
- Qdrant Python 클라이언트를 설치해야 합니다.

    ```bash
    pip install qdrant-client
    ```

!!! info "문서"

    1. [`SparseEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder)
    2. [`SparseEncoder.encode_query`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.encode_query)
    3. [`SparseEncoder.encode_document`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.encode_document)
    4. [`semantic_search_qdrant`](https://www.sbert.net/docs/package_reference/sparse_encoder/search_engines.html#sentence_transformers.sparse_encoder.search_engines.semantic_search_qdrant)
    5. [naver/splade-cocondenser-ensembledistil](https://huggingface.co/naver/splade-cocondenser-ensembledistil)
    6. [sentence-transformers/natural-questions](https://huggingface.co/datasets/sentence-transformers/natural-questions)

```python
import time

from datasets import load_dataset
from sentence_transformers import SparseEncoder
from sentence_transformers.sparse_encoder.search_engines import semantic_search_qdrant

# 1. Load the natural-questions dataset with 100K answers
dataset = load_dataset("sentence-transformers/natural-questions", split="train")
num_docs = 10_000
corpus = dataset["answer"][:num_docs]

# 2. Come up with some queries
queries = dataset["query"][:2]

# 3. Load the model
sparse_model = SparseEncoder("naver/splade-cocondenser-ensembledistil")

# 4. Encode the corpus
corpus_embeddings = sparse_model.encode_document(
    corpus, convert_to_sparse_tensor=True, batch_size=16, show_progress_bar=True
)

# Initially, we don't have a qdrant index yet
corpus_index = None
while True:
    # 5. Encode the queries using the full precision
    start_time = time.time()
    query_embeddings = sparse_model.encode_query(queries, convert_to_sparse_tensor=True)
    print(f"Encoding time: {time.time() - start_time:.6f} seconds")

    # 6. Perform semantic search using qdrant
    results, search_time, corpus_index = semantic_search_qdrant(
        query_embeddings,
        corpus_index=corpus_index,
        corpus_embeddings=corpus_embeddings if corpus_index is None else None,
        top_k=5,
        output_index=True,
    )

    # 7. Output the results
    print(f"Search time: {search_time:.6f} seconds")
    for query, result in zip(queries, results):
        print(f"Query: {query}")
        for entry in result:
            print(f"(Score: {entry['score']:.4f}) {corpus[entry['corpus_id']]}, corpus_id: {entry['corpus_id']}")
        print("")

    # 8. Prompt for more queries
    queries = [input("Please enter a question: ")]
```


## OpenSearch 통합

이 예제는 희소 인코더로 문서를 효율적으로 인코딩하고 인덱싱하는 방법, 희소 벡터로 검색 쿼리를 구성하는 방법, 대화형 쿼리 인터페이스를 제공하는 방법을 통해 희소 벡터 검색용으로 OpenSearch를 설정하는 방법을 보여 줍니다. [semantic_search_opensearch.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sparse_encoder/applications/semantic_search/semantic_search_opensearch.py) 또는 아래를 참고하세요.

### 사전 요구 사항

- 로컬에서 실행 중인(또는 접근 가능한) OpenSearch. 자세한 내용은 [로컬에서 OpenSearch 실행하기](https://docs.opensearch.org/docs/latest/getting-started/quickstart/)를 참고하세요.
- 또한 OpenSearch Python 클라이언트를 설치해야 합니다. https://docs.opensearch.org/docs/latest/clients/python-low-level/, 예:

    ```bash
      pip install opensearch-py
    ```

- 이 스크립트는 `opensearch` v2.15.0+용으로 작성되었습니다.

!!! info "문서"

    1. [`SparseEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder)
    2. [`SparseEncoder.encode_query`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.encode_query)
    3. [`SparseEncoder.encode_document`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.encode_document)
    4. [`semantic_search_opensearch`](https://www.sbert.net/docs/package_reference/sparse_encoder/search_engines.html#sentence_transformers.sparse_encoder.search_engines.semantic_search_opensearch)
    5. [opensearch-project/opensearch-neural-sparse-encoding-doc-v3-distill](https://huggingface.co/opensearch-project/opensearch-neural-sparse-encoding-doc-v3-distill)
    6. [sentence-transformers/natural-questions](https://huggingface.co/datasets/sentence-transformers/natural-questions)

```python
import time

from datasets import load_dataset

from sentence_transformers import SparseEncoder
from sentence_transformers.sparse_encoder.modules import Router, SparseStaticEmbedding, SpladePooling, Transformer
from sentence_transformers.sparse_encoder.search_engines import semantic_search_opensearch

# 1. Load the natural-questions dataset with 100K answers
dataset = load_dataset("sentence-transformers/natural-questions", split="train")
num_docs = 10_000
corpus = dataset["answer"][:num_docs]
print(f"Finish loading data. Corpus size: {len(corpus)}")

# 2. Come up with some queries
queries = dataset["query"][:2]

# 3. Load the model
model_id = "opensearch-project/opensearch-neural-sparse-encoding-doc-v3-distill"
doc_encoder = Transformer(model_id, transformer_task="fill-mask")
router = Router.for_query_document(
    query_modules=[
        SparseStaticEmbedding.from_json(
            model_id,
            tokenizer=doc_encoder.tokenizer,
            frozen=True,
        ),
    ],
    document_modules=[
        doc_encoder,
        SpladePooling("max", activation_function="log1p_relu"),
    ],
)

sparse_model = SparseEncoder(modules=[router], similarity_fn_name="dot")

print("Start encoding corpus...")
start_time = time.time()
# 4. Encode the corpus
corpus_embeddings = sparse_model.encode_document(
    corpus, convert_to_sparse_tensor=True, batch_size=32, show_progress_bar=True
)
corpus_embeddings_decoded = sparse_model.decode(corpus_embeddings)
print(f"Corpus encoding time: {time.time() - start_time:.6f} seconds")

corpus_index = None
while True:
    # 5. Encode the queries using inference-free mode
    start_time = time.time()
    query_embeddings = sparse_model.encode_query(queries, convert_to_sparse_tensor=True)
    query_embeddings_decoded = sparse_model.decode(query_embeddings)
    print(f"Query encoding time: {time.time() - start_time:.6f} seconds")

    # 6. Perform semantic search using OpenSearch
    results, search_time, corpus_index = semantic_search_opensearch(
        query_embeddings_decoded,
        corpus_embeddings_decoded=corpus_embeddings_decoded if corpus_index is None else None,
        corpus_index=corpus_index,
        top_k=5,
        output_index=True,
    )

    # 7. Output the results
    print(f"Search time: {search_time:.6f} seconds")
    for query, result in zip(queries, results):
        print(f"Query: {query}")
        for entry in result:
            print(f"(Score: {entry['score']:.4f}) {corpus[entry['corpus_id']]}, corpus_id: {entry['corpus_id']}")
        print("")

    # 8. Prompt for more queries
    queries = [input("Please enter a question: ")]
```


## Elasticsearch 통합

이 예제는 희소 인코더로 문서를 효율적으로 인코딩하고 인덱싱하는 방법, 희소 벡터로 검색 쿼리를 구성하는 방법, 대화형 쿼리 인터페이스를 제공하는 방법을 통해 희소 벡터 검색용으로 Elasticsearch를 설정하는 방법을 보여 줍니다. [semantic_search_elasticsearch.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sparse_encoder/applications/semantic_search/semantic_search_elasticsearch.py) 또는 아래를 참고하세요.

### 사전 요구 사항

- 로컬에서 실행 중인(또는 접근 가능한) Elasticsearch. 자세한 내용은 [로컬에서 Elasticsearch 실행하기](https://www.elastic.co/guide/en/elasticsearch/reference/current/run-elasticsearch-locally.html)를 참고하세요.
- Elasticsearch Python 클라이언트를 설치해야 합니다.

    ```bash
    pip install elasticsearch
    ```

!!! info "문서"

    1. [`SparseEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder)
    2. [`SparseEncoder.encode_query`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.encode_query)
    3. [`SparseEncoder.encode_document`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.encode_document)
    4. [`semantic_search_elasticsearch`](https://www.sbert.net/docs/package_reference/sparse_encoder/search_engines.html#sentence_transformers.sparse_encoder.search_engines.semantic_search_elasticsearch)
    5. [naver/splade-cocondenser-ensembledistil](https://huggingface.co/naver/splade-cocondenser-ensembledistil)
    6. [sentence-transformers/natural-questions](https://huggingface.co/datasets/sentence-transformers/natural-questions)

```python
import time

from datasets import load_dataset

from sentence_transformers import SparseEncoder
from sentence_transformers.sparse_encoder.search_engines import semantic_search_elasticsearch

# 1. Load the natural-questions dataset with 100K answers
dataset = load_dataset("sentence-transformers/natural-questions", split="train")
num_docs = 10_000
corpus = dataset["answer"][:num_docs]

# 2. Come up with some queries
queries = dataset["query"][:2]

# 3. Load the model
sparse_model = SparseEncoder("naver/splade-cocondenser-ensembledistil")

# 4. Encode the corpus
print("Start encoding corpus...")
start_time = time.time()
corpus_embeddings = sparse_model.encode_document(
    corpus, convert_to_sparse_tensor=True, batch_size=16, show_progress_bar=True
)
corpus_embeddings_decoded = sparse_model.decode(corpus_embeddings)
print(f"Corpus encoding time: {time.time() - start_time:.6f} seconds")

corpus_index = None
while True:
    # 5. Encode the queries using the full precision
    start_time = time.time()
    query_embeddings = sparse_model.encode_query(queries, convert_to_sparse_tensor=True)
    query_embeddings_decoded = sparse_model.decode(query_embeddings)
    print(f"Encoding time: {time.time() - start_time:.6f} seconds")

    # 6. Perform semantic search using Elasticsearch
    results, search_time, corpus_index = semantic_search_elasticsearch(
        query_embeddings_decoded,
        corpus_embeddings_decoded=corpus_embeddings_decoded if corpus_index is None else None,
        corpus_index=corpus_index,
        top_k=5,
        output_index=True,
    )

    # 7. Output the results
    print(f"Search time: {search_time:.6f} seconds")
    for query, result in zip(queries, results):
        print(f"Query: {query}")
        for entry in result:
            print(f"(Score: {entry['score']:.4f}) {corpus[entry['corpus_id']]}, corpus_id: {entry['corpus_id']}")
        print("")

    # 8. Prompt for more queries
    queries = [input("Please enter a question: ")]
```


## Seismic 통합

이 예제는 성능이 매우 뛰어난 희소 벡터 검색을 위해 [Seismic](https://github.com/TusKANNy/seismic)을 사용하는 방법을 보여 줍니다. 별도의 클라이언트를 실행할 필요 없이 메모리에서 직접 검색을 수행합니다. Seismic 라이브러리는 [Bruch et al. (2024)](https://huggingface.co/papers/2404.18812)에서 소개되었으며, 일반적인 역파일(IVF) 방식보다 한 자릿수 이상 뛰어난 성능을 보입니다. Seismic 인덱스를 만드는 방법에 관한 자세한 내용은 [Seismic 가이드라인](https://github.com/TusKANNy/seismic/blob/main/docs/Guidelines.md)을 참고하세요. [semantic_search_seismic.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sparse_encoder/applications/semantic_search/semantic_search_seismic.py) 또는 아래를 참고하세요.

### 사전 요구 사항

- Seismic Python 패키지를 설치해야 합니다.

    ```bash
    pip install pyseismic-lsr
    ```

!!! info "문서"

    1. [`SparseEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder)
    2. [`SparseEncoder.encode_query`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.encode_query)
    3. [`SparseEncoder.encode_document`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.encode_document)
    4. [`semantic_search_seismic`](https://www.sbert.net/docs/package_reference/sparse_encoder/search_engines.html#sentence_transformers.sparse_encoder.search_engines.semantic_search_seismic)
    5. [naver/splade-cocondenser-ensembledistil](https://huggingface.co/naver/splade-cocondenser-ensembledistil)
    6. [sentence-transformers/natural-questions](https://huggingface.co/datasets/sentence-transformers/natural-questions)

```python
import time

from datasets import load_dataset

from sentence_transformers import SparseEncoder
from sentence_transformers.sparse_encoder.search_engines import semantic_search_seismic

# 1. Load the natural-questions dataset with 100K answers
dataset = load_dataset("sentence-transformers/natural-questions", split="train")
num_docs = 10_000
corpus = dataset["answer"][:num_docs]

# 2. Come up with some queries
queries = dataset["query"][:2]

# 3. Load the model
sparse_model = SparseEncoder("naver/splade-cocondenser-ensembledistil")

# 4. Encode the corpus
print("Start encoding corpus...")
start_time = time.time()
corpus_embeddings = sparse_model.encode_document(
    corpus, convert_to_sparse_tensor=True, batch_size=16, show_progress_bar=True
)
corpus_embeddings_decoded = sparse_model.decode(corpus_embeddings)
print(f"Corpus encoding time: {time.time() - start_time:.6f} seconds")

corpus_index = None
while True:
    # 5. Encode the queries using the full precision
    start_time = time.time()
    query_embeddings = sparse_model.encode_query(queries, convert_to_sparse_tensor=True)
    query_embeddings_decoded = sparse_model.decode(query_embeddings)
    print(f"Encoding time: {time.time() - start_time:.6f} seconds")

    # 6. Perform semantic search using Seismic
    results, search_time, corpus_index = semantic_search_seismic(
        query_embeddings_decoded,
        corpus_embeddings_decoded=corpus_embeddings_decoded if corpus_index is None else None,
        corpus_index=corpus_index,
        top_k=5,
        output_index=True,
    )

    # 7. Output the results
    print(f"Search time: {search_time:.6f} seconds")
    for query, result in zip(queries, results):
        print(f"Query: {query}")
        for entry in result:
            print(f"(Score: {entry['score']:.4f}) {corpus[entry['corpus_id']]}, corpus_id: {entry['corpus_id']}")
        print("")

    # 8. Prompt for more queries
    queries = [input("Please enter a question: ")]
```


## SPLADE-index 통합

이 예제는 SciPy 희소 행렬을 활용하는 매우 빠른 희소 벡터 검색을 위해 [splade-index](https://github.com/rasyosef/splade-index)를 사용하는 방법을 보여 줍니다. 이 라이브러리는 빠른 BM25 구현인 뛰어난 [bm25s](https://github.com/xhluca/bm25s)를 기반으로 만들어졌습니다. 별도의 클라이언트를 실행할 필요 없이 메모리에서 직접 검색을 수행합니다. [semantic_search_splade_index.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sparse_encoder/applications/semantic_search/semantic_search_splade_index.py) 또는 아래를 참고하세요.

### 사전 요구 사항

- SPLADE-index Python 패키지를 설치해야 합니다.

    ```bash
    pip install splade-index
    ```

!!! info "문서"

    1. [`SparseEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder)
    2. [rasyosef/splade-tiny](https://huggingface.co/rasyosef/splade-tiny)
    3. [rasyosef/splade-mini](https://huggingface.co/rasyosef/splade-mini)
    4. [sentence-transformers/natural-questions](https://huggingface.co/datasets/sentence-transformers/natural-questions)

```python
import time

from datasets import load_dataset
from splade_index import SPLADE

from sentence_transformers import SparseEncoder

# 1. Load the natural-questions dataset with 100K answers
dataset = load_dataset("sentence-transformers/natural-questions", split="train")
num_docs = 10_000
corpus = dataset["answer"][:num_docs]

# 2. Come up with some queries
queries = dataset["query"][:2]

# 3. Load the model
sparse_model = SparseEncoder("rasyosef/splade-tiny")

# 4. Encode the corpus & create the index
print("Start encoding corpus and creating index...")
start_time = time.time()
corpus_index = SPLADE()
corpus_index.index(model=sparse_model, documents=corpus, batch_size=16, show_progress=True)
print(f"Encoded corpus and created index in {time.time() - start_time:.6f} seconds")

while True:
    # 5. Encode the queries using the full precision
    start_time = time.time()
    all_doc_ids, all_documents, all_scores = corpus_index.retrieve(queries, k=5)
    print(f"Encoding & Search time: {time.time() - start_time:.6f} seconds")

    # 7. Output the results
    for query, doc_ids, documents, scores in zip(queries, all_doc_ids, all_documents, all_scores):
        print(f"Query: {query}")
        for doc_id, document, score in zip(doc_ids, documents, scores):
            print(f"(Score: {score:.4f}) {document}, corpus_id: {doc_id}")
        print("")

    # 8. Prompt for more queries
    queries = [input("Please enter a question: ")]
```
