<!-- 원문: https://docs.astral.sh/ruff/rules/for-loop-writes/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# for-loop-writes (FURB122)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.12.0">0.12.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27for-loop-writes%27%20OR%20FURB122)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Ffor_loop_writes.rs#L50" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

for 루프 안에서 `IOBase.write`를 사용하는 것을 검사합니다.

## 왜 나쁜가요?

여러 요소를 한꺼번에 쓸 때는 요소를 하나씩 쓰는 것보다 `IOBase.writelines`를 한 번만 호출하는 것이 더 관용적입니다.

## 예제

```python
from pathlib import Path

with Path("file").open("w") as f:
    for line in lines:
        f.write(line)

with Path("file").open("wb") as f_b:
    for line_b in lines_b:
        f_b.write(line_b.encode())
```

다음과 같이 고칩니다.

```python
from pathlib import Path

with Path("file").open("w") as f:
    f.writelines(lines)

with Path("file").open("wb") as f_b:
    f_b.writelines(line_b.encode() for line_b in lines_b)
```

## 수정 안전성

이 수정으로 주석이 삭제된다면 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `io.IOBase.writelines`](https://docs.python.org/3/library/io.html#io.IOBase.writelines)
