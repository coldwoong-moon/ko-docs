<!-- 원문: https://docs.astral.sh/ruff/rules/import-outside-top-level/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# import-outside-top-level (PLC0415)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.12.0">0.12.0</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27import-outside-top-level%27%20OR%20PLC0415)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fimport_outside_top_level.rs#L56" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

함수나 클래스 정의 내부처럼 모듈의 최상위 스코프 밖에 있는 `import` 문을 검사합니다.

## 왜 나쁜가요?

[PEP 8]은 임포트를 모듈의 최상위 수준에 둘 뿐 아니라 파일의 맨 위, 즉 "모듈 주석과 docstring 바로 뒤, 모듈 전역 변수와 상수 앞"에 두도록 권장합니다.

`import` 문의 효과는 전역 스코프에 미치므로 최상위 수준에 정의하면 여러 이점이 있습니다. 예를 들어 모듈의 의존성을 파악하기가 더 쉬워지고, 특정 함수가 호출되거나 클래스가 인스턴스화되는지와 관계없이 유효하지 않은 임포트를 잡아낼 수 있습니다.

임포트 문을 함수 안에 두는 것은 보통 순환 의존성을 피하거나, 비용이 큰 모듈 로드를 미루거나, 특정 런타임 환경에서 의존성을 아예 로드하지 않으려는 경우뿐입니다.

## 예제

```python
def print_python_version():
    import platform

    print(platform.python_version())
```

다음과 같이 고칩니다.

```python
import platform


def print_python_version():
    print(platform.python_version())
```

## 함께 보기

[`banned-module-level-imports`][tid253] 규칙이 활성화되어 있으면 이 규칙은 [`lint.flake8-tidy-imports.banned-module-level-imports`][banned-module-level-imports]에 구성된 임포트 문을 무시합니다.

[banned-module-level-imports]: https://docs.astral.sh/ruff/settings/#lint_flake8-tidy-imports_banned-module-level-imports
[pep 8]: https://peps.python.org/pep-0008/#imports
[tid253]: https://docs.astral.sh/ruff/rules/banned-module-level-imports/
