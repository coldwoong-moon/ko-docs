<!-- 원문: https://docs.astral.sh/ruff/rules/swap-with-temporary-variable/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# swap-with-temporary-variable (PLR1712)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.3">0.15.3</a>부터) ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27swap-with-temporary-variable%27%20OR%20PLR1712)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fswap_with_temporary_variable.rs#L42" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

임시 변수를 사용하여 두 변수를 교환하는 코드를 검사합니다.

## 왜 나쁜가요?

임시 변수를 사용하는 대신 튜플 언패킹으로 변수를 교환할 수 있습니다. 그러면 교환 로직의 의도도 더 명확해집니다.

## 예제

```python
def function(x, y):
    if x > y:
        temp = x
        x = y
        y = temp
    assert x <= y
```

다음과 같이 고칩니다.

```python
def function(x, y):
    if x > y:
        x, y = y, x
    assert x <= y
```

## 수정 안전성

대체 범위에 제거될 주석이 포함된 경우를 제외하고 이 규칙의 수정은 안전한 것으로 표시됩니다.
