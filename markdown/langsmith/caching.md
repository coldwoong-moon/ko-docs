<!-- 원문: https://docs.langchain.com/langsmith/caching | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 서버 측 캐싱 사용하기

stale-while-revalidate 캐시 API와 키-값 캐시 API를 사용해 에이전트 배포에서 값을 서버 측에 캐시합니다.

[Agent Server](agent-server.md)에 배포된 에이전트는 구성 저장소, 인증 제공자, 기능 플래그 시스템 같은 외부 서비스를 자주 호출합니다. 이러한 서비스가 반환하는 데이터는 호출할 때마다 다시 가져와야 하는 경우가 드뭅니다. 내장 캐시를 사용하면 이러한 결과를 서버 측에 저장해, 이후의 실행이 중복된 네트워크 호출을 하는 대신 메모리에서 읽게 할 수 있습니다.

캐시는 두 가지 계층을 제공합니다.

- **`swr`**: stale-while-revalidate. 키와 비동기 로더를 전달하면 서버가 결과를 캐시하고, 이후 읽기에 제공하며, 항목이 오래되면 백그라운드에서 재검증합니다. 대부분의 캐싱에 이것을 사용하세요.
- **`cache_get` / `cache_set`**: 읽기와 쓰기를 직접 제어해야 할 때 사용하는 저수준 키-값 API.

모든 캐시 API는 서버 측 전용이며 Agent Server 런타임이 필요합니다. 값은 JSON으로 직렬화할 수 있어야 합니다.

