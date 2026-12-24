<!-- 원문: https://docs.astral.sh/ruff/rules/assignment-to-os-environ/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# assignment-to-os-environ (B003)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.102">v0.0.102</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27assignment-to-os-environ%27%20OR%20B003)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Fassignment_to_os_environ.rs#L43" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

## 하는 일

`os.environ`에 대한 할당을 검사합니다.

## 왜 나쁜가요?

Python에서 `os.environ`은 현재 프로세스의 환경을 나타내는 매핑입니다.

그러나 `os.environ`에 다시 할당해도 환경이 지워지지 않습니다. 단지 현재 프로세스의 `os.environ`을 업데이트할 뿐입니다. 이로 인해 특히 하위 프로세스에서 프로그램을 실행할 때 예기치 않은 동작이 발생할 수 있습니다.

대신 환경을 지우려면 `os.environ.clear()`를 사용하고, 하위 프로세스에 사용자 지정 환경을 전달하려면 `subprocess.Popen`의 `env` 인수를 사용하세요.

## 예제

```python
import os

os.environ = {"foo": "bar"}
```

다음과 같이 고칩니다.

```python
import os

os.environ.clear()
os.environ["foo"] = "bar"
```

## 참고 자료

- [Python 문서: `os.environ`](https://docs.python.org/3/library/os.html#os.environ)
- [Python 문서: `subprocess.Popen`](https://docs.python.org/3/library/subprocess.html#subprocess.Popen)
