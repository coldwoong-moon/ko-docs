<!-- 원문: https://docs.astral.sh/ruff/rules/useless-metaclass-type/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# useless-metaclass-type (UP001)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.155">v0.0.155</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27useless-metaclass-type%27%20OR%20UP001)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Fuseless_metaclass_type.rs#L32" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

클래스 정의에서 `__metaclass__ = type`을 사용하는지 검사합니다.

## 왜 나쁜가요?

Python 3부터 `__metaclass__ = type`은 암시적으로 적용되므로 생략할 수 있습니다.

## 예제

```python
class Foo:
    __metaclass__ = type
```

다음과 같이 고칩니다.

```python
class Foo: ...
```

## 참고 자료

- [PEP 3115 – Metaclasses in Python 3000](https://peps.python.org/pep-3115/)
