<!-- 원문: https://anyio.readthedocs.io/en/stable/fileio.html | AnyIO 4.16.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 비동기 파일 I/O 지원

AnyIO는 블로킹 파일 연산을 위한 비동기 래퍼를 제공합니다. 이러한 래퍼는 워커 스레드에서 블로킹 연산을 실행합니다.

예제:

```python
from anyio import open_file, run

async def main() -> None:
    async with await open_file("/some/path/somewhere") as f:
        contents = await f.read()
        print(contents)

run(main)
```

표준 파일 객체가 동기 순회를 지원하는 것처럼, 래퍼는 파일을 한 줄씩 비동기로 순회하는 것도 지원합니다:

```python
from anyio import open_file, run

async def main() -> None:
    async with await open_file("/some/path/somewhere") as f:
        async for line in f:
            print(line, end="")

run(main)
```

이미 열려 있는 파일 객체를 비동기 파일로 감싸려면 [`wrap_file()`](api.md#anyio.wrap_file "anyio.wrap_file")을 사용할 수 있습니다:

```python
from anyio import run, wrap_file

async def main() -> None:
    with open("/some/path/somewhere") as f:
        async for line in wrap_file(f):
            print(line, end="")

run(main)
```

참고

래퍼를 닫으면 하부 동기 파일 객체도 닫힙니다.

더 보기

[파일 스트림](streams.md#filestreams)

## 비동기 경로 연산

AnyIO는 [`pathlib.Path`](../python/library/pathlib.md#pathlib.Path "(in Python v3.15)") 클래스의 비동기 버전을 제공합니다. 이는 여러 면에서 원본과 다릅니다:

- 디스크 I/O를 수행하는 연산([`read_bytes()`](../python/library/pathlib.md#pathlib.Path.read_bytes "(in Python v3.15)") 등)은 워커 스레드에서 실행되므로 `await`가 필요합니다
- [`glob()`](../python/library/pathlib.md#pathlib.Path.glob "(in Python v3.15)") 같은 메서드는 비동기 [`Path`](api.md#anyio.Path "anyio.Path") 객체를 산출하는 비동기 이터레이터를 반환합니다
- 일반적으로 [`pathlib.Path`](../python/library/pathlib.md#pathlib.Path "(in Python v3.15)") 객체를 반환하는 프로퍼티와 메서드는 대신 [`Path`](api.md#anyio.Path "anyio.Path") 객체를 반환합니다
- Python 3.10 API의 메서드와 프로퍼티는 모든 버전에서 사용할 수 있습니다
- 컨텍스트 매니저로의 사용은 pathlib에서 사용 중단되었으므로 지원되지 않습니다

예를 들어, 바이너리 내용으로 파일을 만들려면 다음과 같이 합니다:

```python
from anyio import Path, run

async def main() -> None:
    path = Path("/foo/bar")
    await path.write_bytes(b"hello, world")

run(main)
```

디렉터리 내용을 비동기로 순회하는 것은 다음과 같이 할 수 있습니다:

```python
from anyio import Path, run

async def main() -> None:
    # Print the contents of every file (assumed to be text) in the directory /foo/bar
    dir_path = Path("/foo/bar")
    async for path in dir_path.iterdir():
        if await path.is_file():
            print(await path.read_text())
            print("---------------------")

run(main)
```

## 동시성 제한하기

기본적으로 모든 파일 I/O 연산은 기본 용량 제한기(capacity limiter)를 사용합니다. 동시성을 더 명시적으로 제어하려면 [`open_file()`](api.md#anyio.open_file "anyio.open_file"), [`wrap_file()`](api.md#anyio.wrap_file "anyio.wrap_file") 또는 [`Path`](api.md#anyio.Path "anyio.Path")(또는 그 다양한 클래스 메서드)에 사용자 정의 [`CapacityLimiter`](api.md#anyio.CapacityLimiter "anyio.CapacityLimiter")를 전달할 수 있습니다:

```python
from anyio import CapacityLimiter, open_file, run

async def main() -> None:
    limiter = CapacityLimiter(5)
    async with await open_file("/foo/bar", limiter=limiter) as fp:
        contents = await fp.read()

run(main)
```
