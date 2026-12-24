<!-- 원문: https://docs.astral.sh/ruff/rules/undefined-local/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# undefined-local (F823)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.24">v0.0.24</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27undefined-local%27%20OR%20F823)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Fundefined_local.rs#L36" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

## 하는 일

정의되지 않은 지역 변수를 검사합니다.

## 왜 나쁜가요?

지역 변수에 값을 대입하기 전에 참조하면 런타임에 `UnboundLocalError`가 발생합니다.

## 예제

```python
x = 1


def foo():
    x += 1
```

다음과 같이 고칩니다.

```python
x = 1


def foo():
    global x
    x += 1
```
