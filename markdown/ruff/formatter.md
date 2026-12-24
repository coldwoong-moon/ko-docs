<!-- 원문: https://docs.astral.sh/ruff/formatter/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# Ruff 포매터

Ruff 포매터는 [Black](https://pypi.org/project/black/)을 바로 대체할 수 있도록 설계된 매우 빠른 Python 코드 포매터로,
`ruff` CLI의 일부로 `ruff format`을 통해 사용할 수 있습니다.

## `ruff format`

`ruff format`은 포매터의 주요 진입점입니다. 파일이나 디렉터리의 목록을 받아 발견된 모든 Python 파일의 형식을 지정합니다.

```shell
ruff format                   # Format all files in the current directory.
ruff format path/to/code/     # Format all files in `path/to/code` (and any subdirectories).
ruff format path/to/file.py   # Format a single file.
```

Black과 비슷하게 `ruff format /path/to/file.py`를 실행하면 주어진 파일이나 디렉터리의 형식을 제자리에서 지정합니다. 반면
`ruff format --check /path/to/file.py`는 형식을 지정한 파일을 다시 쓰지 않고, 형식이 지정되지 않은 파일이 감지되면 0이 아닌 상태
코드로 종료합니다.

지원되는 옵션의 전체 목록을 보려면 `ruff format --help`를 실행하세요.

## 철학

Ruff 포매터의 초기 목표는 코드 스타일을 혁신하는 것이 _아니라_, 성능을 혁신하고 Ruff의 린터, 포매터 및 향후 모든 도구에 걸쳐 통합된
도구 체인을 제공하는 것입니다.

따라서 포매터는 [Black](https://github.com/psf/black)을 바로 대체할 수 있도록 설계되었지만, 성능과 Ruff와의 직접 통합에 지나칠
정도로 초점을 맞춥니다. Python 생태계에서 Black이 널리 쓰인다는 점을 고려하면, Black과의 호환성을 목표로 함으로써 대다수의
프로젝트에서 포매터를 도입할 때의 혼란을 최소화할 수 있습니다.

구체적으로 포매터는 Black으로 형식을 지정한 기존 코드에 실행했을 때 거의 동일한 출력을 내도록 의도되었습니다. Django와 Zulip처럼
Black으로 광범위하게 형식을 지정한 프로젝트에 실행하면 99.9%가 넘는 줄이 동일하게 형식 지정됩니다. ([_스타일 가이드_](#style-guide)
참고.)

이처럼 Black과의 호환성에 초점을 맞추므로, 포매터는 "일관성, 일반성, 가독성, git diff 감소"를 목표로 하는
[Black의 (안정) 코드 스타일](https://black.readthedocs.io/en/stable/the_black_code_style/current_style.html)을 따릅니다. 적용되는
코드 스타일을 가늠할 수 있도록 예시를 들면 다음과 같습니다.

```python
# Input
def _make_ssl_transport(
    rawsock, protocol, sslcontext, waiter=None,
    *, server_side=False, server_hostname=None,
    extra=None, server=None,
    ssl_handshake_timeout=None,
    call_connection_made=True):
    '''Make an SSL transport.'''
    if waiter is None:
      waiter = Future(loop=loop)

    if extra is None:
      extra = {}

    ...

# Ruff
def _make_ssl_transport(
    rawsock,
    protocol,
    sslcontext,
    waiter=None,
    *,
    server_side=False,
    server_hostname=None,
    extra=None,
    server=None,
    ssl_handshake_timeout=None,
    call_connection_made=True,
):
    """Make an SSL transport."""
    if waiter is None:
        waiter = Future(loop=loop)

    if extra is None:
        extra = {}

    ...
```

Black과 마찬가지로 Ruff 포매터는 광범위한 코드 스타일 구성을 지원하지 _않습니다_. 하지만 Black과 달리 원하는 따옴표 스타일, 들여쓰기
스타일, 줄 끝 문자 등의 구성은 _지원합니다_. ([_구성_](#configuration) 참고.)

포매터는 Black을 바로 대체할 수 있도록 설계되었지만, 지속적으로 Black과 번갈아 사용하도록 의도되지는 않았습니다. 포매터는 의식적으로
몇 가지 면에서 Black과 _다르기_ 때문입니다([_알려진 차이점_](formatter/black.md) 참고). 일반적으로 차이는 Ruff의 동작이 더
일관적이라고 판단되었거나, Black과 Ruff의 내부 구현 차이를 고려할 때 (최종 사용자에게 미치는 영향은 미미하면서) 지원하기가 훨씬
단순한 경우로 제한됩니다.

앞으로 Ruff 포매터는 Ruff 자체의 [미리 보기](preview.md) 모드에서 Black의 미리 보기 스타일을 지원할 것입니다.

## 구성

Ruff 포매터는 적은 수의 구성 옵션을 제공합니다. 일부는 (줄 너비처럼) Black에서도 지원하고, 일부는 (따옴표, 들여쓰기 스타일, 독스트링
안의 코드 예시 형식 지정처럼) Ruff에만 있습니다.

예를 들어 작은따옴표를 사용하고, 독스트링 안의 코드 예시의 형식을 지정하고, 줄 너비 100과 탭 들여쓰기를 사용하도록 포매터를
구성하려면 구성 파일에 다음을 추가하세요.

=== "pyproject.toml"

    ```toml
    [tool.ruff]
    line-length = 100

    [tool.ruff.format]
    quote-style = "single"
    indent-style = "tab"
    docstring-code-format = true
    ```

=== "ruff.toml"

    ```toml
    line-length = 100

    [format]
    quote-style = "single"
    indent-style = "tab"
    docstring-code-format = true
    ```


지원되는 설정의 전체 목록은 [_설정_](https://docs.astral.sh/ruff/settings/#format)을 참고하세요. `pyproject.toml`로 Ruff를 구성하는 방법에 대한 자세한
내용은 [_Ruff 구성하기_](configuration.md)를 참고하세요.

Black과의 호환성에 초점을 맞추므로 (그리고 [YAPF](https://github.com/google/yapf) 같은 포매터와 달리) Ruff는 현재 다른 구성 옵션을
제공하지 않습니다.

## 독스트링 형식 지정

Ruff 포매터는 독스트링 안의 Python 코드 예시의 형식을 자동으로 지정하는, 직접 선택하여 사용하는 기능을 제공합니다. Ruff 포매터는
현재 다음 형식의 코드 예시를 인식합니다.

* Python [doctest] 형식.
* 정보 문자열이 `python`, `py`, `python3`, `py3`인 CommonMark [펜스 코드 블록][fenced code blocks]. 정보 문자열이 없는 펜스
코드 블록은 Python 코드 예시로 간주되어 역시 형식이 지정됩니다.
* reStructuredText [리터럴 블록][literal blocks]. 리터럴 블록에는 Python이 아닌 것이 들어 있을 수 있지만, 이는 리터럴 블록에 종종
Python 코드가 들어 있는 Python 생태계의 오랜 관례를 반영한 것입니다.
* reStructuredText [`code-block` 및 `sourcecode` 지시문][directives]. Markdown과 마찬가지로 Python으로 인식되는 언어 이름은
`python`, `py`, `python3`, `py3`입니다.

코드 예시가 Python으로 인식되어 처리되는 경우, 코드가 유효한 Python으로 파싱되지 않거나 형식을 다시 지정한 코드가 잘못된 Python
프로그램이 되면 Ruff 포매터는 자동으로 해당 코드 예시를 건너뜁니다.

사용자는 독스트링 안의 Python 코드 예시의 형식을 다시 지정하는 데 사용되는 줄 길이 제한도 구성할 수 있습니다. 기본값은 특수 값
`dynamic`이며, 포매터가 주변 Python 코드의 줄 길이 제한 설정을 따르도록 지시합니다. `dynamic` 설정은 코드 예시가 들여쓰기된
독스트링 안에 있더라도 주변 Python 코드에 구성된 줄 길이 제한을 초과하지 않도록 보장합니다. 사용자는 독스트링 안의 코드 예시에 고정된
줄 길이 제한을 구성할 수도 있습니다.

예를 들어 이 구성은 고정된 줄 길이 제한으로 독스트링 코드 형식 지정을 활성화하는 방법을 보여 줍니다.

=== "pyproject.toml"

    ```toml
    [tool.ruff.format]
    docstring-code-format = true
    docstring-code-line-length = 20
    ```

=== "ruff.toml"

    ```toml
    [format]
    docstring-code-format = true
    docstring-code-line-length = 20
    ```

위 구성을 사용하면 이 코드는:

```python
def f(x):
    '''
    Something about `f`. And an example:

    .. code-block:: python

        foo, bar, quux = this_is_a_long_line(lion, hippo, lemur, bear)
    '''
    pass
```

... (나머지 옵션이 기본값으로 설정되어 있다고 가정하면) 다음과 같이 형식이 다시 지정됩니다.

```python
def f(x):
    """
    Something about `f`. And an example:

    .. code-block:: python

        (
            foo,
            bar,
            quux,
        ) = this_is_a_long_line(
            lion,
            hippo,
            lemur,
            bear,
        )
    """
    pass
```

[doctest]: https://docs.python.org/3/library/doctest.html
[fenced code blocks]: https://spec.commonmark.org/0.30/#fenced-code-blocks
[literal blocks]: https://docutils.sourceforge.io/docs/ref/rst/restructuredtext.html#literal-blocks
[directives]: https://www.sphinx-doc.org/en/master/usage/restructuredtext/directives.html#directive-code-block

## Markdown 코드 형식 지정

Ruff 포매터는 Markdown 파일 안의 Python 코드 블록 형식도 지정할 수 있습니다. 이런 파일에서 Ruff는 정보 문자열이 `python`, `py`,
`python3`, `py3`, `pyi`, `pycon`인 모든 CommonMark [펜스 코드 블록][fenced code blocks]의 형식을 지정합니다. 코드가 유효한
Python으로 파싱되지 않거나 형식을 다시 지정한 코드가 잘못된 Python 프로그램이 되면 포매터는 자동으로 해당 코드 블록을 건너뜁니다.

`pyi`로 표시된 코드 블록은 스텁 파일처럼, `pycon` 블록은 REPL 세션으로 형식이 지정되고, 나머지는 일반적인 Python 파일 형식 지정을
사용합니다. 예:

````markdown
```py
print("hello")
```

```pyi
def foo(): ...
def bar(): ...
```
````

Ruff는 언어 이름을 중괄호로 감싼 [Quarto](https://quarto.org/) 방식의 실행 가능한 코드 블록도 지원합니다.

````markdown
```{python}
print("hello")
```
````

[형식 지정 억제](#format-suppression) 주석은 코드 블록 안에서 평소처럼 처리되며, 포매터는 다음과 같이 적절한 HTML 주석으로 둘러싸인
코드 블록의 형식 지정도 건너뜁니다.

````markdown
<!-- fmt:off -->
```py
print( 'hello' )
```
<!-- fmt:on -->
````

일치하는 `off`와 `on` HTML 주석 쌍 안에는 코드 블록이 몇 개든 들어갈 수 있습니다. 일치하는 `on` 주석이 *없는* `off` 주석은 문서의
나머지 전체에 적용됩니다.

Ruff 포매터는 [blacken-docs][]의 HTML 주석인 `<!-- blacken-docs:off -->`와 `<!-- blacken-docs:on -->`도 인식하며, 이는 각각
`<!-- fmt:off -->`와 `<!-- fmt:on -->`과 동등합니다.

[blacken-docs]: https://github.com/adamchainz/blacken-docs/

`.md` 이외의 확장자를 가진 Markdown 파일의 형식을 지정하려면 사용자 정의 [`extension`](https://docs.astral.sh/ruff/settings/#extension) 매핑을 구성하세요.
Ruff는 매핑된 확장자를 파일 검색에 자동으로 포함합니다.

=== "pyproject.toml"

    ```toml
    [tool.ruff]
    # Treat `.mdx` and `.qmd` files as Markdown
    extension = { mdx = "markdown", qmd = "markdown" }
    ```

=== "ruff.toml"

    ```toml
    # Treat `.mdx` and `.qmd` files as Markdown
    extension = {mdx="markdown", qmd="markdown"}
    ```

Markdown 파일의 형식 지정을 *비활성화*하려면 프로젝트 설정의 [`extend-exclude`](https://docs.astral.sh/ruff/settings/#extend-exclude)에 추가하세요.

=== "pyproject.toml"

    ```toml
    [tool.ruff]
    # Disable formatting in Markdown files
    extend-exclude = ["*.md"]
    ```

=== "ruff.toml"

    ```toml
    # Disable formatting in Markdown files
    extend-exclude = ["*.md"]
    ```

## 형식 지정 억제

Black과 마찬가지로 Ruff는 주어진 코드 블록의 형식 지정을 일시적으로 비활성화하는 데 사용할 수 있는 `# fmt: on`, `# fmt: off`,
`# fmt: skip` 프라그마 주석을 지원합니다.

`# fmt: on`과 `# fmt: off` 주석은 문 수준에서 적용됩니다.

```python
# fmt: off
not_formatted=3
also_not_formatted=4
# fmt: on
```

따라서 표현식 안에 `# fmt: on`과 `# fmt: off` 주석을 추가해도 아무 효과가 없습니다. 다음 예시에서는 `# fmt: off`가 있더라도 목록의
두 항목 모두 형식이 지정됩니다.

```python
[
    # fmt: off
    '1',
    # fmt: on
    '2',
]
```

대신 `# fmt: off` 주석을 문 전체에 적용하세요.

```python
# fmt: off
[
    '1',
    '2',
]
# fmt: on
```

Black과 마찬가지로 Ruff는 [YAPF](https://github.com/google/yapf)의 `# yapf: disable`과 `# yapf: enable` 프라그마 주석_도_
인식하며, 각각 `# fmt: off`와 `# fmt: on`과 동등하게 취급합니다.

`# fmt: skip` 주석은 case 헤더, 데코레이터, 함수 정의, 클래스 정의, 또는 같은 논리적 줄에서 앞에 있는 문의 형식 지정을 억제합니다.
포매터는 다음을 변경하지 않고 그대로 둡니다.

```python
if True:
    pass
elif     False: # fmt: skip
    pass

@Test
@Test2(a,b) # fmt: skip
def test(): ...

a = [1,2,3,4,5] # fmt: skip

def test(a,b,c,d,e,f) -> int: # fmt: skip
    pass

x=1;x=2;x=3 # fmt: skip
```

표현식 끝에 `# fmt: skip` 주석을 추가해도 아무 효과가 없습니다. 다음 예시에서는 `# fmt: skip`이 있더라도 목록 항목 `'1'`의 형식이
지정됩니다.

```python
a = call(
    [
        '1',  # fmt: skip
        '2',
    ],
    b
)
```

대신 `# fmt: skip` 주석을 문 전체에 적용하세요.

```python
a = call(
  [
    '1',
    '2',
  ],
  b
)  # fmt: skip
```

## 충돌하는 린트 규칙

Ruff의 포매터는 린터와 함께 사용하도록 설계되었습니다. 하지만 린터에는 활성화하면 포매터와 충돌하여 예상치 못한 동작을 일으킬 수 있는
규칙이 몇 가지 있습니다. 적절하게 구성했을 때 Ruff의 포매터와 린터 호환성의 목표는 포매터를 실행해도 새로운 린트 오류가 발생하지 않는
것입니다.

Ruff를 포매터로 사용할 때는 다음 린트 규칙을 피하는 것이 좋습니다.

- [`tab-indentation`](https://docs.astral.sh/ruff/rules/tab-indentation/) (`W191`)
- [`indentation-with-invalid-multiple`](https://docs.astral.sh/ruff/rules/indentation-with-invalid-multiple/) (`E111`)
- [`indentation-with-invalid-multiple-comment`](https://docs.astral.sh/ruff/rules/indentation-with-invalid-multiple-comment/) (`E114`)
- [`over-indented`](https://docs.astral.sh/ruff/rules/over-indented/) (`E117`)
- [`incorrect-blank-line-before-class-docstring`](https://docs.astral.sh/ruff/rules/incorrect-blank-line-before-class-docstring/) (`D203`)
- [`docstring-tab-indentation`](https://docs.astral.sh/ruff/rules/docstring-tab-indentation/) (`D206`)
- [`unconventional-docstring-quotes`](https://docs.astral.sh/ruff/rules/unconventional-docstring-quotes/) (`D300`)
- [`bad-quotes-inline-string`](https://docs.astral.sh/ruff/rules/bad-quotes-inline-string/) (`Q000`)
- [`bad-quotes-multiline-string`](https://docs.astral.sh/ruff/rules/bad-quotes-multiline-string/) (`Q001`)
- [`bad-quotes-docstring`](https://docs.astral.sh/ruff/rules/bad-quotes-docstring/) (`Q002`)
- [`avoidable-escaped-quote`](https://docs.astral.sh/ruff/rules/avoidable-escaped-quote/) (`Q003`)
- [`unnecessary-escaped-quote`](https://docs.astral.sh/ruff/rules/unnecessary-escaped-quote/) (`Q004`)
- [`missing-trailing-comma`](https://docs.astral.sh/ruff/rules/missing-trailing-comma/) (`COM812`)
- [`unnecessary-trailing-comma`](https://docs.astral.sh/ruff/rules/unnecessary-trailing-comma/) (`COM819`)
- [`multi-line-implicit-string-concatenation`](https://docs.astral.sh/ruff/rules/multi-line-implicit-string-concatenation/) (`ISC002`): `ISC001` 없이, 그리고 `flake8-implicit-str-concat.allow-multiline = false`로 사용하는 경우

[`line-too-long`](https://docs.astral.sh/ruff/rules/line-too-long/) (`E501`) 규칙은 포매터와 함께 사용할 _수 있지만_, 포매터는 구성된
[`line-length`](https://docs.astral.sh/ruff/settings/#line-length)에 맞춰 줄을 바꾸려고 최선의 노력만 합니다. 따라서 형식을 지정한 코드가 줄 길이를 _초과할
수 있으며_, 그러면 [`line-too-long`](https://docs.astral.sh/ruff/rules/line-too-long/) (`E501`) 오류가 발생합니다.

위의 어느 것도 Ruff의 기본 구성에는 포함되어 있지 않습니다. 하지만 이 규칙이나 상위 범주(예: `Q`)를 활성화했다면 린터의
[`lint.ignore`](https://docs.astral.sh/ruff/settings/#lint_ignore) 설정으로 비활성화하는 것이 좋습니다.

마찬가지로 다음 isort 설정도 피하는 것이 좋습니다. 기본값이 아닌 값으로 설정하면 포매터가 임포트 문을 처리하는 방식과 호환되지
않습니다.

- [`force-single-line`](https://docs.astral.sh/ruff/settings/#lint_isort_force-single-line)
- [`force-wrap-aliases`](https://docs.astral.sh/ruff/settings/#lint_isort_force-wrap-aliases)
- [`lines-after-imports`](https://docs.astral.sh/ruff/settings/#lint_isort_lines-after-imports)
- [`lines-between-types`](https://docs.astral.sh/ruff/settings/#lint_isort_lines-between-types)
- [`split-on-trailing-comma`](https://docs.astral.sh/ruff/settings/#lint_isort_split-on-trailing-comma)

이 설정 중 하나라도 기본값이 아닌 값으로 구성했다면 Ruff 구성에서 제거하는 것이 좋습니다.

호환되지 않는 린트 규칙이나 설정이 활성화되어 있으면 `ruff format`이 경고를 내보냅니다. `ruff format`에 경고가 없다면 문제없습니다!

## 종료 코드

`ruff format`은 다음 상태 코드로 종료합니다.

- 형식이 지정된 파일이 있는지와 관계없이 Ruff가 성공적으로 종료하면 `0`.
- Ruff가 성공적으로 종료했고, 하나 이상의 파일의 형식이 지정되었으며, `--exit-non-zero-on-format`을 지정했다면 `1`.
- 잘못된 구성, 잘못된 CLI 옵션 또는 내부 오류로 Ruff가 비정상 종료하면 `2`.

한편 `ruff format --check`는 다음 상태 코드로 종료합니다.

- Ruff가 성공적으로 종료했고, `--check`를 지정하지 않았더라도 형식이 지정될 파일이 없다면 `0`.
- Ruff가 성공적으로 종료했고, `--check`를 지정하지 않았다면 하나 이상의 파일의 형식이 지정될 것이라면 `1`.
- 잘못된 구성, 잘못된 CLI 옵션 또는 내부 오류로 Ruff가 비정상 종료하면 `2`.

## 스타일 가이드 <span id="black-compatibility"></span>

포매터는 [Black](https://github.com/psf/black)을 바로 대체할 수 있도록 설계되었습니다. 이 섹션에서는 Ruff 포매터가 코드 스타일
면에서 Black을 넘어서는 영역을 설명합니다.

### 의도적인 차이점

Ruff 포매터는 Black을 바로 대체하는 것을 목표로 하지만, 몇 가지 알려진 면에서 Black과 다릅니다. 이런 차이 중 일부는 Black의 코드
스타일을 개선하려는 의식적인 시도에서 나온 것이고, 나머지는 내부 구현의 차이에서 비롯된 것입니다.

의도적인 차이점의 전체 목록은 [_알려진 차이점_](formatter/black.md)을 참고하세요.

Black과의 의도하지 않은 차이점은 [이슈 트래커](https://github.com/astral-sh/ruff/issues?q=is%3Aopen+is%3Aissue+label%3Aformatter)에서
추적합니다. 새로운 차이점을 발견했다면 [이슈를 등록](https://github.com/astral-sh/ruff/issues/new)해 주세요.

### 미리 보기 스타일

[Black](https://black.readthedocs.io/en/stable/the_black_code_style/future_style.html#preview-style)과 비슷하게 Ruff는
[`preview`](https://docs.astral.sh/ruff/settings/#format_preview) 플래그 아래에서 형식 지정 변경을 구현하고, [버전 관리 정책](https://github.com/astral-sh/ruff/discussions/6998#discussioncomment-7016766)에 따라 마이너 릴리스를 통해 안정 버전으로 승격합니다.

### F-문자열 형식 지정

_Ruff 0.9.0에서 안정화됨_

Black과 달리 Ruff는 f-문자열의 표현식 부분, 즉 중괄호 `{...}` 안의 부분의 형식을 지정합니다. 이는 Black과의
[알려진 차이점](formatter/black.md#f-strings)입니다.

Ruff는 f-문자열의 형식을 어떻게 지정할지 결정하기 위해 아래에서 자세히 설명하는 몇 가지 휴리스틱을 사용합니다.

#### 따옴표

Ruff는 f-문자열 표현식에 [구성된 따옴표 스타일][configured quote style]을 사용합니다. 단, 그렇게 하면 대상 Python 버전에서 잘못된
구문이 되거나 원래 표현식보다 더 많은 백슬래시 이스케이프가 필요한 경우는 예외입니다. 구체적으로 Ruff는 다음 경우에 원래 따옴표
스타일을 유지합니다.

대상 Python 버전이 < 3.12이고 [자기 문서화 f-문자열][self-documenting f-string]에
[구성된 따옴표 스타일][configured quote style]의 문자열 리터럴이 있는 경우:

```python
# format.quote-style = "double"

f'{10 + len("hello")=}'
# This f-string cannot be formatted as follows when targeting Python < 3.12
f"{10 + len("hello")=}"
```

대상 Python 버전이 < 3.12이고 f-문자열에 [구성된 따옴표 스타일][configured quote style]을 포함하는 삼중 따옴표 문자열, 바이트 또는
f-문자열 리터럴이 있는 경우:

```python
# format.quote-style = "double"

f'{"""nested " """}'
# This f-string cannot be formatted as follows when targeting Python < 3.12
f"{'''nested " '''}"
```

모든 대상 Python 버전에서, [자기 문서화 f-문자열][self-documenting f-string]의 중괄호(`{...}`) 사이에
[구성된 따옴표 스타일][configured quote style]을 포함하는 형식 지정자가 있는 표현식이 있는 경우:

```python
# format.quote-style = "double"

f'{1=:"foo}'
# This f-string cannot be formatted as follows for all target Python versions
f"{1=:"foo}"
```

기본적으로, 또는 3.12 미만의 Python 버전을 대상으로 할 때, Ruff는 가장 바깥쪽 f-문자열의
[구성된 따옴표 스타일][configured quote style]부터 시작하여 중첩된 f-문자열의 따옴표 스타일을 번갈아 사용합니다. 예를 들어 다음
f-문자열을 생각해 봅시다.

```python
# format.quote-style = "double"

f"outer f-string {f"nested f-string {f"another nested f-string"} end"} end"
```

기본 설정에서 Ruff는 이를 다음과 같이 형식 지정합니다.

```python
f"outer f-string {f'nested f-string {f"another nested f-string"} end'} end"
```

Python 3.12 이상을 대상으로 하고 `nested-string-quote-style = "preferred"`를 사용하면 Ruff는 중첩된 문자열에 구성된 따옴표
스타일을 사용합니다.

```python
f"outer f-string {f"nested f-string {f"another nested f-string"} end"} end"
```

#### 줄 바꿈

Python 3.12([PEP 701](https://peps.python.org/pep-0701/))부터 f-문자열의 표현식 부분은 여러 줄에 걸칠 수 있습니다. Ruff는
f-문자열 표현식에 언제 줄 바꿈을 넣을지 결정해야 합니다. 이는 f-문자열 표현식 부분의 의미에 따라 달라집니다. 예를 들어 자연어 문장의
중간에 줄 바꿈을 넣는 것은 바람직하지 않습니다. Ruff에는 그런 결정을 내릴 충분한 정보가 없으므로
[Prettier](https://prettier.io/docs/en/next/rationale.html#template-literals)와 비슷한 휴리스틱을 채택합니다. 즉 표현식 부분
안에 이미 줄 바꿈이 있는 경우에만 f-문자열의 표현식 부분을 여러 줄로 나눕니다.

예를 들어 다음 코드는:

```python
f"this f-string has a multiline expression {
  ['red', 'green', 'blue', 'yellow',]} and does not fit within the line length"
```

... 다음과 같이 형식이 지정됩니다.

```python
# The list expression is split across multiple lines because of the trailing comma
f"this f-string has a multiline expression {
    [
        'red',
        'green',
        'blue',
        'yellow',
    ]
} and does not fit within the line length"
```

하지만 다음은 줄 길이를 초과하더라도 여러 줄로 나뉘지 않습니다.

```python
f"this f-string has a multiline expression {['red', 'green', 'blue', 'yellow']} and does not fit within the line length"
```

Ruff가 f-문자열을 여러 줄로 나누기를 원한다면 f-문자열의 `{...}` 부분 어딘가에 줄 바꿈이 있도록 하세요.

[self-documenting f-string]: https://realpython.com/python-f-strings/#self-documenting-expressions-for-debugging
[configured quote style]: https://docs.astral.sh/ruff/settings/#format_quote-style

### 메서드 체인의 플루언트 레이아웃

개발자는 때때로 다음과 같이 객체에 긴 메서드 체인을 작성합니다.

```python
x = df.filter(cond).agg(func).merge(other)
```

그 의도는 고정된 관심 객체(이 예시에서는 객체 `df`)에 일련의 변환이나 연산을 수행하는 것입니다. 대입된 표현식이 `line-length`를
초과한다고 가정하면, 이 미리 보기 스타일은 위 코드를 다음과 같이 형식 지정합니다.

```python
x = (
    df
    .filter(cond)
    .agg(func)
    .merge(other)
)
```

이는 안정 형식 지정과 다르며, Black과도 다릅니다. 둘 다 다음과 같은 결과를 냅니다.


```python
x = (
    df.filter(cond)
    .agg(func)
    .merge(other)
)
```

안정 형식 지정과 미리 보기 형식 지정은 모두 **플루언트 레이아웃**(fluent layout)이라는 것의 변형입니다.

일반적으로 이 미리 보기 스타일은 호출이나 첨자보다 앞에 있는 첫 번째 어트리뷰트에서만 안정 스타일과 다릅니다. 미리 보기 형식 지정은
이 어트리뷰트 _앞에서_ 줄을 바꾸고, 안정 형식 지정은 호출이나 첨자 _뒤에서_ 줄을 바꿉니다.

## 임포트 정렬하기

현재 Ruff 포매터는 임포트를 정렬하지 않습니다. 임포트를 정렬하고 형식을 지정하려면 Ruff 린터를 호출한 다음 포매터를 호출하세요.

```shell
ruff check --select I --fix
ruff format
```

린팅과 형식 지정을 모두 수행하는 통합 명령이 [계획되어 있습니다](https://github.com/astral-sh/ruff/issues/8232).
