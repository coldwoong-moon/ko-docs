<!-- 원문: https://docs.langchain.com/langsmith/semantic-search | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 에이전트 배포에 시맨틱 검색을 추가하는 방법

시맨틱 검색을 사용하면 에이전트가 정확한 표현이 아니라 의미를 기준으로 저장된 메모리와 문서를 떠올릴 수 있습니다. 예를 들어 "UI preferences"라는 쿼리로 "user prefers dark interfaces"라고 적힌 메모리를 찾습니다. 이 안내에서는 에이전트가 여러 대화에 걸쳐 컨텍스트를 유지하고 이전 상호작용을 바탕으로 응답을 개인화하도록, 배포의 스레드 간 [저장소](https://docs.langchain.com/oss/python/langgraph/stores)에 시맨틱 검색을 활성화하는 방법을 보여 줍니다.

## 사전 준비 사항

- 배포([배포용으로 애플리케이션을 설정하는 방법](setup-app-requirements-txt.md) 참고)와 [호스팅 옵션](platform-setup.md)에 대한 세부 정보.
- 임베딩 제공자의 API 키(이 경우 OpenAI).
- `langchain >= 0.3.8`(이 안내의 문자열 형식으로 지정하는 경우).

## 단계

1. 저장소 구성을 포함하도록 [`langgraph.json` 설정 파일](application-structure.md#configuration-file)을 업데이트합니다.

    ```json
    {
        ...
        "store": {
            "index": {
                "embed": "openai:text-embedding-3-small",
                "dims": 1536,
                "fields": ["$"]
            }
        }
    }
    ```

    이 구성은 다음을 수행합니다.

    - 임베딩을 생성하는 데 OpenAI의 text-embedding-3-small 모델을 사용합니다.
    - 임베딩 차원을 (모델의 출력과 일치하는) 1536으로 설정합니다.
    - 저장된 데이터의 모든 필드를 인덱싱합니다(`["$"]`는 모든 것을 인덱싱한다는 뜻이며, `["text", "metadata.title"]`처럼 특정 필드를 지정할 수도 있습니다).

    !!! note

        각 배포는 하나의 임베딩 모델만 지원합니다. 여러 임베딩 모델을 구성하면 `/store` 엔드포인트가 모호해지고 인덱스가 섞이는 문제가 생기므로 LangSmith는 이를 지원하지 않습니다.

1. 문자열 임베딩 형식을 사용하려면 의존성에 `langchain >= 0.3.8`이 포함되어 있는지 확인합니다.

    ```toml
    # In pyproject.toml
    [project]
    dependencies = [
        "langchain>=0.3.8"
    ]
    ```

    또는 [requirements.txt](setup-app-requirements-txt.md)를 사용한다면 다음과 같이 합니다.

    ```
    langchain>=0.3.8
    ```

## 사용법

구성하고 나면 [노드](https://docs.langchain.com/oss/python/langgraph/graph-api#nodes)에서 시맨틱 검색을 사용할 수 있습니다. 저장소에는 메모리를 정리하기 위한 네임스페이스 튜플이 필요합니다.

```python
async def search_memory(state: State, *, store: BaseStore):
    # Search the store using semantic similarity
    # The namespace tuple helps organize different types of memories
    # e.g., ("user_facts", "preferences") or ("conversation", "summaries")
    results = await store.asearch(
        namespace=("memory", "facts"),  # Organize memories by type
        query="your search query",
        limit=3  # number of results to return
    )
    return results
```

각 결과는 `SearchItem`(`Item`에 `score` 필드를 추가로 확장한 것)입니다. 시맨틱 검색이 구성되어 있으면 `score`에 유사도 점수가 들어 있습니다.

```python
results[0].key       # "07e0caf4-1631-47b7-b15f-65515d4c1843"
results[0].value     # {"text": "User prefers dark mode"}
results[0].namespace # ("memory", "facts")
results[0].score     # 0.92 (similarity score, present when semantic search is configured)
```

### 임베딩 모델 변경하기

!!! warning

    임베딩 모델이나 차원을 변경하면 기존의 모든 데이터를 다시 임베딩해야 합니다. 이를 위한 자동 마이그레이션 도구는 없습니다. 모델을 전환해야 한다면 이에 맞게 계획하세요.

## 사용자 지정 임베딩

사용자 지정 임베딩을 사용하려면 사용자 지정 임베딩 함수의 경로를 전달할 수 있습니다.

```json
{
    ...
    "store": {
        "index": {
            "embed": "path/to/embedding_function.py:embed",
            "dims": 1536,
            "fields": ["$"]
        }
    }
}
```

배포는 지정된 경로에서 함수를 찾습니다. 함수는 비동기여야 하며 문자열 리스트를 받아야 합니다.

```python
# path/to/embedding_function.py
from openai import AsyncOpenAI

client = AsyncOpenAI()

async def aembed_texts(texts: list[str]) -> list[list[float]]:
    """Custom embedding function that must:
    1. Be async
    2. Accept a list of strings
    3. Return a list of float arrays (embeddings)
    """
    response = await client.embeddings.create(
        model="text-embedding-3-small",
        input=texts
    )
    return [e.embedding for e in response.data]
```

## API로 쿼리하기

[LangGraph SDK](https://docs.langchain.com/langsmith/langgraph-python-sdk)를 사용해 저장소를 쿼리할 수도 있습니다. SDK는 비동기 작업을 사용하므로 다음과 같이 합니다.

```python
from langgraph_sdk import get_client

async def search_store():
    client = get_client()
    results = await client.store.search_items(
        ("memory", "facts"),
        query="your search query",
        limit=3  # number of results to return
    )
    return results

# Use in an async context
results = await search_store()
```

시맨틱 검색이 구성되어 있으면 각 결과 항목에 `score` 필드가 포함됩니다.

```python
results["items"][0]["key"]       # "07e0caf4-1631-47b7-b15f-65515d4c1843"
results["items"][0]["value"]     # {"text": "User prefers dark mode"}
results["items"][0]["namespace"] # ["memory", "facts"]
results["items"][0]["score"]     # 0.92 (similarity score)
```
