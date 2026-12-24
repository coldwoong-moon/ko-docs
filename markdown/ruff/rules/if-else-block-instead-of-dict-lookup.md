<!-- 원문: https://docs.astral.sh/ruff/rules/if-else-block-instead-of-dict-lookup/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# if-else-block-instead-of-dict-lookup (SIM116)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.250">v0.0.250</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27if-else-block-instead-of-dict-lookup%27%20OR%20SIM116)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_simplify%2Frules%2Fif_else_block_instead_of_dict_lookup.rs#L39" target="_blank">소스 보기</a>
</small>

**[flake8-simplify](../rules.md#flake8-simplify-sim)** 린터에서 가져온 규칙입니다.

## 하는 일

직접 반환하는 if 문이 세 개 이상 연속되는 것을 검사합니다

## 왜 나쁜가요?

이런 코드는 딕셔너리를 사용하여 단순화할 수 있습니다

## 예제

```python
def find_phrase(x):
    if x == 1:
        return "Hello"
    elif x == 2:
        return "Goodbye"
    elif x == 3:
        return "Good morning"
    else:
        return "Goodnight"
```

다음과 같이 고칩니다.

```python
def find_phrase(x):
    phrases = {1: "Hello", 2: "Goodbye", 3: "Good morning"}
    return phrases.get(x, "Goodnight")
```
