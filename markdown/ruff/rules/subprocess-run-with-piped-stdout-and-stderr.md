<!-- 원문: https://docs.astral.sh/ruff/rules/subprocess-run-with-piped-stdout-and-stderr/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# subprocess-run-with-piped-stdout-and-stderr (UP022)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.199">v0.0.199</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27subprocess-run-with-piped-stdout-and-stderr%27%20OR%20UP022)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Fsubprocess_run_with_piped_stdout_and_stderr.rs#L46" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`stdout`과 `stderr`를 파이프로 보내는 `subprocess.run` 사용을 검사합니다.

## 왜 나쁜가요?

Python 3.7부터 `subprocess.run`에는 `True`로 설정하여 `stdout`과 `stderr` 출력을 캡처할 수 있는 `capture_output` 키워드 인수가 있습니다. 이는 `stdout`과 `stderr`를 `subprocess.PIPE`로 설정하는 것과 동등하지만 더 명시적이고 읽기 쉽습니다.

## 예제

```python
import subprocess

subprocess.run(["foo"], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
```

다음과 같이 고칩니다.

```python
import subprocess

subprocess.run(["foo"], capture_output=True)
```

## 수정 안전성

`stdout=subprocess.PIPE`와 `stderr=subprocess.PIPE`를 `capture_output=True`로 바꾸면 원래 인수에 붙은 주석이 삭제될 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [Python 3.7 릴리스 노트](https://docs.python.org/3/whatsnew/3.7.html#subprocess)
- [Python 문서: `subprocess.run`](https://docs.python.org/3/library/subprocess.html#subprocess.run)
