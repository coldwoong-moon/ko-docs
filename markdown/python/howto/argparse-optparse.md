<!-- 원문: https://docs.python.org/3.15/howto/argparse-optparse.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `optparse` 코드를 `argparse`로 마이그레이션하기

[`argparse`](../library/argparse.md#module-argparse "argparse: Command-line option and argument parsing library.") 모듈은 다음을 포함하여 [`optparse`](../library/optparse.md#module-optparse "optparse: Command-line option parsing library.") 모듈이 기본적으로 제공하지 않는 몇 가지 고수준 기능을 제공합니다:

- 위치 인자 처리.
- 부속 명령 지원.
- `+` 와 `/` 와 같은 다른 옵션 접두사 허용.
- 0개 이상 및 1개 이상 스타일의 인자 처리.
- 더욱 유익한 사용법 메시지 생성.
- 사용자 정의 `type` 과 `action` 을 위한 훨씬 간단한 인터페이스 제공.

원래, [`argparse`](../library/argparse.md#module-argparse "argparse: Command-line option and argument parsing library.") 모듈은 [`optparse`](../library/optparse.md#module-optparse "optparse: Command-line option parsing library.")와의 호환성을 유지하려고 했습니다. 그러나, (위치 인자 처리는 응용 프로그램 코드에 맡기면서) 선언적 명령 줄 옵션 처리를 지원하는 것과, 선언적 인터페이스에서 이름 있는 옵션과 위치 인자를 모두 지원하는 것 사이의 근본적인 설계 차이 때문에, API는 시간이 지나면서 `optparse`의 API에서 갈라졌습니다.

[인자 구문 분석 라이브러리 선택하기](../library/optparse.md#choosing-an-argument-parser)에 설명된 대로, 현재 [`optparse`](../library/optparse.md#module-optparse "optparse: Command-line option parsing library.")를 사용하고 있으며 작동 방식에 만족하는 응용 프로그램은 계속 `optparse`를 사용하면 됩니다.

마이그레이션을 고려하는 응용 프로그램 개발자는 마이그레이션이 바람직한지 결정하기 전에 그 절에 설명된 본질적인 동작 차이 목록도 검토해야 합니다.

[`optparse`](../library/optparse.md#module-optparse "optparse: Command-line option parsing library.")에서 [`argparse`](../library/argparse.md#module-argparse "argparse: Command-line option and argument parsing library.")로 마이그레이션하기로 선택한 응용 프로그램의 경우, 다음 제안이 도움이 될 것입니다:

- 모든 [`optparse.OptionParser.add_option()`](../library/optparse.md#optparse.OptionParser.add_option "optparse.OptionParser.add_option") 호출을 [`ArgumentParser.add_argument()`](../library/argparse.md#argparse.ArgumentParser.add_argument "argparse.ArgumentParser.add_argument") 호출로 대체하십시오.
- `(options, args) = parser.parse_args()` 를 `args = parser.parse_args()` 로 대체하고, 위치 인자에 대한 [`ArgumentParser.add_argument()`](../library/argparse.md#argparse.ArgumentParser.add_argument "argparse.ArgumentParser.add_argument") 호출을 추가하십시오. 이전에 `options` 라고 불렀던 것이 이제 [`argparse`](../library/argparse.md#module-argparse "argparse: Command-line option and argument parsing library.") 문맥에서 `args` 라는 것을 명심하십시오.
- [`optparse.OptionParser.disable_interspersed_args()`](../library/optparse.md#optparse.OptionParser.disable_interspersed_args "optparse.OptionParser.disable_interspersed_args") 를 [`parse_args()`](../library/argparse.md#argparse.ArgumentParser.parse_args "argparse.ArgumentParser.parse_args") 대신 [`parse_intermixed_args()`](../library/argparse.md#argparse.ArgumentParser.parse_intermixed_args "argparse.ArgumentParser.parse_intermixed_args") 를 사용하여 대체하십시오.
- 콜백 액션과 `callback_*` 키워드 인자를 `type` 또는 `action` 인자로 대체하십시오.
- `type` 키워드 인자를 위한 문자열 이름을 해당 type 객체(예를 들어, int, float, complex 등)로 대체하십시오.
- [`optparse.Values`](../library/optparse.md#optparse.Values "optparse.Values") 를 [`Namespace`](../library/argparse.md#argparse.Namespace "argparse.Namespace") 로, [`optparse.OptionError`](../library/optparse.md#optparse.OptionError "optparse.OptionError") 와 [`optparse.OptionValueError`](../library/optparse.md#optparse.OptionValueError "optparse.OptionValueError") 를 [`ArgumentError`](../library/argparse.md#argparse.ArgumentError "argparse.ArgumentError") 로 대체하십시오.
- `%default` 나 `%prog` 와 같은 묵시적인 인자를 포함하는 문자열을, 문자열 포맷에 딕셔너리를 사용하는 표준 파이썬 문법 대체하십시오, 즉 `%(default)s` 와 `%(prog)s`.
- OptionParser 생성자의 `version` 인자를 `parser.add_argument('--version', action='version', version='<the version>')` 호출로 대체하십시오.
