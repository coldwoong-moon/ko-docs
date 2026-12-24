<!-- 원문: https://anyio.readthedocs.io/en/stable/tempfile.html | AnyIO 4.16.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 비동기 임시 파일과 디렉터리

이 모듈은 [`tempfile`](../python/library/tempfile.md#module-tempfile "(in Python v3.15)") 모듈을 사용하여 임시 파일과 디렉터리를 처리하기 위한 비동기 래퍼를 제공합니다. 비동기 메서드는 워커 스레드에서 블로킹 연산을 실행합니다.

## 임시 파일

[`TemporaryFile`](api.md#anyio.TemporaryFile "anyio.TemporaryFile")은 닫을 때 자동으로 삭제되는 임시 파일을 만듭니다.

**예제:**

```python
from anyio import TemporaryFile, run

async def main() -> None:
    async with TemporaryFile(mode="w+") as f:
        await f.write("Temporary file content")
        await f.seek(0)
        print(await f.read())  # Output: Temporary file content

run(main)
```

## 이름 있는 임시 파일

[`NamedTemporaryFile`](api.md#anyio.NamedTemporaryFile "anyio.NamedTemporaryFile")은 [`TemporaryFile`](api.md#anyio.TemporaryFile "anyio.TemporaryFile")과 비슷하게 동작하지만, 파일이 파일 시스템에서 보이는 이름을 갖습니다.

**예제:**

```python
from anyio import NamedTemporaryFile, run

async def main() -> None:
    async with NamedTemporaryFile(mode="w+", delete=True) as f:
        print(f"Temporary file name: {f.name}")
        await f.write("Named temp file content")
        await f.seek(0)
        print(await f.read())

run(main)
```

## 스풀링된 임시 파일

[`SpooledTemporaryFile`](api.md#anyio.SpooledTemporaryFile "anyio.SpooledTemporaryFile")은 임시 데이터가 작아서 디스크에 쓰지 않고 메모리에 보관해야 할 때 유용합니다.

**예제:**

```python
from anyio import SpooledTemporaryFile, run

async def main() -> None:
    async with SpooledTemporaryFile(max_size=1024, mode="w+") as f:
        await f.write("Spooled temp file content")
        await f.seek(0)
        print(await f.read())

run(main)
```

## 임시 디렉터리

[`TemporaryDirectory`](api.md#anyio.TemporaryDirectory "anyio.TemporaryDirectory")는 임시 디렉터리를 만드는 비동기 방법을 제공합니다.

**예제:**

```python
from anyio import TemporaryDirectory, run

async def main() -> None:
    async with TemporaryDirectory() as temp_dir:
        print(f"Temporary directory path: {temp_dir}")

run(main)
```

## 저수준 임시 파일과 디렉터리 생성

더 세밀한 제어를 위해, 이 모듈은 더 저수준의 함수를 제공합니다:

- [`mkstemp()`](api.md#anyio.mkstemp "anyio.mkstemp") - 임시 파일을 만들고 파일 디스크립터와 경로의 튜플을 반환합니다.
- [`mkdtemp()`](api.md#anyio.mkdtemp "anyio.mkdtemp") - 임시 디렉터리를 만들고 디렉터리 경로를 반환합니다.
- [`gettempdir()`](api.md#anyio.gettempdir "anyio.gettempdir") - 기본 임시 디렉터리의 경로를 반환합니다.
- [`gettempdirb()`](api.md#anyio.gettempdirb "anyio.gettempdirb") - 기본 임시 디렉터리의 경로를 바이트로 반환합니다.

**예제:**

```python
import os

from anyio import gettempdir, mkdtemp, mkstemp, run

async def main() -> None:
    fd, path = await mkstemp(suffix=".txt", prefix="mkstemp_", text=True)
    print(f"Created temp file: {path}")

    temp_dir = await mkdtemp(prefix="mkdtemp_")
    print(f"Created temp dir: {temp_dir}")

    print(f"Default temp dir: {await gettempdir()}")

    os.close(fd)
    os.remove(path)

run(main)
```

참고

이러한 함수를 사용하려면 만들어진 파일과 디렉터리를 직접 정리해야 합니다.

더 보기

- Python 표준 라이브러리: [`tempfile`](../python/library/tempfile.md#module-tempfile "(in Python v3.15)")([공식 문서](https://docs.python.org/3/library/tempfile.html))
