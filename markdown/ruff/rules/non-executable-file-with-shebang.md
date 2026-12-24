<!-- 원문: https://docs.astral.sh/ruff/rules/non-executable-file-with-shebang/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# non-executable-file-with-shebang (EXE001)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.233">v0.0.233</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27non-executable-file-with-shebang%27%20OR%20EXE001)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_executable%2Frules%2Fnon_executable_file_with_shebang.rs#L41" target="_blank">소스 보기</a>
</small>

**[flake8-executable](../rules.md#flake8-executable-exe)** 린터에서 가져온 규칙입니다.

## 하는 일

실행 권한이 없는 파일에 있는 셔뱅 지시문을 검사합니다.

## 왜 나쁜가요?

Python에서 셔뱅(shebang, 해시뱅이라고도 함)은 스크립트의 첫 줄로, 스크립트를 실행하는 데 사용할 인터프리터를 지정합니다.

셔뱅이 있다는 것은 파일이 실행 가능하도록 의도되었음을 시사합니다. 파일에 셔뱅이 있지만 실행 권한이 없다면, 셔뱅이 오해를 부르는 것이거나 파일에 실행 비트가 누락된 것입니다.

파일을 실행 가능하게 하려는 것이라면 파일에 실행 비트를 추가하세요(예: `chmod +x __main__.py` 또는 `git update-index --chmod=+x __main__.py`).

그렇지 않으면 셔뱅을 제거하세요.

파일에 실행 비트가 설정되어 있으면(즉 권한 모드가 `0o111`과 겹치면) 실행 가능한 것으로 간주됩니다. 따라서 *이 규칙은 Unix 계열 시스템에서만 사용할 수 있으며*, Windows나 WSL에서는 적용되지 않습니다.

## 예제

```python
#!/usr/bin/env python
```

## 참고 자료

- [Python 문서: 실행 가능한 Python 스크립트](https://docs.python.org/3/tutorial/appendix.html#executable-python-scripts)
- [Git 문서: `git update-index --chmod`](https://git-scm.com/docs/git-update-index#Documentation/git-update-index.txt---chmod-x)
