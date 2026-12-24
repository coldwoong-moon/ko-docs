<!-- 원문: https://docs.astral.sh/ruff/rules/raise-not-implemented/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# raise-not-implemented (F901)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.18">v0.0.18</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27raise-not-implemented%27%20OR%20F901)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Fraise_not_implemented.rs#L38" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`NotImplemented`를 발생시키는 `raise` 문을 검사합니다.

## 왜 나쁜가요?

`NotImplemented`는 특정 타입에 대해 연산이 구현되지 않았음을 나타내기 위해 이항 특수 메서드가 반환하는 특별한 값입니다.

`NotImplemented`는 예외가 아니므로 발생시킬 수 없습니다. 대신 메서드가 추상 메서드이거나 파생 클래스에서 구현되지 않았음을 나타내는 데 사용하는 `NotImplementedError`를 발생시키세요.

## 예제

```python
class Foo:
    def bar(self):
        raise NotImplemented
```

다음과 같이 고칩니다.

```python
class Foo:
    def bar(self):
        raise NotImplementedError
```

## 참고 자료

- [Python 문서: `NotImplemented`](https://docs.python.org/3/library/constants.html#NotImplemented)
- [Python 문서: `NotImplementedError`](https://docs.python.org/3/library/exceptions.html#NotImplementedError)
