<!-- 원문: https://uvicorn.dev/ | Uvicorn 0.58.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

<style>
  .md-typeset h1,
  .md-content__button {
    display: none;
  }
</style>

<p align="center">
  <img width="320" height="320" src="../../uvicorn/uvicorn.png.webp" alt='uvicorn'>
</p>

<p align="center">
<em>Python을 위한 ASGI 웹 서버.</em>
</p>

<p align="center">
<a href="https://github.com/Kludex/uvicorn/actions">
    <img src="https://github.com/Kludex/uvicorn/workflows/Test%20Suite/badge.svg" alt="Test Suite">
</a>
<a href="https://pypi.org/project/uvicorn/">
    <img src="https://badge.fury.io/py/uvicorn.svg" alt="Package version">
</a>
<a href="https://pypi.org/project/uvicorn" target="_blank">
    <img src="https://img.shields.io/pypi/pyversions/uvicorn.svg?color=%2334D058" alt="Supported Python versions">
</a>
<a href="https://discord.gg/RxKUF5JuHs">
    <img src="https://img.shields.io/discord/1051468649518616576?logo=discord&logoColor=ffffff&color=7389D8&labelColor=6A7EC2" alt="Discord">
</a>
</p>

---

**문서**: [https://uvicorn.dev](https://uvicorn.dev)

**소스 코드**: [https://www.github.com/Kludex/uvicorn](https://www.github.com/Kludex/uvicorn)

---

**Uvicorn**은 Python을 위한 [ASGI](concepts/asgi.md) 웹 서버 구현입니다.

최근까지 Python에는 비동기 프레임워크를 위한 최소한의 저수준 서버/애플리케이션 인터페이스가 없었습니다. [ASGI 명세](https://asgi.readthedocs.io/en/latest/)가 이 틈을 메우며, 이제 모든 비동기 프레임워크에서 함께 쓸 수 있는 공통 도구를 만들기 시작할 수 있게 되었습니다.

Uvicorn은 현재 **HTTP/1.1**, **HTTP/2**, **WebSockets**를 지원합니다.

## 후원

[후원자가 되어](https://marcelotryle.com/sponsors/) Uvicorn이 계속 유지되고 지속될 수 있도록 도와주세요.

**현재 후원자:**

[후원자](https://marcelotryle.com/sponsors/)

<div style="display: flex; flex-wrap: wrap; gap: 2rem; align-items: center; margin: 1rem 0;">
    <a href="https://fastapi.tiangolo.com">
        
    </a>
</div>

## 빠른 시작

**Uvicorn**은 [PyPI](https://pypi.org/project/uvicorn/)에서 받을 수 있으므로 설치는 다음과 같이 간단합니다:

=== "pip"
    ```bash
    pip install uvicorn
    ```

=== "uv"
    ```bash
    uv add uvicorn
    ```

자세한 내용은 [설치 문서](installation.md)를 참고하세요.

---

Uvicorn으로 실행할 간단한 ASGI 애플리케이션을 만들어 봅시다:

```python title="main.py"
async def app(scope, receive, send):
    assert scope['type'] == 'http'

    await send({
        'type': 'http.response.start',
        'status': 200,
        'headers': [
            (b'content-type', b'text/plain'),
            (b'content-length', b'13'),
        ],
    })
    await send({
        'type': 'http.response.body',
        'body': b'Hello, world!',
    })
```

그런 다음 Uvicorn으로 실행할 수 있습니다:

```shell
uvicorn main:app
```

---

## 사용법

uvicorn 명령줄 도구는 애플리케이션을 실행하는 가장 쉬운 방법입니다.

### 명령줄 옵션

전체 명령줄 옵션을 보려면 `uvicorn --help`를 실행하세요.

자세한 내용은 [설정 문서](settings.md)를 참고하세요.

### 프로그래밍 방식으로 실행하기

애플리케이션에서 uvicorn을 직접 실행하는 방법은 여러 가지가 있습니다.

#### `uvicorn.run`

`uvicorn` 명령줄 인터페이스에 해당하는 프로그래밍 방식을 찾는다면 `uvicorn.run()`을 사용하세요:

```py title="main.py"
import uvicorn

async def app(scope, receive, send):
    ...

if __name__ == "__main__":
    uvicorn.run("main:app", port=5000, log_level="info")
```

#### `Config`와 `Server` 인스턴스

설정과 서버 수명 주기를 더 세밀하게 제어하려면 `uvicorn.Config`와 `uvicorn.Server`를 사용하세요:

```py title="main.py"
import uvicorn

async def app(scope, receive, send):
    ...

if __name__ == "__main__":
    config = uvicorn.Config("main:app", port=5000, log_level="info")
    server = uvicorn.Server(config)
    server.run()
```

이미 실행 중인 비동기 환경에서 Uvicorn을 실행하고 싶다면 대신 `uvicorn.Server.serve()`를 사용하세요:

```py title="main.py"
import asyncio
import uvicorn

async def app(scope, receive, send):
    ...

async def main():
    config = uvicorn.Config("main:app", port=5000, log_level="info")
    server = uvicorn.Server(config)
    await server.serve()

if __name__ == "__main__":
    asyncio.run(main())
```

### Gunicorn으로 실행하기

!!! warning "경고"
    `uvicorn.workers` 모듈은 사용이 중단되었으며 앞으로의 릴리스에서 제거될 예정입니다.

    대신 [`uvicorn-worker`](https://github.com/Kludex/uvicorn-worker) 패키지를 사용해야 합니다.

    ```bash
    python -m pip install uvicorn-worker
    ```

[Gunicorn](https://gunicorn.org/)은 성숙하고 기능을 모두 갖춘 서버이자 프로세스 관리자입니다.

Uvicorn에는 Gunicorn 워커 클래스가 포함되어 있어, Uvicorn의 성능상 이점을 모두 누리면서 ASGI 애플리케이션을 실행하는 동시에 Gunicorn의 완전한 프로세스 관리 기능도 사용할 수 있습니다.

이를 통해 워커 프로세스의 수를 즉석에서 늘리거나 줄이고, 워커 프로세스를 정상적으로 재시작하거나, 중단 시간 없이 서버를 업그레이드할 수 있습니다.

프로덕션 배포에는 uvicorn 워커 클래스와 함께 gunicorn을 사용할 것을 권장합니다.

```
gunicorn example:app -w 4 -k uvicorn.workers.UvicornWorker
```

[PyPy](https://pypy.org/)와 호환되는 구성에는 `uvicorn.workers.UvicornH11Worker`를 사용하세요.

자세한 내용은 [배포 문서](deployment/index.md)를 참고하세요.

### 애플리케이션 팩토리

`--factory` 플래그를 사용하면 애플리케이션 인스턴스에서 직접이 아니라 팩토리 함수에서 애플리케이션을 로드할 수 있습니다. 팩토리는 인자 없이 호출되며 ASGI 애플리케이션을 반환해야 합니다.

```py title="main.py"
def create_app():
    app = ...
    return app
```

```shell
uvicorn --factory main:create_app
```
