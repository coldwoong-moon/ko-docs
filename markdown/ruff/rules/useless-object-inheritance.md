<!-- 원문: https://docs.astral.sh/ruff/rules/useless-object-inheritance/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# useless-object-inheritance (UP004)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.155">v0.0.155</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27useless-object-inheritance%27%20OR%20UP004)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Fuseless_object_inheritance.rs#L35" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`object`를 상속하는 클래스를 검사합니다.

## 왜 나쁜가요?

Python 3부터 모든 클래스는 기본적으로 `object`를 상속하므로 기반 클래스 목록에서 `object`를 생략할 수 있습니다.

## 예제

```python
class Foo(object): ...
```

다음과 같이 고칩니다.

```python
class Foo: ...
```

## 수정 안전성

주석이 삭제되는 경우 이 수정은 안전하지 않습니다.

## 참고 자료

- [PEP 3115 – Metaclasses in Python 3000](https://peps.python.org/pep-3115/)
