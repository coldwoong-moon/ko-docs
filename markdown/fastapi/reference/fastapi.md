<!-- 원문: https://fastapi.tiangolo.com/reference/fastapi/ | FastAPI 0.168.4 | 라이선스: MIT | 번역 상태: 완료 -->

# `FastAPI` 클래스

`FastAPI` 클래스의 모든 매개변수, 어트리뷰트, 메서드에 대한 레퍼런스 정보입니다.

`FastAPI` 클래스는 `fastapi`에서 직접 임포트할 수 있습니다.

```python
from fastapi import FastAPI
```

<a id="fastapi.applications.FastAPI"></a>

## `fastapi.FastAPI` {#fastapi.FastAPI}

```python
FastAPI(
    *,
    telemetry=None,
    debug=False,
    routes=None,
    title='FastAPI',
    summary=None,
    description='',
    version='0.1.0',
    openapi_url='/openapi.json',
    openapi_tags=None,
    servers=None,
    dependencies=None,
    default_response_class=Default(JSONResponse),
    redirect_slashes=True,
    docs_url='/docs',
    redoc_url='/redoc',
    swagger_ui_oauth2_redirect_url='/docs/oauth2-redirect',
    swagger_ui_init_oauth=None,
    middleware=None,
    exception_handlers=None,
    on_startup=None,
    on_shutdown=None,
    lifespan=None,
    terms_of_service=None,
    contact=None,
    license_info=None,
    root_path='',
    root_path_in_servers=True,
    responses=None,
    callbacks=None,
    webhooks=None,
    deprecated=None,
    include_in_schema=True,
    swagger_ui_parameters=None,
    generate_unique_id_function=Default(generate_unique_id),
    separate_input_output_schemas=True,
    openapi_external_docs=None,
    strict_content_type=True,
    max_body_size=None,
    form_limits=None,
)
```

기반 클래스: `Starlette`

`FastAPI` 앱 클래스로, FastAPI를 사용하기 위한 주 진입점입니다.

자세한 내용은 [첫걸음에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/first-steps/)를 참고하세요.

#### 예제

```python
from fastapi import FastAPI

app = FastAPI()
```

**매개변수:**

- **`telemetry`** (`TelemetryConfig | None`) (기본값: `None`)

    딕셔너리로 된 네이티브 OpenTelemetry 구성입니다. 기본적으로 전역 프로바이더를 사용합니다. 생략한 옵션은 기본값을 유지합니다.

    ```python
    app = FastAPI(telemetry={"tracing": False})
    ```

