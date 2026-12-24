<!-- 원문: https://docs.astral.sh/ruff/linter/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# Ruff 린터

Ruff 린터는 [Flake8](https://pypi.org/project/flake8/)(과 수십 개의 플러그인), [isort](https://pypi.org/project/isort/),
[pydocstyle](https://pypi.org/project/pydocstyle/), [pyupgrade](https://pypi.org/project/pyupgrade/),
[autoflake](https://pypi.org/project/autoflake/) 등을 바로 대체할 수 있도록 설계된 매우 빠른 Python 린터입니다.

## `ruff check`

`ruff check`는 Ruff 린터의 주요 진입점입니다. 파일이나 디렉터리의 목록을 받아 발견된 모든 Python 파일을 린트하고, 선택적으로
수정 가능한 오류를 수정합니다. 디렉터리를 린트할 때 Ruff는 해당 디렉터리와 모든 하위 디렉터리에서 재귀적으로 Python 파일을
찾습니다.

```console
$ ruff check                  # Lint files in the current directory.
$ ruff check --fix            # Lint files in the current directory and fix any fixable errors.
$ ruff check --watch          # Lint files in the current directory and re-lint on change.
$ ruff check path/to/code/    # Lint files in `path/to/code`.
```

지원되는 옵션의 전체 목록을 보려면 `ruff check --help`를 실행하세요.

## 규칙 선택

활성화된 규칙 집합은 [`lint.select`](https://docs.astral.sh/ruff/settings/#lint_select), [`lint.extend-select`](https://docs.astral.sh/ruff/settings/#lint_extend-select),
[`lint.ignore`](https://docs.astral.sh/ruff/settings/#lint_ignore) 설정으로 제어합니다.

Ruff의 린터는 Flake8 방식의 규칙 코드, 즉 알파벳 접두사 뒤에 숫자가 오는 코드(예: `F401`)를 사용합니다. 접두사는 규칙의 출처를
나타냅니다(예: `F`는 Pyflakes, `E`는 pycodestyle, `ANN`은 flake8-annotations).

[`lint.select`](https://docs.astral.sh/ruff/settings/#lint_select)와 [`lint.ignore`](https://docs.astral.sh/ruff/settings/#lint_ignore) 같은 규칙 선택자는 전체 규칙 코드(예:
`F401`)나 유효한 접두사(예: `F`)를 받습니다. 예를 들어 다음과 같은 구성 파일이 있다고 합시다.

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    select = ["E", "F"]
    ignore = ["F401"]
    ```

=== "ruff.toml"

    ```toml
    [lint]
    select = ["E", "F"]
    ignore = ["F401"]
    ```

Ruff는 `F401`을 제외하고 `E`(pycodestyle)나 `F`(Pyflakes) 접두사가 있는 모든 규칙을 활성화합니다. `pyproject.toml`로 Ruff를
구성하는 방법에 대한 자세한 내용은 [_Ruff 구성하기_](configuration.md)를 참고하세요.

특수한 경우로 Ruff는 모든 규칙을 활성화하는 `ALL` 코드도 지원합니다. 일부 pydocstyle 규칙(예: `D203`과 `D211`)은 서로 다른 독스트링
형식을 나타내므로 충돌합니다. `ALL`을 활성화하면 Ruff는 충돌하는 규칙을 자동으로 비활성화합니다.

Ruff를 어떻게 구성해야 할지 궁금하다면 다음 **권장 지침**을 참고하세요.

- 규칙 집합을 명시적으로 만들기 위해 [`lint.extend-select`](https://docs.astral.sh/ruff/settings/#lint_extend-select)보다 [`lint.select`](https://docs.astral.sh/ruff/settings/#lint_select)를 사용하세요.
- `ALL`은 신중하게 사용하세요. `ALL`을 활성화하면 업그레이드할 때마다 새 규칙이 암시적으로 활성화됩니다.
- 작은 규칙 집합(`select = ["E", "F"]`)으로 시작하여 한 번에 한 그룹씩 추가하세요. 예를 들어 널리 쓰이는 flake8-bugbear 확장을
    활성화하기 위해 `select = ["E", "F", "B"]`로 확장하는 것을 고려할 수 있습니다.

예를 들어 (너무 까다롭지 않으면서) 가장 널리 쓰이는 규칙 일부를 활성화하는 구성은 다음과 같을 수 있습니다.

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    select = [
        # pycodestyle
        "E",
        # Pyflakes
        "F",
        # pyupgrade
        "UP",
        # flake8-bugbear
        "B",
        # flake8-simplify
        "SIM",
        # isort
        "I",
    ]
    ```

=== "ruff.toml"

    ```toml
    [lint]
    select = [
        # pycodestyle
        "E",
        # Pyflakes
        "F",
        # pyupgrade
        "UP",
        # flake8-bugbear
        "B",
        # flake8-simplify
        "SIM",
        # isort
        "I",
    ]
    ```

활성화된 규칙 집합을 결정하기 위해 Ruff는 현재 `pyproject.toml`, 상속된 `pyproject.toml` 파일, CLI(예:
[`--select`](https://docs.astral.sh/ruff/settings/#lint_select)) 등 다양한 출처의 [`lint.select`](https://docs.astral.sh/ruff/settings/#lint_select)와
[`lint.ignore`](https://docs.astral.sh/ruff/settings/#lint_ignore)를 조정해야 할 수 있습니다.

이런 경우 Ruff는 "우선순위가 가장 높은" [`select`](https://docs.astral.sh/ruff/settings/#lint_select)를 규칙 집합의 기준으로 사용한 다음
[`extend-select`](https://docs.astral.sh/ruff/settings/#lint_extend-select)와 [`ignore`](https://docs.astral.sh/ruff/settings/#lint_ignore) 조정을 적용합니다. CLI 옵션은
`pyproject.toml` 옵션보다 우선순위가 높고, 현재 `pyproject.toml` 파일은 상속된 `pyproject.toml` 파일보다 우선순위가 높습니다.

예를 들어 다음과 같은 구성 파일이 있다고 합시다.

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    select = ["E", "F"]
    ignore = ["F401"]
    ```

=== "ruff.toml"

    ```toml
    [lint]
    select = ["E", "F"]
    ignore = ["F401"]
    ```

`ruff check --select F401`을 실행하면 Ruff는 `F401`만 적용하고 다른 규칙은 적용하지 않습니다.

`ruff check --extend-select B`를 실행하면 Ruff는 `F401`을 제외하고 `E`, `F`, `B` 규칙을 적용합니다.

[미리 보기 모드](preview.md)를 활성화하면 규칙 선택자는 사람이 읽을 수 있는 규칙 이름(예: `unused-import`)도 받습니다.

## 규칙 범주

[미리 보기](preview.md)에서 Ruff는 위에서 설명한 Flake8 방식의 린터 그룹 외에 규칙 범주도 지원합니다. 이 범주는 감지하는 문제의
유형에 따라 규칙을 정리하고, 규칙이 기본적으로 활성화되는지를 결정합니다. 심각도가 높은 순서대로 범주와 설명은 다음과 같습니다.

- **정확성(Correctness)**: 이 규칙은 작성된 그대로 명백히 잘못된 코드를 지적합니다. 정확성 문제가 나타나면 `noqa`나
  `ruff: ignore`로 오류를 억제하는 대신 수정해야 합니다.
- **의심스러움(Suspicious)**: 이 규칙은 코드가 잘못되었을 가능성이 높다는 점에서 `correctness` 린트와 비슷하지만, `suspicious`
  린트는 코드를 이런 식으로 작성할 타당한 이유가 있을 수 있음을 인정합니다. 여전히 일반적으로는 이런 문제를 수정하는 것이 좋지만,
  때로는 억제 주석을 사용해야 할 수도 있습니다. 사용 중단 사항도 일반적으로 이 범주에 속합니다.
- **복잡성(Complexity)**: 이 규칙은 의미를 바꾸지 않고 더 단순하거나 읽기 쉽게 작성할 수 있는 코드를 감지합니다.
- **성능(Performance)**: 이 규칙은 의미를 바꾸거나 가독성을 크게 떨어뜨리지 않고 더 효율적으로 작성할 수 있는 코드를 감지합니다.
- **스타일(Style)**: 이 규칙은 더 관용적으로 작성할 수 있고 관련 관용구가 커뮤니티에서 널리 받아들여지는 코드를 지적합니다.
- **형식(Formatting)**: 이 규칙은 형식 문제를 지적하며, 일반적으로 코드 포매터와 중복됩니다.
- **까다로움(Pedantic)**: 이 규칙은 일반적으로 `style`이나 비슷한 범주의 규칙처럼 스타일에 관한 것이지만, 너무 주관이 강하거나
  거짓 양성이 너무 많이 발생하여 다른 범주에 맞지 않는 스타일을 강제합니다.
- **제한(Restriction)**: 이 규칙은 다른 범주에서 기대되는 일반적인 코드 품질상의 동기 없이 특정 기능의 사용을 임의로 제한합니다.

처음 다섯 범주가 기본 규칙 집합을 구성합니다.

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
	preview = true
    select = [
        "correctness",
        "suspicious",
        "complexity",
        "performance",
        "style",
    ]
    ```

=== "ruff.toml"

    ```toml
    [lint]
	preview = true
    select = [
        "correctness",
        "suspicious",
        "complexity",
        "performance",
        "style",
    ]
    ```

나머지 세 범주(`formatting`, `pedantic`, `restriction`)는 기본적으로 꺼져 있습니다. 이 범주에는 더 다양하고 주관이 강한 린트가
들어 있으므로 일반적으로 개별 규칙만 선택하는 것이 좋습니다.

시작하는 방법에 대한 더 자세한 단계는 [범주 사용해 보기](#trying-out-categories)를 참고하세요.

### 다른 선택자와의 상호작용

범주는 린터 그룹, 린터 접두사, 규칙 코드, 규칙 이름과 자유롭게 섞어 쓸 수 있습니다. 위에서 설명한 `lint.select`,
`lint.extend-select`, `lint.ignore` 같은 설정의 우선순위 관계와 `pyproject.toml` 파일 및 CLI 같은 다양한 구성 출처의 우선순위
관계 외에, 여러 선택자 사이에도 우선순위 관계가 있습니다. 일반적으로 이 우선순위는 가장 넓은 선택자(`ALL`)에서 가장 좁은 단일 규칙
선택자(예: `F401`이나 `unused-import`)로 갈수록 높아진다고 생각하면 됩니다.

```text
ALL < category < linter group < linter prefix < rule
```

위에서 보듯이 다음과 같은 구성은

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    preview = true
    select = ["E", "F"]
    ignore = ["F401"]
    ```

=== "ruff.toml"

    ```toml
    [lint]
    preview = true
    select = ["E", "F"]
    ignore = ["F401"]
    ```

`F401`을 제외한 모든 `E` 및 `F` 규칙을 선택합니다. 마찬가지로 다음과 같이 `suspicious` 범주를 선택하면

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    preview = true
    select = ["suspicious"]
    ignore = ["UP"]
    ```

=== "ruff.toml"

    ```toml
    [lint]
    preview = true
    select = ["suspicious"]
    ignore = ["UP"]
    ```

해당 범주의 `UP` 규칙을 제외한 모든 `suspicious` 규칙을 선택합니다.

### 범주 사용해 보기

이 섹션은 선택한 규칙과 린터 그룹, 그리고 잡아내려는 문제의 유형에 따라 어떤 범주를 활성화할지 고르는 데 도움을 주기 위한 것입니다.

사실상 모든 프로젝트가 `correctness` 규칙을 활성화하기를 원할 것으로 예상합니다. 이 범주의 린트에는 아직 `invalid-syntax` 진단에
매핑되지 않은 구문 오류와 즉각적인 런타임 오류를 일으키는 기타 문제가 포함됩니다. 그다음으로 가장 도움이 되는 범주는
`suspicious`일 것입니다. 여기에는 사용 중단된 코드를 지적하는 규칙과, 거의 항상 잘못되었지만 경우에 따라 의도적일 수 있는
`mutable-parameter-default` (`B006`) 같은 고전적인 함정이 포함됩니다. `correctness`의 규칙은 보수적으로 정하려고 했으므로,
이처럼 _대체로만_ 정확한 많은 규칙은 대신 `suspicious`에 있습니다. 일반적으로 `suspicious`나 그보다 낮은 범주의 진단에는 `ruff:
ignore` 주석을 편하게 사용해도 되지만, `correctness` 린트를 억제할 때는 다시 한번 생각해 보세요(또는 피드백을 공유해 주세요!).

`complexity`, `performance`, `style` 범주의 규칙은 모두 스타일에 관한 것이지만, Python 커뮤니티에서 널리 받아들여지는 스타일을
나타낸다고 생각합니다. 기본값에 포함된 것에서 알 수 있듯이 대부분의 프로젝트가 이 규칙들을 활성화하기를 원할 것으로 예상합니다. 다시
말하지만, 이 범주를 활성화하더라도 특정 규칙은 프로젝트 전체에서 또는 억제 주석으로 인라인에서 편하게 무시해도 됩니다.

`formatting` 범주에는 주로 Ruff 포매터나 Black 같은 코드 포매터와 겹치는 규칙이 들어 있습니다. 코드 포매터를 사용한다면 이 범주를
꺼 두거나, 선택한 포매터의 범위를 넘어서는 규칙만 활성화하는 것이 좋을 것입니다. 반면 코드 포매터를 사용하지 않고 일관된 코드 형식을
강제하는 데 린트 규칙에 의존한다면 이 범주에서 해당 규칙을 선택할 수 있습니다. 다만 PEP 8과 관련된 것 이외의 규칙도 들어 있으므로,
범주 전체가 아니라 `formatting` 규칙의 일부만 선택하는 것이 좋을 수 있습니다.

`pedantic` 규칙은 짐작할 수 있듯이 까다롭습니다. 이는 "시끄러워서" 많은 진단을 발생시키거나, 지나치게 주관이 강해서 많은 Python
사용자가 동의하지 않는 변경을 제안한다는 의미일 수 있습니다. 이 범주 전체를 활성화하는 것은 아마 원하지 않을 것입니다. 대신
`pedantic` 범주의 규칙은 개별적으로 선택하도록 의도되었습니다.

`restriction` 범주는 까다로운 것을 넘어 `print` (`T201`)나 `assert` (`S101`) 같은 흔한 코드 패턴까지 임의로 제한하거나, 더 넓은
코드 품질상의 동기 없이 프로젝트별 규약을 강제합니다. `pedantic` 범주와 마찬가지로 `restriction` 전체를 활성화하는 것은 권장하지
않습니다. `restriction` 린트를 활성화한다면 프로젝트의 필요에 맞게 좁게 골라야 합니다.

이미 `extend-select`를 사용하여 기본 규칙 집합을 확장하고 있다면, 범주 기반 기본값이 자동으로 상속되므로 구성을 수정할 필요가
없습니다. 마찬가지로 현재 구성을 통째로 바꾸지 않고 새 범주를 사용해 보고 싶다면, 기본값이나 `correctness`와 `suspicious` 같은 더
작은 부분 집합으로 시작하는 것이 좋습니다. 기존 `select` 구성에 덧붙이거나 `extend-select`로 추가할 수 있습니다. 어느 경우든 모든
새 범주를 활성화해야 한다는 부담을 느낄 필요는 없으며, 필요에 맞지 않는 것은 자유롭게 `ignore`할 수 있습니다.

새 범주와 관련하여 문제가 발생하거나 제안이 있으면 [추적 이슈](https://github.com/astral-sh/ruff/issues/27959)에 피드백을
공유해 주세요!

## 수정

Ruff는 다양한 린트 오류의 자동 수정을 지원합니다. 예를 들어 Ruff는 사용되지 않는 임포트를 제거하고, 독스트링의 형식을 다시 지정하고,
더 새로운 Python 구문을 사용하도록 타입 어노테이션을 다시 작성하는 등의 작업을 할 수 있습니다.

수정을 활성화하려면 `ruff check`에 `--fix` 플래그를 전달하세요.

```console
$ ruff check --fix
```

기본적으로 Ruff는 안전한 수정이 있는 모든 위반을 수정합니다. 규칙이 수정을 지원하는지 확인하려면 [_규칙_](https://docs.astral.sh/ruff/rules/)을 참고하세요.

### 수정의 안전성

Ruff는 수정에 "안전함"과 "안전하지 않음"이라는 레이블을 붙입니다. 안전한 수정을 적용하면 코드의 의미와 의도가 유지되지만, 안전하지
않은 수정을 적용하면 의미가 바뀔 수 있습니다.

구체적으로 안전하지 않은 수정은 런타임 동작의 변경이나 주석의 제거, 또는 둘 다를 초래할 수 있습니다. 반면 안전한 수정은 런타임
동작을 유지하도록 의도되었으며, 문이나 표현식 전체를 삭제할 때(예: 사용되지 않는 임포트 제거)만 주석을 제거합니다.

예를 들어 [`unnecessary-iterable-allocation-for-first-element`](https://docs.astral.sh/ruff/rules/unnecessary-iterable-allocation-for-first-element/)
(`RUF015`)는 성능이 좋지 않을 수 있는 `list(...)[0]`의 사용을 검사하는 규칙입니다. 수정은 이 패턴을 `next(iter(...))`로 바꾸며,
그 결과 속도가 크게 빨라질 수 있습니다.

```console
$ python -m timeit "head = list(range(99999999))[0]"
1 loop, best of 5: 1.69 sec per loop
```

```console
$ python -m timeit "head = next(iter(range(99999999)))"
5000000 loops, best of 5: 70.8 nsec per loop
```

하지만 컬렉션이 비어 있으면 발생하는 예외가 `IndexError`에서 `StopIteration`으로 바뀝니다.

```console
$ python -c 'list(range(0))[0]'
Traceback (most recent call last):
  File "<string>", line 1, in <module>
IndexError: list index out of range
```

```console
$ python -c 'next(iter(range(0)))'
Traceback (most recent call last):
  File "<string>", line 1, in <module>
StopIteration
```

예외 타입의 변경은 상위의 오류 처리를 깨뜨릴 수 있으므로 이 수정은 안전하지 않은 것으로 분류됩니다.

Ruff는 기본적으로 안전한 수정만 적용합니다. 안전하지 않은 수정도 적용하려면 구성 파일에서 [`unsafe-fixes`](https://docs.astral.sh/ruff/settings/#unsafe-fixes)를 활성화하거나 `--fix`와 함께 `--unsafe-fixes` 플래그를 전달하세요.

```console
# Apply unsafe fixes
ruff check --fix --unsafe-fixes
```

기본 `full` 출력 형식은 `unsafe-fixes` 설정과 관계없이 제안된 모든 수정을 표시합니다. 여기에는 수동 검토가 필요하며
`--unsafe-fixes`를 사용해도 자동으로 적용할 수 없는 수정이 포함됩니다.

기본적으로 Ruff는 안전하지 않은 수정이 있지만 적용되지 않았을 때 `--unsafe-fixes`를 사용하라는 힌트를 표시합니다.
[`unsafe-fixes`](https://docs.astral.sh/ruff/settings/#unsafe-fixes) 설정을 `false`로 지정하거나 `--no-unsafe-fixes` 플래그를 사용하면 이 제안을 표시하지
않을 수 있습니다.

수정의 안전성은 [`lint.extend-safe-fixes`](https://docs.astral.sh/ruff/settings/#lint_extend-safe-fixes)와 [`lint.extend-unsafe-fixes`](https://docs.astral.sh/ruff/settings/#lint_extend-unsafe-fixes) 설정을 사용하여 규칙별로 조정할 수 있습니다.

예를 들어 다음 구성은 `F601`의 안전하지 않은 수정을 안전한 수정으로 승격하고, `UP034`의 안전한 수정을 안전하지 않은 수정으로 강등합니다.

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    extend-safe-fixes = ["F601"]
    extend-unsafe-fixes = ["UP034"]
    ```

=== "ruff.toml"

    ```toml
    [lint]
    extend-safe-fixes = ["F601"]
    extend-unsafe-fixes = ["UP034"]
    ```

접두사를 사용하여 규칙을 선택할 수도 있습니다. 예를 들어 `F`를 사용하여 Pyflakes의 모든 규칙에 대한 수정을 안전한 것으로 승격할 수 있습니다.

!!! note
    `json` 출력 형식을 사용하면 Ruff는 항상 모든 수정을 표시합니다. 각 수정의 안전성은 `applicability` 필드에서 확인할 수 있습니다.

### 수정 비활성화하기

Ruff가 수정할 규칙 집합을 제한하려면 [`lint.fixable`](https://docs.astral.sh/ruff/settings/#lint_fixable)이나
[`lint.extend-fixable`](https://docs.astral.sh/ruff/settings/#lint_extend-fixable), 그리고 [`lint.unfixable`](https://docs.astral.sh/ruff/settings/#lint_unfixable) 설정을
사용하세요.

예를 들어 다음 구성은 [`unused-imports`](https://docs.astral.sh/ruff/rules/unused-import/) (`F401`)를 제외한 모든 규칙의 수정을 활성화합니다.

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    fixable = ["ALL"]
    unfixable = ["F401"]
    ```

=== "ruff.toml"

    ```toml
    [lint]
    fixable = ["ALL"]
    unfixable = ["F401"]
    ```

반대로 다음 구성은 `F401`의 수정만 활성화합니다.

=== "pyproject.toml"

    ```toml
    [tool.ruff.lint]
    fixable = ["F401"]
    ```

=== "ruff.toml"

    ```toml
    [lint]
    fixable = ["F401"]
    ```

## 오류 억제

Ruff는 거짓 양성이든 허용할 수 있는 위반이든 린트 오류를 억제하는 여러 메커니즘을 지원합니다.

### 구성

모든 곳에서 린트 규칙을 제외하려면 명령줄에서, 또는 `pyproject.toml`이나 `ruff.toml` 파일에서
[`lint.ignore`](https://docs.astral.sh/ruff/settings/#lint_ignore) 설정으로 "무시" 목록에 추가하세요.

파일 경로 접두사나 패턴에 따라 특정 파일에서 린트 규칙을 제외하려면
[`lint.per-file-ignores`](https://docs.astral.sh/ruff/settings/#lint_per-file-ignores) 설정을 참고하세요.

### 주석

Ruff는 인라인 및 파일 수준의 `noqa`와 `ruff: ignore` 주석, 범위 억제를 포함한 여러 형태의 억제 주석을 지원합니다.

[`preview`](preview.md) 모드에서는 `ruff: ignore`, `ruff: file-ignore`, `ruff: disable`, `ruff: enable` 주석에서 규칙
코드(예: `F401`) 대신 규칙 이름(예: `unused-import`)을 사용할 수 있습니다.

#### 줄 수준

Ruff는 [Flake8](https://flake8.pycqa.org/en/3.1.1/user/ignoring-errors.html)과 비슷한 `noqa` 시스템을 지원합니다. 개별 위반을
무시하려면 다음과 같이 줄 끝에 `# noqa: {code}`를 추가하세요.

```python
# Ignore F841.
x = 1  # noqa: F841

# Ignore E741 and F841.
i = 1  # noqa: E741, F841

# Ignore _all_ violations.
x = 1  # noqa
```

(독스트링 같은) 여러 줄 문자열의 경우 `noqa` 지시문은 다음과 같이 문자열의 끝(닫는 삼중 따옴표 뒤)에 와야 하며, 문자열 전체에
적용됩니다.

```python
"""Lorem ipsum dolor sit amet.

Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor.
"""  # noqa: E501
```

임포트 정렬의 경우 `noqa`는 다음과 같이 임포트 블록의 첫 줄 끝에 와야 하며, 블록의 모든 임포트에 적용됩니다.

```python
import os  # noqa: I001
import abc
```

인라인 주석의 전체 명세는 다음과 같습니다.

- 인라인 포괄 `noqa` 주석은 대소문자를 구분하지 않고 `#noqa`와 일치하는 것으로, `#` 기호 뒤에 선택적으로 공백이 올 수 있으며, 그 뒤에
  주석의 끝, 새 주석의 시작(`#`), 또는 공백과 `:` 이외의 문자 중 하나가 이어집니다.
- 인라인 `noqa` 억제는 먼저 대소문자를 구분하지 않고 `#noqa`와 일치하는 것을 찾으며, `#` 기호 뒤에 선택적으로 공백이 올 수 있고,
  `noqa` 뒤에도 선택적으로 공백이 올 수 있으며, 그 뒤에 `:` 기호가 이어집니다. 그 뒤에는 규칙 코드의 목록이 와야 합니다. 규칙
  코드는 ASCII 대문자 뒤에 ASCII 숫자가 오는 시퀀스이며 공백이나 쉼표로 구분됩니다. 목록은 마지막 유효한 코드에서 끝납니다. 구분
  기호가 빠진 규칙(예: `F401F841`)도 해석하려고 시도하지만, 이 경우 경고가 발생합니다.

"논리적" 줄 전체(여러 줄에 걸친 문이나 스위트 헤더)에 적용하려면 첫 줄 위에 "ignore" 주석을 둘 수 있습니다.

```python
# ruff: ignore[ARG001]  # Covers the entire function signature
def foo(
    arg1,
    arg2,
):
    pass

# ruff: ignore[E501]  # Covers the entire list literal
things = [
    "really long string literal ...",
    "really long string literal ...",
]
```

또는 여러 줄에 걸친 문 안이나 줄 끝에 "ignore" 주석을 두면 하나의 "물리적" 줄에만 적용되고, 여러 줄에 걸친 문이나 헤더의 나머지에는
적용되지 않습니다.

```python
def foo(
    arg1,
    # ruff: ignore[ARG001]  # Only covers `arg2`
    arg2,
):
    pass

things = [
    "really long string literal ...",  # ruff: ignore[E501]  # Only covers this line
    "really long string literal ...",
]
```

ignore 주석은 다른 주석이나 프라그마와 함께 "쌓을" 수도 있으며, 여전히 다음 논리적 줄에 적용됩니다.

```python
# ruff: ignore[E741]
# ruff: ignore[F841]
# I definitely know what I'm doing.
i = 1
```

줄 수준 억제 주석의 전체 명세는 다음과 같습니다.

- 대소문자를 구분하는 `#ruff:`로 시작하는 단독 줄 또는 줄 끝 주석으로, `#` 기호와 `:` 기호 뒤에 선택적으로 공백이 올 수 있으며, 그
  뒤에 `ignore[`, 억제할 규칙이 이어지고 `]`로 끝납니다.
- 억제할 규칙은 쉼표로 구분해야 하고, 각 규칙 이름 앞뒤에 선택적으로 공백이 올 수 있으며, 마지막 규칙 이름 뒤에 선택적으로 후행
  쉼표가 올 수 있습니다.


#### 블록 수준

코드의 범위나 블록 안에서 하나 이상의 위반을 무시하려면 다음과 같이 "disable" 주석과 그에 대응하는 "enable" 주석을 사용할 수 있습니다.

```python
# ruff: disable[E501]
VALUE_1 = "Lorem ipsum dolor sit amet ..."
VALUE_2 = "Lorem ipsum dolor sit amet ..."
VALUE_3 = "Lorem ipsum dolor sit amet ..."
# ruff: enable[E501]
```

범위를 정의하려면 "disable" 주석과 "enable" 주석에 같은 순서로 일치하는 코드가 있어야 하며, 논리적 코드 블록 안에서 들여쓰기
수준도 일치해야 합니다.

```python
def foo():
    # ruff: disable[E741, F841]
    i = 1
    # ruff: enable[E741, F841]
```

일치하는 "enable" 주석을 찾지 못하면 Ruff는 이를 "암시적" 범위로 취급합니다. 암시적 범위는 시작 "disable" 주석부터 시작 주석보다
들여쓰기가 적은 논리적 스코프에 도달할 때까지로 정의됩니다.

```python
def foo():
    # ruff: disable[E741, F841]
    i = 1
    if True:
        O = 1
    l = 1

# implicit end of range
foo()
```

특히 전역 모듈 스코프에서 실수로 위반을 억제하는 것을 막기 위해 명시적 범위 억제를 사용할 것을 강력히 권장합니다. 이런 이유로 암시적
범위에 대해서는 `RUF104` 진단도 발생합니다. 암시적 범위 억제를 원한다면 `RUF104` 규칙을 비활성화하거나, "disable" 주석 끝에 인라인
`noqa` 억제를 추가하면 됩니다.

범위 억제는 프로젝트 구성이나 런타임 플래그에서 아직 선택하지 않은 규칙을 활성화하거나 선택하는 데 사용할 수 없습니다. "enable"
주석은 앞에 나온 동일한 코드의 "disable" 주석을 종료하는 데에만 사용할 수 있습니다.

`noqa` 억제와 달리 범위 억제는 모든 위반의 "포괄" 억제를 지원하지 않습니다. 위반 코드를 하나 이상 나열해야 합니다.

범위 억제 주석의 전체 명세는 다음과 같습니다.

- 대소문자를 구분하는 `#ruff:`로 시작하는 단독 줄 주석으로, `#` 기호와 `:` 기호 뒤에 선택적으로 공백이 올 수 있으며, 그 뒤에 범위를
  시작하거나 끝내는 `disable` 또는 `enable`이 오고, 바로 이어서 `[`와 억제할 코드가 오며, `]`로 끝납니다.
- 억제할 코드는 쉼표로 구분해야 하고, 각 코드 앞뒤에 선택적으로 공백이 올 수 있으며, 마지막 코드 뒤에 선택적으로 후행 쉼표가 올 수
  있습니다.

#### 파일 수준

파일 전체의 모든 위반을 무시하려면 다음과 같이 파일의 아무 곳에나, 가급적이면 맨 위쪽에 `# ruff: noqa` 줄을 추가하세요.

```python
# ruff: noqa
```

파일 전체에서 특정 규칙을 무시하려면 다음과 같이 파일의 아무 곳에나, 가급적이면 맨 위쪽에 `# ruff: noqa: {code}` 줄을 추가하세요.

```python
# ruff: noqa: F841
```

전역 `noqa` 주석은 한 줄의 위반을 무시하는 주석과 구별되도록 별도의 줄에 있어야 합니다.

Ruff는 Flake8의 `# flake8: noqa` 지시문도 따르며 `# ruff: noqa`와 동등한 것으로 취급합니다.

파일 수준 억제 주석의 명세는 다음과 같습니다.

- 파일 수준 예외 주석은 대소문자를 구분하여 `#ruff:`나 `#flake8:`과 일치하는 것으로, `#` 뒤와 `:` 앞에 선택적으로 공백이 올 수
  있으며, 그 뒤에 선택적 공백과 대소문자를 구분하지 않고 `noqa`와 일치하는 것이 이어집니다. 그 이후의 명세는 위의 인라인 `noqa`
  억제와 같습니다.

전역 모듈 스코프에서 별도의 줄에, 가급적이면 파일의 맨 위 가까이에 `file-ignore` 주석을 두어 파일 전체에서 하나 이상의 규칙을 무시할
수도 있습니다.

```python
# ruff: file-ignore[F401, ARG001]
```

파일 수준 억제 주석의 명세는 다음과 같습니다.

- 대소문자를 구분하는 `#ruff:`로 시작하는 단독 줄 주석으로, `#` 기호와 `:` 기호 뒤에 선택적으로 공백이 올 수 있으며, 그 뒤에
  `file-ignore[`, 억제할 규칙이 이어지고 `]`로 끝납니다.
- 억제할 규칙은 쉼표로 구분해야 하고, 각 규칙 이름 앞뒤에 선택적으로 공백이 올 수 있으며, 마지막 규칙 이름 뒤에 선택적으로 후행
  쉼표가 올 수 있습니다.

### 사용되지 않는 억제 감지하기

Ruff는 억제가 "유효"한지, 즉 무시한다고 _말하는_ 위반이 실제로 발생하여 억제되고 있는지 확인하는 특별한 규칙
[`unused-suppression-comment`](https://docs.astral.sh/ruff/rules/unused-suppression-comment/)를 `RUF100` 코드로 구현합니다.
사용되지 않는 억제 주석을 지적하려면 다음과 같이 `--extend-select RUF100`으로 Ruff를 실행하세요.

```shell-session
$ ruff check /path/to/file.py --extend-select RUF100
```

Ruff는 수정 기능을 통해 사용되지 않는 억제 주석을 _제거_ 할 수도 있습니다. 사용되지 않는 억제를 제거하려면 다음과 같이 `--fix`로
Ruff를 실행하세요.

```shell-session
$ ruff check /path/to/file.py --extend-select RUF100 --fix
```

### 필요한 억제 주석 삽입하기

Ruff는 위반이 있는 모든 줄에 억제 주석을 _자동으로 추가_ 할 수 있으며, 이는 새 코드베이스를 Ruff로 마이그레이션할 때 유용합니다.
관련된 모든 줄에 적절한 주석을 추가하려면 `--add-noqa`로 Ruff를 실행하여 `noqa` 주석을 추가하거나, `--add-ignore`로 실행하여
`ruff: ignore` 주석을 추가하세요.

```shell-session
$ ruff check /path/to/file.py --add-noqa
$ ruff check /path/to/file.py --add-ignore
```

안정 버전에서는 두 플래그 모두 규칙 코드를 사용합니다. 대신 사람이 읽을 수 있는 규칙 이름으로 `ruff: ignore` 주석을 추가하려면 미리
보기 모드를 활성화하고 `--add-ignore`를 사용하세요.

### isort 액션 주석

Ruff는 isort의 [액션 주석](https://pycqa.github.io/isort/docs/configuration/action_comments.html)(`# isort: skip_file`,
`# isort: on`, `# isort: off`, `# isort: skip`, `# isort: split`)을 따릅니다. 이 주석으로 코드 블록의 임포트 정렬을 선택적으로
활성화하거나 비활성화하고 그 밖의 인라인 구성을 할 수 있습니다.

Ruff는 `# ruff:` 접두사가 붙은 이런 액션 주석의 변형(예: `# ruff: isort: skip_file`, `# ruff: isort: on` 등)도 따릅니다. 이
변형은 액션 주석이 Ruff를 위한 것임을 더 명확하게 전달하지만, 기능적으로는 isort의 것과 같습니다.

isort와 달리 Ruff는 독스트링 안의 액션 주석을 따르지 않습니다.

자세한 내용은 [isort 문서](https://pycqa.github.io/isort/docs/configuration/action_comments.html)를 참고하세요.

## 종료 코드

기본적으로 `ruff check`는 다음 상태 코드로 종료합니다.

- 위반이 발견되지 않았거나 존재하는 모든 위반이 자동으로 수정되었으면 `0`.
- 위반이 발견되었으면 `1`.
- 잘못된 구성, 잘못된 CLI 옵션 또는 내부 오류로 Ruff가 비정상 종료하면 `2`.

이 규약은 ESLint, Prettier, RuboCop 같은 도구와 같습니다.

`ruff check`는 종료 코드 동작을 변경하는 두 가지 명령줄 플래그를 지원합니다.

- `--exit-zero`를 사용하면 위반이 발견되더라도 Ruff가 상태 코드 `0`으로 종료합니다. 비정상 종료하는 경우에는 여전히 상태 코드
    `2`로 종료합니다.
- `--exit-non-zero-on-fix`를 사용하면 위반이 발견된 경우 _모든_ 위반이 자동으로 수정되었더라도 Ruff가 상태 코드 `1`로
    종료합니다. `--exit-non-zero-on-fix`를 사용하면 수정 후 남은 위반이 없더라도 0이 아닌 종료 코드가 나올 수 있습니다.
