<!-- 원문: https://fastapi.tiangolo.com/reference/security/ | FastAPI 0.168.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 보안 도구

OAuth2 스코프가 있는 의존성을 선언해야 할 때는 `Security()`를 사용합니다.

하지만 여전히 의존성(dependable), 즉 `Depends()`나 `Security()`에 매개변수로 전달하는 콜러블이 무엇인지 정의해야 합니다.

그러한 의존성을 만드는 데 사용할 수 있는 여러 도구가 있습니다. 이 도구들은 OpenAPI에 통합되므로 자동 문서 UI에 표시되고, 자동 생성된 클라이언트와 SDK 등에서 사용할 수 있습니다.

`fastapi.security`에서 임포트할 수 있습니다.

```python
from fastapi.security import (
    APIKeyCookie,
    APIKeyHeader,
    APIKeyQuery,
    HTTPAuthorizationCredentials,
    HTTPBasic,
    HTTPBasicCredentials,
    HTTPBearer,
    HTTPDigest,
    OAuth2,
    OAuth2AuthorizationCodeBearer,
    OAuth2PasswordBearer,
    OAuth2PasswordRequestForm,
    OAuth2PasswordRequestFormStrict,
    OpenIdConnect,
    SecurityScopes,
)
```

자세한 내용은 [보안에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/security/)를 참고하세요.

## API 키 보안 스킴

<a id="fastapi.security.api_key.APIKeyCookie"></a>

## `fastapi.security.APIKeyCookie` {#fastapi.security.APIKeyCookie}

```python
APIKeyCookie(*, name, scheme_name=None, description=None, auto_error=True)
```

기반 클래스: `APIKeyBase`

쿠키를 사용하는 API 키 인증입니다.

API 키와 함께 요청에 제공되어야 하는 쿠키의 이름을 정의하고 이를 OpenAPI 문서에 통합합니다. 쿠키로 전송된 키 값을 자동으로 추출하여 의존성 결과로 제공합니다. 하지만 그 쿠키를 설정하는 방법은 정의하지 않습니다.

#### 사용법

인스턴스 객체를 만들고 그 객체를 `Depends()`의 의존성으로 사용합니다.

의존성 결과는 키 값을 담은 문자열입니다.

#### 예제

```python
from fastapi import Depends, FastAPI
from fastapi.security import APIKeyCookie

app = FastAPI()

cookie_scheme = APIKeyCookie(name="session")

@app.get("/items/")
async def read_items(session: str = Depends(cookie_scheme)):
    return {"session": session}
```

**매개변수:**

- **`name`** (`str`)

    쿠키 이름입니다.

- **`scheme_name`** (`str | None`) (기본값: `None`)

    보안 스킴 이름입니다.

    생성된 OpenAPI에 포함됩니다(예: `/docs`에서 볼 수 있음).

- **`description`** (`str | None`) (기본값: `None`)

    보안 스킴 설명입니다.

    생성된 OpenAPI에 포함됩니다(예: `/docs`에서 볼 수 있음).

- **`auto_error`** (`bool`) (기본값: `True`)

    기본적으로 쿠키가 제공되지 않으면 `APIKeyCookie`가 자동으로 요청을 취소하고 클라이언트에 오류를 보냅니다.

    `auto_error`를 `False`로 설정하면 쿠키를 사용할 수 없을 때 오류를 내는 대신 의존성 결과가 `None`이 됩니다.

    선택적 인증을 사용하고 싶을 때 유용합니다.

    여러 선택적 방법 중 하나로(예: 쿠키 또는 HTTP Bearer 토큰으로) 제공할 수 있는 인증을 사용하고 싶을 때도 유용합니다.

