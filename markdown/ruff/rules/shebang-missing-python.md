<!-- 원문: https://docs.astral.sh/ruff/rules/shebang-missing-python/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# shebang-missing-python (EXE003)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.229">v0.0.229</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27shebang-missing-python%27%20OR%20EXE003)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_executable%2Frules%2Fshebang_missing_python.rs#L54" target="_blank">소스 보기</a>
</small>

**[flake8-executable](../rules.md#flake8-executable-exe)** 린터에서 가져온 규칙입니다.

## 하는 일

`.py` 파일에서 `python`, `pytest`, `uv run`을 포함하지 않는 셔뱅 지시문을 검사합니다.

## 왜 나쁜가요?

Python에서 셔뱅(해시뱅이라고도 함)은 스크립트의 첫 번째 줄로, 스크립트를 실행하는 데 사용할 명령을 지정합니다.

Python 스크립트의 셔뱅에 인터프리터를 명시적으로든 암시적으로든 지정하는 명령이 없으면 파일이 기본 인터프리터로 실행되며, 이는 실수일 가능성이 높습니다.

## 예제

```python
#!/usr/bin/env bash
```

다음과 같이 고칩니다.

```python
#!/usr/bin/env python3
```

## 참고 자료

- [Python 문서: 실행 가능한 Python 스크립트](https://docs.python.org/3/tutorial/appendix.html#executable-python-scripts)
