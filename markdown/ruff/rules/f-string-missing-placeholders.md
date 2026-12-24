<!-- 원문: https://docs.astral.sh/ruff/rules/f-string-missing-placeholders/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# f-string-missing-placeholders (F541)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.18">v0.0.18</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27f-string-missing-placeholders%27%20OR%20F541)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Ff_string_missing_placeholders.rs#L61" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

자리표시자 표현식이 하나도 없는 f-string을 검사합니다.

## 왜 나쁜가요?

f-string은 문자열을 서식화하는 편리한 방법이지만, 서식화할 자리표시자 표현식이 없다면 필요하지 않습니다. 이런 경우에는 일반 문자열을 사용해야 합니다. 자리표시자가 없는 f-string은 자리표시자가 있을 것으로 기대하는 독자에게 혼란을 줄 수 있기 때문입니다.

자리표시자가 없는 f-string은 작성자가 자리표시자 표현식을 추가하는 것을 잊었다는 뜻일 수도 있습니다.

## 예제

```python
f"Hello, world!"
```

다음과 같이 고칩니다.

```python
"Hello, world!"
```

**참고:** PyFlakes와의 호환성을 유지하기 위해, 이 규칙은 암시적 연결에 포함된 f-string에 대해서는 f-string 조각 중 *어느 것에도* 자리표시자 표현식이 없을 때만 표시합니다.

예를 들면 다음과 같습니다.

```python
# Will not be flagged.
(
    f"Hello,"
    f" {name}!"
)

# Will be flagged.
(
    f"Hello,"
    f" World!"
)
```

자세한 내용은 [#10885](https://github.com/astral-sh/ruff/issues/10885)를 참고하세요.

## 수정 안전성

수정으로 docstring이 만들어지는 경우 그 수정은 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [PEP 498 – Literal String Interpolation](https://peps.python.org/pep-0498/)
