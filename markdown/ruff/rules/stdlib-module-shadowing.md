<!-- 원문: https://docs.astral.sh/ruff/rules/stdlib-module-shadowing/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# stdlib-module-shadowing (A005)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.9.0">0.9.0</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27stdlib-module-shadowing%27%20OR%20A005)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_builtins%2Frules%2Fstdlib_module_shadowing.rs#L56" target="_blank">소스 보기</a>
</small>

**[flake8-builtins](../rules.md#flake8-builtins-a)** 린터에서 가져온 규칙입니다.

## 하는 일

Python 표준 라이브러리 모듈과 같은 이름을 사용하는 모듈을 검사합니다.

## 왜 나쁜가요?

모듈 이름으로 표준 라이브러리 모듈의 이름을 재사용하면 코드를 읽고 유지 관리하기 어려워지며, 원인을 알기 어려운 오류가 발생할 수 있습니다. 코드를 읽는 사람이 자체 모듈을 표준 라이브러리 모듈로 착각하거나 그 반대로 착각할 수 있습니다.

[`lint.flake8-builtins.allowed-modules`][lint.flake8-builtins.allowed-modules] 구성 옵션을 통해 표준 라이브러리 모듈을 이 규칙의 예외로 지정할 수 있습니다.

기본적으로 프로젝트 루트 또는 [`src`][src] 디렉터리를 기준으로 한 모듈 경로를 고려하므로, 최상위 `logging.py`나 `logging/__init__.py`는 내장 `logging` 모듈과 충돌하지만 예를 들어 `utils/logging.py`는 충돌하지 않습니다. [`lint.flake8-builtins.strict-checking`][lint.flake8-builtins.strict-checking] 옵션을 `true`로 설정하면 모듈 이름의 마지막 구성 요소만 고려하므로 `logging.py`, `utils/logging.py`, `utils/logging/__init__.py`가 모두 이 규칙을 발동시킵니다.

스텁 모듈의 이름은 스텁 파일 작성자가 제어할 수 없으므로 이 규칙은 스텁 파일에 적용되지 않습니다. 스텁은 대신 스텁의 대상인 런타임 모듈을 충실하게 모방하는 것을 목표로 해야 합니다.

Python 3.13부터는 표준 라이브러리 모듈과 같은 이름을 사용하는 모듈에서 발생한 오류에 별도의 메시지가 표시됩니다.

## 예제

```console
$ touch random.py
$ python3 -c 'from random import choice'
Traceback (most recent call last):
  File "<string>", line 1, in <module>
    from random import choice
ImportError: cannot import name 'choice' from 'random' (consider renaming '/random.py' since it has the same name as the standard library module named 'random' and prevents importing that standard library module)
```

## 옵션

- [`lint.flake8-builtins.allowed-modules`][lint.flake8-builtins.allowed-modules]
- [`lint.flake8-builtins.strict-checking`][lint.flake8-builtins.strict-checking]

[lint.flake8-builtins.allowed-modules]: ../settings.md#lint_flake8-builtins_allowed-modules
[lint.flake8-builtins.strict-checking]: ../settings.md#lint_flake8-builtins_strict-checking
[src]: ../settings.md#src
