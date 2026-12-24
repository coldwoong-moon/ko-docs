<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/user_guide/how_to_guides/langcache_semantic_cache/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# LangCache를 LLM 캐시 백엔드로 사용하기

**사용 중단됨:** Redis LangCache 서비스의 수명 종료가 다가오고 있으므로 `LangCacheSemanticCache`는 사용 중단되었으며, 향후 릴리스에서 제거될 예정입니다. 관리형 대안으로는 [`redis-iris`](https://pypi.org/project/redis-iris/) SDK를 통해 [Redis Iris Playbooks](https://redis.io/agent-playbooks/)를 사용하세요. 캐시를 직접 실행하려면 Redis 8 데이터베이스와 함께 `SemanticCache`를 사용하세요.

이 안내서에서는 [LangCache](https://redis.io/langcache/) 관리형 시맨틱 캐시 서비스를 감싸는 얇은 래퍼인 RedisVL의 `LangCacheSemanticCache`를 사용하는 방법을 보여 줍니다. `SemanticCache`와 같은 고수준 `check` / `store` 워크플로를 사용하지만, 직접 관리하는 Redis 인덱스 대신 LangCache의 HTTP API가 이를 뒷받침합니다.

시맨틱 캐싱에 대한 자세한 내용은 [확장](../../concepts/extensions.md)을 참고하고, RedisVL의 시맨틱 캐싱 클래스를 사용하려면 [llm 캐시 노트북](llmcache.md)을 참고하세요. 두 클래스의 API 항목은 [LLM 캐시 API](https://redis.io/docs/latest/develop/ai/redisvl/user_guide/how_to_guides/../../api/cache/)에 있습니다.

## 필수 조건

시작하기 전에 다음을 갖추었는지 확인하세요.

- LangCache 추가 패키지를 포함한 RedisVL 설치: `pip install redisvl[langcache]`
- Python 3.11 이상(RedisVL과 동일)
- **캐시 ID**와 **API 키**가 있는 LangCache 서비스. [여기](https://cloud.redis.io/#/)에서 Redis Cloud에 LangCache 서비스를 설정할 수 있습니다
- 선택 사항: RedisVL에서 `metadata` / `attributes`를 전달할 계획이라면 LangCache 캐시에 구성된 **속성**

## 배울 내용

이 안내서를 마치면 다음을 할 수 있습니다.

- 배포에 맞게 `SemanticCache`와 `LangCacheSemanticCache` 중에서 선택하기
- 자격 증명과 TTL 기본값으로 `LangCacheSemanticCache` 초기화하기
- 리드스루(read-through) 캐싱(`check` → LLM → `store`) 구현하기
- 범위 지정과 삭제에 LangCache 속성 사용하기
- 저장할 때마다 TTL을 재정의하고, 비동기 API를 사용하고, 삭제 작업 실행하기
- `SemanticCache`와 비교한 현재 제한 사항 이해하기

### `SemanticCache` 또는 `LangCacheSemanticCache` 선택하기

| | `SemanticCache` | `LangCacheSemanticCache` |
|---|------------------|--------------------------|
| **데이터가 있는 위치** | 사용자의 Redis 배포. RedisVL이 검색 인덱스를 만들고 쿼리합니다 | LangCache 관리형 서비스(호스팅 API) |
| **적합한 경우** | Redis를 직접 제어하거나, RedisVL의 전체 쿼리/필터 기능이 필요하거나, 캐시를 앱 데이터와 함께 두는 경우 | Redis나 인덱스를 운영하지 않고 관리형 시맨틱 캐시를 원하는 경우 |
| **원시 임베딩을 사용한 벡터 검색** | 지원(`check`의 `vector=`) | **지원하지 않음**. 검색은 LangCache API를 통한 프롬프트 기반입니다 |
| **필터 표현식** | `check`의 `FilterExpression` | **지원하지 않음**. LangCache **속성**(캐시에 미리 구성)을 사용합니다 |
| **부분 항목 업데이트** | 백엔드가 허용하는 경우 지원 | **`update` / `aupdate`는 예외를 발생시킴**. 대신 삭제하고 다시 저장합니다 |

**참고:** `SemanticCache`는 [llmcache 노트북](llmcache.md) 안내서에서 자세히 다룹니다.

### LangCache 추가 패키지 설치하기

`redisvl[langcache]` 추가 패키지는 호환되는 `langcache` 의존성을 설치합니다.

```bash
pip install redisvl[langcache]
```

```python
# NBVAL_SKIP
%pip install redisvl[langcache]
```

### `LangCacheSemanticCache` 초기화하기

LangCache 자격 증명으로 `LangCacheSemanticCache`를 만듭니다. 기본 `server_url`은 관리형 LangCache API를 가리킵니다. 프로바이더가 다른 엔드포인트를 제공하면 이를 재정의하세요.

다음 예제는 환경 변수에서 자격 증명을 읽습니다(애플리케이션에 권장). 로컬에서 실험할 때는 자리 표시자 값을 바꾸세요.

```python
# NBVAL_SKIP
import os

from redisvl.extensions.cache.llm import LangCacheSemanticCache

CACHE_ID = os.environ.get("LANGCACHE_CACHE_ID", "YOUR_CACHE_ID")
API_KEY = os.environ.get("LANGCACHE_API_KEY", "YOUR_API_KEY")

cache = LangCacheSemanticCache(
    name="my_app_cache",
    server_url="https://aws-us-east-1.langcache.redis.io",
    cache_id=CACHE_ID,
    api_key=API_KEY,
    ttl=3600,  # default TTL for entries, in seconds (optional)
)

```

| 매개변수 | 목적 |
|-----------|---------|
| `cache_id`, `api_key` | 필수. LangCache 캐시를 식별하고 인증합니다. |
| `server_url` | LangCache API 기본 URL(기본값은 일반적인 관리형 배포와 일치). |
| `ttl` | 저장된 항목의 기본 TTL(초). `store` 호출별로 재정의할 수 있습니다. |
| `use_exact_search` / `use_semantic_search` | 정확한 일치, 의미 일치 또는 둘 다 활성화합니다(하나 이상이 `True`여야 함). |
| `distance_threshold`(`check`에서) | `distance_scale`과 함께 동작합니다. `"normalized"`(0–1 거리) 또는 `"redis"`(코사인 방식 0–2)입니다. |

### 속성과 메타데이터

LangCache **속성**은 항목에 첨부된 키/값 메타데이터입니다. **검색**할 때(`attributes` 인수를 통한 `check` / `acheck`)와 **삭제**할 때(`delete_by_attributes` / `adelete_by_attributes`) 사용할 수 있습니다.

**RedisVL에서 속성을 사용하려면 먼저 LangCache 콘솔이나 API에서 캐시에 같은 속성 이름(과 타입)을 정의해야 합니다.** 캐시에 구성된 속성이 없는데 `store`에 `metadata`를 전달하거나 `check`에 `attributes`를 전달하면 LangCache API가 오류를 반환합니다. RedisVL은 속성을 구성하거나 호출에서 제거해야 한다고 설명하는 명확한 `RuntimeError`를 표시합니다.

특수 문자를 계속 사용할 수 있도록 문자열 값은 API용으로 인코딩되고 적중을 읽을 때 디코딩됩니다.

### 리드스루 캐싱 패턴

일반적인 흐름은 `check`를 시도하고, 미스이면 LLM을 호출한 다음, 결과를 `store`하는 것입니다.

```python
# NBVAL_SKIP
def call_your_llm(prompt: str) -> str:
    """Replace with your LLM client (OpenAI, Anthropic, etc.)."""
    return f"Answer for: {prompt}"

def answer(user_prompt: str) -> str:
    hits = cache.check(prompt=user_prompt, num_results=1)
    if hits:
        return hits[0]["response"]

    response = call_your_llm(user_prompt)
    cache.store(prompt=user_prompt, response=response)
    return response

```

속성을 사용한 선택적 범위 지정(LangCache에 해당 속성이 구성된 경우에만)은 다음과 같습니다.

```python
# NBVAL_SKIP
user_prompt = "Example prompt"

hits = cache.check(
    prompt=user_prompt,
    attributes={"tenant_id": "acme", "model": "gpt-4o"},
    num_results=1,
)

```

### TTL

- **생성자**의 `ttl=`은 새 항목의 기본 수명(초)을 설정합니다.
- **호출별로** `store` / `astore`에 `ttl=`을 전달하여 해당 항목의 기본값을 재정의합니다.

```python
# NBVAL_SKIP
prompt = "What is Redis?"
response = "Redis is an in memory data store."

cache.store(prompt=prompt, response=response, ttl=300)  # this entry expires in 5 minutes

```

### 비동기 사용법

`asyncio`와 함께 `a` 접두사가 붙은 메서드를 사용합니다. 예를 들면 `acheck`, `astore`, `adelete`, `adelete_by_id`, `adelete_by_attributes`, `aclear`가 있습니다.

```python
# NBVAL_SKIP
async def call_your_llm_async(prompt: str) -> str:
    return f"Async answer for: {prompt}"

async def answer_async(user_prompt: str) -> str:
    hits = await cache.acheck(prompt=user_prompt, num_results=1)
    if hits:
        return hits[0]["response"]

    response = await call_your_llm_async(user_prompt)
    await cache.astore(prompt=user_prompt, response=response)
    return response

```

### 삭제 작업

| 메서드 | 하는 일 |
|--------|----------------|
| `delete()` / `adelete()` | 전체 캐시(모든 항목)를 **비웁니다**. 별칭: `clear()` / `aclear()`. |
| `delete_by_id(entry_id)` / `adelete_by_id` | LangCache 항목 ID(`store`가 반환)로 항목 하나를 제거합니다. |
| `delete_by_attributes` / `adelete_by_attributes` | 주어진 속성 맵과 일치하는 항목을 제거합니다(비어 있지 않은 딕셔너리 필요). |

### 현재 제한 사항

이 래퍼는 LangCache API를 따릅니다. 다음 RedisVL 기능은 적용되지 않거나 명시적으로 지원하지 않습니다.

- **직접 벡터 검색 없음**: `check` / `acheck`에 `vector=`를 전달하면 경고를 로깅하고 임베딩으로 검색하지 않습니다.
- **`filter_expression` 없음**: RedisVL 필터 표현식은 변환되지 않습니다. LangCache 속성만 사용하세요.
- **`update()` / `aupdate()` 없음**: LangCache API는 개별 항목을 업데이트하지 않습니다. 이러한 메서드는 `NotImplementedError`를 발생시킵니다. 대신 항목을 삭제하거나 새 쌍을 저장하세요.
- **`store`의 `filters`**: LangCache에서 지원하지 않습니다. 제공하면 경고를 로깅합니다.

**팁:** 매개변수와 메서드 목록은 [LLM 캐시 API](https://redis.io/docs/latest/develop/ai/redisvl/user_guide/how_to_guides/../../api/cache/)의 **LangCacheSemanticCache** 절을 참고하세요.
