<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-nested-literal/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-nested-literal (RUF041)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.10.0">0.10.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-nested-literal%27%20OR%20RUF041)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Funnecessary_nested_literal.rs#L66" target="_blank">소스 보기</a>
</small>

항상 자동으로 수정할 수 있습니다.

## 하는 일

불필요하게 중첩된 `Literal`을 검사합니다.

## 왜 나쁜가요?

동등하면서 더 간결한 단일 `Literal`을 사용하는 것이 좋습니다.

다음과 같은 패턴을 가능하게 하기 위해, [PEP 586]에서 제안한 대로 리터럴을 다른 리터럴로 매개변수화하는 것이 편의 기능으로 지원됩니다.

```python
ReadOnlyMode         = Literal["r", "r+"]
WriteAndTruncateMode = Literal["w", "w+", "wt", "w+t"]
WriteNoTruncateMode  = Literal["r+", "r+t"]
AppendMode           = Literal["a", "a+", "at", "a+t"]

AllModes = Literal[ReadOnlyMode, WriteAndTruncateMode,
                  WriteNoTruncateMode, AppendMode]
```

그 결과 타입 검사기는 평탄한 `Literal`보다 읽기 어려운 리터럴 중첩도 지원합니다.

```python
AllModes = Literal[Literal["r", "r+"], Literal["w", "w+", "wt", "w+t"],
                  Literal["r+", "r+t"], Literal["a", "a+", "at", "a+t"]]
```

## 예제

```python
from typing import Literal

AllModes = Literal[
    Literal["r", "r+"],
    Literal["w", "w+", "wt", "w+t"],
    Literal["r+", "r+t"],
    Literal["a", "a+", "at", "a+t"],
]
```

다음과 같이 고칩니다.

```python
from typing import Literal

AllModes = Literal[
    "r", "r+", "w", "w+", "wt", "w+t", "r+", "r+t", "a", "a+", "at", "a+t"
]
```

또는 첫 번째 예처럼 리터럴을 변수에 대입하세요.

## 수정 안전성

`Literal` 슬라이스가 여러 줄로 나뉘어 있고 일부 줄 끝에 주석이 있으면 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [Typing 문서: Legal parameters for `Literal` at type check time](https://typing.python.org/en/latest/spec/literal.html#legal-parameters-for-literal-at-type-check-time)

[pep 586]: https://peps.python.org/pep-0586/
