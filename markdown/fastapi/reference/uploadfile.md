<!-- 원문: https://fastapi.tiangolo.com/reference/uploadfile/ | FastAPI 0.168.4 | 라이선스: MIT | 번역 상태: 완료 -->

# `UploadFile` 클래스

*경로 처리 함수*의 매개변수를 `UploadFile` 타입으로 정의하여 요청에서 파일을 받을 수 있습니다.

`fastapi`에서 직접 임포트할 수 있습니다.

```python
from fastapi import UploadFile
```

<a id="fastapi.datastructures.UploadFile"></a>

## `fastapi.UploadFile` {#fastapi.UploadFile}

```python
UploadFile(file, *, size=None, filename=None, headers=None)
```

기반 클래스: `StarletteUploadFile`

요청으로 업로드된 파일입니다.

*경로 처리 함수*(또는 의존성)의 매개변수로 정의합니다.

일반 `def` 함수를 사용한다면 `upload_file.file` 어트리뷰트를 사용하여 원시 표준 Python 파일(블로킹이며 async가 아님)에 접근할 수 있습니다. async가 아닌 코드에 유용하고 필요합니다.

자세한 내용은 [파일 요청에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/request-files/)를 참고하세요.

#### 예제

```python
from typing import Annotated

from fastapi import FastAPI, File, UploadFile

app = FastAPI()

@app.post("/files/")
async def create_file(file: Annotated[bytes, File()]):
    return {"file_size": len(file)}

@app.post("/uploadfile/")
async def create_upload_file(file: UploadFile):
    return {"filename": file.filename}
```

[`starlette/datastructures.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/datastructures.py#L415-L430)의 소스 코드

<a id="fastapi.datastructures.UploadFile.file"></a>

### `file` {#fastapi.UploadFile.file}

`instance-attribute`

```python
file
```

표준 Python 파일 객체입니다(async가 아님).

<a id="fastapi.datastructures.UploadFile.filename"></a>

### `filename` {#fastapi.UploadFile.filename}

`instance-attribute`

```python
filename
```

원래 파일 이름입니다.

<a id="fastapi.datastructures.UploadFile.size"></a>

### `size` {#fastapi.UploadFile.size}

`instance-attribute`

```python
size
```

바이트 단위의 파일 크기입니다.

<a id="fastapi.datastructures.UploadFile.headers"></a>

### `headers` {#fastapi.UploadFile.headers}

`instance-attribute`

```python
headers
```

요청의 헤더입니다.

<a id="fastapi.datastructures.UploadFile.content_type"></a>

### `content_type` {#fastapi.UploadFile.content_type}

`instance-attribute`

```python
content_type
```

헤더에서 가져온 요청의 콘텐츠 타입입니다.

<a id="fastapi.datastructures.UploadFile.read"></a>

### `read` {#fastapi.UploadFile.read}

`async`

```python
read(size=-1)
```

파일에서 바이트를 읽습니다.

await할 수 있고 async와 호환되도록 스레드 풀에서 실행됩니다.

**매개변수:**

- **`size`** (`int`) (기본값: `-1`)

    파일에서 읽을 바이트 수입니다.

[`fastapi/datastructures.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/datastructures.py#L86-L102)의 소스 코드

<a id="fastapi.datastructures.UploadFile.write"></a>

### `write` {#fastapi.UploadFile.write}

`async`

```python
write(data)
```

파일에 바이트를 씁니다.

요청에서 읽은 파일에는 보통 이것을 사용하지 않습니다.

await할 수 있고 async와 호환되도록 스레드 풀에서 실행됩니다.

**매개변수:**

- **`data`** (`bytes`)

    파일에 쓸 바이트입니다.

[`fastapi/datastructures.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/datastructures.py#L66-L84)의 소스 코드

<a id="fastapi.datastructures.UploadFile.seek"></a>

### `seek` {#fastapi.UploadFile.seek}

`async`

```python
seek(offset)
```

파일의 특정 위치로 이동합니다.

이후의 읽기나 쓰기는 그 위치부터 수행됩니다.

await할 수 있고 async와 호환되도록 스레드 풀에서 실행됩니다.

**매개변수:**

- **`offset`** (`int`)

    파일에서 이동할 바이트 단위의 위치입니다.

[`fastapi/datastructures.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/datastructures.py#L104-L122)의 소스 코드

<a id="fastapi.datastructures.UploadFile.close"></a>

### `close` {#fastapi.UploadFile.close}

`async`

```python
close()
```

파일을 닫습니다.

await할 수 있고 async와 호환되도록 스레드 풀에서 실행됩니다.

[`fastapi/datastructures.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/datastructures.py#L124-L130)의 소스 코드
