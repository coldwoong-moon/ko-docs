<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/user_guide/how_to_guides/rerankers/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 검색 결과 재순위화하기

이 안내서에서는 RedisVL을 사용하여 쿼리 관련성을 기반으로 검색 결과(문서, 청크 또는 레코드)를 재순위화하는 방법을 보여 줍니다. RedisVL은 [Hugging Face](https://huggingface.co/cross-encoder)의 크로스 인코더, [Cohere Rerank API](https://docs.cohere.com/docs/rerank-2), [VoyageAI Rerank API](https://docs.voyageai.com/docs/reranker)를 통한 재순위화를 지원합니다.

## 필수 조건

시작하기 전에 다음을 갖추었는지 확인하세요.

- RedisVL 설치: `pip install redisvl`
- 실행 중인 Redis 인스턴스([Redis 8+](https://redis.io/downloads/) 또는 [Redis Cloud](https://redis.io/cloud))

## 배울 내용

이 안내서를 마치면 다음을 할 수 있습니다.

- HuggingFace 크로스 인코더를 사용하여 검색 결과 재순위화하기
- 검색 결과에 Cohere Rerank API 사용하기
- 결과 재순위화에 VoyageAI Rerank API 사용하기
- 재순위화 후 반환되는 결과 수 제어하기

```python
# import necessary modules
import os
```

## 간단한 재순위화

재순위화는 전통적인(어휘) 검색 또는 시맨틱 검색 전략으로 생성된 검색 결과의
관련성을 높여 줍니다.

간단한 예로 아래의 구절과 사용자 쿼리를 살펴보세요.

```python
query = "What is the capital of the United States?"
docs = [
    "Carson City is the capital city of the American state of Nevada. At the 2010 United States Census, Carson City had a population of 55,274.",
    "The Commonwealth of the Northern Mariana Islands is a group of islands in the Pacific Ocean that are a political division controlled by the United States. Its capital is Saipan.",
    "Charlotte Amalie is the capital and largest city of the United States Virgin Islands. It has about 20,000 people. The city is on the island of Saint Thomas.",
    "Washington, D.C. (also known as simply Washington or D.C., and officially as the District of Columbia) is the capital of the United States. It is a federal district. The President of the USA and many major national government offices are in the territory. This makes it the political center of the United States of America.",
    "Capital punishment (the death penalty) has existed in the United States since before the United States was a country. As of 2017, capital punishment is legal in 30 of the 50 states. The federal government (including the United States military) also uses capital punishment."
]
```

재순위화의 목표는 초기 검색 결과의 품질을 더 세밀하게 개선하는 것입니다.
RedisVL에서 초기 결과는 보통 전문 검색이나 벡터 검색 같은 검색 작업에서
반환되는 결과입니다.

### 크로스 인코더 리랭커 사용하기

크로스 인코더 리랭커를 사용하려면 적절한 모델을 전달하여 `HFCrossEncoderReranker` 인스턴스를 초기화합니다(모델을 제공하지 않으면 `cross-encoder/ms-marco-MiniLM-L-6-v2` 모델을 사용합니다).

```python
from redisvl.utils.rerank import HFCrossEncoderReranker

cross_encoder_reranker = HFCrossEncoderReranker("BAAI/bge-reranker-base")
```

### HFCrossEncoderReranker로 문서 재순위화하기

얻은 리랭커 인스턴스로 초기 쿼리와의 관련성을 기반으로 문서 목록의
순위를 다시 매기고 자를 수 있습니다.

```python
results, scores = cross_encoder_reranker.rank(query=query, docs=docs)
```

```python
for result, score in zip(results, scores):
    print(score, " -- ", result)
```

```
0.07461103051900864  --  {'content': 'Washington, D.C. (also known as simply Washington or D.C., and officially as the District of Columbia) is the capital of the United States. It is a federal district. The President of the USA and many major national government offices are in the territory. This makes it the political center of the United States of America.'}
0.052202966064214706  --  {'content': 'Charlotte Amalie is the capital and largest city of the United States Virgin Islands. It has about 20,000 people. The city is on the island of Saint Thomas.'}
0.3802356719970703  --  {'content': 'Carson City is the capital city of the American state of Nevada. At the 2010 United States Census, Carson City had a population of 55,274.'}
```

### Cohere 리랭커 사용하기

Cohere 리랭커를 초기화하려면 cohere 라이브러리를 설치하고 올바른 Cohere API 키를 제공해야 합니다.

```python
#!pip install cohere
```

```python
import getpass

# setup the API Key
api_key = os.environ.get("COHERE_API_KEY") or getpass.getpass("Enter your Cohere API key: ")
```

```python
from redisvl.utils.rerank import CohereReranker

cohere_reranker = CohereReranker(limit=3, api_config={"api_key": api_key})
```

### CohereReranker로 문서 재순위화하기

다음 예제는 `CohereReranker`를 사용하여 초기 쿼리와의 관련성을 기반으로
문서 목록의 순위를 다시 매기고 자릅니다.

```python
results, scores = cohere_reranker.rank(query=query, docs=docs)
```

```python
for result, score in zip(results, scores):
    print(score, " -- ", result)
```

```
0.9990564  --  Washington, D.C. (also known as simply Washington or D.C., and officially as the District of Columbia) is the capital of the United States. It is a federal district. The President of the USA and many major national government offices are in the territory. This makes it the political center of the United States of America.
0.7516481  --  Capital punishment (the death penalty) has existed in the United States since before the United States was a country. As of 2017, capital punishment is legal in 30 of the 50 states. The federal government (including the United States military) also uses capital punishment.
0.08882029  --  The Commonwealth of the Northern Mariana Islands is a group of islands in the Pacific Ocean that are a political division controlled by the United States. Its capital is Saipan.
```

### 반구조화 문서로 작업하기

초기 결과 집합에는 재순위화 관련성을 조정하는 데 사용할 수 있는 다른 메타데이터와 구성 요소가 포함된 경우가 많습니다. 이를 활용하려면 `rank_by` 인수를 설정하고 이러한 추가 필드가 있는 문서를 제공합니다.

```python
docs = [
    {
        "source": "wiki",
        "passage": "Carson City is the capital city of the American state of Nevada. At the 2010 United States Census, Carson City had a population of 55,274."
    },
    {
        "source": "encyclopedia",
        "passage": "The Commonwealth of the Northern Mariana Islands is a group of islands in the Pacific Ocean that are a political division controlled by the United States. Its capital is Saipan."
    },
    {
        "source": "textbook",
        "passage": "Charlotte Amalie is the capital and largest city of the United States Virgin Islands. It has about 20,000 people. The city is on the island of Saint Thomas."
    },
    {
        "source": "textbook",
        "passage": "Washington, D.C. (also known as simply Washington or D.C., and officially as the District of Columbia) is the capital of the United States. It is a federal district. The President of the USA and many major national government offices are in the territory. This makes it the political center of the United States of America."
    },
    {
        "source": "wiki",
        "passage": "Capital punishment (the death penalty) has existed in the United States since before the United States was a country. As of 2017, capital punishment is legal in 30 of the 50 states. The federal government (including the United States military) also uses capital punishment."
    }
]
```

```python
results, scores = cohere_reranker.rank(query=query, docs=docs, rank_by=["passage", "source"])
```

```python
for result, score in zip(results, scores):
    print(score, " -- ", result)
```

```
0.9988121  --  {'source': 'textbook', 'passage': 'Washington, D.C. (also known as simply Washington or D.C., and officially as the District of Columbia) is the capital of the United States. It is a federal district. The President of the USA and many major national government offices are in the territory. This makes it the political center of the United States of America.'}
0.5974905  --  {'source': 'wiki', 'passage': 'Capital punishment (the death penalty) has existed in the United States since before the United States was a country. As of 2017, capital punishment is legal in 30 of the 50 states. The federal government (including the United States military) also uses capital punishment.'}
0.059101548  --  {'source': 'encyclopedia', 'passage': 'The Commonwealth of the Northern Mariana Islands is a group of islands in the Pacific Ocean that are a political division controlled by the United States. Its capital is Saipan.'}
```

### VoyageAI 리랭커 사용하기

VoyageAI 리랭커를 초기화하려면 voyaeai 라이브러리를 설치하고 올바른 VoyageAI API 키를 제공해야 합니다.

```python
#!pip install voyageai
```

```python
import getpass

# setup the API Key
api_key = os.environ.get("VOYAGE_API_KEY") or getpass.getpass("Enter your VoyageAI API key: ")
```

```python
from redisvl.utils.rerank import VoyageAIReranker

reranker = VoyageAIReranker(model="rerank-2.5", limit=3, api_config={"api_key": api_key})
# Please check the available models at https://docs.voyageai.com/docs/reranker
```

### VoyageAIReranker로 문서 재순위화하기

다음 예제는 `VoyageAIReranker`를 사용하여 초기 쿼리와의 관련성을 기반으로
문서 목록의 순위를 다시 매기고 자릅니다.

```python
results, scores = reranker.rank(query=query, docs=docs)
```

```python
for result, score in zip(results, scores):
    print(score, " -- ", result)
```

```
0.796875  --  Washington, D.C. (also known as simply Washington or D.C., and officially as the District of Columbia) is the capital of the United States. It is a federal district. The President of the USA and many major national government offices are in the territory. This makes it the political center of the United States of America.
0.578125  --  Charlotte Amalie is the capital and largest city of the United States Virgin Islands. It has about 20,000 people. The city is on the island of Saint Thomas.
0.5625  --  Carson City is the capital city of the American state of Nevada. At the 2010 United States Census, Carson City had a population of 55,274.
```

## 다음 단계

이제 재순위화를 이해했으므로 다음 관련 안내서를 살펴보세요.

- [벡터라이저로 임베딩 만들기](vectorizers.md) - 다양한 프로바이더를 사용하여 임베딩 생성하기
- [데이터 쿼리하고 필터링하기](complex_filtering.md) - 검색을 위한 복잡한 필터 표현식 만들기
- [고급 쿼리 타입 사용하기](advanced_queries.md) - HybridQuery와 다른 쿼리 타입 알아보기

## 정리

이 안내서는 영속 인덱스를 만들지 않으므로 정리할 필요가 없습니다.
