<!-- 원문: https://docs.astral.sh/ruff/rules/line-contains-todo/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# line-contains-todo (FIX002)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.272">v0.0.272</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27line-contains-todo%27%20OR%20FIX002)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_fixme%2Frules%2Ftodos.rs#L26" target="_blank">소스 보기</a>
</small>

**[flake8-fixme](../rules.md#flake8-fixme-fix)** 린터에서 가져온 규칙입니다.

## 하는 일

"TODO" 주석을 검사합니다.

## 왜 나쁜가요?

"TODO" 주석은 해결해야 할 문제(보통 누락된 기능, 최적화 또는 리팩터링 기회)를 설명하는 데 사용합니다.

코드를 배포하기 전에 문제를 해결하는 것을 고려하세요.

"TODO" 주석을 일종의 문서로 사용한다면(예: [향후 작업을 위한 맥락 제공](https://gist.github.com/dmnd/ed5d8ef8de2e4cfea174bd5dafcda382)) 이 규칙이 프로젝트에 적합하지 않을 수 있다는 점에 유의하세요.

## 예제

```python
def greet(name):
    return f"Hello, {name}!"  # TODO: Add support for custom greetings.
```
