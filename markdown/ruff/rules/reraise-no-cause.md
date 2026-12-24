<!-- 원문: https://docs.astral.sh/ruff/rules/reraise-no-cause/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# reraise-no-cause (TRY200)

<small>
제거됨(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.2.0">v0.2.0</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27reraise-no-cause%27%20OR%20TRY200)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Ftryceratops%2Frules%2Freraise_no_cause.rs#L40" target="_blank">소스 보기</a>
</small>

**[tryceratops](../rules.md#tryceratops-try)** 린터에서 가져온 규칙입니다.

**경고: 이 규칙은 제거되었으며 문서는 기록 목적으로만 제공됩니다.**

## 제거됨

이 규칙은 [B904]와 동일하며, 그 규칙을 대신 사용해야 합니다.

## 하는 일

`from` 키워드로 원인을 지정하지 않고 다시 발생시키는 예외를 검사합니다.

## 왜 나쁜가요?

`from` 키워드는 예외의 "원인(cause)"을 저장하는 `__cause__` 어트리뷰트를 설정합니다. 예외의 "원인"을 알 수 있으면 디버깅에 유용합니다.

## 예제

```python
def reciprocal(n):
    try:
        return 1 / n
    except ZeroDivisionError:
        raise ValueError()
```

다음과 같이 고칩니다.

```python
def reciprocal(n):
    try:
        return 1 / n
    except ZeroDivisionError as exc:
        raise ValueError() from exc
```

## 참고 자료

- [Python 문서: 예외 컨텍스트](https://docs.python.org/3/library/exceptions.html#exception-context)

[b904]: https://docs.astral.sh/ruff/rules/raise-without-from-inside-except/
