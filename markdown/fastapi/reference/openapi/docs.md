<!-- 원문: https://fastapi.tiangolo.com/reference/openapi/docs/ | FastAPI 0.168.4 | 라이선스: MIT | 번역 상태: 완료 -->

# OpenAPI `docs`

Swagger UI(기본적으로 `/docs`)와 ReDoc(기본적으로 `/redoc`)을 포함하여 OpenAPI 자동 UI 문서를 처리하는 유틸리티입니다.

## `fastapi.openapi.docs.get_swagger_ui_html` {#fastapi.openapi.docs.get_swagger_ui_html}

```python
get_swagger_ui_html(
    *,
    openapi_url,
    title,
    swagger_js_url='https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui-bundle.js',
    swagger_css_url='https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui.css',
    swagger_favicon_url='https://fastapi.tiangolo.com/img/favicon.png',
    oauth2_redirect_url=None,
    init_oauth=None,
    swagger_ui_parameters=None,
)
```

대화형 API 문서(보통 `/docs`에서 제공)를 위해 Swagger UI를 로드하는 HTML을 생성하여 반환합니다.

일부를 재정의해야 할 때만 이 함수를 직접 호출합니다. 예를 들어 Swagger UI의 JavaScript와 CSS를 로드하는 데 사용할 URL을 재정의할 때입니다.

