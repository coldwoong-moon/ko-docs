<!-- 원문: https://docs.astral.sh/ruff/rules/private-member-access/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# private-member-access (SLF001)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.240">v0.0.240</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27private-member-access%27%20OR%20SLF001)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_self%2Frules%2Fprivate_member_access.rs#L61" target="_blank">소스 보기</a>
</small>

**[flake8-self](../rules.md#flake8-self-slf)** 린터에서 가져온 규칙입니다.

## 하는 일

"비공개" 클래스 멤버에 대한 접근을 검사합니다.

## 왜 나쁜가요?

Python의 관례상 앞에 밑줄이 하나 붙은 클래스 멤버나, 앞에 이중 밑줄이 붙었지만 뒤에는 붙지 않은 클래스 멤버는 비공개이며 내부용으로 의도된 것으로 간주됩니다.

이런 "비공개" 멤버를 사용하는 것은 클래스를 잘못 사용하는 것으로 간주됩니다. 향후 버전에 그 멤버가 존재할지, 같은 타입일지, 같은 동작을 할지 보장되지 않기 때문입니다. 대신 클래스의 공개 인터페이스를 사용하세요.

이 규칙은 던더 메서드(예: `__init__`)와 선더 메서드(예: `_missing_`)에 대한 접근을 무시합니다.

## 예제

```python
class Class:
    def __init__(self):
        self._private_member = "..."


var = Class()
print(var._private_member)
```

다음과 같이 고칩니다.

```python
class Class:
    def __init__(self):
        self.public_member = "..."


var = Class()
print(var.public_member)
```

## 옵션

- [`lint.flake8-self.ignore-names`][lint.flake8-self.ignore-names]

## 참고 자료

- [*What is the meaning of single or double underscores before an object name?*](https://stackoverflow.com/questions/1301346/what-is-the-meaning-of-single-and-double-underscore-before-an-object-name)

[lint.flake8-self.ignore-names]: ../settings.md#lint_flake8-self_ignore-names
