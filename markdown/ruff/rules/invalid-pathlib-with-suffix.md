<!-- 원문: https://docs.astral.sh/ruff/rules/invalid-pathlib-with-suffix/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# invalid-pathlib-with-suffix (PTH210)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.10.0">0.10.0</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27invalid-pathlib-with-suffix%27%20OR%20PTH210)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_use_pathlib%2Frules%2Finvalid_pathlib_with_suffix.rs#L60" target="_blank">소스 보기</a>
</small>

**[flake8-use-pathlib](../rules.md#flake8-use-pathlib-pth)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

주어진 접미사가 점으로 시작하지 않거나, 주어진 접미사가 점 하나 `"."`이고 Python 버전이 3.14 미만인 `pathlib.Path.with_suffix()` 호출을 검사합니다.

## 왜 나쁜가요?

주어진 접미사 앞에 점이 없거나, Python 3.14 이전 버전에서 접미사가 점 하나 `"."`이면 `Path.with_suffix()`는 런타임에 오류를 발생시킵니다.

## 예제

```python
from pathlib import Path

path = Path()

path.with_suffix("py")
```

다음과 같이 고칩니다.

```python
from pathlib import Path

path = Path()

path.with_suffix(".py")
```

## 알려진 문제

Ruff는 바인딩이 런타임에 `Path` 객체를 가리킨다고 확신할 수 있을 때만 린트를 내보낼 수 있으므로 이 규칙에는 거짓 음성이 있을 가능성이 높습니다. 타입 추론의 한계로 인해 현재 Ruff는 바인딩이 `Path`로 어노테이션된 함수 매개변수나 `Path()` 생성자 호출의 직접 할당에서 비롯된 것을 확인할 수 있을 때만 이를 확신합니다.

## 수정 안전성

이 규칙의 수정은 `with_suffix()` 호출에 전달된 문자열 앞에 마침표를 추가합니다. 이 수정은 런타임 동작을 바꾸므로 안전하지 않은 것으로 표시됩니다. 이전에는 호출이 항상 예외를 발생시켰지만 수정 후에는 그렇지 않습니다.

더욱이 이것이 주어진 상황에 맞는 올바른 수정인지 판단할 수 없습니다(예를 들어 문자열은 올바르지만 완전히 잘못된 메서드에 전달되었을 수도 있습니다).

접미사 `"."`이 주어진 경우에는 의도가 불분명하므로 수정이 제공되지 않습니다.
