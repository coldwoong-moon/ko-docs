<!-- 원문: https://fastapi.tiangolo.com/reference/apirouter/ | FastAPI 0.168.4 | 라이선스: MIT | 번역 상태: 완료 -->

# `APIRouter` 클래스

`APIRouter` 클래스의 모든 매개변수, 어트리뷰트, 메서드에 대한 레퍼런스 정보입니다.

`APIRouter` 클래스는 `fastapi`에서 직접 임포트할 수 있습니다.

```python
from fastapi import APIRouter
```

<a id="fastapi.routing.APIRouter"></a>

## `fastapi.APIRouter` {#fastapi.APIRouter}

```python
APIRouter(
    *,
    prefix='',
    tags=None,
    dependencies=None,
    default_response_class=Default(JSONResponse),
    responses=None,
    callbacks=None,
    routes=None,
    redirect_slashes=True,
    default=None,
    dependency_overrides_provider=None,
    route_class=APIRoute,
    on_startup=None,
    on_shutdown=None,
    lifespan=None,
    deprecated=None,
    include_in_schema=True,
    generate_unique_id_function=Default(generate_unique_id),
    strict_content_type=Default(True),
    max_body_size=None,
    form_limits=None,
)
```

기반 클래스: `routing.Router`

`APIRouter` 클래스는 *경로 처리*를 그룹으로 묶는 데 사용합니다. 예를 들어 앱을 여러 파일로 구성할 때 사용합니다. 그런 다음 `FastAPI` 앱이나 다른 `APIRouter`에 포함합니다(이 라우터도 결국 앱에 포함됩니다).

자세한 내용은 [더 큰 애플리케이션 - 여러 파일에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/bigger-applications/)를 참고하세요.

#### 예제

```python
from fastapi import APIRouter, FastAPI

app = FastAPI()
router = APIRouter()

@router.get("/users/", tags=["users"])
async def read_users():
    return [{"username": "Rick"}, {"username": "Morty"}]

app.include_router(router)
```

**매개변수:**

- **`prefix`** (`str`) (기본값: `''`)

    라우터의 선택적 경로 접두사입니다.

- **`tags`** (`list[str | Enum] | None`) (기본값: `None`)

    이 라우터의 모든 *경로 처리*에 적용할 태그의 리스트입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [경로 처리 설정에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/)를 참고하세요.

