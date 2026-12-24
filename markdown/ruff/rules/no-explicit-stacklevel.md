<!-- 원문: https://docs.astral.sh/ruff/rules/no-explicit-stacklevel/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# no-explicit-stacklevel (B028)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.257">v0.0.257</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27no-explicit-stacklevel%27%20OR%20B028)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Fno_explicit_stacklevel.rs#L50" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

명시적인 `stacklevel` 키워드 인수가 없는 `warnings.warn` 호출을 검사합니다.

## 왜 나쁜가요?

`warnings.warn` 메서드는 기본적으로 `stacklevel`로 1을 사용하며, 이 경우 "warn" 메서드가 호출된 줄의 스택 프레임을 출력합니다. 더 큰 수로 설정하면 스택의 더 위쪽에 있는 스택 프레임을 출력합니다.

호출자에게 경고에 대한 맥락을 더 많이 제공하기 위해 `stacklevel`을 2 이상으로 사용하는 것이 권장됩니다.

Python 3.12 이상에서는 `skip_file_prefixes`를 사용하여 스택 수준을 셀 때 무시할 파일 접두사를 지정할 수도 있습니다. [Python 문서][Python documentation]에 따르면 이는 `stacklevel`을 암시적으로 최소 2로 재정의합니다.

## 예제

```python
import warnings

warnings.warn("This is a warning")
```

다음과 같이 고칩니다.

```python
import warnings

warnings.warn("This is a warning", stacklevel=2)
```

## 수정 안전성

이 규칙의 수정은 코드의 동작을 바꾸므로 안전하지 않은 것으로 표시됩니다. 또한 수정은 stacklevel을 2로 지정하지만, 사용자는 진단을 해결하기 위해 더 높은 stacklevel을 지정하고 싶을 수 있습니다.

## 참고 자료

- [Python 문서: `warnings.warn`][python documentation]

[python documentation]: https://docs.python.org/3/library/warnings.html#warnings.warn
