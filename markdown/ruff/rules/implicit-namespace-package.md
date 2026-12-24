<!-- 원문: https://docs.astral.sh/ruff/rules/implicit-namespace-package/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# implicit-namespace-package (INP001)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.225">v0.0.225</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27implicit-namespace-package%27%20OR%20INP001)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_no_pep420%2Frules%2Fimplicit_namespace_package.rs#L48" target="_blank">소스 보기</a>
</small>

**[flake8-no-pep420](../rules.md#flake8-no-pep420-inp)** 린터에서 가져온 규칙입니다.

## 하는 일

`__init__.py` 파일이 누락된 패키지를 검사합니다.

## 왜 나쁜가요?

Python 패키지는 `__init__.py`라는 파일이 들어 있는 디렉터리입니다. 이 파일이 있으면 그 디렉터리가 Python 패키지이며, 따라서 모듈을 임포트하는 것과 같은 방식으로 임포트할 수 있음을 나타냅니다.

`__init__.py` 파일이 없는 디렉터리도 임포트할 수 있지만, 이는 "네임스페이스 패키지"라고 하는 특별한 종류의 패키지를 나타냅니다([PEP 420](https://peps.python.org/pep-0420/) 참고). 네임스페이스 패키지는 덜 널리 사용되므로, `__init__.py` 파일이 없는 패키지는 대개 일반 패키지로 의도된 것이며 `__init__.py` 파일이 없는 것은 아마도 실수일 것입니다.

## 미리 보기

미리 보기에서는 이 규칙이 아래 프로젝트 구조의 `bar`처럼 두 일반 패키지 사이에 있는, `__init__.py` 파일이 없는 패키지도 검사합니다.

```text
foo/
├── __init__.py
└── bar/
    └── baz/
        └── __init__.py
```

## 옵션

- [`namespace-packages`][namespace-packages]

[namespace-packages]: ../settings.md#namespace-packages
