<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-round/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-round (RUF057)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.12.0">0.12.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-round%27%20OR%20RUF057)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Funnecessary_round.rs#L36" target="_blank">소스 보기</a>
</small>

항상 자동으로 수정할 수 있습니다.

## 하는 일

입력에 아무런 효과가 없는 `round()` 호출을 검사합니다.

## 왜 나쁜가요?

이미 정수인 값을 반올림할 필요가 없습니다. 값을 직접 사용하는 것이 더 명확합니다.

## 예제

```python
a = round(1, 0)
```

다음과 같이 고칩니다.

```python
a = 1
```

## 수정 안전성

`round()`의 첫 번째 인수가 `int` 타입임을 보장할 수 없거나 수정이 주석을 삭제하면 수정은 안전하지 않은 것으로 표시됩니다.
