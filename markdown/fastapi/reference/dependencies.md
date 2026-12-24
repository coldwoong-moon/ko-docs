<!-- 원문: https://fastapi.tiangolo.com/reference/dependencies/ | FastAPI 0.168.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 의존성 - `Depends()`와 `Security()`

## `Depends()`

의존성은 주로 콜러블을 받는 특수 함수 `Depends()`로 처리합니다.

다음은 이 함수와 그 매개변수에 대한 레퍼런스입니다.

`fastapi`에서 직접 임포트할 수 있습니다.

```python
from fastapi import Depends
```

<a id="fastapi.param_functions.Depends"></a>

## `fastapi.Depends` {#fastapi.Depends}

```python
Depends(dependency=None, *, use_cache=True, scope=None, max_concurrency=None)
```

FastAPI 의존성을 선언합니다.

(함수와 같은) 하나의 "dependable" 콜러블을 받습니다.

직접 호출하지 마세요. FastAPI가 대신 호출합니다.

자세한 내용은 [의존성에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/dependencies/)를 참고하세요.

**예제**

```python
from typing import Annotated

from fastapi import Depends, FastAPI

app = FastAPI()

async def common_parameters(q: str | None = None, skip: int = 0, limit: int = 100):
    return {"q": q, "skip": skip, "limit": limit}

@app.get("/items/")
async def read_items(commons: Annotated[dict, Depends(common_parameters)]):
    return commons
```

**매개변수:**

- **`dependency`** (`Callable[..., Any] | None`) (기본값: `None`)

    (함수와 같은) "dependable" 콜러블입니다.

    직접 호출하지 마세요. FastAPI가 대신 호출하므로 객체를 그대로 전달하기만 하면 됩니다.

    자세한 내용은 [의존성에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/dependencies/)를 참고하세요.

