<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-future-import/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-future-import (UP010)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.155">v0.0.155</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-future-import%27%20OR%20UP010)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Funnecessary_future_import.rs#L47" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

불필요한 `__future__` 임포트를 검사합니다.

## 왜 나쁜가요?

`__future__` 모듈은 현재 Python 버전에서 아직 사용할 수 없는 기능을 활성화하는 데 사용합니다. 지원하는 최소 Python 버전에서 이미 기능을 사용할 수 있다면 `__future__`에서 이를 임포트하는 것은 불필요하며 혼란을 피하기 위해 제거해야 합니다.

## 예제

```python
from __future__ import print_function

print("Hello, world!")
```

다음과 같이 고칩니다.

```python
print("Hello, world!")
```

## 수정 안전성

수정을 적용할 때 주석이 삭제되면 이 수정은 안전하지 않은 것으로 표시됩니다.

## 옵션

- [`target-version`][target-version]

## 참고 자료

- [Python 문서: `__future__` - 퓨처 문 정의](https://docs.python.org/3/library/__future__.html)

[target-version]: ../settings.md#target-version
