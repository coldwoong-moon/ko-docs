<!-- 원문: https://docs.astral.sh/ruff/rules/redundant-open-modes/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# redundant-open-modes (UP015)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.155">v0.0.155</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27redundant-open-modes%27%20OR%20UP015)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Fredundant_open_modes.rs#L34" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

중복된 `open` 모드 인수를 검사합니다.

## 왜 나쁜가요?

중복된 `open` 모드 인수는 불필요하며, 혼란을 피하기 위해 제거해야 합니다.

## 예제

```python
with open("foo.txt", "r") as f:
    ...
```

다음과 같이 고칩니다.

```python
with open("foo.txt") as f:
    ...
```

## 참고 자료

- [Python 문서: `open`](https://docs.python.org/3/library/functions.html#open)
