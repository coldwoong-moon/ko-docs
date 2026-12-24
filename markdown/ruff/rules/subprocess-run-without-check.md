<!-- 원문: https://docs.astral.sh/ruff/rules/subprocess-run-without-check/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# subprocess-run-without-check (PLW1510)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.285">v0.0.285</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27subprocess-run-without-check%27%20OR%20PLW1510)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fsubprocess_run_without_check.rs#L52" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

명시적인 `check` 인수 없이 `subprocess.run`을 사용하는지 검사합니다.

## 왜 나쁜가요?

기본적으로 `subprocess.run`은 실행한 프로세스의 반환 코드를 확인하지 않습니다. 이 때문에 실패가 드러나지 않을 수 있습니다.

대신 `check=True`를 사용하여 프로세스가 실패하면 예외를 발생시키거나, `check=False`를 명시적으로 설정하여 의도된 동작임을 표시하는 것을 고려하세요.

## 예제

```python
import subprocess

subprocess.run(["ls", "nonexistent"])  # No exception raised.
```

다음과 같이 고칩니다.

```python
import subprocess

subprocess.run(["ls", "nonexistent"], check=True)  # Raises exception.
```

또는:

```python
import subprocess

subprocess.run(["ls", "nonexistent"], check=False)  # Explicitly no check.
```

## 수정 안전성

잠재적인 예외를 `check=False` 설정으로 무시하려던 것인지, 작성자가 단순히 `check=True`를 빠뜨린 것인지 분명하지 않으므로 이 규칙의 수정은 표시 전용입니다. 수정은 `check=False`를 추가하여 기존 동작을 명시적으로 만들지만 원래 의도를 가릴 수 있습니다.

## 참고 자료

- [Python 문서: `subprocess.run`](https://docs.python.org/3/library/subprocess.html#subprocess.run)
