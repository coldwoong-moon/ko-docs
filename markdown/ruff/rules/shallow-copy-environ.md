<!-- 원문: https://docs.astral.sh/ruff/rules/shallow-copy-environ/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# shallow-copy-environ (PLW1507)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.10.0">0.10.0</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27shallow-copy-environ%27%20OR%20PLW1507)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fshallow_copy_environ.rs#L46" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`os.environ`의 얕은 복사를 검사합니다.

## 왜 나쁜가요?

`os.environ`은 `dict` 객체가 아니라 프록시 객체입니다. 따라서 `os.environ`의 얕은 복사본을 변경하면 원래 객체도 변경됩니다.

자세한 내용은 [BPO 15373]을 참고하세요.

## 예제

```python
import copy
import os

env = copy.copy(os.environ)
```

다음과 같이 고칩니다.

```python
import os

env = os.environ.copy()
```

## 수정 안전성

얕은 복사를 깊은 복사로 바꾸면 의도하지 않은 부수 효과가 생길 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다. 프로그램이 어느 시점에 얕은 복사본을 수정하는 경우, 이를 깊은 복사로 바꾸면 수정 사항이 원래 데이터에 영향을 주지 않게 되어 프로그램의 동작이 달라질 수 있습니다.

## 참고 자료

- [Python 문서: `copy` - 얕은 복사와 깊은 복사 연산](https://docs.python.org/3/library/copy.html)
- [Python 문서: `os.environ`](https://docs.python.org/3/library/os.html#os.environ)

[bpo 15373]: https://bugs.python.org/issue15373
