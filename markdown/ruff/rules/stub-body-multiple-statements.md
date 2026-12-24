<!-- 원문: https://docs.astral.sh/ruff/rules/stub-body-multiple-statements/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# stub-body-multiple-statements (PYI048)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.271">v0.0.271</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27stub-body-multiple-statements%27%20OR%20PYI048)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fstub_body_multiple_statements.rs#L32" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

## 하는 일

스텁(`.pyi`) 파일에서 여러 문이 들어 있는 함수를 검사합니다.

## 왜 나쁜가요?

스텁 파일은 실행되지 않으며 타입 힌트를 정의하기 위한 것입니다. 따라서 스텁 파일의 함수에는 기능 코드가 들어가면 안 되며, 대신 하나의 문(예: `...`)만 들어 있어야 합니다.

## 예제

```pyi
def function():
    x = 1
    y = 2
    return x + y
```

다음과 같이 고칩니다.

```pyi
def function(): ...
```
