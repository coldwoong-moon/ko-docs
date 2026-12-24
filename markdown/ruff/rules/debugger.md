<!-- 원문: https://docs.astral.sh/ruff/rules/debugger/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# debugger (T100)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.141">v0.0.141</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27debugger%27%20OR%20T100)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_debugger%2Frules%2Fdebugger.rs#L34" target="_blank">소스 보기</a>
</small>

**[flake8-debugger](../rules.md#flake8-debugger-t10)** 린터에서 가져온 규칙입니다.

## 하는 일

디버거 호출과 임포트가 있는지 검사합니다.

## 왜 나쁜가요?

디버거 호출과 임포트는 디버깅 목적으로만 사용해야 합니다. 프로덕션 코드에 디버거 호출이나 임포트가 있다면 실수일 가능성이 높으며, 민감한 정보를 노출하거나 프로그램을 멈추게 하는 등 의도하지 않은 동작을 일으킬 수 있습니다.

대신 로깅 라이브러리를 사용하여 프로그램의 상태에 대한 정보를 기록하고, 프로그램이 예상대로 동작하는지 확인하는 테스트를 작성하는 것을 고려하세요.

## 예제

```python
def foo():
    breakpoint()
```

## 참고 자료

- [Python 문서: `pdb`: Python 디버거](https://docs.python.org/3/library/pdb.html)
- [Python 문서: `logging`: Python용 로깅 기능](https://docs.python.org/3/library/logging.html)
