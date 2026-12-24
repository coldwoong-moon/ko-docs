<!-- 원문: https://docs.astral.sh/ruff/rules/useless-exception-statement/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# useless-exception-statement (PLW0133)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27useless-exception-statement%27%20OR%20PLW0133)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fuseless_exception_statement.rs#L43" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

발생시키지 않는 예외를 검사합니다.

## 왜 나쁜가요?

예외를 발생시키지 않으면서 만들 필요는 없습니다. 예를 들어 `ValueError("...")` 단독으로는 (`raise ValueError("...")`와 달리) 아무런 효과가 없으며 실수일 가능성이 높습니다.

## 알려진 문제

이 규칙은 `ValueError` 같은 내장 예외만 감지하며 사용자 정의 예외는 잡아내지 않습니다.

[미리 보기][preview]에서 이 규칙은 사용자 정의 예외도 감지하지만, 검사 중인 파일에 정의된 것만 감지합니다.

## 예제

```python
ValueError("...")
```

다음과 같이 고칩니다.

```python
raise ValueError("...")
```

## 수정 안전성

쓸모없는 예외 문을 `raise` 문으로 변환하면 프로그램의 동작이 바뀌므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

[preview]: https://docs.astral.sh/ruff/preview/