- **`dependencies`** (`Sequence[params.Dependency] | None`) (기본값: `None`)

    이 라우터의 모든 *경로 처리*에 적용할 의존성의 리스트입니다. `Depends()` 또는 `Annotated[T, Depends(dependency_function)]`으로 선언합니다.

    자세한 내용은 [더 큰 애플리케이션 - 여러 파일에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/bigger-applications/#include-an-apirouter-with-a-custom-prefix-tags-responses-and-dependencies)를 참고하세요.

- **`default_response_class`** (`type[Response]`) (기본값: `Default(JSONResponse)`)

    사용할 기본 응답 클래스입니다.

    자세한 내용은 [사용자 정의 응답 - HTML, Stream, 파일, 기타에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/custom-response/#default-response-class)를 참고하세요.

- **`responses`** (`dict[int | str, dict[str, Any]] | None`) (기본값: `None`)

    OpenAPI에 표시할 추가 응답입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [OpenAPI에서 추가 응답에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/additional-responses/)를 참고하세요.

    [더 큰 애플리케이션에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/bigger-applications/#include-an-apirouter-with-a-custom-prefix-tags-responses-and-dependencies)도 참고하세요.

- **`callbacks`** (`list[BaseRoute] | None`) (기본값: `None`)

    이 라우터의 모든 *경로 처리*에 적용할 OpenAPI 콜백입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [OpenAPI 콜백에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/openapi-callbacks/)를 참고하세요.

- **`routes`** (`list[BaseRoute] | None`) (기본값: `None`)

    FastAPI에서는 보통 이 매개변수를 사용하지 않습니다. Starlette에서 상속한 것이며 호환성을 위해 지원합니다.

    FastAPI에서는 보통 `router.get()`, `router.post()` 등의 *경로 처리 메서드*를 사용합니다.

    **참고**: 이 매개변수는 사용하지 않는 것이 좋습니다. Starlette에서 상속한 것이며 호환성을 위해 지원합니다.

    ---

    들어오는 HTTP 및 웹소켓 요청을 처리할 라우트의 리스트입니다.

- **`redirect_slashes`** (`bool`) (기본값: `True`)

    클라이언트가 같은 형식을 사용하지 않을 때 URL의 슬래시를 감지하여 리디렉션할지 여부입니다.

- **`default`** (`ASGIApp | None`) (기본값: `None`)

    이 라우터의 기본 함수 핸들러입니다. 404 Not Found 오류를 처리하는 데 사용합니다.

- **`dependency_overrides_provider`** (`Any | None`) (기본값: `None`)

    FastAPI가 의존성 오버라이드를 처리하기 위해 내부에서만 사용합니다.

    직접 사용할 필요는 없습니다. 보통 `FastAPI` 앱 객체를 가리킵니다.

- **`route_class`** (`type[APIRoute]`) (기본값: `APIRoute`)

    이 라우터에서 사용할 커스텀 라우트(*경로 처리*) 클래스입니다.

    자세한 내용은 [커스텀 Request 및 APIRoute 클래스에 관한 FastAPI 문서](https://fastapi.tiangolo.com/how-to/custom-request-and-route/#custom-apiroute-class-in-a-router)를 참고하세요.

- **`on_startup`** (`Sequence[Callable[[], Any]] | None`) (기본값: `None`)

    시작(startup) 이벤트 핸들러 함수의 리스트입니다.

    새 코드에서는 [lifespan 의존성](https://fastapi.tiangolo.com/advanced/lifespan/)을 사용하세요.

- **`on_shutdown`** (`Sequence[Callable[[], Any]] | None`) (기본값: `None`)

    종료(shutdown) 이벤트 핸들러 함수의 리스트입니다.

    새 코드에서는 [lifespan 의존성](https://fastapi.tiangolo.com/advanced/lifespan/)을 사용하세요.

- **`lifespan`** (`Lifespan[Any] | None`) (기본값: `None`)

    애플리케이션의 시작과 종료를 위한 [lifespan 컨텍스트 관리자](https://fastapi.tiangolo.com/advanced/lifespan/#use-a-lifespan-context-manager)입니다.

    새 코드에서는 [lifespan 의존성](https://fastapi.tiangolo.com/advanced/lifespan/)을 사용하세요.

- **`deprecated`** (`bool | None`) (기본값: `None`)

    이 라우터의 모든 *경로 처리*를 사용 중단으로 표시합니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [경로 처리 설정에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/)를 참고하세요.

- **`include_in_schema`** (`bool`) (기본값: `True`)

    이 라우터의 모든 *경로 처리*를 생성된 OpenAPI에 포함할지 여부입니다.

    생성된 OpenAPI에 영향을 줍니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [쿼리 매개변수와 문자열 검증에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/query-params-str-validations/#exclude-parameters-from-openapi)를 참고하세요.

- **`generate_unique_id_function`** (`Callable[[APIRoute], str]`) (기본값: `Default(generate_unique_id)`)

    생성된 OpenAPI에 표시되는 *경로 처리*의 고유 ID를 생성하는 데 사용할 함수를 사용자 정의합니다.

    API의 클라이언트나 SDK를 자동으로 생성할 때 특히 유용합니다.

    자세한 내용은 [클라이언트를 생성하는 방법에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/generate-clients/#custom-generate-unique-id-function)를 참고하세요.

- **`strict_content_type`** (`bool`) (기본값: `Default(True)`)

    요청의 Content-Type 헤더에 대한 엄격한 확인을 활성화합니다.

    `True`(기본값)이면 본문이 있지만 `Content-Type` 헤더를 포함하지 않은 요청은 JSON으로 파싱하지 **않습니다**.

    이렇게 하면 브라우저가 Content-Type 헤더 없이 요청을 보낼 수 있다는 점을 악용하여 CORS 사전 요청 확인을 우회하는 잠재적인 사이트 간 요청 위조(CSRF) 공격을 방지합니다. 특히 로컬(localhost)에서 실행해야 하는 앱에 해당합니다.

    `False`이면 `Content-Type` 헤더가 없는 요청의 본문을 JSON으로 파싱합니다. 이렇게 하면 `Content-Type` 헤더를 보내지 않는 일부 클라이언트와의 호환성이 유지됩니다.

    자세한 내용은 [엄격한 Content-Type 확인에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/strict-content-type/)를 참고하세요.

- **`max_body_size`** (`int | None`) (기본값: `None`)

    파일과 multipart 오버헤드를 포함한 HTTP 요청 본문의 최대 전체 크기(바이트)입니다.

    더 구체적으로 설정한 제한은 이를 감싸는 기본값을 재정의합니다. `None`은 그 기본값을 상속하며, 설정된 제한이 없으면 본문 크기를 제한하지 않습니다. `0`은 빈 본문만 허용합니다.

    자세한 내용은 [요청 본문 크기 제한에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/request-body-limits/)를 참고하세요.

- **`form_limits`** (`_FormLimits | None`) (기본값: `None`)

    자동 폼 파싱의 제한입니다. `max_fields`와 `max_files`로 필드와 파일의 개수를, `max_part_size`로 텍스트 필드의 크기(바이트)를 설정합니다. 생략한 각 설정은 기본값을 상속합니다.

[`fastapi/routing.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/routing.py#L2449-L2761)의 소스 코드

<a id="fastapi.routing.APIRouter.websocket"></a>

### `websocket` {#fastapi.APIRouter.websocket}

```python
websocket(path, name=None, *, dependencies=None)
```

웹소켓 함수를 데코레이트합니다.

자세한 내용은 [WebSockets에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/websockets/)를 참고하세요.

**예제**

##### 예제

```python
from fastapi import APIRouter, FastAPI, WebSocket

app = FastAPI()
router = APIRouter()

@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    while True:
        data = await websocket.receive_text()
        await websocket.send_text(f"Message text was: {data}")

app.include_router(router)
```

**매개변수:**

- **`path`** (`str`)

    웹소켓 경로입니다.

- **`name`** (`str | None`) (기본값: `None`)

    웹소켓의 이름입니다. 내부에서만 사용합니다.

- **`dependencies`** (`Sequence[params.Dependency] | None`) (기본값: `None`)

    이 웹소켓의 의존성 리스트입니다. `Depends()` 또는 `Annotated[T, Depends(dependency_function)]`으로 선언합니다.

    자세한 내용은 [WebSockets에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/websockets/)를 참고하세요.

[`fastapi/routing.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/routing.py#L3379-L3444)의 소스 코드

<a id="fastapi.routing.APIRouter.include_router"></a>

### `include_router` {#fastapi.APIRouter.include_router}

```python
include_router(
    router,
    *,
    prefix='',
    tags=None,
    dependencies=None,
    default_response_class=Default(JSONResponse),
    responses=None,
    callbacks=None,
    deprecated=None,
    include_in_schema=True,
    generate_unique_id_function=Default(generate_unique_id),
    max_body_size=None,
    form_limits=None,
)
```

현재의 같은 `APIRouter`에 다른 `APIRouter`를 포함합니다.

자세한 내용은 [더 큰 애플리케이션에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/bigger-applications/)를 참고하세요.

##### 예제

```python
from fastapi import APIRouter, FastAPI

app = FastAPI()
internal_router = APIRouter()
users_router = APIRouter()

@users_router.get("/users/")
def read_users():
    return [{"name": "Rick"}, {"name": "Morty"}]

internal_router.include_router(users_router)
app.include_router(internal_router)
```

**매개변수:**

- **`router`** (`APIRouter`)

    포함할 `APIRouter`입니다.

- **`prefix`** (`str`) (기본값: `''`)

    라우터의 선택적 경로 접두사입니다.

- **`tags`** (`list[str | Enum] | None`) (기본값: `None`)

    이 라우터의 모든 *경로 처리*에 적용할 태그의 리스트입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [경로 처리 설정에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/)를 참고하세요.

- **`dependencies`** (`Sequence[params.Dependency] | None`) (기본값: `None`)

    이 라우터의 모든 *경로 처리*에 적용할 의존성의 리스트입니다. `Depends()` 또는 `Annotated[T, Depends(dependency_function)]`으로 선언합니다.

    자세한 내용은 [더 큰 애플리케이션 - 여러 파일에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/bigger-applications/#include-an-apirouter-with-a-custom-prefix-tags-responses-and-dependencies)를 참고하세요.

- **`default_response_class`** (`type[Response]`) (기본값: `Default(JSONResponse)`)

    사용할 기본 응답 클래스입니다.

    자세한 내용은 [사용자 정의 응답 - HTML, Stream, 파일, 기타에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/custom-response/#default-response-class)를 참고하세요.

- **`responses`** (`dict[int | str, dict[str, Any]] | None`) (기본값: `None`)

    OpenAPI에 표시할 추가 응답입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [OpenAPI에서 추가 응답에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/additional-responses/)를 참고하세요.

    [더 큰 애플리케이션에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/bigger-applications/#include-an-apirouter-with-a-custom-prefix-tags-responses-and-dependencies)도 참고하세요.

- **`callbacks`** (`list[BaseRoute] | None`) (기본값: `None`)

    이 라우터의 모든 *경로 처리*에 적용할 OpenAPI 콜백입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [OpenAPI 콜백에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/openapi-callbacks/)를 참고하세요.

- **`deprecated`** (`bool | None`) (기본값: `None`)

    이 라우터의 모든 *경로 처리*를 사용 중단으로 표시합니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [경로 처리 설정에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/)를 참고하세요.

- **`include_in_schema`** (`bool`) (기본값: `True`)

    이 라우터의 모든 *경로 처리*를 생성된 OpenAPI 스키마에 포함할지 여부입니다.

    생성된 OpenAPI에 영향을 줍니다(예: `/docs`에서 볼 수 있음).

- **`generate_unique_id_function`** (`Callable[[APIRoute], str]`) (기본값: `Default(generate_unique_id)`)

    생성된 OpenAPI에 표시되는 *경로 처리*의 고유 ID를 생성하는 데 사용할 함수를 사용자 정의합니다.

    API의 클라이언트나 SDK를 자동으로 생성할 때 특히 유용합니다.

    자세한 내용은 [클라이언트를 생성하는 방법에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/generate-clients/#custom-generate-unique-id-function)를 참고하세요.

- **`max_body_size`** (`int | None`) (기본값: `None`)

    파일과 multipart 오버헤드를 포함한 HTTP 요청 본문의 최대 전체 크기(바이트)입니다.

    더 구체적으로 설정한 제한은 이를 감싸는 기본값을 재정의합니다. `None`은 그 기본값을 상속하며, 설정된 제한이 없으면 본문 크기를 제한하지 않습니다. `0`은 빈 본문만 허용합니다.

    자세한 내용은 [요청 본문 크기 제한에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/request-body-limits/)를 참고하세요.

- **`form_limits`** (`_FormLimits | None`) (기본값: `None`)

    자동 폼 파싱의 제한입니다. `max_fields`와 `max_files`로 필드와 파일의 개수를, `max_part_size`로 텍스트 필드의 크기(바이트)를 설정합니다. 생략한 각 설정은 기본값을 상속합니다.

[`fastapi/routing.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/routing.py#L3455-L3668)의 소스 코드

<a id="fastapi.routing.APIRouter.frontend"></a>

### `frontend` {#fastapi.APIRouter.frontend}

```python
frontend(path, *, directory, fallback='auto', check_dir='auto')
```

정적 프런트엔드 빌드를 우선순위가 낮은 라우트로 제공합니다.

`dist`와 같은 디렉터리에 정적 파일을 빌드하는 프런트엔드 도구에 사용합니다. **FastAPI** 경로 처리를 먼저 확인하고, 일치하는 일반 라우트가 없을 때만 프런트엔드 파일을 확인합니다.

일반적인 프로젝트는 다음과 같은 모습입니다.

```text
.
├── pyproject.toml
├── app
│   ├── __init__.py
│   └── main.py
└── dist
    ├── index.html
    └── assets
        └── app.js
```

그런 다음 `app/main.py`에서 다음과 같이 합니다.

```python
from fastapi import APIRouter, FastAPI

app = FastAPI()
router = APIRouter()
router.frontend("/", directory="dist")
app.include_router(router)
```

**매개변수:**

- **`path`** (`str`)

    프런트엔드 빌드를 제공할 URL 경로 접두사입니다.

- **`directory`** (`str | os.PathLike[str]`)

    정적 프런트엔드 빌드 출력이 있는 디렉터리입니다.

- **`fallback`** (`Literal['auto', 'index.html', '404.html'] | None`) (기본값: `'auto'`)

    프런트엔드 경로를 찾을 수 없을 때의 대체 파일 동작입니다.

- **`check_dir`** (`bool | Literal['auto']`) (기본값: `'auto'`)

    앱이 생성될 때 프런트엔드 디렉터리가 존재하는지 확인합니다. `"auto"`로 설정하면 `FASTAPI_ENV`가 `"development"`일 때는 경고를 표시하고 확인을 건너뛰며, 그렇지 않으면 확인합니다. `fastapi dev` 명령은 `FASTAPI_ENV`가 아직 설정되어 있지 않으면 `"development"`로 설정합니다.

[`fastapi/routing.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/routing.py#L2859-L2946)의 소스 코드

<a id="fastapi.routing.APIRouter.get"></a>

### `get` {#fastapi.APIRouter.get}

```python
get(
    path,
    *,
    response_model=Default(None),
    status_code=None,
    tags=None,
    dependencies=None,
    summary=None,
    description=None,
    response_description='Successful Response',
    responses=None,
    deprecated=None,
    operation_id=None,
    response_model_include=None,
    response_model_exclude=None,
    response_model_by_alias=True,
    response_model_exclude_unset=False,
    response_model_exclude_defaults=False,
    response_model_exclude_none=False,
    include_in_schema=True,
    response_class=Default(JSONResponse),
    name=None,
    callbacks=None,
    openapi_extra=None,
    generate_unique_id_function=Default(generate_unique_id),
    max_body_size=None,
    form_limits=None,
)
```

HTTP GET 작업을 사용하는 *경로 처리*를 추가합니다.

##### 예제

```python
from fastapi import APIRouter, FastAPI

app = FastAPI()
router = APIRouter()

@router.get("/items/")
def read_items():
    return [{"name": "Empanada"}, {"name": "Arepa"}]

app.include_router(router)
```

**매개변수:**

- **`path`** (`str`)

    이 *경로 처리*에 사용할 URL 경로입니다.

    예를 들어 `http://example.com/items`에서 경로는 `/items`입니다.

- **`response_model`** (`Any`) (기본값: `Default(None)`)

    응답에 사용할 타입입니다.

    유효한 Pydantic *필드* 타입이면 무엇이든 될 수 있습니다. 따라서 꼭 Pydantic 모델일 필요는 없으며 `list`, `dict` 등 다른 것일 수도 있습니다.

    다음 용도로 사용됩니다.

    * 문서화: 생성된 OpenAPI(그리고 `/docs`의 UI)가 이를 응답(JSON 스키마)으로 표시합니다.
    * 직렬화: 임의의 객체를 반환할 수 있으며, `response_model`을 사용하여 그 객체를 해당하는 JSON으로 직렬화합니다.
    * 필터링: 클라이언트로 전송되는 JSON에는 `response_model`에 정의된 데이터(필드)만 포함됩니다. `password` 어트리뷰트가 있는 객체를 반환했지만 `response_model`에 그 필드가 없으면, 클라이언트로 전송되는 JSON에는 그 `password`가 포함되지 않습니다.
    * 검증: 무엇을 반환하든 `response_model`로 직렬화하며, 해당하는 JSON을 생성하는 데 필요하면 데이터를 변환합니다. 하지만 반환한 객체의 데이터가 유효하지 않다면 클라이언트와의 계약을 위반했다는 뜻이므로 API 개발자의 오류입니다. 따라서 FastAPI는 오류를 발생시키고 500 오류 코드(Internal Server Error)를 반환합니다.

    자세한 내용은 [응답 모델에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/)를 참고하세요.

- **`status_code`** (`int | None`) (기본값: `None`)

    응답에 사용할 기본 상태 코드입니다.

    응답을 직접 반환하여 상태 코드를 재정의할 수 있습니다.

    자세한 내용은 [응답 상태 코드에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-status-code/)를 참고하세요.

- **`tags`** (`list[str | Enum] | None`) (기본값: `None`)

    *경로 처리*에 적용할 태그의 리스트입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [경로 처리 설정에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/#tags)를 참고하세요.

- **`dependencies`** (`Sequence[params.Dependency] | None`) (기본값: `None`)

    이 *경로 처리*의 의존성 리스트입니다. `Depends()` 또는 `Annotated[T, Depends(dependency_function)]`으로 선언합니다.

    자세한 내용은 [경로 처리 데코레이터에서의 의존성에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/dependencies/dependencies-in-path-operation-decorators/)를 참고하세요.

- **`summary`** (`str | None`) (기본값: `None`)

    *경로 처리*의 요약입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [경로 처리 설정에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/)를 참고하세요.

- **`description`** (`str | None`) (기본값: `None`)

    *경로 처리*의 설명입니다.

    제공하지 않으면 *경로 처리 함수*의 docstring에서 자동으로 추출합니다.

    Markdown을 포함할 수 있습니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [경로 처리 설정에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/)를 참고하세요.

- **`response_description`** (`str`) (기본값: `'Successful Response'`)

    기본 응답의 설명입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

- **`responses`** (`dict[int | str, dict[str, Any]] | None`) (기본값: `None`)

    이 *경로 처리*가 반환할 수 있는 추가 응답입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

- **`deprecated`** (`bool | None`) (기본값: `None`)

    이 *경로 처리*를 사용 중단으로 표시합니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

- **`operation_id`** (`str | None`) (기본값: `None`)

    이 *경로 처리*에서 사용할 커스텀 operation ID입니다.

    기본적으로 자동으로 생성됩니다.

    커스텀 operation ID를 제공하는 경우 전체 API에서 고유한지 확인해야 합니다.

    `FastAPI` 클래스의 `generate_unique_id_function` 매개변수로 operation ID 생성을 사용자 정의할 수 있습니다.

    자세한 내용은 [클라이언트를 생성하는 방법에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/generate-clients/#custom-generate-unique-id-function)를 참고하세요.

- **`response_model_include`** (`IncEx | None`) (기본값: `None`)

    응답 데이터에 특정 필드만 포함하도록 Pydantic에 전달하는 구성입니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#response_model_include-and-response_model_exclude)를 참고하세요.

- **`response_model_exclude`** (`IncEx | None`) (기본값: `None`)

    응답 데이터에서 특정 필드를 제외하도록 Pydantic에 전달하는 구성입니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#response_model_include-and-response_model_exclude)를 참고하세요.

- **`response_model_by_alias`** (`bool`) (기본값: `True`)

    별칭을 사용할 때 응답 모델을 별칭으로 직렬화할지 정의하기 위해 Pydantic에 전달하는 구성입니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#response_model_include-and-response_model_exclude)를 참고하세요.

- **`response_model_exclude_unset`** (`bool`) (기본값: `False`)

    설정되지 않아 기본값을 가지는 필드를 포함하여 응답 데이터에 모든 필드가 있어야 하는지 정의하기 위해 Pydantic에 전달하는 구성입니다. 필드를 설정했다면 그 값이 기본값과 같더라도 응답에 포함된다는 점에서 `response_model_exclude_defaults`와 다릅니다.

    `True`이면 응답에서 기본값을 생략합니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#use-the-response_model_exclude_unset-parameter)를 참고하세요.

- **`response_model_exclude_defaults`** (`bool`) (기본값: `False`)

    기본값과 같은 값을 가지는 필드를 포함하여 응답 데이터에 모든 필드가 있어야 하는지 정의하기 위해 Pydantic에 전달하는 구성입니다. 필드를 설정했더라도 기본값과 같은 값이면 응답에서 제외된다는 점에서 `response_model_exclude_unset`과 다릅니다.

    `True`이면 응답에서 기본값을 생략합니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#use-the-response_model_exclude_unset-parameter)를 참고하세요.

- **`response_model_exclude_none`** (`bool`) (기본값: `False`)

    응답 데이터에서 `None`으로 설정된 필드를 제외할지 정의하기 위해 Pydantic에 전달하는 구성입니다.

    `response_model_exclude_unset`이나 `response_model_exclude_defaults`보다 훨씬 단순합니다(덜 똑똑합니다). 이것 대신 그 둘 중 하나를 사용하는 편이 좋을 것입니다. 그 둘은 의미가 있을 때 `None` 값을 반환할 수 있게 해 주기 때문입니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#response_model_exclude_none)를 참고하세요.

- **`include_in_schema`** (`bool`) (기본값: `True`)

    이 *경로 처리*를 생성된 OpenAPI 스키마에 포함합니다.

    생성된 OpenAPI에 영향을 줍니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [쿼리 매개변수와 문자열 검증에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/query-params-str-validations/#exclude-parameters-from-openapi)를 참고하세요.

- **`response_class`** (`type[Response]`) (기본값: `Default(JSONResponse)`)

    이 *경로 처리*에 사용할 응답 클래스입니다.

    응답을 직접 반환하면 사용되지 않습니다.

    자세한 내용은 [사용자 정의 응답 - HTML, Stream, 파일, 기타에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/custom-response/#redirectresponse)를 참고하세요.

- **`name`** (`str | None`) (기본값: `None`)

    이 *경로 처리*의 이름입니다. 내부에서만 사용합니다.

- **`callbacks`** (`list[BaseRoute] | None`) (기본값: `None`)

    OpenAPI 콜백으로 사용할 *경로 처리*의 리스트입니다.

    OpenAPI 문서화만을 위한 것이며, 콜백이 직접 사용되지는 않습니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [OpenAPI 콜백에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/openapi-callbacks/)를 참고하세요.

- **`openapi_extra`** (`dict[str, Any] | None`) (기본값: `None`)

    이 *경로 처리*의 OpenAPI 스키마에 포함할 추가 메타데이터입니다.

    자세한 내용은 [경로 처리 고급 구성에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/path-operation-advanced-configuration/#custom-openapi-path-operation-schema)를 참고하세요.

- **`generate_unique_id_function`** (`Callable[[APIRoute], str]`) (기본값: `Default(generate_unique_id)`)

    생성된 OpenAPI에 표시되는 *경로 처리*의 고유 ID를 생성하는 데 사용할 함수를 사용자 정의합니다.

    API의 클라이언트나 SDK를 자동으로 생성할 때 특히 유용합니다.

    자세한 내용은 [클라이언트를 생성하는 방법에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/generate-clients/#custom-generate-unique-id-function)를 참고하세요.

- **`max_body_size`** (`int | None`) (기본값: `None`)

    파일과 multipart 오버헤드를 포함한 HTTP 요청 본문의 최대 전체 크기(바이트)입니다.

    더 구체적으로 설정한 제한은 이를 감싸는 기본값을 재정의합니다. `None`은 그 기본값을 상속하며, 설정된 제한이 없으면 본문 크기를 제한하지 않습니다. `0`은 빈 본문만 허용합니다.

    자세한 내용은 [요청 본문 크기 제한에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/request-body-limits/)를 참고하세요.

- **`form_limits`** (`_FormLimits | None`) (기본값: `None`)

    자동 폼 파싱의 제한입니다. `max_fields`와 `max_files`로 필드와 파일의 개수를, `max_part_size`로 텍스트 필드의 크기(바이트)를 설정합니다. 생략한 각 설정은 기본값을 상속합니다.

[`fastapi/routing.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/routing.py#L3670-L4071)의 소스 코드

<a id="fastapi.routing.APIRouter.put"></a>

### `put` {#fastapi.APIRouter.put}

```python
put(
    path,
    *,
    response_model=Default(None),
    status_code=None,
    tags=None,
    dependencies=None,
    summary=None,
    description=None,
    response_description='Successful Response',
    responses=None,
    deprecated=None,
    operation_id=None,
    response_model_include=None,
    response_model_exclude=None,
    response_model_by_alias=True,
    response_model_exclude_unset=False,
    response_model_exclude_defaults=False,
    response_model_exclude_none=False,
    include_in_schema=True,
    response_class=Default(JSONResponse),
    name=None,
    callbacks=None,
    openapi_extra=None,
    generate_unique_id_function=Default(generate_unique_id),
    max_body_size=None,
    form_limits=None,
)
```

HTTP PUT 작업을 사용하는 *경로 처리*를 추가합니다.

##### 예제

```python
from fastapi import APIRouter, FastAPI
from pydantic import BaseModel

class Item(BaseModel):
    name: str
    description: str | None = None

app = FastAPI()
router = APIRouter()

@router.put("/items/{item_id}")
def replace_item(item_id: str, item: Item):
    return {"message": "Item replaced", "id": item_id}

app.include_router(router)
```

**매개변수:**

- **`path`** (`str`)

    이 *경로 처리*에 사용할 URL 경로입니다.

    예를 들어 `http://example.com/items`에서 경로는 `/items`입니다.

- **`response_model`** (`Any`) (기본값: `Default(None)`)

    응답에 사용할 타입입니다.

    유효한 Pydantic *필드* 타입이면 무엇이든 될 수 있습니다. 따라서 꼭 Pydantic 모델일 필요는 없으며 `list`, `dict` 등 다른 것일 수도 있습니다.

    다음 용도로 사용됩니다.

    * 문서화: 생성된 OpenAPI(그리고 `/docs`의 UI)가 이를 응답(JSON 스키마)으로 표시합니다.
    * 직렬화: 임의의 객체를 반환할 수 있으며, `response_model`을 사용하여 그 객체를 해당하는 JSON으로 직렬화합니다.
    * 필터링: 클라이언트로 전송되는 JSON에는 `response_model`에 정의된 데이터(필드)만 포함됩니다. `password` 어트리뷰트가 있는 객체를 반환했지만 `response_model`에 그 필드가 없으면, 클라이언트로 전송되는 JSON에는 그 `password`가 포함되지 않습니다.
    * 검증: 무엇을 반환하든 `response_model`로 직렬화하며, 해당하는 JSON을 생성하는 데 필요하면 데이터를 변환합니다. 하지만 반환한 객체의 데이터가 유효하지 않다면 클라이언트와의 계약을 위반했다는 뜻이므로 API 개발자의 오류입니다. 따라서 FastAPI는 오류를 발생시키고 500 오류 코드(Internal Server Error)를 반환합니다.

    자세한 내용은 [응답 모델에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/)를 참고하세요.

- **`status_code`** (`int | None`) (기본값: `None`)

    응답에 사용할 기본 상태 코드입니다.

    응답을 직접 반환하여 상태 코드를 재정의할 수 있습니다.

    자세한 내용은 [응답 상태 코드에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-status-code/)를 참고하세요.

- **`tags`** (`list[str | Enum] | None`) (기본값: `None`)

    *경로 처리*에 적용할 태그의 리스트입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [경로 처리 설정에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/#tags)를 참고하세요.

- **`dependencies`** (`Sequence[params.Dependency] | None`) (기본값: `None`)

    이 *경로 처리*의 의존성 리스트입니다. `Depends()` 또는 `Annotated[T, Depends(dependency_function)]`으로 선언합니다.

    자세한 내용은 [경로 처리 데코레이터에서의 의존성에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/dependencies/dependencies-in-path-operation-decorators/)를 참고하세요.

- **`summary`** (`str | None`) (기본값: `None`)

    *경로 처리*의 요약입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [경로 처리 설정에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/)를 참고하세요.

- **`description`** (`str | None`) (기본값: `None`)

    *경로 처리*의 설명입니다.

    제공하지 않으면 *경로 처리 함수*의 docstring에서 자동으로 추출합니다.

    Markdown을 포함할 수 있습니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [경로 처리 설정에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/)를 참고하세요.

- **`response_description`** (`str`) (기본값: `'Successful Response'`)

    기본 응답의 설명입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

- **`responses`** (`dict[int | str, dict[str, Any]] | None`) (기본값: `None`)

    이 *경로 처리*가 반환할 수 있는 추가 응답입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

- **`deprecated`** (`bool | None`) (기본값: `None`)

    이 *경로 처리*를 사용 중단으로 표시합니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

- **`operation_id`** (`str | None`) (기본값: `None`)

    이 *경로 처리*에서 사용할 커스텀 operation ID입니다.

    기본적으로 자동으로 생성됩니다.

    커스텀 operation ID를 제공하는 경우 전체 API에서 고유한지 확인해야 합니다.

    `FastAPI` 클래스의 `generate_unique_id_function` 매개변수로 operation ID 생성을 사용자 정의할 수 있습니다.

    자세한 내용은 [클라이언트를 생성하는 방법에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/generate-clients/#custom-generate-unique-id-function)를 참고하세요.

- **`response_model_include`** (`IncEx | None`) (기본값: `None`)

    응답 데이터에 특정 필드만 포함하도록 Pydantic에 전달하는 구성입니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#response_model_include-and-response_model_exclude)를 참고하세요.

- **`response_model_exclude`** (`IncEx | None`) (기본값: `None`)

    응답 데이터에서 특정 필드를 제외하도록 Pydantic에 전달하는 구성입니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#response_model_include-and-response_model_exclude)를 참고하세요.

- **`response_model_by_alias`** (`bool`) (기본값: `True`)

    별칭을 사용할 때 응답 모델을 별칭으로 직렬화할지 정의하기 위해 Pydantic에 전달하는 구성입니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#response_model_include-and-response_model_exclude)를 참고하세요.

- **`response_model_exclude_unset`** (`bool`) (기본값: `False`)

    설정되지 않아 기본값을 가지는 필드를 포함하여 응답 데이터에 모든 필드가 있어야 하는지 정의하기 위해 Pydantic에 전달하는 구성입니다. 필드를 설정했다면 그 값이 기본값과 같더라도 응답에 포함된다는 점에서 `response_model_exclude_defaults`와 다릅니다.

    `True`이면 응답에서 기본값을 생략합니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#use-the-response_model_exclude_unset-parameter)를 참고하세요.

- **`response_model_exclude_defaults`** (`bool`) (기본값: `False`)

    기본값과 같은 값을 가지는 필드를 포함하여 응답 데이터에 모든 필드가 있어야 하는지 정의하기 위해 Pydantic에 전달하는 구성입니다. 필드를 설정했더라도 기본값과 같은 값이면 응답에서 제외된다는 점에서 `response_model_exclude_unset`과 다릅니다.

    `True`이면 응답에서 기본값을 생략합니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#use-the-response_model_exclude_unset-parameter)를 참고하세요.

- **`response_model_exclude_none`** (`bool`) (기본값: `False`)

    응답 데이터에서 `None`으로 설정된 필드를 제외할지 정의하기 위해 Pydantic에 전달하는 구성입니다.

    `response_model_exclude_unset`이나 `response_model_exclude_defaults`보다 훨씬 단순합니다(덜 똑똑합니다). 이것 대신 그 둘 중 하나를 사용하는 편이 좋을 것입니다. 그 둘은 의미가 있을 때 `None` 값을 반환할 수 있게 해 주기 때문입니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#response_model_exclude_none)를 참고하세요.

- **`include_in_schema`** (`bool`) (기본값: `True`)

    이 *경로 처리*를 생성된 OpenAPI 스키마에 포함합니다.

    생성된 OpenAPI에 영향을 줍니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [쿼리 매개변수와 문자열 검증에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/query-params-str-validations/#exclude-parameters-from-openapi)를 참고하세요.

- **`response_class`** (`type[Response]`) (기본값: `Default(JSONResponse)`)

    이 *경로 처리*에 사용할 응답 클래스입니다.

    응답을 직접 반환하면 사용되지 않습니다.

    자세한 내용은 [사용자 정의 응답 - HTML, Stream, 파일, 기타에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/custom-response/#redirectresponse)를 참고하세요.

- **`name`** (`str | None`) (기본값: `None`)

    이 *경로 처리*의 이름입니다. 내부에서만 사용합니다.

- **`callbacks`** (`list[BaseRoute] | None`) (기본값: `None`)

    OpenAPI 콜백으로 사용할 *경로 처리*의 리스트입니다.

    OpenAPI 문서화만을 위한 것이며, 콜백이 직접 사용되지는 않습니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [OpenAPI 콜백에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/openapi-callbacks/)를 참고하세요.

- **`openapi_extra`** (`dict[str, Any] | None`) (기본값: `None`)

    이 *경로 처리*의 OpenAPI 스키마에 포함할 추가 메타데이터입니다.

    자세한 내용은 [경로 처리 고급 구성에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/path-operation-advanced-configuration/#custom-openapi-path-operation-schema)를 참고하세요.

- **`generate_unique_id_function`** (`Callable[[APIRoute], str]`) (기본값: `Default(generate_unique_id)`)

    생성된 OpenAPI에 표시되는 *경로 처리*의 고유 ID를 생성하는 데 사용할 함수를 사용자 정의합니다.

    API의 클라이언트나 SDK를 자동으로 생성할 때 특히 유용합니다.

    자세한 내용은 [클라이언트를 생성하는 방법에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/generate-clients/#custom-generate-unique-id-function)를 참고하세요.

- **`max_body_size`** (`int | None`) (기본값: `None`)

    파일과 multipart 오버헤드를 포함한 HTTP 요청 본문의 최대 전체 크기(바이트)입니다.

    더 구체적으로 설정한 제한은 이를 감싸는 기본값을 재정의합니다. `None`은 그 기본값을 상속하며, 설정된 제한이 없으면 본문 크기를 제한하지 않습니다. `0`은 빈 본문만 허용합니다.

    자세한 내용은 [요청 본문 크기 제한에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/request-body-limits/)를 참고하세요.

- **`form_limits`** (`_FormLimits | None`) (기본값: `None`)

    자동 폼 파싱의 제한입니다. `max_fields`와 `max_files`로 필드와 파일의 개수를, `max_part_size`로 텍스트 필드의 크기(바이트)를 설정합니다. 생략한 각 설정은 기본값을 상속합니다.

[`fastapi/routing.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/routing.py#L4073-L4479)의 소스 코드

<a id="fastapi.routing.APIRouter.post"></a>

### `post` {#fastapi.APIRouter.post}

```python
post(
    path,
    *,
    response_model=Default(None),
    status_code=None,
    tags=None,
    dependencies=None,
    summary=None,
    description=None,
    response_description='Successful Response',
    responses=None,
    deprecated=None,
    operation_id=None,
    response_model_include=None,
    response_model_exclude=None,
    response_model_by_alias=True,
    response_model_exclude_unset=False,
    response_model_exclude_defaults=False,
    response_model_exclude_none=False,
    include_in_schema=True,
    response_class=Default(JSONResponse),
    name=None,
    callbacks=None,
    openapi_extra=None,
    generate_unique_id_function=Default(generate_unique_id),
    max_body_size=None,
    form_limits=None,
)
```

HTTP POST 작업을 사용하는 *경로 처리*를 추가합니다.

##### 예제

```python
from fastapi import APIRouter, FastAPI
from pydantic import BaseModel

class Item(BaseModel):
    name: str
    description: str | None = None

app = FastAPI()
router = APIRouter()

@router.post("/items/")
def create_item(item: Item):
    return {"message": "Item created"}

app.include_router(router)
```

**매개변수:**

- **`path`** (`str`)

    이 *경로 처리*에 사용할 URL 경로입니다.

    예를 들어 `http://example.com/items`에서 경로는 `/items`입니다.

- **`response_model`** (`Any`) (기본값: `Default(None)`)

    응답에 사용할 타입입니다.

    유효한 Pydantic *필드* 타입이면 무엇이든 될 수 있습니다. 따라서 꼭 Pydantic 모델일 필요는 없으며 `list`, `dict` 등 다른 것일 수도 있습니다.

    다음 용도로 사용됩니다.

    * 문서화: 생성된 OpenAPI(그리고 `/docs`의 UI)가 이를 응답(JSON 스키마)으로 표시합니다.
    * 직렬화: 임의의 객체를 반환할 수 있으며, `response_model`을 사용하여 그 객체를 해당하는 JSON으로 직렬화합니다.
    * 필터링: 클라이언트로 전송되는 JSON에는 `response_model`에 정의된 데이터(필드)만 포함됩니다. `password` 어트리뷰트가 있는 객체를 반환했지만 `response_model`에 그 필드가 없으면, 클라이언트로 전송되는 JSON에는 그 `password`가 포함되지 않습니다.
    * 검증: 무엇을 반환하든 `response_model`로 직렬화하며, 해당하는 JSON을 생성하는 데 필요하면 데이터를 변환합니다. 하지만 반환한 객체의 데이터가 유효하지 않다면 클라이언트와의 계약을 위반했다는 뜻이므로 API 개발자의 오류입니다. 따라서 FastAPI는 오류를 발생시키고 500 오류 코드(Internal Server Error)를 반환합니다.

    자세한 내용은 [응답 모델에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/)를 참고하세요.

- **`status_code`** (`int | None`) (기본값: `None`)

    응답에 사용할 기본 상태 코드입니다.

    응답을 직접 반환하여 상태 코드를 재정의할 수 있습니다.

    자세한 내용은 [응답 상태 코드에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-status-code/)를 참고하세요.

- **`tags`** (`list[str | Enum] | None`) (기본값: `None`)

    *경로 처리*에 적용할 태그의 리스트입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [경로 처리 설정에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/#tags)를 참고하세요.

- **`dependencies`** (`Sequence[params.Dependency] | None`) (기본값: `None`)

    이 *경로 처리*의 의존성 리스트입니다. `Depends()` 또는 `Annotated[T, Depends(dependency_function)]`으로 선언합니다.

    자세한 내용은 [경로 처리 데코레이터에서의 의존성에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/dependencies/dependencies-in-path-operation-decorators/)를 참고하세요.

- **`summary`** (`str | None`) (기본값: `None`)

    *경로 처리*의 요약입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [경로 처리 설정에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/)를 참고하세요.

- **`description`** (`str | None`) (기본값: `None`)

    *경로 처리*의 설명입니다.

    제공하지 않으면 *경로 처리 함수*의 docstring에서 자동으로 추출합니다.

    Markdown을 포함할 수 있습니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [경로 처리 설정에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/)를 참고하세요.

- **`response_description`** (`str`) (기본값: `'Successful Response'`)

    기본 응답의 설명입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

- **`responses`** (`dict[int | str, dict[str, Any]] | None`) (기본값: `None`)

    이 *경로 처리*가 반환할 수 있는 추가 응답입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

- **`deprecated`** (`bool | None`) (기본값: `None`)

    이 *경로 처리*를 사용 중단으로 표시합니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

- **`operation_id`** (`str | None`) (기본값: `None`)

    이 *경로 처리*에서 사용할 커스텀 operation ID입니다.

    기본적으로 자동으로 생성됩니다.

    커스텀 operation ID를 제공하는 경우 전체 API에서 고유한지 확인해야 합니다.

    `FastAPI` 클래스의 `generate_unique_id_function` 매개변수로 operation ID 생성을 사용자 정의할 수 있습니다.

    자세한 내용은 [클라이언트를 생성하는 방법에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/generate-clients/#custom-generate-unique-id-function)를 참고하세요.

- **`response_model_include`** (`IncEx | None`) (기본값: `None`)

    응답 데이터에 특정 필드만 포함하도록 Pydantic에 전달하는 구성입니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#response_model_include-and-response_model_exclude)를 참고하세요.

- **`response_model_exclude`** (`IncEx | None`) (기본값: `None`)

    응답 데이터에서 특정 필드를 제외하도록 Pydantic에 전달하는 구성입니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#response_model_include-and-response_model_exclude)를 참고하세요.

- **`response_model_by_alias`** (`bool`) (기본값: `True`)

    별칭을 사용할 때 응답 모델을 별칭으로 직렬화할지 정의하기 위해 Pydantic에 전달하는 구성입니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#response_model_include-and-response_model_exclude)를 참고하세요.

- **`response_model_exclude_unset`** (`bool`) (기본값: `False`)

    설정되지 않아 기본값을 가지는 필드를 포함하여 응답 데이터에 모든 필드가 있어야 하는지 정의하기 위해 Pydantic에 전달하는 구성입니다. 필드를 설정했다면 그 값이 기본값과 같더라도 응답에 포함된다는 점에서 `response_model_exclude_defaults`와 다릅니다.

    `True`이면 응답에서 기본값을 생략합니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#use-the-response_model_exclude_unset-parameter)를 참고하세요.

- **`response_model_exclude_defaults`** (`bool`) (기본값: `False`)

    기본값과 같은 값을 가지는 필드를 포함하여 응답 데이터에 모든 필드가 있어야 하는지 정의하기 위해 Pydantic에 전달하는 구성입니다. 필드를 설정했더라도 기본값과 같은 값이면 응답에서 제외된다는 점에서 `response_model_exclude_unset`과 다릅니다.

    `True`이면 응답에서 기본값을 생략합니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#use-the-response_model_exclude_unset-parameter)를 참고하세요.

- **`response_model_exclude_none`** (`bool`) (기본값: `False`)

    응답 데이터에서 `None`으로 설정된 필드를 제외할지 정의하기 위해 Pydantic에 전달하는 구성입니다.

    `response_model_exclude_unset`이나 `response_model_exclude_defaults`보다 훨씬 단순합니다(덜 똑똑합니다). 이것 대신 그 둘 중 하나를 사용하는 편이 좋을 것입니다. 그 둘은 의미가 있을 때 `None` 값을 반환할 수 있게 해 주기 때문입니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#response_model_exclude_none)를 참고하세요.

- **`include_in_schema`** (`bool`) (기본값: `True`)

    이 *경로 처리*를 생성된 OpenAPI 스키마에 포함합니다.

    생성된 OpenAPI에 영향을 줍니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [쿼리 매개변수와 문자열 검증에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/query-params-str-validations/#exclude-parameters-from-openapi)를 참고하세요.

- **`response_class`** (`type[Response]`) (기본값: `Default(JSONResponse)`)

    이 *경로 처리*에 사용할 응답 클래스입니다.

    응답을 직접 반환하면 사용되지 않습니다.

    자세한 내용은 [사용자 정의 응답 - HTML, Stream, 파일, 기타에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/custom-response/#redirectresponse)를 참고하세요.

- **`name`** (`str | None`) (기본값: `None`)

    이 *경로 처리*의 이름입니다. 내부에서만 사용합니다.

- **`callbacks`** (`list[BaseRoute] | None`) (기본값: `None`)

    OpenAPI 콜백으로 사용할 *경로 처리*의 리스트입니다.

    OpenAPI 문서화만을 위한 것이며, 콜백이 직접 사용되지는 않습니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [OpenAPI 콜백에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/openapi-callbacks/)를 참고하세요.

- **`openapi_extra`** (`dict[str, Any] | None`) (기본값: `None`)

    이 *경로 처리*의 OpenAPI 스키마에 포함할 추가 메타데이터입니다.

    자세한 내용은 [경로 처리 고급 구성에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/path-operation-advanced-configuration/#custom-openapi-path-operation-schema)를 참고하세요.

- **`generate_unique_id_function`** (`Callable[[APIRoute], str]`) (기본값: `Default(generate_unique_id)`)

    생성된 OpenAPI에 표시되는 *경로 처리*의 고유 ID를 생성하는 데 사용할 함수를 사용자 정의합니다.

    API의 클라이언트나 SDK를 자동으로 생성할 때 특히 유용합니다.

    자세한 내용은 [클라이언트를 생성하는 방법에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/generate-clients/#custom-generate-unique-id-function)를 참고하세요.

- **`max_body_size`** (`int | None`) (기본값: `None`)

    파일과 multipart 오버헤드를 포함한 HTTP 요청 본문의 최대 전체 크기(바이트)입니다.

    더 구체적으로 설정한 제한은 이를 감싸는 기본값을 재정의합니다. `None`은 그 기본값을 상속하며, 설정된 제한이 없으면 본문 크기를 제한하지 않습니다. `0`은 빈 본문만 허용합니다.

    자세한 내용은 [요청 본문 크기 제한에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/request-body-limits/)를 참고하세요.

- **`form_limits`** (`_FormLimits | None`) (기본값: `None`)

    자동 폼 파싱의 제한입니다. `max_fields`와 `max_files`로 필드와 파일의 개수를, `max_part_size`로 텍스트 필드의 크기(바이트)를 설정합니다. 생략한 각 설정은 기본값을 상속합니다.

[`fastapi/routing.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/routing.py#L4481-L4887)의 소스 코드

<a id="fastapi.routing.APIRouter.delete"></a>

### `delete` {#fastapi.APIRouter.delete}

```python
delete(
    path,
    *,
    response_model=Default(None),
    status_code=None,
    tags=None,
    dependencies=None,
    summary=None,
    description=None,
    response_description='Successful Response',
    responses=None,
    deprecated=None,
    operation_id=None,
    response_model_include=None,
    response_model_exclude=None,
    response_model_by_alias=True,
    response_model_exclude_unset=False,
    response_model_exclude_defaults=False,
    response_model_exclude_none=False,
    include_in_schema=True,
    response_class=Default(JSONResponse),
    name=None,
    callbacks=None,
    openapi_extra=None,
    generate_unique_id_function=Default(generate_unique_id),
    max_body_size=None,
    form_limits=None,
)
```

HTTP DELETE 작업을 사용하는 *경로 처리*를 추가합니다.

##### 예제

```python
from fastapi import APIRouter, FastAPI

app = FastAPI()
router = APIRouter()

@router.delete("/items/{item_id}")
def delete_item(item_id: str):
    return {"message": "Item deleted"}

app.include_router(router)
```

**매개변수:**

- **`path`** (`str`)

    이 *경로 처리*에 사용할 URL 경로입니다.

    예를 들어 `http://example.com/items`에서 경로는 `/items`입니다.

- **`response_model`** (`Any`) (기본값: `Default(None)`)

    응답에 사용할 타입입니다.

    유효한 Pydantic *필드* 타입이면 무엇이든 될 수 있습니다. 따라서 꼭 Pydantic 모델일 필요는 없으며 `list`, `dict` 등 다른 것일 수도 있습니다.

    다음 용도로 사용됩니다.

    * 문서화: 생성된 OpenAPI(그리고 `/docs`의 UI)가 이를 응답(JSON 스키마)으로 표시합니다.
    * 직렬화: 임의의 객체를 반환할 수 있으며, `response_model`을 사용하여 그 객체를 해당하는 JSON으로 직렬화합니다.
    * 필터링: 클라이언트로 전송되는 JSON에는 `response_model`에 정의된 데이터(필드)만 포함됩니다. `password` 어트리뷰트가 있는 객체를 반환했지만 `response_model`에 그 필드가 없으면, 클라이언트로 전송되는 JSON에는 그 `password`가 포함되지 않습니다.
    * 검증: 무엇을 반환하든 `response_model`로 직렬화하며, 해당하는 JSON을 생성하는 데 필요하면 데이터를 변환합니다. 하지만 반환한 객체의 데이터가 유효하지 않다면 클라이언트와의 계약을 위반했다는 뜻이므로 API 개발자의 오류입니다. 따라서 FastAPI는 오류를 발생시키고 500 오류 코드(Internal Server Error)를 반환합니다.

    자세한 내용은 [응답 모델에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/)를 참고하세요.

- **`status_code`** (`int | None`) (기본값: `None`)

    응답에 사용할 기본 상태 코드입니다.

    응답을 직접 반환하여 상태 코드를 재정의할 수 있습니다.

    자세한 내용은 [응답 상태 코드에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-status-code/)를 참고하세요.

- **`tags`** (`list[str | Enum] | None`) (기본값: `None`)

    *경로 처리*에 적용할 태그의 리스트입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [경로 처리 설정에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/#tags)를 참고하세요.

- **`dependencies`** (`Sequence[params.Dependency] | None`) (기본값: `None`)

    이 *경로 처리*의 의존성 리스트입니다. `Depends()` 또는 `Annotated[T, Depends(dependency_function)]`으로 선언합니다.

    자세한 내용은 [경로 처리 데코레이터에서의 의존성에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/dependencies/dependencies-in-path-operation-decorators/)를 참고하세요.

- **`summary`** (`str | None`) (기본값: `None`)

    *경로 처리*의 요약입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [경로 처리 설정에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/)를 참고하세요.

- **`description`** (`str | None`) (기본값: `None`)

    *경로 처리*의 설명입니다.

    제공하지 않으면 *경로 처리 함수*의 docstring에서 자동으로 추출합니다.

    Markdown을 포함할 수 있습니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [경로 처리 설정에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/)를 참고하세요.

- **`response_description`** (`str`) (기본값: `'Successful Response'`)

    기본 응답의 설명입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

- **`responses`** (`dict[int | str, dict[str, Any]] | None`) (기본값: `None`)

    이 *경로 처리*가 반환할 수 있는 추가 응답입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

- **`deprecated`** (`bool | None`) (기본값: `None`)

    이 *경로 처리*를 사용 중단으로 표시합니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

- **`operation_id`** (`str | None`) (기본값: `None`)

    이 *경로 처리*에서 사용할 커스텀 operation ID입니다.

    기본적으로 자동으로 생성됩니다.

    커스텀 operation ID를 제공하는 경우 전체 API에서 고유한지 확인해야 합니다.

    `FastAPI` 클래스의 `generate_unique_id_function` 매개변수로 operation ID 생성을 사용자 정의할 수 있습니다.

    자세한 내용은 [클라이언트를 생성하는 방법에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/generate-clients/#custom-generate-unique-id-function)를 참고하세요.

- **`response_model_include`** (`IncEx | None`) (기본값: `None`)

    응답 데이터에 특정 필드만 포함하도록 Pydantic에 전달하는 구성입니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#response_model_include-and-response_model_exclude)를 참고하세요.

- **`response_model_exclude`** (`IncEx | None`) (기본값: `None`)

    응답 데이터에서 특정 필드를 제외하도록 Pydantic에 전달하는 구성입니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#response_model_include-and-response_model_exclude)를 참고하세요.

- **`response_model_by_alias`** (`bool`) (기본값: `True`)

    별칭을 사용할 때 응답 모델을 별칭으로 직렬화할지 정의하기 위해 Pydantic에 전달하는 구성입니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#response_model_include-and-response_model_exclude)를 참고하세요.

- **`response_model_exclude_unset`** (`bool`) (기본값: `False`)

    설정되지 않아 기본값을 가지는 필드를 포함하여 응답 데이터에 모든 필드가 있어야 하는지 정의하기 위해 Pydantic에 전달하는 구성입니다. 필드를 설정했다면 그 값이 기본값과 같더라도 응답에 포함된다는 점에서 `response_model_exclude_defaults`와 다릅니다.

    `True`이면 응답에서 기본값을 생략합니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#use-the-response_model_exclude_unset-parameter)를 참고하세요.

- **`response_model_exclude_defaults`** (`bool`) (기본값: `False`)

    기본값과 같은 값을 가지는 필드를 포함하여 응답 데이터에 모든 필드가 있어야 하는지 정의하기 위해 Pydantic에 전달하는 구성입니다. 필드를 설정했더라도 기본값과 같은 값이면 응답에서 제외된다는 점에서 `response_model_exclude_unset`과 다릅니다.

    `True`이면 응답에서 기본값을 생략합니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#use-the-response_model_exclude_unset-parameter)를 참고하세요.

- **`response_model_exclude_none`** (`bool`) (기본값: `False`)

    응답 데이터에서 `None`으로 설정된 필드를 제외할지 정의하기 위해 Pydantic에 전달하는 구성입니다.

    `response_model_exclude_unset`이나 `response_model_exclude_defaults`보다 훨씬 단순합니다(덜 똑똑합니다). 이것 대신 그 둘 중 하나를 사용하는 편이 좋을 것입니다. 그 둘은 의미가 있을 때 `None` 값을 반환할 수 있게 해 주기 때문입니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#response_model_exclude_none)를 참고하세요.

- **`include_in_schema`** (`bool`) (기본값: `True`)

    이 *경로 처리*를 생성된 OpenAPI 스키마에 포함합니다.

    생성된 OpenAPI에 영향을 줍니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [쿼리 매개변수와 문자열 검증에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/query-params-str-validations/#exclude-parameters-from-openapi)를 참고하세요.

- **`response_class`** (`type[Response]`) (기본값: `Default(JSONResponse)`)

    이 *경로 처리*에 사용할 응답 클래스입니다.

    응답을 직접 반환하면 사용되지 않습니다.

    자세한 내용은 [사용자 정의 응답 - HTML, Stream, 파일, 기타에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/custom-response/#redirectresponse)를 참고하세요.

- **`name`** (`str | None`) (기본값: `None`)

    이 *경로 처리*의 이름입니다. 내부에서만 사용합니다.

- **`callbacks`** (`list[BaseRoute] | None`) (기본값: `None`)

    OpenAPI 콜백으로 사용할 *경로 처리*의 리스트입니다.

    OpenAPI 문서화만을 위한 것이며, 콜백이 직접 사용되지는 않습니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [OpenAPI 콜백에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/openapi-callbacks/)를 참고하세요.

- **`openapi_extra`** (`dict[str, Any] | None`) (기본값: `None`)

    이 *경로 처리*의 OpenAPI 스키마에 포함할 추가 메타데이터입니다.

    자세한 내용은 [경로 처리 고급 구성에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/path-operation-advanced-configuration/#custom-openapi-path-operation-schema)를 참고하세요.

- **`generate_unique_id_function`** (`Callable[[APIRoute], str]`) (기본값: `Default(generate_unique_id)`)

    생성된 OpenAPI에 표시되는 *경로 처리*의 고유 ID를 생성하는 데 사용할 함수를 사용자 정의합니다.

    API의 클라이언트나 SDK를 자동으로 생성할 때 특히 유용합니다.

    자세한 내용은 [클라이언트를 생성하는 방법에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/generate-clients/#custom-generate-unique-id-function)를 참고하세요.

- **`max_body_size`** (`int | None`) (기본값: `None`)

    파일과 multipart 오버헤드를 포함한 HTTP 요청 본문의 최대 전체 크기(바이트)입니다.

    더 구체적으로 설정한 제한은 이를 감싸는 기본값을 재정의합니다. `None`은 그 기본값을 상속하며, 설정된 제한이 없으면 본문 크기를 제한하지 않습니다. `0`은 빈 본문만 허용합니다.

    자세한 내용은 [요청 본문 크기 제한에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/request-body-limits/)를 참고하세요.

- **`form_limits`** (`_FormLimits | None`) (기본값: `None`)

    자동 폼 파싱의 제한입니다. `max_fields`와 `max_files`로 필드와 파일의 개수를, `max_part_size`로 텍스트 필드의 크기(바이트)를 설정합니다. 생략한 각 설정은 기본값을 상속합니다.

[`fastapi/routing.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/routing.py#L4889-L5290)의 소스 코드

<a id="fastapi.routing.APIRouter.options"></a>

### `options` {#fastapi.APIRouter.options}

```python
options(
    path,
    *,
    response_model=Default(None),
    status_code=None,
    tags=None,
    dependencies=None,
    summary=None,
    description=None,
    response_description='Successful Response',
    responses=None,
    deprecated=None,
    operation_id=None,
    response_model_include=None,
    response_model_exclude=None,
    response_model_by_alias=True,
    response_model_exclude_unset=False,
    response_model_exclude_defaults=False,
    response_model_exclude_none=False,
    include_in_schema=True,
    response_class=Default(JSONResponse),
    name=None,
    callbacks=None,
    openapi_extra=None,
    generate_unique_id_function=Default(generate_unique_id),
    max_body_size=None,
    form_limits=None,
)
```

HTTP OPTIONS 작업을 사용하는 *경로 처리*를 추가합니다.

##### 예제

```python
from fastapi import APIRouter, FastAPI

app = FastAPI()
router = APIRouter()

@router.options("/items/")
def get_item_options():
    return {"additions": ["Aji", "Guacamole"]}

app.include_router(router)
```

**매개변수:**

- **`path`** (`str`)

    이 *경로 처리*에 사용할 URL 경로입니다.

    예를 들어 `http://example.com/items`에서 경로는 `/items`입니다.

- **`response_model`** (`Any`) (기본값: `Default(None)`)

    응답에 사용할 타입입니다.

    유효한 Pydantic *필드* 타입이면 무엇이든 될 수 있습니다. 따라서 꼭 Pydantic 모델일 필요는 없으며 `list`, `dict` 등 다른 것일 수도 있습니다.

    다음 용도로 사용됩니다.

    * 문서화: 생성된 OpenAPI(그리고 `/docs`의 UI)가 이를 응답(JSON 스키마)으로 표시합니다.
    * 직렬화: 임의의 객체를 반환할 수 있으며, `response_model`을 사용하여 그 객체를 해당하는 JSON으로 직렬화합니다.
    * 필터링: 클라이언트로 전송되는 JSON에는 `response_model`에 정의된 데이터(필드)만 포함됩니다. `password` 어트리뷰트가 있는 객체를 반환했지만 `response_model`에 그 필드가 없으면, 클라이언트로 전송되는 JSON에는 그 `password`가 포함되지 않습니다.
    * 검증: 무엇을 반환하든 `response_model`로 직렬화하며, 해당하는 JSON을 생성하는 데 필요하면 데이터를 변환합니다. 하지만 반환한 객체의 데이터가 유효하지 않다면 클라이언트와의 계약을 위반했다는 뜻이므로 API 개발자의 오류입니다. 따라서 FastAPI는 오류를 발생시키고 500 오류 코드(Internal Server Error)를 반환합니다.

    자세한 내용은 [응답 모델에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/)를 참고하세요.

- **`status_code`** (`int | None`) (기본값: `None`)

    응답에 사용할 기본 상태 코드입니다.

    응답을 직접 반환하여 상태 코드를 재정의할 수 있습니다.

    자세한 내용은 [응답 상태 코드에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-status-code/)를 참고하세요.

- **`tags`** (`list[str | Enum] | None`) (기본값: `None`)

    *경로 처리*에 적용할 태그의 리스트입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [경로 처리 설정에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/#tags)를 참고하세요.

- **`dependencies`** (`Sequence[params.Dependency] | None`) (기본값: `None`)

    이 *경로 처리*의 의존성 리스트입니다. `Depends()` 또는 `Annotated[T, Depends(dependency_function)]`으로 선언합니다.

    자세한 내용은 [경로 처리 데코레이터에서의 의존성에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/dependencies/dependencies-in-path-operation-decorators/)를 참고하세요.

- **`summary`** (`str | None`) (기본값: `None`)

    *경로 처리*의 요약입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [경로 처리 설정에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/)를 참고하세요.

- **`description`** (`str | None`) (기본값: `None`)

    *경로 처리*의 설명입니다.

    제공하지 않으면 *경로 처리 함수*의 docstring에서 자동으로 추출합니다.

    Markdown을 포함할 수 있습니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [경로 처리 설정에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/)를 참고하세요.

- **`response_description`** (`str`) (기본값: `'Successful Response'`)

    기본 응답의 설명입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

- **`responses`** (`dict[int | str, dict[str, Any]] | None`) (기본값: `None`)

    이 *경로 처리*가 반환할 수 있는 추가 응답입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

- **`deprecated`** (`bool | None`) (기본값: `None`)

    이 *경로 처리*를 사용 중단으로 표시합니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

- **`operation_id`** (`str | None`) (기본값: `None`)

    이 *경로 처리*에서 사용할 커스텀 operation ID입니다.

    기본적으로 자동으로 생성됩니다.

    커스텀 operation ID를 제공하는 경우 전체 API에서 고유한지 확인해야 합니다.

    `FastAPI` 클래스의 `generate_unique_id_function` 매개변수로 operation ID 생성을 사용자 정의할 수 있습니다.

    자세한 내용은 [클라이언트를 생성하는 방법에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/generate-clients/#custom-generate-unique-id-function)를 참고하세요.

- **`response_model_include`** (`IncEx | None`) (기본값: `None`)

    응답 데이터에 특정 필드만 포함하도록 Pydantic에 전달하는 구성입니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#response_model_include-and-response_model_exclude)를 참고하세요.

- **`response_model_exclude`** (`IncEx | None`) (기본값: `None`)

    응답 데이터에서 특정 필드를 제외하도록 Pydantic에 전달하는 구성입니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#response_model_include-and-response_model_exclude)를 참고하세요.

- **`response_model_by_alias`** (`bool`) (기본값: `True`)

    별칭을 사용할 때 응답 모델을 별칭으로 직렬화할지 정의하기 위해 Pydantic에 전달하는 구성입니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#response_model_include-and-response_model_exclude)를 참고하세요.

- **`response_model_exclude_unset`** (`bool`) (기본값: `False`)

    설정되지 않아 기본값을 가지는 필드를 포함하여 응답 데이터에 모든 필드가 있어야 하는지 정의하기 위해 Pydantic에 전달하는 구성입니다. 필드를 설정했다면 그 값이 기본값과 같더라도 응답에 포함된다는 점에서 `response_model_exclude_defaults`와 다릅니다.

    `True`이면 응답에서 기본값을 생략합니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#use-the-response_model_exclude_unset-parameter)를 참고하세요.

- **`response_model_exclude_defaults`** (`bool`) (기본값: `False`)

    기본값과 같은 값을 가지는 필드를 포함하여 응답 데이터에 모든 필드가 있어야 하는지 정의하기 위해 Pydantic에 전달하는 구성입니다. 필드를 설정했더라도 기본값과 같은 값이면 응답에서 제외된다는 점에서 `response_model_exclude_unset`과 다릅니다.

    `True`이면 응답에서 기본값을 생략합니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#use-the-response_model_exclude_unset-parameter)를 참고하세요.

- **`response_model_exclude_none`** (`bool`) (기본값: `False`)

    응답 데이터에서 `None`으로 설정된 필드를 제외할지 정의하기 위해 Pydantic에 전달하는 구성입니다.

    `response_model_exclude_unset`이나 `response_model_exclude_defaults`보다 훨씬 단순합니다(덜 똑똑합니다). 이것 대신 그 둘 중 하나를 사용하는 편이 좋을 것입니다. 그 둘은 의미가 있을 때 `None` 값을 반환할 수 있게 해 주기 때문입니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#response_model_exclude_none)를 참고하세요.

- **`include_in_schema`** (`bool`) (기본값: `True`)

    이 *경로 처리*를 생성된 OpenAPI 스키마에 포함합니다.

    생성된 OpenAPI에 영향을 줍니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [쿼리 매개변수와 문자열 검증에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/query-params-str-validations/#exclude-parameters-from-openapi)를 참고하세요.

- **`response_class`** (`type[Response]`) (기본값: `Default(JSONResponse)`)

    이 *경로 처리*에 사용할 응답 클래스입니다.

    응답을 직접 반환하면 사용되지 않습니다.

    자세한 내용은 [사용자 정의 응답 - HTML, Stream, 파일, 기타에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/custom-response/#redirectresponse)를 참고하세요.

- **`name`** (`str | None`) (기본값: `None`)

    이 *경로 처리*의 이름입니다. 내부에서만 사용합니다.

- **`callbacks`** (`list[BaseRoute] | None`) (기본값: `None`)

    OpenAPI 콜백으로 사용할 *경로 처리*의 리스트입니다.

    OpenAPI 문서화만을 위한 것이며, 콜백이 직접 사용되지는 않습니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [OpenAPI 콜백에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/openapi-callbacks/)를 참고하세요.

- **`openapi_extra`** (`dict[str, Any] | None`) (기본값: `None`)

    이 *경로 처리*의 OpenAPI 스키마에 포함할 추가 메타데이터입니다.

    자세한 내용은 [경로 처리 고급 구성에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/path-operation-advanced-configuration/#custom-openapi-path-operation-schema)를 참고하세요.

- **`generate_unique_id_function`** (`Callable[[APIRoute], str]`) (기본값: `Default(generate_unique_id)`)

    생성된 OpenAPI에 표시되는 *경로 처리*의 고유 ID를 생성하는 데 사용할 함수를 사용자 정의합니다.

    API의 클라이언트나 SDK를 자동으로 생성할 때 특히 유용합니다.

    자세한 내용은 [클라이언트를 생성하는 방법에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/generate-clients/#custom-generate-unique-id-function)를 참고하세요.

- **`max_body_size`** (`int | None`) (기본값: `None`)

    파일과 multipart 오버헤드를 포함한 HTTP 요청 본문의 최대 전체 크기(바이트)입니다.

    더 구체적으로 설정한 제한은 이를 감싸는 기본값을 재정의합니다. `None`은 그 기본값을 상속하며, 설정된 제한이 없으면 본문 크기를 제한하지 않습니다. `0`은 빈 본문만 허용합니다.

    자세한 내용은 [요청 본문 크기 제한에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/request-body-limits/)를 참고하세요.

- **`form_limits`** (`_FormLimits | None`) (기본값: `None`)

    자동 폼 파싱의 제한입니다. `max_fields`와 `max_files`로 필드와 파일의 개수를, `max_part_size`로 텍스트 필드의 크기(바이트)를 설정합니다. 생략한 각 설정은 기본값을 상속합니다.

[`fastapi/routing.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/routing.py#L5292-L5693)의 소스 코드

<a id="fastapi.routing.APIRouter.head"></a>

### `head` {#fastapi.APIRouter.head}

```python
head(
    path,
    *,
    response_model=Default(None),
    status_code=None,
    tags=None,
    dependencies=None,
    summary=None,
    description=None,
    response_description='Successful Response',
    responses=None,
    deprecated=None,
    operation_id=None,
    response_model_include=None,
    response_model_exclude=None,
    response_model_by_alias=True,
    response_model_exclude_unset=False,
    response_model_exclude_defaults=False,
    response_model_exclude_none=False,
    include_in_schema=True,
    response_class=Default(JSONResponse),
    name=None,
    callbacks=None,
    openapi_extra=None,
    generate_unique_id_function=Default(generate_unique_id),
    max_body_size=None,
    form_limits=None,
)
```

HTTP HEAD 작업을 사용하는 *경로 처리*를 추가합니다.

##### 예제

```python
from fastapi import APIRouter, FastAPI
from pydantic import BaseModel

class Item(BaseModel):
    name: str
    description: str | None = None

app = FastAPI()
router = APIRouter()

@router.head("/items/", status_code=204)
def get_items_headers(response: Response):
    response.headers["X-Cat-Dog"] = "Alone in the world"

app.include_router(router)
```

**매개변수:**

- **`path`** (`str`)

    이 *경로 처리*에 사용할 URL 경로입니다.

    예를 들어 `http://example.com/items`에서 경로는 `/items`입니다.

- **`response_model`** (`Any`) (기본값: `Default(None)`)

    응답에 사용할 타입입니다.

    유효한 Pydantic *필드* 타입이면 무엇이든 될 수 있습니다. 따라서 꼭 Pydantic 모델일 필요는 없으며 `list`, `dict` 등 다른 것일 수도 있습니다.

    다음 용도로 사용됩니다.

    * 문서화: 생성된 OpenAPI(그리고 `/docs`의 UI)가 이를 응답(JSON 스키마)으로 표시합니다.
    * 직렬화: 임의의 객체를 반환할 수 있으며, `response_model`을 사용하여 그 객체를 해당하는 JSON으로 직렬화합니다.
    * 필터링: 클라이언트로 전송되는 JSON에는 `response_model`에 정의된 데이터(필드)만 포함됩니다. `password` 어트리뷰트가 있는 객체를 반환했지만 `response_model`에 그 필드가 없으면, 클라이언트로 전송되는 JSON에는 그 `password`가 포함되지 않습니다.
    * 검증: 무엇을 반환하든 `response_model`로 직렬화하며, 해당하는 JSON을 생성하는 데 필요하면 데이터를 변환합니다. 하지만 반환한 객체의 데이터가 유효하지 않다면 클라이언트와의 계약을 위반했다는 뜻이므로 API 개발자의 오류입니다. 따라서 FastAPI는 오류를 발생시키고 500 오류 코드(Internal Server Error)를 반환합니다.

    자세한 내용은 [응답 모델에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/)를 참고하세요.

- **`status_code`** (`int | None`) (기본값: `None`)

    응답에 사용할 기본 상태 코드입니다.

    응답을 직접 반환하여 상태 코드를 재정의할 수 있습니다.

    자세한 내용은 [응답 상태 코드에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-status-code/)를 참고하세요.

- **`tags`** (`list[str | Enum] | None`) (기본값: `None`)

    *경로 처리*에 적용할 태그의 리스트입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [경로 처리 설정에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/#tags)를 참고하세요.

- **`dependencies`** (`Sequence[params.Dependency] | None`) (기본값: `None`)

    이 *경로 처리*의 의존성 리스트입니다. `Depends()` 또는 `Annotated[T, Depends(dependency_function)]`으로 선언합니다.

    자세한 내용은 [경로 처리 데코레이터에서의 의존성에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/dependencies/dependencies-in-path-operation-decorators/)를 참고하세요.

- **`summary`** (`str | None`) (기본값: `None`)

    *경로 처리*의 요약입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [경로 처리 설정에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/)를 참고하세요.

- **`description`** (`str | None`) (기본값: `None`)

    *경로 처리*의 설명입니다.

    제공하지 않으면 *경로 처리 함수*의 docstring에서 자동으로 추출합니다.

    Markdown을 포함할 수 있습니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [경로 처리 설정에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/)를 참고하세요.

- **`response_description`** (`str`) (기본값: `'Successful Response'`)

    기본 응답의 설명입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

- **`responses`** (`dict[int | str, dict[str, Any]] | None`) (기본값: `None`)

    이 *경로 처리*가 반환할 수 있는 추가 응답입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

- **`deprecated`** (`bool | None`) (기본값: `None`)

    이 *경로 처리*를 사용 중단으로 표시합니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

- **`operation_id`** (`str | None`) (기본값: `None`)

    이 *경로 처리*에서 사용할 커스텀 operation ID입니다.

    기본적으로 자동으로 생성됩니다.

    커스텀 operation ID를 제공하는 경우 전체 API에서 고유한지 확인해야 합니다.

    `FastAPI` 클래스의 `generate_unique_id_function` 매개변수로 operation ID 생성을 사용자 정의할 수 있습니다.

    자세한 내용은 [클라이언트를 생성하는 방법에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/generate-clients/#custom-generate-unique-id-function)를 참고하세요.

- **`response_model_include`** (`IncEx | None`) (기본값: `None`)

    응답 데이터에 특정 필드만 포함하도록 Pydantic에 전달하는 구성입니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#response_model_include-and-response_model_exclude)를 참고하세요.

- **`response_model_exclude`** (`IncEx | None`) (기본값: `None`)

    응답 데이터에서 특정 필드를 제외하도록 Pydantic에 전달하는 구성입니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#response_model_include-and-response_model_exclude)를 참고하세요.

- **`response_model_by_alias`** (`bool`) (기본값: `True`)

    별칭을 사용할 때 응답 모델을 별칭으로 직렬화할지 정의하기 위해 Pydantic에 전달하는 구성입니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#response_model_include-and-response_model_exclude)를 참고하세요.

- **`response_model_exclude_unset`** (`bool`) (기본값: `False`)

    설정되지 않아 기본값을 가지는 필드를 포함하여 응답 데이터에 모든 필드가 있어야 하는지 정의하기 위해 Pydantic에 전달하는 구성입니다. 필드를 설정했다면 그 값이 기본값과 같더라도 응답에 포함된다는 점에서 `response_model_exclude_defaults`와 다릅니다.

    `True`이면 응답에서 기본값을 생략합니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#use-the-response_model_exclude_unset-parameter)를 참고하세요.

- **`response_model_exclude_defaults`** (`bool`) (기본값: `False`)

    기본값과 같은 값을 가지는 필드를 포함하여 응답 데이터에 모든 필드가 있어야 하는지 정의하기 위해 Pydantic에 전달하는 구성입니다. 필드를 설정했더라도 기본값과 같은 값이면 응답에서 제외된다는 점에서 `response_model_exclude_unset`과 다릅니다.

    `True`이면 응답에서 기본값을 생략합니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#use-the-response_model_exclude_unset-parameter)를 참고하세요.

- **`response_model_exclude_none`** (`bool`) (기본값: `False`)

    응답 데이터에서 `None`으로 설정된 필드를 제외할지 정의하기 위해 Pydantic에 전달하는 구성입니다.

    `response_model_exclude_unset`이나 `response_model_exclude_defaults`보다 훨씬 단순합니다(덜 똑똑합니다). 이것 대신 그 둘 중 하나를 사용하는 편이 좋을 것입니다. 그 둘은 의미가 있을 때 `None` 값을 반환할 수 있게 해 주기 때문입니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#response_model_exclude_none)를 참고하세요.

- **`include_in_schema`** (`bool`) (기본값: `True`)

    이 *경로 처리*를 생성된 OpenAPI 스키마에 포함합니다.

    생성된 OpenAPI에 영향을 줍니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [쿼리 매개변수와 문자열 검증에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/query-params-str-validations/#exclude-parameters-from-openapi)를 참고하세요.

- **`response_class`** (`type[Response]`) (기본값: `Default(JSONResponse)`)

    이 *경로 처리*에 사용할 응답 클래스입니다.

    응답을 직접 반환하면 사용되지 않습니다.

    자세한 내용은 [사용자 정의 응답 - HTML, Stream, 파일, 기타에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/custom-response/#redirectresponse)를 참고하세요.

- **`name`** (`str | None`) (기본값: `None`)

    이 *경로 처리*의 이름입니다. 내부에서만 사용합니다.

- **`callbacks`** (`list[BaseRoute] | None`) (기본값: `None`)

    OpenAPI 콜백으로 사용할 *경로 처리*의 리스트입니다.

    OpenAPI 문서화만을 위한 것이며, 콜백이 직접 사용되지는 않습니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [OpenAPI 콜백에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/openapi-callbacks/)를 참고하세요.

- **`openapi_extra`** (`dict[str, Any] | None`) (기본값: `None`)

    이 *경로 처리*의 OpenAPI 스키마에 포함할 추가 메타데이터입니다.

    자세한 내용은 [경로 처리 고급 구성에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/path-operation-advanced-configuration/#custom-openapi-path-operation-schema)를 참고하세요.

- **`generate_unique_id_function`** (`Callable[[APIRoute], str]`) (기본값: `Default(generate_unique_id)`)

    생성된 OpenAPI에 표시되는 *경로 처리*의 고유 ID를 생성하는 데 사용할 함수를 사용자 정의합니다.

    API의 클라이언트나 SDK를 자동으로 생성할 때 특히 유용합니다.

    자세한 내용은 [클라이언트를 생성하는 방법에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/generate-clients/#custom-generate-unique-id-function)를 참고하세요.

- **`max_body_size`** (`int | None`) (기본값: `None`)

    파일과 multipart 오버헤드를 포함한 HTTP 요청 본문의 최대 전체 크기(바이트)입니다.

    더 구체적으로 설정한 제한은 이를 감싸는 기본값을 재정의합니다. `None`은 그 기본값을 상속하며, 설정된 제한이 없으면 본문 크기를 제한하지 않습니다. `0`은 빈 본문만 허용합니다.

    자세한 내용은 [요청 본문 크기 제한에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/request-body-limits/)를 참고하세요.

- **`form_limits`** (`_FormLimits | None`) (기본값: `None`)

    자동 폼 파싱의 제한입니다. `max_fields`와 `max_files`로 필드와 파일의 개수를, `max_part_size`로 텍스트 필드의 크기(바이트)를 설정합니다. 생략한 각 설정은 기본값을 상속합니다.

[`fastapi/routing.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/routing.py#L5695-L6101)의 소스 코드

<a id="fastapi.routing.APIRouter.patch"></a>

### `patch` {#fastapi.APIRouter.patch}

```python
patch(
    path,
    *,
    response_model=Default(None),
    status_code=None,
    tags=None,
    dependencies=None,
    summary=None,
    description=None,
    response_description='Successful Response',
    responses=None,
    deprecated=None,
    operation_id=None,
    response_model_include=None,
    response_model_exclude=None,
    response_model_by_alias=True,
    response_model_exclude_unset=False,
    response_model_exclude_defaults=False,
    response_model_exclude_none=False,
    include_in_schema=True,
    response_class=Default(JSONResponse),
    name=None,
    callbacks=None,
    openapi_extra=None,
    generate_unique_id_function=Default(generate_unique_id),
    max_body_size=None,
    form_limits=None,
)
```

HTTP PATCH 작업을 사용하는 *경로 처리*를 추가합니다.

##### 예제

```python
from fastapi import APIRouter, FastAPI
from pydantic import BaseModel

class Item(BaseModel):
    name: str
    description: str | None = None

app = FastAPI()
router = APIRouter()

@router.patch("/items/")
def update_item(item: Item):
    return {"message": "Item updated in place"}

app.include_router(router)
```

**매개변수:**

- **`path`** (`str`)

    이 *경로 처리*에 사용할 URL 경로입니다.

    예를 들어 `http://example.com/items`에서 경로는 `/items`입니다.

- **`response_model`** (`Any`) (기본값: `Default(None)`)

    응답에 사용할 타입입니다.

    유효한 Pydantic *필드* 타입이면 무엇이든 될 수 있습니다. 따라서 꼭 Pydantic 모델일 필요는 없으며 `list`, `dict` 등 다른 것일 수도 있습니다.

    다음 용도로 사용됩니다.

    * 문서화: 생성된 OpenAPI(그리고 `/docs`의 UI)가 이를 응답(JSON 스키마)으로 표시합니다.
    * 직렬화: 임의의 객체를 반환할 수 있으며, `response_model`을 사용하여 그 객체를 해당하는 JSON으로 직렬화합니다.
    * 필터링: 클라이언트로 전송되는 JSON에는 `response_model`에 정의된 데이터(필드)만 포함됩니다. `password` 어트리뷰트가 있는 객체를 반환했지만 `response_model`에 그 필드가 없으면, 클라이언트로 전송되는 JSON에는 그 `password`가 포함되지 않습니다.
    * 검증: 무엇을 반환하든 `response_model`로 직렬화하며, 해당하는 JSON을 생성하는 데 필요하면 데이터를 변환합니다. 하지만 반환한 객체의 데이터가 유효하지 않다면 클라이언트와의 계약을 위반했다는 뜻이므로 API 개발자의 오류입니다. 따라서 FastAPI는 오류를 발생시키고 500 오류 코드(Internal Server Error)를 반환합니다.

    자세한 내용은 [응답 모델에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/)를 참고하세요.

- **`status_code`** (`int | None`) (기본값: `None`)

    응답에 사용할 기본 상태 코드입니다.

    응답을 직접 반환하여 상태 코드를 재정의할 수 있습니다.

    자세한 내용은 [응답 상태 코드에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-status-code/)를 참고하세요.

- **`tags`** (`list[str | Enum] | None`) (기본값: `None`)

    *경로 처리*에 적용할 태그의 리스트입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [경로 처리 설정에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/#tags)를 참고하세요.

- **`dependencies`** (`Sequence[params.Dependency] | None`) (기본값: `None`)

    이 *경로 처리*의 의존성 리스트입니다. `Depends()` 또는 `Annotated[T, Depends(dependency_function)]`으로 선언합니다.

    자세한 내용은 [경로 처리 데코레이터에서의 의존성에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/dependencies/dependencies-in-path-operation-decorators/)를 참고하세요.

- **`summary`** (`str | None`) (기본값: `None`)

    *경로 처리*의 요약입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [경로 처리 설정에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/)를 참고하세요.

- **`description`** (`str | None`) (기본값: `None`)

    *경로 처리*의 설명입니다.

    제공하지 않으면 *경로 처리 함수*의 docstring에서 자동으로 추출합니다.

    Markdown을 포함할 수 있습니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [경로 처리 설정에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/)를 참고하세요.

- **`response_description`** (`str`) (기본값: `'Successful Response'`)

    기본 응답의 설명입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

- **`responses`** (`dict[int | str, dict[str, Any]] | None`) (기본값: `None`)

    이 *경로 처리*가 반환할 수 있는 추가 응답입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

- **`deprecated`** (`bool | None`) (기본값: `None`)

    이 *경로 처리*를 사용 중단으로 표시합니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

- **`operation_id`** (`str | None`) (기본값: `None`)

    이 *경로 처리*에서 사용할 커스텀 operation ID입니다.

    기본적으로 자동으로 생성됩니다.

    커스텀 operation ID를 제공하는 경우 전체 API에서 고유한지 확인해야 합니다.

    `FastAPI` 클래스의 `generate_unique_id_function` 매개변수로 operation ID 생성을 사용자 정의할 수 있습니다.

    자세한 내용은 [클라이언트를 생성하는 방법에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/generate-clients/#custom-generate-unique-id-function)를 참고하세요.

- **`response_model_include`** (`IncEx | None`) (기본값: `None`)

    응답 데이터에 특정 필드만 포함하도록 Pydantic에 전달하는 구성입니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#response_model_include-and-response_model_exclude)를 참고하세요.

- **`response_model_exclude`** (`IncEx | None`) (기본값: `None`)

    응답 데이터에서 특정 필드를 제외하도록 Pydantic에 전달하는 구성입니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#response_model_include-and-response_model_exclude)를 참고하세요.

- **`response_model_by_alias`** (`bool`) (기본값: `True`)

    별칭을 사용할 때 응답 모델을 별칭으로 직렬화할지 정의하기 위해 Pydantic에 전달하는 구성입니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#response_model_include-and-response_model_exclude)를 참고하세요.

- **`response_model_exclude_unset`** (`bool`) (기본값: `False`)

    설정되지 않아 기본값을 가지는 필드를 포함하여 응답 데이터에 모든 필드가 있어야 하는지 정의하기 위해 Pydantic에 전달하는 구성입니다. 필드를 설정했다면 그 값이 기본값과 같더라도 응답에 포함된다는 점에서 `response_model_exclude_defaults`와 다릅니다.

    `True`이면 응답에서 기본값을 생략합니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#use-the-response_model_exclude_unset-parameter)를 참고하세요.

- **`response_model_exclude_defaults`** (`bool`) (기본값: `False`)

    기본값과 같은 값을 가지는 필드를 포함하여 응답 데이터에 모든 필드가 있어야 하는지 정의하기 위해 Pydantic에 전달하는 구성입니다. 필드를 설정했더라도 기본값과 같은 값이면 응답에서 제외된다는 점에서 `response_model_exclude_unset`과 다릅니다.

    `True`이면 응답에서 기본값을 생략합니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#use-the-response_model_exclude_unset-parameter)를 참고하세요.

- **`response_model_exclude_none`** (`bool`) (기본값: `False`)

    응답 데이터에서 `None`으로 설정된 필드를 제외할지 정의하기 위해 Pydantic에 전달하는 구성입니다.

    `response_model_exclude_unset`이나 `response_model_exclude_defaults`보다 훨씬 단순합니다(덜 똑똑합니다). 이것 대신 그 둘 중 하나를 사용하는 편이 좋을 것입니다. 그 둘은 의미가 있을 때 `None` 값을 반환할 수 있게 해 주기 때문입니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#response_model_exclude_none)를 참고하세요.

- **`include_in_schema`** (`bool`) (기본값: `True`)

    이 *경로 처리*를 생성된 OpenAPI 스키마에 포함합니다.

    생성된 OpenAPI에 영향을 줍니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [쿼리 매개변수와 문자열 검증에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/query-params-str-validations/#exclude-parameters-from-openapi)를 참고하세요.

- **`response_class`** (`type[Response]`) (기본값: `Default(JSONResponse)`)

    이 *경로 처리*에 사용할 응답 클래스입니다.

    응답을 직접 반환하면 사용되지 않습니다.

    자세한 내용은 [사용자 정의 응답 - HTML, Stream, 파일, 기타에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/custom-response/#redirectresponse)를 참고하세요.

- **`name`** (`str | None`) (기본값: `None`)

    이 *경로 처리*의 이름입니다. 내부에서만 사용합니다.

- **`callbacks`** (`list[BaseRoute] | None`) (기본값: `None`)

    OpenAPI 콜백으로 사용할 *경로 처리*의 리스트입니다.

    OpenAPI 문서화만을 위한 것이며, 콜백이 직접 사용되지는 않습니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [OpenAPI 콜백에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/openapi-callbacks/)를 참고하세요.

- **`openapi_extra`** (`dict[str, Any] | None`) (기본값: `None`)

    이 *경로 처리*의 OpenAPI 스키마에 포함할 추가 메타데이터입니다.

    자세한 내용은 [경로 처리 고급 구성에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/path-operation-advanced-configuration/#custom-openapi-path-operation-schema)를 참고하세요.

- **`generate_unique_id_function`** (`Callable[[APIRoute], str]`) (기본값: `Default(generate_unique_id)`)

    생성된 OpenAPI에 표시되는 *경로 처리*의 고유 ID를 생성하는 데 사용할 함수를 사용자 정의합니다.

    API의 클라이언트나 SDK를 자동으로 생성할 때 특히 유용합니다.

    자세한 내용은 [클라이언트를 생성하는 방법에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/generate-clients/#custom-generate-unique-id-function)를 참고하세요.

- **`max_body_size`** (`int | None`) (기본값: `None`)

    파일과 multipart 오버헤드를 포함한 HTTP 요청 본문의 최대 전체 크기(바이트)입니다.

    더 구체적으로 설정한 제한은 이를 감싸는 기본값을 재정의합니다. `None`은 그 기본값을 상속하며, 설정된 제한이 없으면 본문 크기를 제한하지 않습니다. `0`은 빈 본문만 허용합니다.

    자세한 내용은 [요청 본문 크기 제한에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/request-body-limits/)를 참고하세요.

- **`form_limits`** (`_FormLimits | None`) (기본값: `None`)

    자동 폼 파싱의 제한입니다. `max_fields`와 `max_files`로 필드와 파일의 개수를, `max_part_size`로 텍스트 필드의 크기(바이트)를 설정합니다. 생략한 각 설정은 기본값을 상속합니다.

[`fastapi/routing.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/routing.py#L6103-L6509)의 소스 코드

<a id="fastapi.routing.APIRouter.trace"></a>

### `trace` {#fastapi.APIRouter.trace}

```python
trace(
    path,
    *,
    response_model=Default(None),
    status_code=None,
    tags=None,
    dependencies=None,
    summary=None,
    description=None,
    response_description='Successful Response',
    responses=None,
    deprecated=None,
    operation_id=None,
    response_model_include=None,
    response_model_exclude=None,
    response_model_by_alias=True,
    response_model_exclude_unset=False,
    response_model_exclude_defaults=False,
    response_model_exclude_none=False,
    include_in_schema=True,
    response_class=Default(JSONResponse),
    name=None,
    callbacks=None,
    openapi_extra=None,
    generate_unique_id_function=Default(generate_unique_id),
    max_body_size=None,
    form_limits=None,
)
```

HTTP TRACE 작업을 사용하는 *경로 처리*를 추가합니다.

##### 예제

```python
from fastapi import APIRouter, FastAPI
from pydantic import BaseModel

class Item(BaseModel):
    name: str
    description: str | None = None

app = FastAPI()
router = APIRouter()

@router.trace("/items/{item_id}")
def trace_item(item_id: str):
    return None

app.include_router(router)
```

**매개변수:**

- **`path`** (`str`)

    이 *경로 처리*에 사용할 URL 경로입니다.

    예를 들어 `http://example.com/items`에서 경로는 `/items`입니다.

- **`response_model`** (`Any`) (기본값: `Default(None)`)

    응답에 사용할 타입입니다.

    유효한 Pydantic *필드* 타입이면 무엇이든 될 수 있습니다. 따라서 꼭 Pydantic 모델일 필요는 없으며 `list`, `dict` 등 다른 것일 수도 있습니다.

    다음 용도로 사용됩니다.

    * 문서화: 생성된 OpenAPI(그리고 `/docs`의 UI)가 이를 응답(JSON 스키마)으로 표시합니다.
    * 직렬화: 임의의 객체를 반환할 수 있으며, `response_model`을 사용하여 그 객체를 해당하는 JSON으로 직렬화합니다.
    * 필터링: 클라이언트로 전송되는 JSON에는 `response_model`에 정의된 데이터(필드)만 포함됩니다. `password` 어트리뷰트가 있는 객체를 반환했지만 `response_model`에 그 필드가 없으면, 클라이언트로 전송되는 JSON에는 그 `password`가 포함되지 않습니다.
    * 검증: 무엇을 반환하든 `response_model`로 직렬화하며, 해당하는 JSON을 생성하는 데 필요하면 데이터를 변환합니다. 하지만 반환한 객체의 데이터가 유효하지 않다면 클라이언트와의 계약을 위반했다는 뜻이므로 API 개발자의 오류입니다. 따라서 FastAPI는 오류를 발생시키고 500 오류 코드(Internal Server Error)를 반환합니다.

    자세한 내용은 [응답 모델에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/)를 참고하세요.

- **`status_code`** (`int | None`) (기본값: `None`)

    응답에 사용할 기본 상태 코드입니다.

    응답을 직접 반환하여 상태 코드를 재정의할 수 있습니다.

    자세한 내용은 [응답 상태 코드에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-status-code/)를 참고하세요.

- **`tags`** (`list[str | Enum] | None`) (기본값: `None`)

    *경로 처리*에 적용할 태그의 리스트입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [경로 처리 설정에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/#tags)를 참고하세요.

- **`dependencies`** (`Sequence[params.Dependency] | None`) (기본값: `None`)

    이 *경로 처리*의 의존성 리스트입니다. `Depends()` 또는 `Annotated[T, Depends(dependency_function)]`으로 선언합니다.

    자세한 내용은 [경로 처리 데코레이터에서의 의존성에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/dependencies/dependencies-in-path-operation-decorators/)를 참고하세요.

- **`summary`** (`str | None`) (기본값: `None`)

    *경로 처리*의 요약입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [경로 처리 설정에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/)를 참고하세요.

- **`description`** (`str | None`) (기본값: `None`)

    *경로 처리*의 설명입니다.

    제공하지 않으면 *경로 처리 함수*의 docstring에서 자동으로 추출합니다.

    Markdown을 포함할 수 있습니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [경로 처리 설정에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/)를 참고하세요.

- **`response_description`** (`str`) (기본값: `'Successful Response'`)

    기본 응답의 설명입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

- **`responses`** (`dict[int | str, dict[str, Any]] | None`) (기본값: `None`)

    이 *경로 처리*가 반환할 수 있는 추가 응답입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

- **`deprecated`** (`bool | None`) (기본값: `None`)

    이 *경로 처리*를 사용 중단으로 표시합니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

- **`operation_id`** (`str | None`) (기본값: `None`)

    이 *경로 처리*에서 사용할 커스텀 operation ID입니다.

    기본적으로 자동으로 생성됩니다.

    커스텀 operation ID를 제공하는 경우 전체 API에서 고유한지 확인해야 합니다.

    `FastAPI` 클래스의 `generate_unique_id_function` 매개변수로 operation ID 생성을 사용자 정의할 수 있습니다.

    자세한 내용은 [클라이언트를 생성하는 방법에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/generate-clients/#custom-generate-unique-id-function)를 참고하세요.

- **`response_model_include`** (`IncEx | None`) (기본값: `None`)

    응답 데이터에 특정 필드만 포함하도록 Pydantic에 전달하는 구성입니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#response_model_include-and-response_model_exclude)를 참고하세요.

- **`response_model_exclude`** (`IncEx | None`) (기본값: `None`)

    응답 데이터에서 특정 필드를 제외하도록 Pydantic에 전달하는 구성입니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#response_model_include-and-response_model_exclude)를 참고하세요.

- **`response_model_by_alias`** (`bool`) (기본값: `True`)

    별칭을 사용할 때 응답 모델을 별칭으로 직렬화할지 정의하기 위해 Pydantic에 전달하는 구성입니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#response_model_include-and-response_model_exclude)를 참고하세요.

- **`response_model_exclude_unset`** (`bool`) (기본값: `False`)

    설정되지 않아 기본값을 가지는 필드를 포함하여 응답 데이터에 모든 필드가 있어야 하는지 정의하기 위해 Pydantic에 전달하는 구성입니다. 필드를 설정했다면 그 값이 기본값과 같더라도 응답에 포함된다는 점에서 `response_model_exclude_defaults`와 다릅니다.

    `True`이면 응답에서 기본값을 생략합니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#use-the-response_model_exclude_unset-parameter)를 참고하세요.

- **`response_model_exclude_defaults`** (`bool`) (기본값: `False`)

    기본값과 같은 값을 가지는 필드를 포함하여 응답 데이터에 모든 필드가 있어야 하는지 정의하기 위해 Pydantic에 전달하는 구성입니다. 필드를 설정했더라도 기본값과 같은 값이면 응답에서 제외된다는 점에서 `response_model_exclude_unset`과 다릅니다.

    `True`이면 응답에서 기본값을 생략합니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#use-the-response_model_exclude_unset-parameter)를 참고하세요.

- **`response_model_exclude_none`** (`bool`) (기본값: `False`)

    응답 데이터에서 `None`으로 설정된 필드를 제외할지 정의하기 위해 Pydantic에 전달하는 구성입니다.

    `response_model_exclude_unset`이나 `response_model_exclude_defaults`보다 훨씬 단순합니다(덜 똑똑합니다). 이것 대신 그 둘 중 하나를 사용하는 편이 좋을 것입니다. 그 둘은 의미가 있을 때 `None` 값을 반환할 수 있게 해 주기 때문입니다.

    자세한 내용은 [응답 모델 - 반환 타입에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/#response_model_exclude_none)를 참고하세요.

- **`include_in_schema`** (`bool`) (기본값: `True`)

    이 *경로 처리*를 생성된 OpenAPI 스키마에 포함합니다.

    생성된 OpenAPI에 영향을 줍니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [쿼리 매개변수와 문자열 검증에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/query-params-str-validations/#exclude-parameters-from-openapi)를 참고하세요.

- **`response_class`** (`type[Response]`) (기본값: `Default(JSONResponse)`)

    이 *경로 처리*에 사용할 응답 클래스입니다.

    응답을 직접 반환하면 사용되지 않습니다.

    자세한 내용은 [사용자 정의 응답 - HTML, Stream, 파일, 기타에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/custom-response/#redirectresponse)를 참고하세요.

- **`name`** (`str | None`) (기본값: `None`)

    이 *경로 처리*의 이름입니다. 내부에서만 사용합니다.

- **`callbacks`** (`list[BaseRoute] | None`) (기본값: `None`)

    OpenAPI 콜백으로 사용할 *경로 처리*의 리스트입니다.

    OpenAPI 문서화만을 위한 것이며, 콜백이 직접 사용되지는 않습니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [OpenAPI 콜백에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/openapi-callbacks/)를 참고하세요.

- **`openapi_extra`** (`dict[str, Any] | None`) (기본값: `None`)

    이 *경로 처리*의 OpenAPI 스키마에 포함할 추가 메타데이터입니다.

    자세한 내용은 [경로 처리 고급 구성에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/path-operation-advanced-configuration/#custom-openapi-path-operation-schema)를 참고하세요.

- **`generate_unique_id_function`** (`Callable[[APIRoute], str]`) (기본값: `Default(generate_unique_id)`)

    생성된 OpenAPI에 표시되는 *경로 처리*의 고유 ID를 생성하는 데 사용할 함수를 사용자 정의합니다.

    API의 클라이언트나 SDK를 자동으로 생성할 때 특히 유용합니다.

    자세한 내용은 [클라이언트를 생성하는 방법에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/generate-clients/#custom-generate-unique-id-function)를 참고하세요.

- **`max_body_size`** (`int | None`) (기본값: `None`)

    파일과 multipart 오버헤드를 포함한 HTTP 요청 본문의 최대 전체 크기(바이트)입니다.

    더 구체적으로 설정한 제한은 이를 감싸는 기본값을 재정의합니다. `None`은 그 기본값을 상속하며, 설정된 제한이 없으면 본문 크기를 제한하지 않습니다. `0`은 빈 본문만 허용합니다.

    자세한 내용은 [요청 본문 크기 제한에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/request-body-limits/)를 참고하세요.

- **`form_limits`** (`_FormLimits | None`) (기본값: `None`)

    자동 폼 파싱의 제한입니다. `max_fields`와 `max_files`로 필드와 파일의 개수를, `max_part_size`로 텍스트 필드의 크기(바이트)를 설정합니다. 생략한 각 설정은 기본값을 상속합니다.

[`fastapi/routing.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/routing.py#L6511-L6917)의 소스 코드

<a id="fastapi.routing.APIRouter.on_event"></a>

### `on_event` {#fastapi.APIRouter.on_event}

```python
on_event(event_type)
```

라우터에 이벤트 핸들러를 추가합니다.

`on_event`는 사용 중단되었습니다. 대신 lifespan 의존성을 사용하세요.

자세한 내용은 [Lifespan 의존성에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/lifespan/#alternative-events-deprecated)를 참고하세요.

**매개변수:**

- **`event_type`** (`str`)

    이벤트의 유형입니다. `startup` 또는 `shutdown`입니다.

[`fastapi/routing.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/routing.py#L6971-L7003)의 소스 코드