[`fastapi/security/api_key.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/security/api_key.py#L267-L316)의 소스 코드

<a id="fastapi.security.api_key.APIKeyBase.model"></a>

### `model` {#fastapi.security.APIKeyCookie.model}

`instance-attribute`

```python
model = APIKey(**{'in': location}, name=name, description=description)
```

<a id="fastapi.security.api_key.APIKeyBase.scheme_name"></a>

### `scheme_name` {#fastapi.security.APIKeyCookie.scheme_name}

`instance-attribute`

```python
scheme_name = scheme_name or self.__class__.__name__
```

<a id="fastapi.security.api_key.APIKeyBase.auto_error"></a>

### `auto_error` {#fastapi.security.APIKeyCookie.auto_error}

`instance-attribute`

```python
auto_error = auto_error
```

<a id="fastapi.security.api_key.APIKeyBase.make_not_authenticated_error"></a>

### `make_not_authenticated_error` {#fastapi.security.APIKeyCookie.make_not_authenticated_error}

```python
make_not_authenticated_error()
```

WWW-Authenticate 헤더는 API 키 인증에 대해 표준화되어 있지 않지만, HTTP 명세는 401 "Unauthorized" 오류에 WWW-Authenticate 헤더를 반드시 포함하도록 요구합니다.

참조: https://datatracker.ietf.org/doc/html/rfc9110#name-401-unauthorized

이를 위해 이 메서드는 커스텀 챌린지 `APIKey`를 보냅니다.

[`fastapi/security/api_key.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/security/api_key.py#L31-L45)의 소스 코드

<a id="fastapi.security.api_key.APIKeyBase.check_api_key"></a>

### `check_api_key` {#fastapi.security.APIKeyCookie.check_api_key}

```python
check_api_key(api_key)
```

[`fastapi/security/api_key.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/security/api_key.py#L47-L52)의 소스 코드

<a id="fastapi.security.api_key.APIKeyHeader"></a>

## `fastapi.security.APIKeyHeader` {#fastapi.security.APIKeyHeader}

```python
APIKeyHeader(*, name, scheme_name=None, description=None, auto_error=True)
```

기반 클래스: `APIKeyBase`

헤더를 사용하는 API 키 인증입니다.

API 키와 함께 요청에 제공되어야 하는 헤더의 이름을 정의하고 이를 OpenAPI 문서에 통합합니다. 헤더로 전송된 키 값을 자동으로 추출하여 의존성 결과로 제공합니다. 하지만 그 키를 클라이언트로 보내는 방법은 정의하지 않습니다.

#### 사용법

인스턴스 객체를 만들고 그 객체를 `Depends()`의 의존성으로 사용합니다.

의존성 결과는 키 값을 담은 문자열입니다.

#### 예제

```python
from fastapi import Depends, FastAPI
from fastapi.security import APIKeyHeader

app = FastAPI()

header_scheme = APIKeyHeader(name="x-key")

@app.get("/items/")
async def read_items(key: str = Depends(header_scheme)):
    return {"key": key}
```

**매개변수:**

- **`name`** (`str`)

    헤더 이름입니다.

- **`scheme_name`** (`str | None`) (기본값: `None`)

    보안 스킴 이름입니다.

    생성된 OpenAPI에 포함됩니다(예: `/docs`에서 볼 수 있음).

- **`description`** (`str | None`) (기본값: `None`)

    보안 스킴 설명입니다.

    생성된 OpenAPI에 포함됩니다(예: `/docs`에서 볼 수 있음).

- **`auto_error`** (`bool`) (기본값: `True`)

    기본적으로 헤더가 제공되지 않으면 `APIKeyHeader`가 자동으로 요청을 취소하고 클라이언트에 오류를 보냅니다.

    `auto_error`를 `False`로 설정하면 헤더를 사용할 수 없을 때 오류를 내는 대신 의존성 결과가 `None`이 됩니다.

    선택적 인증을 사용하고 싶을 때 유용합니다.

    여러 선택적 방법 중 하나로(예: 헤더 또는 HTTP Bearer 토큰으로) 제공할 수 있는 인증을 사용하고 싶을 때도 유용합니다.

[`fastapi/security/api_key.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/security/api_key.py#L179-L228)의 소스 코드

### `model` {#fastapi.security.APIKeyHeader.model}

`instance-attribute`

```python
model = APIKey(**{'in': location}, name=name, description=description)
```

### `scheme_name` {#fastapi.security.APIKeyHeader.scheme_name}

`instance-attribute`

```python
scheme_name = scheme_name or self.__class__.__name__
```

### `auto_error` {#fastapi.security.APIKeyHeader.auto_error}

`instance-attribute`

```python
auto_error = auto_error
```

### `make_not_authenticated_error` {#fastapi.security.APIKeyHeader.make_not_authenticated_error}

```python
make_not_authenticated_error()
```

WWW-Authenticate 헤더는 API 키 인증에 대해 표준화되어 있지 않지만, HTTP 명세는 401 "Unauthorized" 오류에 WWW-Authenticate 헤더를 반드시 포함하도록 요구합니다.

참조: https://datatracker.ietf.org/doc/html/rfc9110#name-401-unauthorized

이를 위해 이 메서드는 커스텀 챌린지 `APIKey`를 보냅니다.

[`fastapi/security/api_key.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/security/api_key.py#L31-L45)의 소스 코드

### `check_api_key` {#fastapi.security.APIKeyHeader.check_api_key}

```python
check_api_key(api_key)
```

[`fastapi/security/api_key.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/security/api_key.py#L47-L52)의 소스 코드

<a id="fastapi.security.api_key.APIKeyQuery"></a>

## `fastapi.security.APIKeyQuery` {#fastapi.security.APIKeyQuery}

```python
APIKeyQuery(*, name, scheme_name=None, description=None, auto_error=True)
```

기반 클래스: `APIKeyBase`

쿼리 매개변수를 사용하는 API 키 인증입니다.

API 키와 함께 요청에 제공되어야 하는 쿼리 매개변수의 이름을 정의하고 이를 OpenAPI 문서에 통합합니다. 쿼리 매개변수로 전송된 키 값을 자동으로 추출하여 의존성 결과로 제공합니다. 하지만 그 API 키를 클라이언트로 보내는 방법은 정의하지 않습니다.

#### 사용법

인스턴스 객체를 만들고 그 객체를 `Depends()`의 의존성으로 사용합니다.

의존성 결과는 키 값을 담은 문자열입니다.

#### 예제

```python
from fastapi import Depends, FastAPI
from fastapi.security import APIKeyQuery

app = FastAPI()

query_scheme = APIKeyQuery(name="api_key")

@app.get("/items/")
async def read_items(api_key: str = Depends(query_scheme)):
    return {"api_key": api_key}
```

**매개변수:**

- **`name`** (`str`)

    쿼리 매개변수 이름입니다.

- **`scheme_name`** (`str | None`) (기본값: `None`)

    보안 스킴 이름입니다.

    생성된 OpenAPI에 포함됩니다(예: `/docs`에서 볼 수 있음).

- **`description`** (`str | None`) (기본값: `None`)

    보안 스킴 설명입니다.

    생성된 OpenAPI에 포함됩니다(예: `/docs`에서 볼 수 있음).

- **`auto_error`** (`bool`) (기본값: `True`)

    기본적으로 쿼리 매개변수가 제공되지 않으면 `APIKeyQuery`가 자동으로 요청을 취소하고 클라이언트에 오류를 보냅니다.

    `auto_error`를 `False`로 설정하면 쿼리 매개변수를 사용할 수 없을 때 오류를 내는 대신 의존성 결과가 `None`이 됩니다.

    선택적 인증을 사용하고 싶을 때 유용합니다.

    여러 선택적 방법 중 하나로(예: 쿼리 매개변수 또는 HTTP Bearer 토큰으로) 제공할 수 있는 인증을 사용하고 싶을 때도 유용합니다.

[`fastapi/security/api_key.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/security/api_key.py#L87-L140)의 소스 코드

### `model` {#fastapi.security.APIKeyQuery.model}

`instance-attribute`

```python
model = APIKey(**{'in': location}, name=name, description=description)
```

### `scheme_name` {#fastapi.security.APIKeyQuery.scheme_name}

`instance-attribute`

```python
scheme_name = scheme_name or self.__class__.__name__
```

### `auto_error` {#fastapi.security.APIKeyQuery.auto_error}

`instance-attribute`

```python
auto_error = auto_error
```

### `make_not_authenticated_error` {#fastapi.security.APIKeyQuery.make_not_authenticated_error}

```python
make_not_authenticated_error()
```

WWW-Authenticate 헤더는 API 키 인증에 대해 표준화되어 있지 않지만, HTTP 명세는 401 "Unauthorized" 오류에 WWW-Authenticate 헤더를 반드시 포함하도록 요구합니다.

참조: https://datatracker.ietf.org/doc/html/rfc9110#name-401-unauthorized

이를 위해 이 메서드는 커스텀 챌린지 `APIKey`를 보냅니다.

[`fastapi/security/api_key.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/security/api_key.py#L31-L45)의 소스 코드

### `check_api_key` {#fastapi.security.APIKeyQuery.check_api_key}

```python
check_api_key(api_key)
```

[`fastapi/security/api_key.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/security/api_key.py#L47-L52)의 소스 코드

## HTTP 인증 스킴

<a id="fastapi.security.http.HTTPBasic"></a>

## `fastapi.security.HTTPBasic` {#fastapi.security.HTTPBasic}

```python
HTTPBasic(*, scheme_name=None, realm=None, description=None, auto_error=True)
```

기반 클래스: `HTTPBase`

HTTP Basic 인증입니다.

참조: https://datatracker.ietf.org/doc/html/rfc7617

#### 사용법

인스턴스 객체를 만들고 그 객체를 `Depends()`의 의존성으로 사용합니다.

의존성 결과는 `username`과 `password`를 담은 `HTTPBasicCredentials` 객체입니다.

자세한 내용은 [HTTP Basic Auth에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/security/http-basic-auth/)를 참고하세요.

#### 예제

```python
from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.security import HTTPBasic, HTTPBasicCredentials

app = FastAPI()

security = HTTPBasic()

@app.get("/users/me")
def read_current_user(credentials: Annotated[HTTPBasicCredentials, Depends(security)]):
    return {"username": credentials.username, "password": credentials.password}
```

**매개변수:**

- **`scheme_name`** (`str | None`) (기본값: `None`)

    보안 스킴 이름입니다.

    생성된 OpenAPI에 포함됩니다(예: `/docs`에서 볼 수 있음).

- **`realm`** (`str | None`) (기본값: `None`)

    HTTP Basic 인증 영역(realm)입니다.

- **`description`** (`str | None`) (기본값: `None`)

    보안 스킴 설명입니다.

    생성된 OpenAPI에 포함됩니다(예: `/docs`에서 볼 수 있음).

- **`auto_error`** (`bool`) (기본값: `True`)

    기본적으로 HTTP Basic 인증(헤더)이 제공되지 않으면 `HTTPBasic`이 자동으로 요청을 취소하고 클라이언트에 오류를 보냅니다.

    `auto_error`를 `False`로 설정하면 HTTP Basic 인증을 사용할 수 없을 때 오류를 내는 대신 의존성 결과가 `None`이 됩니다.

    선택적 인증을 사용하고 싶을 때 유용합니다.

    여러 선택적 방법 중 하나로(예: HTTP Basic 인증 또는 HTTP Bearer 토큰으로) 제공할 수 있는 인증을 사용하고 싶을 때도 유용합니다.

[`fastapi/security/http.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/security/http.py#L142-L197)의 소스 코드

<a id="fastapi.security.http.HTTPBasic.model"></a>

### `model` {#fastapi.security.HTTPBasic.model}

`instance-attribute`

```python
model = HTTPBaseModel(scheme='basic', description=description)
```

<a id="fastapi.security.http.HTTPBasic.scheme_name"></a>

### `scheme_name` {#fastapi.security.HTTPBasic.scheme_name}

`instance-attribute`

```python
scheme_name = scheme_name or self.__class__.__name__
```

<a id="fastapi.security.http.HTTPBasic.realm"></a>

### `realm` {#fastapi.security.HTTPBasic.realm}

`instance-attribute`

```python
realm = realm
```

<a id="fastapi.security.http.HTTPBasic.auto_error"></a>

### `auto_error` {#fastapi.security.HTTPBasic.auto_error}

`instance-attribute`

```python
auto_error = auto_error
```

<a id="fastapi.security.http.HTTPBase.make_not_authenticated_error"></a>

### `make_not_authenticated_error` {#fastapi.security.HTTPBasic.make_not_authenticated_error}

```python
make_not_authenticated_error()
```

[`fastapi/security/http.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/security/http.py#L87-L92)의 소스 코드

<a id="fastapi.security.http.HTTPBasic.make_authenticate_headers"></a>

### `make_authenticate_headers` {#fastapi.security.HTTPBasic.make_authenticate_headers}

```python
make_authenticate_headers()
```

[`fastapi/security/http.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/security/http.py#L199-L202)의 소스 코드

<a id="fastapi.security.http.HTTPBearer"></a>

## `fastapi.security.HTTPBearer` {#fastapi.security.HTTPBearer}

```python
HTTPBearer(
    *,
    bearerFormat=None,
    scheme_name=None,
    description=None,
    auto_error=True,
)
```

기반 클래스: `HTTPBase`

HTTP Bearer 토큰 인증입니다.

#### 사용법

인스턴스 객체를 만들고 그 객체를 `Depends()`의 의존성으로 사용합니다.

의존성 결과는 `scheme`과 `credentials`를 담은 `HTTPAuthorizationCredentials` 객체입니다.

#### 예제

```python
from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

app = FastAPI()

security = HTTPBearer()

@app.get("/users/me")
def read_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)]
):
    return {"scheme": credentials.scheme, "credentials": credentials.credentials}
```

**매개변수:**

- **`bearerFormat`** (`str | None`) (기본값: `None`)

    Bearer 토큰 형식입니다.

- **`scheme_name`** (`str | None`) (기본값: `None`)

    보안 스킴 이름입니다.

    생성된 OpenAPI에 포함됩니다(예: `/docs`에서 볼 수 있음).

- **`description`** (`str | None`) (기본값: `None`)

    보안 스킴 설명입니다.

    생성된 OpenAPI에 포함됩니다(예: `/docs`에서 볼 수 있음).

- **`auto_error`** (`bool`) (기본값: `True`)

    기본적으로 HTTP Bearer 토큰이 (`Authorization` 헤더로) 제공되지 않으면 `HTTPBearer`가 자동으로 요청을 취소하고 클라이언트에 오류를 보냅니다.

    `auto_error`를 `False`로 설정하면 HTTP Bearer 토큰을 사용할 수 없을 때 오류를 내는 대신 의존성 결과가 `None`이 됩니다.

    선택적 인증을 사용하고 싶을 때 유용합니다.

    여러 선택적 방법 중 하나로(예: HTTP Bearer 토큰 또는 쿠키로) 제공할 수 있는 인증을 사용하고 싶을 때도 유용합니다.

[`fastapi/security/http.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/security/http.py#L256-L303)의 소스 코드

<a id="fastapi.security.http.HTTPBearer.model"></a>

### `model` {#fastapi.security.HTTPBearer.model}

`instance-attribute`

```python
model = HTTPBearerModel(bearerFormat=bearerFormat, description=description)
```

<a id="fastapi.security.http.HTTPBearer.scheme_name"></a>

### `scheme_name` {#fastapi.security.HTTPBearer.scheme_name}

`instance-attribute`

```python
scheme_name = scheme_name or self.__class__.__name__
```

<a id="fastapi.security.http.HTTPBearer.auto_error"></a>

### `auto_error` {#fastapi.security.HTTPBearer.auto_error}

`instance-attribute`

```python
auto_error = auto_error
```

<a id="fastapi.security.http.HTTPBase.make_authenticate_headers"></a>

### `make_authenticate_headers` {#fastapi.security.HTTPBearer.make_authenticate_headers}

```python
make_authenticate_headers()
```

[`fastapi/security/http.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/security/http.py#L84-L85)의 소스 코드

### `make_not_authenticated_error` {#fastapi.security.HTTPBearer.make_not_authenticated_error}

```python
make_not_authenticated_error()
```

[`fastapi/security/http.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/security/http.py#L87-L92)의 소스 코드

<a id="fastapi.security.http.HTTPDigest"></a>

## `fastapi.security.HTTPDigest` {#fastapi.security.HTTPDigest}

```python
HTTPDigest(*, scheme_name=None, description=None, auto_error=True)
```

기반 클래스: `HTTPBase`

HTTP Digest 인증입니다.

**경고**: 이것은 FastAPI에서 구성 요소를 OpenAPI와 연결하기 위한 스텁일 뿐이며 전체 Digest 스킴을 구현하지 않습니다. 이 클래스를 상속하여 코드에서 직접 구현해야 합니다.

참조: https://datatracker.ietf.org/doc/html/rfc7616

#### 사용법

인스턴스 객체를 만들고 그 객체를 `Depends()`의 의존성으로 사용합니다.

의존성 결과는 `scheme`과 `credentials`를 담은 `HTTPAuthorizationCredentials` 객체입니다.

#### 예제

```python
from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.security import HTTPAuthorizationCredentials, HTTPDigest

app = FastAPI()

security = HTTPDigest()

@app.get("/users/me")
def read_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)]
):
    return {"scheme": credentials.scheme, "credentials": credentials.credentials}
```

**매개변수:**

- **`scheme_name`** (`str | None`) (기본값: `None`)

    보안 스킴 이름입니다.

    생성된 OpenAPI에 포함됩니다(예: `/docs`에서 볼 수 있음).

- **`description`** (`str | None`) (기본값: `None`)

    보안 스킴 설명입니다.

    생성된 OpenAPI에 포함됩니다(예: `/docs`에서 볼 수 있음).

- **`auto_error`** (`bool`) (기본값: `True`)

    기본적으로 HTTP Digest가 제공되지 않으면 `HTTPDigest`가 자동으로 요청을 취소하고 클라이언트에 오류를 보냅니다.

    `auto_error`를 `False`로 설정하면 HTTP Digest를 사용할 수 없을 때 오류를 내는 대신 의존성 결과가 `None`이 됩니다.

    선택적 인증을 사용하고 싶을 때 유용합니다.

    여러 선택적 방법 중 하나로(예: HTTP Digest 또는 쿠키로) 제공할 수 있는 인증을 사용하고 싶을 때도 유용합니다.

[`fastapi/security/http.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/security/http.py#L361-L406)의 소스 코드

<a id="fastapi.security.http.HTTPDigest.model"></a>

### `model` {#fastapi.security.HTTPDigest.model}

`instance-attribute`

```python
model = HTTPBaseModel(scheme='digest', description=description)
```

<a id="fastapi.security.http.HTTPDigest.scheme_name"></a>

### `scheme_name` {#fastapi.security.HTTPDigest.scheme_name}

`instance-attribute`

```python
scheme_name = scheme_name or self.__class__.__name__
```

<a id="fastapi.security.http.HTTPDigest.auto_error"></a>

### `auto_error` {#fastapi.security.HTTPDigest.auto_error}

`instance-attribute`

```python
auto_error = auto_error
```

### `make_authenticate_headers` {#fastapi.security.HTTPDigest.make_authenticate_headers}

```python
make_authenticate_headers()
```

[`fastapi/security/http.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/security/http.py#L84-L85)의 소스 코드

### `make_not_authenticated_error` {#fastapi.security.HTTPDigest.make_not_authenticated_error}

```python
make_not_authenticated_error()
```

[`fastapi/security/http.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/security/http.py#L87-L92)의 소스 코드

## HTTP 자격 증명

<a id="fastapi.security.http.HTTPAuthorizationCredentials"></a>

## `fastapi.security.HTTPAuthorizationCredentials` {#fastapi.security.HTTPAuthorizationCredentials}

기반 클래스: `BaseModel`

의존성에서 `HTTPBearer`나 `HTTPDigest`를 사용한 결과로 얻는 HTTP 인가 자격 증명입니다.

HTTP 인가 헤더 값은 첫 번째 공백을 기준으로 나뉩니다.

첫 번째 부분은 `scheme`이고 두 번째 부분은 `credentials`입니다.

예를 들어 HTTP Bearer 토큰 스킴에서 클라이언트는 다음과 같은 헤더를 보냅니다.

```
Authorization: Bearer deadbeef12346
```

이 경우 다음과 같습니다.

* `scheme`의 값은 `"Bearer"`입니다.
* `credentials`의 값은 `"deadbeef12346"`입니다.

[`fastapi/security/http.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/security/http.py#L29-L66)의 소스 코드

<a id="fastapi.security.http.HTTPAuthorizationCredentials.scheme"></a>

### `scheme` {#fastapi.security.HTTPAuthorizationCredentials.scheme}

`instance-attribute`

```python
scheme
```

헤더 값에서 추출한 HTTP 인가 스킴입니다.

<a id="fastapi.security.http.HTTPAuthorizationCredentials.credentials"></a>

### `credentials` {#fastapi.security.HTTPAuthorizationCredentials.credentials}

`instance-attribute`

```python
credentials
```

헤더 값에서 추출한 HTTP 인가 자격 증명입니다.

<a id="fastapi.security.http.HTTPBasicCredentials"></a>

## `fastapi.security.HTTPBasicCredentials` {#fastapi.security.HTTPBasicCredentials}

기반 클래스: `BaseModel`

의존성에서 `HTTPBasic`을 사용한 결과로 주어지는 HTTP Basic 자격 증명입니다.

자세한 내용은 [HTTP Basic Auth에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/security/http-basic-auth/)를 참고하세요.

[`fastapi/security/http.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/security/http.py#L16-L26)의 소스 코드

<a id="fastapi.security.http.HTTPBasicCredentials.username"></a>

### `username` {#fastapi.security.HTTPBasicCredentials.username}

`instance-attribute`

```python
username
```

HTTP Basic 사용자 이름입니다.

<a id="fastapi.security.http.HTTPBasicCredentials.password"></a>

### `password` {#fastapi.security.HTTPBasicCredentials.password}

`instance-attribute`

```python
password
```

HTTP Basic 비밀번호입니다.

## OAuth2 인증

<a id="fastapi.security.oauth2.OAuth2"></a>

## `fastapi.security.OAuth2` {#fastapi.security.OAuth2}

```python
OAuth2(
    *,
    flows=OAuthFlowsModel(),
    scheme_name=None,
    description=None,
    auto_error=True,
)
```

기반 클래스: `SecurityBase`

OAuth2 인증의 기본 클래스이며, 그 인스턴스를 의존성으로 사용합니다. 다른 모든 OAuth2 클래스는 이 클래스를 상속하여 각 OAuth2 플로우에 맞게 사용자 정의합니다.

보통은 이 클래스를 상속하는 새 클래스를 만들지 않고 기존 서브클래스 중 하나를 사용하며, 여러 플로우를 지원하려면 그것들을 조합할 수도 있습니다.

자세한 내용은 [보안에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/security/)를 참고하세요.

**매개변수:**

- **`flows`** (`OAuthFlowsModel | dict[str, dict[str, Any]]`) (기본값: `OAuthFlowsModel()`)

    OAuth2 플로우의 딕셔너리입니다.

- **`scheme_name`** (`str | None`) (기본값: `None`)

    보안 스킴 이름입니다.

    생성된 OpenAPI에 포함됩니다(예: `/docs`에서 볼 수 있음).

- **`description`** (`str | None`) (기본값: `None`)

    보안 스킴 설명입니다.

    생성된 OpenAPI에 포함됩니다(예: `/docs`에서 볼 수 있음).

- **`auto_error`** (`bool`) (기본값: `True`)

    기본적으로 OAuth2 인증에 필요한 HTTP Authorization 헤더가 제공되지 않으면 자동으로 요청을 취소하고 클라이언트에 오류를 보냅니다.

    `auto_error`를 `False`로 설정하면 HTTP Authorization 헤더를 사용할 수 없을 때 오류를 내는 대신 의존성 결과가 `None`이 됩니다.

    선택적 인증을 사용하고 싶을 때 유용합니다.

    여러 선택적 방법 중 하나로(예: OAuth2 또는 쿠키로) 제공할 수 있는 인증을 사용하고 싶을 때도 유용합니다.

[`fastapi/security/oauth2.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/security/oauth2.py#L343-L399)의 소스 코드

<a id="fastapi.security.oauth2.OAuth2.model"></a>

### `model` {#fastapi.security.OAuth2.model}

`instance-attribute`

```python
model = OAuth2Model(flows=cast(OAuthFlowsModel, flows), description=description)
```

<a id="fastapi.security.oauth2.OAuth2.scheme_name"></a>

### `scheme_name` {#fastapi.security.OAuth2.scheme_name}

`instance-attribute`

```python
scheme_name = scheme_name or self.__class__.__name__
```

<a id="fastapi.security.oauth2.OAuth2.auto_error"></a>

### `auto_error` {#fastapi.security.OAuth2.auto_error}

`instance-attribute`

```python
auto_error = auto_error
```

<a id="fastapi.security.oauth2.OAuth2.make_not_authenticated_error"></a>

### `make_not_authenticated_error` {#fastapi.security.OAuth2.make_not_authenticated_error}

```python
make_not_authenticated_error()
```

OAuth 2 명세는 사용해야 할 챌린지를 정의하지 않습니다. 인증할 수 있는 방법이 사실 `Bearer` 토큰만 있는 것은 아니기 때문입니다.

하지만 다른 인증 챌린지를 선언하는 것은 명세에 정의되어 있지 않으므로 애플리케이션마다 다릅니다.

실용적인 이유로 이 메서드는 기본적으로 `Bearer` 챌린지를 사용합니다. 아마 가장 흔한 챌린지이기 때문입니다.

FastAPI에서 제공하는 (bearer 토큰 기반의) OAuth2 인증 스킴이 아닌 다른 스킴을 구현한다면 이것을 재정의할 수 있습니다.

참조: https://datatracker.ietf.org/doc/html/rfc6749

[`fastapi/security/oauth2.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/security/oauth2.py#L401-L421)의 소스 코드

<a id="fastapi.security.oauth2.OAuth2AuthorizationCodeBearer"></a>

## `fastapi.security.OAuth2AuthorizationCodeBearer` {#fastapi.security.OAuth2AuthorizationCodeBearer}

```python
OAuth2AuthorizationCodeBearer(
    authorizationUrl,
    tokenUrl,
    refreshUrl=None,
    scheme_name=None,
    scopes=None,
    description=None,
    auto_error=True,
)
```

기반 클래스: `OAuth2`

OAuth2 코드 플로우로 얻은 bearer 토큰을 사용하여 인증하는 OAuth2 플로우입니다. 그 인스턴스를 의존성으로 사용합니다.

**매개변수:**

- **`tokenUrl`** (`str`)

    OAuth2 토큰을 얻기 위한 URL입니다.

- **`refreshUrl`** (`str | None`) (기본값: `None`)

    토큰을 갱신하여 새 토큰을 얻기 위한 URL입니다.

- **`scheme_name`** (`str | None`) (기본값: `None`)

    보안 스킴 이름입니다.

    생성된 OpenAPI에 포함됩니다(예: `/docs`에서 볼 수 있음).

- **`scopes`** (`dict[str, str] | None`) (기본값: `None`)

    이 의존성을 사용하는 *경로 처리*에 필요한 OAuth2 스코프입니다.

- **`description`** (`str | None`) (기본값: `None`)

    보안 스킴 설명입니다.

    생성된 OpenAPI에 포함됩니다(예: `/docs`에서 볼 수 있음).

- **`auto_error`** (`bool`) (기본값: `True`)

    기본적으로 OAuth2 인증에 필요한 HTTP Authorization 헤더가 제공되지 않으면 자동으로 요청을 취소하고 클라이언트에 오류를 보냅니다.

    `auto_error`를 `False`로 설정하면 HTTP Authorization 헤더를 사용할 수 없을 때 오류를 내는 대신 의존성 결과가 `None`이 됩니다.

    선택적 인증을 사용하고 싶을 때 유용합니다.

    여러 선택적 방법 중 하나로(예: OAuth2 또는 쿠키로) 제공할 수 있는 인증을 사용하고 싶을 때도 유용합니다.

[`fastapi/security/oauth2.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/security/oauth2.py#L553-L640)의 소스 코드

### `model` {#fastapi.security.OAuth2AuthorizationCodeBearer.model}

`instance-attribute`

```python
model = OAuth2Model(flows=cast(OAuthFlowsModel, flows), description=description)
```

### `scheme_name` {#fastapi.security.OAuth2AuthorizationCodeBearer.scheme_name}

`instance-attribute`

```python
scheme_name = scheme_name or self.__class__.__name__
```

### `auto_error` {#fastapi.security.OAuth2AuthorizationCodeBearer.auto_error}

`instance-attribute`

```python
auto_error = auto_error
```

### `make_not_authenticated_error` {#fastapi.security.OAuth2AuthorizationCodeBearer.make_not_authenticated_error}

```python
make_not_authenticated_error()
```

OAuth 2 명세는 사용해야 할 챌린지를 정의하지 않습니다. 인증할 수 있는 방법이 사실 `Bearer` 토큰만 있는 것은 아니기 때문입니다.

하지만 다른 인증 챌린지를 선언하는 것은 명세에 정의되어 있지 않으므로 애플리케이션마다 다릅니다.

실용적인 이유로 이 메서드는 기본적으로 `Bearer` 챌린지를 사용합니다. 아마 가장 흔한 챌린지이기 때문입니다.

FastAPI에서 제공하는 (bearer 토큰 기반의) OAuth2 인증 스킴이 아닌 다른 스킴을 구현한다면 이것을 재정의할 수 있습니다.

참조: https://datatracker.ietf.org/doc/html/rfc6749

[`fastapi/security/oauth2.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/security/oauth2.py#L401-L421)의 소스 코드

<a id="fastapi.security.oauth2.OAuth2PasswordBearer"></a>

## `fastapi.security.OAuth2PasswordBearer` {#fastapi.security.OAuth2PasswordBearer}

```python
OAuth2PasswordBearer(
    tokenUrl,
    scheme_name=None,
    scopes=None,
    description=None,
    auto_error=True,
    refreshUrl=None,
)
```

기반 클래스: `OAuth2`

패스워드로 얻은 bearer 토큰을 사용하여 인증하는 OAuth2 플로우입니다. 그 인스턴스를 의존성으로 사용합니다.

자세한 내용은 [패스워드와 Bearer를 이용한 간단한 OAuth2에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/security/simple-oauth2/)를 참고하세요.

**매개변수:**

- **`tokenUrl`** (`str`)

    OAuth2 토큰을 얻기 위한 URL입니다. `OAuth2PasswordRequestForm`을 의존성으로 가지는 *경로 처리*가 이에 해당합니다.

    자세한 내용은 [패스워드와 Bearer를 이용한 간단한 OAuth2에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/security/simple-oauth2/)를 참고하세요.

- **`scheme_name`** (`str | None`) (기본값: `None`)

    보안 스킴 이름입니다.

    생성된 OpenAPI에 포함됩니다(예: `/docs`에서 볼 수 있음).

- **`scopes`** (`dict[str, str] | None`) (기본값: `None`)

    이 의존성을 사용하는 *경로 처리*에 필요한 OAuth2 스코프입니다.

    자세한 내용은 [패스워드와 Bearer를 이용한 간단한 OAuth2에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/security/simple-oauth2/)를 참고하세요.

- **`description`** (`str | None`) (기본값: `None`)

    보안 스킴 설명입니다.

    생성된 OpenAPI에 포함됩니다(예: `/docs`에서 볼 수 있음).

- **`auto_error`** (`bool`) (기본값: `True`)

    기본적으로 OAuth2 인증에 필요한 HTTP Authorization 헤더가 제공되지 않으면 자동으로 요청을 취소하고 클라이언트에 오류를 보냅니다.

    `auto_error`를 `False`로 설정하면 HTTP Authorization 헤더를 사용할 수 없을 때 오류를 내는 대신 의존성 결과가 `None`이 됩니다.

    선택적 인증을 사용하고 싶을 때 유용합니다.

    여러 선택적 방법 중 하나로(예: OAuth2 또는 쿠키로) 제공할 수 있는 인증을 사용하고 싶을 때도 유용합니다.

- **`refreshUrl`** (`str | None`) (기본값: `None`)

    토큰을 갱신하여 새 토큰을 얻기 위한 URL입니다.

[`fastapi/security/oauth2.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/security/oauth2.py#L442-L534)의 소스 코드

### `model` {#fastapi.security.OAuth2PasswordBearer.model}

`instance-attribute`

```python
model = OAuth2Model(flows=cast(OAuthFlowsModel, flows), description=description)
```

### `scheme_name` {#fastapi.security.OAuth2PasswordBearer.scheme_name}

`instance-attribute`

```python
scheme_name = scheme_name or self.__class__.__name__
```

### `auto_error` {#fastapi.security.OAuth2PasswordBearer.auto_error}

`instance-attribute`

```python
auto_error = auto_error
```

### `make_not_authenticated_error` {#fastapi.security.OAuth2PasswordBearer.make_not_authenticated_error}

```python
make_not_authenticated_error()
```

OAuth 2 명세는 사용해야 할 챌린지를 정의하지 않습니다. 인증할 수 있는 방법이 사실 `Bearer` 토큰만 있는 것은 아니기 때문입니다.

하지만 다른 인증 챌린지를 선언하는 것은 명세에 정의되어 있지 않으므로 애플리케이션마다 다릅니다.

실용적인 이유로 이 메서드는 기본적으로 `Bearer` 챌린지를 사용합니다. 아마 가장 흔한 챌린지이기 때문입니다.

FastAPI에서 제공하는 (bearer 토큰 기반의) OAuth2 인증 스킴이 아닌 다른 스킴을 구현한다면 이것을 재정의할 수 있습니다.

참조: https://datatracker.ietf.org/doc/html/rfc6749

[`fastapi/security/oauth2.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/security/oauth2.py#L401-L421)의 소스 코드

## OAuth2 패스워드 폼

<a id="fastapi.security.oauth2.OAuth2PasswordRequestForm"></a>

## `fastapi.security.OAuth2PasswordRequestForm` {#fastapi.security.OAuth2PasswordRequestForm}

```python
OAuth2PasswordRequestForm(
    *,
    grant_type=None,
    username,
    password,
    scope='',
    client_id=None,
    client_secret=None,
)
```

OAuth2 패스워드 플로우를 위해 `username`과 `password`를 폼 데이터로 수집하는 의존성 클래스입니다.

OAuth2 명세는 패스워드 플로우의 데이터를 (JSON 대신) 폼 데이터로 수집해야 하며 `username`과 `password`라는 특정 필드가 있어야 한다고 규정합니다.

모든 초기화 매개변수는 요청에서 추출됩니다.

자세한 내용은 [패스워드와 Bearer를 이용한 간단한 OAuth2에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/security/simple-oauth2/)를 참고하세요.

#### 예제

```python
from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.security import OAuth2PasswordRequestForm

app = FastAPI()

@app.post("/login")
def login(form_data: Annotated[OAuth2PasswordRequestForm, Depends()]):
    data = {}
    data["scopes"] = []
    for scope in form_data.scopes:
        data["scopes"].append(scope)
    if form_data.client_id:
        data["client_id"] = form_data.client_id
    if form_data.client_secret:
        data["client_secret"] = form_data.client_secret
    return data
```

OAuth2에서 스코프 `items:read`는 불투명한 문자열로 된 하나의 스코프라는 점에 유의하세요. 콜론 문자(`:`) 등으로 구분하여 `items`와 `read` 두 부분을 얻는 커스텀 내부 로직을 둘 수도 있습니다. 많은 애플리케이션이 권한을 그룹화하고 정리하기 위해 그렇게 하며, 여러분의 애플리케이션에서도 그렇게 할 수 있습니다. 다만 이것은 애플리케이션별로 다른 것이며 명세의 일부가 아니라는 점을 알아 두세요.

**매개변수:**

- **`grant_type`** (`str | None`) (기본값: `None`)

    OAuth2 명세에 따르면 필수이며 고정 문자열 "password"여야 합니다(MUST). 그렇지만 이 의존성 클래스는 관대하여 전달하지 않아도 허용합니다. 이를 강제하려면 대신 `OAuth2PasswordRequestFormStrict` 의존성을 사용하세요.

    자세한 내용은 [패스워드와 Bearer를 이용한 간단한 OAuth2에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/security/simple-oauth2/)를 참고하세요.

- **`username`** (`str`)

    `username` 문자열입니다. OAuth2 명세는 정확한 필드 이름 `username`을 요구합니다.

    자세한 내용은 [패스워드와 Bearer를 이용한 간단한 OAuth2에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/security/simple-oauth2/)를 참고하세요.

- **`password`** (`str`)

    `password` 문자열입니다. OAuth2 명세는 정확한 필드 이름 `password`를 요구합니다.

    자세한 내용은 [패스워드와 Bearer를 이용한 간단한 OAuth2에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/security/simple-oauth2/)를 참고하세요.

- **`scope`** (`str`) (기본값: `''`)

    실제로는 공백으로 구분된 여러 스코프를 담은 하나의 문자열입니다. 각 스코프도 문자열입니다.

    예를 들어 다음과 같은 하나의 문자열은

    ```python
    "items:read items:write users:read profile openid"
    ```

    다음 스코프를 나타냅니다.

    * `items:read`
    * `items:write`
    * `users:read`
    * `profile`
    * `openid`

    자세한 내용은 [패스워드와 Bearer를 이용한 간단한 OAuth2에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/security/simple-oauth2/)를 참고하세요.

- **`client_id`** (`str | None`) (기본값: `None`)

    `client_id`가 있으면 폼 필드의 일부로 전송할 수 있습니다. 하지만 OAuth2 명세는 `client_id`와 `client_secret`(있는 경우)을 HTTP Basic 인증으로 전송하도록 권장합니다.

- **`client_secret`** (`str | None`) (기본값: `None`)

    `client_secret`(그리고 `client_id`)이 있으면 폼 필드의 일부로 전송할 수 있습니다. 하지만 OAuth2 명세는 `client_id`와 `client_secret`(있는 경우)을 HTTP Basic 인증으로 전송하도록 권장합니다.

[`fastapi/security/oauth2.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/security/oauth2.py#L59-L159)의 소스 코드

<a id="fastapi.security.oauth2.OAuth2PasswordRequestForm.grant_type"></a>

### `grant_type` {#fastapi.security.OAuth2PasswordRequestForm.grant_type}

`instance-attribute`

```python
grant_type = grant_type
```

<a id="fastapi.security.oauth2.OAuth2PasswordRequestForm.username"></a>

### `username` {#fastapi.security.OAuth2PasswordRequestForm.username}

`instance-attribute`

```python
username = username
```

<a id="fastapi.security.oauth2.OAuth2PasswordRequestForm.password"></a>

### `password` {#fastapi.security.OAuth2PasswordRequestForm.password}

`instance-attribute`

```python
password = password
```

<a id="fastapi.security.oauth2.OAuth2PasswordRequestForm.scopes"></a>

### `scopes` {#fastapi.security.OAuth2PasswordRequestForm.scopes}

`instance-attribute`

```python
scopes = scope.split()
```

<a id="fastapi.security.oauth2.OAuth2PasswordRequestForm.client_id"></a>

### `client_id` {#fastapi.security.OAuth2PasswordRequestForm.client_id}

`instance-attribute`

```python
client_id = client_id
```

<a id="fastapi.security.oauth2.OAuth2PasswordRequestForm.client_secret"></a>

### `client_secret` {#fastapi.security.OAuth2PasswordRequestForm.client_secret}

`instance-attribute`

```python
client_secret = client_secret
```

<a id="fastapi.security.oauth2.OAuth2PasswordRequestFormStrict"></a>

## `fastapi.security.OAuth2PasswordRequestFormStrict` {#fastapi.security.OAuth2PasswordRequestFormStrict}

```python
OAuth2PasswordRequestFormStrict(
    grant_type,
    username,
    password,
    scope='',
    client_id=None,
    client_secret=None,
)
```

기반 클래스: `OAuth2PasswordRequestForm`

OAuth2 패스워드 플로우를 위해 `username`과 `password`를 폼 데이터로 수집하는 의존성 클래스입니다.

OAuth2 명세는 패스워드 플로우의 데이터를 (JSON 대신) 폼 데이터로 수집해야 하며 `username`과 `password`라는 특정 필드가 있어야 한다고 규정합니다.

모든 초기화 매개변수는 요청에서 추출됩니다.

`OAuth2PasswordRequestFormStrict`와 `OAuth2PasswordRequestForm`의 유일한 차이는, `OAuth2PasswordRequestFormStrict`는 클라이언트가 폼 필드 `grant_type`을 `"password"` 값으로 전송하도록 요구한다는 점입니다. 이는 OAuth2 명세에서 필수입니다(특별한 이유는 없어 보입니다). 반면 `OAuth2PasswordRequestForm`에서는 `grant_type`이 선택 사항입니다.

자세한 내용은 [패스워드와 Bearer를 이용한 간단한 OAuth2에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/security/simple-oauth2/)를 참고하세요.

#### 예제

```python
from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.security import OAuth2PasswordRequestForm

app = FastAPI()

@app.post("/login")
def login(form_data: Annotated[OAuth2PasswordRequestFormStrict, Depends()]):
    data = {}
    data["scopes"] = []
    for scope in form_data.scopes:
        data["scopes"].append(scope)
    if form_data.client_id:
        data["client_id"] = form_data.client_id
    if form_data.client_secret:
        data["client_secret"] = form_data.client_secret
    return data
```

OAuth2에서 스코프 `items:read`는 불투명한 문자열로 된 하나의 스코프라는 점에 유의하세요. 콜론 문자(`:`) 등으로 구분하여 `items`와 `read` 두 부분을 얻는 커스텀 내부 로직을 둘 수도 있습니다. 많은 애플리케이션이 권한을 그룹화하고 정리하기 위해 그렇게 하며, 여러분의 애플리케이션에서도 그렇게 할 수 있습니다. 다만 이것은 애플리케이션별로 다른 것이며 명세의 일부가 아니라는 점을 알아 두세요.

!!! grant_type "OAuth2 명세에 따르면 필수이며 고정 문자열 &quot;password&quot;여야 합니다(MUST)."
    이 의존성은 이를 엄격하게 적용합니다. 관대하게 처리하려면 대신 OAuth2PasswordRequestForm 의존성 클래스를 사용하세요.

username: username 문자열입니다. OAuth2 명세는 정확한 필드 이름 "username"을 요구합니다.
password: password 문자열입니다. OAuth2 명세는 정확한 필드 이름 "password"를 요구합니다.
scope: 선택적 문자열입니다. 공백으로 구분된 여러 스코프(각각 문자열)입니다. 예:
    "items:read items:write users:read profile openid"
client_id: 선택적 문자열입니다. OAuth2는 client_id와 client_secret(있는 경우)을
    HTTP Basic 인증을 사용하여 client_id:client_secret 형태로 전송하도록 권장합니다.
client_secret: 선택적 문자열입니다. OAuth2는 client_id와 client_secret(있는 경우)을
    HTTP Basic 인증을 사용하여 client_id:client_secret 형태로 전송하도록 권장합니다.

**매개변수:**

- **`grant_type`** (`str`)

    OAuth2 명세에 따르면 필수이며 고정 문자열 "password"여야 합니다(MUST). 이 의존성은 이를 엄격하게 적용합니다. 관대하게 처리하려면 대신 `OAuth2PasswordRequestForm` 의존성 클래스를 사용하세요.

    자세한 내용은 [패스워드와 Bearer를 이용한 간단한 OAuth2에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/security/simple-oauth2/)를 참고하세요.

- **`username`** (`str`)

    `username` 문자열입니다. OAuth2 명세는 정확한 필드 이름 `username`을 요구합니다.

    자세한 내용은 [패스워드와 Bearer를 이용한 간단한 OAuth2에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/security/simple-oauth2/)를 참고하세요.

- **`password`** (`str`)

    `password` 문자열입니다. OAuth2 명세는 정확한 필드 이름 `password`를 요구합니다.

    자세한 내용은 [패스워드와 Bearer를 이용한 간단한 OAuth2에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/security/simple-oauth2/)를 참고하세요.

- **`scope`** (`str`) (기본값: `''`)

    실제로는 공백으로 구분된 여러 스코프를 담은 하나의 문자열입니다. 각 스코프도 문자열입니다.

    예를 들어 다음과 같은 하나의 문자열은

    ```python
    "items:read items:write users:read profile openid"
    ```

    다음 스코프를 나타냅니다.

    * `items:read`
    * `items:write`
    * `users:read`
    * `profile`
    * `openid`

    자세한 내용은 [패스워드와 Bearer를 이용한 간단한 OAuth2에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/security/simple-oauth2/)를 참고하세요.

- **`client_id`** (`str | None`) (기본값: `None`)

    `client_id`가 있으면 폼 필드의 일부로 전송할 수 있습니다. 하지만 OAuth2 명세는 `client_id`와 `client_secret`(있는 경우)을 HTTP Basic 인증으로 전송하도록 권장합니다.

- **`client_secret`** (`str | None`) (기본값: `None`)

    `client_secret`(그리고 `client_id`)이 있으면 폼 필드의 일부로 전송할 수 있습니다. 하지만 OAuth2 명세는 `client_id`와 `client_secret`(있는 경우)을 HTTP Basic 인증으로 전송하도록 권장합니다.

[`fastapi/security/oauth2.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/security/oauth2.py#L226-L327)의 소스 코드

### `grant_type` {#fastapi.security.OAuth2PasswordRequestFormStrict.grant_type}

`instance-attribute`

```python
grant_type = grant_type
```

### `username` {#fastapi.security.OAuth2PasswordRequestFormStrict.username}

`instance-attribute`

```python
username = username
```

### `password` {#fastapi.security.OAuth2PasswordRequestFormStrict.password}

`instance-attribute`

```python
password = password
```

### `scopes` {#fastapi.security.OAuth2PasswordRequestFormStrict.scopes}

`instance-attribute`

```python
scopes = scope.split()
```

### `client_id` {#fastapi.security.OAuth2PasswordRequestFormStrict.client_id}

`instance-attribute`

```python
client_id = client_id
```

### `client_secret` {#fastapi.security.OAuth2PasswordRequestFormStrict.client_secret}

`instance-attribute`

```python
client_secret = client_secret
```

## 의존성에서의 OAuth2 보안 스코프

<a id="fastapi.security.oauth2.SecurityScopes"></a>

## `fastapi.security.SecurityScopes` {#fastapi.security.SecurityScopes}

```python
SecurityScopes(scopes=None)
```

같은 체인에 있는 모든 의존성이 요구하는 OAuth2 스코프를 얻기 위해 의존성의 매개변수로 정의할 수 있는 특수 클래스입니다.

이렇게 하면 같은 *경로 처리*에서 사용하더라도 여러 의존성이 서로 다른 스코프를 가질 수 있습니다. 그리고 이를 통해 그 모든 의존성에 필요한 모든 스코프에 한곳에서 접근할 수 있습니다.

자세한 내용은 [OAuth2 스코프에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/security/oauth2-scopes/)를 참고하세요.

**매개변수:**

- **`scopes`** (`list[str] | None`) (기본값: `None`)

    FastAPI가 채웁니다.

[`fastapi/security/oauth2.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/security/oauth2.py#L666-L693)의 소스 코드

<a id="fastapi.security.oauth2.SecurityScopes.scopes"></a>

### `scopes` {#fastapi.security.SecurityScopes.scopes}

`instance-attribute`

```python
scopes = scopes or []
```

의존성이 요구하는 모든 스코프의 리스트입니다.

<a id="fastapi.security.oauth2.SecurityScopes.scope_str"></a>

### `scope_str` {#fastapi.security.SecurityScopes.scope_str}

`instance-attribute`

```python
scope_str = ' '.join(self.scopes)
```

모든 의존성이 요구하는 모든 스코프를 OAuth2 명세에 정의된 대로 공백으로 구분하여 담은 하나의 문자열입니다.

## OpenID Connect

<a id="fastapi.security.open_id_connect_url.OpenIdConnect"></a>

## `fastapi.security.OpenIdConnect` {#fastapi.security.OpenIdConnect}

```python
OpenIdConnect(
    *,
    openIdConnectUrl,
    scheme_name=None,
    description=None,
    auto_error=True,
)
```

기반 클래스: `SecurityBase`

OpenID Connect 인증 클래스입니다. 그 인스턴스를 의존성으로 사용합니다.

**경고**: 이것은 FastAPI에서 구성 요소를 OpenAPI와 연결하기 위한 스텁일 뿐이며 전체 OpenIdConnect 스킴을 구현하지 않습니다. 예를 들어 OpenIDConnect URL을 사용하지 않습니다. 이 클래스를 상속하여 코드에서 직접 구현해야 합니다.

**매개변수:**

- **`openIdConnectUrl`** (`str`)

    OpenID Connect URL입니다.

- **`scheme_name`** (`str | None`) (기본값: `None`)

    보안 스킴 이름입니다.

    생성된 OpenAPI에 포함됩니다(예: `/docs`에서 볼 수 있음).

- **`description`** (`str | None`) (기본값: `None`)

    보안 스킴 설명입니다.

    생성된 OpenAPI에 포함됩니다(예: `/docs`에서 볼 수 있음).

- **`auto_error`** (`bool`) (기본값: `True`)

    기본적으로 OpenID Connect 인증에 필요한 HTTP Authorization 헤더가 제공되지 않으면 자동으로 요청을 취소하고 클라이언트에 오류를 보냅니다.

    `auto_error`를 `False`로 설정하면 HTTP Authorization 헤더를 사용할 수 없을 때 오류를 내는 대신 의존성 결과가 `None`이 됩니다.

    선택적 인증을 사용하고 싶을 때 유용합니다.

    여러 선택적 방법 중 하나로(예: OpenID Connect 또는 쿠키로) 제공할 수 있는 인증을 사용하고 싶을 때도 유용합니다.

[`fastapi/security/open_id_connect_url.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/security/open_id_connect_url.py#L22-L78)의 소스 코드

<a id="fastapi.security.open_id_connect_url.OpenIdConnect.model"></a>

### `model` {#fastapi.security.OpenIdConnect.model}

`instance-attribute`

```python
model = OpenIdConnectModel(openIdConnectUrl=openIdConnectUrl, description=description)
```

<a id="fastapi.security.open_id_connect_url.OpenIdConnect.scheme_name"></a>

### `scheme_name` {#fastapi.security.OpenIdConnect.scheme_name}

`instance-attribute`

```python
scheme_name = scheme_name or self.__class__.__name__
```

<a id="fastapi.security.open_id_connect_url.OpenIdConnect.auto_error"></a>

### `auto_error` {#fastapi.security.OpenIdConnect.auto_error}

`instance-attribute`

```python
auto_error = auto_error
```

<a id="fastapi.security.open_id_connect_url.OpenIdConnect.make_not_authenticated_error"></a>

### `make_not_authenticated_error` {#fastapi.security.OpenIdConnect.make_not_authenticated_error}

```python
make_not_authenticated_error()
```

[`fastapi/security/open_id_connect_url.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/security/open_id_connect_url.py#L80-L85)의 소스 코드
