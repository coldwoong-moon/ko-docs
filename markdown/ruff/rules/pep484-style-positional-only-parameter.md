<!-- 원문: https://docs.astral.sh/ruff/rules/pep484-style-positional-only-parameter/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pep484-style-positional-only-parameter (PYI063)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.8.0">0.8.0</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pep484-style-positional-only-parameter%27%20OR%20PYI063)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fpre_pep570_positional_argument.rs#L43" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

## 하는 일

[PEP 484] 스타일의 위치 전용 매개변수가 있는지 검사합니다.

## 왜 나쁜가요?

역사적으로 [PEP 484]는 매개변수가 위치 전용임을 타입 검사기에 나타내기 위해 매개변수 이름 앞에 이중 밑줄(`__`)을 붙이도록 권장했습니다. 하지만 (Python 3.8에서 도입된) [PEP 570]은 위치 전용 인수를 위한 전용 문법을 도입했습니다. Python 3.8 이상에서 함수 시그니처에 슬래시(`/`)가 있으면 슬래시 앞의 모든 매개변수는 위치 전용으로 해석됩니다.

새로운 문법이 더 널리 사용되고 더 간결하며 읽기 쉬우므로 이를 사용해야 합니다. 또한 예전 스타일의 문법은 타입 검사기만 이해했던 반면, 새로운 문법은 런타임에 Python도 따릅니다.

## 예제

```pyi
def foo(__x: int) -> None: ...
```

다음과 같이 고칩니다.

```pyi
def foo(x: int, /) -> None: ...
```

## 옵션

- [`target-version`][target-version]

[pep 484]: https://peps.python.org/pep-0484/#positional-only-arguments
[pep 570]: https://peps.python.org/pep-0570
[target-version]: ../settings.md#target-version
