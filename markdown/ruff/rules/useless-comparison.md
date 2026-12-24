<!-- 원문: https://docs.astral.sh/ruff/rules/useless-comparison/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# useless-comparison (B015)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.102">v0.0.102</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27useless-comparison%27%20OR%20B015)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Fuseless_comparison.rs#L37" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

## 하는 일

쓸모없는 비교를 검사합니다.

## 왜 나쁜가요?

쓸모없는 비교는 프로그램에 아무런 영향을 주지 않으며 실수로 포함되는 경우가 많습니다. 비교가 불변 조건을 강제하기 위한 것이라면 비교 앞에 `assert`를 붙이세요. 그렇지 않으면 완전히 제거하세요.

## 예제

```python
foo == bar
```

다음과 같이 고칩니다.

```python
assert foo == bar, "`foo` and `bar` should be equal."
```

## 노트북 동작

Jupyter Notebook에서는 이 규칙이 셀의 마지막 최상위 표현식에 적용되지 않습니다. 노트북 셀이 표현식으로 끝나는 경우가 흔하며, 이때 평가된 표현식의 `repr`이 셀의 출력으로 표시되기 때문입니다.

## 참고 자료

- [Python 문서: `assert` 문](https://docs.python.org/3/reference/simple_stmts.html#the-assert-statement)
