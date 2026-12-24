<!-- 원문: https://starlette.dev/ | Starlette 1.11.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

<p align="center">
  <img width="400px" src="../../starlette/img/starlette.svg" class="only-light" alt="starlette"/>
  <img width="400px" src="../../starlette/img/starlette_dark.svg" class="only-dark" alt="starlette"/>
</p>
<p align="center">
    <em>✨ 작지만 빛나는 ASGI 프레임워크. ✨</em>
</p>
<p align="center">
<a href="https://github.com/Kludex/starlette/actions">
    <img src="https://github.com/Kludex/starlette/workflows/Test%20Suite/badge.svg" alt="빌드 상태">
</a>
<a href="https://pypi.org/project/starlette/">
    <img src="https://badge.fury.io/py/starlette.svg" alt="패키지 버전">
</a>
<a href="https://pypi.org/project/starlette" target="_blank">
    <img src="https://img.shields.io/pypi/pyversions/starlette.svg?color=%2334D058" alt="지원하는 Python 버전">
</a>
<a href="https://discord.gg/RxKUF5JuHs">
    <img src="https://img.shields.io/discord/1051468649518616576?logo=discord&logoColor=ffffff&color=7389D8&labelColor=6A7EC2" alt="Discord">
</a>
</p>

---

**문서**: <a href="https://starlette.dev/" target="_blank">https://starlette.dev</a>

**소스 코드**: <a href="https://github.com/Kludex/starlette" target="_blank">https://github.com/Kludex/starlette</a>

---

# 소개

Starlette은 가벼운 [ASGI][asgi] 프레임워크이자 툴킷으로,
Python으로 비동기 웹 서비스를 구축하는 데 이상적입니다.

프로덕션에서 바로 사용할 수 있으며, 다음 기능을 제공합니다.

* 가볍고 복잡도가 낮은 HTTP 웹 프레임워크.
* 웹소켓 지원.
* 프로세스 내 백그라운드 작업.
* 시작 및 종료 이벤트.
* `httpx2` 기반의 테스트 클라이언트.
* CORS, GZip, 정적 파일, 스트리밍 응답.
* 세션과 쿠키 지원.
* 100% 테스트 커버리지.
* 100% 타입 어노테이션이 적용된 코드베이스.
* 적은 수의 필수 의존성.
* `asyncio` 및 `trio` 백엔드와 호환.
* [독립적인 벤치마크에서][techempower] 입증된 뛰어난 전반적 성능.


## 후원

[후원자가 되어](https://marcelotryle.com/sponsors/) Starlette이 지속적으로 유지 관리될 수 있도록 도와주세요.

**현재 후원자:**

[Sponsors](https://marcelotryle.com/sponsors/)

<div style="display: flex; flex-wrap: wrap; gap: 2rem; align-items: center; margin: 1rem 0;">
    <a href="https://fastapi.tiangolo.com">
        
    </a>
</div>

## 설치

```shell
pip install starlette
```

[uvicorn](https://uvicorn.dev)과 같은 ASGI 서버나 [그 밖의 ASGI 서버 구현](https://asgi.readthedocs.io/en/latest/implementations.html#servers) 중 하나도 설치해야 합니다.

```shell
pip install uvicorn
```

## 예제

```python title="main.py"
from starlette.applications import Starlette
from starlette.responses import JSONResponse
from starlette.routing import Route


async def homepage(request):
    return JSONResponse({'hello': 'world'})


app = Starlette(debug=True, routes=[
    Route('/', homepage),
])
```

그런 다음 애플리케이션을 실행합니다.

```shell
uvicorn main:app
```

## 의존성

Starlette은 `anyio`만 필수로 요구하며, 다음 의존성은 선택 사항입니다.

* [`httpx2`][httpx2] - `TestClient`를 사용하려면 필요합니다.
* [`jinja2`][jinja2] - `Jinja2Templates`를 사용하려면 필요합니다.
* [`opentelemetry-api`][opentelemetry-api] - `OpenTelemetryMiddleware`에 필요합니다.
* [`python-multipart`][python-multipart] - `request.form()`으로 폼 파싱을 지원하려면 필요합니다.
* [`itsdangerous`][itsdangerous] - `SessionMiddleware` 지원에 필요합니다.
* [`pyyaml`][pyyaml] - `SchemaGenerator` 지원에 필요합니다.

`pip install starlette[full]`로 이 모두를 설치할 수 있습니다.

## 프레임워크 또는 툴킷

Starlette은 완전한 프레임워크로도, ASGI 툴킷으로도 사용할 수 있게 설계되었습니다.
모든 구성 요소를 독립적으로 사용할 수 있습니다.

```python title="main.py"
from starlette.responses import PlainTextResponse


async def app(scope, receive, send):
    assert scope['type'] == 'http'
    response = PlainTextResponse('Hello, world!')
    await response(scope, receive, send)
```

`main.py`에 있는 `app` 애플리케이션을 실행합니다.

```shell
$ uvicorn main:app
INFO: Started server process [11509]
INFO: Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
```

코드가 변경될 때 자동으로 다시 로드하려면 `--reload` 옵션으로 uvicorn을 실행하세요.

## 모듈성

Starlette의 설계 기반인 모듈성은 어떤 ASGI 프레임워크 사이에서도 공유할 수 있는
재사용 가능한 구성 요소를 만들도록 장려합니다. 이를 통해 공유 미들웨어와
마운트 가능한 애플리케이션의 생태계가 만들어질 수 있습니다.

API가 깔끔하게 분리되어 있어 각 구성 요소를 따로 떼어 이해하기도
더 쉽습니다.

---

<p align="center"><i>Starlette은 <a href="https://github.com/Kludex/starlette/blob/main/LICENSE.md">BSD 라이선스</a> 코드입니다.<br/>정성을 다해 설계하고 만들었습니다.</i></br>&mdash; ⭐️ &mdash;</p>

[asgi]: https://asgi.readthedocs.io/en/latest/
[httpx2]: https://pypi.org/project/httpx2/
[jinja2]: https://jinja.palletsprojects.com/
[opentelemetry-api]: https://opentelemetry.io/docs/languages/python/api/
[python-multipart]: https://multipart.fastapiexpert.com/
[itsdangerous]: https://itsdangerous.palletsprojects.com/
[sqlalchemy]: https://www.sqlalchemy.org
[pyyaml]: https://pyyaml.org/wiki/PyYAMLDocumentation
[techempower]: https://github.com/TechEmpower/FrameworkBenchmarks
