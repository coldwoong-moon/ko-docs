<!-- 원문: https://docs.astral.sh/ruff/rules/raise-stop-iteration-in-generator/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# raise-stop-iteration-in-generator (PLR1708)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.16.0">0.16.0</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27raise-stop-iteration-in-generator%27%20OR%20PLR1708)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fraise_stop_iteration_in_generator.rs#L41" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

제너레이터 함수에서 명시적으로 `raise StopIteration`을 사용하는지 검사합니다.

## 왜 나쁜가요?

제너레이터 함수에서 `StopIteration`을 발생시키면 제너레이터를 순회할 때 `RuntimeError`가 발생합니다.

제너레이터 함수에서는 `raise StopIteration` 대신 `return`을 사용하세요.

## 예제

```python
def my_generator():
    yield 1
    yield 2
    raise StopIteration  # This causes RuntimeError at runtime
```

다음과 같이 고칩니다.

```python
def my_generator():
    yield 1
    yield 2
    return  # Use return instead
```

## 참고 자료

- [PEP 479](https://peps.python.org/pep-0479/)
- [Python 문서](https://docs.python.org/3/library/exceptions.html#StopIteration)
