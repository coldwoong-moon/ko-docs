<!-- 원문: https://docs.python.org/3.15/library/argparse.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `argparse` — 명령줄 옵션, 인자, 하위 명령을 위한 구문 분석기

버전 3.2에 추가.

**소스 코드:** [Lib/argparse.py](https://github.com/python/cpython/tree/3.15/Lib/argparse.py)

참고

`argparse`는 기본적인 명령줄 응용 프로그램을 구현하기 위해 기본적으로 권장되는 표준 라이브러리 모듈이지만, 명령줄 응용 프로그램의 정확한 동작에 대해 더 까다로운 요구 사항을 가진 작성자는 이 모듈이 필요한 수준의 제어를 제공하지 않는다고 느낄 수 있습니다. 응용 프로그램이 요구하는 동작(예를 들어, 옵션과 위치 인자를 섞어 쓰는 지원을 완전히 비활성화하거나, 다른 정의된 옵션에 해당하더라도 `-`로 시작하는 옵션 매개변수 값을 받아들이는 것)을 `argparse`가 지원하지 않을 때 고려할 대안은 [인자 구문 분석 라이브러리 선택하기](optparse.md#choosing-an-argument-parser)를 참조하세요.

---

자습서

이 페이지는 API 레퍼런스 정보를 담고 있습니다. 파이썬 명령행 파싱에 대한 더 친절한 소개를 원하시면, [argparse 자습서](../howto/argparse.md#argparse-tutorial) 를 보십시오.

`argparse` 모듈은 사용자 친화적인 명령줄 인터페이스를 쉽게 작성할 수 있게 해 줍니다. 프로그램은 필요한 인자를 정의하고, `argparse`는 [`sys.argv`](sys.md#sys.argv "sys.argv")에서 그것들을 구문 분석하는 방법을 알아냅니다. `argparse` 모듈은 또한 도움말과 사용법 메시지를 자동으로 생성합니다. 사용자가 프로그램에 잘못된 인자를 주면 모듈이 에러도 보고합니다.

명령줄 인터페이스에 대한 `argparse` 모듈의 지원은 [`argparse.ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser")의 인스턴스를 중심으로 만들어졌습니다. 이것은 인자 명세의 컨테이너이며, 구문 분석기 전체에 적용되는 옵션을 가지고 있습니다:

```python
parser = argparse.ArgumentParser(
                    prog='ProgramName',
                    description='What the program does',
                    epilog='Text at the bottom of help')
```

[`ArgumentParser.add_argument()`](#argparse.ArgumentParser.add_argument "argparse.ArgumentParser.add_argument") 메서드는 개별 인자 명세를 구문 분석기에 추가합니다. 위치 인자, 값을 받아들이는 옵션, 켜고 끄는 플래그를 지원합니다:

```python
parser.add_argument('filename')           # positional argument
parser.add_argument('-c', '--count')      # option that takes a value
parser.add_argument('-v', '--verbose',
                    action='store_true')  # on/off flag
```

[`ArgumentParser.parse_args()`](#argparse.ArgumentParser.parse_args "argparse.ArgumentParser.parse_args") 메서드는 구문 분석기를 실행하고 추출한 데이터를 [`argparse.Namespace`](#argparse.Namespace "argparse.Namespace") 객체에 넣습니다:

```python
args = parser.parse_args()
print(args.filename, args.count, args.verbose)
```

참고

[`optparse`](optparse.md#module-optparse "optparse: Command-line option parsing library.") 코드를 `argparse`로 업그레이드하는 방법에 관한 지침을 찾고 있다면, [optparse 코드 업그레이드하기](../howto/argparse-optparse.md#upgrading-optparse-code)를 참조하세요.

## ArgumentParser 객체

**class argparse.ArgumentParser(*prog=None*, *usage=None*, *description=None*, *epilog=None*, *parents=[]*, *formatter_class=argparse.HelpFormatter*, *prefix_chars='-'*, *fromfile_prefix_chars=None*, *argument_default=None*, *conflict_handler='error'*, *add_help=True*, *allow_abbrev=True*, *exit_on_error=True*, *, *suggest_on_error=True*, *color=True*)**
  새로운 [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser") 객체를 만듭니다. 모든 매개 변수는 키워드 인자로 전달되어야 합니다. 매개 변수마다 아래에서 더 자세히 설명되지만, 요약하면 다음과 같습니다:

  - [prog](#prog) - 프로그램의 이름 (기본값: `__main__` 모듈 어트리뷰트와 `sys.argv[0]`에서 생성됩니다)
  - [usage](#usage) - 프로그램 사용법을 설명하는 문자열 (기본값: 파서에 추가된 인자로부터 만들어지는 값)
  - [description](#description) - 인자 도움말 앞에 표시할 텍스트 (기본적으로, 텍스트 없음)
  - [epilog](#epilog) - 인자 도움말 뒤에 표시할 텍스트 (기본적으로, 텍스트 없음)
  - [parents](#parents) - [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser") 객체들의 리스트이고, 이 들의 인자들도 포함된다
  - [formatter_class](#formatter-class) - 도움말 출력을 사용자 정의하기 위한 클래스
  - [prefix_chars](#prefix-chars) - 선택 인자 앞에 붙는 문자 집합 (기본값: ‘-‘).
  - [fromfile_prefix_chars](#fromfile-prefix-chars) - 추가 인자를 읽어야 하는 파일 앞에 붙는 문자 집합 (기본값: `None`).
  - [argument_default](#argument-default) - 인자의 전역 기본값 (기본값: `None`)
  - [conflict_handler](#conflict-handler) - 충돌하는 선택 사항을 해결하기 위한 전략 (일반적으로 불필요함)
  - [add_help](#add-help) - 파서에 `-h/--help` 옵션을 추가합니다 (기본값: `True`)
  - [allow_abbrev](#allow-abbrev) - 약어가 모호하지 않으면 긴 옵션을 줄여 쓸 수 있도록 합니다 (기본값: `True`)
  - [exit_on_error](#exit-on-error) - 에러가 발생했을 때 `ArgumentParser`가 에러 정보와 함께 종료할지를 결정합니다. (기본값: `True`)
  - [suggest_on_error](#suggest-on-error) - 잘못 입력한 인자 선택지와 서브 파서 이름에 대한 제안을 활성화합니다 (기본값: `True`)
  - [color](#color) - 색상 출력을 허용합니다 (기본값: `True`)

  버전 3.5에서 변경: *allow_abbrev* 매개 변수가 추가되었습니다.

  버전 3.8에서 변경: 이전 버전에서는, *allow_abbrev*는 `-vv`가 `-v -v`를 뜻하는 것과 같은 짧은 플래그의 그룹화도 비활성화했습니다.

  버전 3.9에서 변경: *exit_on_error* 매개 변수가 추가되었습니다.

  버전 3.14에서 변경: *suggest_on_error*와 *color* 매개변수가 추가되었습니다.

  버전 3.15에서 변경: *suggest_on_error*의 기본값이 `True`로 변경되었습니다.

다음 절에서는 이들 각각의 사용 방법에 관해 설명합니다.

### `prog`

기본적으로, [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser")는 파이썬 인터프리터가 실행된 방식에 따라 도움말 메시지에 표시할 프로그램의 이름을 계산합니다:

- 파일이 인자로 전달되었으면 `sys.argv[0]`의 [`기본 이름`](os.path.md#os.path.basename "os.path.basename").
- 디렉터리나 zip 파일이 인자로 전달되었으면 파이썬 인터프리터 이름 뒤에 `sys.argv[0]`이 붙은 것.
- [`-m`](../using/cmdline.md#cmdoption-m) 옵션이 사용되었으면 파이썬 인터프리터 이름 뒤에 `-m`이 붙고 그 뒤에 모듈이나 패키지 이름이 붙은 것.

이 기본값은 도움말 메시지가 명령줄에서 프로그램을 호출하는 데 사용된 문자열과 일치하게 만들기 때문에 거의 항상 바람직합니다. 그러나, 이 기본 동작을 바꾸려면 [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser")에 `prog=` 인자를 사용하여 다른 값을 제공할 수 있습니다:

```python
>>> parser = argparse.ArgumentParser(prog='myprogram')
>>> parser.print_help()
usage: myprogram [-h]

options:
 -h, --help  show this help message and exit
```

프로그램 이름은 `sys.argv[0]`에서 결정되었든, `__main__` 모듈 어트리뷰트나 `prog=` 인자에서 결정되었든, `%(prog)s` 포맷 지정자를 사용하여 도움말 메시지에서 사용할 수 있습니다.

```python
>>> parser = argparse.ArgumentParser(prog='myprogram')
>>> parser.add_argument('--foo', help='foo of the %(prog)s program')
>>> parser.print_help()
usage: myprogram [-h] [--foo FOO]

options:
 -h, --help  show this help message and exit
 --foo FOO   foo of the myprogram program
```

버전 3.14에서 변경: 이제 기본 `prog` 값은 항상 `os.path.basename(sys.argv[0])`인 대신, `__main__`이 실제로 어떻게 실행되었는지를 반영합니다.

### `usage`

기본적으로, [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser")는 포함하고 있는 인자들로부터 사용법 메시지를 계산합니다. 기본 메시지는 `usage=` 키워드 인자로 재정의할 수 있습니다:

```python
>>> parser = argparse.ArgumentParser(prog='PROG', usage='%(prog)s [options]')
>>> parser.add_argument('--foo', nargs='?', help='foo help')
>>> parser.add_argument('bar', nargs='+', help='bar help')
>>> parser.print_help()
usage: PROG [options]

positional arguments:
 bar          bar help

options:
 -h, --help   show this help message and exit
 --foo [FOO]  foo help
```

`%(prog)s` 포맷 지정자는 사용법 메시지에서 프로그램 이름을 채울 때 사용할 수 있습니다.

메인 구문 분석기에 사용자 정의 사용법 메시지를 지정할 때는, 서브 파서들 간에 일관된 명령 접두사와 사용법 정보를 보장하기 위해 [`add_subparsers()`](#argparse.ArgumentParser.add_subparsers "argparse.ArgumentParser.add_subparsers")에 `prog` 인자를 전달하거나 [`add_parser()`](#argparse._SubParsersAction.add_parser "argparse._SubParsersAction.add_parser")에 `prog`와 `usage` 인자를 전달하는 것도 고려하는 것이 좋습니다.

### `description`

[`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser") 생성자에 대한 대부분의 호출은 `description=` 키워드 인자를 사용합니다. 이 인자는 프로그램이 무엇을 하고 어떻게 작동하는지에 대한 간단한 설명을 제공합니다. 도움말 메시지에서, 설명은 명령줄 사용법 문자열과 여러 인자에 대한 도움말 메시지 사이에 표시됩니다.

기본적으로, 설명은 주어진 공간에 맞도록 줄 바꿈 됩니다. 이 동작을 변경하려면 [formatter_class](#formatter-class) 인자를 참조하십시오.

### `epilog`

일부 프로그램은 인자에 대한 설명 뒤에 프로그램에 대한 추가 설명을 표시하려고 합니다. 이러한 텍스트는 `epilog=` 에 대한 인자를 [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser") 에 사용하여 지정할 수 있습니다:

```python
>>> parser = argparse.ArgumentParser(
...     description='A foo that bars',
...     epilog="And that's how you'd foo a bar")
>>> parser.print_help()
usage: argparse.py [-h]

A foo that bars

options:
 -h, --help  show this help message and exit

And that's how you'd foo a bar
```

[description](#description) 인자와 마찬가지로, `epilog=` 텍스트가 기본적으로 줄 바꿈 됩니다만, 이 동작은 [formatter_class](#formatter-class) 인자를 [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser") 에 제공해서 조정할 수 있습니다.

### `parents`

때로는 여러 파서가 공통 인자 집합을 공유하는 경우가 있습니다. 이러한 인자의 정의를 반복하는 대신, 모든 공유 인자를 갖는 파서를 [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser") 에 `parents=` 인자로 전달할 수 있습니다. `parents=` 인자는 `ArgumentParser` 객체의 리스트를 취하여, 그것들로부터 모든 위치와 선택 액션을 수집해서 새로 만들어지는 `ArgumentParser` 객체에 추가합니다:

```python
>>> parent_parser = argparse.ArgumentParser(add_help=False)
>>> parent_parser.add_argument('--parent', type=int)

>>> foo_parser = argparse.ArgumentParser(parents=[parent_parser])
>>> foo_parser.add_argument('foo')
>>> foo_parser.parse_args(['--parent', '2', 'XXX'])
Namespace(foo='XXX', parent=2)

>>> bar_parser = argparse.ArgumentParser(parents=[parent_parser])
>>> bar_parser.add_argument('--bar')
>>> bar_parser.parse_args(['--bar', 'YYY'])
Namespace(bar='YYY', parent=None)
```

대부분의 부모 파서는 `add_help=False` 를 지정합니다. 그렇지 않으면, [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser") 는 (하나는 부모에, 하나는 자식에 있는) 두 개의 `-h/--help` 옵션을 보게 될 것이고, 에러를 발생시킵니다.

참고

`parents=` 를 통해 전달하기 전에 파서를 완전히 초기화해야 합니다. 자식 파서 다음에 부모 파서를 변경하면 자식에 반영되지 않습니다.

### `formatter_class`

[`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser") 객체는 대체 포매팅 클래스를 지정함으로써 도움말 포매팅을 사용자 정의 할 수 있도록 합니다. 현재 네 가지 클래스가 있습니다:

**class argparse.RawDescriptionHelpFormatter**

**class argparse.RawTextHelpFormatter**

**class argparse.ArgumentDefaultsHelpFormatter**

**class argparse.MetavarTypeHelpFormatter**

[`RawDescriptionHelpFormatter`](#argparse.RawDescriptionHelpFormatter "argparse.RawDescriptionHelpFormatter") 와 [`RawTextHelpFormatter`](#argparse.RawTextHelpFormatter "argparse.RawTextHelpFormatter") 는 텍스트 설명이 표시되는 방법을 더 제어할 수 있도록 합니다. 기본적으로, [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser") 객체는 명령행 도움말 메시지에서 [description](#description) 및 [epilog](#epilog) 텍스트를 줄 바꿈 합니다.:

```python
>>> parser = argparse.ArgumentParser(
...     prog='PROG',
...     description='''this description
...         was indented weird
...             but that is okay''',
...     epilog='''
...             likewise for this epilog whose whitespace will
...         be cleaned up and whose words will be wrapped
...         across a couple lines''')
>>> parser.print_help()
usage: PROG [-h]

this description was indented weird but that is okay

options:
 -h, --help  show this help message and exit

likewise for this epilog whose whitespace will be cleaned up and whose words
will be wrapped across a couple lines
```

[`RawDescriptionHelpFormatter`](#argparse.RawDescriptionHelpFormatter "argparse.RawDescriptionHelpFormatter") 를 `formatter_class=` 로 전달하는 것은 [description](#description) 과 [epilog](#epilog) 가 이미 올바르게 포맷되어 있어서 줄 바꿈 되어서는 안 된다는 것을 가리킵니다:

```python
>>> parser = argparse.ArgumentParser(
...     prog='PROG',
...     formatter_class=argparse.RawDescriptionHelpFormatter,
...     description=textwrap.dedent('''\
...         Please do not mess up this text!
...         --------------------------------
...             I have indented it
...             exactly the way
...             I want it
...         '''))
>>> parser.print_help()
usage: PROG [-h]

Please do not mess up this text!
--------------------------------
   I have indented it
   exactly the way
   I want it

options:
 -h, --help  show this help message and exit
```

[`RawTextHelpFormatter`](#argparse.RawTextHelpFormatter "argparse.RawTextHelpFormatter")는 인자 설명을 포함하여 모든 종류의 도움말 텍스트의 공백을 유지합니다. 그러나, 여러 개의 줄 넘김은 하나로 치환됩니다. 여러 개의 빈 줄을 유지하려면, 줄 넘김 사이에 스페이스를 추가하세요.

[`ArgumentDefaultsHelpFormatter`](#argparse.ArgumentDefaultsHelpFormatter "argparse.ArgumentDefaultsHelpFormatter") 는 기본값에 대한 정보를 각각의 인자 도움말 메시지에 자동으로 추가합니다:

```python
>>> parser = argparse.ArgumentParser(
...     prog='PROG',
...     formatter_class=argparse.ArgumentDefaultsHelpFormatter)
>>> parser.add_argument('--foo', type=int, default=42, help='FOO!')
>>> parser.add_argument('bar', nargs='*', default=[1, 2, 3], help='BAR!')
>>> parser.print_help()
usage: PROG [-h] [--foo FOO] [bar ...]

positional arguments:
 bar         BAR! (default: [1, 2, 3])

options:
 -h, --help  show this help message and exit
 --foo FOO   FOO! (default: 42)
```

[`MetavarTypeHelpFormatter`](#argparse.MetavarTypeHelpFormatter "argparse.MetavarTypeHelpFormatter") 는 각 인자 값의 표시 이름으로 (일반 포매터처럼 [dest](#dest) 를 사용하는 대신에) [type](#type) 인자의 이름을 사용합니다:

```python
>>> parser = argparse.ArgumentParser(
...     prog='PROG',
...     formatter_class=argparse.MetavarTypeHelpFormatter)
>>> parser.add_argument('--foo', type=int)
>>> parser.add_argument('bar', type=float)
>>> parser.print_help()
usage: PROG [-h] [--foo int] float

positional arguments:
  float

options:
  -h, --help  show this help message and exit
  --foo int
```

### `prefix_chars`

대부분의 명령줄 옵션은 `-f/--foo`처럼 `-`를 접두사로 사용합니다. `+f`나 `/foo` 같은 옵션처럼 다른 접두사 문자나 추가적인 접두사 문자를 지원해야 하는 구문 분석기는 [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser") 생성자에 `prefix_chars=` 인자를 사용하여 지정할 수 있습니다:

```python
>>> parser = argparse.ArgumentParser(prog='PROG', prefix_chars='-+')
>>> parser.add_argument('+f')
>>> parser.add_argument('++bar')
>>> parser.parse_args('+f X ++bar Y'.split())
Namespace(bar='Y', f='X')
```

`prefix_chars=` 인자의 기본값은 `'-'` 입니다. `-` 를 포함하지 않는 문자 집합을 제공하면 `-f/--foo` 옵션이 허용되지 않게 됩니다.

### `fromfile_prefix_chars`

때때로, 특히 긴 인자 목록을 다룰 때는, 인자 목록을 명령줄에 입력하는 대신 파일에 보관하는 것이 좋을 수 있습니다. `fromfile_prefix_chars=` 인자가 [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser") 생성자에 주어지면, 지정된 문자 중 하나로 시작하는 인자는 파일로 취급되고, 파일에 담긴 인자들로 치환됩니다. 예를 들면:

```python
>>> with open('args.txt', 'w', encoding=sys.getfilesystemencoding()) as fp:
...     fp.write('-f\nbar')
...
>>> parser = argparse.ArgumentParser(fromfile_prefix_chars='@')
>>> parser.add_argument('-f')
>>> parser.parse_args(['-f', 'foo', '@args.txt'])
Namespace(f='bar')
```

파일에서 읽은 인자는 기본적으로 한 줄에 하나씩이어야 하며 ([`convert_arg_line_to_args()`](#argparse.ArgumentParser.convert_arg_line_to_args "argparse.ArgumentParser.convert_arg_line_to_args")도 참조하세요) 명령줄에서 원래의 파일 참조 인자와 같은 위치에 있는 것처럼 취급됩니다. 따라서 위의 예에서, 표현식 `['-f', 'foo', '@args.txt']`는 표현식 `['-f', 'foo', '-f', 'bar']`와 동등한 것으로 간주합니다.

참고

각 줄은 단일 인자로 취급되므로, 빈 줄은 빈 문자열(`''`)로 읽습니다.

[`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser")는 인자가 담긴 파일을 읽을 때 [파일 시스템 인코딩과 에러 처리기](../glossary.md#term-filesystem-encoding-and-error-handler)를 사용합니다.

`fromfile_prefix_chars=` 인자의 기본값은 `None` 입니다. 이것은 인자가 절대로 파일 참조로 취급되지 않는다는 것을 의미합니다.

버전 3.12에서 변경: [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser")가 인자 파일을 읽을 때 사용하는 인코딩과 errors가 기본값(예를 들어, [`locale.getpreferredencoding(False)`](locale.md#locale.getpreferredencoding "locale.getpreferredencoding")과 `"strict"`)에서 [파일 시스템 인코딩과 에러 처리기](../glossary.md#term-filesystem-encoding-and-error-handler)로 변경되었습니다. 윈도우에서 인자 파일은 ANSI 코드 페이지 대신 UTF-8로 인코딩되어야 합니다.

### `argument_default`

일반적으로 인자의 기본값은 [`add_argument()`](#argparse.ArgumentParser.add_argument "argparse.ArgumentParser.add_argument") 에 기본값을 전달하거나 특정 이름-값 쌍 집합을 사용하여 [`set_defaults()`](#argparse.ArgumentParser.set_defaults "argparse.ArgumentParser.set_defaults") 메서드를 호출하여 지정됩니다. 그러나 때로는, 파서 전체에 적용되는 단일 기본값을 지정하는 것이 유용 할 수 있습니다. 이것은 `argument_default=` 키워드 인자를 [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser") 에 전달함으로써 이루어질 수 있습니다. 예를 들어, [`parse_args()`](#argparse.ArgumentParser.parse_args "argparse.ArgumentParser.parse_args") 호출에서 어트리뷰트 생성을 전역적으로 억제하려면, `argument_default=SUPPRESS` 를 제공합니다:

```python
>>> parser = argparse.ArgumentParser(argument_default=argparse.SUPPRESS)
>>> parser.add_argument('--foo')
>>> parser.add_argument('bar', nargs='?')
>>> parser.parse_args(['--foo', '1', 'BAR'])
Namespace(bar='BAR', foo='1')
>>> parser.parse_args([])
Namespace()
```

### `allow_abbrev`

일반적으로 [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser") 의 [`parse_args()`](#argparse.ArgumentParser.parse_args "argparse.ArgumentParser.parse_args") 메서드에 인자 리스트를 건네주면 긴 옵션의 [약어를 인식합니다](#prefix-matching).

`allow_abbrev` 를 `False` 로 설정하면 이 기능을 비활성화 할 수 있습니다:

```python
>>> parser = argparse.ArgumentParser(prog='PROG', allow_abbrev=False)
>>> parser.add_argument('--foobar', action='store_true')
>>> parser.add_argument('--foonley', action='store_false')
>>> parser.parse_args(['--foon'])
usage: PROG [-h] [--foobar] [--foonley]
PROG: error: unrecognized arguments: --foon
```

버전 3.5에 추가.

### `conflict_handler`

[`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser") 객체는 같은 옵션 문자열을 가진 두 개의 액션을 허용하지 않습니다. 기본적으로 `ArgumentParser` 객체는 이미 사용 중인 옵션 문자열로 인자를 만들려고 시도하면 예외를 발생시킵니다

```python
>>> parser = argparse.ArgumentParser(prog='PROG')
>>> parser.add_argument('-f', '--foo', help='old foo help')
>>> parser.add_argument('--foo', help='new foo help')
Traceback (most recent call last):
 ..
ArgumentError: argument --foo: conflicting option string(s): --foo
```

때로는 (예를 들어 [parents](#parents) 를 사용하는 경우) 같은 옵션 문자열을 갖는 예전의 인자들을 간단히 대체하는 것이 유용 할 수 있습니다. 이 동작을 얻으려면, [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser") 의 `conflict_handler=` 인자에 `'resolve'` 값을 제공합니다:

```python
>>> parser = argparse.ArgumentParser(prog='PROG', conflict_handler='resolve')
>>> parser.add_argument('-f', '--foo', help='old foo help')
>>> parser.add_argument('--foo', help='new foo help')
>>> parser.print_help()
usage: PROG [-h] [-f FOO] [--foo FOO]

options:
 -h, --help  show this help message and exit
 -f FOO      old foo help
 --foo FOO   new foo help
```

[`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser") 객체는 모든 옵션 문자열이 재정의된 경우에만 액션을 제거합니다. 위의 예에서, 이전의 `-f/--foo` 액션은 `--foo` 옵션 문자열만 재정의되었기 때문에 `-f` 액션으로 유지됩니다.

### `add_help`

기본적으로, [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser") 객체는 단순히 구문 분석기의 도움말 메시지를 표시하는 옵션을 추가합니다. 명령줄에서 `-h`나 `--help`가 제공되면, `ArgumentParser` 도움말이 인쇄됩니다.

때에 따라, 이 도움말 옵션을 추가하지 않도록 설정하는 것이 유용 할 수 있습니다. `add_help=` 인자를 `False` 로 [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser") 에 전달하면 됩니다:

```python
>>> parser = argparse.ArgumentParser(prog='PROG', add_help=False)
>>> parser.add_argument('--foo', help='foo help')
>>> parser.print_help()
usage: PROG [--foo FOO]

options:
 --foo FOO  foo help
```

도움말 옵션은 일반적으로 `-h/--help` 입니다. 예외는 `prefix_chars=` 가 지정되고 `-` 을 포함하지 않는 경우입니다. 이 경우 `-h` 와 `--help` 는 유효한 옵션이 아닙니다. 이 경우, `prefix_chars` 의 첫 번째 문자가 도움말 옵션 접두어로 사용됩니다:

```python
>>> parser = argparse.ArgumentParser(prog='PROG', prefix_chars='+/')
>>> parser.print_help()
usage: PROG [+h]

options:
  +h, ++help  show this help message and exit
```

### `exit_on_error`

일반적으로, [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser")의 [`parse_args()`](#argparse.ArgumentParser.parse_args "argparse.ArgumentParser.parse_args") 메서드에 잘못된 인자 목록을 전달하면, *message*를 [`sys.stderr`](sys.md#sys.stderr "sys.stderr")에 인쇄하고 상태 코드 2로 종료합니다.

사용자가 에러를 직접 잡으려면, `exit_on_error`를 `False`로 설정하여 이 기능을 활성화할 수 있습니다:

```python
>>> parser = argparse.ArgumentParser(exit_on_error=False)
>>> parser.add_argument('--integers', type=int)
_StoreAction(option_strings=['--integers'], dest='integers', nargs=None, const=None, default=None, type=<class 'int'>, choices=None, help=None, metavar=None)
>>> try:
...     parser.parse_args('--integers a'.split())
... except argparse.ArgumentError:
...     print('Catching an argumentError')
...
Catching an argumentError
```

버전 3.9에 추가.

### `suggest_on_error`

기본적으로, 사용자가 잘못된 인자 선택지나 서브 파서 이름을 전달하면, [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser")는 에러 정보와 함께 종료하고 잘못 입력한 인자에 대한 제안을 제공합니다. 에러 메시지는 허용되는 인자 선택지(지정된 경우)나 서브 파서 이름을 나열하고, 가깝게 일치하는 것이 있으면 “maybe you meant” 제안도 함께 표시합니다. 인자의 경우 이것은 지정된 선택지가 문자열일 때만 적용됨에 유의하세요:

```python
>>> parser = argparse.ArgumentParser(suggest_on_error=True)
>>> parser.add_argument('--action', choices=['debug', 'dryrun'])
>>> parser.parse_args(['--action', 'debugg'])
usage: tester.py [-h] [--action {debug,dryrun}]
tester.py: error: argument --action: invalid choice: 'debugg', maybe you meant 'debug'? (choose from debug, dryrun)
```

`suggest_on_error`를 `False`로 설정하여 제안을 비활성화할 수 있습니다.

버전 3.14에 추가.

버전 3.15에서 변경: `suggest_on_error`의 기본값을 `False`에서 `True`로 변경했습니다.

### `color`

기본적으로, 도움말 메시지는 [ANSI 이스케이프 시퀀스](https://en.wikipedia.org/wiki/ANSI_escape_code)를 사용하여 색상으로 인쇄됩니다. 일반 텍스트 도움말 메시지를 원하면, [로컬 환경에서](../using/cmdline.md#using-on-controlling-color) 이를 비활성화하거나, `color`를 `False`로 설정하여 인자 구문 분석기 자체에서 비활성화할 수 있습니다:

```python
>>> parser = argparse.ArgumentParser(description='Process some integers.',
...                                  color=False)
>>> parser.add_argument('--action', choices=['sum', 'max'])
>>> parser.add_argument('integers', metavar='N', type=int, nargs='+',
...                     help='an integer for the accumulator')
>>> parser.parse_args(['--help'])
```

`color=True`일 때, 색상 출력은 환경 변수와 터미널 기능 모두에 의존함에 유의하세요. 그러나, `color=False`이면, `FORCE_COLOR`와 같은 환경 변수가 설정되어 있더라도 색상 출력은 항상 비활성화됩니다.

버전 3.14에 추가.

description, epilog 또는 인자의 `help` 텍스트에서 인라인 코드를 강조하려면, 하나 또는 두 개의 역 따옴표를 사용할 수 있습니다:

```python
>>> parser = argparse.ArgumentParser(
...     formatter_class=argparse.RawDescriptionHelpFormatter,
...     description='Run ``python -m myapp`` to start.',
...     epilog='''Examples:
...   `python -m myapp --verbose`
...   ``python -m myapp --config settings.json``
... ''')
>>> parser.add_argument('--foo', help='set the `foo` value')
```

색상이 활성화되면, 예제가 눈에 띄도록 역 따옴표 안의 텍스트가 구별되는 색상으로 표시됩니다. 색상이 비활성화되면, 역 따옴표는 그대로 유지되며, 이는 일반 텍스트에서도 읽기 쉽습니다.

버전 3.15에 추가.

## add_argument() 메서드

**ArgumentParser.add_argument(*name or flags...*, *[, *action*][, *nargs*][, *const*][, *default*][, *type*][, *choices*][, *required*][, *help*][, *metavar*][, *dest*][, *deprecated*])**
  단일 명령행 인자를 구문 분석하는 방법을 정의합니다. 매개 변수마다 아래에서 더 자세히 설명되지만, 요약하면 다음과 같습니다:

  - [name or flags](#name-or-flags) - 이름이거나 옵션 문자열의 리스트, 예를 들어 `'foo'` 또는 `'-f', '--foo'`.
  - [action](#action) - 명령행에서 이 인자가 발견될 때 수행 할 액션의 기본형.
  - [nargs](#nargs) - 소비되어야 하는 명령행 인자의 수.
  - [const](#const) - 일부 [action](#action) 및 [nargs](#nargs) 를 선택할 때 필요한 상숫값.
  - [default](#default) - 인자가 명령행에 없고 namespace 객체에 없으면 생성되는 값.
  - [type](#type) - 명령행 인자가 변환되어야 할 형.
  - [choices](#choices) - 인자에 허용되는 값들의 시퀀스.
  - [required](#required) - 명령행 옵션을 생략 할 수 있는지 아닌지 (선택적일 때만).
  - [help](#help) - 인자가 하는 일에 대한 간단한 설명.
  - [metavar](#metavar) - 사용 메시지에 사용되는 인자의 이름.
  - [dest](#dest) - [`parse_args()`](#argparse.ArgumentParser.parse_args "argparse.ArgumentParser.parse_args") 가 반환하는 객체에 추가될 어트리뷰트의 이름.
  - [deprecated](#deprecated) - 인자의 사용이 폐지되었는지 여부.

  이 메서드는 인자를 나타내는 [`Action`](#argparse.Action "argparse.Action") 객체를 반환합니다.

다음 절에서는 이들 각각의 사용 방법에 관해 설명합니다.

### `name` 또는 `flags`

[`add_argument()`](#argparse.ArgumentParser.add_argument "argparse.ArgumentParser.add_argument") 메서드는 `-f`나 `--foo`와 같은 선택적 인자가 기대되는지, 파일명 목록과 같은 위치 인자가 기대되는지 알아야 합니다. 따라서 `add_argument()`에 전달되는 첫 번째 인자는 일련의 플래그이거나 단순한 인자 이름이어야 합니다.

예를 들어, 선택적 인자는 이렇게 만들 수 있습니다:

```python
>>> parser.add_argument('-f', '--foo')
```

반면에 위치 인자는 이렇게 만들어집니다:

```python
>>> parser.add_argument('bar')
```

[`parse_args()`](#argparse.ArgumentParser.parse_args "argparse.ArgumentParser.parse_args") 가 호출되면, 선택 인자는 `-` 접두사로 식별되고, 그 밖의 인자는 위치 인자로 간주합니다:

```python
>>> parser = argparse.ArgumentParser(prog='PROG')
>>> parser.add_argument('-f', '--foo')
>>> parser.add_argument('bar')
>>> parser.parse_args(['BAR'])
Namespace(bar='BAR', foo=None)
>>> parser.parse_args(['BAR', '--foo', 'FOO'])
Namespace(bar='BAR', foo='FOO')
>>> parser.parse_args(['--foo', 'FOO'])
usage: PROG [-h] [-f FOO] bar
PROG: error: the following arguments are required: bar
```

기본적으로, `argparse`는 인자의 내부 이름과 표시 이름을 자동으로 처리하므로, 추가 설정 없이 과정이 단순해집니다. 따라서, [dest](#dest)와 [metavar](#metavar) 매개변수를 지정할 필요가 없습니다. 선택적 인자의 경우, [dest](#dest) 매개변수의 기본값은 하이픈 `-`을 밑줄 `_`로 치환한 인자 이름입니다. [metavar](#metavar) 매개변수의 기본값은 대문자로 바꾼 이름입니다. 예를 들면:

```python
>>> parser = argparse.ArgumentParser(prog='PROG')
>>> parser.add_argument('--foo-bar')
>>> parser.parse_args(['--foo-bar', 'FOO-BAR'])
Namespace(foo_bar='FOO-BAR')
>>> parser.print_help()
usage:  [-h] [--foo-bar FOO_BAR]

optional arguments:
 -h, --help  show this help message and exit
 --foo-bar FOO_BAR
```

### `action`

[`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser") 객체는 명령행 인자를 액션과 연관시킵니다. 대부분의 액션은 단순히 [`parse_args()`](#argparse.ArgumentParser.parse_args "argparse.ArgumentParser.parse_args") 에 의해 반환된 객체에 어트리뷰트를 추가하기만 하지만, 액션은 관련된 명령행 인자로 무엇이든 할 수 있습니다. `action` 키워드 인자는 명령행 인자의 처리 방법을 지정합니다. 제공되는 액션은 다음과 같습니다:

- `'store'` - 이것은 단순히 인자의 값을 저장합니다. 이것이 기본 액션입니다.
- `'store_const'` - 이것은 [const](#const) 키워드 인자로 지정된 값을 저장합니다. [const](#const) 키워드 인자의 기본값은 `None`임에 유의하세요. `'store_const'` 액션은 어떤 종류의 플래그를 지정하는 선택적 인자와 함께 가장 흔하게 사용됩니다. 예를 들면:

  ```python
  >>> parser = argparse.ArgumentParser()
  >>> parser.add_argument('--foo', action='store_const', const=42)
  >>> parser.parse_args(['--foo'])
  Namespace(foo=42)
  ```
- `'store_true'`와 `'store_false'` - 이것들은 `'store_const'`의 특수한 경우로, 각각 값 `True`와 `False`를 저장하며 기본값은 `False`와 `True`입니다:

  ```python
  >>> parser = argparse.ArgumentParser()
  >>> parser.add_argument('--foo', action='store_true')
  >>> parser.add_argument('--bar', action='store_false')
  >>> parser.add_argument('--baz', action='store_false')
  >>> parser.parse_args('--foo --bar'.split())
  Namespace(foo=True, bar=False, baz=True)
  ```

  이러한 기본값은 옵션이 없을 때 적용됩니다. [default](#default)나 [argument_default](#argument-default)로 재정의할 수 있습니다.
- `'append'` - 이것은 각 인자 값을 리스트에 추가합니다. 옵션을 여러 번 지정할 수 있도록 하는 데 유용합니다. 기본값이 비어 있지 않은 리스트이면, 구문 분석된 값은 기본 리스트의 요소들로 시작하고 명령줄의 값들은 그 기본값 뒤에 추가됩니다. 사용 예:

  ```python
  >>> parser = argparse.ArgumentParser()
  >>> parser.add_argument('--foo', action='append', default=['0'])
  >>> parser.parse_args('--foo 1 --foo 2'.split())
  Namespace(foo=['0', '1', '2'])
  ```
- `'append_const'` - 이것은 [const](#const) 키워드 인자로 지정된 값을 리스트에 추가합니다. [const](#const) 키워드 인자의 기본값은 `None`임에 유의하세요. `'append_const'` 액션은 일반적으로 여러 인자가 같은 리스트에 상수를 저장해야 할 때 유용합니다. 예를 들면:

  ```python
  >>> parser = argparse.ArgumentParser()
  >>> parser.add_argument('--str', dest='types', action='append_const', const=str)
  >>> parser.add_argument('--int', dest='types', action='append_const', const=int)
  >>> parser.parse_args('--str --int'.split())
  Namespace(types=[<class 'str'>, <class 'int'>])
  ```
- `'extend'` - 이것은 여러 값을 갖는 인자의 각 항목을 리스트에 추가합니다. `'extend'` 액션은 일반적으로 [nargs](#nargs) 키워드 인자의 값 `'+'`나 `'*'`와 함께 사용됩니다. [nargs](#nargs)가 `None`(기본값)이거나 `'?'`이면, 인자 문자열의 각 문자가 리스트에 추가됨에 유의하세요. 사용 예:

  ```python
  >>> parser = argparse.ArgumentParser()
  >>> parser.add_argument("--foo", action="extend", nargs="+", type=str)
  >>> parser.parse_args(["--foo", "f1", "--foo", "f2", "f3", "f4"])
  Namespace(foo=['f1', 'f2', 'f3', 'f4'])
  ```

  버전 3.8에 추가.
- `'count'` - 이것은 인자가 나타난 횟수를 셉니다. 예를 들어, 상세도 수준을 높이는 데 유용합니다:

  ```python
  >>> parser = argparse.ArgumentParser()
  >>> parser.add_argument('--verbose', '-v', action='count', default=0)
  >>> parser.parse_args(['-vvv'])
  Namespace(verbose=3)
  ```

  명시적으로 설정하지 않으면 *default*는 `None`이 됩니다. 기본값이 0이 아닌 숫자이면, 횟수는 0이 아니라 그 숫자부터 시작합니다.
- `'help'` - 현재 파서의 모든 옵션에 대한 완전한 도움말 메시지를 출력하고 종료합니다. 기본적으로 help 액션은 자동으로 파서에 추가됩니다. 출력이 만들어지는 방법에 대한 자세한 내용은 [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser") 를 보세요.
- `'version'` - [`add_argument()`](#argparse.ArgumentParser.add_argument "argparse.ArgumentParser.add_argument") 호출에서 `version=` 키워드 인자를 기대하고, 호출되면 버전 정보를 출력하고 종료합니다:

  ```python
  >>> import argparse
  >>> parser = argparse.ArgumentParser(prog='PROG')
  >>> parser.add_argument('--version', action='version', version='%(prog)s 2.0')
  >>> parser.parse_args(['--version'])
  PROG 2.0
  ```

[`Action`](#argparse.Action "argparse.Action") 서브 클래스(예를 들어 [`BooleanOptionalAction`](#argparse.BooleanOptionalAction "argparse.BooleanOptionalAction"))나 같은 인터페이스를 구현하는 다른 객체를 전달하여 임의의 액션을 지정할 수도 있습니다. 명령줄 인자를 소비하는 액션(예를 들어 `'store'`, `'append'`, `'extend'` 또는 0이 아닌 `nargs`를 가진 사용자 정의 액션)만 위치 인자와 함께 사용할 수 있습니다.

사용자 정의 액션을 만드는 권장 방법은 [`Action`](#argparse.Action "argparse.Action")을 확장하고, `__call__()` 메서드를 재정의하며 선택적으로 `__init__()`과 `format_usage()` 메서드를 재정의하는 것입니다. [`register()`](#argparse.ArgumentParser.register "argparse.ArgumentParser.register") 메서드를 사용하여 사용자 정의 액션을 등록하고 등록된 이름으로 참조할 수도 있습니다.

사용자 정의 액션의 예:

```python
>>> class FooAction(argparse.Action):
...     def __init__(self, option_strings, dest, nargs=None, **kwargs):
...         if nargs is not None:
...             raise ValueError("nargs not allowed")
...         super().__init__(option_strings, dest, **kwargs)
...     def __call__(self, parser, namespace, values, option_string=None):
...         print('%r %r %r' % (namespace, values, option_string))
...         setattr(namespace, self.dest, values)
...
>>> parser = argparse.ArgumentParser()
>>> parser.add_argument('--foo', action=FooAction)
>>> parser.add_argument('bar', action=FooAction)
>>> args = parser.parse_args('1 --foo 2'.split())
Namespace(bar=None, foo=None) '1' None
Namespace(bar='1', foo=None) '2' '--foo'
>>> args
Namespace(bar='1', foo='2')
```

자세한 내용은 [`Action`](#argparse.Action "argparse.Action") 을 참조하십시오.

### `nargs`

[`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser") 객체는 보통 하나의 명령줄 인자를 수행할 하나의 액션과 연결합니다. `nargs` 키워드 인자는 다른 수의 명령줄 인자를 하나의 액션과 연결합니다. [모호한 인자 지정하기](../howto/argparse.md#specifying-ambiguous-arguments)도 참조하세요. 지원되는 값은 다음과 같습니다:

- `N` (정수). 명령행에서 `N` 개의 인자를 함께 모아서 리스트에 넣습니다. 예를 들면:

  ```python
  >>> parser = argparse.ArgumentParser()
  >>> parser.add_argument('--foo', nargs=2)
  >>> parser.add_argument('bar', nargs=1)
  >>> parser.parse_args('c --foo a b'.split())
  Namespace(bar=['c'], foo=['a', 'b'])
  ```

  `nargs=1` 은 하나의 항목을 갖는 리스트를 생성합니다. 이는 항목 그대로 생성되는 기본값과 다릅니다.

- `'?'`. 가능하다면 한 인자가 명령행에서 소비되고 단일 항목으로 생성됩니다. 명령행 인자가 없으면 [default](#default) 의 값이 생성됩니다. 선택 인자의 경우 추가적인 경우가 있습니다 - 옵션 문자열은 있지만, 명령행 인자가 따라붙지 않는 경우입니다. 이 경우 [const](#const) 의 값이 생성됩니다. 이것을 보여주기 위해 몇 가지 예를 듭니다:

  ```python
  >>> parser = argparse.ArgumentParser()
  >>> parser.add_argument('--foo', nargs='?', const='c', default='d')
  >>> parser.add_argument('bar', nargs='?', default='d')
  >>> parser.parse_args(['XX', '--foo', 'YY'])
  Namespace(bar='XX', foo='YY')
  >>> parser.parse_args(['XX', '--foo'])
  Namespace(bar='XX', foo='c')
  >>> parser.parse_args([])
  Namespace(bar='d', foo='d')
  ```

  `nargs='?'` 의 흔한 사용법 중 하나는 선택적 입출력 파일을 허용하는 것입니다:

  ```python
  >>> parser = argparse.ArgumentParser()
  >>> parser.add_argument('infile', nargs='?')
  >>> parser.add_argument('outfile', nargs='?')
  >>> parser.parse_args(['input.txt', 'output.txt'])
  Namespace(infile='input.txt', outfile='output.txt')
  >>> parser.parse_args(['input.txt'])
  Namespace(infile='input.txt', outfile=None)
  >>> parser.parse_args([])
  Namespace(infile=None, outfile=None)
  ```

- `'*'`. 모든 명령행 인자를 리스트로 수집합니다. 일반적으로 두 개 이상의 위치 인자에 대해 `nargs='*'` 를 사용하는 것은 별로 의미가 없지만, `nargs='*'` 를 갖는 여러 개의 선택 인자는 가능합니다. 예를 들면:

  ```python
  >>> parser = argparse.ArgumentParser()
  >>> parser.add_argument('--foo', nargs='*')
  >>> parser.add_argument('--bar', nargs='*')
  >>> parser.add_argument('baz', nargs='*')
  >>> parser.parse_args('a b --foo x y --bar 1 2'.split())
  Namespace(bar=['1', '2'], baz=['a', 'b'], foo=['x', 'y'])
  ```

- `'+'`. `'*'`와 마찬가지로, 존재하는 모든 명령줄 인자를 리스트로 모읍니다. 또한, 명령줄 인자가 적어도 하나 존재하지 않으면 에러 메시지가 생성됩니다. 예를 들면:

  ```python
  >>> parser = argparse.ArgumentParser(prog='PROG')
  >>> parser.add_argument('foo', nargs='+')
  >>> parser.parse_args(['a', 'b'])
  Namespace(foo=['a', 'b'])
  >>> parser.parse_args([])
  usage: PROG [-h] foo [foo ...]
  PROG: error: the following arguments are required: foo
  ```

- `argparse.REMAINDER`. 옵션처럼 보이는 문자열을 포함하여 나머지 명령줄 인자를 리스트로 모읍니다. 이는 인자를 다른 명령으로 전달하는 데 유용합니다. 흔한 패턴은 명령 이름 뒤에 오는 마지막 위치 인자로 사용하는 것이며, 바깥쪽 구문 분석기의 옵션은 그 명령 앞에 와야 합니다:

  ```python
  >>> parser = argparse.ArgumentParser()
  >>> parser.add_argument('--foo')
  >>> parser.add_argument('command')
  >>> parser.add_argument('args', nargs=argparse.REMAINDER)
  >>> parser.parse_args('--foo B cmd --foo C'.split())
  Namespace(foo='B', command='cmd', args=['--foo', 'C'])
  >>> parser.parse_args(['cmd'])
  Namespace(foo=None, command='cmd', args=[])
  ```

  나머지가 첫 번째 위치 인자이면, 앞에 오는 옵션은 여전히 정상적으로 구문 분석됩니다. 나머지는 첫 번째 위치 값이나 `--`에서 시작합니다. 서브 파서에서는, 하위 명령 이름이 부모 구문 분석기에 의해 이미 소비되었으므로 나머지를 시작하지 않습니다. 나머지가 소비한 모든 `--`는 유지됩니다:

  ```python
  >>> parser = argparse.ArgumentParser()
  >>> parser.add_argument('args', nargs=argparse.REMAINDER)
  >>> parser.parse_args(['--', '--foo', 'B'])
  Namespace(args=['--', '--foo', 'B'])
  ```

  선택적 인자의 경우, 옵션을 그 값과 분리하여 제공하세요:

  ```python
  >>> parser = argparse.ArgumentParser()
  >>> parser.add_argument('--forward', nargs=argparse.REMAINDER)
  >>> parser.parse_args('--forward --foo B --'.split())
  Namespace(forward=['--foo', 'B', '--'])
  >>> parser.parse_args(['--forward'])
  Namespace(forward=[])
  ```

  `--forward=value`처럼 붙여 쓴 값은 그 값만 제공하며, 뒤따르는 인자는 정상적으로 구문 분석됩니다.

  버전 3.15에서 변경: `nargs=argparse.REMAINDER`를 가진 선택적 인자는 `--`에서 멈추는 대신 `--`와 뒤따르는 인자를 소비합니다.

  기본 `'store'` 액션에서, 빈 위치 나머지는 [default](#default)를 무시하고 `[]`를 만듭니다. [choices](#choices) 제한은 나머지에 적용되지 않습니다.

`nargs` 키워드 인자가 제공되지 않으면, 소비되는 인자의 수는 [action](#action)에 의해 결정됩니다. 일반적으로 이는 하나의 명령줄 인자가 소비되고 (리스트가 아닌) 하나의 항목이 만들어짐을 뜻합니다. 명령줄 인자를 소비하지 않는 액션(예를 들어 `'store_const'`)은 `nargs=0`을 설정합니다.

### `const`

[`add_argument()`](#argparse.ArgumentParser.add_argument "argparse.ArgumentParser.add_argument") 의 `const` 인자는 명령행에서 읽지는 않지만 다양한 [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser") 액션에 필요한 상숫값을 저장하는 데 사용됩니다. 가장 흔한 두 가지 용도는 다음과 같습니다:

- [`add_argument()`](#argparse.ArgumentParser.add_argument "argparse.ArgumentParser.add_argument")가 `action='store_const'`나 `action='append_const'`로 호출될 때. 이 액션들은 [`parse_args()`](#argparse.ArgumentParser.parse_args "argparse.ArgumentParser.parse_args")가 반환하는 객체의 어트리뷰트 중 하나에 `const` 값을 추가합니다. 예는 [action](#action) 설명을 참조하세요. `const`가 `add_argument()`에 제공되지 않으면, 기본값 `None`을 받습니다.
- [`add_argument()`](#argparse.ArgumentParser.add_argument "argparse.ArgumentParser.add_argument")가 옵션 문자열(`-f`나 `--foo` 같은)과 `nargs='?'`로 호출될 때. 이것은 0개나 하나의 명령줄 인자가 뒤따를 수 있는 선택적 인자를 만듭니다. 명령줄을 구문 분석할 때, 옵션 문자열을 만났는데 뒤따르는 명령줄 인자가 없으면, `const`의 값이 사용됩니다. 예는 [nargs](#nargs) 설명을 참조하세요.

버전 3.11에서 변경: `action='append_const'`나 `action='store_const'`일 때를 포함하여, 기본적으로 `const=None`입니다.

### `default`

모든 선택적 인자와 일부 위치 인자는 명령줄에서 생략할 수 있습니다. [`add_argument()`](#argparse.ArgumentParser.add_argument "argparse.ArgumentParser.add_argument")의 `default` 키워드 인자는 명령줄 인자가 없을 때 어떤 값을 사용해야 하는지 지정합니다. 예를 들면:

```python
>>> parser = argparse.ArgumentParser()
>>> parser.add_argument('--foo', default=42)
>>> parser.parse_args(['--foo', '2'])
Namespace(foo='2')
>>> parser.parse_args([])
Namespace(foo=42)
```

`default`를 생략하면, [`add_argument()`](#argparse.ArgumentParser.add_argument "argparse.ArgumentParser.add_argument")는 이전에 [`set_defaults()`](#argparse.ArgumentParser.set_defaults "argparse.ArgumentParser.set_defaults")로 [dest](#dest)에 설정된 값을 사용하거나, 그렇지 않으면 `None`이 아닌 [argument_default](#argument-default)를 사용합니다. 둘 다 설정되지 않았으면, 액션 자체의 기본값이 사용됩니다.

대상 이름 공간에 이미 어트리뷰트가 설정되어 있으면, 액션 *default*는 그것을 덮어쓰지 않습니다:

```python
>>> parser = argparse.ArgumentParser()
>>> parser.add_argument('--foo', default=42)
>>> parser.parse_args([], namespace=argparse.Namespace(foo=101))
Namespace(foo=101)
```

`default` 값이 문자열이면, 파서는 마치 명령행 인자인 것처럼 파싱합니다. 특히, 파서는 [`Namespace`](#argparse.Namespace "argparse.Namespace") 반환 값에 어트리뷰트를 설정하기 전에, 제공된 모든 [type](#type) 변환 인자를 적용합니다. 그렇지 않은 경우, 파서는 값을 있는 그대로 사용합니다:

```python
>>> parser = argparse.ArgumentParser()
>>> parser.add_argument('--length', default='10', type=int)
>>> parser.add_argument('--width', default=10.5, type=int)
>>> parser.parse_args()
Namespace(length=10, width=10.5)
```

[nargs](#nargs) 가 `?` 또는 `*` 인 위치 인자의 경우, 명령행 인자가 없을 때 `default` 값이 사용됩니다:

```python
>>> parser = argparse.ArgumentParser()
>>> parser.add_argument('foo', nargs='?', default=42)
>>> parser.parse_args(['a'])
Namespace(foo='a')
>>> parser.parse_args([])
Namespace(foo=42)
```

`nargs='*'`는 제공된 모든 값을 리스트로 모으므로, 없는 위치 인자는 빈 리스트(`[]`)가 됩니다. `None`이 아닌 *default*만 이것을 재정의합니다 (따라서 `default=None`도 여전히 `[]`가 됩니다).

[required](#required) 인자의 경우, `default` 값은 무시됩니다. 예를 들어, 이것은 [nargs](#nargs) 값이 `?`나 `*`가 아닌 위치 인자나, `required=True`로 표시된 선택적 인자에 적용됩니다.

`default=argparse.SUPPRESS` 를 지정하면 명령행 인자가 없는 경우 어트리뷰트가 추가되지 않습니다:

```python
>>> parser = argparse.ArgumentParser()
>>> parser.add_argument('--foo', default=argparse.SUPPRESS)
>>> parser.parse_args([])
Namespace()
>>> parser.parse_args(['--foo', '1'])
Namespace(foo='1')
```

### `type`

기본적으로, 파서는 명령행 인자를 간단한 문자열로 읽습니다. 그러나 꽤 자주 명령행 문자열은 [`float`](../builtins/functions.md#float "float")나 [`int`](../builtins/functions.md#int "int")와 같은 다른 형으로 해석되어야 합니다. [`add_argument()`](#argparse.ArgumentParser.add_argument "argparse.ArgumentParser.add_argument") 의 `type` 키워드는 필요한 형 검사와 형 변환이 수행되도록 합니다.

[type](#type) 키워드가 [default](#default) 키워드와 함께 사용되면, 형 변환기는 기본값이 문자열일 때만 적용됩니다.

`type`에 대한 인자는 단일 문자열을 받아들이는 콜러블이거나 등록된 형의 이름일 수 있습니다 ([`register()`](#argparse.ArgumentParser.register "argparse.ArgumentParser.register")를 참조하세요). 함수가 [`ArgumentTypeError`](#argparse.ArgumentTypeError "argparse.ArgumentTypeError"), [`TypeError`](../builtins/exceptions.md#TypeError "TypeError") 또는 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시키면, 예외를 잡아서 보기 좋게 포맷된 에러 메시지를 표시합니다. 다른 예외 형은 처리되지 않습니다.

일반적인 내장형과 함수는 형 변환기로 사용될 수 있습니다:

```python
import argparse
import pathlib

parser = argparse.ArgumentParser()
parser.add_argument('count', type=int)
parser.add_argument('distance', type=float)
parser.add_argument('street', type=ascii)
parser.add_argument('code_point', type=ord)
parser.add_argument('datapath', type=pathlib.Path)
```

사용자 정의 함수도 사용할 수 있습니다:

```pycon
>>> def hyphenated(string):
...     return '-'.join([word[:4] for word in string.casefold().split()])
...
>>> parser = argparse.ArgumentParser()
>>> _ = parser.add_argument('short_title', type=hyphenated)
>>> parser.parse_args(['"The Tale of Two Cities"'])
Namespace(short_title='"the-tale-of-two-citi')
```

[`bool()`](../builtins/functions.md#bool "bool") 함수는 형 변환기로 권장되지 않습니다. 이 함수가 하는 일은 빈 문자열을 `False`로, 비어 있지 않은 문자열을 `True`로 변환하는 것뿐입니다. 이것은 보통 원하는 것이 아닙니다:

```python
>>> parser = argparse.ArgumentParser()
>>> _ = parser.add_argument('--verbose', type=bool)
>>> parser.parse_args(['--verbose', 'False'])
Namespace(verbose=True)
```

흔한 대안은 [`BooleanOptionalAction`](#argparse.BooleanOptionalAction "argparse.BooleanOptionalAction")이나 `action='store_true'`를 참조하세요.

일반적으로, `type` 키워드는 지원되는 세 가지 예외 중 하나만 발생할 수 있는 간단한 변환에만 사용해야 하는 편의 기능입니다. 더 흥미로운 에러 처리나 리소스 관리가 필요한 모든 작업은 인자가 구문 분석된 후에 수행되어야 합니다.

예를 들어, JSON이나 YAML 변환은 `type` 키워드로 제공할 수 있는 것보다 더 나은 보고가 필요한 복잡한 에러 사례를 갖습니다. [`JSONDecodeError`](json.md#json.JSONDecodeError "json.JSONDecodeError")는 제대로 포맷되지 않을 것이고 [`FileNotFoundError`](../builtins/exceptions.md#FileNotFoundError "FileNotFoundError") 예외는 전혀 처리되지 않을 것입니다.

[`FileType`](#argparse.FileType "argparse.FileType")조차도 `type` 키워드와 함께 사용하는 데 한계가 있습니다. 한 인자가 `FileType`을 사용하고 그 뒤의 인자가 실패하면, 에러가 보고되지만 파일은 자동으로 닫히지 않습니다. 이 경우, 구문 분석기가 실행된 후까지 기다린 다음 [`with`](../reference/compound_stmts.md#with) 문을 사용하여 파일을 관리하는 것이 더 좋습니다.

고정된 값 집합에 대해 단순히 확인하는 형 검사기의 경우, 대신 [choices](#choices) 키워드를 사용하는 것을 고려하십시오.

### `choices`

일부 명령줄 인자는 제한된 값 집합에서 선택되어야 합니다. 이는 [`add_argument()`](#argparse.ArgumentParser.add_argument "argparse.ArgumentParser.add_argument")에 시퀀스 객체를 *choices* 키워드 인자로 전달하여 처리할 수 있습니다. 명령줄을 구문 분석할 때 인자 값을 검사하고, 인자가 허용되는 값 중 하나가 아니면 에러 메시지를 표시합니다:

```python
>>> parser = argparse.ArgumentParser(prog='game.py')
>>> parser.add_argument('move', choices=['rock', 'paper', 'scissors'])
>>> parser.parse_args(['rock'])
Namespace(move='rock')
>>> parser.parse_args(['fire'])
usage: game.py [-h] {rock,paper,scissors}
game.py: error: argument move: invalid choice: 'fire' (choose from 'rock',
'paper', 'scissors')
```

모든 시퀀스를 *choices* 값으로 전달할 수 있으므로, [`list`](../builtins/stdtypes.md#list "list") 객체, [`tuple`](../builtins/stdtypes.md#tuple "tuple") 객체, 사용자 정의 시퀀스가 모두 지원됩니다.

[`enum.Enum`](enum.md#enum.Enum "enum.Enum")은 사용법, 도움말 및 에러 메시지에서 나타나는 방식을 제어하기 어렵기 때문에 사용하지 않는 것이 좋습니다.

*choices*는 [type](#type) 변환이 수행된 후에 검사되므로, *choices*의 객체는 지정된 [type](#type)과 일치해야 한다는 점에 유의하세요. 이 때문에 사용법, 도움말 또는 에러 메시지에서 *choices*가 낯설게 보일 수 있습니다.

*choices*를 사용자 친화적으로 유지하려면, 값을 변환하고 포맷하는 사용자 정의 형 래퍼를 고려하거나, [type](#type)을 생략하고 응용 프로그램 코드에서 변환을 처리하세요.

포맷된 선택지는 일반적으로 *dest*에서 파생되는 기본 *metavar*를 재정의합니다. 사용자는 *dest* 매개변수를 절대 보지 않기 때문에, 이것이 보통 원하는 것입니다. 이 표시가 바람직하지 않으면 (아마도 선택지가 많아서), 명시적인 [metavar](#metavar)를 지정하면 됩니다.

### `required`

일반적으로, `argparse` 모듈은 `-f`와 `--bar` 같은 플래그가 명령줄에서 항상 생략할 수 있는 *선택적* 인자를 나타낸다고 가정합니다. 옵션을 *필수*로 만들려면, [`add_argument()`](#argparse.ArgumentParser.add_argument "argparse.ArgumentParser.add_argument")의 `required=` 키워드 인자에 `True`를 지정할 수 있습니다:

```python
>>> parser = argparse.ArgumentParser()
>>> parser.add_argument('--foo', required=True)
>>> parser.parse_args(['--foo', 'BAR'])
Namespace(foo='BAR')
>>> parser.parse_args([])
usage: [-h] --foo FOO
: error: the following arguments are required: --foo
```

예에서 보듯이, 옵션이 `required` 로 표시되면, [`parse_args()`](#argparse.ArgumentParser.parse_args "argparse.ArgumentParser.parse_args") 는 그 옵션이 명령행에 없을 때 에러를 보고합니다.

참고

필수 옵션은 사용자가 *옵션* 이 *선택적* 일 것으로 기대하기 때문에 일반적으로 나쁜 형식으로 간주하므로 가능하면 피해야 합니다.

### `help`

`help` 값은 인자의 간단한 설명이 담긴 문자열입니다. 사용자가 (보통 명령줄에서 `-h`나 `--help`를 사용하여) 도움말을 요청하면, 이 `help` 설명이 각 인자와 함께 표시됩니다.

`help` 문자열은 프로그램 이름이나 인자 [default](#default) 와 같은 것들의 반복을 피하고자 다양한 포맷 지정자를 포함 할 수 있습니다. 사용할 수 있는 지정자는 프로그램 이름, `%(prog)s` 와 [`add_argument()`](#argparse.ArgumentParser.add_argument "argparse.ArgumentParser.add_argument") 의 대부분의 키워드 인자, `%(default)s`, `%(type)s` 등을 포함합니다.:

```python
>>> parser = argparse.ArgumentParser(prog='frobble')
>>> parser.add_argument('bar', nargs='?', type=int, default=42,
...                     help='the bar to %(prog)s (default: %(default)s)')
>>> parser.print_help()
usage: frobble [-h] [bar]

positional arguments:
 bar     the bar to frobble (default: 42)

options:
 -h, --help  show this help message and exit
```

도움말 문자열이 %-포매팅을 지원하기 때문에, 도움말 문자열에 리터럴 `%` 을 표시하려면, `%%` 로 이스케이프 처리해야 합니다.

`argparse`는 `help` 값을 `argparse.SUPPRESS`로 설정하여, 특정 옵션의 도움말 항목을 숨기는 것을 지원합니다:

```python
>>> parser = argparse.ArgumentParser(prog='frobble')
>>> parser.add_argument('--foo', help=argparse.SUPPRESS)
>>> parser.print_help()
usage: frobble [-h]

options:
  -h, --help  show this help message and exit
```

### `metavar`

[`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser")가 도움말 메시지를 생성할 때, 기대되는 각 인자를 지칭할 방법이 필요합니다. 기본적으로, `ArgumentParser` 객체는 [dest](#dest) 값을 각 객체의 “이름”으로 사용합니다. 기본적으로, 위치 인자 액션의 경우 [dest](#dest) 값이 직접 사용되고, 선택적 인자 액션의 경우 [dest](#dest) 값이 대문자로 바뀝니다. 따라서, `dest='bar'`인 단일 위치 인자는 `bar`로 지칭됩니다. 하나의 명령줄 인자가 뒤따라야 하는 단일 선택적 인자 `--foo`는 `FOO`로 지칭됩니다. 예:

```python
>>> parser = argparse.ArgumentParser()
>>> parser.add_argument('--foo')
>>> parser.add_argument('bar')
>>> parser.parse_args('X --foo Y'.split())
Namespace(bar='X', foo='Y')
>>> parser.print_help()
usage:  [-h] [--foo FOO] bar

positional arguments:
 bar

options:
 -h, --help  show this help message and exit
 --foo FOO
```

다른 이름은 `metavar` 로 지정할 수 있습니다:

```python
>>> parser = argparse.ArgumentParser()
>>> parser.add_argument('--foo', metavar='YYY')
>>> parser.add_argument('bar', metavar='XXX')
>>> parser.parse_args('X --foo Y'.split())
Namespace(bar='X', foo='Y')
>>> parser.print_help()
usage:  [-h] [--foo YYY] XXX

positional arguments:
 XXX

options:
 -h, --help  show this help message and exit
 --foo YYY
```

`metavar` 는 *표시되는* 이름 만 변경합니다 - [`parse_args()`](#argparse.ArgumentParser.parse_args "argparse.ArgumentParser.parse_args") 객체의 어트리뷰트 이름은 여전히 [dest](#dest) 값에 의해 결정됩니다.

`nargs` 값이 다르면 metavar 가 여러 번 사용될 수 있습니다. `metavar` 에 튜플을 제공하면 인자마다 다른 디스플레이가 지정됩니다:

```python
>>> parser = argparse.ArgumentParser(prog='PROG')
>>> parser.add_argument('-x', nargs=2)
>>> parser.add_argument('--foo', nargs=2, metavar=('bar', 'baz'))
>>> parser.print_help()
usage: PROG [-h] [-x X X] [--foo bar baz]

options:
 -h, --help     show this help message and exit
 -x X X
 --foo bar baz
```

### `dest`

대부분 [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser") 액션은 [`parse_args()`](#argparse.ArgumentParser.parse_args "argparse.ArgumentParser.parse_args") 에 의해 반환된 객체의 어트리뷰트로 어떤 값을 추가합니다. 이 어트리뷰트의 이름은 [`add_argument()`](#argparse.ArgumentParser.add_argument "argparse.ArgumentParser.add_argument") 의 `dest` 키워드 인자에 의해 결정됩니다. 위치 인자 액션의 경우, `dest` 는 일반적으로 `add_argument()` 에 첫 번째 인자로 제공됩니다.:

```python
>>> parser = argparse.ArgumentParser()
>>> parser.add_argument('bar')
>>> parser.parse_args(['XXX'])
Namespace(bar='XXX')
```

선택적 인자 액션의 경우, `dest`의 값은 보통 옵션 문자열에서 추론됩니다. [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser")는 첫 번째 이중 대시 긴 옵션 문자열을 취하고 앞의 `-` 문자들을 제거하여 `dest`의 값을 생성합니다. 이중 대시 긴 옵션 문자열이 제공되지 않았으면, `dest`는 첫 번째 단일 대시 긴 옵션 문자열에서 앞의 `-` 문자를 제거하여 파생됩니다. 긴 옵션 문자열이 제공되지 않았으면, `dest`는 첫 번째 짧은 옵션 문자열에서 앞의 `-` 문자를 제거하여 파생됩니다. 문자열이 유효한 어트리뷰트 이름이 되도록 내부의 모든 `-` 문자는 `_` 문자로 변환됩니다. 아래 예는 이 동작을 보여줍니다:

```python
>>> parser = argparse.ArgumentParser()
>>> parser.add_argument('-f', '--foo-bar', '--foo')
>>> parser.add_argument('-q', '-quz')
>>> parser.add_argument('-x', '-y')
>>> parser.parse_args('-f 1 -q 2 -x 3'.split())
Namespace(foo_bar='1', quz='2', x='3')
>>> parser.parse_args('--foo 1 -quz 2 -y 3'.split())
Namespace(foo_bar='1', quz='2', x='3')
```

`dest` 는 사용자 정의 어트리뷰트 이름을 지정할 수 있게 합니다:

```python
>>> parser = argparse.ArgumentParser()
>>> parser.add_argument('--foo', dest='bar')
>>> parser.parse_args('--foo XXX'.split())
Namespace(bar='XXX')
```

여러 인자가 같은 `dest`를 공유할 수 있습니다. 기본적으로, 명령줄에 주어진 그러한 인자 중 마지막 것의 값이 우선합니다. 대신 모든 인자의 값을 리스트로 모으려면 `action='append'`를 사용하세요. `dest` 이름이 아니라 충돌하는 *옵션 문자열*에 대해서는 [conflict_handler](#conflict-handler)를 참조하세요.

버전 3.15에서 변경: 이제 단일 대시 긴 옵션이 짧은 옵션보다 우선합니다.

### `deprecated`

프로젝트가 존속하는 동안, 일부 인자를 명령줄에서 제거해야 할 수 있습니다. 제거하기 전에, 인자가 폐지되었으며 제거될 것이라고 사용자에게 알려야 합니다. [`add_argument()`](#argparse.ArgumentParser.add_argument "argparse.ArgumentParser.add_argument")의 `deprecated` 키워드 인자는 기본값이 `False`이며, 인자가 폐지되었고 향후 제거될 것인지를 지정합니다. 인자의 경우, `deprecated`가 `True`이면 인자가 사용될 때 [`sys.stderr`](sys.md#sys.stderr "sys.stderr")에 경고가 인쇄됩니다:

```python
>>> import argparse
>>> parser = argparse.ArgumentParser(prog='snake.py')
>>> parser.add_argument('--legs', default=0, type=int, deprecated=True)
>>> parser.parse_args([])
Namespace(legs=0)
>>> parser.parse_args(['--legs', '4'])
snake.py: warning: option '--legs' is deprecated
Namespace(legs=4)
```

버전 3.13에 추가.

### Action 클래스

`Action` 클래스는 Action API를 구현하는데, 이는 명령줄의 인자를 처리하는 콜러블을 반환하는 콜러블입니다. 이 API를 따르는 모든 객체는 [`add_argument()`](#argparse.ArgumentParser.add_argument "argparse.ArgumentParser.add_argument")의 `action` 매개변수로 전달될 수 있습니다.

**class argparse.Action(*option_strings*, *dest*, *nargs=None*, *const=None*, *default=None*, *type=None*, *choices=None*, *required=False*, *help=None*, *metavar=None*)**
  `Action` 객체는 명령줄의 하나 이상의 문자열에서 단일 인자를 구문 분석하는 데 필요한 정보를 나타내기 위해 [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser")가 사용합니다. `Action` 클래스는 두 개의 위치 인자와, `action` 자체를 제외하고 [`ArgumentParser.add_argument()`](#argparse.ArgumentParser.add_argument "argparse.ArgumentParser.add_argument")에 전달된 모든 키워드 인자를 받아들여야 합니다.

  `Action`의 인스턴스(또는 `action` 매개변수로 전달된 콜러블의 반환 값)에는 `dest`, `option_strings`, `default`, `type`, `required`, `help` 등의 어트리뷰트가 정의되어 있어야 합니다. 이러한 어트리뷰트가 정의되도록 하는 가장 쉬운 방법은 `Action.__init__()`을 호출하는 것입니다.

  **__call__(*parser*, *namespace*, *values*, *option_string=None*)**
    `Action` 인스턴스는 콜러블이어야 하므로, 서브 클래스는 다음 네 개의 매개변수를 받아들이는 `__call__()` 메서드를 재정의해야 합니다:

    - *parser* - 이 액션을 포함하는 [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser") 객체.
    - *namespace* - [`parse_args()`](#argparse.ArgumentParser.parse_args "argparse.ArgumentParser.parse_args")가 반환할 [`Namespace`](#argparse.Namespace "argparse.Namespace") 객체. 대부분의 액션은 [`setattr()`](../builtins/functions.md#setattr "setattr")을 사용하여 이 객체에 어트리뷰트를 추가합니다.
    - *values* - 형 변환이 적용된, 연결된 명령줄 인자. 형 변환은 [`add_argument()`](#argparse.ArgumentParser.add_argument "argparse.ArgumentParser.add_argument")의 [type](#type) 키워드 인자로 지정합니다.
    - *option_string* - 이 액션을 호출하는 데 사용된 옵션 문자열. `option_string` 인자는 선택적이며, 액션이 위치 인자와 연결되어 있으면 없습니다.

    `__call__()` 메서드는 임의의 작업을 수행할 수 있지만, 일반적으로 `dest`와 `values`를 기반으로 `namespace`에 어트리뷰트를 설정합니다.

  **format_usage()**
    `Action` 서브 클래스는 인자를 받지 않고 프로그램의 사용법을 인쇄할 때 사용될 문자열을 반환하는 `format_usage()` 메서드를 정의할 수 있습니다. 그러한 메서드가 제공되지 않으면, 적절한 기본값이 사용됩니다.

**class argparse.BooleanOptionalAction**
  긍정 옵션과 부정 옵션이 있는 불리언 플래그를 처리하기 위한 [`Action`](#argparse.Action "argparse.Action")의 서브 클래스입니다. `--foo`와 같은 단일 인자를 추가하면 `--foo`와 `--no-foo` 옵션이 모두 자동으로 만들어지며, 각각 `True`와 `False`를 저장합니다:

  ```python
  >>> import argparse
  >>> parser = argparse.ArgumentParser()
  >>> parser.add_argument('--foo', action=argparse.BooleanOptionalAction)
  >>> parser.parse_args(['--no-foo'])
  Namespace(foo=False)
  ```

  단일 대시 긴 옵션도 지원됩니다. 예를 들어, 긍정 옵션 `-foo`에 대해 부정 옵션 `-nofoo`가 자동으로 추가됩니다. 그러나 `-f`와 같은 짧은 옵션에 대해서는 추가 옵션이 추가되지 않습니다.

  버전 3.9에 추가.

  버전 3.15에서 변경: 단일 대시 옵션에 대한 지원이 추가되었습니다.

  대체 [prefix_chars](#prefix-chars)에 대한 지원이 추가되었습니다.

## parse_args() 메서드

**ArgumentParser.parse_args(*args=None*, *namespace=None*)**
  인자 문자열을 객체로 변환하고 namespace의 어트리뷰트로 설정합니다. 값들이 설정된 namespace를 돌려줍니다.

  이전의 [`add_argument()`](#argparse.ArgumentParser.add_argument "argparse.ArgumentParser.add_argument") 호출은 어떤 객체가 만들어지고 어떻게 대입되는지를 정확히 결정합니다. 자세한 내용은 `add_argument()`의 설명서를 참조하세요.

  - [args](#args) - 구문 분석할 문자열 리스트. 기본값은 [`sys.argv`](sys.md#sys.argv "sys.argv") 에서 취합니다.
  - [namespace](#namespace) - 어트리뷰트가 대입될 객체. 기본값은 새로 만들어지는 빈 [`Namespace`](#argparse.Namespace "argparse.Namespace") 객체입니다.

### 옵션값 문법

[`parse_args()`](#argparse.ArgumentParser.parse_args "argparse.ArgumentParser.parse_args") 메서드는 (취할 것이 있다면) 옵션의 값을 지정하는 몇 가지 방법을 지원합니다. 가장 단순한 경우, 옵션과 그 값은 두 개의 독립적인 인자로 전달됩니다:

```python
>>> parser = argparse.ArgumentParser(prog='PROG')
>>> parser.add_argument('-x')
>>> parser.add_argument('--foo')
>>> parser.parse_args(['-x', 'X'])
Namespace(foo=None, x='X')
>>> parser.parse_args(['--foo', 'FOO'])
Namespace(foo='FOO', x=None)
```

긴 옵션(단일 문자보다 긴 이름을 가진 옵션)의 경우, 옵션과 값을 `=` 로 구분하여 단일 명령행 인자로 전달할 수도 있습니다:

```python
>>> parser.parse_args(['--foo=FOO'])
Namespace(foo='FOO', x=None)
```

짧은 옵션(한 문자 길이의 옵션)의 경우, 옵션과 해당 값을 이어붙일 수 있습니다:

```python
>>> parser.parse_args(['-xX'])
Namespace(foo=None, x='X')
```

여러 개의 짧은 옵션은 마지막 옵션만 값을 요구하는 한 (또는 그들 중 아무것도 값을 요구하지 않거나), 하나의 `-` 접두어를 사용하여 함께 결합 할 수 있습니다:

```python
>>> parser = argparse.ArgumentParser(prog='PROG')
>>> parser.add_argument('-x', action='store_true')
>>> parser.add_argument('-y', action='store_true')
>>> parser.add_argument('-z')
>>> parser.parse_args(['-xyzZ'])
Namespace(x=True, y=True, z='Z')
```

### 잘못된 인자

명령행을 파싱할 때, [`parse_args()`](#argparse.ArgumentParser.parse_args "argparse.ArgumentParser.parse_args") 는 모호한 옵션, 유효하지 않은 형, 유효하지 않은 옵션, 잘못된 위치 인자의 수 등을 포함한 다양한 에러를 검사합니다. 이런 에러가 발생하면, 사용 메시지와 함께 에러를 인쇄합니다:

```python
>>> parser = argparse.ArgumentParser(prog='PROG')
>>> parser.add_argument('--foo', type=int)
>>> parser.add_argument('bar', nargs='?')

>>> # invalid type
>>> parser.parse_args(['--foo', 'spam'])
usage: PROG [-h] [--foo FOO] [bar]
PROG: error: argument --foo: invalid int value: 'spam'

>>> # invalid option
>>> parser.parse_args(['--bar'])
usage: PROG [-h] [--foo FOO] [bar]
PROG: error: unrecognized arguments: --bar

>>> # wrong number of arguments
>>> parser.parse_args(['spam', 'badger'])
usage: PROG [-h] [--foo FOO] [bar]
PROG: error: unrecognized arguments: badger
```

### `-` 를 포함하는 인자들

[`parse_args()`](#argparse.ArgumentParser.parse_args "argparse.ArgumentParser.parse_args") 메서드는 사용자가 분명히 실수했을 때마다 에러를 주려고 하지만, 어떤 상황은 본질에서 모호합니다. 예를 들어, 명령행 인자 `-1` 은 옵션을 지정하려는 시도이거나 위치 인자를 제공하려는 시도일 수 있습니다. `parse_args()` 메서드는 이럴 때 신중합니다: 위치 인자는 음수처럼 보이고 파서에 음수처럼 보이는 옵션이 없을 때만 `-` 로 시작할 수 있습니다:

```python
>>> parser = argparse.ArgumentParser(prog='PROG')
>>> parser.add_argument('-x')
>>> parser.add_argument('foo', nargs='?')

>>> # no negative number options, so -1 is a positional argument
>>> parser.parse_args(['-x', '-1'])
Namespace(foo=None, x='-1')

>>> # no negative number options, so -1 and -5 are positional arguments
>>> parser.parse_args(['-x', '-1', '-5'])
Namespace(foo='-5', x='-1')

>>> parser = argparse.ArgumentParser(prog='PROG')
>>> parser.add_argument('-1', dest='one')
>>> parser.add_argument('foo', nargs='?')

>>> # negative number options present, so -1 is an option
>>> parser.parse_args(['-1', 'X'])
Namespace(foo=None, one='X')

>>> # negative number options present, so -2 is an option
>>> parser.parse_args(['-2'])
usage: PROG [-h] [-1 ONE] [foo]
PROG: error: unrecognized arguments: -2

>>> # negative number options present, so both -1s are options
>>> parser.parse_args(['-1', '-1'])
usage: PROG [-h] [-1 ONE] [foo]
PROG: error: argument -1: expected one argument
```

`-` 로 시작해야 하고, 음수처럼 보이지 않는 위치 인자가 있는 경우, [`parse_args()`](#argparse.ArgumentParser.parse_args "argparse.ArgumentParser.parse_args") 에 다음과 같은 의사 인자 `'--'` 를 삽입 할 수 있습니다. 그 이후의 모든 것은 위치 인자입니다:

```python
>>> parser.parse_args(['--', '-f'])
Namespace(foo='-f', one=None)
```

자세한 내용은 [모호한 인자에 대한 argparse howto](../howto/argparse.md#specifying-ambiguous-arguments)도 참조하세요.

버전 3.14에서 변경: 음수 일치가 과학적 표기법의 숫자(`-2.5e-6`), 밑줄이 포함된 숫자(`-1_234.5`), 복소수(`-1.2e-3j`)를 포함하도록 확장되었습니다.

### 인자 약어 (접두사 일치)

[`parse_args()`](#argparse.ArgumentParser.parse_args "argparse.ArgumentParser.parse_args") 메서드는 [기본적으로](#allow-abbrev) 약어가 모호하지 않으면 (접두사가 오직 하나의 옵션과 일치합니다) 긴 옵션을 접두사로 축약 할 수 있도록 합니다:

```python
>>> parser = argparse.ArgumentParser(prog='PROG')
>>> parser.add_argument('-bacon')
>>> parser.add_argument('-badger')
>>> parser.parse_args('-bac MMM'.split())
Namespace(bacon='MMM', badger=None)
>>> parser.parse_args('-bad WOOD'.split())
Namespace(bacon=None, badger='WOOD')
>>> parser.parse_args('-ba BA'.split())
usage: PROG [-h] [-bacon BACON] [-badger BADGER]
PROG: error: ambiguous option: -ba could match -badger, -bacon
```

둘 이상의 옵션과 일치하는 인자는 에러를 일으킵니다. 이 기능은 [allow_abbrev](#allow-abbrev)를 `False` 로 설정함으로써 비활성화시킬 수 있습니다.

### `sys.argv` 너머

때때로 [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser")가 [`sys.argv`](sys.md#sys.argv "sys.argv")의 인자가 아닌 다른 인자를 구문 분석하도록 하는 것이 유용할 수 있습니다. 문자열 리스트를 [`parse_args()`](#argparse.ArgumentParser.parse_args "argparse.ArgumentParser.parse_args")에 전달하면 됩니다. 이것은 대화형 프롬프트에서 테스트할 때 유용합니다:

```python
>>> parser = argparse.ArgumentParser()
>>> parser.add_argument(
...     'integers', metavar='int', type=int, choices=range(10),
...     nargs='+', help='an integer in the range 0..9')
>>> parser.add_argument(
...     '--sum', dest='accumulate', action='store_const', const=sum,
...     default=max, help='sum the integers (default: find the max)')
>>> parser.parse_args(['1', '2', '3', '4'])
Namespace(accumulate=<built-in function max>, integers=[1, 2, 3, 4])
>>> parser.parse_args(['1', '2', '3', '4', '--sum'])
Namespace(accumulate=<built-in function sum>, integers=[1, 2, 3, 4])
```

### Namespace 객체

**class argparse.Namespace**
  [`parse_args()`](#argparse.ArgumentParser.parse_args "argparse.ArgumentParser.parse_args") 가 어트리뷰트를 저장하고 반환할 객체를 만드는 데 기본적으로 사용하는 간단한 클래스.

  이 클래스는 의도적으로 단순한데, 단지 가독성 있는 문자열 표현을 갖는 [`object`](../builtins/functions.md#object "object") 의 서브 클래스입니다. 어트리뷰트를 딕셔너리처럼 보기 원한다면, 표준 파이썬 관용구를 사용할 수 있습니다, [`vars()`](../builtins/functions.md#vars "vars"):

  ```python
  >>> parser = argparse.ArgumentParser()
  >>> parser.add_argument('--foo')
  >>> args = parser.parse_args(['--foo', 'BAR'])
  >>> vars(args)
  {'foo': 'BAR'}
  ```

  [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser") 가 새 [`Namespace`](#argparse.Namespace "argparse.Namespace") 객체가 아니라 이미 존재하는 객체에 어트리뷰트를 대입하는 것이 유용 할 수 있습니다. `namespace=` 키워드 인자를 지정하면 됩니다:

  ```python
  >>> class C:
  ...     pass
  ...
  >>> c = C()
  >>> parser = argparse.ArgumentParser()
  >>> parser.add_argument('--foo')
  >>> parser.parse_args(args=['--foo', 'BAR'], namespace=c)
  >>> c.foo
  'BAR'
  ```

## 기타 유틸리티

### 하위 명령

**ArgumentParser.add_subparsers(*[, *title*][, *description*][, *prog*][, *parser_class*][, *action*][, *dest*][, *required*][, *help*][, *metavar*])**
  많은 프로그램이 기능을 여러 하위 명령으로 나눕니다. 예를 들어, `svn` 프로그램은 `svn checkout`, `svn update`, `svn commit` 같은 하위 명령을 호출할 수 있습니다. 이런 식으로 기능을 나누는 것은 서로 다른 종류의 명령줄 인자를 요구하는 여러 가지 기능을 프로그램이 수행할 때 특히 좋은 생각일 수 있습니다. [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser")는 `add_subparsers()` 메서드로 이러한 하위 명령의 생성을 지원합니다. `add_subparsers()` 메서드는 보통 인자 없이 호출되며 특별한 액션 객체를 반환합니다. 이 객체에는 [`add_parser()`](#argparse._SubParsersAction.add_parser "argparse._SubParsersAction.add_parser")라는 하나의 메서드가 있는데, 명령 이름과 모든 `ArgumentParser` 생성자 인자를 받아서, 평소처럼 수정할 수 있는 `ArgumentParser` 객체를 반환합니다.

  매개 변수 설명:

  - *title* - 도움말 출력에서 서브 파서 그룹의 제목. description이 제공되면 기본적으로 “subcommands”이고, 그렇지 않으면 위치 인자의 제목을 사용합니다
  - *description* - 도움말 출력에서 서브 파서 그룹에 대한 설명, 기본적으로 `None`
  - *prog* - 하위 명령 도움말과 함께 표시될 사용법 정보, 기본적으로 프로그램의 이름과 서브 파서 인자 앞에 오는 모든 위치 인자
  - *parser_class* - 서브 파서 인스턴스를 만드는 데 사용될 클래스, 기본적으로 현재 구문 분석기의 클래스 (예를 들어 [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser"))
  - [action](#action) - 이 인자를 명령행에서 만날 때 수행 할 액션의 기본형
  - [dest](#dest) - 하위 명령 이름을 저장할 어트리뷰트의 이름. 기본적으로 `None`이며 값이 저장되지 않습니다
  - [required](#required) - 부속 명령이 꼭 제공되어야 하는지 아닌지, 기본값은 `False` (3.7에서 추가)
  - [help](#help) - 도움말 출력의 부속 파서 그룹 도움말, 기본적으로 `None`
  - [metavar](#metavar) - 도움말에서 사용 가능한 하위 명령을 표시하는 문자열. 기본적으로 `None`이며 하위 명령을 {cmd1, cmd2, ..} 형태로 표시합니다

  몇 가지 사용 예:

  ```python
  >>> # create the top-level parser
  >>> parser = argparse.ArgumentParser(prog='PROG')
  >>> parser.add_argument('--foo', action='store_true', help='foo help')
  >>> subparsers = parser.add_subparsers(help='subcommand help')
  >>>
  >>> # create the parser for the "a" command
  >>> parser_a = subparsers.add_parser('a', help='a help')
  >>> parser_a.add_argument('bar', type=int, help='bar help')
  >>>
  >>> # create the parser for the "b" command
  >>> parser_b = subparsers.add_parser('b', help='b help')
  >>> parser_b.add_argument('--baz', choices=('X', 'Y', 'Z'), help='baz help')
  >>>
  >>> # parse some argument lists
  >>> parser.parse_args(['a', '12'])
  Namespace(bar=12, foo=False)
  >>> parser.parse_args(['--foo', 'b', '--baz', 'Z'])
  Namespace(baz='Z', foo=True)
  ```

  [`parse_args()`](#argparse.ArgumentParser.parse_args "argparse.ArgumentParser.parse_args")가 반환하는 객체는 메인 구문 분석기와 명령줄에서 선택된 서브 파서의 어트리뷰트만 포함한다는 점에 유의하세요 (다른 서브 파서의 어트리뷰트는 포함하지 않습니다). 따라서 위의 예에서, `a` 명령이 지정되면 `foo`와 `bar` 어트리뷰트만 존재하고, `b` 명령이 지정되면 `foo`와 `baz` 어트리뷰트만 존재합니다.

  서브 파서가 부모 구문 분석기와 같은 `dest`를 가진 인자를 정의하면, 둘은 하나의 이름 공간 어트리뷰트를 공유하므로 부모의 값은 유지되지 않습니다. 둘 다 유지하려면 서로 다른 `dest` 값을 주어야 합니다.

  마찬가지로, 서브 파서에서 도움말 메시지를 요청하면, 그 특정 구문 분석기에 대한 도움말만 인쇄됩니다. 도움말 메시지에는 부모 구문 분석기나 형제 구문 분석기의 메시지가 포함되지 않습니다. (그러나, 위와 같이 [`add_parser()`](#argparse._SubParsersAction.add_parser "argparse._SubParsersAction.add_parser")에 `help=` 인자를 제공하여 각 서브 파서 명령에 대한 도움말 메시지를 줄 수 있습니다.)

  ```python
  >>> parser.parse_args(['--help'])
  usage: PROG [-h] [--foo] {a,b} ...

  positional arguments:
    {a,b}   subcommand help
      a     a help
      b     b help

  options:
    -h, --help  show this help message and exit
    --foo   foo help

  >>> parser.parse_args(['a', '--help'])
  usage: PROG a [-h] bar

  positional arguments:
    bar     bar help

  options:
    -h, --help  show this help message and exit

  >>> parser.parse_args(['b', '--help'])
  usage: PROG b [-h] [--baz {X,Y,Z}]

  options:
    -h, --help     show this help message and exit
    --baz {X,Y,Z}  baz help
  ```

  [`add_subparsers()`](#argparse.ArgumentParser.add_subparsers "argparse.ArgumentParser.add_subparsers") 메서드는 `title`과 `description` 키워드 인자도 지원합니다. 둘 중 하나가 있으면, 서브 파서의 명령은 도움말 출력에서 자신만의 그룹에 나타납니다. 예를 들면:

  ```python
  >>> parser = argparse.ArgumentParser()
  >>> subparsers = parser.add_subparsers(title='subcommands',
  ...                                    description='valid subcommands',
  ...                                    help='additional help')
  >>> subparsers.add_parser('foo')
  >>> subparsers.add_parser('bar')
  >>> parser.parse_args(['-h'])
  usage:  [-h] {foo,bar} ...

  options:
    -h, --help  show this help message and exit

  subcommands:
    valid subcommands

    {foo,bar}   additional help
  ```

  하위 명령을 처리하는 특히 효과적인 방법 하나는 [`add_subparsers()`](#argparse.ArgumentParser.add_subparsers "argparse.ArgumentParser.add_subparsers") 메서드의 사용을 [`set_defaults()`](#argparse.ArgumentParser.set_defaults "argparse.ArgumentParser.set_defaults") 호출과 결합하여, 각 서브 파서가 어떤 파이썬 함수를 실행해야 하는지 알게 하는 것입니다. 예를 들면:

  ```python
  >>> # subcommand functions
  >>> def foo(args):
  ...     print(args.x * args.y)
  ...
  >>> def bar(args):
  ...     print('((%s))' % args.z)
  ...
  >>> # create the top-level parser
  >>> parser = argparse.ArgumentParser()
  >>> subparsers = parser.add_subparsers(required=True)
  >>>
  >>> # create the parser for the "foo" command
  >>> parser_foo = subparsers.add_parser('foo')
  >>> parser_foo.add_argument('-x', type=int, default=1)
  >>> parser_foo.add_argument('y', type=float)
  >>> parser_foo.set_defaults(func=foo)
  >>>
  >>> # create the parser for the "bar" command
  >>> parser_bar = subparsers.add_parser('bar')
  >>> parser_bar.add_argument('z')
  >>> parser_bar.set_defaults(func=bar)
  >>>
  >>> # parse the args and call whatever function was selected
  >>> args = parser.parse_args('foo 1 -x 2'.split())
  >>> args.func(args)
  2.0
  >>>
  >>> # parse the args and call whatever function was selected
  >>> args = parser.parse_args('bar XYZYX'.split())
  >>> args.func(args)
  ((XYZYX))
  ```

  이렇게 하면, 인자 구문 분석이 완료된 후 적절한 함수를 호출하는 작업을 [`parse_args()`](#argparse.ArgumentParser.parse_args "argparse.ArgumentParser.parse_args")에 맡길 수 있습니다. 이처럼 함수를 액션과 연결하는 것이 일반적으로 각 서브 파서의 서로 다른 액션을 처리하는 가장 쉬운 방법입니다. 그러나, 호출된 서브 파서의 이름을 확인해야 한다면, [`add_subparsers()`](#argparse.ArgumentParser.add_subparsers "argparse.ArgumentParser.add_subparsers") 호출의 `dest` 키워드 인자를 사용하면 됩니다:

  ```python
  >>> parser = argparse.ArgumentParser()
  >>> subparsers = parser.add_subparsers(dest='subparser_name')
  >>> subparser1 = subparsers.add_parser('1')
  >>> subparser1.add_argument('-x')
  >>> subparser2 = subparsers.add_parser('2')
  >>> subparser2.add_argument('y')
  >>> parser.parse_args(['2', 'frobble'])
  Namespace(subparser_name='2', y='frobble')
  ```

  버전 3.7에서 변경: 새로운 *required* 키워드 전용 매개변수.

  버전 3.14에서 변경: 서브 파서의 *prog*는 더는 메인 구문 분석기의 사용자 정의 사용법 메시지에 영향을 받지 않습니다.

**_SubParsersAction.add_parser(*name*, *, *help=None*, *aliases=None*, *deprecated=False*, *kwargs*)**
  하위 명령 *name*을 위한 새 [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser") 객체를 만들어 반환합니다.

  *name* 인자는 하위 명령의 이름입니다.

  *help* 인자는 이 하위 명령에 대한 짧은 설명을 제공합니다.

  *aliases* 인자를 사용하면 이 하위 명령에 대한 대체 이름을 제공할 수 있습니다. 예를 들면:

  ```python
  >>> parser = argparse.ArgumentParser()
  >>> subparsers = parser.add_subparsers()
  >>> checkout = subparsers.add_parser('checkout', aliases=['co'])
  >>> checkout.add_argument('foo')
  >>> parser.parse_args(['co', 'bar'])
  Namespace(foo='bar')
  ```

  *deprecated* 인자가 `True`이면, 하위 명령을 폐지된 것으로 표시하고 사용될 때 경고를 냅니다. 예를 들면:

  ```python
  >>> parser = argparse.ArgumentParser(prog='chicken.py')
  >>> subparsers = parser.add_subparsers()
  >>> fly = subparsers.add_parser('fly', deprecated=True)
  >>> args = parser.parse_args(['fly'])
  chicken.py: warning: command 'fly' is deprecated
  Namespace()
  ```

  다른 모든 키워드 인자는 `ArgumentParser` 생성자에 직접 전달됩니다.

  버전 3.13에 추가: *deprecated* 매개변수가 추가되었습니다.

### FileType 객체

**class argparse.FileType(*mode='r'*, *bufsize=-1*, *encoding=None*, *errors=None*)**
  [`FileType`](#argparse.FileType "argparse.FileType") 팩토리는 [`ArgumentParser.add_argument()`](#argparse.ArgumentParser.add_argument "argparse.ArgumentParser.add_argument") 의 type 인자로 전달될 수 있는 객체를 만듭니다. type으로 `FileType` 객체를 사용하는 인자는 명령행 인자를 요청된 모드, 버퍼 크기, 인코딩 및 오류 처리의 파일로 엽니다 (자세한 내용은 [`open()`](../builtins/functions.md#open "open") 함수를 참조하세요):

  ```python
  >>> parser = argparse.ArgumentParser()
  >>> parser.add_argument('--raw', type=argparse.FileType('wb', 0))
  >>> parser.add_argument('out', type=argparse.FileType('w', encoding='UTF-8'))
  >>> parser.parse_args(['--raw', 'raw.dat', 'file.txt'])
  Namespace(out=<_io.TextIOWrapper name='file.txt' mode='w' encoding='UTF-8'>, raw=<_io.FileIO name='raw.dat' mode='wb'>)
  ```

  FileType 객체는 의사 인자 `'-'`를 이해하며, 이를 읽을 수 있는 [`FileType`](#argparse.FileType "argparse.FileType") 객체의 경우 [`sys.stdin`](sys.md#sys.stdin "sys.stdin")으로, 쓸 수 있는 `FileType` 객체의 경우 [`sys.stdout`](sys.md#sys.stdout "sys.stdout")으로 자동 변환합니다:

  ```python
  >>> parser = argparse.ArgumentParser()
  >>> parser.add_argument('infile', type=argparse.FileType('r'))
  >>> parser.parse_args(['-'])
  Namespace(infile=<_io.TextIOWrapper name='<stdin>' encoding='UTF-8'>)
  ```

  참고

  한 인자가 *FileType*을 사용하고 그 뒤의 인자가 실패하면, 에러가 보고되지만 파일은 자동으로 닫히지 않습니다. 이는 출력 파일을 망가뜨릴 수도 있습니다. 이 경우, 구문 분석기가 실행된 후까지 기다린 다음 [`with`](../reference/compound_stmts.md#with) 문을 사용하여 파일을 관리하는 것이 더 좋습니다.

  버전 3.4에서 변경: *encoding*과 *errors* 매개 변수를 추가했습니다.

  버전 3.14부터 폐지됨.

### 인자 그룹

**ArgumentParser.add_argument_group(*title=None*, *description=None*, *[, *argument_default*][, *conflict_handler*])**
  기본적으로, [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser")는 도움말 메시지를 표시할 때 명령줄 인자를 “positional arguments”와 “options”로 묶습니다. 이 기본 묶음보다 더 나은 개념적 묶음이 있으면, `add_argument_group()` 메서드를 사용하여 적절한 그룹을 만들 수 있습니다:

  ```python
  >>> parser = argparse.ArgumentParser(prog='PROG', add_help=False)
  >>> group = parser.add_argument_group('group')
  >>> group.add_argument('--foo', help='foo help')
  >>> group.add_argument('bar', help='bar help')
  >>> parser.print_help()
  usage: PROG [--foo FOO] bar

  group:
    bar    bar help
    --foo FOO  foo help
  ```

  [`add_argument_group()`](#argparse.ArgumentParser.add_argument_group "argparse.ArgumentParser.add_argument_group") 메서드는 일반 [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser")와 마찬가지로 [`add_argument()`](#argparse.ArgumentParser.add_argument "argparse.ArgumentParser.add_argument") 메서드를 가진 인자 그룹 객체를 반환합니다. 인자가 그룹에 추가되면, 구문 분석기는 일반 인자처럼 취급하지만, 도움말 메시지에서는 별도의 그룹에 인자를 표시합니다. `add_argument_group()` 메서드는 이 표시를 사용자 정의하는 데 사용할 수 있는 *title*과 *description* 인자를 받아들입니다:

  ```python
  >>> parser = argparse.ArgumentParser(prog='PROG', add_help=False)
  >>> group1 = parser.add_argument_group('group1', 'group1 description')
  >>> group1.add_argument('foo', help='foo help')
  >>> group2 = parser.add_argument_group('group2', 'group2 description')
  >>> group2.add_argument('--bar', help='bar help')
  >>> parser.print_help()
  usage: PROG [--bar BAR] foo

  group1:
    group1 description

    foo    foo help

  group2:
    group2 description

    --bar BAR  bar help
  ```

  선택적 키워드 전용 매개변수 [argument_default](#argument-default)와 [conflict_handler](#conflict-handler)를 사용하면 인자 그룹의 동작을 더 세밀하게 제어할 수 있습니다. 이 매개변수들은 [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser") 생성자에서와 같은 의미를 갖지만, 구문 분석기 전체가 아니라 인자 그룹에만 적용됩니다.

  사용자 정의 그룹에 없는 인자는 일반적인 “positional arguments” 및 “optional arguments” 섹션으로 들어갑니다.

  각 인자 그룹 내에서, 인자는 추가된 순서대로 도움말 출력에 표시됩니다.

  Deprecated since version 3.11, removed in version 3.14: 인자 그룹에서 [`add_argument_group()`](#argparse.ArgumentParser.add_argument_group "argparse.ArgumentParser.add_argument_group")을 호출하면 이제 예외가 발생합니다. 이러한 중첩은 지원된 적이 없고, 종종 올바르게 작동하지 않았으며, 상속을 통해 의도치 않게 노출되었습니다.

  버전 3.14부터 폐지됨: [`add_argument_group()`](#argparse.ArgumentParser.add_argument_group "argparse.ArgumentParser.add_argument_group")에 [prefix_chars](#prefix-chars)를 전달하는 것은 이제 폐지되었습니다.

### 상호 배제

**ArgumentParser.add_mutually_exclusive_group(*required=False*)**
  상호 배타적 그룹을 만듭니다. `argparse`는 상호 배타적 그룹의 인자 중 하나만 명령줄에 존재하도록 합니다:

  ```python
  >>> parser = argparse.ArgumentParser(prog='PROG')
  >>> group = parser.add_mutually_exclusive_group()
  >>> group.add_argument('--foo', action='store_true')
  >>> group.add_argument('--bar', action='store_false')
  >>> parser.parse_args(['--foo'])
  Namespace(bar=True, foo=True)
  >>> parser.parse_args(['--bar'])
  Namespace(bar=False, foo=False)
  >>> parser.parse_args(['--foo', '--bar'])
  usage: PROG [-h] [--foo | --bar]
  PROG: error: argument --bar: not allowed with argument --foo
  ```

  [`add_mutually_exclusive_group()`](#argparse.ArgumentParser.add_mutually_exclusive_group "argparse.ArgumentParser.add_mutually_exclusive_group") 메서드는 상호 배타적 인자 중 적어도 하나가 필요하다는 것을 나타내기 위한 *required* 인자도 받아들입니다:

  ```python
  >>> parser = argparse.ArgumentParser(prog='PROG')
  >>> group = parser.add_mutually_exclusive_group(required=True)
  >>> group.add_argument('--foo', action='store_true')
  >>> group.add_argument('--bar', action='store_false')
  >>> parser.parse_args([])
  usage: PROG [-h] (--foo | --bar)
  PROG: error: one of the arguments --foo --bar is required
  ```

  현재 상호 배타적 인자 그룹은 [`add_argument_group()`](#argparse.ArgumentParser.add_argument_group "argparse.ArgumentParser.add_argument_group")의 *title*과 *description* 인자를 지원하지 않는다는 점에 유의하세요. 그러나, 제목과 설명이 있는 인자 그룹에 상호 배타적 그룹을 추가할 수 있습니다. 예를 들면:

  ```python
  >>> parser = argparse.ArgumentParser(prog='PROG')
  >>> group = parser.add_argument_group('Group title', 'Group description')
  >>> exclusive_group = group.add_mutually_exclusive_group(required=True)
  >>> exclusive_group.add_argument('--foo', help='foo help')
  >>> exclusive_group.add_argument('--bar', help='bar help')
  >>> parser.print_help()
  usage: PROG [-h] (--foo FOO | --bar BAR)

  options:
    -h, --help  show this help message and exit

  Group title:
    Group description

    --foo FOO   foo help
    --bar BAR   bar help
  ```

  Deprecated since version 3.11, removed in version 3.14: 상호 배타적 그룹에서 [`add_argument_group()`](#argparse.ArgumentParser.add_argument_group "argparse.ArgumentParser.add_argument_group")이나 [`add_mutually_exclusive_group()`](#argparse.ArgumentParser.add_mutually_exclusive_group "argparse.ArgumentParser.add_mutually_exclusive_group")을 호출하면 이제 예외가 발생합니다. 이러한 중첩은 지원된 적이 없고, 종종 올바르게 작동하지 않았으며, 상속을 통해 의도치 않게 노출되었습니다.

### 파서 기본값

**ArgumentParser.set_defaults(*kwargs*)**
  대부분은, [`parse_args()`](#argparse.ArgumentParser.parse_args "argparse.ArgumentParser.parse_args") 에 의해 반환된 객체의 어트리뷰트는 명령행 인자와 인자 액션을 검사하여 완전히 결정됩니다. [`set_defaults()`](#argparse.ArgumentParser.set_defaults "argparse.ArgumentParser.set_defaults") 는 명령행을 검사하지 않고 결정되는 몇 가지 추가적인 어트리뷰트를 추가할 수 있도록 합니다:

  ```python
  >>> parser = argparse.ArgumentParser()
  >>> parser.add_argument('foo', type=int)
  >>> parser.set_defaults(bar=42, baz='badger')
  >>> parser.parse_args(['736'])
  Namespace(bar=42, baz='badger', foo=736)
  ```

  기본값은 [`set_defaults()`](#argparse.ArgumentParser.set_defaults "argparse.ArgumentParser.set_defaults")를 사용하여 구문 분석기 수준에서, [`add_argument()`](#argparse.ArgumentParser.add_argument "argparse.ArgumentParser.add_argument")를 사용하여 인자 수준에서 모두 설정할 수 있다는 점에 유의하세요. 같은 인자에 대해 둘 다 호출되면, 인자에 마지막으로 설정된 기본값이 사용됩니다:

  ```python
  >>> parser = argparse.ArgumentParser()
  >>> parser.add_argument('--foo', default='bar')
  >>> parser.set_defaults(foo='spam')
  >>> parser.parse_args([])
  Namespace(foo='spam')
  ```

  파서 수준의 기본값은 여러 파서로 작업 할 때 특히 유용 할 수 있습니다. 이 유형의 예제는 [`add_subparsers()`](#argparse.ArgumentParser.add_subparsers "argparse.ArgumentParser.add_subparsers") 메서드를 참조하십시오.

**ArgumentParser.get_default(*dest*)**
  [`add_argument()`](#argparse.ArgumentParser.add_argument "argparse.ArgumentParser.add_argument") 또는 [`set_defaults()`](#argparse.ArgumentParser.set_defaults "argparse.ArgumentParser.set_defaults") 에 의해 설정된 이름 공간 어트리뷰트의 기본값을 가져옵니다:

  ```python
  >>> parser = argparse.ArgumentParser()
  >>> parser.add_argument('--foo', default='badger')
  >>> parser.get_default('foo')
  'badger'
  ```

### 도움말 인쇄

대부분의 일반적인 응용 프로그램에서 [`parse_args()`](#argparse.ArgumentParser.parse_args "argparse.ArgumentParser.parse_args") 가 사용법이나 오류 메시지를 포매팅하고 인쇄하는 것을 담당합니다. 그러나 여러 가지 포매팅 방법이 제공됩니다:

**ArgumentParser.print_usage(*file=None*)**
  [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser") 가 어떻게 명령행에서 호출되어야 하는지에 대한 간단한 설명을 인쇄합니다. *file* 이 `None` 이면, [`sys.stdout`](sys.md#sys.stdout "sys.stdout") 이 가정됩니다.

**ArgumentParser.print_help(*file=None*)**
  프로그램 사용법과 [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser") 에 등록된 인자에 대한 정보를 포함하는 도움말 메시지를 출력합니다. *file* 이 `None` 이면, [`sys.stdout`](sys.md#sys.stdout "sys.stdout") 이 가정됩니다.

인쇄하는 대신 단순히 문자열을 반환하는, 이러한 메서드의 변형도 있습니다:

**ArgumentParser.format_usage()**
  [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser") 가 어떻게 명령행에서 호출되어야 하는지에 대한 간단한 설명을 담은 문자열을 반환합니다.

**ArgumentParser.format_help()**
  프로그램 사용법과 [`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser") 에 등록된 인자에 대한 정보를 포함하는 도움말 메시지를 담은 문자열을 반환합니다.

### 부분 파싱

**ArgumentParser.parse_known_args(*args=None*, *namespace=None*)**
  때때로 스크립트는 특정 명령줄 인자 집합만 처리하고, 인식하지 못한 인자는 다른 스크립트나 프로그램을 위해 남겨두어야 합니다. 이런 경우, [`parse_known_args()`](#argparse.ArgumentParser.parse_known_args "argparse.ArgumentParser.parse_known_args") 메서드가 유용할 수 있습니다.

  이 메서드는 [`parse_args()`](#argparse.ArgumentParser.parse_args "argparse.ArgumentParser.parse_args")와 비슷하게 작동하지만, 인식되지 않은 여분의 인자에 대해 에러를 발생시키지 않습니다. 대신, 알려진 인자를 구문 분석하고, 채워진 이름 공간과 인식되지 않은 인자들의 리스트를 담은 두 항목 튜플을 반환합니다.

  ```python
  >>> parser = argparse.ArgumentParser()
  >>> parser.add_argument('--foo', action='store_true')
  >>> parser.add_argument('bar')
  >>> parser.parse_known_args(['--foo', '--badger', 'BAR', 'spam'])
  (Namespace(bar='BAR', foo=True), ['--badger', 'spam'])
  ```

경고

[접두사 일치](#prefix-matching) 규칙이 [`parse_known_args()`](#argparse.ArgumentParser.parse_known_args "argparse.ArgumentParser.parse_known_args")에 적용됩니다. 구문 분석기는 알려진 옵션 중 하나의 접두사일 뿐인 옵션도, 나머지 인자 리스트에 남겨두는 대신 소비할 수 있습니다.

### 파일 파싱 사용자 정의

**ArgumentParser.convert_arg_line_to_args(*arg_line*)**
  파일에서 읽은 인자는 ([`ArgumentParser`](#argparse.ArgumentParser "argparse.ArgumentParser") 생성자의 *fromfile_prefix_chars* 키워드 인자를 참조하세요) 한 줄에 하나의 인자로 읽습니다. 이 동작을 변경하려면 [`convert_arg_line_to_args()`](#argparse.ArgumentParser.convert_arg_line_to_args "argparse.ArgumentParser.convert_arg_line_to_args") 를 재정의합니다.

  이 메서드는 하나의 인자 *arg_line* 를 받아들이는데, 인자 파일에서 읽어 들인 문자열입니다. 이 문자열에서 파싱된 인자 리스트를 반환합니다. 메서드는 인자 파일에서 읽어 들이는 대로 한 줄에 한 번씩 순서대로 호출됩니다.

  이 메서드의 재정의하는 유용한 경우는 스페이스로 분리된 각 단어를 인자로 처리하는 것입니다. 다음 예제는 이렇게 하는 방법을 보여줍니다:

  ```python
  class MyArgumentParser(argparse.ArgumentParser):
      def convert_arg_line_to_args(self, arg_line):
          return arg_line.split()
  ```

  이 재정의를 사용하면 스페이스로 구분된 각 단어가 별도의 인자가 되므로, 인자가 더는 스페이스를 포함할 수 없음에 유의하세요.

### 종료 메서드

**ArgumentParser.exit(*status=0*, *message=None*)**
  이 메서드는 지정된 *status*로 종료하여 프로그램을 끝내고, *message*가 주어지면 그 전에 [`sys.stderr`](sys.md#sys.stderr "sys.stderr")에 인쇄합니다. 사용자는 이 단계들을 다르게 처리하기 위해 이 메서드를 재정의할 수 있습니다:

  ```python
  class ErrorCatchingArgumentParser(argparse.ArgumentParser):
      def exit(self, status=0, message=None):
          if status:
              raise Exception(f'Exiting because of an error: {message}')
          exit(status)
  ```

**ArgumentParser.error(*message*)**
  이 메서드는 *message*를 포함하는 사용법 메시지를 [`sys.stderr`](sys.md#sys.stderr "sys.stderr")에 인쇄하고, 상태 코드 2로 프로그램을 종료합니다.

### 혼합 파싱

**ArgumentParser.parse_intermixed_args(*args=None*, *namespace=None*)**

**ArgumentParser.parse_known_intermixed_args(*args=None*, *namespace=None*)**
  많은 유닉스 명령은 사용자가 선택 인자와 위치 인자를 섞을 수 있도록 합니다. [`parse_intermixed_args()`](#argparse.ArgumentParser.parse_intermixed_args "argparse.ArgumentParser.parse_intermixed_args") 와 [`parse_known_intermixed_args()`](#argparse.ArgumentParser.parse_known_intermixed_args "argparse.ArgumentParser.parse_known_intermixed_args") 메서드는 이런 파싱 스타일을 지원합니다.

  이 구문 분석기들은 모든 `argparse` 기능을 지원하지는 않으며, 지원되지 않는 기능을 사용하면 예외를 발생시킵니다. 특히, 서브 파서, [nargs=argparse.REMAINDER](#argparse-remainder)를 가진 위치 인자, 선택적 인자와 위치 인자를 모두 포함하는 상호 배타적 그룹은 지원되지 않습니다.

  다음 예제는 [`parse_known_args()`](#argparse.ArgumentParser.parse_known_args "argparse.ArgumentParser.parse_known_args") 와 [`parse_intermixed_args()`](#argparse.ArgumentParser.parse_intermixed_args "argparse.ArgumentParser.parse_intermixed_args") 의 차이점을 보여줍니다: 전자는 여분의 인자로 `['2', '3']` 을 반환하는 반면, 후자는 모든 위치 인자를 `rest` 로 모읍니다.

  ```python
  >>> parser = argparse.ArgumentParser()
  >>> parser.add_argument('--foo')
  >>> parser.add_argument('cmd')
  >>> parser.add_argument('rest', nargs='*', type=int)
  >>> parser.parse_known_args('doit 1 --foo bar 2 3'.split())
  (Namespace(cmd='doit', foo='bar', rest=[1]), ['2', '3'])
  >>> parser.parse_intermixed_args('doit 1 --foo bar 2 3'.split())
  Namespace(cmd='doit', foo='bar', rest=[1, 2, 3])
  ```

  [`parse_known_intermixed_args()`](#argparse.ArgumentParser.parse_known_intermixed_args "argparse.ArgumentParser.parse_known_intermixed_args") 는 채워진 이름 공간과 잔여 인자 문자열의 리스트를 포함하는 두 항목 튜플을 반환합니다. [`parse_intermixed_args()`](#argparse.ArgumentParser.parse_intermixed_args "argparse.ArgumentParser.parse_intermixed_args") 는 파싱되지 않은 인자 문자열이 남아 있으면 에러를 발생시킵니다.

  버전 3.7에 추가.

### 사용자 정의 형이나 액션 등록하기

**ArgumentParser.register(*registry_name*, *value*, *object*)**
  때로는 더 사용자 친화적인 출력을 제공하기 위해 에러 메시지에 사용자 정의 문자열을 사용하는 것이 바람직합니다. 이런 경우, `register()`를 사용하여 사용자 정의 액션이나 형을 구문 분석기에 등록하고, 콜러블 이름 대신 등록된 이름으로 그 형을 참조할 수 있습니다.

  `register()` 메서드는 세 개의 인자를 받아들입니다. *registry_name*은 객체가 저장될 내부 레지스트리를 지정하고 (예를 들어, `action`, `type`), *value*는 객체가 등록될 키이며, object는 등록될 콜러블입니다.

  다음 예는 사용자 정의 형을 구문 분석기에 등록하는 방법을 보여줍니다:

  ```python
  >>> import argparse
  >>> parser = argparse.ArgumentParser()
  >>> parser.register('type', 'hexadecimal integer', lambda s: int(s, 16))
  >>> parser.add_argument('--foo', type='hexadecimal integer')
  _StoreAction(option_strings=['--foo'], dest='foo', nargs=None, const=None, default=None, type='hexadecimal integer', choices=None, required=False, help=None, metavar=None, deprecated=False)
  >>> parser.parse_args(['--foo', '0xFA'])
  Namespace(foo=250)
  >>> parser.parse_args(['--foo', '1.2'])
  usage: PROG [-h] [--foo FOO]
  PROG: error: argument --foo: invalid 'hexadecimal integer' value: '1.2'
  ```

## 예외

**exception argparse.ArgumentError**
  인자(선택적 또는 위치)를 만들거나 사용할 때 발생하는 에러.

  이 예외의 문자열 값은 메시지에 그것을 일으킨 인자에 대한 정보를 보탠 것입니다.

**exception argparse.ArgumentTypeError**
  명령줄 문자열을 형으로 변환하는 과정에서 문제가 생기면 발생합니다.

가이드 및 자습서

- [Argparse 자습서](../howto/argparse.md)
- [`optparse` 코드를 `argparse`로 마이그레이션하기](../howto/argparse-optparse.md)