- **`use_cache`** (`bool`) (기본값: `True`)

    기본적으로, 요청에서 의존성이 처음 호출된 후 같은 요청의 나머지 부분에서 그 의존성이 다시 선언되면(예: 여러 의존성이 그 의존성을 필요로 하는 경우) 요청의 나머지 부분에서 그 값을 재사용합니다.

    이 동작을 비활성화하고 같은 요청에서 의존성이 (두 번 이상 선언된 경우) 다시 호출되도록 하려면 `use_cache`를 `False`로 설정하세요. `scope="lifespan"`을 사용하면 모든 요청이 값을 공유하며 `use_cache`는 `True`여야 합니다.

    자세한 내용은 [하위 의존성에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/dependencies/sub-dependencies/#using-the-same-dependency-multiple-times)를 참고하세요.

- **`scope`** (`Literal['function', 'request', 'lifespan'] | None`) (기본값: `None`)

    주로 `yield`를 사용하는 의존성을 위한 것으로, 의존성 함수가 언제 시작하고(`yield` 앞의 코드) 언제 끝나야 하는지(`yield` 뒤의 코드) 정의합니다.

    * `"function"`: 요청을 처리하는 *경로 처리 함수* 전에 의존성을 시작하고, *경로 처리 함수*가 끝난 후 응답이 클라이언트로 전송되기 **전에** 의존성을 끝냅니다. 따라서 의존성 함수는 *경로 처리 **함수***를 **둘러싸고** 실행됩니다.
    * `"request"`: 요청을 처리하는 *경로 처리 함수* 전에 의존성을 시작하지만(`"function"`을 사용할 때와 비슷함), 응답이 클라이언트로 전송된 **후에** 끝냅니다. 따라서 의존성 함수는 **요청**과 응답 주기를 **둘러싸고** 실행됩니다.
    * `"lifespan"`은 데이터베이스 풀과 같은 리소스를 요청들이 공유할 수 있게 합니다. FastAPI는 시작할 때 의존성을 한 번 호출합니다. 의존성이 `yield`를 사용하면 FastAPI는 종료할 때 정리 코드를 실행합니다.

    자세한 내용은 [yield를 사용하는 FastAPI 의존성에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/dependencies/dependencies-with-yield/#early-exit-and-scope)를 참고하세요.

- **`max_concurrency`** (`int | None`) (기본값: `None`)

    이 의존성에 대해 동시에 실행할 수 있는 최대 호출 수입니다.

    예를 들어 `max_concurrency=5`이면 여섯 번째 호출은 처음 다섯 개 중 하나가 끝날 때까지 기다립니다. 기다리는 동안 워커 스레드를 사용하지 않습니다.

    의존성이 `yield`를 사용하면 `yield` 뒤의 코드가 끝날 때까지 제한에 포함됩니다. 그 코드가 언제 실행되는지는 `scope` 매개변수가 제어합니다.

    여러 라우트와 애플리케이션에서 제한을 공유하려면 같은 `Depends()` 객체를 재사용하세요. 예를 들어 `Annotated` 별칭에서 재사용할 수 있습니다.

    새로운 `Depends()` 객체는 같은 의존성 함수를 사용하더라도 저마다 자체 제한을 가집니다. 각 이벤트 루프와 워커 프로세스에도 자체 제한이 있습니다.

    FastAPI가 같은 요청에서 의존성 값을 재사용할 때는 또 다른 호출로 세지 않습니다.

    값은 양의 정수여야 합니다. 기본값은 `None`이며 제한이 없다는 뜻입니다.

    자세한 내용은 [의존성 동시성에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/advanced-dependencies/#limit-dependency-concurrency)를 참고하세요.

[`fastapi/param_functions.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/param_functions.py#L2391-L2519)의 소스 코드

## `Security()`

많은 상황에서 `Depends()`를 사용하는 의존성으로 보안(인가, 인증 등)을 처리할 수 있습니다.

하지만 OAuth2 스코프도 선언하려면 `Depends()` 대신 `Security()`를 사용할 수 있습니다.

`Security()`는 `fastapi`에서 직접 임포트할 수 있습니다.

```python
from fastapi import Security
```

<a id="fastapi.param_functions.Security"></a>

## `fastapi.Security` {#fastapi.Security}

```python
Security(dependency=None, *, scopes=None, use_cache=True)
```

FastAPI Security 의존성을 선언합니다.

일반 의존성과의 유일한 차이는 OpenAPI 및 자동 UI 문서(기본적으로 `/docs`)와 통합되는 OAuth2 스코프를 선언할 수 있다는 점입니다.

(함수와 같은) 하나의 "dependable" 콜러블을 받습니다.

직접 호출하지 마세요. FastAPI가 대신 호출합니다.

자세한 내용은 [보안에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/security/)와 [OAuth2 스코프에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/security/oauth2-scopes/)를 참고하세요.

**예제**

```python
from typing import Annotated

from fastapi import Security, FastAPI

from .db import User
from .security import get_current_active_user

app = FastAPI()

@app.get("/users/me/items/")
async def read_own_items(
    current_user: Annotated[User, Security(get_current_active_user, scopes=["items"])]
):
    return [{"item_id": "Foo", "owner": current_user.username}]
```

**매개변수:**

- **`dependency`** (`Callable[..., Any] | None`) (기본값: `None`)

    (함수와 같은) "dependable" 콜러블입니다.

    직접 호출하지 마세요. FastAPI가 대신 호출하므로 객체를 그대로 전달하기만 하면 됩니다.

    자세한 내용은 [의존성에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/dependencies/)를 참고하세요.

- **`scopes`** (`Sequence[str] | None`) (기본값: `None`)

    이 Security 의존성을 사용하는 *경로 처리*에 필요한 OAuth2 스코프입니다.

    "스코프(scope)"라는 용어는 OAuth2 명세에서 온 것으로, 의도적으로 모호하고 해석의 여지가 있게 정의된 것으로 보입니다. 보통 권한을 가리키며, 경우에 따라 역할을 가리키기도 합니다.

    이 스코프는 OpenAPI(그리고 `/docs`의 API 문서)와 통합됩니다. 따라서 OpenAPI 명세에서 볼 수 있습니다.

    자세한 내용은 [OAuth2 스코프에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/security/oauth2-scopes/)를 참고하세요.

- **`use_cache`** (`bool`) (기본값: `True`)

    기본적으로, 요청에서 의존성이 처음 호출된 후 같은 요청의 나머지 부분에서 그 의존성이 다시 선언되면(예: 여러 의존성이 그 의존성을 필요로 하는 경우) 요청의 나머지 부분에서 그 값을 재사용합니다.

    이 동작을 비활성화하고 같은 요청에서 의존성이 (두 번 이상 선언된 경우) 다시 호출되도록 하려면 `use_cache`를 `False`로 설정하세요.

    자세한 내용은 [하위 의존성에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/dependencies/sub-dependencies/#using-the-same-dependency-multiple-times)를 참고하세요.

[`fastapi/param_functions.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/param_functions.py#L2522-L2610)의 소스 코드