자세한 내용은 [Swagger UI 구성에 관한 FastAPI 문서](https://fastapi.tiangolo.com/how-to/configure-swagger-ui/)와 [커스텀 Docs UI 정적 에셋(자체 호스팅)에 관한 FastAPI 문서](https://fastapi.tiangolo.com/how-to/custom-docs-ui-assets/)를 참고하세요.

**매개변수:**

- **`openapi_url`** (`str`)

    Swagger UI가 로드하여 사용할 OpenAPI URL입니다.

    보통 FastAPI가 기본 URL인 `/openapi.json`을 사용하여 자동으로 처리합니다.

    자세한 내용은 [조건부 OpenAPI에 관한 FastAPI 문서](https://fastapi.tiangolo.com/how-to/conditional-openapi/#conditional-openapi-from-settings-and-env-vars)를 참고하세요.

- **`title`** (`str`)

    HTML `<title>`의 내용으로, 보통 브라우저 탭에 표시됩니다.

    자세한 내용은 [커스텀 Docs UI 정적 에셋에 관한 FastAPI 문서](https://fastapi.tiangolo.com/how-to/custom-docs-ui-assets/)를 참고하세요.

- **`swagger_js_url`** (`str`) (기본값: `'https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui-bundle.js'`)

    Swagger UI JavaScript를 로드하는 데 사용할 URL입니다.

    보통 CDN URL로 설정합니다.

    자세한 내용은 [커스텀 Docs UI 정적 에셋에 관한 FastAPI 문서](https://fastapi.tiangolo.com/how-to/custom-docs-ui-assets/)를 참고하세요.

- **`swagger_css_url`** (`str`) (기본값: `'https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui.css'`)

    Swagger UI CSS를 로드하는 데 사용할 URL입니다.

    보통 CDN URL로 설정합니다.

    자세한 내용은 [커스텀 Docs UI 정적 에셋에 관한 FastAPI 문서](https://fastapi.tiangolo.com/how-to/custom-docs-ui-assets/)를 참고하세요.

- **`swagger_favicon_url`** (`str`) (기본값: `'https://fastapi.tiangolo.com/img/favicon.png'`)

    사용할 파비콘의 URL입니다. 보통 브라우저 탭에 표시됩니다.

- **`oauth2_redirect_url`** (`str | None`) (기본값: `None`)

    OAuth2 리디렉션 URL입니다. 보통 FastAPI가 자동으로 처리합니다.

    자세한 내용은 [커스텀 Docs UI 정적 에셋에 관한 FastAPI 문서](https://fastapi.tiangolo.com/how-to/custom-docs-ui-assets/)를 참고하세요.

- **`init_oauth`** (`dict[str, Any] | None`) (기본값: `None`)

    Swagger UI OAuth2 초기화 구성이 담긴 딕셔너리입니다.

    사용 가능한 구성 옵션에 관한 자세한 내용은 [Swagger UI 문서](https://swagger.io/docs/open-source-tools/swagger-ui/usage/oauth2/)를 참고하세요.

- **`swagger_ui_parameters`** (`dict[str, Any] | None`) (기본값: `None`)

    Swagger UI의 구성 매개변수입니다.

    기본값은 [swagger_ui_default_parameters](#fastapi.openapi.docs.swagger_ui_default_parameters)입니다.

    자세한 내용은 [Swagger UI를 구성하는 방법에 관한 FastAPI 문서](https://fastapi.tiangolo.com/how-to/configure-swagger-ui/)를 참고하세요.

[`fastapi/openapi/docs.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/docs.py#L40-L194)의 소스 코드

## `fastapi.openapi.docs.get_redoc_html` {#fastapi.openapi.docs.get_redoc_html}

```python
get_redoc_html(
    *,
    openapi_url,
    title,
    redoc_js_url='https://cdn.jsdelivr.net/npm/redoc@2/bundles/redoc.standalone.js',
    redoc_favicon_url='https://fastapi.tiangolo.com/img/favicon.png',
    with_google_fonts=True,
)
```

대체 API 문서(보통 `/redoc`에서 제공)를 위해 ReDoc을 로드하는 HTML 응답을 생성하여 반환합니다.

일부를 재정의해야 할 때만 이 함수를 직접 호출합니다. 예를 들어 ReDoc의 JavaScript와 CSS를 로드하는 데 사용할 URL을 재정의할 때입니다.

자세한 내용은 [커스텀 Docs UI 정적 에셋(자체 호스팅)에 관한 FastAPI 문서](https://fastapi.tiangolo.com/how-to/custom-docs-ui-assets/)를 참고하세요.

**매개변수:**

- **`openapi_url`** (`str`)

    ReDoc이 로드하여 사용할 OpenAPI URL입니다.

    보통 FastAPI가 기본 URL인 `/openapi.json`을 사용하여 자동으로 처리합니다.

    자세한 내용은 [조건부 OpenAPI에 관한 FastAPI 문서](https://fastapi.tiangolo.com/how-to/conditional-openapi/#conditional-openapi-from-settings-and-env-vars)를 참고하세요.

- **`title`** (`str`)

    HTML `<title>`의 내용으로, 보통 브라우저 탭에 표시됩니다.

    자세한 내용은 [커스텀 Docs UI 정적 에셋에 관한 FastAPI 문서](https://fastapi.tiangolo.com/how-to/custom-docs-ui-assets/)를 참고하세요.

- **`redoc_js_url`** (`str`) (기본값: `'https://cdn.jsdelivr.net/npm/redoc@2/bundles/redoc.standalone.js'`)

    ReDoc JavaScript를 로드하는 데 사용할 URL입니다.

    보통 CDN URL로 설정합니다.

    자세한 내용은 [커스텀 Docs UI 정적 에셋에 관한 FastAPI 문서](https://fastapi.tiangolo.com/how-to/custom-docs-ui-assets/)를 참고하세요.

- **`redoc_favicon_url`** (`str`) (기본값: `'https://fastapi.tiangolo.com/img/favicon.png'`)

    사용할 파비콘의 URL입니다. 보통 브라우저 탭에 표시됩니다.

- **`with_google_fonts`** (`bool`) (기본값: `True`)

    Google Fonts를 로드하여 사용합니다.

[`fastapi/openapi/docs.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/docs.py#L197-L298)의 소스 코드

## `fastapi.openapi.docs.get_swagger_ui_oauth2_redirect_html` {#fastapi.openapi.docs.get_swagger_ui_oauth2_redirect_html}

```python
get_swagger_ui_oauth2_redirect_html()
```

Swagger UI의 OAuth2 리디렉션을 위한 HTML 응답을 생성합니다.

보통은 사용하거나 변경할 필요가 없습니다.

[`fastapi/openapi/docs.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/docs.py#L301-L389)의 소스 코드

## `fastapi.openapi.docs.swagger_ui_default_parameters` {#fastapi.openapi.docs.swagger_ui_default_parameters}

`module-attribute`

```python
swagger_ui_default_parameters = {'dom_id': '#swagger-ui', 'layout': 'BaseLayout', 'deepLinking': True, 'showExtensions': True, 'showCommonExtensions': True}
```

Swagger UI의 기본 구성입니다.

필요한 다른 구성을 추가하기 위한 템플릿으로 사용할 수 있습니다.
