<!-- 원문: https://fastapi.tiangolo.com/reference/templating/ | FastAPI 0.168.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 템플릿 - `Jinja2Templates`

`Jinja2Templates` 클래스를 사용하여 Jinja 템플릿을 렌더링할 수 있습니다.

자세한 내용은 [템플릿에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/templates/)를 참고하세요.

`fastapi.templating`에서 직접 임포트할 수 있습니다.

```python
from fastapi.templating import Jinja2Templates
```

<a id="starlette.templating.Jinja2Templates"></a>

## `fastapi.templating.Jinja2Templates` {#fastapi.templating.Jinja2Templates}

```python
Jinja2Templates(directory, *, context_processors=None)
Jinja2Templates(*, env, context_processors=None)
Jinja2Templates(directory=None, *, context_processors=None, env=None)
```

Jinja2 템플릿 렌더러입니다.

!!! example "Example"
    ```python
    from starlette.templating import Jinja2Templates

    templates = Jinja2Templates(directory="templates")

    async def homepage(request: Request) -> Response:
        return templates.TemplateResponse(request, "index.html")
    ```

[`starlette/templating.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/templating.py#L84-L99)의 소스 코드

<a id="starlette.templating.Jinja2Templates.context_processors"></a>

### `context_processors` {#fastapi.templating.Jinja2Templates.context_processors}

`instance-attribute`

```python
context_processors = context_processors or []
```

<a id="starlette.templating.Jinja2Templates.env"></a>

### `env` {#fastapi.templating.Jinja2Templates.env}

`instance-attribute`

```python
env = jinja2.Environment(loader=loader, autoescape=jinja2.select_autoescape())
```

<a id="starlette.templating.Jinja2Templates.get_template"></a>

### `get_template` {#fastapi.templating.Jinja2Templates.get_template}

```python
get_template(name)
```

[`starlette/templating.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/templating.py#L114-L115)의 소스 코드

<a id="starlette.templating.Jinja2Templates.TemplateResponse"></a>

### `TemplateResponse` {#fastapi.templating.Jinja2Templates.TemplateResponse}

```python
TemplateResponse(
    request,
    name,
    context=None,
    status_code=200,
    headers=None,
    media_type=None,
    background=None,
)
```

템플릿을 렌더링하고 HTML 응답을 반환합니다.

**매개변수:**

- **`request`** (`Request`)

    들어오는 요청 인스턴스입니다.

- **`name`** (`str`)

    렌더링할 템플릿 파일 이름입니다.

- **`context`** (`dict[str, Any] | None`) (기본값: `None`)

    템플릿에 전달할 변수입니다.

- **`status_code`** (`int`) (기본값: `200`)

    응답의 HTTP 상태 코드입니다.

- **`headers`** (`Mapping[str, str] | None`) (기본값: `None`)

    응답에 포함할 추가 헤더입니다.

- **`media_type`** (`str | None`) (기본값: `None`)

    응답의 미디어 타입입니다.

- **`background`** (`BackgroundTask | None`) (기본값: `None`)

    응답이 전송된 후 실행할 백그라운드 작업입니다.

**반환:**

- `_TemplateResponse`

    렌더링된 템플릿 내용이 담긴 HTML 응답입니다.

[`starlette/templating.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/templating.py#L117-L156)의 소스 코드
