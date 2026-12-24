<!-- 원문: https://docs.astral.sh/ruff/rules/line-contains-xxx/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# line-contains-xxx (FIX003)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.272">v0.0.272</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27line-contains-xxx%27%20OR%20FIX003)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_fixme%2Frules%2Ftodos.rs#L77" target="_blank">소스 보기</a>
</small>

**[flake8-fixme](../rules.md#flake8-fixme-fix)** 린터에서 가져온 규칙입니다.

## 하는 일

"XXX" 주석을 검사합니다.

## 왜 나쁜가요?

"XXX" 주석은 해결해야 할 문제를 설명하는 데 사용합니다.

코드를 배포하기 전에 문제를 해결하거나, 최소한 더 설명적인 주석 태그(예: "TODO")를 사용하는 것을 고려하세요.

## 예제

```python
def speed(distance, time):
    return distance / time  # XXX: Raises ZeroDivisionError for time = 0.
```
