<!-- 원문: https://docs.astral.sh/ruff/rules/function-uses-loop-variable/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# function-uses-loop-variable (B023)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.139">v0.0.139</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27function-uses-loop-variable%27%20OR%20B023)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Ffunction_uses_loop_variable.rs#L45" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

## 하는 일

루프 변수를 사용하는 함수 정의를 검사합니다.

## 왜 나쁜가요?

루프 변수는 함수 정의에서 바인딩되지 않으므로, 함수가 호출될 때 항상 마지막 반복에서의 값을 가집니다.

대신 기본 인수를 사용하여 함수 정의 시점에 루프 변수를 바인딩하는 것을 고려하세요. 또는 `functools.partial`을 사용하세요.

## 예제

```python
adders = [lambda x: x + i for i in range(3)]
values = [adder(1) for adder in adders]  # [3, 3, 3]
```

다음과 같이 고칩니다.

```python
adders = [lambda x, i=i: x + i for i in range(3)]
values = [adder(1) for adder in adders]  # [1, 2, 3]
```

또는:

```python
from functools import partial

adders = [partial(lambda x, i: x + i, i=i) for i in range(3)]
values = [adder(1) for adder in adders]  # [1, 2, 3]
```

## 참고 자료

- [The Hitchhiker's Guide to Python: Late Binding Closures](https://docs.python-guide.org/writing/gotchas/#late-binding-closures)
- [Python 문서: `functools.partial`](https://docs.python.org/3/library/functools.html#functools.partial)
