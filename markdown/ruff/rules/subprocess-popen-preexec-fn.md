<!-- 원문: https://docs.astral.sh/ruff/rules/subprocess-popen-preexec-fn/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# subprocess-popen-preexec-fn (PLW1509)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.281">v0.0.281</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27subprocess-popen-preexec-fn%27%20OR%20PLW1509)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fsubprocess_popen_preexec_fn.rs#L43" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

`preexec_fn` 인수를 지정한 `subprocess.Popen` 사용을 검사합니다.

## 왜 나쁜가요?

`preexec_fn` 인수는 교착 상태를 일으킬 수 있으므로 스레드 안에서 안전하지 않습니다. 또한 `preexec_fn`은 [사용 중단 대상][targeted for deprecation]입니다.

대신 `env`, `start_new_session`, `process_group` 같은 작업별 인수를 사용하는 것을 고려하세요. 이러한 인수는 교착 상태를 일으키기 쉽지 않으며 더 명시적입니다.

## 예제

```python
import os, subprocess

subprocess.Popen(foo, preexec_fn=os.setsid)
subprocess.Popen(bar, preexec_fn=os.setpgid(0, 0))
```

다음과 같이 고칩니다.

```python
import subprocess

subprocess.Popen(foo, start_new_session=True)
subprocess.Popen(bar, process_group=0)  # Introduced in Python 3.11
```

## 참고 자료

- [Python 문서: `subprocess.Popen`](https://docs.python.org/3/library/subprocess.html#popen-constructor)
- [`subprocess.Popen`의 `preexec_fn`이 교착 상태로 이어질 수 있는 이유](https://discuss.python.org/t/why-preexec-fn-in-subprocess-popen-may-lead-to-deadlock/16908/2)

[targeted for deprecation]: https://github.com/python/cpython/issues/82616
