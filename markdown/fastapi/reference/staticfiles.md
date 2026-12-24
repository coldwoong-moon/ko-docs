<!-- 원문: https://fastapi.tiangolo.com/reference/staticfiles/ | FastAPI 0.168.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 정적 파일 - `StaticFiles`

`StaticFiles` 클래스를 사용하여 JavaScript, CSS, 이미지 등의 정적 파일을 제공할 수 있습니다.

자세한 내용은 [정적 파일에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/static-files/)를 참고하세요.

`fastapi.staticfiles`에서 직접 임포트할 수 있습니다.

```python
from fastapi.staticfiles import StaticFiles
```

<a id="starlette.staticfiles.StaticFiles"></a>

## `fastapi.staticfiles.StaticFiles` {#fastapi.staticfiles.StaticFiles}

```python
StaticFiles(
    *,
    directory=None,
    packages=None,
    html=False,
    check_dir=True,
    follow_symlink=False,
)
```

[`starlette/staticfiles.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/staticfiles.py#L41-L57)의 소스 코드

<a id="starlette.staticfiles.StaticFiles.directory"></a>

### `directory` {#fastapi.staticfiles.StaticFiles.directory}

`instance-attribute`

```python
directory = directory
```

<a id="starlette.staticfiles.StaticFiles.packages"></a>

### `packages` {#fastapi.staticfiles.StaticFiles.packages}

`instance-attribute`

```python
packages = packages
```

<a id="starlette.staticfiles.StaticFiles.all_directories"></a>

### `all_directories` {#fastapi.staticfiles.StaticFiles.all_directories}

`instance-attribute`

```python
all_directories = self.get_directories(directory, packages)
```

<a id="starlette.staticfiles.StaticFiles.html"></a>

### `html` {#fastapi.staticfiles.StaticFiles.html}

`instance-attribute`

```python
html = html
```

<a id="starlette.staticfiles.StaticFiles.config_checked"></a>

### `config_checked` {#fastapi.staticfiles.StaticFiles.config_checked}

`instance-attribute`

```python
config_checked = False
```

<a id="starlette.staticfiles.StaticFiles.follow_symlink"></a>

### `follow_symlink` {#fastapi.staticfiles.StaticFiles.follow_symlink}

`instance-attribute`

```python
follow_symlink = follow_symlink
```

<a id="starlette.staticfiles.StaticFiles.get_directories"></a>

### `get_directories` {#fastapi.staticfiles.StaticFiles.get_directories}

```python
get_directories(directory=None, packages=None)
```

주어진 `directory`와 `packages` 인수에 대해, 정적 파일을 제공하는 데 사용해야 하는 모든 디렉터리의 리스트를 반환합니다.

[`starlette/staticfiles.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/staticfiles.py#L59-L86)의 소스 코드

<a id="starlette.staticfiles.StaticFiles.get_path"></a>

### `get_path` {#fastapi.staticfiles.StaticFiles.get_path}

```python
get_path(scope)
```

주어진 ASGI 스코프에 대해, 제공할 `path` 문자열을 반환합니다. 이 문자열은 OS별 경로 구분자를 사용하며 '..', '.' 구성 요소는 모두 제거됩니다.

[`starlette/staticfiles.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/staticfiles.py#L107-L113)의 소스 코드

<a id="starlette.staticfiles.StaticFiles.get_response"></a>

### `get_response` {#fastapi.staticfiles.StaticFiles.get_response}

`async`

```python
get_response(path, scope)
```

들어오는 경로, 메서드, 요청 헤더가 주어지면 HTTP 응답을 반환합니다.

[`starlette/staticfiles.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/staticfiles.py#L115-L158)의 소스 코드

<a id="starlette.staticfiles.StaticFiles.lookup_path"></a>

### `lookup_path` {#fastapi.staticfiles.StaticFiles.lookup_path}

```python
lookup_path(path)
```

[`starlette/staticfiles.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/staticfiles.py#L160-L179)의 소스 코드

<a id="starlette.staticfiles.StaticFiles.file_response"></a>

### `file_response` {#fastapi.staticfiles.StaticFiles.file_response}

```python
file_response(full_path, stat_result, scope, status_code=200)
```

[`starlette/staticfiles.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/staticfiles.py#L181-L193)의 소스 코드

<a id="starlette.staticfiles.StaticFiles.check_config"></a>

### `check_config` {#fastapi.staticfiles.StaticFiles.check_config}

`async`

```python
check_config()
```

StaticFiles가 실제로 디렉터리를 가리키고 있는지 한 번만 구성을 확인합니다. 단순히 404 응답을 반환하는 대신 명확한 오류를 발생시키기 위해서입니다.

[`starlette/staticfiles.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/staticfiles.py#L195-L209)의 소스 코드

<a id="starlette.staticfiles.StaticFiles.is_not_modified"></a>

### `is_not_modified` {#fastapi.staticfiles.StaticFiles.is_not_modified}

```python
is_not_modified(response_headers, request_headers)
```

주어진 요청 헤더와 응답 헤더에 대해, 대신 HTTP "Not Modified" 응답을 반환할 수 있으면 `True`를 반환합니다.

[`starlette/staticfiles.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/staticfiles.py#L211-L231)의 소스 코드
