<!-- 원문: https://docs.astral.sh/ruff/rules/subprocess-run-with-universal-newlines/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# subprocess-run-with-universal-newlines (UP021)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.196">v0.0.196</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27subprocess-run-with-universal-newlines%27%20OR%20UP021)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Fsubprocess_run_with_universal_newlines.rs#L38" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`universal_newlines` 키워드 인수를 설정하는 `subprocess.run` 사용을 검사합니다.

## 왜 나쁜가요?

Python 3.7부터 `universal_newlines` 키워드 인수는 `text`로 이름이 바뀌었으며, 현재는 하위 호환성을 위해 남아 있습니다. `universal_newlines` 키워드 인수는 향후 Python 버전에서 제거될 수 있습니다. 더 명시적이고 읽기 쉬운 `text`를 사용하는 것이 좋습니다.

## 예제

```python
import subprocess

subprocess.run(["foo"], universal_newlines=True)
```

다음과 같이 고칩니다.

```python
import subprocess

subprocess.run(["foo"], text=True)
```

## 참고 자료

- [Python 3.7 릴리스 노트](https://docs.python.org/3/whatsnew/3.7.html#subprocess)
- [Python 문서: `subprocess.run`](https://docs.python.org/3/library/subprocess.html#subprocess.run)
