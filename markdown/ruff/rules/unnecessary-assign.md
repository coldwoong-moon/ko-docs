<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-assign/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-assign (RET504)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.154">v0.0.154</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-assign%27%20OR%20RET504)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_return%2Frules%2Ffunction.rs#L182" target="_blank">소스 보기</a>
</small>

**[flake8-return](../rules.md#flake8-return-ret)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

대입된 변수를 `return`하기 바로 직전에 있는 변수 대입을 검사합니다.

## 왜 나쁜가요?

값을 직접 반환할 수 있으므로 변수 대입이 필요하지 않습니다.

## 예제

```python
def foo():
    bar = 1
    return bar
```

다음과 같이 고칩니다.

```python
def foo():
    return 1
```
