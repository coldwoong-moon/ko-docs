<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/api/reranker/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 리랭커

## CohereReranker

<a id="coherereranker-api"></a>

### `class CohereReranker(model='rerank-english-v3.0', rank_by=None, limit=5, return_score=True, api_config=None)`

기반 클래스: `BaseReranker`

CohereReranker 클래스는 Cohere의 API를 사용하여 입력 쿼리를 기준으로 문서의 순위를 다시 매깁니다.

이 리랭커는 Cohere의 /rerank API와 상호 작용하도록 설계되었으며 인증에 API 키가 필요합니다. 키는 api_config 딕셔너리에 직접 제공하거나 COHERE_API_KEY 환경 변수를 통해 제공할 수 있습니다. 사용자는 Cohere 웹사이트([https://dashboard.cohere.com/](https://dashboard.cohere.com/))에서 API 키를 받아야 합니다. 또한 pip install cohere로 cohere Python 클라이언트를 설치해야 합니다.

```python
from redisvl.utils.rerank import CohereReranker

# set up the Cohere reranker with some configuration
reranker = CohereReranker(rank_by=["content"], limit=2)
# rerank raw search results based on user input/query
results = reranker.rank(
    query="your input query text here",
    docs=[
        {"content": "document 1"},
        {"content": "document 2"},
        {"content": "document 3"}
    ]
)
```

지정된 모델, 순위 기준, API 구성으로 CohereReranker를 초기화합니다.

- **매개변수:**

    - **model** (*str*): 순위를 다시 매기는 데 사용하는 Cohere 모델의 식별자입니다.
        기본값은 ‘rerank-english-v3.0’입니다.
    - **rank_by** (*Optional* *[* *List* *[* *str* *]* *]*): 순위를 매길 때 고려할 문서의 어트리뷰트를
        지정하는 선택적 키 목록입니다. None이면 순위는 모델의 기본 동작을 따릅니다.
    - **limit** (*int*): 순위를 다시 매긴 후 반환할 최대 결과 수입니다. 양의 정수여야 합니다.
    - **return_score** (*bool*): 순위가 다시 매겨진 결과와 함께 점수를 반환할지 여부입니다.
    - **api_config** (*Optional* *[* *Dict* *]* *,* *optional*): API 키가 들어 있는 딕셔너리입니다.
        키가 없거나 비어 있으면 `COHERE_API_KEY` 환경 변수로 대체됩니다. 기본값은 None입니다.
    - **\*\*kwargs**: Cohere `Client`와 `AsyncClient`에 전달됩니다. 예를 들어 `timeout`이나 `base_url`이 있습니다.
        사용자 지정 `httpx_client`는 동기식이므로 동기 클라이언트에만 전달되고 `arank`는 동기 클라이언트로 대체됩니다.
        비동기 클라이언트에 자체 클라이언트를 제공하려면 `async_httpx_client`(`httpx.AsyncClient`)를 전달하세요.

- **예외:**

    - **ImportError**: cohere 라이브러리가 설치되지 않은 경우
    - **ValueError**: API 키가 제공되지 않은 경우

#### `async arank(query, docs, **kwargs)`

Cohere rerank API를 사용하여 제공된 쿼리를 기준으로 문서의 순위를 다시 매깁니다.

이 메서드는 사용자의 쿼리와 제공된 문서를 처리하여 쿼리의 컨텍스트와 더 관련성이 높을 수 있는 방식으로 순위를 다시 매깁니다.

- **매개변수:**

    - **query** (*str*): 사용자의 검색 쿼리입니다.
    - **docs** (*Union* *[* *List* *[* *Dict* *[* *str* *,* *Any* *]* *]* *,* *List* *[* *str* *]* *]*): 순위를 매길 문서 목록으로, 딕셔너리 또는 문자열입니다.

- **반환값:**
    순위가 다시 매겨진 문서 목록과 선택적으로 관련 점수
- **반환 타입:**
    Union[Tuple[Union[List[Dict[str, Any]], List[str]], float], List[Dict[str, Any]]]

#### `model_post_init(context, /)`

이 함수는 비공개 어트리뷰트를 초기화하는 BaseModel 메서드처럼 동작하도록 만들어졌습니다.

pydantic-core가 호출할 때 context를 전달하므로 이 함수는 context를 인수로 받습니다.

- **매개변수:**

    - **self** (*BaseModel*): BaseModel 인스턴스입니다.
    - **context** (*Any*): 컨텍스트입니다.

- **반환 타입:**
    None

#### `rank(query, docs, **kwargs)`

Cohere rerank API를 사용하여 제공된 쿼리를 기준으로 문서의 순위를 다시 매깁니다.

이 메서드는 사용자의 쿼리와 제공된 문서를 처리하여 쿼리의 컨텍스트와 더 관련성이 높을 수 있는 방식으로 순위를 다시 매깁니다.

- **매개변수:**

    - **query** (*str*): 사용자의 검색 쿼리입니다.
    - **docs** (*Union* *[* *List* *[* *Dict* *[* *str* *,* *Any* *]* *]* *,* *List* *[* *str* *]* *]*): 순위를 매길 문서 목록으로, 딕셔너리 또는 문자열입니다.

- **반환값:**
    순위가 다시 매겨진 문서 목록과 선택적으로 관련 점수
- **반환 타입:**
    Union[Tuple[Union[List[Dict[str, Any]], List[str]], float], List[Dict[str, Any]]]

#### `model_config: ClassVar[ConfigDict] = {}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

## HFCrossEncoderReranker

<a id="hfcrossencoderreranker-api"></a>

### `class HFCrossEncoderReranker(model='cross-encoder/ms-marco-MiniLM-L-6-v2', limit=3, return_score=True, *, rank_by=None)`

기반 클래스: `BaseReranker`

HFCrossEncoderReranker 클래스는 Hugging Face의 크로스 인코더 모델을 사용하여 입력 쿼리를 기준으로 문서의 순위를 다시 매깁니다.

이 리랭커는 sentence_transformers 라이브러리의 CrossEncoder 클래스를 사용하여 크로스 인코더 모델을 로드합니다. sentence_transformers 라이브러리가 설치되어 있어야 합니다.

```python
from redisvl.utils.rerank import HFCrossEncoderReranker

# set up the HFCrossEncoderReranker with a specific model
reranker = HFCrossEncoderReranker(model_name="cross-encoder/ms-marco-MiniLM-L-6-v2", limit=3)
# rerank raw search results based on user input/query
results = reranker.rank(
    query="your input query text here",
    docs=[
        {"content": "document 1"},
        {"content": "document 2"},
        {"content": "document 3"}
    ]
)
```

지정된 모델과 순위 기준으로 HFCrossEncoderReranker를 초기화합니다.

- **매개변수:**

    - **model** (*str*): 순위를 다시 매기는 데 사용할 크로스 인코더 모델의 이름 또는 경로입니다.
        기본값은 ‘cross-encoder/ms-marco-MiniLM-L-6-v2’입니다.
    - **limit** (*int*): 순위를 다시 매긴 후 반환할 최대 결과 수입니다. 양의 정수여야 합니다.
    - **return_score** (*bool*): 순위가 다시 매겨진 결과와 함께 점수를 반환할지 여부입니다.
    - **rank_by** (*list* *[* *str* *]*  *|* *None*)

#### `async arank(query, docs, **kwargs)`

로드된 크로스 인코더 모델을 사용하여 제공된 쿼리를 기준으로 문서의 순위를 비동기적으로 다시 매깁니다.

이 메서드는 사용자의 쿼리와 제공된 문서를 처리하여 쿼리의 컨텍스트와 더 관련성이 높을 수 있는 방식으로 순위를 다시 매깁니다.

- **매개변수:**

    - **query** (*str*): 사용자의 검색 쿼리입니다.
    - **docs** (*Union* *[* *List* *[* *Dict* *[* *str* *,* *Any* *]* *]* *,* *List* *[* *str* *]* *]*): 순위를 매길 문서 목록으로, 딕셔너리 또는 문자열입니다. 딕셔너리는
        "content" 값을 기준으로 순위를 매깁니다.

- **예외:**
    **ValueError**: 딕셔너리 문서에 "content" 키가 없는 경우
- **반환값:**
    순위가 다시 매겨진 문서 목록과 선택적으로 관련 점수
- **반환 타입:**
    Union[Tuple[List[Dict[str, Any]], List[float]], List[Dict[str, Any]]]

#### `model_post_init(context, /)`

이 함수는 비공개 어트리뷰트를 초기화하는 BaseModel 메서드처럼 동작하도록 만들어졌습니다.

pydantic-core가 호출할 때 context를 전달하므로 이 함수는 context를 인수로 받습니다.

- **매개변수:**

    - **self** (*BaseModel*): BaseModel 인스턴스입니다.
    - **context** (*Any*): 컨텍스트입니다.

- **반환 타입:**
    None

#### `rank(query, docs, **kwargs)`

로드된 크로스 인코더 모델을 사용하여 제공된 쿼리를 기준으로 문서의 순위를 다시 매깁니다.

이 메서드는 사용자의 쿼리와 제공된 문서를 처리하여 쿼리의 컨텍스트와 더 관련성이 높을 수 있는 방식으로 순위를 다시 매깁니다.

- **매개변수:**

    - **query** (*str*): 사용자의 검색 쿼리입니다.
    - **docs** (*Union* *[* *List* *[* *Dict* *[* *str* *,* *Any* *]* *]* *,* *List* *[* *str* *]* *]*): 순위를 매길 문서 목록으로, 딕셔너리 또는 문자열입니다. 딕셔너리는
        "content" 값을 기준으로 순위를 매깁니다.

- **예외:**
    **ValueError**: 딕셔너리 문서에 "content" 키가 없는 경우
- **반환값:**
    순위가 다시 매겨진 문서 목록과 선택적으로 관련 점수
- **반환 타입:**
    Union[Tuple[List[Dict[str, Any]], List[float]], List[Dict[str, Any]]]

#### `model_config: ClassVar[ConfigDict] = {}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

## VoyageAIReranker

<a id="voyageaireranker-api"></a>

### `class VoyageAIReranker(model, rank_by=None, limit=5, return_score=True, api_config=None)`

기반 클래스: `BaseReranker`

VoyageAIReranker 클래스는 VoyageAI의 API를 사용하여 입력 쿼리를 기준으로 문서의 순위를 다시 매깁니다.

이 리랭커는 VoyageAI의 /rerank API와 상호 작용하도록 설계되었으며 인증에 API 키가 필요합니다. 키는 api_config 딕셔너리에 직접 제공하거나 VOYAGE_API_KEY 환경 변수를 통해 제공할 수 있습니다. 사용자는 VoyageAI 웹사이트([https://dash.voyageai.com/](https://dash.voyageai.com/))에서 API 키를 받아야 합니다. 또한 pip install voyageai로 voyageai Python 클라이언트를 설치해야 합니다.

```python
from redisvl.utils.rerank import VoyageAIReranker

# set up the VoyageAI reranker with some configuration
reranker = VoyageAIReranker(rank_by=["content"], limit=2)
# rerank raw search results based on user input/query
results = reranker.rank(
    query="your input query text here",
    docs=[
        {"content": "document 1"},
        {"content": "document 2"},
        {"content": "document 3"}
    ]
)
```

지정된 모델, 순위 기준, API 구성으로 VoyageAIReranker를 초기화합니다.

- **매개변수:**

    - **model** (*str*): 순위를 다시 매기는 데 사용하는 VoyageAI 모델의 식별자입니다.
    - **rank_by** (*Optional* *[* *List* *[* *str* *]* *]*): 순위를 매길 때 고려할 문서의 어트리뷰트를
        지정하는 선택적 키 목록입니다. None이면 순위는 모델의 기본 동작을 따릅니다.
    - **limit** (*int*): 순위를 다시 매긴 후 반환할 최대 결과 수입니다. 양의 정수여야 합니다.
    - **return_score** (*bool*): 순위가 다시 매겨진 결과와 함께 점수를 반환할지 여부입니다.
    - **api_config** (*Optional* *[* *Dict* *]* *,* *optional*): API 키가 들어 있는 딕셔너리입니다.
        키가 없거나 비어 있으면 `VOYAGE_API_KEY` 환경 변수로 대체됩니다. 기본값은 None입니다.

- **예외:**

    - **ImportError**: voyageai 라이브러리가 설치되지 않은 경우
    - **ValueError**: API 키가 제공되지 않은 경우

#### `async arank(query, docs, **kwargs)`

VoyageAI rerank API를 사용하여 제공된 쿼리를 기준으로 문서의 순위를 다시 매깁니다.

이 메서드는 사용자의 쿼리와 제공된 문서를 처리하여 쿼리의 컨텍스트와 더 관련성이 높을 수 있는 방식으로 순위를 다시 매깁니다.

- **매개변수:**

    - **query** (*str*): 사용자의 검색 쿼리입니다.
    - **docs** (*Union* *[* *List* *[* *Dict* *[* *str* *,* *Any* *]* *]* *,* *List* *[* *str* *]* *]*): 순위를 매길 문서 목록으로, 딕셔너리 또는 문자열입니다.

- **반환값:**
    순위가 다시 매겨진 문서 목록과 선택적으로 관련 점수
- **반환 타입:**
    Union[Tuple[Union[List[Dict[str, Any]], List[str]], float], List[Dict[str, Any]]]

#### `model_post_init(context, /)`

이 함수는 비공개 어트리뷰트를 초기화하는 BaseModel 메서드처럼 동작하도록 만들어졌습니다.

pydantic-core가 호출할 때 context를 전달하므로 이 함수는 context를 인수로 받습니다.

- **매개변수:**

    - **self** (*BaseModel*): BaseModel 인스턴스입니다.
    - **context** (*Any*): 컨텍스트입니다.

- **반환 타입:**
    None

#### `rank(query, docs, **kwargs)`

VoyageAI rerank API를 사용하여 제공된 쿼리를 기준으로 문서의 순위를 다시 매깁니다.

이 메서드는 사용자의 쿼리와 제공된 문서를 처리하여 쿼리의 컨텍스트와 더 관련성이 높을 수 있는 방식으로 순위를 다시 매깁니다.

- **매개변수:**

    - **query** (*str*): 사용자의 검색 쿼리입니다.
    - **docs** (*Union* *[* *List* *[* *Dict* *[* *str* *,* *Any* *]* *]* *,* *List* *[* *str* *]* *]*): 순위를 매길 문서 목록으로, 딕셔너리 또는 문자열입니다.

- **반환값:**
    순위가 다시 매겨진 문서 목록과 선택적으로 관련 점수
- **반환 타입:**
    Union[Tuple[Union[List[Dict[str, Any]], List[str]], float], List[Dict[str, Any]]]

#### `model_config: ClassVar[ConfigDict] = {}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.
