<!-- 원문: https://docs.astral.sh/ruff/rules/undefined-name/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# undefined-name (F821)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.20">v0.0.20</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27undefined-name%27%20OR%20F821)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Fundefined_name.rs#L30" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

## 하는 일

정의되지 않은 이름의 사용을 검사합니다.

## 왜 나쁜가요?

정의되지 않은 이름은 런타임에 `NameError`를 발생시킬 가능성이 높습니다.

## 예제

```python
def double():
    return n * 2  # raises `NameError` if `n` is undefined when `double` is called
```

다음과 같이 고칩니다.

```python
def double(n):
    return n * 2
```

## 옵션

- [`target-version`][target-version]: Ruff가 `builtins` 네임스페이스에서 사용할 수 있는 것으로 이해할 심벌을 구성하는 데 사용할 수 있습니다.

## 참고 자료

- [Python 문서: 이름과 바인딩](https://docs.python.org/3/reference/executionmodel.html#naming-and-binding)

[target-version]: ../settings.md#target-version
