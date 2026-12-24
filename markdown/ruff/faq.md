<!-- 원문: https://docs.astral.sh/ruff/faq/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# FAQ

## Ruff 린터는 Black과 호환되나요?

네. [`line-length`](https://docs.astral.sh/ruff/settings/#line-length) 설정이 둘 사이에 일치하기만 하면 Ruff 린터는 별도의 설정 없이
[Black](https://github.com/psf/black)과 호환됩니다.

Ruff는 (Ruff 자체의 포매터나 Black 같은) 포매터와 함께 사용하도록 설계되었으므로, 자동 형식 지정으로 불필요해지는 스타일 규칙의
구현은 미룹니다.

Ruff의 린터와 Black은 줄 길이 제한을 조금 다르게 처리합니다. Black은 Ruff의 포매터처럼 [`line-length`](https://docs.astral.sh/ruff/settings/#line-length)를
지키려고 최선을 다하지만, 일부 경우(예: 주석 안)에는 자동 줄 바꿈을 피합니다. Ruff의 [`line-too-long`](https://docs.astral.sh/ruff/rules/line-too-long/)
(`E501`) 규칙은 규칙에 문서화된 예외를 제외하고 [`line-length`](https://docs.astral.sh/ruff/settings/#line-length)를 기준으로 줄을 검사합니다.
[`lint.pycodestyle.max-line-length`](https://docs.astral.sh/ruff/settings/#lint_pycodestyle_max-line-length)로 린터의 제한을 재정의할 수 있습니다. 따라서
[`line-too-long`](https://docs.astral.sh/ruff/rules/line-too-long/) (`E501`)을 활성화하면 Black이나 `ruff format`을 사용하더라도 Ruff가 줄 길이 위반을
발생시킬 수 있습니다.

## Ruff의 포매터는 Black과 비교하면 어떤가요?

Ruff 포매터는 [Black](https://github.com/psf/black)을 바로 대체할 수 있도록 설계되었습니다.

구체적으로 포매터는 Black으로 형식을 지정한 코드에 실행했을 때 거의 동일한 출력을 내도록 의도되었습니다. Django와 Zulip처럼
Black으로 광범위하게 형식을 지정한 프로젝트에 실행하면 99.9%가 넘는 줄이 동일하게 형식 지정됩니다. 기존 프로젝트를 Black에서 Ruff로
마이그레이션할 때 사소한 차이가 몇 가지 있을 것으로 예상해야 하지만, 코드의 대부분은 변경되지 않을 것입니다.

Black으로 형식을 지정하지 _않은_ 코드에 실행하면 포매터가 Black과 다른 결정을 내리는 경우가 있으므로, 특히 줄 끝 주석의 처리와
관련하여 더 많은 차이를 예상해야 합니다.

자세한 내용은 [_스타일 가이드_](formatter.md#style-guide)를 참고하세요.

## Ruff의 린터는 Flake8과 비교하면 어떤가요?

Ruff는 (1) 플러그인 없이 또는 적은 수의 플러그인과 함께, (2) Black과 함께, (3) Python 3 코드에 사용할 때 Flake8을 바로 대체할 수
있습니다.

이런 조건에서 Ruff는 Flake8의 모든 규칙을 구현합니다. 실제로 이는 Ruff가 (Pyflakes에서 유래한) 모든 `F` 규칙과 (pycodestyle에서
유래한) `E` 및 `W` 규칙의 일부를 구현한다는 의미입니다.

Ruff는 다음을 포함하여 가장 널리 쓰이는 Flake8 플러그인과 관련 코드 품질 도구 일부도 네이티브로 다시 구현합니다.

- [autoflake](https://pypi.org/project/autoflake/)
- [eradicate](https://pypi.org/project/eradicate/)
- [flake8-2020](https://pypi.org/project/flake8-2020/)
- [flake8-annotations](https://pypi.org/project/flake8-annotations/)
- [flake8-async](https://pypi.org/project/flake8-async)
- [flake8-bandit](https://pypi.org/project/flake8-bandit/) ([#1646](https://github.com/astral-sh/ruff/issues/1646))
- [flake8-blind-except](https://pypi.org/project/flake8-blind-except/)
- [flake8-boolean-trap](https://pypi.org/project/flake8-boolean-trap/)
- [flake8-bugbear](https://pypi.org/project/flake8-bugbear/)
- [flake8-builtins](https://pypi.org/project/flake8-builtins/)
- [flake8-commas](https://pypi.org/project/flake8-commas/)
- [flake8-comprehensions](https://pypi.org/project/flake8-comprehensions/)
- [flake8-copyright](https://pypi.org/project/flake8-copyright/)
- [flake8-datetimez](https://pypi.org/project/flake8-datetimez/)
- [flake8-debugger](https://pypi.org/project/flake8-debugger/)
- [flake8-django](https://pypi.org/project/flake8-django/)
- [flake8-docstrings](https://pypi.org/project/flake8-docstrings/)
- [flake8-eradicate](https://pypi.org/project/flake8-eradicate/)
- [flake8-errmsg](https://pypi.org/project/flake8-errmsg/)
- [flake8-executable](https://pypi.org/project/flake8-executable/)
- [flake8-gettext](https://pypi.org/project/flake8-gettext/)
- [flake8-implicit-str-concat](https://pypi.org/project/flake8-implicit-str-concat/)
- [flake8-import-conventions](https://pypi.org/project/flake8-import-conventions/)
- [flake8-logging](https://pypi.org/project/flake8-logging/)
- [flake8-logging-format](https://pypi.org/project/flake8-logging-format/)
- [flake8-no-pep420](https://pypi.org/project/flake8-no-pep420)
- [flake8-pie](https://pypi.org/project/flake8-pie/)
- [flake8-print](https://pypi.org/project/flake8-print/)
- [flake8-pyi](https://pypi.org/project/flake8-pyi/)
- [flake8-pytest-style](https://pypi.org/project/flake8-pytest-style/)
- [flake8-quotes](https://pypi.org/project/flake8-quotes/)
- [flake8-raise](https://pypi.org/project/flake8-raise/)
- [flake8-return](https://pypi.org/project/flake8-return/)
- [flake8-self](https://pypi.org/project/flake8-self/)
- [flake8-simplify](https://pypi.org/project/flake8-simplify/)
- [flake8-slots](https://pypi.org/project/flake8-slots/)
- [flake8-super](https://pypi.org/project/flake8-super/)
- [flake8-tidy-imports](https://pypi.org/project/flake8-tidy-imports/)
- [flake8-todos](https://pypi.org/project/flake8-todos/)
- [flake8-type-checking](https://pypi.org/project/flake8-type-checking/)
- [flake8-use-pathlib](https://pypi.org/project/flake8-use-pathlib/)
- [flynt](https://pypi.org/project/flynt/) ([#2102](https://github.com/astral-sh/ruff/issues/2102))
- [isort](https://pypi.org/project/isort/)
- [mccabe](https://pypi.org/project/mccabe/)
- [pandas-vet](https://pypi.org/project/pandas-vet/)
- [pep8-naming](https://pypi.org/project/pep8-naming/)
- [perflint](https://pypi.org/project/perflint/) ([#4789](https://github.com/astral-sh/ruff/issues/4789))
- [pydocstyle](https://pypi.org/project/pydocstyle/)
- [pygrep-hooks](https://github.com/pre-commit/pygrep-hooks)
- [pyupgrade](https://pypi.org/project/pyupgrade/)
- [tryceratops](https://pypi.org/project/tryceratops/)
- [yesqa](https://pypi.org/project/yesqa/)

경우에 따라 Ruff는 원래 Flake8 플러그인과 다른 규칙 코드와 접두사를 사용합니다. 예를 들어 Ruff는 flake8-tidy-imports의 `I252` 규칙을
나타내는 데 `TID252`를 사용합니다. 이렇게 하면 플러그인 간의 충돌을 최소화하고, (`I001` 같은 isort 규칙과의 충돌을 피하기 위해)
`--select I2` 대신 예를 들어 `--select TID` 하나로 개별 플러그인을 켜거나 끌 수 있습니다.

규칙 집합 외에 Flake8과 비교한 Ruff의 주된 한계는 사용자 정의 린트 규칙을 지원하지 않는다는 것입니다. (대신 널리 쓰이는 Flake8
플러그인이 Ruff 자체의 일부로 Rust로 다시 구현되어 있습니다.) 한 가지 사소한 차이는 Ruff가 flake8-bugbear의 '주관이 강한' 규칙을
모두 포함하지는 않는다는 것입니다.

## Ruff의 린터는 Pylint와 비교하면 어떤가요?

작성 시점에 Pylint는 총 ~409개의 규칙을 구현하고 Ruff는 900개가 넘는 규칙을 구현하며, 그중 최소 209개가 Pylint 규칙 집합과
겹칩니다([#970](https://github.com/astral-sh/ruff/issues/970) 참고).

Pylint는 Ruff에 없는 많은 규칙을 구현하며, 그 반대도 마찬가지입니다. 예를 들어 Pylint는 Ruff보다 타입 추론을 더 많이 합니다(예:
Pylint는 함수 호출의 인자 개수를 검증할 수 있습니다). 따라서 둘은 서로 다른 규칙 집합을 적용하므로 Ruff가 Pylint를 "순수하게" 바로
대체할 수 있는 것은 아닙니다(그 반대도 마찬가지입니다).

이런 차이에도 불구하고 많은 사용자, 특히 Pylint가 제공하는 기능 일부를 다룰 수 있는
[타입 검사기](#how-does-ruff-compare-to-ty-mypy-pyright-or-pyre)와 함께 Ruff를 사용하는 사용자가 Pylint에서 Ruff로
성공적으로 전환했습니다.

Flake8처럼 Pylint도 ("checker"라고 하는) 플러그인을 지원하지만, Ruff는 모든 규칙을 네이티브로 구현하며 사용자 정의 규칙이나 서드 파티
규칙을 지원하지 않습니다. Pylint와 달리 Ruff는 자신의 린트 위반을 자동으로 수정할 수 있습니다.

경우에 따라 Ruff의 규칙은 대응하는 Pylint 규칙과 약간 다른 결과를 낼 수 있습니다. 예를 들어 Ruff의
[`too-many-branches`](https://docs.astral.sh/ruff/rules/too-many-branches/)는 Pylint의 `R0912`와 달리 `try` 블록을 별도의 분기로 세지 않습니다. Ruff의
`PL` 규칙 그룹에는 Pylint를 사용할 때 명시적으로 활성화해야 하는 Pylint _확장_ 의
규칙([`magic-value-comparison`](https://docs.astral.sh/ruff/rules/magic-value-comparison/) 등)도 몇 가지 포함되어 있습니다. Ruff의 `PL` 그룹을 활성화하면
이전의 Pylint 구성에서 활성화되지 않았던 규칙의 위반이 나타날 수 있습니다.

Pylint와의 동등성은 [#970](https://github.com/astral-sh/ruff/issues/970)에서 추적하고 있습니다.

## Ruff는 ty, Mypy, Pyright, Pyre와 비교하면 어떤가요?

Ruff는 타입 검사기가 아니라 린터입니다. 타입 검사기가 감지할 수 있는 문제 중 일부를 감지할 수 있지만, 타입 검사기는 Ruff가 놓치는
특정 오류를 잡아냅니다. 그 반대도 마찬가지로, Ruff는 타입 검사기가 일반적으로 무시하는 특정 오류를 잡아냅니다.

예를 들어 타입 검사기와 달리 Ruff는 소스 코드에서 임포트에 대한 참조를 찾아 임포트가 사용되지 않으면 알려 줍니다. 반면 타입 검사기는
문자열을 기대하는 함수에 정수 인자를 전달했다는 것을 지적할 수 있지만 Ruff는 이를 놓칩니다. 두 도구는 상호 보완적입니다.

ty, Mypy, Pyright, Pyre 같은 타입 검사기와 함께 Ruff를 사용하는 것이 좋습니다. Ruff는 린트 위반에 대해 더 빠른 피드백을 제공하고,
타입 검사기는 타입 오류에 대해 더 자세한 피드백을 제공합니다.

## Ruff는 어떤 도구를 대체하나요?

현재 다음 플러그인 중 어떤 것과 함께 사용하는 Flake8이든 Ruff로 대체할 수 있습니다.

- [flake8-2020](https://pypi.org/project/flake8-2020/)
- [flake8-annotations](https://pypi.org/project/flake8-annotations/)
- [flake8-async](https://pypi.org/project/flake8-async)
- [flake8-bandit](https://pypi.org/project/flake8-bandit/) ([#1646](https://github.com/astral-sh/ruff/issues/1646))
- [flake8-blind-except](https://pypi.org/project/flake8-blind-except/)
- [flake8-boolean-trap](https://pypi.org/project/flake8-boolean-trap/)
- [flake8-bugbear](https://pypi.org/project/flake8-bugbear/)
- [flake8-builtins](https://pypi.org/project/flake8-builtins/)
- [flake8-commas](https://pypi.org/project/flake8-commas/)
- [flake8-comprehensions](https://pypi.org/project/flake8-comprehensions/)
- [flake8-copyright](https://pypi.org/project/flake8-copyright/)
- [flake8-datetimez](https://pypi.org/project/flake8-datetimez/)
- [flake8-debugger](https://pypi.org/project/flake8-debugger/)
- [flake8-django](https://pypi.org/project/flake8-django/)
- [flake8-docstrings](https://pypi.org/project/flake8-docstrings/)
- [flake8-eradicate](https://pypi.org/project/flake8-eradicate/)
- [flake8-errmsg](https://pypi.org/project/flake8-errmsg/)
- [flake8-executable](https://pypi.org/project/flake8-executable/)
- [flake8-gettext](https://pypi.org/project/flake8-gettext/)
- [flake8-implicit-str-concat](https://pypi.org/project/flake8-implicit-str-concat/)
- [flake8-import-conventions](https://pypi.org/project/flake8-import-conventions/)
- [flake8-logging](https://pypi.org/project/flake8-logging/)
- [flake8-logging-format](https://pypi.org/project/flake8-logging-format/)
- [flake8-no-pep420](https://pypi.org/project/flake8-no-pep420)
- [flake8-pie](https://pypi.org/project/flake8-pie/)
- [flake8-print](https://pypi.org/project/flake8-print/)
- [flake8-pytest-style](https://pypi.org/project/flake8-pytest-style/)
- [flake8-quotes](https://pypi.org/project/flake8-quotes/)
- [flake8-raise](https://pypi.org/project/flake8-raise/)
- [flake8-return](https://pypi.org/project/flake8-return/)
- [flake8-self](https://pypi.org/project/flake8-self/)
- [flake8-simplify](https://pypi.org/project/flake8-simplify/)
- [flake8-slots](https://pypi.org/project/flake8-slots/)
- [flake8-super](https://pypi.org/project/flake8-super/)
- [flake8-tidy-imports](https://pypi.org/project/flake8-tidy-imports/)
- [flake8-todos](https://pypi.org/project/flake8-todos/)
- [flake8-type-checking](https://pypi.org/project/flake8-type-checking/)
- [flake8-use-pathlib](https://pypi.org/project/flake8-use-pathlib/)
- [flynt](https://pypi.org/project/flynt/) ([#2102](https://github.com/astral-sh/ruff/issues/2102))
- [mccabe](https://pypi.org/project/mccabe/)
- [pandas-vet](https://pypi.org/project/pandas-vet/)
- [pep8-naming](https://pypi.org/project/pep8-naming/)
- [perflint](https://pypi.org/project/perflint/) ([#4789](https://github.com/astral-sh/ruff/issues/4789))
- [pydocstyle](https://pypi.org/project/pydocstyle/)
- [tryceratops](https://pypi.org/project/tryceratops/)

Ruff는 [Black](https://pypi.org/project/black/), [isort](https://pypi.org/project/isort/),
[yesqa](https://pypi.org/project/yesqa/), [eradicate](https://pypi.org/project/eradicate/)와
[pyupgrade](https://pypi.org/project/pyupgrade/)에 구현된 대부분의 규칙도 대체할 수 있습니다.

Ruff를 사용하고 싶지만 지원되지 않는 Flake8 플러그인에 의존하고 있다면 언제든지
[이슈](https://github.com/astral-sh/ruff/issues/new)를 등록해 주세요.

## Ruff의 린터와 포매터를 함께 사용해야 하나요?

아니요! Ruff의 린터와 포매터는 서로 독립적으로 사용할 수 있습니다. Ruff를 린터가 아닌 포매터로만 사용할 수도 있고, 그 반대도
가능합니다.

## Ruff는 어떤 Python 버전을 지원하나요?

Ruff는 Python 3.15를 포함하여 3.7 이후의 모든 Python 버전의 코드를 린트할 수 있습니다.

Ruff는 Python 2를 지원하지 않습니다. Python 3.7 이전 버전의 코드에서도 실행될 _수 있지만_, 그런 버전은 공식적으로 지원되지
않습니다(예: Ruff는 타입 주석을 따르지 _않습니다_).

Ruff는 3.7 이후의 모든 Python 버전에 설치할 수 있습니다.

## Ruff를 사용하려면 Rust를 설치해야 하나요?

아니요! Ruff는 PyPI에서 [`ruff`](https://pypi.org/project/ruff/)로 제공됩니다. [uv](https://docs.astral.sh/uv/)로 Ruff를 설치하는 것이 좋지만, `pip`, `pipx` 및 [다양한 다른 패키지 관리자](installation.md)로도 설치할 수 있습니다.

```console
$ # Install Ruff globally.
$ uv tool install ruff@latest

$ # Or add Ruff to your project.
$ uv add --dev ruff

$ # With pip.
$ pip install ruff

$ # With pipx.
$ pipx install ruff
```

버전 `0.5.0`부터는 독립형 설치 프로그램으로도 Ruff를 설치할 수 있습니다.

```console
$ # On macOS and Linux.
$ curl -LsSf https://astral.sh/ruff/install.sh | sh

$ # On Windows.
$ powershell -c "irm https://astral.sh/ruff/install.ps1 | iex"

$ # For a specific version.
$ curl -LsSf https://astral.sh/ruff/0.5.0/install.sh | sh
$ powershell -c "irm https://astral.sh/ruff/0.5.0/install.ps1 | iex"
```

Ruff는 모든 주요 플랫폼용 휠을 제공하므로 `uv`, `pip` 및 다른 도구가 Rust 도구 체인에 전혀 의존하지 않고 Ruff를 설치할 수 있습니다.

## Ruff용 린터 플러그인을 직접 작성할 수 있나요?

Ruff는 아직 서드 파티 플러그인을 지원하지 않지만, 플러그인 시스템은 프로젝트의 범위에 포함됩니다. 자세한 내용은
[#283](https://github.com/astral-sh/ruff/issues/283)을 참고하세요.

## Ruff의 임포트 정렬은 [isort](https://pypi.org/project/isort/)와 비교하면 어떤가요?

Ruff의 임포트 정렬은 isort의 `profile = "black"`을 사용할 때의 isort와 거의 동등하도록 의도되었습니다.

Ruff와 isort가 별칭이 있는 임포트를 처리하는 방식과, 일부 경우에 인라인 주석을 처리하는 방식에는 몇 가지 알려진 차이가 있습니다(참고:
[#1381](https://github.com/astral-sh/ruff/issues/1381), [#2104](https://github.com/astral-sh/ruff/issues/2104)).

예를 들어 Ruff는 같은 모듈에서 별칭이 없는 임포트를 묶는 경향이 있습니다.

```python
from numpy import cos, int8, int16, int32, int64, tan, uint8, uint16, uint32, uint64
from numpy import sin as np_sin
```

반면 isort는 별칭이 나오는 경계마다 별도의 임포트 문으로 나눕니다.

```python
from numpy import cos, int8, int16, int32, int64
from numpy import sin as np_sin
from numpy import tan, uint8, uint16, uint32, uint64
```

Ruff는 또한 `_string`과 `idlelib`처럼 isort가 인식하지 못하는 일부 모듈을 표준 라이브러리로 올바르게 분류합니다.

isort와 마찬가지로 Ruff의 임포트 정렬은 Black과 호환됩니다.

## Ruff는 어떤 임포트가 퍼스트 파티인지, 서드 파티인지 등을 어떻게 판단하나요?

`pyproject.toml`, `ruff.toml`, `.ruff.toml` 파일의 `src` 옵션은 임포트가 퍼스트 파티인지 판단할 때 Ruff가 고려하는 디렉터리를
지정합니다.

예를 들어 다음과 같은 구조의 프로젝트가 있다고 합시다.

```tree
my_project
├── pyproject.toml
└── src
    └── foo
        ├── __init__.py
        └── bar
            ├── __init__.py
            └── baz.py
```

Ruff는 `import foo` 같은 임포트를 보면 `src` 디렉터리를 순회하면서 대응하는 Python 모듈(실제로는 `foo`라는 이름의 디렉터리나 `foo.py`라는 이름의 파일)을 찾습니다. `import foo.bar`처럼 구성 요소가 여러 개인 모듈 경로의 경우, Ruff는 전체 상대 경로 `foo/bar`가 디렉터리로 존재하거나 `foo/bar.py` 또는 `foo/bar.pyi`가 파일로 존재할 것을 요구합니다. 마지막으로 `from foo import bar` 형태의 임포트의 경우, Ruff는 모듈이 퍼스트 파티인지 서드 파티인지 판단할 때 `foo`만 사용합니다.

이름이 서드 파티 패키지와 일치하지만 Python 코드가 들어 있지 않은 디렉터리가 있으면, 위 알고리즘이 임포트를 퍼스트 파티로 잘못
추론할 수 있습니다. 이를 막으려면 [`known-third-party`](https://docs.astral.sh/ruff/settings/#lint_isort_known-third-party) 설정을 수정하면 됩니다. 예를
들어 `wandb` 패키지를 임포트하는데 `src`의 하위 디렉터리 중에 같은 이름이 있다면 다음을 추가할 수 있습니다.

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.isort]
    known-third-party = ["wandb"]
    ```

=== "ruff.toml"

    ```toml
    [lint.isort]
    known-third-party = ["wandb"]
    ```


`src` 필드를 생략하면 Ruff는 평면 프로젝트 구조와 중첩된 프로젝트 구조를 모두 지원하기 위해 기본적으로 "프로젝트 루트"와 `"src"`
하위 디렉터리를 퍼스트 파티 소스로 사용합니다. "프로젝트 루트"는 일반적으로 `pyproject.toml`, `ruff.toml`, `.ruff.toml` 파일이 있는
디렉터리입니다. 단, 명령줄에서 `--config` 옵션으로 구성 파일을 제공한 경우에는 현재 작업 디렉터리를 프로젝트 루트로 사용합니다.

이 경우 Ruff는 기본적으로 `"src"` 디렉터리를 확인하지만, 다음과 같이 명시적이고 배타적인 퍼스트 파티 소스로 구성할 수 있습니다.

=== "pyproject.toml"

    ```toml
    [tool.ruff]
    # Ruff supports a top-level `src` option in lieu of isort's `src_paths` setting.
    # All paths are relative to the project root, which is the directory containing the pyproject.toml.
    src = ["src"]
    ```

=== "ruff.toml"

    ```toml
    # Ruff supports a top-level `src` option in lieu of isort's `src_paths` setting.
    # All paths are relative to the project root, which is the directory containing the pyproject.toml.
    src = ["src"]
    ```

`pyproject.toml`, `ruff.toml`, `.ruff.toml`이 다른 구성 파일을 확장하는 경우에도 Ruff는 (`extend` 옵션으로 가리키는 파일의
디렉터리가 아니라) `pyproject.toml`, `ruff.toml`, `.ruff.toml` 파일이 있는 디렉터리를 프로젝트 루트로 사용합니다.

예를 들어 위 예시에서 `tests` 디렉터리에 구성 파일을 추가한다면, 확장된 구성 파일에서 `src` 옵션을 명시적으로 설정해야 합니다.

=== "pyproject.toml"

    ```toml
    [tool.ruff]
    extend = "../pyproject.toml"
    src = ["../src"]
    ```

=== "ruff.toml"

    ```toml
    extend = "../pyproject.toml"
    src = ["../src"]
    ```

이런 `src` 기반 감지 외에도 Ruff는 (디렉터리에 `__init__.py` 파일이 있는지에 따라) 주어진 Python 파일의 현재 Python 패키지를
판단하고, 같은 패키지 안에서의 임포트를 퍼스트 파티로 표시하려고 합니다. 예를 들어 위에서 `baz.py`는 `./my_project/src/foo`에서
시작하는 Python 패키지의 일부로 식별되므로, `baz.py`에서 `foo`로 시작하는 모든 임포트(`import foo.bar` 등)는 이 같은 패키지
휴리스틱에 따라 퍼스트 파티로 간주됩니다.

`src` 해석에 대한 자세한 설명은 [기여 가이드](https://docs.astral.sh/ruff/contributing/)를 참고하세요.

파일 시스템에서의 위치와 관계없이 특정 모듈을 예를 들어 항상 퍼스트 파티로 취급하도록 Ruff를 구성할 수도 있습니다. 예를 들어 다음과
같이 [`known-first-party`](https://docs.astral.sh/ruff/settings/#lint_isort_known-first-party)를 설정할 수 있습니다.

=== "pyproject.toml"

    ```toml
    [tool.ruff]
    src = ["src", "tests"]

    [tool.ruff.lint]
    select = [
        # Pyflakes
        "F",
        # Pycodestyle
        "E",
        "W",
        # isort
        "I001"
    ]

    [tool.ruff.lint.isort]
    known-first-party = ["my_module1", "my_module2"]
    ```

=== "ruff.toml"

    ```toml
    src = ["src", "tests"]

    [lint]
    select = [
        # Pyflakes
        "F",
        # Pycodestyle
        "E",
        "W",
        # isort
        "I001"
    ]

    [lint.isort]
    known-first-party = ["my_module1", "my_module2"]
    ```

Ruff는 isort의 구성 옵션 중 많은 것을 지원하지만 아직 전부를 지원하지는 않습니다. 지원되는 설정은
[API 레퍼런스](https://docs.astral.sh/ruff/settings/#lintisort)에서 확인할 수 있습니다.

## Ruff는 Jupyter Notebook을 지원하나요?

Ruff는 [Jupyter Notebook](https://jupyter.org/)의 린팅과 형식 지정을 기본으로 지원합니다. 자세한 내용은
[Jupyter Notebook 섹션](configuration.md#jupyter-notebook-discovery)을 참고하세요.

Ruff는 Jupyter Notebook에 린터와 코드 포매터를 실행하는 도구인 [nbQA](https://github.com/nbQA-dev/nbQA)와도 통합됩니다.

`ruff`와 `nbqa`를 설치한 후 다음과 같이 노트북에 Ruff를 실행할 수 있습니다.

```console
$ nbqa ruff Untitled.ipynb
Untitled.ipynb:cell_1:2:5: F841 Local variable `x` is assigned to but never used
Untitled.ipynb:cell_2:1:1: E402 Module level import not at top of file
Untitled.ipynb:cell_2:1:8: F401 `os` imported but unused
Found 3 errors.
1 potentially fixable with `--fix`.
```

## Ruff는 NumPy 또는 Google 스타일 독스트링을 지원하나요?

네! 독스트링 규약을 적용하려면 구성 파일에 다음 [`convention`](https://docs.astral.sh/ruff/settings/#lint_pydocstyle_convention) 설정을 추가하세요.

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint.pydocstyle]
    convention = "google"  # Accepts: "google", "numpy", or "pep257".
    ```

=== "ruff.toml"

    ```toml
    [lint.pydocstyle]
    convention = "google"  # Accepts: "google", "numpy", or "pep257".
    ```

예를 들어 flake8-docstrings에서 옮겨 왔고 원래 구성에서 `--docstring-convention=numpy`를 사용한다면, 위와 같이 `pyproject.toml`에
`convention = "numpy"`를 설정하면 됩니다.

`D` 규칙은 기본적으로 활성화되어 있지 않으므로 [`convention`](https://docs.astral.sh/ruff/settings/#lint_pydocstyle_convention)과 함께 `D` 규칙 코드
접두사도 명시적으로 활성화해야 합니다.

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    select = ["D"]

    [tool.ruff.lint.pydocstyle]
    convention = "google"
    ```

=== "ruff.toml"

    ```toml
    [lint]
    select = ["D"]

    [lint.pydocstyle]
    convention = "google"
    ```

[`convention`](https://docs.astral.sh/ruff/settings/#lint_pydocstyle_convention)을 활성화하면 지정한 규약에 포함되지 않은 규칙이 비활성화됩니다. 따라서
의도된 워크플로는 규약을 활성화한 다음 그 위에 추가 규칙을 선택적으로 활성화하거나 비활성화하는 것입니다.

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    select = [
        "D",
        # Augment the convention by requiring an imperative mood for all docstrings.
        "D401",
    ]

    ignore = [
        # Relax the convention by _not_ requiring documentation for every function parameter.
        "D417",
    ]

    [tool.ruff.lint.pydocstyle]
    convention = "google"
    ```

=== "ruff.toml"

    ```toml
    [lint]
    select = [
        "D",
        # Augment the convention by requiring an imperative mood for all docstrings.
        "D401",
    ]

    ignore = [
        # Relax the convention by _not_ requiring documentation for every function parameter.
        "D417",
    ]

    [lint.pydocstyle]
    convention = "google"
    ```

기본적으로는 [`convention`](https://docs.astral.sh/ruff/settings/#lint_pydocstyle_convention)이 설정되어 있지 않으므로, 활성화된 규칙은
[`select`](https://docs.astral.sh/ruff/settings/#lint_select) 설정만으로 결정됩니다.

## "미리 보기"란 무엇인가요?

미리 보기는 실험적이거나 불안정한 것으로 간주되는 새로운 규칙과 수정 모음을 활성화합니다. 자세한 내용은
[미리 보기 문서](preview.md)를 참고하세요. 현재 어떤 규칙이 미리 보기에 있는지 보려면 [규칙 레퍼런스](https://docs.astral.sh/ruff/rules/)를 방문하세요.

## Ruff가 코드를 검사하는 데 어떤 설정을 사용하는지 어떻게 알 수 있나요?

`ruff check /path/to/code.py --show-settings`를 실행하면 주어진 파일에 대해 결정된 설정을 볼 수 있습니다.

## Ruff를 사용하고 싶지만 `pyproject.toml`은 사용하고 싶지 않습니다. 어떤 방법이 있나요?

`pyproject.toml` 파일 대신 `ruff.toml` 파일을 구성에 사용할 수 있습니다. 두 파일은 기능적으로 동등하고 스키마도 동일하지만,
`ruff.toml` 파일에서는 `[tool.ruff]` 섹션 헤더를 생략할 수 있습니다. 예:

=== "pyproject.toml"

```toml
[tool.ruff]
line-length = 88

[tool.ruff.lint.pydocstyle]
convention = "google"
```

=== "ruff.toml"

```toml
line-length = 88

[lint.pydocstyle]
convention = "google"
```

Ruff는 현재 `setup.cfg`나 `tox.ini` 같은 INI 파일을 지원하지 않습니다.

## Ruff의 기본 구성을 어떻게 변경할 수 있나요?

프로젝트 구성 파일을 찾지 못하면 Ruff는 사용자별 `.ruff.toml`, `ruff.toml`, `pyproject.toml`을 순서대로 찾습니다. 아래 예시에서는
`ruff.toml`을 사용합니다.

macOS와 Linux에서 Ruff는 이 파일이 `~/.config/ruff/ruff.toml`에 있을 것으로 기대하며 `XDG_CONFIG_HOME` 명세를 따릅니다.

Windows에서 Ruff는 이 파일이 `~\AppData\Roaming\ruff\ruff.toml`에 있을 것으로 기대합니다.

!!! note
    `v0.5.0` 이전에는 macOS에서 Ruff가 `~/Library/Application Support/ruff/ruff.toml`에서 사용자별 구성을 읽었습니다. Ruff는
    여전히 이런 구성 파일을 따르지만, `~/Library/Application Support`의 사용은 사용 중단된 것으로 간주됩니다.

자세한 내용은 [`etcetera`](https://crates.io/crates/etcetera) 크레이트를 참고하세요.

## Ruff가 무언가를 수정하려고 했는데 코드가 망가졌습니다. 어떻게 된 건가요?

Ruff는 수정에 "안전함"과 "안전하지 않음"이라는 레이블을 붙입니다. 기본적으로 Ruff는 안전한 수정이 있는 모든 위반을 수정하며, 안전하지
않은 수정은 [`unsafe-fixes`](https://docs.astral.sh/ruff/settings/#unsafe-fixes) 설정이나 `ruff check`에 전달하는
[`--unsafe-fixes`](https://docs.astral.sh/ruff/settings/#unsafe-fixes) 플래그로 적용할 수 있습니다. 자세한 내용은 [수정 문서](linter.md#fixes)를 참고하세요.

그렇더라도 Python의 동적인 특성을 고려하면, 사소해 보이는 수정이라도 코드를 변경할 때 _완전한_ 확신을 갖기는 어렵습니다. "안전한"
수정이 코드를 망가뜨린다면 [이슈를 등록](https://github.com/astral-sh/ruff/issues/new)해 주세요.

## Ruff의 색상 출력을 어떻게 비활성화하거나 강제할 수 있나요?

하나의 명령에서 환경을 재정의하려면 `--color always`나 `--color never`를 사용하세요. `--color auto`를 사용하거나 플래그가 없으면
Ruff는 표준 출력에 다음 중 처음으로 일치하는 규칙을 적용합니다.

1. `NO_COLOR`가 비어 있지 않으면 색상을 비활성화합니다.
1. 그렇지 않고 `FORCE_COLOR`나 `CLICOLOR_FORCE`가 비어 있지 않으면, stdout을 파이프로 연결하거나 리디렉션하더라도 색상을
   활성화합니다.
1. 그렇지 않고 stdout이 터미널이 아니거나 `CLICOLOR=0`이 설정되어 있으면 색상을 비활성화합니다.
1. 그렇지 않고 `CLICOLOR`에 비어 있지 않은 다른 값이 있으면, `TERM=dumb`이더라도 터미널에서 색상을 활성화합니다.
1. 그렇지 않으면 `TERM`이 정확히 `dumb`인 경우를 제외하고 터미널에서 색상을 사용합니다.

네 가지 색상 변수 모두 빈 문자열은 변수를 설정하지 않은 것과 효과가 같습니다. `NO_COLOR`, `FORCE_COLOR`, `CLICOLOR_FORCE`는 변수를
`0`으로 설정해도 `1`로 설정한 것과 똑같이 활성화됩니다. 하지만 `CLICOLOR=0`은
[원래의 `CLICOLOR` 규약](https://github.com/jhasse/clicolors/blob/53521cee09ac53e68dd87364b9602b50ec3f364a/index.md?plain=1#L24-L25)에
따라 색상을 비활성화합니다. `TERM`이 설정되지 않았거나 비어 있으면 터미널에서 색상을 허용합니다.

## Notebook에서 `source.*` 코드 액션을 사용할 때 Ruff가 예상치 못하게 동작합니다. 어떻게 된 건가요? {: #source-code-actions-in-notebooks }

Ruff는 Jupyter Notebook에서 `source.organizeImports`와 `source.fixAll` 코드 액션(VS Code의 `notebook.codeActionsOnSave`)을
지원하지 않습니다. 대신 각각 `notebook.source.organizeImports`와 `notebook.source.fixAll`처럼 `notebook` 접두사가 붙은 코드
액션을 사용하는 것이 좋습니다.

Ruff가 정확한 진단과 수정을 제공하려면 노트북 전체를 보아야 합니다. 예를 들어 모듈을 임포트하는 셀과 그 모듈을 사용하는 다른 셀이
있다면, 임포트가 사용되었다고 표시하기 위해 Ruff는 두 셀을 모두 보아야 합니다. Ruff가 한 번에 하나의 셀만 본다면 임포트가 사용되지
않는다고 잘못 표시할 것입니다.

Notebook에 `source.*` 코드 액션을 사용하면 각 셀의 문제를 병렬로 수정하도록 Ruff에 요청하게 되며, 이는 예상치 못한 동작으로 이어질 수
있습니다. 예를 들어 사용자가 Notebook을 저장할 때 `source.organizeImports` 코드 액션을 실행하도록 구성했다면, Ruff는 각 셀에 대해
노트북 전체의 임포트를 수정하려고 시도합니다. 그 결과 클라이언트가 노트북에 같은 변경을 여러 번 적용하게 되어 예상치 못한 동작으로
이어질 수 있습니다([astral-sh/ruff-vscode#680](https://github.com/astral-sh/ruff-vscode/issues/680),
[astral-sh/ruff-vscode#640](https://github.com/astral-sh/ruff-vscode/issues/640),
[astral-sh/ruff-vscode#391](https://github.com/astral-sh/ruff-vscode/issues/391)).
