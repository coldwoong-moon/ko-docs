<!-- 원문: https://docs.astral.sh/ruff/rules/non-pep646-unpack/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# non-pep646-unpack (UP044)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.10.0">0.10.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27non-pep646-unpack%27%20OR%20UP044)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Fnon_pep646_unpack.rs#L43" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

Python 3.11 이상에서 `Unpack[]`의 사용을 검사하고 대신 `*`를 사용하도록 제안합니다.

## 왜 나쁜가요?

[PEP 646]은 `*` 연산자를 기반으로 하는 새로운 시퀀스 언패킹 문법을 도입했습니다. 이 문법은 이전의 `Unpack[]` 문법보다 더 간결하고 읽기 쉽습니다.

## 예제

```python
from typing import Unpack


def foo(*args: Unpack[tuple[int, ...]]) -> None:
    pass
```

다음과 같이 고칩니다.

```python
def foo(*args: *tuple[int, ...]) -> None:
    pass
```

## 수정 안전성

런타임에 타입을 인트로스펙션할 때 `Unpack[T]`와 `*T`는 서로 다른 값으로 간주되므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다. 하지만 대부분의 경우 이 수정은 안전하게 적용할 수 있습니다.

## 옵션

- [`target-version`][target-version]

[pep 646]: https://peps.python.org/pep-0646/
[target-version]: ../settings.md#target-version