- **`debug`** (`bool`) (기본값: `False`)

    서버 오류가 발생했을 때 디버그 트레이스백을 반환할지 나타내는 불리언입니다.

    자세한 내용은 [애플리케이션에 관한 Starlette 문서](https://starlette.dev/applications/#starlette.applications.Starlette)를 참고하세요.

- **`routes`** (`list[BaseRoute] | None`) (기본값: `None`)

    FastAPI에서는 보통 이 매개변수를 사용하지 않습니다. Starlette에서 상속한 것이며 호환성을 위해 지원합니다.

    FastAPI에서는 보통 `app.get()`, `app.post()` 등의 *경로 처리 메서드*를 사용합니다.

    **참고**: 이 매개변수는 사용하지 않는 것이 좋습니다. Starlette에서 상속한 것이며 호환성을 위해 지원합니다.

    ---

    들어오는 HTTP 및 웹소켓 요청을 처리할 라우트의 리스트입니다.

- **`title`** (`str`) (기본값: `'FastAPI'`)

    API의 제목입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [메타데이터 및 문서화 URL에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/metadata/#metadata-for-api)를 참고하세요.

    **예제**

    ```python
    from fastapi import FastAPI

    app = FastAPI(title="ChimichangApp")
    ```

- **`summary`** (`str | None`) (기본값: `None`)

    API의 짧은 요약입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [메타데이터 및 문서화 URL에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/metadata/#metadata-for-api)를 참고하세요.

    **예제**

    ```python
    from fastapi import FastAPI

    app = FastAPI(summary="Deadpond's favorite app. Nuff said.")
    ```

- **`description`** (`str`) (기본값: `''`)

    API의 설명입니다. Markdown을 지원합니다([CommonMark 문법](https://commonmark.org/) 사용).

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [메타데이터 및 문서화 URL에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/metadata/#metadata-for-api)를 참고하세요.

    **예제**

    ```python
    from fastapi import FastAPI

    app = FastAPI(
        description="""
                    ChimichangApp API helps you do awesome stuff. 🚀

                    ## Items

                    You can **read items**.

                    ## Users

                    You will be able to:

                    * **Create users** (_not implemented_).
                    * **Read users** (_not implemented_).

                    """
    )
    ```

- **`version`** (`str`) (기본값: `'0.1.0'`)

    API의 버전입니다.

    **참고** 이것은 애플리케이션의 버전이며, OpenAPI 명세의 버전도 아니고 사용 중인 FastAPI의 버전도 아닙니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [메타데이터 및 문서화 URL에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/metadata/#metadata-for-api)를 참고하세요.

    **예제**

    ```python
    from fastapi import FastAPI

    app = FastAPI(version="0.0.1")
    ```

- **`openapi_url`** (`str | None`) (기본값: `'/openapi.json'`)

    OpenAPI 스키마를 제공할 URL입니다.

    `None`으로 설정하면 OpenAPI 스키마가 공개적으로 제공되지 않으며, 기본 자동 엔드포인트인 `/docs`와 `/redoc`도 비활성화됩니다.

    자세한 내용은 [메타데이터 및 문서화 URL에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/metadata/#openapi-url)를 참고하세요.

    **예제**

    ```python
    from fastapi import FastAPI

    app = FastAPI(openapi_url="/api/v1/openapi.json")
    ```

- **`openapi_tags`** (`list[dict[str, Any]] | None`) (기본값: `None`)

    OpenAPI에서 사용하는 태그의 리스트입니다. 다음과 같이 *경로 처리*에 설정할 수 있는 `tags`와 같은 것입니다.

    * `@app.get("/users/", tags=["users"])`
    * `@app.get("/items/", tags=["items"])`

    태그의 순서로 자동 경로 `/docs`에서 사용되는 Swagger UI와 같은 도구에 표시되는 순서를 지정할 수 있습니다.

    사용하는 태그를 모두 지정할 필요는 없습니다.

    선언하지 않은 태그는 임의로 또는 도구의 로직에 따라 정리될 수 있습니다(MAY). 리스트의 각 태그 이름은 고유해야 합니다(MUST).

    각 항목의 값은 다음을 포함하는 `dict`입니다.

    * `name`: 태그의 이름입니다.
    * `description`: 태그의 짧은 설명입니다. 서식 있는 텍스트를 표현하는 데 [CommonMark 문법](https://commonmark.org/)을 사용할 수 있습니다(MAY).
    * `externalDocs`: 이 태그의 추가 외부 문서입니다. 제공하는 경우 다음을 포함하는 `dict`입니다.
        * `description`: 대상 문서의 짧은 설명입니다. 서식 있는 텍스트를 표현하는 데 [CommonMark 문법](https://commonmark.org/)을 사용할 수 있습니다(MAY).
        * `url`: 대상 문서의 URL입니다. 값은 URL 형식이어야 합니다(MUST).

    자세한 내용은 [메타데이터 및 문서화 URL에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/metadata/#metadata-for-tags)를 참고하세요.

    **예제**

    ```python
    from fastapi import FastAPI

    tags_metadata = [
        {
            "name": "users",
            "description": "Operations with users. The **login** logic is also here.",
        },
        {
            "name": "items",
            "description": "Manage items. So _fancy_ they have their own docs.",
            "externalDocs": {
                "description": "Items external docs",
                "url": "https://fastapi.tiangolo.com/",
            },
        },
    ]

    app = FastAPI(openapi_tags=tags_metadata)
    ```

- **`servers`** (`list[dict[str, str | Any]] | None`) (기본값: `None`)

    대상 서버에 대한 연결 정보가 담긴 `dict`의 `list`입니다.

    예를 들어 애플리케이션이 여러 도메인에서 제공되고, 브라우저에서 같은 Swagger UI를 사용하여 각 도메인과 상호 작용하고 싶을 때(브라우저 탭을 여러 개 열어 두는 대신) 사용합니다. 또는 가능한 URL을 고정해 두고 싶을 때 사용합니다.

    서버 `list`를 제공하지 않거나 빈 `list`이면 생성된 OpenAPI의 `servers` 프로퍼티는 다음과 같습니다.

    * 애플리케이션의 마운트 지점(`root_path`)이 `/`와 다르면, `url` 값이 그 마운트 지점인 `dict`입니다.
    * 그렇지 않으면 OpenAPI 스키마에서 `servers` 프로퍼티가 생략됩니다.

    `list`의 각 항목은 다음을 포함하는 `dict`입니다.

    * `url`: 대상 호스트의 URL입니다. 이 URL은 서버 변수(Server Variables)를 지원하며, 호스트 위치가 OpenAPI 문서가 제공되는 위치에 상대적임을 나타내기 위해 상대 URL일 수 있습니다(MAY). 변수 이름이 `{`중괄호`}` 안에 지정되면 변수 치환이 이루어집니다.
    * `description`: URL이 지정하는 호스트를 설명하는 선택적 문자열입니다. 서식 있는 텍스트를 표현하는 데 [CommonMark 문법](https://commonmark.org/)을 사용할 수 있습니다(MAY).
    * `variables`: 변수 이름과 그 값을 연결하는 `dict`입니다. 값은 서버의 URL 템플릿에서 치환에 사용됩니다.

    자세한 내용은 [프록시 뒤에서 실행하기에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/behind-a-proxy/#additional-servers)를 참고하세요.

    **예제**

    ```python
    from fastapi import FastAPI

    app = FastAPI(
        servers=[
            {"url": "https://stag.example.com", "description": "Staging environment"},
            {"url": "https://prod.example.com", "description": "Production environment"},
        ]
    )
    ```

- **`dependencies`** (`Sequence[Dependency] | None`) (기본값: `None`)

    `Depends()` 또는 `Annotated[T, Depends(dependency_function)]`으로 선언한 전역 의존성의 리스트입니다. 하위 라우터를 포함하여 각 *경로 처리*에 적용됩니다.

    자세한 내용은 [전역 의존성에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/dependencies/global-dependencies/)를 참고하세요.

    **예제**

    ```python
    from fastapi import Depends, FastAPI

    from .dependencies import func_dep_1, func_dep_2

    app = FastAPI(dependencies=[Depends(func_dep_1), Depends(func_dep_2)])
    ```

- **`default_response_class`** (`type[Response]`) (기본값: `Default(JSONResponse)`)

    사용할 기본 응답 클래스입니다.

    자세한 내용은 [사용자 정의 응답 - HTML, Stream, 파일, 기타에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/custom-response/#default-response-class)를 참고하세요.

    **예제**

    ```python
    from fastapi import FastAPI
    from fastapi.responses import ORJSONResponse

    app = FastAPI(default_response_class=ORJSONResponse)
    ```

- **`redirect_slashes`** (`bool`) (기본값: `True`)

    클라이언트가 같은 형식을 사용하지 않을 때 URL의 슬래시를 감지하여 리디렉션할지 여부입니다.

    **예제**

    ```python
    from fastapi import FastAPI

    app = FastAPI(redirect_slashes=True)  # the default

    @app.get("/items/")
    async def read_items():
        return [{"item_id": "Foo"}]
    ```

    이 앱에서 클라이언트가 (끝에 슬래시가 없는) `/items`로 이동하면 HTTP 상태 코드 307과 함께 `/items/`로 자동 리디렉션됩니다.

- **`docs_url`** (`str | None`) (기본값: `'/docs'`)

    자동 대화형 API 문서의 경로입니다. 브라우저에서 Swagger UI가 처리합니다.

    기본 URL은 `/docs`입니다. `None`으로 설정하여 비활성화할 수 있습니다.

    `openapi_url`을 `None`으로 설정하면 자동으로 비활성화됩니다.

    자세한 내용은 [메타데이터 및 문서화 URL에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/metadata/#docs-urls)를 참고하세요.

    **예제**

    ```python
    from fastapi import FastAPI

    app = FastAPI(docs_url="/documentation", redoc_url=None)
    ```

- **`redoc_url`** (`str | None`) (기본값: `'/redoc'`)

    ReDoc이 제공하는 대체 자동 대화형 API 문서의 경로입니다.

    기본 URL은 `/redoc`입니다. `None`으로 설정하여 비활성화할 수 있습니다.

    `openapi_url`을 `None`으로 설정하면 자동으로 비활성화됩니다.

    자세한 내용은 [메타데이터 및 문서화 URL에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/metadata/#docs-urls)를 참고하세요.

    **예제**

    ```python
    from fastapi import FastAPI

    app = FastAPI(docs_url="/documentation", redoc_url="redocumentation")
    ```

- **`swagger_ui_oauth2_redirect_url`** (`str | None`) (기본값: `'/docs/oauth2-redirect'`)

    Swagger UI의 OAuth2 리디렉션 엔드포인트입니다.

    기본값은 `/docs/oauth2-redirect`입니다.

    Swagger UI에서 ("Authorize" 버튼으로) OAuth2를 사용하는 경우에만 사용됩니다.

- **`swagger_ui_init_oauth`** (`dict[str, Any] | None`) (기본값: `None`)

    기본적으로 `/docs`에 표시되는 Swagger UI의 OAuth2 구성입니다.

    사용 가능한 구성 옵션에 관한 자세한 내용은 [Swagger UI 문서](https://swagger.io/docs/open-source-tools/swagger-ui/usage/oauth2/)를 참고하세요.

- **`middleware`** (`Sequence[Middleware] | None`) (기본값: `None`)

    애플리케이션을 생성할 때 추가할 미들웨어의 리스트입니다.

    FastAPI에서는 보통 이 대신 `app.add_middleware()`를 사용합니다.

    자세한 내용은 [미들웨어에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/middleware/)를 참고하세요.

- **`exception_handlers`** (`dict[int | type[Exception], Callable[[Request, Any], Coroutine[Any, Any, Response]]] | None`) (기본값: `None`)

    예외 핸들러가 담긴 딕셔너리입니다.

    FastAPI에서는 보통 `@app.exception_handler()` 데코레이터를 사용합니다.

    자세한 내용은 [오류 처리에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/handling-errors/)를 참고하세요.

- **`on_startup`** (`Sequence[Callable[[], Any]] | None`) (기본값: `None`)

    시작(startup) 이벤트 핸들러 함수의 리스트입니다.

    새 코드에서는 [lifespan 의존성](https://fastapi.tiangolo.com/advanced/lifespan/)을 사용하세요.

- **`on_shutdown`** (`Sequence[Callable[[], Any]] | None`) (기본값: `None`)

    종료(shutdown) 이벤트 핸들러 함수의 리스트입니다.

    새 코드에서는 [lifespan 의존성](https://fastapi.tiangolo.com/advanced/lifespan/)을 사용하세요.

- **`lifespan`** (`Lifespan[AppType] | None`) (기본값: `None`)

    애플리케이션의 시작과 종료를 위한 [lifespan 컨텍스트 관리자](https://fastapi.tiangolo.com/advanced/lifespan/#use-a-lifespan-context-manager)입니다.

    새 코드에서는 [lifespan 의존성](https://fastapi.tiangolo.com/advanced/lifespan/)을 사용하세요.

- **`terms_of_service`** (`str | None`) (기본값: `None`)

    API의 서비스 약관 URL입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [메타데이터 및 문서화 URL에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/metadata/#metadata-for-api)를 참고하세요.

    **예제**

    ```python
    app = FastAPI(terms_of_service="http://example.com/terms/")
    ```

- **`contact`** (`dict[str, str | Any] | None`) (기본값: `None`)

    공개된 API의 연락처 정보가 담긴 딕셔너리입니다.

    여러 필드를 포함할 수 있습니다.

    * `name`: (`str`) 연락 담당자나 조직의 이름입니다.
    * `url`: (`str`) 연락처 정보를 가리키는 URL입니다. URL 형식이어야 합니다(MUST).
    * `email`: (`str`) 연락 담당자나 조직의 이메일 주소입니다. 이메일 주소 형식이어야 합니다(MUST).

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [메타데이터 및 문서화 URL에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/metadata/#metadata-for-api)를 참고하세요.

    **예제**

    ```python
    app = FastAPI(
        contact={
            "name": "Deadpoolio the Amazing",
            "url": "http://x-force.example.com/contact/",
            "email": "dp@x-force.example.com",
        }
    )
    ```

- **`license_info`** (`dict[str, str | Any] | None`) (기본값: `None`)

    공개된 API의 라이선스 정보가 담긴 딕셔너리입니다.

    여러 필드를 포함할 수 있습니다.

    * `name`: (`str`) (`license_info`를 설정한 경우) **필수**입니다. API에 사용하는 라이선스 이름입니다.
    * `identifier`: (`str`) API의 [SPDX](https://spdx.dev/) 라이선스 표현식입니다. `identifier` 필드는 `url` 필드와 함께 사용할 수 없습니다. OpenAPI 3.1.0, FastAPI 0.99.0부터 사용할 수 있습니다.
    * `url`: (`str`) API에 사용하는 라이선스의 URL입니다. URL 형식이어야 합니다(MUST).

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [메타데이터 및 문서화 URL에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/metadata/#metadata-for-api)를 참고하세요.

    **예제**

    ```python
    app = FastAPI(
        license_info={
            "name": "Apache 2.0",
            "url": "https://www.apache.org/licenses/LICENSE-2.0.html",
        }
    )
    ```

- **`root_path`** (`str`) (기본값: `''`)

    `root_path` 매개변수는 사용 중단되었습니다. 대신 서버의 루트 경로를 구성하세요. 예를 들어 `fastapi run --root-path /api/v1`을 사용합니다.

    사용 중단되었습니다. 대신 `fastapi run --root-path /api/v1`로 서버를 구성하세요.

    자세한 내용은 [프록시 뒤에서 실행하기에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/behind-a-proxy/)를 참고하세요.

- **`root_path_in_servers`** (`bool`) (기본값: `True`)

    자동 생성된 OpenAPI의 `servers` 필드에 `root_path`를 사용한 URL을 자동으로 생성하지 않도록 비활성화합니다.

    자세한 내용은 [프록시 뒤에서 실행하기에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/behind-a-proxy/#disable-automatic-server-from-root-path)를 참고하세요.

    **예제**

    ```python
    from fastapi import FastAPI

    app = FastAPI(root_path_in_servers=False)
    ```

- **`responses`** (`dict[int | str, dict[str, Any]] | None`) (기본값: `None`)

    OpenAPI에 표시할 추가 응답입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [OpenAPI에서 추가 응답에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/additional-responses/)를 참고하세요.

    [더 큰 애플리케이션에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/bigger-applications/#include-an-apirouter-with-a-custom-prefix-tags-responses-and-dependencies)도 참고하세요.

- **`callbacks`** (`list[BaseRoute] | None`) (기본값: `None`)

    모든 *경로 처리*에 적용할 OpenAPI 콜백입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [OpenAPI 콜백에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/openapi-callbacks/)를 참고하세요.

- **`webhooks`** (`routing.APIRouter | None`) (기본값: `None`)

    OpenAPI 웹훅을 추가합니다. `callbacks`와 비슷하지만 특정 *경로 처리*에 의존하지 않습니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    **참고**: OpenAPI 3.1.0, FastAPI 0.99.0부터 사용할 수 있습니다.

    자세한 내용은 [OpenAPI Webhooks에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/openapi-webhooks/)를 참고하세요.

- **`deprecated`** (`bool | None`) (기본값: `None`)

    모든 *경로 처리*를 사용 중단으로 표시합니다. 아마 필요하지 않겠지만 사용할 수 있습니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [경로 처리 설정에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/#deprecate-a-path-operation)를 참고하세요.

- **`include_in_schema`** (`bool`) (기본값: `True`)

    생성된 OpenAPI에 모든 *경로 처리*를 포함할지 여부입니다. 아마 필요하지 않겠지만 사용할 수 있습니다.

    생성된 OpenAPI에 영향을 줍니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [쿼리 매개변수와 문자열 검증에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/query-params-str-validations/#exclude-parameters-from-openapi)를 참고하세요.

- **`swagger_ui_parameters`** (`dict[str, Any] | None`) (기본값: `None`)

    자동 생성되는 대화형 API 문서(기본적으로 `/docs`)인 Swagger UI를 구성하는 매개변수입니다.

    자세한 내용은 [Swagger UI를 구성하는 방법에 관한 FastAPI 문서](https://fastapi.tiangolo.com/how-to/configure-swagger-ui/)를 참고하세요.

- **`generate_unique_id_function`** (`Callable[[routing.APIRoute], str]`) (기본값: `Default(generate_unique_id)`)

    생성된 OpenAPI에 표시되는 *경로 처리*의 고유 ID를 생성하는 데 사용할 함수를 사용자 정의합니다.

    API의 클라이언트나 SDK를 자동으로 생성할 때 특히 유용합니다.

    자세한 내용은 [클라이언트를 생성하는 방법에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/generate-clients/#custom-generate-unique-id-function)를 참고하세요.

- **`separate_input_output_schemas`** (`bool`) (기본값: `True`)

    결과가 더 정확해지는 경우 요청 본문과 응답 본문에 대해 별도의 OpenAPI 스키마를 생성할지 여부입니다.

    클라이언트를 자동으로 생성할 때 특히 유용합니다.

    예를 들어 다음과 같은 모델이 있다고 합시다.

    ```python
    from pydantic import BaseModel

    class Item(BaseModel):
        name: str
        tags: list[str] = []
    ```

    `Item`을 입력, 즉 요청 본문에 사용하면 `tags`는 필수가 아니므로 클라이언트가 제공하지 않아도 됩니다.

    하지만 `Item`을 출력, 즉 응답 본문에 사용하면 `tags`에 기본값이 있으므로 빈 리스트일 뿐이더라도 항상 사용할 수 있습니다. 따라서 클라이언트는 항상 그 값이 있다고 기대할 수 있어야 합니다.

    이 경우 입력용과 출력용으로 서로 다른 스키마 두 개가 생깁니다.

    자세한 내용은 [입력과 출력의 스키마를 분리하는 방법에 관한 FastAPI 문서](https://fastapi.tiangolo.com/how-to/separate-openapi-schemas)를 참고하세요.

- **`openapi_external_docs`** (`dict[str, Any] | None`) (기본값: `None`)

    이 필드로 추가 외부 문서 링크를 제공할 수 있습니다. 제공하는 경우 다음을 포함하는 딕셔너리여야 합니다.

    * `description`: 외부 문서의 간단한 설명입니다.
    * `url`: 외부 문서를 가리키는 URL입니다. 값은 유효한 URL 형식**이어야 합니다**.

    **예제**:

    ```python
    from fastapi import FastAPI

    external_docs = {
        "description": "Detailed API Reference",
        "url": "https://example.com/api-docs",
    }

    app = FastAPI(openapi_external_docs=external_docs)
    ```

- **`strict_content_type`** (`bool`) (기본값: `True`)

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

[`fastapi/applications.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/applications.py#L70-L1057)의 소스 코드

<a id="fastapi.applications.FastAPI.openapi_version"></a>

### `openapi_version` {#fastapi.FastAPI.openapi_version}

`instance-attribute`

```python
openapi_version = '3.1.0'
```

OpenAPI의 버전 문자열입니다.

FastAPI는 OpenAPI 버전 3.1.0을 생성하고 이를 OpenAPI 버전으로 출력합니다. 하지만 일부 도구는 OpenAPI 3.1.0과 호환되더라도 이를 유효한 버전으로 인식하지 못할 수 있습니다.

따라서 이 값을 재정의하여 그러한 도구가 생성된 OpenAPI를 사용하도록 속일 수 있습니다. 이것은 편법이라는 점을 유념하세요. 하지만 OpenAPI 3.1.0에서 추가된 기능을 사용하지 않는다면 사용 사례에 따라 동작할 수도 있습니다.

FastAPI가 다른 OpenAPI 스키마를 생성한다는 잘못된 인상을 주지 않도록 `FastAPI` 클래스의 매개변수로 전달하지 않습니다. 어트리뷰트로만 사용할 수 있습니다.

**예제**

```python
from fastapi import FastAPI

app = FastAPI()

app.openapi_version = "3.0.2"
```

<a id="fastapi.applications.FastAPI.webhooks"></a>

### `webhooks` {#fastapi.FastAPI.webhooks}

`instance-attribute`

```python
webhooks = webhooks or routing.APIRouter()
```

`app.webhooks` 어트리뷰트는 웹훅의 문서화에만 사용되는 *경로 처리*를 담은 `APIRouter`입니다.

자세한 내용은 [OpenAPI Webhooks에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/openapi-webhooks/)를 참고하세요.

<a id="fastapi.applications.FastAPI.state"></a>

### `state` {#fastapi.FastAPI.state}

`instance-attribute`

```python
state = State()
```

애플리케이션의 상태 객체입니다. 전체 애플리케이션에서 같은 객체이며 요청마다 달라지지 않습니다.

FastAPI에서는 보통 이것을 사용하지 않습니다. 대부분의 경우 대신 FastAPI 의존성을 사용합니다.

이것은 단순히 Starlette에서 상속한 것입니다.

자세한 내용은 [애플리케이션에 관한 Starlette 문서](https://starlette.dev/applications/#storing-state-on-the-app-instance)를 참고하세요.

<a id="fastapi.applications.FastAPI.dependency_overrides"></a>

### `dependency_overrides` {#fastapi.FastAPI.dependency_overrides}

`instance-attribute`

```python
dependency_overrides = {}
```

의존성 오버라이드가 담긴 딕셔너리입니다.

각 키는 원래의 의존성 콜러블이고, 값은 실제로 호출해야 할 의존성입니다.

비용이 큰 의존성을 테스트용 버전으로 교체하기 위한 테스트 용도입니다.

자세한 내용은 [오버라이드로 의존성 테스트하기에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/testing-dependencies/)를 참고하세요.

<a id="fastapi.applications.FastAPI.openapi"></a>

### `openapi` {#fastapi.FastAPI.openapi}

```python
openapi()
```

애플리케이션의 OpenAPI 스키마를 생성합니다. FastAPI가 내부적으로 호출합니다.

처음 호출될 때 결과를 `app.openapi_schema` 어트리뷰트에 저장하고, 다음부터 호출될 때는 같은 결과를 그대로 반환합니다. 매번 스키마를 생성하는 비용을 피하기 위해서입니다.

생성된 OpenAPI 스키마를 수정해야 한다면 수정할 수 있습니다.

자세한 내용은 [OpenAPI에 관한 FastAPI 문서](https://fastapi.tiangolo.com/how-to/extending-openapi/)를 참고하세요.

[`fastapi/applications.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/applications.py#L1113-L1146)의 소스 코드

<a id="fastapi.applications.FastAPI.websocket"></a>

### `websocket` {#fastapi.FastAPI.websocket}

```python
websocket(path, name=None, *, dependencies=None)
```

웹소켓 함수를 데코레이트합니다.

자세한 내용은 [WebSockets에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/websockets/)를 참고하세요.

**예제**

```python
from fastapi import FastAPI, WebSocket

app = FastAPI()

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    while True:
        data = await websocket.receive_text()
        await websocket.send_text(f"Message text was: {data}")
```

**매개변수:**

- **`path`** (`str`)

    웹소켓 경로입니다.

- **`name`** (`str | None`) (기본값: `None`)

    웹소켓의 이름입니다. 내부에서만 사용합니다.

- **`dependencies`** (`Sequence[Dependency] | None`) (기본값: `None`)

    이 웹소켓의 의존성 리스트입니다. `Depends()` 또는 `Annotated[T, Depends(dependency_function)]`으로 선언합니다.

    자세한 내용은 [WebSockets에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/websockets/)를 참고하세요.

[`fastapi/applications.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/applications.py#L1498-L1561)의 소스 코드

<a id="fastapi.applications.FastAPI.include_router"></a>

### `include_router` {#fastapi.FastAPI.include_router}

```python
include_router(
    router,
    *,
    prefix='',
    tags=None,
    dependencies=None,
    responses=None,
    deprecated=None,
    include_in_schema=True,
    default_response_class=Default(JSONResponse),
    callbacks=None,
    generate_unique_id_function=Default(generate_unique_id),
    max_body_size=None,
    form_limits=None,
)
```

같은 앱에 `APIRouter`를 포함합니다.

자세한 내용은 [더 큰 애플리케이션에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/bigger-applications/)를 참고하세요.

##### 예제

```python
from fastapi import FastAPI

from .users import users_router

app = FastAPI()

app.include_router(users_router)
```

**매개변수:**

- **`router`** (`routing.APIRouter`)

    포함할 `APIRouter`입니다.

- **`prefix`** (`str`) (기본값: `''`)

    라우터의 선택적 경로 접두사입니다.

- **`tags`** (`list[str | Enum] | None`) (기본값: `None`)

    이 라우터의 모든 *경로 처리*에 적용할 태그의 리스트입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [경로 처리 설정에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/)를 참고하세요.

- **`dependencies`** (`Sequence[Dependency] | None`) (기본값: `None`)

    이 라우터의 모든 *경로 처리*에 적용할 의존성의 리스트입니다. `Depends()` 또는 `Annotated[T, Depends(dependency_function)]`으로 선언합니다.

    자세한 내용은 [더 큰 애플리케이션 - 여러 파일에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/bigger-applications/#include-an-apirouter-with-a-custom-prefix-tags-responses-and-dependencies)를 참고하세요.

    **예제**

    ```python
    from fastapi import Depends, FastAPI

    from .dependencies import get_token_header
    from .internal import admin

    app = FastAPI()

    app.include_router(
        admin.router,
        dependencies=[Depends(get_token_header)],
    )
    ```

- **`responses`** (`dict[int | str, dict[str, Any]] | None`) (기본값: `None`)

    OpenAPI에 표시할 추가 응답입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [OpenAPI에서 추가 응답에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/additional-responses/)를 참고하세요.

    [더 큰 애플리케이션에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/bigger-applications/#include-an-apirouter-with-a-custom-prefix-tags-responses-and-dependencies)도 참고하세요.

- **`deprecated`** (`bool | None`) (기본값: `None`)

    이 라우터의 모든 *경로 처리*를 사용 중단으로 표시합니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    **예제**

    ```python
    from fastapi import FastAPI

    from .internal import old_api

    app = FastAPI()

    app.include_router(
        old_api.router,
        deprecated=True,
    )
    ```

- **`include_in_schema`** (`bool`) (기본값: `True`)

    이 라우터의 모든 *경로 처리*를 생성된 OpenAPI 스키마에 포함할지 여부입니다.

    생성된 OpenAPI에 영향을 줍니다(예: `/docs`에서 볼 수 있음).

    **예제**

    ```python
    from fastapi import FastAPI

    from .internal import old_api

    app = FastAPI()

    app.include_router(
        old_api.router,
        include_in_schema=False,
    )
    ```

- **`default_response_class`** (`type[Response]`) (기본값: `Default(JSONResponse)`)

    이 라우터의 *경로 처리*에 사용할 기본 응답 클래스입니다.

    자세한 내용은 [사용자 정의 응답 - HTML, Stream, 파일, 기타에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/custom-response/#default-response-class)를 참고하세요.

    **예제**

    ```python
    from fastapi import FastAPI
    from fastapi.responses import ORJSONResponse

    from .internal import old_api

    app = FastAPI()

    app.include_router(
        old_api.router,
        default_response_class=ORJSONResponse,
    )
    ```

- **`callbacks`** (`list[BaseRoute] | None`) (기본값: `None`)

    OpenAPI 콜백으로 사용할 *경로 처리*의 리스트입니다.

    OpenAPI 문서화만을 위한 것이며, 콜백이 직접 사용되지는 않습니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [OpenAPI 콜백에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/openapi-callbacks/)를 참고하세요.

- **`generate_unique_id_function`** (`Callable[[routing.APIRoute], str]`) (기본값: `Default(generate_unique_id)`)

    생성된 OpenAPI에 표시되는 *경로 처리*의 고유 ID를 생성하는 데 사용할 함수를 사용자 정의합니다.

    API의 클라이언트나 SDK를 자동으로 생성할 때 특히 유용합니다.

    자세한 내용은 [클라이언트를 생성하는 방법에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/generate-clients/#custom-generate-unique-id-function)를 참고하세요.

- **`max_body_size`** (`int | None`) (기본값: `None`)

    파일과 multipart 오버헤드를 포함한 HTTP 요청 본문의 최대 전체 크기(바이트)입니다.

    더 구체적으로 설정한 제한은 이를 감싸는 기본값을 재정의합니다. `None`은 그 기본값을 상속하며, 설정된 제한이 없으면 본문 크기를 제한하지 않습니다. `0`은 빈 본문만 허용합니다.

    자세한 내용은 [요청 본문 크기 제한에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/request-body-limits/)를 참고하세요.

- **`form_limits`** (`_FormLimits | None`) (기본값: `None`)

    자동 폼 파싱의 제한입니다. `max_fields`와 `max_files`로 필드와 파일의 개수를, `max_part_size`로 텍스트 필드의 크기(바이트)를 설정합니다. 생략한 각 설정은 기본값을 상속합니다.

[`fastapi/applications.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/applications.py#L1563-L1792)의 소스 코드

<a id="fastapi.applications.FastAPI.frontend"></a>

### `frontend` {#fastapi.FastAPI.frontend}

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
from fastapi import FastAPI

app = FastAPI()
app.frontend("/", directory="dist")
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

[`fastapi/applications.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/applications.py#L1318-L1395)의 소스 코드

<a id="fastapi.applications.FastAPI.get"></a>

### `get` {#fastapi.FastAPI.get}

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
from fastapi import FastAPI

app = FastAPI()

@app.get("/items/")
def read_items():
    return [{"name": "Empanada"}, {"name": "Arepa"}]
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

- **`dependencies`** (`Sequence[Dependency] | None`) (기본값: `None`)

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

- **`generate_unique_id_function`** (`Callable[[routing.APIRoute], str]`) (기본값: `Default(generate_unique_id)`)

    생성된 OpenAPI에 표시되는 *경로 처리*의 고유 ID를 생성하는 데 사용할 함수를 사용자 정의합니다.

    API의 클라이언트나 SDK를 자동으로 생성할 때 특히 유용합니다.

    자세한 내용은 [클라이언트를 생성하는 방법에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/generate-clients/#custom-generate-unique-id-function)를 참고하세요.

- **`max_body_size`** (`int | None`) (기본값: `None`)

    파일과 multipart 오버헤드를 포함한 HTTP 요청 본문의 최대 전체 크기(바이트)입니다.

    더 구체적으로 설정한 제한은 이를 감싸는 기본값을 재정의합니다. `None`은 그 기본값을 상속하며, 설정된 제한이 없으면 본문 크기를 제한하지 않습니다. `0`은 빈 본문만 허용합니다.

    자세한 내용은 [요청 본문 크기 제한에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/request-body-limits/)를 참고하세요.

- **`form_limits`** (`_FormLimits | None`) (기본값: `None`)

    자동 폼 파싱의 제한입니다. `max_fields`와 `max_files`로 필드와 파일의 개수를, `max_part_size`로 텍스트 필드의 크기(바이트)를 설정합니다. 생략한 각 설정은 기본값을 상속합니다.

[`fastapi/applications.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/applications.py#L1794-L2191)의 소스 코드

<a id="fastapi.applications.FastAPI.put"></a>

### `put` {#fastapi.FastAPI.put}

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
from fastapi import FastAPI
from pydantic import BaseModel

class Item(BaseModel):
    name: str
    description: str | None = None

app = FastAPI()

@app.put("/items/{item_id}")
def replace_item(item_id: str, item: Item):
    return {"message": "Item replaced", "id": item_id}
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

- **`dependencies`** (`Sequence[Dependency] | None`) (기본값: `None`)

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

- **`generate_unique_id_function`** (`Callable[[routing.APIRoute], str]`) (기본값: `Default(generate_unique_id)`)

    생성된 OpenAPI에 표시되는 *경로 처리*의 고유 ID를 생성하는 데 사용할 함수를 사용자 정의합니다.

    API의 클라이언트나 SDK를 자동으로 생성할 때 특히 유용합니다.

    자세한 내용은 [클라이언트를 생성하는 방법에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/generate-clients/#custom-generate-unique-id-function)를 참고하세요.

- **`max_body_size`** (`int | None`) (기본값: `None`)

    파일과 multipart 오버헤드를 포함한 HTTP 요청 본문의 최대 전체 크기(바이트)입니다.

    더 구체적으로 설정한 제한은 이를 감싸는 기본값을 재정의합니다. `None`은 그 기본값을 상속하며, 설정된 제한이 없으면 본문 크기를 제한하지 않습니다. `0`은 빈 본문만 허용합니다.

    자세한 내용은 [요청 본문 크기 제한에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/request-body-limits/)를 참고하세요.

- **`form_limits`** (`_FormLimits | None`) (기본값: `None`)

    자동 폼 파싱의 제한입니다. `max_fields`와 `max_files`로 필드와 파일의 개수를, `max_part_size`로 텍스트 필드의 크기(바이트)를 설정합니다. 생략한 각 설정은 기본값을 상속합니다.

[`fastapi/applications.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/applications.py#L2193-L2595)의 소스 코드

<a id="fastapi.applications.FastAPI.post"></a>

### `post` {#fastapi.FastAPI.post}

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
from fastapi import FastAPI
from pydantic import BaseModel

class Item(BaseModel):
    name: str
    description: str | None = None

app = FastAPI()

@app.post("/items/")
def create_item(item: Item):
    return {"message": "Item created"}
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

- **`dependencies`** (`Sequence[Dependency] | None`) (기본값: `None`)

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

- **`generate_unique_id_function`** (`Callable[[routing.APIRoute], str]`) (기본값: `Default(generate_unique_id)`)

    생성된 OpenAPI에 표시되는 *경로 처리*의 고유 ID를 생성하는 데 사용할 함수를 사용자 정의합니다.

    API의 클라이언트나 SDK를 자동으로 생성할 때 특히 유용합니다.

    자세한 내용은 [클라이언트를 생성하는 방법에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/generate-clients/#custom-generate-unique-id-function)를 참고하세요.

- **`max_body_size`** (`int | None`) (기본값: `None`)

    파일과 multipart 오버헤드를 포함한 HTTP 요청 본문의 최대 전체 크기(바이트)입니다.

    더 구체적으로 설정한 제한은 이를 감싸는 기본값을 재정의합니다. `None`은 그 기본값을 상속하며, 설정된 제한이 없으면 본문 크기를 제한하지 않습니다. `0`은 빈 본문만 허용합니다.

    자세한 내용은 [요청 본문 크기 제한에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/request-body-limits/)를 참고하세요.

- **`form_limits`** (`_FormLimits | None`) (기본값: `None`)

    자동 폼 파싱의 제한입니다. `max_fields`와 `max_files`로 필드와 파일의 개수를, `max_part_size`로 텍스트 필드의 크기(바이트)를 설정합니다. 생략한 각 설정은 기본값을 상속합니다.

[`fastapi/applications.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/applications.py#L2597-L2999)의 소스 코드

<a id="fastapi.applications.FastAPI.delete"></a>

### `delete` {#fastapi.FastAPI.delete}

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
from fastapi import FastAPI

app = FastAPI()

@app.delete("/items/{item_id}")
def delete_item(item_id: str):
    return {"message": "Item deleted"}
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

- **`dependencies`** (`Sequence[Dependency] | None`) (기본값: `None`)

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

- **`generate_unique_id_function`** (`Callable[[routing.APIRoute], str]`) (기본값: `Default(generate_unique_id)`)

    생성된 OpenAPI에 표시되는 *경로 처리*의 고유 ID를 생성하는 데 사용할 함수를 사용자 정의합니다.

    API의 클라이언트나 SDK를 자동으로 생성할 때 특히 유용합니다.

    자세한 내용은 [클라이언트를 생성하는 방법에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/generate-clients/#custom-generate-unique-id-function)를 참고하세요.

- **`max_body_size`** (`int | None`) (기본값: `None`)

    파일과 multipart 오버헤드를 포함한 HTTP 요청 본문의 최대 전체 크기(바이트)입니다.

    더 구체적으로 설정한 제한은 이를 감싸는 기본값을 재정의합니다. `None`은 그 기본값을 상속하며, 설정된 제한이 없으면 본문 크기를 제한하지 않습니다. `0`은 빈 본문만 허용합니다.

    자세한 내용은 [요청 본문 크기 제한에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/request-body-limits/)를 참고하세요.

- **`form_limits`** (`_FormLimits | None`) (기본값: `None`)

    자동 폼 파싱의 제한입니다. `max_fields`와 `max_files`로 필드와 파일의 개수를, `max_part_size`로 텍스트 필드의 크기(바이트)를 설정합니다. 생략한 각 설정은 기본값을 상속합니다.

[`fastapi/applications.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/applications.py#L3001-L3398)의 소스 코드

<a id="fastapi.applications.FastAPI.options"></a>

### `options` {#fastapi.FastAPI.options}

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
from fastapi import FastAPI

app = FastAPI()

@app.options("/items/")
def get_item_options():
    return {"additions": ["Aji", "Guacamole"]}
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

- **`dependencies`** (`Sequence[Dependency] | None`) (기본값: `None`)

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

- **`generate_unique_id_function`** (`Callable[[routing.APIRoute], str]`) (기본값: `Default(generate_unique_id)`)

    생성된 OpenAPI에 표시되는 *경로 처리*의 고유 ID를 생성하는 데 사용할 함수를 사용자 정의합니다.

    API의 클라이언트나 SDK를 자동으로 생성할 때 특히 유용합니다.

    자세한 내용은 [클라이언트를 생성하는 방법에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/generate-clients/#custom-generate-unique-id-function)를 참고하세요.

- **`max_body_size`** (`int | None`) (기본값: `None`)

    파일과 multipart 오버헤드를 포함한 HTTP 요청 본문의 최대 전체 크기(바이트)입니다.

    더 구체적으로 설정한 제한은 이를 감싸는 기본값을 재정의합니다. `None`은 그 기본값을 상속하며, 설정된 제한이 없으면 본문 크기를 제한하지 않습니다. `0`은 빈 본문만 허용합니다.

    자세한 내용은 [요청 본문 크기 제한에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/request-body-limits/)를 참고하세요.

- **`form_limits`** (`_FormLimits | None`) (기본값: `None`)

    자동 폼 파싱의 제한입니다. `max_fields`와 `max_files`로 필드와 파일의 개수를, `max_part_size`로 텍스트 필드의 크기(바이트)를 설정합니다. 생략한 각 설정은 기본값을 상속합니다.

[`fastapi/applications.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/applications.py#L3400-L3797)의 소스 코드

<a id="fastapi.applications.FastAPI.head"></a>

### `head` {#fastapi.FastAPI.head}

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
from fastapi import FastAPI, Response

app = FastAPI()

@app.head("/items/", status_code=204)
def get_items_headers(response: Response):
    response.headers["X-Cat-Dog"] = "Alone in the world"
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

- **`dependencies`** (`Sequence[Dependency] | None`) (기본값: `None`)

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

- **`generate_unique_id_function`** (`Callable[[routing.APIRoute], str]`) (기본값: `Default(generate_unique_id)`)

    생성된 OpenAPI에 표시되는 *경로 처리*의 고유 ID를 생성하는 데 사용할 함수를 사용자 정의합니다.

    API의 클라이언트나 SDK를 자동으로 생성할 때 특히 유용합니다.

    자세한 내용은 [클라이언트를 생성하는 방법에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/generate-clients/#custom-generate-unique-id-function)를 참고하세요.

- **`max_body_size`** (`int | None`) (기본값: `None`)

    파일과 multipart 오버헤드를 포함한 HTTP 요청 본문의 최대 전체 크기(바이트)입니다.

    더 구체적으로 설정한 제한은 이를 감싸는 기본값을 재정의합니다. `None`은 그 기본값을 상속하며, 설정된 제한이 없으면 본문 크기를 제한하지 않습니다. `0`은 빈 본문만 허용합니다.

    자세한 내용은 [요청 본문 크기 제한에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/request-body-limits/)를 참고하세요.

- **`form_limits`** (`_FormLimits | None`) (기본값: `None`)

    자동 폼 파싱의 제한입니다. `max_fields`와 `max_files`로 필드와 파일의 개수를, `max_part_size`로 텍스트 필드의 크기(바이트)를 설정합니다. 생략한 각 설정은 기본값을 상속합니다.

[`fastapi/applications.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/applications.py#L3799-L4196)의 소스 코드

<a id="fastapi.applications.FastAPI.patch"></a>

### `patch` {#fastapi.FastAPI.patch}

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
from fastapi import FastAPI
from pydantic import BaseModel

class Item(BaseModel):
    name: str
    description: str | None = None

app = FastAPI()

@app.patch("/items/")
def update_item(item: Item):
    return {"message": "Item updated in place"}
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

- **`dependencies`** (`Sequence[Dependency] | None`) (기본값: `None`)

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

- **`generate_unique_id_function`** (`Callable[[routing.APIRoute], str]`) (기본값: `Default(generate_unique_id)`)

    생성된 OpenAPI에 표시되는 *경로 처리*의 고유 ID를 생성하는 데 사용할 함수를 사용자 정의합니다.

    API의 클라이언트나 SDK를 자동으로 생성할 때 특히 유용합니다.

    자세한 내용은 [클라이언트를 생성하는 방법에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/generate-clients/#custom-generate-unique-id-function)를 참고하세요.

- **`max_body_size`** (`int | None`) (기본값: `None`)

    파일과 multipart 오버헤드를 포함한 HTTP 요청 본문의 최대 전체 크기(바이트)입니다.

    더 구체적으로 설정한 제한은 이를 감싸는 기본값을 재정의합니다. `None`은 그 기본값을 상속하며, 설정된 제한이 없으면 본문 크기를 제한하지 않습니다. `0`은 빈 본문만 허용합니다.

    자세한 내용은 [요청 본문 크기 제한에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/request-body-limits/)를 참고하세요.

- **`form_limits`** (`_FormLimits | None`) (기본값: `None`)

    자동 폼 파싱의 제한입니다. `max_fields`와 `max_files`로 필드와 파일의 개수를, `max_part_size`로 텍스트 필드의 크기(바이트)를 설정합니다. 생략한 각 설정은 기본값을 상속합니다.

[`fastapi/applications.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/applications.py#L4198-L4600)의 소스 코드

<a id="fastapi.applications.FastAPI.trace"></a>

### `trace` {#fastapi.FastAPI.trace}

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
from fastapi import FastAPI

app = FastAPI()

@app.trace("/items/{item_id}")
def trace_item(item_id: str):
    return None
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

- **`dependencies`** (`Sequence[Dependency] | None`) (기본값: `None`)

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

- **`generate_unique_id_function`** (`Callable[[routing.APIRoute], str]`) (기본값: `Default(generate_unique_id)`)

    생성된 OpenAPI에 표시되는 *경로 처리*의 고유 ID를 생성하는 데 사용할 함수를 사용자 정의합니다.

    API의 클라이언트나 SDK를 자동으로 생성할 때 특히 유용합니다.

    자세한 내용은 [클라이언트를 생성하는 방법에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/generate-clients/#custom-generate-unique-id-function)를 참고하세요.

- **`max_body_size`** (`int | None`) (기본값: `None`)

    파일과 multipart 오버헤드를 포함한 HTTP 요청 본문의 최대 전체 크기(바이트)입니다.

    더 구체적으로 설정한 제한은 이를 감싸는 기본값을 재정의합니다. `None`은 그 기본값을 상속하며, 설정된 제한이 없으면 본문 크기를 제한하지 않습니다. `0`은 빈 본문만 허용합니다.

    자세한 내용은 [요청 본문 크기 제한에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/request-body-limits/)를 참고하세요.

- **`form_limits`** (`_FormLimits | None`) (기본값: `None`)

    자동 폼 파싱의 제한입니다. `max_fields`와 `max_files`로 필드와 파일의 개수를, `max_part_size`로 텍스트 필드의 크기(바이트)를 설정합니다. 생략한 각 설정은 기본값을 상속합니다.

[`fastapi/applications.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/applications.py#L4602-L4999)의 소스 코드

<a id="fastapi.applications.FastAPI.on_event"></a>

### `on_event` {#fastapi.FastAPI.on_event}

```python
on_event(event_type)
```

애플리케이션에 이벤트 핸들러를 추가합니다.

`on_event`는 사용 중단되었습니다. 대신 lifespan 의존성을 사용하세요.

자세한 내용은 [Lifespan 의존성에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/lifespan/#alternative-events-deprecated)를 참고하세요.

**매개변수:**

- **`event_type`** (`str`)

    이벤트의 유형입니다. `startup` 또는 `shutdown`입니다.

[`fastapi/applications.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/applications.py#L5010-L5037)의 소스 코드

<a id="fastapi.applications.FastAPI.middleware"></a>

### `middleware` {#fastapi.FastAPI.middleware}

```python
middleware(middleware_type)
```

애플리케이션에 미들웨어를 추가합니다.

자세한 내용은 [미들웨어에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/middleware/)를 참고하세요.

##### 예제

```python
import time
from typing import Awaitable, Callable

from fastapi import FastAPI, Request, Response

app = FastAPI()

@app.middleware("http")
async def add_process_time_header(
    request: Request, call_next: Callable[[Request], Awaitable[Response]]
) -> Response:
    start_time = time.time()
    response = await call_next(request)
    process_time = time.time() - start_time
    response.headers["X-Process-Time"] = str(process_time)
    return response
```

**매개변수:**

- **`middleware_type`** (`str`)

    미들웨어의 유형입니다. 현재는 `http`만 지원합니다.

[`fastapi/applications.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/applications.py#L5039-L5083)의 소스 코드

<a id="fastapi.applications.FastAPI.exception_handler"></a>

### `exception_handler` {#fastapi.FastAPI.exception_handler}

```python
exception_handler(exc_class_or_status_code)
```

앱에 예외 핸들러를 추가합니다.

자세한 내용은 [오류 처리에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/handling-errors/)를 참고하세요.

##### 예제

```python
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

class UnicornException(Exception):
    def __init__(self, name: str):
        self.name = name

app = FastAPI()

@app.exception_handler(UnicornException)
async def unicorn_exception_handler(request: Request, exc: UnicornException):
    return JSONResponse(
        status_code=418,
        content={"message": f"Oops! {exc.name} did something. There goes a rainbow..."},
    )
```

**매개변수:**

- **`exc_class_or_status_code`** (`int | type[Exception]`)

    처리할 Exception 클래스 또는 상태 코드입니다.

[`fastapi/applications.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/applications.py#L5085-L5130)의 소스 코드
