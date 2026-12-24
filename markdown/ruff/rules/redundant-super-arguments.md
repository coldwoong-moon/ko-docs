<!-- 원문: https://docs.astral.sh/ruff/rules/redundant-super-arguments/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# redundant-super-arguments (UP008)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.155">v0.0.155</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27redundant-super-arguments%27%20OR%20UP008)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Fredundant_super_arguments.rs#L55" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

중복된 인수를 전달하는 `super` 호출을 검사합니다.

## 왜 나쁜가요?

Python 3에서는 (1) 첫 번째 인수가 `__class__`이고 (2) 두 번째 인수가 둘러싼 메서드의 첫 번째 매개변수와 동등하면 인수 없이 `super`를 호출할 수 있습니다.

가능하면 `super`의 인수를 생략하여 코드를 더 간결하고 유지 관리하기 쉽게 만드세요.

## 예제

```python
class A:
    def foo(self):
        pass


class B(A):
    def bar(self):
        super(B, self).foo()
```

다음과 같이 고칩니다.

```python
class A:
    def foo(self):
        pass


class B(A):
    def bar(self):
        super().foo()
```

## 수정 안전성

호출에서 인수를 제거하면 인수에 붙은 주석이 삭제될 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `super`](https://docs.python.org/3/library/functions.html#super)
- [super/MRO, Python's most misunderstood feature.](https://www.youtube.com/watch?v=X1PQ7zzltz4)
