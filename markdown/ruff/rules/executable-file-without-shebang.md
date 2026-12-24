<!-- 원문: https://docs.astral.sh/ruff/rules/executable-file-without-shebang/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# executable-file-without-shebang (EXE002)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.233">v0.0.233</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27executable-file-without-shebang%27%20OR%20EXE002)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_executable%2Frules%2Fexecutable_file_without_shebang.rs#L37" target="_blank">소스 보기</a>
</small>

**[flake8-executable](../rules.md#flake8-executable-exe)** 린터에서 가져온 규칙입니다.

## 하는 일

셔뱅이 없는 실행 가능한 `.py` 파일을 검사합니다.

## 왜 나쁜가요?

Python에서 셔뱅(shebang, 해시뱅이라고도 함)은 스크립트의 첫 줄로, 스크립트를 실행하는 데 사용할 인터프리터를 지정합니다.

`.py` 파일이 실행 가능하지만 셔뱅이 없으면 잘못된 인터프리터로 실행되거나 아예 실행되지 않을 수 있습니다.

파일을 실행 가능하게 할 의도라면 다음과 같이 셔뱅을 추가하세요.

```python
#!/usr/bin/env python
```

그렇지 않으면 파일에서 실행 비트를 제거하세요(예: `chmod -x __main__.py` 또는 `git update-index --chmod=-x __main__.py`).

파일에 실행 비트가 설정되어 있으면(즉 권한 모드가 `0o111`과 겹치면) 실행 가능한 것으로 간주됩니다. 따라서 *이 규칙은 Unix 계열 시스템에서만 사용할 수 있으며*, Windows나 WSL에서는 적용되지 않습니다.

## 참고 자료

- [Python 문서: 실행 가능한 Python 스크립트](https://docs.python.org/3/tutorial/appendix.html#executable-python-scripts)
- [Git 문서: `git update-index --chmod`](https://git-scm.com/docs/git-update-index#Documentation/git-update-index.txt---chmod-x)
