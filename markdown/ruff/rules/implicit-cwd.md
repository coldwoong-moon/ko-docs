<!-- 원문: https://docs.astral.sh/ruff/rules/implicit-cwd/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# implicit-cwd (FURB177)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27implicit-cwd%27%20OR%20FURB177)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Fimplicit_cwd.rs#L39" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`Path().resolve()`를 사용하여 현재 디렉터리를 조회하는 것을 검사합니다.

## 왜 나쁜가요?

현재 디렉터리를 조회할 때는 `Path().resolve()`보다 `Path.cwd()`를 사용하세요. `Path.cwd()`가 의도를 더 명시적으로 나타냅니다.

## 예제

```python
from pathlib import Path

cwd = Path().resolve()
```

다음과 같이 고칩니다.

```python
from pathlib import Path

cwd = Path.cwd()
```

## 수정 안전성

`Path().resolve()`와 `Path.cwd()`가 항상 동등하지는 않으므로 이 규칙의 수정은 항상 안전하지 않은 것으로 표시됩니다. `Path().resolve()`는 심볼릭 링크를 해석하며(Windows와 같은 일부 플랫폼에서는 다른 경로가 나올 수 있습니다), 호출을 교체하면 `Path()`에 전달된 주석이나 무시되는 키워드 인수도 사라집니다.

## 참고 자료

- [Python 문서: `Path.cwd`](https://docs.python.org/3/library/pathlib.html#pathlib.Path.cwd)
