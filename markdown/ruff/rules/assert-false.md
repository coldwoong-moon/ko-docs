<!-- 원문: https://docs.astral.sh/ruff/rules/assert-false/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# assert-false (B011)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.67">v0.0.67</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27assert-false%27%20OR%20B011)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Fassert_false.rs#L38" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`assert False`의 사용을 검사합니다.

## 왜 나쁜가요?

Python은 최적화 모드(`python -O`)로 실행될 때 `assert` 문을 제거하므로, `assert False`는 `AssertionError`를 발생시키는 방법으로 신뢰할 수 없습니다.

대신 `AssertionError`를 직접 발생시키세요.

## 예제

```python
assert False
```

다음과 같이 고칩니다.

```python
raise AssertionError
```

## 수정 안전성

`assert`를 `raise`로 변경하면 최적화 모드(`python -O`)로 실행할 때 프로그램의 동작이 바뀌므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `assert`](https://docs.python.org/3/reference/simple_stmts.html#the-assert-statement)
