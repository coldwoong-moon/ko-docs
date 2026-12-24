<!-- 원문: https://docs.astral.sh/ruff/rules/subclass-builtin/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# subclass-builtin (FURB189)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.7.3">0.7.3</a>부터) ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27subclass-builtin%27%20OR%20FURB189)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Fsubclass_builtin.rs#L63" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`dict`, `list`, `str`의 서브클래스를 검사합니다.

## 왜 나쁜가요?

내장 타입은 자신의 던더 메서드를 일관되게 사용하지 않습니다. 예를 들어 `dict.__init__`과 `dict.update()`는 `__setitem__`을 우회하므로 상속을 신뢰하기 어렵습니다.

대신 `collections` 모듈의 `UserDict`, `UserList`, `UserString` 객체를 사용하세요.

이 규칙은 스텁 파일에 적용되지 않습니다. 스텁 파일은 런타임 구현을 충실하게 나타내야 하며 작성자가 제어할 수 없을 수도 있습니다.

## 예제

```python
class UppercaseDict(dict):
    def __setitem__(self, key, value):
        super().__setitem__(key.upper(), value)


d = UppercaseDict({"a": 1, "b": 2})  # Bypasses __setitem__
print(d)  # {'a': 1, 'b': 2}
```

다음과 같이 고칩니다.

```python
from collections import UserDict


class UppercaseDict(UserDict):
    def __setitem__(self, key, value):
        super().__setitem__(key.upper(), value)


d = UppercaseDict({"a": 1, "b": 2})  # Uses __setitem__
print(d)  # {'A': 1, 'B': 2}
```

## 수정 안전성

해당 User 클래스를 사용하면 `dict`, `list`, `str` 타입에 대한 `isinstance()` 검사가 실패하므로 이 수정은 안전하지 않은 것으로 표시됩니다. 직접 제어하지 않는 코드에 사용자 정의 `dict` 또는 `list` 객체를 전달해야 하면 이 검사를 무시하세요. 코드를 직접 제어한다면 대신 다음 타입 검사를 사용하는 것을 고려하세요.

- `dict` -> `collections.abc.MutableMapping`
- `list` -> `collections.abc.MutableSequence`
- `str` -> 해당하는 변환 없음

## 참고 자료

- [Python 문서: `collections`](https://docs.python.org/3/library/collections.html)
