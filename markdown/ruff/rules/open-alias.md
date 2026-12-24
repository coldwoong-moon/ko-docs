<!-- 원문: https://docs.astral.sh/ruff/rules/open-alias/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# open-alias (UP020)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.196">v0.0.196</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27open-alias%27%20OR%20UP020)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Fopen_alias.rs#L37" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`io.open`의 사용을 검사합니다.

## 왜 나쁜가요?

Python 3에서 `io.open`은 `open`의 별칭입니다. 더 관용적인 `open`을 직접 사용하세요.

## 예제

```python
import io

with io.open("file.txt") as f:
    ...
```

다음과 같이 고칩니다.

```python
with open("file.txt") as f:
    ...
```

## 수정 안전성

표현식에 주석이 포함되어 있지 않으면 이 규칙의 수정은 안전한 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `io.open`](https://docs.python.org/3/library/io.html#io.open)