!!! note

    `swr`에는 Agent Server 런타임 **v0.7.79** 이상이 필요하며 현재 **[베타](https://docs.langchain.com/langsmith/release-stages)** 상태입니다.
    `cache_get`과 `cache_set`에는 **v0.7.29** 이상이 필요합니다.

## 빠른 시작

키와 비동기 로더 함수를 전달합니다. `swr`은 캐시된 값이 있으면 반환하고, 없으면 로더를 호출해 가져옵니다.

```python
from langgraph_sdk.cache import swr

async def fetch_config() -> dict:
    """Call your config service, database, or external API."""
    ...

result = await swr("config:global", fetch_config)
config = result.value
```

첫 호출에서 `swr`은 `fetch_config()`를 기다리고 결과를 캐시합니다. 이후 호출에서는 캐시된 값을 즉시 반환하고 백그라운드에서 재검증합니다.

## 신선도와 만료 제어하기

캐시된 값을 신선한 것으로 간주하는 기간과 만료 시점을 제어합니다.

```python
from datetime import timedelta
from langgraph_sdk.cache import swr

result = await swr(
    "config:global",
    fetch_config,  # async loader defined above
    fresh_for=timedelta(minutes=5),
    max_age=timedelta(hours=1),
)
```

| 매개변수 | 기본값 | 설명 |
|---|---|---|
| `fresh_for` | `timedelta(0)` | 캐시된 값을 신선한 것으로 취급하는 기간. 이 기간에 `swr`은 재검증 없이 캐시된 값을 반환합니다. |
| `max_age` | `timedelta(days=1)` | 캐시된 항목의 최대 수명. 이후에는 `swr`이 로더가 끝날 때까지 기다린 뒤 반환합니다. 상한은 1일입니다. |

### 재검증 동작 방식

| 캐시 상태 | 조건 | 동작 |
|---|---|---|
| **Miss** | 키가 캐시에 없음 | `loader()`를 기다리고, 결과를 저장하고, 반환합니다. |
| **Fresh** | `age < fresh_for` | 캐시된 값을 반환하고 재검증하지 않습니다. |
| **Stale** | `fresh_for <= age < max_age` | 캐시된 값을 즉시 반환하고 백그라운드 새로 고침을 트리거합니다. |
| **Expired** | `age >= max_age` | `loader()`를 기다리고, 결과를 저장하고, 반환합니다. |

## 캐시된 값 검사하고 업데이트하기

`swr`은 값과 캐시 상태가 담긴 `SWRResult` 객체를 반환합니다.

```python
result = await swr("config:global", fetch_config)

result.value   # the cached or freshly loaded value
result.status  # "miss" | "fresh" | "stale" | "expired"

# Update the cached value directly
await result.mutate({"model": "gpt-5.4-mini", "temperature": 0.5})

# Or force revalidation by calling the loader again
await result.mutate()
```

`.status`는 값이 캐시에서 왔는지 새로 로드되었는지 알려 줍니다. 캐시된 항목을 교체하려면 `.mutate(new_value)`를, 로더를 강제로 다시 실행하려면 인수 없이 `.mutate()`를 호출하세요.

## 인증 자격 증명 캐시하기

요청마다 ID 제공자를 호출하지 않도록 [사용자 지정 인증 핸들러](custom-auth.md)에서 자격 증명 검증을 캐시합니다.

```python
from datetime import timedelta

import httpx
from langgraph_sdk import Auth
from langgraph_sdk.cache import swr

auth = Auth()
http_client = httpx.AsyncClient()

async def validate_token(token: str) -> dict:
    """Validate a bearer token against your identity provider."""
    resp = await http_client.get(
        "https://idp.example.com/userinfo",
        headers={"Authorization": f"Bearer {token}"},
    )
    resp.raise_for_status()
    return resp.json()

@auth.authenticate
async def authenticate(headers: dict) -> Auth.types.MinimalUserDict:
    token = (headers.get(b"authorization") or b"").decode()
    if not token:
        raise Auth.exceptions.HTTPException(status_code=401, detail="Missing token")

    result = await swr(
        f"auth:token:{token}",
        lambda: validate_token(token),
        fresh_for=timedelta(minutes=5),
        max_age=timedelta(hours=1),
    )
    return result.value
```

이렇게 설정하면 서버는 5분 동안 ID 제공자에 연결하지 않고 캐시된 사용자를 반환합니다. 그 후에는 최대 1시간 동안 백그라운드에서 재검증합니다. 1시간이 지나면 다음 요청은 `validate_token`이 완료될 때까지 블로킹됩니다.

## Pydantic 모델과 함께 사용하기

`model` 매개변수를 전달하면 Pydantic 모델을 자동으로 직렬화하고 역직렬화합니다.

```python
from pydantic import BaseModel
from langgraph_sdk.cache import swr

class UserProfile(BaseModel):
    name: str
    email: str
    role: str

async def fetch_profile(user_id: str) -> dict:
    """Fetch a user profile from your user service."""
    ...

user_id = "user-123"
result = await swr(
    f"profile:{user_id}",
    lambda: fetch_profile(user_id),
    model=UserProfile,
)
profile: UserProfile = result.value  # deserialized as UserProfile
```

`swr`은 저장하기 전에 `model_dump(mode="json")`을, 다시 읽을 때 `model.model_validate()`를 호출합니다.

## 저수준 캐시 API

재검증 없이 간단히 값을 가져오고 설정하는 캐싱에는 `cache_get`과 `cache_set`을 직접 사용합니다.

```python
from datetime import timedelta
from langgraph_sdk.cache import cache_get, cache_set

async def compute_embeddings(text: str) -> list[float]:
    """Call an embeddings API or run an expensive computation."""
    ...

key = "embeddings:doc-42"
value = await cache_get(key)

if value is None:
    value = await compute_embeddings("hello world")
    await cache_set(key, value, ttl=timedelta(hours=1))
```

### `cache_get`

```python
async def cache_get(key: str) -> Any | None
```

역직렬화된 값을 반환하며, 키가 없거나 만료되었으면 `None`을 반환합니다.

### `cache_set`

```python
async def cache_set(key: str, value: Any, *, ttl: timedelta | None = None) -> None
```

| 매개변수 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `key` | `str` | 필수 | 캐시 키 |
| `value` | `Any` | 필수 | 캐시할 값. JSON으로 직렬화할 수 있어야 합니다 |
| `ttl` | `timedelta \| None` | `None` | 유효 기간(TTL). 서버가 1일로 상한을 둡니다. `None`이나 0은 기본값 1일이 됩니다 |

## 다음 단계

- 배포에 [사용자 지정 인증을 추가](custom-auth.md)하세요.
- 서버 시작 시 리소스를 초기화하려면 [사용자 지정 수명 주기 이벤트를 추가](custom-lifespan.md)하세요.
- [Agent Server 아키텍처](agent-server.md)를 알아보세요.
