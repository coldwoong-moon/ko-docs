<!-- 원문: https://docs.astral.sh/ruff/rules/and-or-ternary/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# and-or-ternary (PLR1706)

<small>
제거됨(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.2.0">v0.2.0</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27and-or-ternary%27%20OR%20PLR1706)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fand_or_ternary.rs#L32" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

**경고: 이 규칙은 제거되었으며 문서는 기록 목적으로만 제공됩니다.**

## 제거

이 규칙은 동작 변경을 일으키는 경우가 흔하여 Ruff에서 제거되었습니다. 자세한 내용은 [#9007](https://github.com/astral-sh/ruff/issues/9007)을 참고하세요.

## 하는 일

Python 2.5 이전에 쓰이던 것으로 알려진 삼항 구문의 사용을 검사합니다.

## 왜 나쁜가요?

Python 2.5에서 if 표현식(삼항) 연산자가 도입되기 전에는 `and`와 `or` 연산자를 사용하는 것이 조건 표현식을 나타내는 유일한 방법이었습니다.

if 표현식 구문이 더 명확하고 명시적이므로, 삼항 표현식에는 `and`와 `or`보다 이를 사용하는 것이 좋습니다.

## 예제

```python
x, y = 1, 2
maximum = x >= y and x or y
```

다음과 같이 고칩니다.

```python
x, y = 1, 2
maximum = x if x >= y else y
```
