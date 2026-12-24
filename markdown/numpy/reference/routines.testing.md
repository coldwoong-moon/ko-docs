<!-- 원문: https://numpy.org/doc/stable/reference/routines.testing.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 테스트 지원

모든 numpy 테스트 스크립트를 위한 공통 테스트 지원입니다.

이 단일 모듈은 numpy 테스트를 위한 모든 공통 기능을 한곳에서 제공하여, [테스트 스크립트](../dev/development_environment.md#development-environment)가 이를 임포트하기만 하면 바로 동작할 수 있게 하는 것을 목표로 합니다. 배경 정보는 [테스트 지침](testing.md#testing-guidelines)를 참고하세요

## 단언(assert)

|  |  |
| --- | --- |
| [`assert_allclose`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.assert_allclose.html#numpy.testing.assert_allclose "(numpyref에서)")(actual, desired[, rtol, ...]) | 두 객체가 원하는 허용 오차 안에서 같지 않으면 AssertionError가 발생합니다. |
| [`assert_array_almost_equal_nulp`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.assert_array_almost_equal_nulp.html#numpy.testing.assert_array_almost_equal_nulp "(numpyref에서)")(x, y[, nulp]) | 두 배열을 그 간격에 상대적으로 비교합니다. |
| [`assert_array_max_ulp`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.assert_array_max_ulp.html#numpy.testing.assert_array_max_ulp "(numpyref에서)")(a, b[, maxulp, dtype]) | 배열의 모든 항목이 최하위 자리 단위(ULP)로 최대 N 단위까지만 다른지 확인합니다. |
| [`assert_array_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.assert_array_equal.html#numpy.testing.assert_array_equal "(numpyref에서)")(actual, desired[, ...]) | 두 array_like 객체가 같지 않으면 AssertionError가 발생합니다. |
| [`assert_array_less`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.assert_array_less.html#numpy.testing.assert_array_less "(numpyref에서)")(x, y[, err_msg, verbose, ...]) | 두 array_like 객체가 미만 관계로 순서 지어지지 않으면 AssertionError가 발생합니다. |
| [`assert_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.assert_equal.html#numpy.testing.assert_equal "(numpyref에서)")(actual, desired[, err_msg, ...]) | 두 객체가 같지 않으면 AssertionError가 발생합니다. |
| [`assert_raises`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.assert_raises.html#numpy.testing.assert_raises "(numpyref에서)")(assert_raises) | 인수 args와 키워드 인수 kwargs로 callable을 호출했을 때 exception_class 클래스의 예외가 발생하지 않으면 실패합니다. |
| [`assert_raises_regex`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.assert_raises_regex.html#numpy.testing.assert_raises_regex "(numpyref에서)")(exception_class, ...) | 인수 args와 키워드 인수 kwargs로 callable을 호출했을 때, 메시지가 expected_regexp와 일치하는 exception_class 클래스의 예외가 발생하지 않으면 실패합니다. |
| [`assert_warns`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.assert_warns.html#numpy.testing.assert_warns "(numpyref에서)")(warning_class, *args, **kwargs) | 주어진 콜러블이 지정한 경고를 발생시키지 않으면 실패합니다. |
| [`assert_no_warnings`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.assert_no_warnings.html#numpy.testing.assert_no_warnings "(numpyref에서)")(*args, **kwargs) | 주어진 콜러블이 경고를 하나라도 발생시키면 실패합니다. |
| [`assert_no_gc_cycles`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.assert_no_gc_cycles.html#numpy.testing.assert_no_gc_cycles "(numpyref에서)")(*args, **kwargs) | 주어진 콜러블이 참조 순환을 하나라도 만들면 실패합니다. |
| [`assert_string_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.assert_string_equal.html#numpy.testing.assert_string_equal "(numpyref에서)")(actual, desired) | 두 문자열이 같은지 검사합니다. |

## 단언(권장하지 않음)

더 일관된 부동소수점 비교를 위해 이 함수들 대신 *assert_allclose*, *assert_array_almost_equal_nulp*, *assert_array_max_ulp* 중 하나를 사용하는 것이 좋습니다.

|  |  |
| --- | --- |
| [`assert_`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.assert_.html#numpy.testing.assert_ "(numpyref에서)")(val[, msg]) | 릴리스 모드에서도 동작하는 단언입니다. |
| [`assert_almost_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.assert_almost_equal.html#numpy.testing.assert_almost_equal "(numpyref에서)")(actual, desired[, ...]) | 두 항목이 원하는 정밀도까지 같지 않으면 AssertionError가 발생합니다. |
| [`assert_approx_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.assert_approx_equal.html#numpy.testing.assert_approx_equal "(numpyref에서)")(actual, desired[, ...]) | 두 항목이 유효 숫자까지 같지 않으면 AssertionError가 발생합니다. |
| [`assert_array_almost_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.assert_array_almost_equal.html#numpy.testing.assert_array_almost_equal "(numpyref에서)")(actual, desired[, ...]) | 두 객체가 원하는 정밀도까지 같지 않으면 AssertionError가 발생합니다. |
| [`print_assert_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.print_assert_equal.html#numpy.testing.print_assert_equal "(numpyref에서)")(test_string, actual, desired) | 두 객체가 같은지 검사하고, 검사가 실패하면 오류 메시지를 출력합니다. |

## 데코레이터

|  |  |
| --- | --- |
| [`decorate_methods`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.decorate_methods.html#numpy.testing.decorate_methods "(numpyref에서)")(cls, decorator[, testmatch]) | 클래스에서 정규 표현식과 일치하는 모든 메서드에 데코레이터를 적용합니다. |

## 테스트 실행

|  |  |
| --- | --- |
| [`clear_and_catch_warnings`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.clear_and_catch_warnings.html#numpy.testing.clear_and_catch_warnings "(numpyref에서)")([record, modules]) | 경고를 잡기 위해 경고 레지스트리를 재설정하는 컨텍스트 관리자입니다 |
| [`measure`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.measure.html#numpy.testing.measure "(numpyref에서)")(code_str[, times, label]) | 호출자의 네임스페이스에서 코드를 실행하는 데 걸린 시간을 반환합니다. |
| [`rundocs`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.rundocs.html#numpy.testing.rundocs "(numpyref에서)")([filename, raise_on_error]) | 주어진 파일에서 찾은 doctest를 실행합니다. |
| [`suppress_warnings`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.suppress_warnings.html#numpy.testing.suppress_warnings "(numpyref에서)")([forwarding_rule, _warn]) | `warnings.catch_warnings`와 거의 같은 일을 하는 컨텍스트 관리자이자 데코레이터입니다. |

## 사용자 정의 배열 컨테이너 테스트하기([`numpy.testing.overrides`](#module-numpy.testing.overrides "numpy.testing.overrides"))

이 함수들은 `__array_ufunc__`/`__array_function__`을 사용하는 사용자 정의 배열 컨테이너 구현을 테스트할 때 유용할 수 있습니다.

|  |  |
| --- | --- |
| [`allows_array_function_override`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.overrides.allows_array_function_override.html#numpy.testing.overrides.allows_array_function_override "(numpyref에서)")(func) | Numpy 함수를 *__array_function__*을 통해 재정의할 수 있는지 판별합니다 |
| [`allows_array_ufunc_override`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.overrides.allows_array_ufunc_override.html#numpy.testing.overrides.allows_array_ufunc_override "(numpyref에서)")(func) | 함수를 *__array_ufunc__*를 통해 재정의할 수 있는지 판별합니다 |
| [`get_overridable_numpy_ufuncs`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.overrides.get_overridable_numpy_ufuncs.html#numpy.testing.overrides.get_overridable_numpy_ufuncs "(numpyref에서)")() | *__array_ufunc__*를 통해 재정의할 수 있는 모든 numpy ufunc를 나열합니다 |
| [`get_overridable_numpy_array_functions`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.overrides.get_overridable_numpy_array_functions.html#numpy.testing.overrides.get_overridable_numpy_array_functions "(numpyref에서)")() | *__array_function__*을 통해 재정의할 수 있는 모든 numpy 함수를 나열합니다 |

## 지침

- [테스트 지침](testing.md)
  - [소개](testing.md#introduction)
  - [NumPy 테스트하기](testing.md#testing-numpy)
    - [Python 내부에서 테스트 실행하기](testing.md#running-tests-from-inside-python)
    - [명령줄에서 테스트 실행하기](testing.md#running-tests-from-the-command-line)
    - [여러 스레드에서 테스트 실행하기](testing.md#running-tests-in-multiple-threads)
    - [doctest 실행하기](testing.md#running-doctests)
    - [테스트를 실행하는 다른 방법](testing.md#other-methods-of-running-tests)
  - [자체 테스트 작성하기](testing.md#writing-your-own-tests)
    - [테스트에서 C 코드 사용하기](testing.md#using-c-code-in-tests)
      - [`build_and_import_extension`](testing.md#numpy.testing.extbuild.build_and_import_extension)
    - [테스트에 레이블 지정하기](testing.md#labeling-tests)
    - [setup과 teardown 메서드](testing.md#setup-and-teardown-methods)
    - [매개변수화된 테스트](testing.md#parametric-tests)
    - [doctest](testing.md#doctests)
    - [`tests/`](testing.md#tests)
    - [`__init__.py`와 `setup.py`](testing.md#init-py-and-setup-py)
  - [팁과 요령](testing.md#tips-tricks)
    - [알려진 실패와 테스트 건너뛰기](testing.md#known-failures-skipping-tests)
    - [무작위 데이터에 대한 테스트](testing.md#tests-on-random-data)
    - [스레드 안전한 테스트 작성하기](testing.md#writing-thread-safe-tests)
    - [`numpy.test` 문서](testing.md#documentation-for-numpy-test)
      - [`test`](testing.md#numpy.test)
