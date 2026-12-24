<!-- 원문: https://starlette.dev/staticfiles/ | Starlette 1.11.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->


Starlette에는 지정한 디렉터리의 파일을 제공하는 `StaticFiles` 클래스도 있습니다.

### StaticFiles

시그니처: `StaticFiles(directory=None, packages=None, html=False, check_dir=True, follow_symlink=False)`

* `directory` - 디렉터리 경로를 나타내는 문자열 또는 [os.PathLike][pathlike].
* `packages` - python 패키지를 나타내는 문자열의 리스트 또는 문자열 튜플의 리스트.
* `html` - HTML 모드로 실행합니다. 디렉터리에 `index.html`이 있으면 자동으로 불러옵니다.
* `check_dir` - 인스턴스화할 때 디렉터리가 존재하는지 확인합니다. 기본값은 `True`입니다.
* `follow_symlink` - 파일과 디렉터리의 심볼릭 링크를 따라갈지를 나타내는 불리언. 기본값은 `False`입니다.

이 ASGI 애플리케이션을 Starlette의 라우팅과 결합하면 포괄적인 정적 파일 제공 기능을
구현할 수 있습니다.

```python
from starlette.applications import Starlette
from starlette.routing import Mount
from starlette.staticfiles import StaticFiles


routes = [
    ...
    Mount('/static', app=StaticFiles(directory='static'), name="static"),
]

app = Starlette(routes=routes)
```

일치하지 않는 요청에 대해 정적 파일은 "404 Not found" 또는 "405 Method not allowed"
응답을 보냅니다. HTML 모드에서 `404.html` 파일이 있으면
404 응답으로 표시됩니다.

`packages` 옵션을 사용하면 python 패키지 안에 있는 "static" 디렉터리를 포함할 수 있습니다.
Python "bootstrap4" 패키지가 그 예입니다.

```python
from starlette.applications import Starlette
from starlette.routing import Mount
from starlette.staticfiles import StaticFiles


routes=[
    ...
    Mount('/static', app=StaticFiles(directory='static', packages=['bootstrap4']), name="static"),
]

app = Starlette(routes=routes)
```

기본적으로 `StaticFiles`는 각 패키지에서 `statics` 디렉터리를 찾으며,
문자열 튜플을 지정하여 기본 디렉터리를 바꿀 수 있습니다.

```python
routes=[
    ...
    Mount('/static', app=StaticFiles(packages=[('bootstrap4', 'static')]), name="static"),
]
```

정적 파일을 포함하는 데 Python 패키징을 사용하는 대신 "static" 디렉터리 안에
직접 두는 편을 선호할 수도 있지만, 재사용 가능한 구성 요소를 묶는 데는
패키징이 유용할 수 있습니다.

[pathlike]: https://docs.python.org/3/library/os.html#os.PathLike
