<!-- 원문: https://docs.astral.sh/ruff/rules/manual-path-write/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# manual-path-write (FURB103)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.3.6">v0.3.6</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27manual-path-write%27%20OR%20FURB103)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Fmanual_path_write.rs#L44" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`Path.write_text`나 `Path.write_bytes`와 같은 `pathlib` 메서드로 바꿀 수 있는 `open`과 `write`의 사용을 검사합니다.

## 왜 나쁜가요?

파일에 문자열 하나를 쓸 때는 `with` 문을 통한 `open`과 `write` 호출 대신 `Path.write_text`나 `Path.write_bytes`와 같은 `pathlib` 메서드를 사용하는 것이 더 단순하고 간결합니다.

## 예제

```python
with open("file.txt", "w") as f:
    f.write("some text")
```

다음과 같이 고칩니다.

```python
from pathlib import Path

Path("file.txt").write_text("some text")
```

## 수정 안전성

대체로 인해 원래 표현식에 붙은 주석이 제거되는 경우 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `Path.write_bytes`](https://docs.python.org/3/library/pathlib.html#pathlib.Path.write_bytes)
- [Python 문서: `Path.write_text`](https://docs.python.org/3/library/pathlib.html#pathlib.Path.write_text)
