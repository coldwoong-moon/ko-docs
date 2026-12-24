<!-- 원문: https://docs.astral.sh/ruff/rules/useless-class-metaclass-type/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# useless-class-metaclass-type (UP050)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.13.0">0.13.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27useless-class-metaclass-type%27%20OR%20UP050)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Fuseless_class_metaclass_type.rs#L32" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

클래스 정의에서 `metaclass=type`을 검사합니다.

## 왜 나쁜가요?

Python 3부터 기본 메타클래스는 `type`이므로 이를 명시적으로 지정하는 것은 중복입니다.

`__prepare__`는 필수가 아니지만, `super()`를 통해 이를 호출하는 서브클래스의 편의를 위해 기본 메타클래스(`type`)가 구현하고 있습니다.

## 예제

```python
class Foo(metaclass=type): ...
```

다음과 같이 고칩니다.

```python
class Foo: ...
```

## 참고 자료

- [PEP 3115 – Metaclasses in Python 3000](https://peps.python.org/pep-3115/)
