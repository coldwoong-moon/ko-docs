<!-- 원문: https://docs.astral.sh/ruff/rules/return-in-generator/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# return-in-generator (B901)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.4.8">v0.4.8</a>부터) ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27return-in-generator%27%20OR%20B901)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Freturn_in_generator.rs#L82" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`yield` 또는 `yield from` 문도 포함하는 함수에 있는 `return {value}` 문을 검사합니다.

## 왜 나쁜가요?

Python 2에서는 제너레이터 함수에서 `return {value}`를 사용하는 것이 문법적으로 유효하지 않았습니다. Python 3에서는 제너레이터에서 `return {value}`를 사용할 수 *있습니다*. 그러나 `yield`와 `return`을 함께 사용하면 혼란스러운 동작이 발생할 수 있습니다. `return` 문이 호출자에게 값을 반환하는 대신, 제너레이터가 해당 값과 함께 `StopIteration`을 발생시키게 하기 때문입니다.

예를 들어 다음과 같은 구조가 있다고 합시다.

```python
from collections.abc import Iterable
from pathlib import Path


def get_file_paths(file_types: Iterable[str] | None = None) -> Iterable[Path]:
    dir_path = Path(".")
    if file_types is None:
        return dir_path.glob("*")

    for file_type in file_types:
        yield from dir_path.glob(f"*.{file_type}")
```

코드를 읽는 사람은 `get_file_paths()`가 디렉터리에 있는 `Path` 객체의 이터러블을 반환한다고 생각할 수 있습니다. 그러나 실제로는 `return` 문 때문에 제너레이터가 `dir_path.glob("*")` 값과 함께 `StopIteration`을 발생시키므로 `list(get_file_paths())`는 `[]`로 평가됩니다.

```shell
>>> list(get_file_paths(file_types=["cfg", "toml"]))
[PosixPath('setup.cfg'), PosixPath('pyproject.toml')]
>>> list(get_file_paths())
[]
```

제너레이터에서 의도적으로 `return`을 사용하는 경우에는 이 진단을 억제하는 것을 고려하세요.

## 예제

```python
from collections.abc import Iterable
from pathlib import Path


def get_file_paths(file_types: Iterable[str] | None = None) -> Iterable[Path]:
    dir_path = Path(".")
    if file_types is None:
        return dir_path.glob("*")

    for file_type in file_types:
        yield from dir_path.glob(f"*.{file_type}")
```

다음과 같이 고칩니다.

```python
from collections.abc import Iterable
from pathlib import Path


def get_file_paths(file_types: Iterable[str] | None = None) -> Iterable[Path]:
    dir_path = Path(".")
    if file_types is None:
        yield from dir_path.glob("*")
    else:
        for file_type in file_types:
            yield from dir_path.glob(f"*.{file_type}")
```
