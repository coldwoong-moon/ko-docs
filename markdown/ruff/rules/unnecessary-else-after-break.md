<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-else-after-break/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-else-after-break (RET508)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.154">v0.0.154</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-else-after-break%27%20OR%20RET508)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_return%2Frules%2Ffunction.rs#L364" target="_blank">소스 보기</a>
</small>

**[flake8-return](../rules.md#flake8-return-ret)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

앞의 `if` 블록에 `break` 문이 있는 `else` 문을 검사합니다.

## 왜 나쁜가요?

`break` 문은 항상 루프를 빠져나가므로 `else` 문이 필요하지 않습니다. `else`를 제거하면 중첩이 줄고 코드가 더 읽기 쉬워집니다.

## 예제

```python
def foo(bar, baz):
    for i in bar:
        if i > baz:
            break
        else:
            x = 0
```

다음과 같이 고칩니다.

```python
def foo(bar, baz):
    for i in bar:
        if i > baz:
            break
        x = 0
```
