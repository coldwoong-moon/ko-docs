<!-- 원문: https://docs.astral.sh/ruff/rules/shebang-leading-whitespace/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# shebang-leading-whitespace (EXE004)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.229">v0.0.229</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27shebang-leading-whitespace%27%20OR%20EXE004)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_executable%2Frules%2Fshebang_leading_whitespace.rs#L40" target="_blank">소스 보기</a>
</small>

**[flake8-executable](../rules.md#flake8-executable-exe)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

셔뱅 지시문 앞의 공백을 검사합니다.

## 왜 나쁜가요?

Python에서 셔뱅(shebang, 해시뱅이라고도 함)은 스크립트의 첫 줄로, 스크립트를 실행하는 데 사용할 인터프리터를 지정합니다.

셔뱅의 `#!` 접두사는 파일의 첫 두 문자여야 합니다. 셔뱅 앞에 공백이 있으면 셔뱅이 무시되며, 이는 실수일 가능성이 높습니다.

## 예제

```python
 #!/usr/bin/env python3
```

다음과 같이 고칩니다.

```python
#!/usr/bin/env python3
```

## 수정 안전성

셔뱅 앞의 공백에 줄바꿈이 포함되어 있으면 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다. 줄바꿈을 삭제하면 인코딩 선언이 활성화되어 파일을 디코딩하는 방식이 바뀔 수 있습니다.

## 참고 자료

- [Python 문서: 실행 가능한 Python 스크립트](https://docs.python.org/3/tutorial/appendix.html#executable-python-scripts)
