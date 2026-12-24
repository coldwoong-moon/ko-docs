<!-- 원문: https://docs.astral.sh/ruff/rules/syntax-error/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# syntax-error (E999)

<small>
제거됨(<a href="https://github.com/astral-sh/ruff/releases/tag/0.8.0">0.8.0</a>부터) ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27syntax-error%27%20OR%20E999)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Ferrors.rs#L68" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

**경고: 이 규칙은 제거되었으며 문서는 기록 목적으로만 제공됩니다.**

## 제거됨

이 규칙은 제거되었습니다. 구문 오류는 이 규칙의 선택 여부와 관계없이 항상 표시됩니다.

## 하는 일

구문 오류가 포함된 코드를 검사합니다.

## 왜 나쁜가요?

구문 오류가 있는 코드는 실행할 수 없습니다. 이러한 오류는 실수일 가능성이 높습니다.

## 예제

```python
x =
```

다음과 같이 고칩니다.

```python
x = 1
```

## 참고 자료

- [Python 문서: 구문 오류](https://docs.python.org/3/tutorial/errors.html#syntax-errors)
