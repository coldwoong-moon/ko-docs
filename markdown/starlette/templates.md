<!-- 원문: https://starlette.dev/templates/ | Starlette 1.11.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

Starlette은 특정 템플릿 엔진에 _엄격하게_ 결합되어 있지 않지만,
Jinja2는 훌륭한 선택입니다.

### starlette.templating.Jinja2Templates

```python
Jinja2Templates(
    directory: str | PathLike[str] | Sequence[str | PathLike[str]],
    *,
    context_processors: list[Callable[[Request], dict[str, Any]]] | None=None,
)

Jinja2Templates(
    *,
    env: jinja2.Environment,
    context_processors: list[Callable[[Request], dict[str, Any]]] | None=None,
)
```

Jinja2 템플릿 렌더러.

**예:**

```python
from starlette.templating import Jinja2Templates

templates = Jinja2Templates(directory="templates")

async def homepage(request: Request) -> Response:
    return templates.TemplateResponse(request, "index.html")
```

Starlette은 `jinja2`를 설정하는 간단한 방법을 제공합니다. 아마도 기본적으로
이 방법을 사용하는 것이 좋을 것입니다.

```python
from starlette.applications import Starlette
from starlette.routing import Route, Mount
from starlette.templating import Jinja2Templates
from starlette.staticfiles import StaticFiles


templates = Jinja2Templates(directory='templates')

async def homepage(request):
    return templates.TemplateResponse(request, 'index.html')

routes = [
    Route('/', endpoint=homepage),
    Mount('/static', StaticFiles(directory='static'), name='static')
]

app = Starlette(debug=True, routes=routes)
```

들어오는 `request` 인스턴스를 템플릿 컨텍스트의 일부로 반드시 포함해야 한다는 점에
유의하세요.

Jinja2 템플릿 컨텍스트에는 `url_for` 함수가 자동으로 포함되므로,
애플리케이션 안의 다른 페이지로 올바르게 하이퍼링크를 걸 수 있습니다.

예를 들어 HTML 템플릿 안에서 정적 파일로 링크할 수 있습니다.

```html
<link href="{{ url_for('static', path='/css/bootstrap.min.css') }}" rel="stylesheet" />
```

`url_for`는 들어오는 요청으로부터 만든 절대 URL을 반환합니다. 프록시 뒤에서는 그 URL의
스킴이나 호스트가 잘못될 수 있습니다. 사이트 내부 링크에는 대신 URL의 `path`를 사용하세요.

```html
<link href="{{ url_for('static', path='/css/bootstrap.min.css').path }}" rel="stylesheet" />
```

[사이트 내부 링크의 경로](routing.md#paths-for-links-within-your-site)와
[프록시 뒤에서의 절대 URL](routing.md#absolute-urls-behind-a-proxy)을 참고하세요.

[사용자 정의 필터][jinja2]를 사용하려면 `Jinja2Templates`의 `env` 프로퍼티를
업데이트해야 합니다.

```python
from commonmark import commonmark
from starlette.templating import Jinja2Templates

def marked_filter(text):
    return commonmark(text)

templates = Jinja2Templates(directory='templates')
templates.env.filters['marked'] = marked_filter
```


## 사용자 정의 jinja2.Environment 인스턴스 사용

Starlette은 미리 설정된 [`jinja2.Environment`](https://jinja.palletsprojects.com/en/3.0.x/api/#api) 인스턴스도 받습니다.


```python
import jinja2
from starlette.templating import Jinja2Templates

env = jinja2.Environment(...)
templates = Jinja2Templates(env=env)
```


## 자동 이스케이프

`directory` 인수를 사용하면 Starlette은 [`jinja2.select_autoescape()`](https://jinja.palletsprojects.com/en/stable/api/#jinja2.select_autoescape)를 사용해
`.html`, `.htm`, `.xml` 템플릿에 대해 기본적으로 자동 이스케이프를 활성화합니다.

이는 사용자가 제공한 콘텐츠를 템플릿에 렌더링하기 전에 이스케이프하여
크로스 사이트 스크립팅(XSS) 취약점을 방지합니다. 예를 들어 사용자가
이름으로 `<script>alert('XSS')</script>`를 제출하면 JavaScript로 실행되지 않고
`&lt;script&gt;alert('XSS')&lt;/script&gt;`로 렌더링됩니다.

## 컨텍스트 프로세서

컨텍스트 프로세서는 템플릿 컨텍스트에 병합할 딕셔너리를 반환하는 함수입니다.
모든 함수는 `request` 인수 하나만 받으며, 컨텍스트에 추가할 딕셔너리를 반환해야 합니다.

템플릿 프로세서의 일반적인 용도는 공유 변수로 템플릿 컨텍스트를 확장하는 것입니다.

```python
import typing
from starlette.requests import Request

def app_context(request: Request) -> typing.Dict[str, typing.Any]:
    return {'app': request.app}
```

### 컨텍스트 프로세서 등록

컨텍스트 프로세서를 `Jinja2Templates` 클래스의 `context_processors` 인수로 전달하세요.

```python
import typing

from starlette.requests import Request
from starlette.templating import Jinja2Templates

def app_context(request: Request) -> typing.Dict[str, typing.Any]:
    return {'app': request.app}

templates = Jinja2Templates(
    directory='templates', context_processors=[app_context]
)
```

!!! info "정보"
    비동기 함수는 컨텍스트 프로세서로 지원되지 않습니다.

## 템플릿 응답 테스트

테스트 클라이언트를 사용하면 템플릿 응답에 `.template`과 `.context`
어트리뷰트가 포함됩니다.

```python
from starlette.testclient import TestClient


def test_homepage():
    client = TestClient(app)
    response = client.get("/")
    assert response.status_code == 200
    assert response.template.name == 'index.html'
    assert "request" in response.context
```

## 비동기 템플릿 렌더링

Jinja2는 비동기 템플릿 렌더링을 지원하지만, 일반적으로는 데이터베이스 조회나
그 밖의 I/O 작업을 호출하는 로직을 템플릿에 두지 않는 것을
권장합니다.

대신 엔드포인트에서 모든 I/O를 수행하도록 할 것을 권장합니다.
예를 들어 뷰 안에서 데이터베이스 쿼리를 모두 완전히 평가하고
최종 결과를 컨텍스트에 포함하세요.

[jinja2]: https://jinja.palletsprojects.com/en/3.0.x/api/?highlight=environment#writing-filters
[pathlike]: https://docs.python.org/3/library/os.html#os.PathLike
