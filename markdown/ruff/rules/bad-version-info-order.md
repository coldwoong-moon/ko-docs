<!-- 원문: https://docs.astral.sh/ruff/rules/bad-version-info-order/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# bad-version-info-order (PYI066)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.8.0">0.8.0</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27bad-version-info-order%27%20OR%20PYI066)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fbad_version_info_comparison.rs#L104" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

## 하는 일

`sys.version_info` 비교로 분기하는 코드 중 이전 Python 버전에 해당하는 분기가 최신 Python 버전에 해당하는 분기보다 앞에 오는 코드를 검사합니다.

## 왜 나쁜가요?

관례상 최신 Python 버전에 해당하는 분기가 먼저 와야 합니다. 이렇게 하면 일반적으로 최신 Python 버전에 해당하는, 원하는 동작을 이해하기가 더 쉬워집니다.

이 규칙은 `sys.version_info`를 `>=`가 아니라 `<`로 비교하는 `if` 테스트를 검사하여 이 관례를 강제합니다.

기본적으로 이 규칙은 스텁 파일에만 적용됩니다. [미리 보기][preview]에서는 스텁이 아닌 파일에서도 이 안티패턴을 표시합니다.

## 예제

```pyi
import sys

if sys.version_info < (3, 10):
    def read_data(x, *, preserve_order=True): ...

else:
    def read_data(x): ...
```

다음과 같이 고칩니다.

```pyi
if sys.version_info >= (3, 10):
    def read_data(x): ...

else:
    def read_data(x, *, preserve_order=True): ...
```

[preview]: https://docs.astral.sh/ruff/preview/
