<!-- 원문: https://docs.astral.sh/ruff/rules/if-with-identical-branches/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# if-with-identical-branches (SIM114)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.246">v0.0.246</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27if-with-identical-branches%27%20OR%20SIM114)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_simplify%2Frules%2Fif_with_identical_branches.rs#L39" target="_blank">소스 보기</a>
</small>

**[flake8-simplify](../rules.md#flake8-simplify-sim)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

본문이 동일한 `if` 분기를 검사합니다.

## 왜 나쁜가요?

`if` 문의 여러 분기가 같은 본문을 가지고 있다면 `or`를 사용하는 것이 문장의 의도를 더 잘 나타냅니다.

## 예제

```python
if x == 1:
    print("Hello")
elif x == 2:
    print("Hello")
```

다음과 같이 고칩니다.

```python
if x == 1 or x == 2:
    print("Hello")
```
