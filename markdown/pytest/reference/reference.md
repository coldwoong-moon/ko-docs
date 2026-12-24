<!-- 원문: https://docs.pytest.org/en/stable/reference/reference.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# API 레퍼런스

이 페이지는 pytest API의 전체 레퍼런스를 담고 있습니다.

## 상수

### pytest.__version__

현재 pytest 버전을 나타내는 문자열입니다:

```python
>>> import pytest
>>> pytest.__version__
'9.0.2'
```

### pytest.HIDDEN_PARAM

버전 8.4에 추가.

[`Metafunc.parametrize`](#pytest.Metafunc.parametrize "pytest.Metafunc.parametrize")의 `ids`나 [`pytest.param()`](#pytest.param "pytest.param")의 `id`에 전달해 매개변수 집합을 테스트 이름에서 숨길 수 있습니다. 테스트 이름은 고유해야 하므로 최대 한 번만 사용할 수 있습니다.

### pytest.version_tuple

버전 7.0에 추가.

현재 pytest 버전을 나타내는 튜플입니다:

```python
>>> import pytest
>>> pytest.version_tuple
(7, 0, 0)
```

사전 릴리스에서는 마지막 구성 요소가 사전 릴리스 버전을 담은 문자열입니다:

```python
>>> import pytest
>>> pytest.version_tuple
(7, 0, '0rc1')
```

## 함수

### pytest.approx

**approx(*expected*, *rel=None*, *abs=None*, *nan_ok=False*)**
  두 숫자(또는 순서 있는 두 숫자 시퀀스)가 일정한 허용 오차 안에서 서로 같은지 확인합니다.

  [부동 소수점 산술: 문제점 및 한계](../../python/tutorial/floatingpoint.md "(python에서)") 때문에, 직관적으로 같다고 기대하는 숫자가 항상 같지는 않습니다:

  ```python
  >>> 0.1 + 0.2 == 0.3
  False
  ```

  이 문제는 테스트를 작성할 때 흔히 마주칩니다. 예를 들어 부동소수점 값이 기대한 값인지 확인할 때입니다. 이 문제를 다루는 한 가지 방법은 두 부동소수점 수가 적절한 허용 오차 안에서 같은지 확인하는 것입니다:

  ```python
  >>> abs((0.1 + 0.2) - 0.3) < 1e-6
  True
  ```

  하지만 이런 비교는 작성하기 번거롭고 이해하기 어렵습니다. 게다가 모든 상황에 잘 맞는 허용 오차가 없으므로 위와 같은 절대 비교는 보통 권장하지 않습니다. `1e-6`은 `1` 근처의 숫자에는 알맞지만, 아주 큰 숫자에는 너무 작고 아주 작은 숫자에는 너무 큽니다. 허용 오차를 기댓값에 대한 비율로 나타내는 편이 낫지만, 그런 상대 비교는 정확하고 간결하게 작성하기가 더욱 어렵습니다.

  `approx` 클래스는 가능한 한 직관적인 문법으로 부동소수점 비교를 수행합니다:

  ```python
  >>> from pytest import approx
  >>> 0.1 + 0.2 == approx(0.3)
  True
  ```

  같은 문법을 순서 있는 숫자 시퀀스에도 사용할 수 있습니다:

  ```python
  >>> (0.1 + 0.2, 0.2 + 0.4) == approx((0.3, 0.6))
  True
  ```

  `numpy` 배열:

  ```python
  >>> import numpy as np
  >>> np.array([0.1, 0.2]) + np.array([0.2, 0.4]) == approx(np.array([0.3, 0.6]))
  True
  ```

  그리고 `numpy` 배열과 스칼라의 비교:

  ```python
  >>> import numpy as np
  >>> np.array([0.1, 0.2]) + np.array([0.2, 0.1]) == approx(0.3)
  True
  ```

  `approx`가 시퀀스의 상대적 위치를 모호함 없이 추론해야 하므로 순서 있는 시퀀스만 지원됩니다. 즉, `sets`와 그 밖의 순서 없는 시퀀스는 지원되지 않습니다.

  마지막으로 딕셔너리의 *값*도 비교할 수 있습니다:

  ```python
  >>> {'a': 0.1 + 0.2, 'b': 0.2 + 0.4} == approx({'a': 0.3, 'b': 0.6})
  True
  ```

  두 매핑의 키가 같고 각각의 값이 기대하는 허용 오차 안에 있으면 비교 결과는 참입니다.

  **허용 오차**

  기본적으로 `approx`는 기댓값에 대한 상대 허용 오차 `1e-6`(즉, 백만분의 일) 안에 있는 숫자를 같다고 봅니다. 기댓값이 `0.0`이면 이 방식은 뜻밖의 결과로 이어집니다. `0.0` 자신 외에는 어떤 것도 `0.0`에 상대적으로 가깝지 않기 때문입니다. 이 경우를 덜 뜻밖으로 처리하기 위해 `approx`는 기댓값에 대한 절대 허용 오차 `1e-12` 안에 있는 숫자도 같다고 봅니다. 무한대와 NaN은 특수한 경우입니다. 무한대는 상대 허용 오차와 관계없이 자기 자신과만 같다고 봅니다. NaN은 기본적으로 어떤 것과도 같다고 보지 않지만, `nan_ok` 인수를 True로 설정하면 자기 자신과 같게 만들 수 있습니다. (이는 NaN을 “데이터 없음”의 의미로 사용하는 배열을 쉽게 비교할 수 있도록 하기 위한 것입니다.)

  상대 허용 오차와 절대 허용 오차는 모두 `approx` 생성자에 인수를 전달해 바꿀 수 있습니다:

  ```python
  >>> 1.0001 == approx(1)
  False
  >>> 1.0001 == approx(1, rel=1e-3)
  True
  >>> 1.0001 == approx(1, abs=1e-3)
  True
  ```

  `abs`는 지정하고 `rel`은 지정하지 않으면 비교할 때 상대 허용 오차를 전혀 고려하지 않습니다. 다시 말해 두 숫자가 기본 상대 허용 오차 `1e-6` 안에 있더라도 지정한 절대 허용 오차를 넘으면 같지 않다고 봅니다. `abs`와 `rel`을 모두 지정하면 두 허용 오차 중 하나만 만족해도 같다고 봅니다:

  ```python
  >>> 1 + 1e-8 == approx(1)
  True
  >>> 1 + 1e-8 == approx(1, abs=1e-12)
  False
  >>> 1 + 1e-8 == approx(1, rel=1e-6, abs=1e-12)
  True
  ```

  **숫자가 아닌 타입**

  숫자가 아닌 타입이나, 숫자가 아닌 타입이 들어 있는 딕셔너리와 시퀀스를 비교하는 데도 `approx`를 사용할 수 있으며, 이 경우 엄격한 동등 비교로 대체됩니다. 선택적 값이 들어 있을 수 있는 딕셔너리와 시퀀스를 비교할 때 유용합니다:

  ```python
  >>> {"required": 1.0000005, "optional": None} == approx({"required": 1, "optional": None})
  True
  >>> [None, 1.0000005] == approx([None,1])
  True
  >>> ["foo", 1.0000005] == approx([None,1])
  False
  ```

  **datetime과 timedelta**

  절대 허용 오차를 [`timedelta`](../../python/library/datetime.md#datetime.timedelta "(python에서)")로 지정하면 [`datetime`](../../python/library/datetime.md#datetime.datetime "(python에서)")과 [`timedelta`](../../python/library/datetime.md#datetime.timedelta "(python에서)") 객체를 비교하는 데도 `approx`를 사용할 수 있습니다:

  ```python
  >>> from datetime import datetime, timedelta
  >>> dt1 = datetime(2024, 1, 1, 12, 0, 0)
  >>> dt2 = datetime(2024, 1, 1, 12, 0, 0, 500000)
  >>> dt1 == approx(dt2, abs=timedelta(seconds=1))
  True
  ```

  datetime 비교에는 `rel`이 지원되지 않습니다. timedelta 비교에서 `rel`은 상대 허용 오차, 즉 기댓값에 대한 비율을 나타내는 숫자입니다(timedelta가 아님). 두 경우 모두 `abs`는 `timedelta` 객체여야 합니다.

  버전 8.4에 추가.

  `approx`를 사용할지 고민하고 있다면, 부동소수점 수를 비교하는 다른 좋은 방법과 어떻게 다른지 알고 싶을 것입니다. 이 알고리즘들은 모두 상대 허용 오차와 절대 허용 오차를 바탕으로 하며 대부분의 경우 결과가 일치하지만, 의미 있는 차이점이 있습니다.

  - `math.isclose(a, b, rel_tol=1e-9, abs_tol=0.0)`: `a`나 `b` 중 하나를 기준으로 상대 허용 오차를 만족하거나 절대 허용 오차를 만족하면 참입니다. 상대 허용 오차를 `a`와 `b` 둘 다를 기준으로 계산하므로 이 검사는 대칭적입니다(즉, `a`와 `b` 어느 쪽도 “기준값”이 아닙니다). 기본 절대 허용 오차가 없으므로 `0.0`과 비교하려면 절대 허용 오차를 지정해야 합니다. 자세한 내용: [`math.isclose()`](../../python/library/math.md#math.isclose "(python에서)").
  - `numpy.isclose(a, b, rtol=1e-5, atol=1e-8)`: `a`와 `b`의 차이가 `b`에 대한 상대 허용 오차와 절대 허용 오차의 합보다 작으면 참입니다. 상대 허용 오차를 `b`만 기준으로 계산하므로 이 검사는 비대칭적이며 `b`를 기준값으로 생각할 수 있습니다. 시퀀스 비교는 [`numpy.allclose()`](https://numpy.org/doc/stable/reference/generated/$.html#numpy.allclose "(numpy에서)")가 지원합니다. 자세한 내용: [numpy.isclose](https://numpy.org/doc/stable/reference/generated/numpy.isclose.html "(numpy에서)").
  - `unittest.TestCase.assertAlmostEqual(a, b)`: `a`와 `b`가 절대 허용 오차 `1e-7` 안에 있으면 참입니다. 상대 허용 오차는 고려하지 않으므로 이 함수는 아주 크거나 아주 작은 숫자에는 적합하지 않습니다. 또한 `unittest.TestCase`의 하위 클래스에서만 사용할 수 있고, PEP8을 따르지 않아 보기 좋지 않습니다. 자세한 내용: [`unittest.TestCase.assertAlmostEqual()`](../../python/library/unittest.md#unittest.TestCase.assertAlmostEqual "(python에서)").
  - `a == pytest.approx(b, rel=1e-6, abs=1e-12)`: `b`에 대한 상대 허용 오차를 만족하거나 절대 허용 오차를 만족하면 참입니다. 상대 허용 오차를 `b`만 기준으로 계산하므로 이 검사는 비대칭적이며 `b`를 기준값으로 생각할 수 있습니다. 절대 허용 오차는 명시적으로 지정하고 상대 허용 오차는 지정하지 않은 특수한 경우에는 절대 허용 오차만 고려합니다.

  참고

  `approx`는 numpy 배열을 처리할 수 있지만, 비교, NaN, ULP 기반 허용 오차에 대한 지원이 필요하다면 [Test support (numpy.testing)](https://numpy.org/doc/stable/reference/routines.testing.html "(numpy에서)")의 전문 테스트 헬퍼를 권장합니다.

  정규식으로 문자열을 일치시키려면 [re_assert 패키지](https://github.com/asottile/re-assert)의 [Matches](https://github.com/asottile/re-assert#re_assertmatchespattern-str-args-kwargs)를 사용할 수 있습니다.

  참고

  내장 동등 비교와 달리 이 함수는 불리언을 숫자 0이나 1과 같지 않다고 봅니다. 예:

  ```python
  >>> 1 == approx(True)
  False
  ```

  경고

  버전 3.2에서 변경.

  일관되지 않은 동작을 피하기 위해 `>`, `>=`, `<`, `<=` 비교에는 [`TypeError`](../../python/builtins/exceptions.md#TypeError "(python에서)")가 발생합니다. 아래 예가 이 문제를 보여 줍니다:

  ```python
  assert approx(0.1) > 0.1 + 1e-10  # calls approx(0.1).__gt__(0.1 + 1e-10)
  assert 0.1 + 1e-10 > approx(0.1)  # calls approx(0.1).__lt__(0.1 + 1e-10)
  ```

  두 번째 예에서는 `approx(0.1).__le__(0.1 + 1e-10)`이 호출될 것으로 기대합니다. 하지만 실제로는 비교에 `approx(0.1).__lt__(0.1 + 1e-10)`이 사용됩니다. 확장 비교(rich comparison)의 호출 계층이 고정된 동작을 따르기 때문입니다. 자세한 내용: [`object.__ge__()`](../../python/reference/datamodel.md#object.__ge__ "(python에서)")

  버전 3.7.1에서 변경: `approx`는 숫자가 아닌 타입의 딕셔너리 값이나 시퀀스 요소를 만나면 `TypeError`를 발생시킵니다.

  버전 6.1.0에서 변경: `approx`는 숫자가 아닌 타입에 대해 `TypeError`를 발생시키는 대신 엄격한 동등 비교로 대체합니다.

### pytest.fail

**튜토리얼**: [성공할 수 없는 테스트를 skip과 xfail로 처리하는 방법](../how-to/skipping.md#skipping)

**fail(*reason*[, *pytrace=True*])**
  실행 중인 테스트를 주어진 메시지와 함께 명시적으로 실패시킵니다.

  **매개변수:**
    - **reason** – 실패 이유로 사용자에게 표시할 메시지입니다.
    - **pytrace** – False이면 msg가 실패 정보 전체를 나타내며 Python 트레이스백은 보고되지 않습니다.

  **예외 발생:**
    [**pytest.fail.Exception**](#pytest.fail.Exception "pytest.fail.Exception") – 발생하는 예외입니다.

**class pytest.fail.Exception**
  [`pytest.fail()`](#pytest.fail "pytest.fail")이 발생시키는 예외입니다.

### pytest.skip

**skip(*reason*[, *allow_module_level=False*])**
  실행 중인 테스트를 주어진 메시지와 함께 건너뜁니다.

  이 함수는 테스트 중(setup, call, teardown)에만 호출하거나, `allow_module_level` 플래그를 사용해 수집 중에만 호출해야 합니다. doctest에서도 호출할 수 있습니다.

  **매개변수:**
    - **reason** – 건너뛴 이유로 사용자에게 표시할 메시지입니다.
    - **allow_module_level** –

      이 함수를 모듈 수준에서 호출할 수 있게 합니다. 모듈 수준에서 건너뛰기 예외를 발생시키면 모듈의 실행이 중단되고, `skip` 호출 전에 정의된 것까지 포함해 모듈의 모든 테스트가 수집되지 않습니다.

      기본값은 False입니다.

  **예외 발생:**
    [**pytest.skip.Exception**](#pytest.skip.Exception "pytest.skip.Exception") – 발생하는 예외입니다.

  참고

  플랫폼이나 의존성이 맞지 않는 경우처럼 특정 조건에서 테스트를 건너뛰도록 선언하려면 가능한 한 [pytest.mark.skipif](#pytest-mark-skipif-ref) 마커를 사용하는 것이 좋습니다. 마찬가지로 doctest를 정적으로 건너뛰려면 `# doctest: +SKIP` 지시어([`doctest.SKIP`](../../python/library/doctest.md#doctest.SKIP "(python에서)") 참고)를 사용하세요.

**class pytest.skip.Exception**
  [`pytest.skip()`](#pytest.skip "pytest.skip")이 발생시키는 예외입니다.

### pytest.importorskip

**importorskip(*modname*, *minversion=None*, *reason=None*, *, *exc_type=None*)**
  요청한 모듈 `modname`을 임포트해 반환하거나, 모듈을 임포트할 수 없으면 현재 테스트를 건너뜁니다.

  **매개변수:**
    - **modname** – 임포트할 모듈의 이름입니다.
    - **minversion** – 지정하면 임포트한 모듈의 `__version__` 속성이 최소한 이 버전 이상이어야 하며, 그렇지 않으면 역시 테스트를 건너뜁니다.
    - **reason** – 지정하면 모듈을 임포트할 수 없을 때 이 이유를 메시지로 표시합니다.
    - **exc_type** –

      모듈을 건너뛰기 위해 잡아야 할 예외입니다. [`ImportError`](../../python/builtins/exceptions.md#ImportError "(python에서)") 또는 그 하위 클래스여야 합니다.

      지정하지 않으면 기본값은 [`ModuleNotFoundError`](../../python/builtins/exceptions.md#ModuleNotFoundError "(python에서)")이며, 이는 모듈이 없어야만 테스트를 건너뛴다는 뜻입니다. 임포트 중 [`ImportError`](../../python/builtins/exceptions.md#ImportError "(python에서)")를 발생시키는 모듈도 건너뛰려면 `exc_type=ImportError`를 전달하세요.

      자세한 내용은 [ImportError에 대한 pytest.importorskip의 기본 동작](../deprecations.md#import-or-skip-import-error)을 참고하세요.

  **반환:**
    임포트한 모듈입니다. 표준 이름에 할당해야 합니다.

  **예외 발생:**
    [**pytest.skip.Exception**](#pytest.skip.Exception "pytest.skip.Exception") – 모듈을 임포트할 수 없는 경우.

  예:

  ```python
  docutils = pytest.importorskip("docutils")
  ```

  버전 8.2에 추가: `exc_type` 매개변수.

  버전 9.1에서 변경: 이제 `exc_type`의 기본값은 [`ModuleNotFoundError`](../../python/builtins/exceptions.md#ModuleNotFoundError "(python에서)")입니다.

### pytest.xfail

**xfail(*reason=''*)**
  실행 중인 테스트나 준비 함수를 주어진 이유와 함께 명령형으로 xfail 처리합니다.

  이 함수는 테스트 중(setup, call, teardown)에만 호출해야 합니다.

  `xfail()`을 사용한 뒤에는 다른 코드가 실행되지 않습니다(내부적으로 예외를 발생시켜 구현되어 있습니다).

  **매개변수:**
    **reason** – xfail의 이유로 사용자에게 표시할 메시지입니다.

  참고

  알려진 버그나 누락된 기능 같은 특정 조건에서 테스트를 xfail로 선언하려면 가능한 한 [pytest.mark.xfail](#pytest-mark-xfail-ref) 마커를 사용하는 것이 좋습니다.

  **예외 발생:**
    [**pytest.xfail.Exception**](#pytest.xfail.Exception "pytest.xfail.Exception") – 발생하는 예외입니다.

**class pytest.xfail.Exception**
  [`pytest.xfail()`](#pytest.xfail "pytest.xfail")이 발생시키는 예외입니다.

### pytest.exit

**exit(*reason*[, *returncode=None*])**
  테스트 프로세스를 종료합니다.

  **매개변수:**
    - **reason** – pytest를 종료하는 이유로 표시할 메시지입니다. reason에 기본값이 있는 것은 `msg`가 사용 중단되었기 때문일 뿐입니다.
    - **returncode** – pytest를 종료할 때 사용할 반환 코드입니다. None은 [`sys.exit()`](../../python/library/sys.md#sys.exit "(python에서)")과 마찬가지로 `0`(오류 없음)과 같은 의미입니다.

  **예외 발생:**
    [**pytest.exit.Exception**](#pytest.exit.Exception "pytest.exit.Exception") – 발생하는 예외입니다.

**class pytest.exit.Exception**
  [`pytest.exit()`](#pytest.exit "pytest.exit")이 발생시키는 예외입니다.

### pytest.main

**튜토리얼**: [Python 코드에서 pytest 호출하기](../how-to/usage.md#pytest-main-usage)

**main(*args=None*, *plugins=None*)**
  현재 프로세스 안에서 테스트를 실행합니다.

  **매개변수:**
    - **args** – 명령줄 인수의 리스트입니다. `None`이거나 지정하지 않으면 기본적으로 프로세스 명령줄([`sys.argv`](../../python/library/sys.md#sys.argv "(python에서)"))에서 인수를 직접 읽습니다.
    - **plugins** – 초기화 중에 자동으로 등록할 플러그인 객체의 리스트입니다.

  경고

  `plugins`로 전달한 모듈 이름을 임포트하는 동안에는 pytest의 경고 필터가 적용되지 않습니다.

  **반환:**
    종료 코드입니다.

### pytest.param

**param(values*[, *id*][, *marks*])**
  [pytest.mark.parametrize](#pytest-mark-parametrize) 호출이나 [매개변수화된 픽스처](../how-to/fixtures.md#fixture-parametrize-marks)에서 매개변수를 지정합니다.

  ```python
  @pytest.mark.parametrize(
      "test_input,expected",
      [
          ("3+5", 8),
          pytest.param("6*9", 42, marks=pytest.mark.xfail),
      ],
  )
  def test_eval(test_input, expected):
      assert eval(test_input) == expected
  ```

  **매개변수:**
    - **values** – 매개변수 집합의 값을 순서대로 나타내는 가변 인수입니다.
    - **marks** –

      이 매개변수 집합에 적용할 단일 마크 또는 마크의 리스트입니다.

      이 매개변수로는 [pytest.mark.usefixtures](#pytest-mark-usefixtures-ref)를 추가할 수 없습니다.
    - **id** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)") *|* *Literal**[**pytest.HIDDEN_PARAM**]* *|* *None*) –

      이 매개변수 집합에 부여할 id입니다.

      버전 8.4에 추가: [pytest.HIDDEN_PARAM](#hidden-param)은 매개변수 집합을 테스트 이름에서 숨긴다는 의미입니다. 테스트 이름은 고유해야 하므로 최대 한 번만 사용할 수 있습니다.

### pytest.raises

**튜토리얼**: [기대하는 예외 검증](../how-to/assert.md#assertraises)

**with raises(*expected_exception: [type](#pytest.ExceptionInfo.type "pytest.ExceptionInfo.type")[E] | [tuple](../../python/builtins/stdtypes.md#tuple "(python에서)")[[type](#pytest.ExceptionInfo.type "pytest.ExceptionInfo.type")[E], ...]*, *, *match: [str](../../python/builtins/stdtypes.md#str "(python에서)") | [Pattern](../../python/library/re.md#re.Pattern "(python에서)")[[str](../../python/builtins/stdtypes.md#str "(python에서)")] | [None](../../python/builtins/constants.md#None "(python에서)") = ...*, *check: Callable[[E], [bool](../../python/builtins/functions.md#bool "(python에서)")] = ...*) → [RaisesExc](#pytest.RaisesExc "pytest.RaisesExc")[E] as excinfo**

**with raises(*, *match: [str](../../python/builtins/stdtypes.md#str "(python에서)") | [Pattern](../../python/library/re.md#re.Pattern "(python에서)")[[str](../../python/builtins/stdtypes.md#str "(python에서)")]*, *check: Callable[[[BaseException](../../python/builtins/exceptions.md#BaseException "(python에서)")], [bool](../../python/builtins/functions.md#bool "(python에서)")] = ...*) → [RaisesExc](#pytest.RaisesExc "_pytest.raises.RaisesExc")[[BaseException](../../python/builtins/exceptions.md#BaseException "(python에서)")] as excinfo**

**with raises(*, *check: Callable[[[BaseException](../../python/builtins/exceptions.md#BaseException "(python에서)")], [bool](../../python/builtins/functions.md#bool "(python에서)")]*) → [RaisesExc](#pytest.RaisesExc "_pytest.raises.RaisesExc")[[BaseException](../../python/builtins/exceptions.md#BaseException "(python에서)")] as excinfo**

**with raises(*expected_exception: [type](#pytest.ExceptionInfo.type "pytest.ExceptionInfo.type")[E] | [tuple](../../python/builtins/stdtypes.md#tuple "(python에서)")[[type](#pytest.ExceptionInfo.type "pytest.ExceptionInfo.type")[E], ...]*, *func: Callable[P, [object](../../python/builtins/functions.md#object "(python에서)")]*, args: P.args*, *kwargs: P.kwargs*) → [ExceptionInfo](#pytest.ExceptionInfo "pytest.ExceptionInfo")[E] as excinfo**
  코드 블록이나 함수 호출이 특정 예외 타입 또는 그 하위 클래스 중 하나를 발생시키는지 확인합니다.

  **매개변수:**
    - **expected_exception** –

      기대하는 예외 타입입니다. 여러 예외 타입 중 하나를 기대한다면 튜플을 사용합니다. 전달한 예외의 하위 클래스도 일치합니다.

      필수 매개변수가 아니며, 발생한 예외를 검증하는 데 `match`나 `check`만 사용할 수도 있습니다.
    - **match** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)") *|* [*re.Pattern*](../../python/library/re.md#re.Pattern "(python에서)")*[*[*str*](../../python/builtins/stdtypes.md#str "(python에서)")*]* *|* *None*) –

      지정하면, 정규식을 담은 문자열 또는 정규식 객체로서 예외의 문자열 표현과 [**PEP 678**](https://peps.python.org/pep-0678/) `__notes__`를 대상으로 [`re.search()`](../../python/library/re.md#re.search "(python에서)")를 사용해 검사합니다.

      [특수 문자](../../python/library/re.md#re-syntax "(python에서)")가 들어 있을 수 있는 리터럴 문자열을 일치시키려면 먼저 [`re.escape()`](../../python/library/re.md#re.escape "(python에서)")으로 패턴을 이스케이프할 수 있습니다.

      (이는 `pytest.raises`를 컨텍스트 관리자로 사용할 때만 쓰이며, 그렇지 않으면 함수로 그대로 전달됩니다. `pytest.raises`를 함수로 사용할 때는 `pytest.raises(Exc, func, match="passed on").match("my pattern")`을 사용할 수 있습니다.)
    - **check** (*Callable**[**[*[*BaseException*](../../python/builtins/exceptions.md#BaseException "(python에서)")*]**,* [*bool*](../../python/builtins/functions.md#bool "(python에서)")*]*) –

      버전 8.4에 추가.

      지정하면, 타입과 (지정된 경우) match 정규식을 검사한 뒤 예외를 매개변수로 받아 호출되는 호출 가능 객체입니다. `True`를 반환하면 일치하는 것으로 보고, 그렇지 않으면 일치하지 않는 것으로 봅니다.

  `pytest.raises`를 컨텍스트 관리자로 사용하면 주어진 타입이나 그 하위 클래스의 예외를 잡습니다:

  ```python
  >>> import pytest
  >>> with pytest.raises(ZeroDivisionError):
  ...    1/0
  ```

  코드 블록이 기대한 예외(위 예에서는 [`ZeroDivisionError`](../../python/builtins/exceptions.md#ZeroDivisionError "(python에서)"))를 발생시키지 않거나 예외가 전혀 발생하지 않으면 검사는 실패합니다.

  키워드 인수 `match`를 사용해 예외가 텍스트나 정규식과 일치하는지 확인할 수도 있습니다:

  ```python
  >>> with pytest.raises(ValueError, match='must be 0 or None'):
  ...     raise ValueError("value must be 0 or None")

  >>> with pytest.raises(ValueError, match=r'must be \d+$'):
  ...     raise ValueError("value must be 42")
  ```

  `match` 인수는 형식화된 예외 문자열을 검색하며, 여기에는 [PEP-678](https://peps.python.org/pep-0678/) `__notes__`도 포함됩니다:

  ```python
  >>> with pytest.raises(ValueError, match=r"had a note added"):
  ...     e = ValueError("value must be 42")
  ...     e.add_note("had a note added")
  ...     raise e
  ```

  `check` 인수를 제공하면, 발생한 예외를 전달했을 때 True를 반환해야 일치에 성공합니다. 그렇지 않으면 [`AssertionError`](../../python/builtins/exceptions.md#AssertionError "(python에서)")가 발생합니다.

  ```python
  >>> import errno
  >>> with pytest.raises(OSError, check=lambda e: e.errno == errno.EACCES):
  ...     raise OSError(errno.EACCES, "no permission to view")
  ```

  컨텍스트 관리자는 잡은 예외의 세부 사항을 검사하는 데 사용할 수 있는 [`ExceptionInfo`](#pytest.ExceptionInfo "pytest.ExceptionInfo") 객체를 생성합니다:

  ```python
  >>> with pytest.raises(ValueError) as exc_info:
  ...     raise ValueError("value must be 42")
  >>> assert exc_info.type is ValueError
  >>> assert exc_info.value.args[0] == "value must be 42"
  ```

  경고

  `pytest.raises`는 하위 클래스도 일치시키므로, 다음과 같이 [`Exception`](../../python/builtins/exceptions.md#Exception "(python에서)")을 일치시키는 데 사용하는 것은 주의해야 합니다:

  ```python
  # Careful, this will catch ANY exception raised.
  with pytest.raises(Exception):
      some_function()
  ```

  [`Exception`](../../python/builtins/exceptions.md#Exception "(python에서)")은 거의 모든 예외의 기본 클래스이므로 이렇게 하면 실제 버그가 숨겨지기 쉽습니다. 사용자는 특정 예외를 기대하고 작성했지만, 리팩터링 중에 생긴 버그 때문에 다른 예외가 발생하는 경우입니다.

  발생하는 **모든** 예외를 정말로 잡으려는 것이 확실하지 않다면 `pytest.raises`로 [`Exception`](../../python/builtins/exceptions.md#Exception "(python에서)")을 잡지 마세요.

  참고

  `pytest.raises`를 컨텍스트 관리자로 사용할 때는 일반적인 컨텍스트 관리자 규칙이 적용되며, 예외가 발생하는 줄이 컨텍스트 관리자 범위의 마지막 줄*이어야 한다*는 점에 유의하세요. 컨텍스트 관리자 범위 안에서 그 뒤에 오는 코드는 실행되지 않습니다. 예:

  ```python
  >>> value = 15
  >>> with pytest.raises(ValueError) as exc_info:
  ...     if value > 10:
  ...         raise ValueError("value must be <= 10")
  ...     assert exc_info.type is ValueError  # This will not execute.
  ```

  대신 다음과 같은 방식을 사용해야 합니다(범위의 차이에 주목하세요):

  ```python
  >>> with pytest.raises(ValueError) as exc_info:
  ...     if value > 10:
  ...         raise ValueError("value must be <= 10")
  ...
  >>> assert exc_info.type is ValueError
  ```

  **예외 그룹 기대하기**

  [`BaseExceptionGroup`](../../python/builtins/exceptions.md#BaseExceptionGroup "(python에서)")이나 [`ExceptionGroup`](../../python/builtins/exceptions.md#ExceptionGroup "(python에서)")으로 감싼 예외를 기대할 때는 대신 [`pytest.RaisesGroup`](#pytest.RaisesGroup "pytest.RaisesGroup")을 사용해야 합니다.

  `pytest.mark.parametrize`**와 함께 사용하기**

  [pytest.mark.parametrize](#pytest-mark-parametrize-ref)를 사용할 때, 일부 실행은 예외를 발생시키고 다른 실행은 발생시키지 않도록 테스트를 매개변수화할 수 있습니다.

  예제는 [조건부로 예외가 발생하는 테스트 매개변수화하기](../example/parametrize.md#parametrizing-conditional-raising)를 참고하세요.

  더 보기

  더 많은 예제와 자세한 설명은 [기대하는 예외 검증](../how-to/assert.md#assertraises)을 참고하세요.

  참고

  Python에서 잡은 예외 객체와 마찬가지로, 반환된 `ExceptionInfo` 객체에 대한 로컬 참조를 명시적으로 지우면 Python 인터프리터가 가비지 컬렉션을 더 빨리 하는 데 도움이 될 수 있습니다.

  이 참조를 지우면 참조 순환(`ExceptionInfo` –> 잡은 예외 –> 예외를 발생시킨 프레임 스택 –> 현재 프레임 스택 –> 로컬 변수 –> `ExceptionInfo`)이 끊어집니다. 이 순환이 있으면 Python은 순환에서 참조하는 모든 객체(현재 프레임의 모든 로컬 변수 포함)를 다음 순환 가비지 컬렉션이 실행될 때까지 유지합니다. 더 자세한 정보는 [try 문](../../python/reference/compound_stmts.md#try "(python에서)")에 대한 공식 Python 문서에서 확인할 수 있습니다.

### pytest.deprecated_call

**튜토리얼**: [코드가 사용 중단 경고를 일으키는지 확인하기](../how-to/capture-warnings.md#ensuring-function-triggers)

**with deprecated_call(*, *match: [str](../../python/builtins/stdtypes.md#str "(python에서)") | [Pattern](../../python/library/re.md#re.Pattern "(python에서)")[[str](../../python/builtins/stdtypes.md#str "(python에서)")] | [None](../../python/builtins/constants.md#None "(python에서)") = ...*) → [WarningsRecorder](#pytest.WarningsRecorder "_pytest.recwarn.WarningsRecorder")**

**with deprecated_call(*func: Callable[P, T]*, args: P.args*, *kwargs: P.kwargs*) → T**
  코드가 `DeprecationWarning`, `PendingDeprecationWarning`, `FutureWarning` 중 하나를 발생시키는지 확인합니다.

  이 함수는 컨텍스트 관리자로 사용할 수 있습니다:

  ```python
  >>> import warnings
  >>> def api_call_v2():
  ...     warnings.warn('use v3 of this api', DeprecationWarning)
  ...     return 200

  >>> import pytest
  >>> with pytest.deprecated_call():
  ...    assert api_call_v2() == 200
  >>> with pytest.deprecated_call(match="^use v3 of this api$") as warning_messages:
  ...    assert api_call_v2() == 200
  ```

  키워드 인수 `match`를 사용해 경고가 텍스트나 정규식과 일치하는지 확인할 수 있습니다.

  반환값은 `warnings.WarningMessage` 객체의 리스트이며, (`expected_warning`인지와 관계없이) 발생한 경고마다 하나씩 있습니다.

### pytest.register_assert_rewrite

**튜토리얼**: [assertion 재작성](../how-to/writing_plugins.md#assertion-rewriting)

**register_assert_rewrite(names*)**
  임포트할 때 재작성할 모듈 이름을 하나 이상 등록합니다.

  이 함수는 해당 모듈 또는 패키지 안의 모든 모듈의 assert 문이 재작성되게 합니다. 따라서 모듈이 실제로 임포트되기 전에 이 함수를 호출해야 하며, 패키지를 사용하는 플러그인이라면 대개 __init__.py에서 호출합니다.

  **매개변수:**
    **names** – 등록할 모듈 이름입니다.

### pytest.register_fixture

**register_fixture(*, *name*, *func*, *node*, *scope='function'*, *params=None*, *ids=None*, *autouse=False*)**
  픽스처를 명령형으로 등록합니다.

  플러그인에서 사용하도록 만든 고급 함수입니다.

  보통 픽스처는 [`@pytest.fixture`](#pytest.fixture "pytest.fixture") 데코레이터를 사용해 선언적으로 등록해야 합니다. Pytest는 수집 단계에서 이런 픽스처 정의를 찾아 자동으로 등록합니다. 일부 플러그인 용도에서는 선언적 인터페이스가 번거롭거나 사용할 수 없을 수 있으며, 그런 경우에 명령형 인터페이스를 사용할 수 있습니다.

  픽스처 등록은 수집 단계에서 이루어져야 하며, 이것이 유일하게 허용되는 사용법입니다. 다만 더 창의적인 사용을 허용하기 위해 이를 강제하지는 않습니다. 그렇게 할 때는 위험을 직접 감수해야 합니다!

  **매개변수:**
    - **name** – 픽스처의 이름입니다.
    - **func** – 픽스처의 구현 함수입니다.
    - **node** –

      픽스처의 가시성입니다.

      수집 트리에서 이 노드의 자손인 항목만 이 픽스처를 요청할 수 있습니다. `@pytest.fixture`를 둘 위치라고 생각하면 됩니다.

      전역 가시성을 원하면 수집 트리의 루트인 [`session`](#pytest.Session "pytest.Session") 노드를 전달하세요.
    - **scope** – 픽스처의 스코프입니다.
    - **params** – 픽스처의 매개변수화 params입니다.
    - **ids** – 픽스처의 ID입니다.
    - **autouse** – autouse 픽스처인지 여부입니다.

### pytest.warns

**튜토리얼**: [warns 함수로 경고 검증하기](../how-to/capture-warnings.md#assertwarnings)

**with warns(*expected_warning: type[Warning] | tuple[type[Warning], ...] = <class 'Warning'>, *, match: str | ~re.Pattern[str] | None = ...*) → WarningsChecker**

**with warns(*expected_warning: [type](#pytest.ExceptionInfo.type "pytest.ExceptionInfo.type")[[Warning](../../python/builtins/exceptions.md#Warning "(python에서)")] | [tuple](../../python/builtins/stdtypes.md#tuple "(python에서)")[[type](#pytest.ExceptionInfo.type "pytest.ExceptionInfo.type")[[Warning](../../python/builtins/exceptions.md#Warning "(python에서)")], ...]*, *func: Callable[P, T]*, args: P.args*, *kwargs: P.kwargs*) → T**
  코드가 특정 클래스의 경고를 발생시키는지 확인합니다.

  구체적으로, 매개변수 `expected_warning`은 경고 클래스 또는 경고 클래스의 튜플일 수 있으며, `with` 블록 안의 코드는 그 클래스(들)의 경고를 하나 이상 발생시켜야 합니다.

  이 헬퍼는 `warnings.WarningMessage` 객체의 리스트를 생성하며, (`expected_warning`인지와 관계없이) 발생한 경고마다 하나씩 있습니다. pytest 8.0부터는 일치하지 않은 경고도 컨텍스트가 닫힐 때 다시 발생합니다.

  이 함수는 컨텍스트 관리자로 사용해야 합니다:

  ```python
  >>> import pytest
  >>> with pytest.warns(RuntimeWarning):
  ...    warnings.warn("my warning", RuntimeWarning)
  ```

  `match` 키워드 인수를 사용해 경고가 텍스트나 정규식과 일치하는지 확인할 수 있습니다:

  ```python
  >>> with pytest.warns(UserWarning, match='must be 0 or None'):
  ...     warnings.warn("value must be 0 or None", UserWarning)

  >>> with pytest.warns(UserWarning, match=r'must be \d+$'):
  ...     warnings.warn("value must be 42", UserWarning)

  >>> with pytest.warns(UserWarning):  # catch re-emitted warning
  ...     with pytest.warns(UserWarning, match=r'must be \d+$'):
  ...         warnings.warn("this is not here", UserWarning)
  Traceback (most recent call last):
    ...
  Failed: Regex pattern did not match any of the 1 warnings emitted.
   Regex: ...
   Emitted warnings: ...UserWarning...
  ```

  `pytest.mark.parametrize`**와 함께 사용하기**

  [pytest.mark.parametrize](#pytest-mark-parametrize-ref)를 사용할 때, 일부 실행은 경고를 발생시키고 다른 실행은 발생시키지 않도록 테스트를 매개변수화할 수 있습니다.

  예외와 같은 방식으로 할 수 있습니다. 예제는 [조건부로 예외가 발생하는 테스트 매개변수화하기](../example/parametrize.md#parametrizing-conditional-raising)를 참고하세요.

### pytest.freeze_includes

**튜토리얼**: [pytest 동결하기](../example/simple.md#freezing-pytest)

**freeze_includes()**
  pytest가 사용하는 모듈 중 cx_freeze에 포함해야 할 모듈 이름의 리스트를 반환합니다.

## 마크

마크를 사용해 (픽스처가 아닌) *테스트 함수*에 메타데이터를 적용할 수 있으며, 픽스처나 플러그인이 이 메타데이터에 접근할 수 있습니다.

### pytest.mark.filterwarnings

**튜토리얼**: [@pytest.mark.filterwarnings](../how-to/capture-warnings.md#filterwarnings)

마크된 테스트 항목에 경고 필터를 추가합니다.

**pytest.mark.filterwarnings(*filter*)**
  **매개변수:**
    **filter** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)")) –

    *경고 명세 문자열*입니다. Python 문서의 [경고 필터](../../python/library/warnings.md#warning-filter "(python에서)") 섹션에 명시된 튜플 `(action, message, category, module, lineno)`의 내용을 `":"`으로 구분해 구성합니다. 선택적 필드는 생략할 수 있습니다. 필터링을 위해 전달하는 모듈 이름은 정규식 이스케이프를 하지 않습니다.

    예를 들면 다음과 같습니다.

    ```python
    @pytest.mark.filterwarnings(r"ignore:.*usage will be deprecated.*:DeprecationWarning")
    def test_foo(): ...
    ```

### pytest.mark.parametrize

**튜토리얼**: [픽스처와 테스트 함수를 매개변수화하는 방법](../how-to/parametrize.md#parametrize)

이 마크의 시그니처는 [`pytest.Metafunc.parametrize()`](#pytest.Metafunc.parametrize "pytest.Metafunc.parametrize")와 같습니다. 해당 항목을 참고하세요.

### pytest.mark.skip

**튜토리얼**: [테스트 함수 건너뛰기](../how-to/skipping.md#skip)

테스트 함수를 무조건 건너뜁니다.

**pytest.mark.skip(*reason='unconditional skip'*)**
  **매개변수:**
    **reason** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – 테스트 함수를 건너뛰는 이유입니다.

### pytest.mark.skipif

**튜토리얼**: [테스트 함수 건너뛰기](../how-to/skipping.md#skipif)

조건이 `True`이면 테스트 함수를 건너뜁니다.

**pytest.mark.skipif(*condition*, *, *reason=None*)**
  **매개변수:**
    - **condition** ([*bool*](../../python/builtins/functions.md#bool "(python에서)") *or* [*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – 건너뛸지를 나타내는 `True/False` 또는 [조건 문자열](https://docs.pytest.org/en/stable/historical-notes.html#string-conditions)입니다.
    - **reason** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – 테스트 함수를 건너뛰는 이유입니다.

### pytest.mark.usefixtures

**튜토리얼**: [usefixtures로 클래스와 모듈에서 픽스처 사용하기](../how-to/fixtures.md#usefixtures)

테스트 함수가 주어진 이름의 픽스처를 사용하도록 마크합니다.

**pytest.mark.usefixtures(names*)**
  **매개변수:**
    **args** – 사용할 픽스처의 이름을 나타내는 문자열입니다.

참고

훅에서 `usefixtures`를 사용할 때는 테스트 준비 전에 테스트 함수에 적용해야만 픽스처를 로드할 수 있습니다(예: `pytest_collection_modifyitems` 훅에서).

또한 이 마크는 **픽스처**에 적용하면 아무 효과가 없습니다.

### pytest.mark.xfail

**튜토리얼**: [XFail: 테스트 함수를 실패할 것으로 예상된다고 마크하기](../how-to/skipping.md#xfail)

테스트 함수를 *실패가 예상되는 것*으로 마크합니다.

**pytest.mark.xfail(*condition=True*, *, *reason=None*, *raises=None*, *run=True*, *strict=strict_xfail*)**
  **매개변수:**
    - **condition** (*Union**[*[*bool*](../../python/builtins/functions.md#bool "(python에서)")*,* [*str*](../../python/builtins/stdtypes.md#str "(python에서)")*]*) – 테스트 함수를 xfail로 마크하는 조건입니다(`True/False` 또는 [조건 문자열](https://docs.pytest.org/en/stable/historical-notes.html#string-conditions)). `bool`이면 `reason`도 지정해야 합니다([조건 문자열](https://docs.pytest.org/en/stable/historical-notes.html#string-conditions) 참고).
    - **reason** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – 테스트 함수를 xfail로 마크하는 이유입니다.
    - **raises** (Type[[`Exception`](../../python/builtins/exceptions.md#Exception "(python에서)")] | Tuple[Type[[`Exception`](../../python/builtins/exceptions.md#Exception "(python에서)")], …] | None) – 테스트 함수가 발생시킬 것으로 예상되는 예외 클래스(또는 클래스의 튜플)입니다. 다른 예외가 발생하면 테스트는 실패합니다. (`except` 문의 동작과 비슷하게) 전달한 클래스의 하위 클래스도 일치합니다.
    - **run** ([*bool*](../../python/builtins/functions.md#bool "(python에서)")) – 테스트 함수를 실제로 실행할지 여부입니다. `False`이면 함수는 항상 xfail로 처리되며 실행되지 않습니다(함수가 세그멘테이션 오류를 일으키는 경우에 유용합니다).
    - **strict** ([*bool*](../../python/builtins/functions.md#bool "(python에서)")) –

      - `False`이면 함수가 실패했을 때 터미널 출력에 `xfailed`로, 통과했을 때 `xpass`로 표시됩니다. 두 경우 모두 전체 테스트 스위트가 실패하지는 않습니다. 이는 나중에 처리할 *불안정한(flaky)* 테스트(무작위로 실패하는 테스트)를 마크하는 데 특히 유용합니다.
      - `True`이면 함수가 실패했을 때 터미널 출력에 `xfailed`로 표시되지만, 예기치 않게 통과하면 테스트 스위트를 **실패**시킵니다. 이는 항상 실패하며, 예기치 않게 통과하기 시작하면(예: 라이브러리의 새 릴리스가 알려진 버그를 수정한 경우) 분명히 알려야 하는 함수를 마크하는 데 특히 유용합니다.

      기본값은 [`strict_xfail`](#confval-strict_xfail)이며, 이 옵션은 기본적으로 `False`입니다.

### 사용자 지정 마크

마크는 팩토리 객체 `pytest.mark`를 사용해 동적으로 만들며 데코레이터로 적용합니다.

예를 들면 다음과 같습니다.

```python
@pytest.mark.timeout(10, "slow", method="thread")
def test_function(): ...
```

이 코드는 [`Mark`](#pytest.Mark "pytest.Mark") 객체를 만들어 수집된 [`Item`](#pytest.Item "pytest.Item")에 붙이며, 픽스처나 훅은 [`Node.iter_markers`](#pytest.nodes.Node.iter_markers "_pytest.nodes.Node.iter_markers")로 이 객체에 접근할 수 있습니다. `mark` 객체에는 다음 속성이 있습니다:

```python
mark.args == (10, "slow")
mark.kwargs == {"method": "thread"}
```

여러 사용자 지정 마커를 사용하는 예:

```python
@pytest.mark.timeout(10, "slow", method="thread")
@pytest.mark.slow
def test_function(): ...
```

[`Node.iter_markers`](#pytest.nodes.Node.iter_markers "_pytest.nodes.Node.iter_markers")나 [`Node.iter_markers_with_node`](#pytest.nodes.Node.iter_markers_with_node "_pytest.nodes.Node.iter_markers_with_node")를 여러 마커와 함께 사용하면 함수에 가장 가까운 마커를 먼저 순회합니다. 위 예에서는 `@pytest.mark.slow` 다음에 `@pytest.mark.timeout(...)`이 나옵니다.

## 픽스처

**튜토리얼**: [픽스처 레퍼런스](fixtures.md#fixture)

테스트 함수나 다른 픽스처는 인수 이름으로 선언해 픽스처를 요청합니다.

픽스처가 필요한 테스트의 예:

```python
def test_output(capsys):
    print("hello")
    out, err = capsys.readouterr()
    assert out == "hello\n"
```

다른 픽스처가 필요한 픽스처의 예:

```python
@pytest.fixture
def db_session(tmp_path):
    fn = tmp_path / "db.file"
    return connect(fn)
```

자세한 내용은 전체 [픽스처 문서](fixtures.md#fixture)를 참고하세요.

### @pytest.fixture

**@fixture(*fixture_function: [Callable](../../python/library/collections.abc.md#collections.abc.Callable "(python에서)")[[...], [object](../../python/builtins/functions.md#object "(python에서)")]*, *, *scope: [Literal](../../python/library/typing.md#typing.Literal "(python에서)")['session', 'package', 'module', 'class', 'function'] | [Callable](../../python/library/collections.abc.md#collections.abc.Callable "(python에서)")[[[str](../../python/builtins/stdtypes.md#str "(python에서)"), [Config](#pytest.Config "_pytest.config.Config")], [Literal](../../python/library/typing.md#typing.Literal "(python에서)")['session', 'package', 'module', 'class', 'function']] = 'function'*, *params: [Iterable](../../python/library/collections.abc.md#collections.abc.Iterable "(python에서)")[[object](../../python/builtins/functions.md#object "(python에서)")] | [None](../../python/builtins/constants.md#None "(python에서)") = None*, *autouse: [bool](../../python/builtins/functions.md#bool "(python에서)") = False*, *ids: [Sequence](../../python/library/collections.abc.md#collections.abc.Sequence "(python에서)")[[object](../../python/builtins/functions.md#object "(python에서)") | [None](../../python/builtins/constants.md#None "(python에서)")] | [Callable](../../python/library/collections.abc.md#collections.abc.Callable "(python에서)")[[[Any](../../python/library/typing.md#typing.Any "(python에서)")], [object](../../python/builtins/functions.md#object "(python에서)") | [None](../../python/builtins/constants.md#None "(python에서)")] | [None](../../python/builtins/constants.md#None "(python에서)") = None*, *name: [str](../../python/builtins/stdtypes.md#str "(python에서)") | [None](../../python/builtins/constants.md#None "(python에서)") = None*) → FixtureFunctionDefinition**

**@fixture(*fixture_function: [None](../../python/builtins/constants.md#None "(python에서)") = None*, *, *scope: [Literal](../../python/library/typing.md#typing.Literal "(python에서)")['session', 'package', 'module', 'class', 'function'] | [Callable](../../python/library/collections.abc.md#collections.abc.Callable "(python에서)")[[[str](../../python/builtins/stdtypes.md#str "(python에서)"), [Config](#pytest.Config "_pytest.config.Config")], [Literal](../../python/library/typing.md#typing.Literal "(python에서)")['session', 'package', 'module', 'class', 'function']] = 'function'*, *params: [Iterable](../../python/library/collections.abc.md#collections.abc.Iterable "(python에서)")[[object](../../python/builtins/functions.md#object "(python에서)")] | [None](../../python/builtins/constants.md#None "(python에서)") = None*, *autouse: [bool](../../python/builtins/functions.md#bool "(python에서)") = False*, *ids: [Sequence](../../python/library/collections.abc.md#collections.abc.Sequence "(python에서)")[[object](../../python/builtins/functions.md#object "(python에서)") | [None](../../python/builtins/constants.md#None "(python에서)")] | [Callable](../../python/library/collections.abc.md#collections.abc.Callable "(python에서)")[[[Any](../../python/library/typing.md#typing.Any "(python에서)")], [object](../../python/builtins/functions.md#object "(python에서)") | [None](../../python/builtins/constants.md#None "(python에서)")] | [None](../../python/builtins/constants.md#None "(python에서)") = None*, *name: [str](../../python/builtins/stdtypes.md#str "(python에서)") | [None](../../python/builtins/constants.md#None "(python에서)") = None*) → FixtureFunctionMarker**
  픽스처 팩토리 함수를 표시하는 데코레이터입니다.

  이 데코레이터는 매개변수를 지정하거나 지정하지 않고 사용해 픽스처 함수를 정의할 수 있습니다.

  나중에 픽스처 함수의 이름을 참조해 테스트를 실행하기 전에 호출되게 할 수 있습니다. 테스트 모듈이나 클래스는 `pytest.mark.usefixtures(fixturename)` 마커를 사용할 수 있습니다.

  테스트 함수는 픽스처 이름을 입력 인수로 직접 사용할 수 있으며, 이 경우 픽스처 함수가 반환한 픽스처 인스턴스가 주입됩니다.

  픽스처는 `return` 또는 `yield` 문을 사용해 테스트 함수에 값을 제공할 수 있습니다. `yield`를 사용하면 `yield` 문 뒤의 코드 블록이 테스트 결과와 관계없이 정리 코드로 실행되며, 정확히 한 번만 yield해야 합니다.

  **매개변수:**
    - **scope** –

      이 픽스처를 공유하는 스코프입니다. `"function"`(기본값), `"class"`, `"module"`, `"package"`, `"session"` 중 하나입니다.

      이 매개변수는 `(fixture_name, config)`를 매개변수로 받는 호출 가능 객체일 수도 있으며, 위에서 언급한 값 중 하나를 담은 `str`을 반환해야 합니다.

      자세한 내용은 문서의 [동적 스코프](../how-to/fixtures.md#dynamic-scope)를 참고하세요.
    - **params** – 픽스처 함수와 이를 사용하는 모든 테스트를 여러 번 호출하게 하는 선택적 매개변수 리스트입니다. 현재 매개변수는 `request.param`에서 사용할 수 있습니다.
    - **autouse** – True이면 이 픽스처를 볼 수 있는 모든 테스트에 대해 픽스처 함수가 활성화됩니다. False(기본값)이면 픽스처를 활성화하려면 명시적 참조가 필요합니다.
    - **ids** – 각각 params에 대응하는 id의 시퀀스로, 테스트 id의 일부가 됩니다. id를 제공하지 않으면 params에서 자동으로 생성됩니다.
    - **name** – 픽스처의 이름입니다. 기본값은 데코레이트된 함수의 이름입니다. 픽스처를 정의한 모듈과 같은 모듈에서 사용하면, 픽스처를 요청하는 함수 인수가 픽스처의 함수 이름을 가리게 됩니다. 이를 해결하는 한 가지 방법은 데코레이트된 함수의 이름을 `fixture_<fixturename>`으로 짓고 `@pytest.fixture(name='<fixturename>')`을 사용하는 것입니다.

### capfd

**튜토리얼**: [stdout/stderr 출력을 캡처하는 방법](../how-to/capture-stdout-stderr.md#captures)

**capfd()**
  파일 디스크립터 `1`과 `2`에 대한 쓰기의 텍스트 캡처를 활성화합니다.

  캡처된 출력은 `capfd.readouterr()` 메서드 호출로 사용할 수 있으며, 이 메서드는 `(out, err)` namedtuple을 반환합니다. `out`과 `err`는 `text` 객체입니다.

  [`CaptureFixture[str]`](#pytest.CaptureFixture "pytest.CaptureFixture")의 인스턴스를 반환합니다.

  예제:

  ```python
  def test_system_echo(capfd):
      os.system('echo "hello"')
      captured = capfd.readouterr()
      assert captured.out == "hello\n"
  ```

### capfdbinary

**튜토리얼**: [stdout/stderr 출력을 캡처하는 방법](../how-to/capture-stdout-stderr.md#captures)

**capfdbinary()**
  파일 디스크립터 `1`과 `2`에 대한 쓰기의 바이트 캡처를 활성화합니다.

  캡처된 출력은 `capfd.readouterr()` 메서드 호출로 사용할 수 있으며, 이 메서드는 `(out, err)` namedtuple을 반환합니다. `out`과 `err`는 `byte` 객체입니다.

  [`CaptureFixture[bytes]`](#pytest.CaptureFixture "pytest.CaptureFixture")의 인스턴스를 반환합니다.

  예제:

  ```python
  def test_system_echo(capfdbinary):
      os.system('echo "hello"')
      captured = capfdbinary.readouterr()
      assert captured.out == b"hello\n"
  ```

### caplog

**튜토리얼**: [로깅을 관리하는 방법](../how-to/logging.md#logging)

**caplog()**
  로그 캡처에 접근하고 제어합니다.

  캡처된 로그는 다음 속성/메서드로 사용할 수 있습니다:

  ```python
  * caplog.messages        -> list of format-interpolated log messages
  * caplog.text            -> string containing formatted log output
  * caplog.records         -> list of logging.LogRecord instances
  * caplog.record_tuples   -> list of (logger_name, level, message) tuples
  * caplog.clear()         -> clear captured records and formatted log output string
  ```

  [`pytest.LogCaptureFixture`](#pytest.LogCaptureFixture "pytest.LogCaptureFixture") 인스턴스를 반환합니다.

**final class LogCaptureFixture**
  로그 캡처에 대한 접근과 제어를 제공합니다.

  **property handler: LogCaptureHandler**
    픽스처가 사용하는 로깅 핸들러를 가져옵니다.

  **get_records(*when*)**
    가능한 테스트 단계 중 하나의 로깅 레코드를 가져옵니다.

    **매개변수:**
      **when** ([*Literal*](../../python/library/typing.md#typing.Literal "(python에서)")*[**'setup'**,* *'call'**,* *'teardown'**]*) – 레코드를 가져올 테스트 단계입니다. 유효한 값은 “setup”, “call”, “teardown”입니다.

    **반환:**
      주어진 단계에서 캡처된 레코드의 리스트입니다.

    **반환 형식:**
      [list](#pytest.WarningsRecorder.list "pytest.WarningsRecorder.list")[[*LogRecord*](../../python/library/logging.md#logging.LogRecord "(python에서)")]

    버전 3.4에 추가.

  **property text: [str](../../python/builtins/stdtypes.md#str "(python에서)")**
    형식화된 로그 텍스트입니다.

  **property records: [list](#pytest.WarningsRecorder.list "pytest.WarningsRecorder.list")[[LogRecord](../../python/library/logging.md#logging.LogRecord "(python에서)")]**
    로그 레코드의 리스트입니다.

  **property record_tuples: [list](#pytest.WarningsRecorder.list "pytest.WarningsRecorder.list")[[tuple](../../python/builtins/stdtypes.md#tuple "(python에서)")[[str](../../python/builtins/stdtypes.md#str "(python에서)"), [int](../../python/builtins/functions.md#int "(python에서)"), [str](../../python/builtins/stdtypes.md#str "(python에서)")]]**
    assertion 비교에 사용하기 위한, 로그 레코드의 간소화된 버전의 리스트입니다.

    튜플의 형식은 다음과 같습니다.

    > (logger_name, log_level, message)

  **property messages: [list](#pytest.WarningsRecorder.list "pytest.WarningsRecorder.list")[[str](../../python/builtins/stdtypes.md#str "(python에서)")]**
    형식 보간이 적용된 로그 메시지의 리스트입니다.

    형식 문자열과 보간용 매개변수를 담고 있는 ‘records’와 달리, 이 리스트의 로그 메시지는 모두 보간되어 있습니다.

    핸들러의 출력을 담고 있는 ‘text’와 달리, 이 리스트의 로그 메시지에는 레벨, 타임스탬프 등이 붙지 않으므로 정확한 비교를 더 안정적으로 할 수 있습니다.

    ([`logging.exception()`](../../python/library/logging.md#logging.exception "(python에서)")이나 로깅 함수의 `exc_info` 또는 `stack_info` 인수에서 나온) 트레이스백이나 스택 정보는 핸들러의 포매터가 추가하는 것이므로 포함되지 않습니다.

    버전 3.7에 추가.

  **clear()**
    로그 레코드 리스트와 캡처된 로그 텍스트를 초기화합니다.

  **set_level(*level*, *logger=None*)**
    테스트가 실행되는 동안 로거의 임곗값 레벨을 설정합니다.

    이 레벨보다 심각도가 낮은 로깅 메시지는 캡처되지 않습니다.

    버전 3.4에서 변경: 이 함수가 변경한 로거의 레벨은 테스트가 끝나면 초깃값으로 복원됩니다.

    요청한 로깅 레벨이 [`logging.disable()`](../../python/library/logging.md#logging.disable "(python에서)")로 비활성화되어 있으면 활성화합니다.

    **매개변수:**
      - **level** ([*int*](../../python/builtins/functions.md#int "(python에서)") *|* [*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – 레벨입니다.
      - **logger** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)") *|* *None*) – 갱신할 로거입니다. 지정하지 않으면 루트 로거입니다.

  **at_level(*level*, *logger=None*)**
    로그 캡처 레벨을 설정하는 컨텍스트 관리자입니다. ‘with’ 문이 끝나면 레벨이 원래 값으로 복원됩니다.

    요청한 로깅 레벨이 [`logging.disable()`](../../python/library/logging.md#logging.disable "(python에서)")로 비활성화되어 있으면 활성화합니다.

    **매개변수:**
      - **level** ([*int*](../../python/builtins/functions.md#int "(python에서)") *|* [*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – 레벨입니다.
      - **logger** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)") *|* *None*) – 갱신할 로거입니다. 지정하지 않으면 루트 로거입니다.

  **filtering(*filter_*)**
    ‘with’ 문 블록 동안 caplog의 [`handler()`](#pytest.LogCaptureFixture.handler "pytest.LogCaptureFixture.handler")에 주어진 필터를 임시로 추가하고, 블록이 끝나면 그 필터를 제거하는 컨텍스트 관리자입니다.

    **매개변수:**
      **filter** – 사용자 지정 [`logging.Filter`](../../python/library/logging.md#logging.Filter "(python에서)") 객체입니다.

    버전 7.5에 추가.

### capsys

**튜토리얼**: [stdout/stderr 출력을 캡처하는 방법](../how-to/capture-stdout-stderr.md#captures)

**capsys()**
  `sys.stdout`과 `sys.stderr`에 대한 쓰기의 텍스트 캡처를 활성화합니다.

  캡처된 출력은 `capsys.readouterr()` 메서드 호출로 사용할 수 있으며, 이 메서드는 `(out, err)` namedtuple을 반환합니다. `out`과 `err`는 `text` 객체입니다.

  [`CaptureFixture[str]`](#pytest.CaptureFixture "pytest.CaptureFixture")의 인스턴스를 반환합니다.

  예제:

  ```python
  def test_output(capsys):
      print("hello")
      captured = capsys.readouterr()
      assert captured.out == "hello\n"
  ```

**class CaptureFixture**
  [`capsys`](#std-fixture-capsys), [`capsysbinary`](#std-fixture-capsysbinary), [`capfd`](#std-fixture-capfd), [`capfdbinary`](#std-fixture-capfdbinary) 픽스처가 반환하는 객체입니다.

  **readouterr()**
    지금까지 캡처된 출력을 읽어 반환하고 내부 버퍼를 초기화합니다.

    **반환:**
      캡처된 내용을 `out`과 `err` 문자열 속성이 있는 namedtuple로 반환합니다.

    **반환 형식:**
      *CaptureResult*

  **disabled()**
    `with` 블록 안에 있는 동안 캡처를 임시로 비활성화합니다.

### capteesys

**튜토리얼**: [stdout/stderr 출력을 캡처하는 방법](../how-to/capture-stdout-stderr.md#captures)

**capteesys()**
  `--capture=`로 정의한 대로 `sys.stdout`과 `sys.stderr`에 대한 쓰기의 텍스트 캡처와 통과 출력을 동시에 활성화합니다.

  캡처된 출력은 `capteesys.readouterr()` 메서드 호출로 사용할 수 있으며, 이 메서드는 `(out, err)` namedtuple을 반환합니다. `out`과 `err`는 `text` 객체입니다.

  출력은 그대로 통과되기도 하므로, `--capture=`로 정의한 대로 “실시간 출력”되거나 보고되거나 둘 다 될 수 있습니다.

  [`CaptureFixture[str]`](#pytest.CaptureFixture "pytest.CaptureFixture")의 인스턴스를 반환합니다.

  예제:

  ```python
  def test_output(capteesys):
      print("hello")
      captured = capteesys.readouterr()
      assert captured.out == "hello\n"
  ```

### capsysbinary

**튜토리얼**: [stdout/stderr 출력을 캡처하는 방법](../how-to/capture-stdout-stderr.md#captures)

**capsysbinary()**
  `sys.stdout`과 `sys.stderr`에 대한 쓰기의 바이트 캡처를 활성화합니다.

  캡처된 출력은 `capsysbinary.readouterr()` 메서드 호출로 사용할 수 있으며, 이 메서드는 `(out, err)` namedtuple을 반환합니다. `out`과 `err`는 `bytes` 객체입니다.

  [`CaptureFixture[bytes]`](#pytest.CaptureFixture "pytest.CaptureFixture")의 인스턴스를 반환합니다.

  예제:

  ```python
  def test_output(capsysbinary):
      print("hello")
      captured = capsysbinary.readouterr()
      assert captured.out == b"hello\n"
  ```

### config.cache

**튜토리얼**: [실패한 테스트를 다시 실행하고 테스트 실행 사이에 상태를 유지하는 방법](../how-to/cache.md#cache)

`config.cache` 객체를 사용하면 다른 플러그인과 픽스처가 테스트 실행 간에 값을 저장하고 가져올 수 있습니다. 픽스처에서 접근하려면 픽스처에 `pytestconfig`를 요청하고 `pytestconfig.cache`로 가져오세요.

내부적으로 캐시 플러그인은 표준 라이브러리 모듈 [`json`](../../python/library/json.md#module-json "(python에서)")의 간단한 `dumps`/`loads` API를 사용합니다.

`config.cache`는 [`pytest.Cache`](#pytest.Cache "pytest.Cache")의 인스턴스입니다:

**final class Cache**
  `cache` 픽스처의 인스턴스입니다.

  **mkdir(*name*)**
    주어진 이름의 디렉터리 경로 객체를 반환합니다.

    디렉터리가 아직 없으면 생성됩니다. 예를 들어 테스트 세션 간에 데이터베이스 덤프를 저장하고 가져오는 등 파일을 관리하는 데 사용할 수 있습니다.

    버전 7.0에 추가.

    **매개변수:**
      **name** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – `/` 구분자가 들어 있지 않은 문자열이어야 합니다. 다른 캐시 사용자와의 충돌을 막기 위해 이름에 플러그인이나 애플리케이션 식별자를 포함하세요.

  **get(*key*, *default*)**
    주어진 키의 캐시된 값을 반환합니다.

    아직 캐시된 값이 없거나 값을 읽을 수 없으면 지정한 기본값을 반환합니다.

    **매개변수:**
      - **key** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – 캐시 디렉터리 밖을 가리키지 않는, `/`로 구분된 값이어야 합니다. 보통 첫 번째 이름은 플러그인이나 애플리케이션의 이름입니다.
      - **default** – 캐시가 없거나 캐시 값이 유효하지 않을 때 반환할 값입니다.

  **set(*key*, *value*)**
    주어진 키에 값을 저장합니다.

    **매개변수:**
      - **key** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – 캐시 디렉터리 밖을 가리키지 않는, `/`로 구분된 값이어야 합니다. 보통 첫 번째 이름은 플러그인이나 애플리케이션의 이름입니다.
      - **value** ([*object*](../../python/builtins/functions.md#object "(python에서)")) – 딕셔너리의 리스트 같은 중첩 타입을 포함해, 기본 Python 타입의 조합이어야 합니다.

### doctest_namespace

**튜토리얼**: [doctest를 실행하는 방법](../how-to/doctest.md#doctest)

**doctest_namespace()**
  doctest의 네임스페이스에 주입될 [`dict`](../../python/builtins/stdtypes.md#dict "(python에서)")를 반환하는 픽스처입니다.

  보통 이 픽스처는 다른 `autouse` 픽스처와 함께 사용합니다:

  ```python
  @pytest.fixture(autouse=True)
  def add_np(doctest_namespace):
      doctest_namespace["np"] = numpy
  ```

  자세한 내용: [‘doctest_namespace’ 픽스처](../how-to/doctest.md#doctest-namespace).

### monkeypatch

**튜토리얼**: [모듈과 환경을 monkeypatch/모의(mock)하는 방법](../how-to/monkeypatch.md#monkeypatching)

**monkeypatch()**
  몽키패치를 위한 편리한 픽스처입니다.

  이 픽스처는 객체, 딕셔너리, [`os.environ`](../../python/library/os.md#os.environ "(python에서)")을 수정하는 다음 메서드를 제공합니다:

  - [`monkeypatch.setattr(obj, name, value, raising=True)`](#pytest.MonkeyPatch.setattr "pytest.MonkeyPatch.setattr")
  - [`monkeypatch.delattr(obj, name, raising=True)`](#pytest.MonkeyPatch.delattr "pytest.MonkeyPatch.delattr")
  - [`monkeypatch.setitem(mapping, name, value)`](#pytest.MonkeyPatch.setitem "pytest.MonkeyPatch.setitem")
  - [`monkeypatch.delitem(obj, name, raising=True)`](#pytest.MonkeyPatch.delitem "pytest.MonkeyPatch.delitem")
  - [`monkeypatch.setenv(name, value, prepend=None)`](#pytest.MonkeyPatch.setenv "pytest.MonkeyPatch.setenv")
  - [`monkeypatch.delenv(name, raising=True)`](#pytest.MonkeyPatch.delenv "pytest.MonkeyPatch.delenv")
  - [`monkeypatch.syspath_prepend(path)`](#pytest.MonkeyPatch.syspath_prepend "pytest.MonkeyPatch.syspath_prepend")
  - [`monkeypatch.chdir(path)`](#pytest.MonkeyPatch.chdir "pytest.MonkeyPatch.chdir")
  - [`monkeypatch.context()`](#pytest.MonkeyPatch.context "pytest.MonkeyPatch.context")

  모든 수정은 요청한 테스트 함수나 픽스처가 끝난 뒤 되돌려집니다. `raising` 매개변수는 설정/삭제 작업에 지정한 대상이 없을 때 [`KeyError`](../../python/builtins/exceptions.md#KeyError "(python에서)")나 [`AttributeError`](../../python/builtins/exceptions.md#AttributeError "(python에서)")를 발생시킬지 결정합니다.

  한정된 범위 안에서 픽스처가 한 수정을 되돌리려면 [`context()`](#pytest.MonkeyPatch.context "pytest.MonkeyPatch.context")를 사용하세요.

  [`MonkeyPatch`](#pytest.MonkeyPatch "pytest.MonkeyPatch") 인스턴스를 반환합니다.

**final class MonkeyPatch**
  속성/항목/환경 변수/syspath를 편리하게 몽키패치하는 헬퍼입니다.

  [`monkeypatch`](#std-fixture-monkeypatch) 픽스처가 반환합니다.

  버전 6.2에서 변경: 이제 픽스처를 사용할 수 없을 때 `pytest.MonkeyPatch()`로 직접 사용할 수도 있습니다. 이 경우 [`with MonkeyPatch.context() as mp:`](#pytest.MonkeyPatch.context "pytest.MonkeyPatch.context")를 사용하거나 [`undo()`](#pytest.MonkeyPatch.undo "pytest.MonkeyPatch.undo")를 명시적으로 호출해야 합니다.

  **classmethod context()**
    새 [`MonkeyPatch`](#pytest.MonkeyPatch "pytest.MonkeyPatch") 객체를 반환하는 컨텍스트 관리자입니다. `with` 블록을 나갈 때 블록 안에서 한 모든 패치를 되돌립니다.

    예제:

    ```python
    import functools

    def test_partial(monkeypatch):
        with monkeypatch.context() as m:
            m.setattr(functools, "partial", 3)
    ```

    모킹하면 pytest 자체가 깨질 수 있는 `stdlib` 함수를 모킹하는 경우처럼, 테스트가 끝나기 전에 일부 패치를 되돌리고 싶은 상황에 유용합니다(예는 [#3290](https://github.com/pytest-dev/pytest/issues/3290) 참고).

  **setattr(*target: [str](../../python/builtins/stdtypes.md#str "(python에서)")*, *name: [object](../../python/builtins/functions.md#object "(python에서)")*, *value: NotSetType = NotSetType.token*, *raising: [bool](../../python/builtins/functions.md#bool "(python에서)") = True*) → [None](../../python/builtins/constants.md#None "(python에서)")**

  **setattr(*target: [object](../../python/builtins/functions.md#object "(python에서)")*, *name: [str](../../python/builtins/stdtypes.md#str "(python에서)")*, *value: [object](../../python/builtins/functions.md#object "(python에서)")*, *raising: [bool](../../python/builtins/functions.md#bool "(python에서)") = True*) → [None](../../python/builtins/constants.md#None "(python에서)")**
    이전 값을 기억해 두고 target의 속성 값을 설정합니다.

    예를 들면 다음과 같습니다.

    ```python
    import os

    monkeypatch.setattr(os, "getcwd", lambda: "/")
    ```

    위 코드는 [`os.getcwd()`](../../python/library/os.md#os.getcwd "(python에서)") 함수를 항상 `"/"`를 반환하는 `lambda`로 바꿉니다.

    편의를 위해 `target`에 문자열을 지정할 수 있으며, 이 문자열은 마지막 부분이 속성 이름인 점으로 구분된 임포트 경로로 해석됩니다:

    ```python
    monkeypatch.setattr("os.getcwd", lambda: "/")
    ```

    `raising`을 False로 설정하지 않은 한, 속성이 없으면 [`AttributeError`](../../python/builtins/exceptions.md#AttributeError "(python에서)")를 발생시킵니다.

    **패치할 위치**

    `monkeypatch.setattr`은 이름이 가리키는 객체를 (임시로) 다른 객체로 바꾸는 방식으로 동작합니다. 하나의 객체를 가리키는 이름은 여러 개일 수 있으므로, 패치가 동작하려면 테스트 대상 시스템이 사용하는 이름을 패치해야 합니다.

    전체 설명은 [`unittest.mock`](../../python/library/unittest.mock.md#module-unittest.mock "(python에서)") 문서의 [Where to patch](../../python/library/unittest.mock.md#where-to-patch "(python에서)") 섹션을 참고하세요. [`unittest.mock.patch()`](../../python/library/unittest.mock.md#unittest.mock.patch "(python에서)")를 위한 설명이지만 `monkeypatch.setattr`에도 적용됩니다.

  **delattr(*target*, *name=NotSetType.token*, *raising=True*)**
    `target`에서 속성 `name`을 삭제합니다.

    `name`을 지정하지 않고 `target`이 문자열이면, 마지막 부분이 속성 이름인 점으로 구분된 임포트 경로로 해석됩니다.

    `raising`을 False로 설정하지 않은 한, 속성이 없으면 AttributeError를 발생시킵니다.

  **setitem(*dic*, *name*, *value*)**
    딕셔너리 항목 `name`을 value로 설정합니다.

  **delitem(*dic*, *name*, *raising=True*)**
    딕셔너리에서 `name`을 삭제합니다.

    `raising`을 False로 설정하지 않은 한, 항목이 없으면 `KeyError`를 발생시킵니다.

  **setenv(*name*, *value*, *prepend=None*)**
    환경 변수 `name`을 `value`로 설정합니다.

    `prepend`가 문자이면 현재 환경 변수 값을 읽어 `value`를 `prepend` 문자로 이어 앞에 붙입니다.

  **delenv(*name*, *raising=True*)**
    환경에서 `name`을 삭제합니다.

    `raising`을 False로 설정하지 않은 한, 환경 변수가 없으면 `KeyError`를 발생시킵니다.

  **syspath_prepend(*path*)**
    임포트 위치의 `sys.path` 리스트 앞에 `path`를 추가합니다.

  **chdir(*path*)**
    현재 작업 디렉터리를 지정한 경로로 변경합니다.

    **매개변수:**
      **path** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)") *|* [*PathLike*](../../python/library/os.md#os.PathLike "(python에서)")*[*[*str*](../../python/builtins/stdtypes.md#str "(python에서)")*]*) – 이동할 경로입니다.

  **undo()**
    이전 변경을 되돌립니다.

    이 호출은 되돌리기 스택을 소진합니다. undo 호출 후 몽키패치를 더 하지 않는 한 두 번째 호출은 아무 효과가 없습니다.

    정리 중에 자동으로 호출되므로 일반적으로 `undo()`를 호출할 필요가 없습니다.

    참고

    하나의 테스트 함수 호출에서는 같은 `monkeypatch` 픽스처를 사용합니다. 테스트 함수 자체와 테스트 픽스처 중 하나가 모두 `monkeypatch`를 사용한다면, `undo()`를 호출할 때 두 함수에서 한 변경이 모두 되돌려집니다.

    대신 [`context()`](#pytest.MonkeyPatch.context "pytest.MonkeyPatch.context")를 사용하는 것이 좋습니다.

### pytestconfig

**pytestconfig()**
  세션의 [`pytest.Config`](#pytest.Config "pytest.Config") 객체를 반환하는 세션 스코프 픽스처입니다.

  예:

  ```python
  def test_foo(pytestconfig):
      if pytestconfig.get_verbosity() > 0:
          ...
  ```

### pytester

버전 6.2에 추가.

pytest 자체를 실행하고 테스트하는 데 사용할 수 있는 [`Pytester`](#pytest.Pytester "pytest.Pytester") 인스턴스를 제공합니다.

pytest를 격리해 실행할 수 있는 빈 디렉터리를 제공하며, 테스트와 설정 파일을 작성하고 기대하는 출력과 비교하는 기능이 들어 있습니다.

사용하려면 최상위 `conftest.py` 파일에 다음을 포함하세요:

```python
pytest_plugins = "pytester"
```

**final class Pytester**
  테스트/설정 파일을 작성하고, pytest를 격리해 실행하고, 기대하는 출력과 비교하는 기능을 제공하며, pytest 플러그인의 블랙박스 테스트에 안성맞춤입니다.

  초기화하는 동안 현재 작업 디렉터리를 [`path`](#pytest.Pytester.path "pytest.Pytester.path")로 변경하고 환경 변수를 수정해, 테스트 실행을 가능한 한 외부 요인으로부터 격리하려고 합니다.

  **exception TimeoutExpired**

  **plugins: [list](#pytest.WarningsRecorder.list "pytest.WarningsRecorder.list")[[str](../../python/builtins/stdtypes.md#str "(python에서)") | [object](../../python/builtins/functions.md#object "(python에서)")]**
    [`parseconfig()`](#pytest.Pytester.parseconfig "pytest.Pytester.parseconfig")와 [`runpytest()`](#pytest.Pytester.runpytest "pytest.Pytester.runpytest")에서 사용할 플러그인의 리스트입니다. 처음에는 빈 리스트이지만 플러그인을 추가할 수 있습니다.

    서브프로세스 모드로 실행할 때는 플러그인을 이름(str)으로 지정하세요. 플러그인 객체를 직접 추가하는 것은 지원되지 않습니다.

  **property path: [Path](../../python/library/pathlib.md#pathlib.Path "(python에서)")**
    파일을 만들고 테스트를 실행하는 등의 용도로 사용하는 임시 디렉터리 경로입니다.

  **make_hook_recorder(*pluginmanager*)**
    [`PytestPluginManager`](#pytest.PytestPluginManager "pytest.PytestPluginManager")에 대한 새 [`HookRecorder`](#pytest.HookRecorder "pytest.HookRecorder")를 만듭니다.

  **chdir()**
    임시 디렉터리로 이동합니다.

    인스턴스를 생성할 때 자동으로 수행됩니다.

  **makefile(*ext*, args*, *kwargs*)**
    테스트 디렉터리에 새 텍스트 파일을 만듭니다.

    **매개변수:**
      - **ext** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – 파일이 사용할 확장자로, 점을 포함합니다. 예: `.py`.
      - **args** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – 모든 args는 문자열로 취급되며 줄바꿈으로 연결됩니다. 결과를 파일 내용으로 기록합니다. 파일 이름은 이 픽스처를 요청하는 테스트 함수를 기반으로 합니다.
      - **kwargs** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – 각 키워드는 파일의 이름이고, 그 값은 파일의 내용으로 기록됩니다.

    **반환:**
      처음으로 만든 파일입니다.

    **반환 형식:**
      [*Path*](../../python/library/pathlib.md#pathlib.Path "(python에서)")

    예제:

    ```python
    pytester.makefile(".txt", "line1", "line2")

    pytester.makefile(".ini", pytest="[pytest]\naddopts=-rs\n")
    ```

    바이너리 파일을 만들려면 [`pathlib.Path.write_bytes()`](../../python/library/pathlib.md#pathlib.Path.write_bytes "(python에서)")를 직접 사용하세요:

    ```python
    filename = pytester.path.joinpath("foo.bin")
    filename.write_bytes(b"...")
    ```

  **makeconftest(*source*)**
    conftest.py 파일을 작성합니다.

    **매개변수:**
      **source** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – 내용입니다.

    **반환:**
      conftest.py 파일입니다.

    **반환 형식:**
      [*Path*](../../python/library/pathlib.md#pathlib.Path "(python에서)")

  **makeini(*source*)**
    tox.ini 파일을 작성합니다.

    **매개변수:**
      **source** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – 내용입니다.

    **반환:**
      tox.ini 파일입니다.

    **반환 형식:**
      [*Path*](../../python/library/pathlib.md#pathlib.Path "(python에서)")

  **maketoml(*source*)**
    pytest.toml 파일을 작성합니다.

    **매개변수:**
      **source** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – 내용입니다.

    **반환:**
      pytest.toml 파일입니다.

    **반환 형식:**
      [*Path*](../../python/library/pathlib.md#pathlib.Path "(python에서)")

    버전 9.0에 추가.

  **getinicfg(*source*)**
    tox.ini 설정 파일의 pytest 섹션을 반환합니다.

  **makepyprojecttoml(*source*)**
    pyproject.toml 파일을 작성합니다.

    **매개변수:**
      **source** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – 내용입니다.

    **반환:**
      pyproject.ini 파일입니다.

    **반환 형식:**
      [*Path*](../../python/library/pathlib.md#pathlib.Path "(python에서)")

    버전 6.0에 추가.

  **makepyfile(args*, *kwargs*)**
    확장자가 .py인 .makefile()의 단축 메서드입니다.

    기본적으로 테스트 이름에 ‘.py’ 확장자를 붙인 이름(예: test_foobar.py)을 사용하며, 기존 파일을 덮어씁니다.

    예제:

    ```python
    def test_something(pytester):
        # Initial file is created test_something.py.
        pytester.makepyfile("foobar")
        # To create multiple files, pass kwargs accordingly.
        pytester.makepyfile(custom="foobar")
        # At this point, both 'test_something.py' & 'custom.py' exist in the test directory.
    ```

  **maketxtfile(args*, *kwargs*)**
    확장자가 .txt인 .makefile()의 단축 메서드입니다.

    기본적으로 테스트 이름에 ‘.txt’ 확장자를 붙인 이름(예: test_foobar.txt)을 사용하며, 기존 파일을 덮어씁니다.

    예제:

    ```python
    def test_something(pytester):
        # Initial file is created test_something.txt.
        pytester.maketxtfile("foobar")
        # To create multiple files, pass kwargs accordingly.
        pytester.maketxtfile(custom="foobar")
        # At this point, both 'test_something.txt' & 'custom.txt' exist in the test directory.
    ```

  **syspathinsert(*path=None*)**
    sys.path 앞에 디렉터리를 추가합니다. 기본값은 [`path`](#pytest.Pytester.path "pytest.Pytester.path")입니다.

    각 테스트가 끝나 이 객체가 소멸할 때 자동으로 되돌려집니다.

    **매개변수:**
      **path** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)") *|* [*PathLike*](../../python/library/os.md#os.PathLike "(python에서)")*[*[*str*](../../python/builtins/stdtypes.md#str "(python에서)")*]* *|* *None*) – 경로입니다.

  **mkdir(*name*)**
    새 (하위) 디렉터리를 만듭니다.

    **매개변수:**
      **name** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)") *|* [*PathLike*](../../python/library/os.md#os.PathLike "(python에서)")*[*[*str*](../../python/builtins/stdtypes.md#str "(python에서)")*]*) – pytester 경로를 기준으로 한 디렉터리의 이름입니다.

    **반환:**
      만들어진 디렉터리입니다.

    **반환 형식:**
      [pathlib.Path](../../python/library/pathlib.md#pathlib.Path "(python에서)")

  **mkpydir(*name*)**
    새 Python 패키지를 만듭니다.

    Python 패키지로 인식되도록 빈 `__init__.py` 파일이 있는 (하위) 디렉터리를 만듭니다.

  **copy_example(*name=None*)**
    프로젝트 디렉터리의 파일을 testdir로 복사합니다.

    **매개변수:**
      **name** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)") *|* *None*) – 복사할 파일의 이름입니다.

    **반환:**
      복사된 디렉터리의 경로입니다(`self.path` 안).

    **반환 형식:**
      [pathlib.Path](../../python/library/pathlib.md#pathlib.Path "(python에서)")

  **getnode(*config*, *arg*)**
    파일의 수집 노드를 가져옵니다.

    **매개변수:**
      - **config** ([*Config*](#pytest.Config "_pytest.config.Config")) – pytest config입니다. 생성 방법은 [`parseconfig()`](#pytest.Pytester.parseconfig "pytest.Pytester.parseconfig")와 [`parseconfigure()`](#pytest.Pytester.parseconfigure "pytest.Pytester.parseconfigure")를 참고하세요.
      - **arg** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)") *|* [*PathLike*](../../python/library/os.md#os.PathLike "(python에서)")*[*[*str*](../../python/builtins/stdtypes.md#str "(python에서)")*]*) – 파일의 경로입니다.

    **반환:**
      노드입니다.

    **반환 형식:**
      [*Collector*](#pytest.Collector "_pytest.nodes.Collector") | [*Item*](#pytest.Item "_pytest.nodes.Item")

  **getpathnode(*path*)**
    파일의 수집 노드를 반환합니다.

    [`getnode()`](#pytest.Pytester.getnode "pytest.Pytester.getnode")와 비슷하지만 [`parseconfigure()`](#pytest.Pytester.parseconfigure "pytest.Pytester.parseconfigure")를 사용해 (설정된) pytest Config 인스턴스를 만듭니다.

    **매개변수:**
      **path** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)") *|* [*PathLike*](../../python/library/os.md#os.PathLike "(python에서)")*[*[*str*](../../python/builtins/stdtypes.md#str "(python에서)")*]*) – 파일의 경로입니다.

    **반환:**
      노드입니다.

    **반환 형식:**
      [*Collector*](#pytest.Collector "_pytest.nodes.Collector") | [*Item*](#pytest.Item "_pytest.nodes.Item")

  **genitems(*colitems*)**
    수집 노드에서 모든 테스트 항목을 생성합니다.

    수집 노드를 재귀적으로 탐색해 그 안에 있는 모든 테스트 항목의 리스트를 반환합니다.

    **매개변수:**
      **colitems** ([*Sequence*](../../python/library/collections.abc.md#collections.abc.Sequence "(python에서)")*[*[*Item*](#pytest.Item "_pytest.nodes.Item") *|* [*Collector*](#pytest.Collector "_pytest.nodes.Collector")*]*) – 수집 노드들입니다.

    **반환:**
      수집된 항목들입니다.

    **반환 형식:**
      [list](#pytest.WarningsRecorder.list "pytest.WarningsRecorder.list")[[*Item*](#pytest.Item "_pytest.nodes.Item")]

  **runitem(*source*)**
    “test_func” Item을 실행합니다.

    호출하는 테스트 인스턴스(테스트 메서드를 담은 클래스)는 `.getrunner()` 메서드를 제공해야 하며, 이 메서드는 단일 항목의 테스트 프로토콜을 실행할 수 있는 러너(예: `_pytest.runner.runtestprotocol`)를 반환해야 합니다.

  **inline_runsource(*source*, cmdlineargs*)**
    `pytest.main()`을 사용해 프로세스 안에서 테스트 모듈을 실행합니다.

    “source”를 임시 파일에 쓰고 그 파일에 대해 `pytest.main()`을 실행한 뒤, 결과에 대한 [`HookRecorder`](#pytest.HookRecorder "pytest.HookRecorder") 인스턴스를 반환합니다.

    **매개변수:**
      - **source** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – 테스트 모듈의 소스 코드입니다.
      - **cmdlineargs** – 사용할 추가 명령줄 인수입니다.

  **inline_genitems(args*)**
    프로세스 안에서 `pytest.main(['--collect-only'])`를 실행합니다.

    [`inline_run()`](#pytest.Pytester.inline_run "pytest.Pytester.inline_run")처럼 [`pytest.main()`](#pytest.main "pytest.main") 함수를 실행해 테스트 프로세스 자체 안에서 pytest 전체를 실행하지만, 수집된 항목과 [`HookRecorder`](#pytest.HookRecorder "pytest.HookRecorder") 인스턴스의 튜플을 반환합니다.

  **inline_run(args*, *plugins=()*, *no_reraise_ctrlc=False*)**
    프로세스 안에서 `pytest.main()`을 실행하고 HookRecorder를 반환합니다.

    [`pytest.main()`](#pytest.main "pytest.main") 함수를 실행해 테스트 프로세스 자체 안에서 pytest 전체를 실행합니다. 따라서 [`runpytest()`](#pytest.Pytester.runpytest "pytest.Pytester.runpytest")의 stdout/stderr를 비교하는 것보다 그 실행에 대한 더 자세한 결과를 제공하는 [`HookRecorder`](#pytest.HookRecorder "pytest.HookRecorder") 인스턴스를 반환할 수 있습니다.

    **매개변수:**
      - **args** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)") *|* [*PathLike*](../../python/library/os.md#os.PathLike "(python에서)")*[*[*str*](../../python/builtins/stdtypes.md#str "(python에서)")*]*) – [`pytest.main()`](#pytest.main "pytest.main")에 전달할 명령줄 인수입니다.
      - **plugins** – `pytest.main()` 인스턴스가 사용할 추가 플러그인 인스턴스입니다.
      - **no_reraise_ctrlc** ([*bool*](../../python/builtins/functions.md#bool "(python에서)")) – 일반적으로 자식 실행의 키보드 인터럽트를 다시 발생시킵니다. True이면 KeyboardInterrupt 예외를 잡습니다.

  **runpytest_inprocess(args*, *kwargs*)**
    프로세스 안에서 pytest를 실행한 결과를 반환하며, self.runpytest()가 제공하는 것과 비슷한 인터페이스를 제공합니다.

  **runpytest(args*, *kwargs*)**
    명령줄 옵션 “–runpytest”에 따라 pytest를 인라인 또는 서브프로세스로 실행하고 [`RunResult`](#pytest.RunResult "pytest.RunResult")를 반환합니다.

  **parseconfig(args*)**
    주어진 명령줄 인수로 만든 새 pytest [`pytest.Config`](#pytest.Config "pytest.Config") 인스턴스를 반환합니다.

    _pytest.config의 pytest 부트스트랩 코드를 호출해 새 [`pytest.PytestPluginManager`](#pytest.PytestPluginManager "pytest.PytestPluginManager")를 만들고, [`pytest_cmdline_parse`](#std-hook-pytest_cmdline_parse) 훅을 호출해 새 [`pytest.Config`](#pytest.Config "pytest.Config") 인스턴스를 만듭니다.

    [`plugins`](#pytest.Pytester.plugins "pytest.Pytester.plugins")를 채워 두었다면, 플러그인 관리자에 등록할 플러그인 모듈이어야 합니다.

  **parseconfigure(args*)**
    설정된 새 pytest Config 인스턴스를 반환합니다.

    [`parseconfig()`](#pytest.Pytester.parseconfig "pytest.Pytester.parseconfig")처럼 새 [`pytest.Config`](#pytest.Config "pytest.Config") 인스턴스를 반환하지만 [`pytest_configure`](#std-hook-pytest_configure) 훅도 호출합니다.

  **getitem(*source*, *funcname='test_func'*)**
    테스트 함수의 테스트 항목을 반환합니다.

    소스를 Python 파일에 쓰고 그 모듈에 대해 pytest의 수집을 실행한 뒤, 요청한 함수 이름의 테스트 항목을 반환합니다.

    **매개변수:**
      - **source** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)") *|* [*PathLike*](../../python/library/os.md#os.PathLike "(python에서)")*[*[*str*](../../python/builtins/stdtypes.md#str "(python에서)")*]*) – 모듈 소스입니다.
      - **funcname** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – 테스트 항목을 반환할 테스트 함수의 이름입니다.

    **반환:**
      테스트 항목입니다.

    **반환 형식:**
      [*Item*](#pytest.Item "_pytest.nodes.Item")

  **getitems(*source*)**
    모듈에서 수집한 모든 테스트 항목을 반환합니다.

    소스를 Python 파일에 쓰고 그 모듈에 대해 pytest의 수집을 실행한 뒤, 그 안에 있는 모든 테스트 항목을 반환합니다.

  **getmodulecol(*source*, *configargs=()*, *, *withinit=False*)**
    `source`의 모듈 수집 노드를 반환합니다.

    [`makepyfile()`](#pytest.Pytester.makepyfile "pytest.Pytester.makepyfile")을 사용해 `source`를 파일에 쓴 다음 pytest 수집을 실행하고, 테스트 모듈의 수집 노드를 반환합니다.

    **매개변수:**
      - **source** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)") *|* [*PathLike*](../../python/library/os.md#os.PathLike "(python에서)")*[*[*str*](../../python/builtins/stdtypes.md#str "(python에서)")*]*) – 수집할 모듈의 소스 코드입니다.
      - **configargs** – [`parseconfigure()`](#pytest.Pytester.parseconfigure "pytest.Pytester.parseconfigure")에 전달할 추가 인수입니다.
      - **withinit** ([*bool*](../../python/builtins/functions.md#bool "(python에서)")) – 패키지가 되도록 같은 디렉터리에 `__init__.py` 파일도 쓸지 여부입니다.

  **collect_by_name(*modcol*, *name*)**
    모듈 수집에서 주어진 이름의 수집 노드를 반환합니다.

    모듈 수집 노드에서 주어진 이름과 일치하는 수집 노드를 찾습니다.

    **매개변수:**
      - **modcol** ([*Collector*](#pytest.Collector "_pytest.nodes.Collector")) – 모듈 수집 노드입니다. [`getmodulecol()`](#pytest.Pytester.getmodulecol "pytest.Pytester.getmodulecol")을 참고하세요.
      - **name** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – 반환할 노드의 이름입니다.

  **popen(*cmdargs*, *stdout=-1*, *stderr=-1*, *stdin=NotSetType.token*, *kw*)**
    [`subprocess.Popen`](../../python/library/subprocess.md#subprocess.Popen "(python에서)")을 호출합니다.

    현재 작업 디렉터리가 `PYTHONPATH`에 있도록 한 상태로 [`subprocess.Popen`](../../python/library/subprocess.md#subprocess.Popen "(python에서)")을 호출합니다.

    아마도 대신 [`run()`](#pytest.Pytester.run "pytest.Pytester.run")을 사용하는 편이 좋을 것입니다.

  **run(cmdargs*, *timeout=None*, *stdin=NotSetType.token*)**
    인수와 함께 명령을 실행합니다.

    [`subprocess.Popen`](../../python/library/subprocess.md#subprocess.Popen "(python에서)")을 사용해 프로세스를 실행하고 stdout과 stderr를 저장합니다.

    **매개변수:**
      - **cmdargs** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)") *|* [*PathLike*](../../python/library/os.md#os.PathLike "(python에서)")*[*[*str*](../../python/builtins/stdtypes.md#str "(python에서)")*]*) – [`subprocess.Popen`](../../python/library/subprocess.md#subprocess.Popen "(python에서)")에 전달할 인수 시퀀스입니다. 경로류 객체는 자동으로 [`str`](../../python/builtins/stdtypes.md#str "(python에서)")로 변환됩니다.
      - **timeout** ([*float*](../../python/builtins/functions.md#float "(python에서)") *|* *None*) – 타임아웃되어 [`Pytester.TimeoutExpired`](#pytest.Pytester.TimeoutExpired "pytest.Pytester.TimeoutExpired")를 발생시킬 때까지의 시간(초)입니다.
      - **stdin** (*_pytest.compat.NotSetType* *|* [*bytes*](../../python/builtins/stdtypes.md#bytes "(python에서)") *|* *IO**[**Any**]* *|* [*int*](../../python/builtins/functions.md#int "(python에서)")) –

        선택적 표준 입력입니다.

        - `CLOSE_STDIN`(기본값)이면 이 메서드는 `stdin=subprocess.PIPE`로 [`subprocess.Popen`](../../python/library/subprocess.md#subprocess.Popen "(python에서)")을 호출하고, 새 명령이 시작된 직후 표준 입력을 닫습니다.
        - [`bytes`](../../python/builtins/stdtypes.md#bytes "(python에서)") 타입이면 그 바이트를 명령의 표준 입력으로 보냅니다.
        - 그 밖의 경우에는 [`subprocess.Popen`](../../python/library/subprocess.md#subprocess.Popen "(python에서)")에 그대로 전달됩니다. 이 경우에 대한 자세한 내용은 [`subprocess.Popen`](../../python/library/subprocess.md#subprocess.Popen "(python에서)")의 `stdin` 매개변수 문서를 참고하세요.

    **반환:**
      결과입니다.

    **반환 형식:**
      [*RunResult*](#pytest.RunResult "_pytest.pytester.RunResult")

  **runpython(*script*)**
    sys.executable을 인터프리터로 사용해 Python 스크립트를 실행합니다.

  **runpython_c(*command*)**
    `python -c "command"`를 실행합니다.

  **runpytest_subprocess(args*, *timeout=None*)**
    주어진 인수로 pytest를 서브프로세스로 실행합니다.

    [`plugins`](#pytest.Pytester.plugins "pytest.Pytester.plugins") 리스트에 추가된 플러그인은 `-p` 명령줄 옵션으로 추가됩니다. 또한 `--basetemp`를 사용해 임시 파일과 디렉터리를 “runpytest-” 접두사가 붙은 번호 매긴 디렉터리에 두어, 임시 파일과 디렉터리를 위한 pytest의 일반적인 번호 매긴 위치와 충돌하지 않게 합니다.

    **매개변수:**
      - **args** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)") *|* [*PathLike*](../../python/library/os.md#os.PathLike "(python에서)")*[*[*str*](../../python/builtins/stdtypes.md#str "(python에서)")*]*) – pytest 서브프로세스에 전달할 인수 시퀀스입니다.
      - **timeout** ([*float*](../../python/builtins/functions.md#float "(python에서)") *|* *None*) – 타임아웃되어 [`Pytester.TimeoutExpired`](#pytest.Pytester.TimeoutExpired "pytest.Pytester.TimeoutExpired")를 발생시킬 때까지의 시간(초)입니다.

    **반환:**
      결과입니다.

    **반환 형식:**
      [*RunResult*](#pytest.RunResult "_pytest.pytester.RunResult")

  **spawn_pytest(*string*, *expect_timeout=10.0*)**
    pexpect를 사용해 pytest를 실행합니다.

    올바른 pytest를 사용하도록 하고 임시 디렉터리 위치를 준비합니다.

    pexpect 자식 프로세스를 반환합니다.

  **spawn(*cmd*, *expect_timeout=10.0*)**
    pexpect를 사용해 명령을 실행합니다.

    pexpect 자식 프로세스를 반환합니다.

**final class RunResult**
  [`Pytester`](#pytest.Pytester "pytest.Pytester")에서 명령을 실행한 결과입니다.

  **ret: [int](../../python/builtins/functions.md#int "(python에서)") | [ExitCode](#pytest.ExitCode "pytest.ExitCode")**
    반환값입니다.

  **outlines**
    stdout에서 캡처한 줄의 리스트입니다.

  **errlines**
    stderr에서 캡처한 줄의 리스트입니다.

  **stdout**
    stdout의 [`LineMatcher`](#pytest.LineMatcher "pytest.LineMatcher")입니다.

    예를 들어 stdout을 재구성하려면 [`str(stdout)`](#pytest.LineMatcher.__str__ "pytest.LineMatcher.__str__")를, 또는 흔히 사용되는 [`stdout.fnmatch_lines()`](#pytest.LineMatcher.fnmatch_lines "pytest.LineMatcher.fnmatch_lines") 메서드를 사용하세요.

  **stderr**
    stderr의 [`LineMatcher`](#pytest.LineMatcher "pytest.LineMatcher")입니다.

  **duration**
    소요 시간(초)입니다.

  **parseoutcomes()**
    테스트 프로세스가 생성한 터미널 출력을 파싱해 얻은 결과 명사 -> 개수의 딕셔너리를 반환합니다.

    반환되는 명사는 항상 복수형입니다:

    ```python
    ======= 1 failed, 1 passed, 1 warning, 1 error in 0.13s ====
    ```

    `{"failed": 1, "passed": 1, "warnings": 1, "errors": 1}`을 반환합니다.

    이 메서드는 pytest의 표준 터미널 요약을 파싱합니다. 그 요약을 수정하거나 제거하는 플러그인이 있으면 결과를 얻지 못할 수 있습니다.

  **classmethod parse_summary_nouns(*lines*)**
    pytest 터미널 요약 줄에서 명사를 추출합니다.

    일관성을 위해 항상 복수형 명사를 반환합니다:

    ```python
    ======= 1 failed, 1 passed, 1 warning, 1 error in 0.13s ====
    ```

    `{"failed": 1, "passed": 1, "warnings": 1, "errors": 1}`을 반환합니다.

  **assert_outcomes(*passed=0*, *skipped=0*, *failed=0*, *errors=0*, *xpassed=0*, *xfailed=0*, *warnings=None*, *deselected=None*)**
    테스트 실행의 텍스트 출력에 지정한 결과가 각각의 개수로 나타나는지 확인합니다(0은 발생하지 않았음을 뜻합니다).

    `warnings`와 `deselected`는 None이 아닐 때만 검사합니다.

    이 메서드에는 pytest의 표준 터미널 요약이 필요합니다. [`parseoutcomes()`](#pytest.RunResult.parseoutcomes "pytest.RunResult.parseoutcomes")를 참고하세요.

**class LineMatcher**
  텍스트를 유연하게 일치시킵니다.

  명령의 출력 같은 큰 텍스트를 테스트하기 위한 편의 클래스입니다.

  생성자는 끝의 줄바꿈을 제외한 줄의 리스트, 즉 `text.splitlines()`를 받습니다.

  **__str__()**
    원본 텍스트 전체를 반환합니다.

    버전 6.2에 추가: 이전 버전에서는 [`str()`](#pytest.LineMatcher.str "pytest.LineMatcher.str")을 사용할 수 있습니다.

  **fnmatch_lines_random(*lines2*)**
    줄이 순서와 관계없이 출력에 있는지 확인합니다([`fnmatch.fnmatch()`](../../python/library/fnmatch.md#fnmatch.fnmatch "(python에서)") 사용).

  **re_match_lines_random(*lines2*)**
    줄이 순서와 관계없이 출력에 있는지 확인합니다([`re.match()`](../../python/library/re.md#re.match "(python에서)") 사용).

  **get_lines_after(*fnline*)**
    텍스트에서 주어진 줄 다음에 오는 모든 줄을 반환합니다.

    주어진 줄에는 glob 와일드카드가 들어갈 수 있습니다.

  **fnmatch_lines(*lines2*, *, *consecutive=False*)**
    줄이 출력에 있는지 확인합니다([`fnmatch.fnmatch()`](../../python/library/fnmatch.md#fnmatch.fnmatch "(python에서)") 사용).

    인수는 일치해야 하는 줄의 리스트이며 glob 와일드카드를 사용할 수 있습니다. 일치하지 않으면 pytest.fail()이 호출됩니다. 일치한 것과 일치하지 않은 것도 오류 메시지에 함께 표시됩니다.

    **매개변수:**
      - **lines2** ([*Sequence*](../../python/library/collections.abc.md#collections.abc.Sequence "(python에서)")*[*[*str*](../../python/builtins/stdtypes.md#str "(python에서)")*]*) – 일치시킬 문자열 패턴입니다.
      - **consecutive** ([*bool*](../../python/builtins/functions.md#bool "(python에서)")) – 줄을 연속으로 일치시킬지 여부입니다.

  **re_match_lines(*lines2*, *, *consecutive=False*)**
    줄이 출력에 있는지 확인합니다([`re.match()`](../../python/library/re.md#re.match "(python에서)") 사용).

    인수는 `re.match`를 사용해 일치해야 하는 줄의 리스트입니다. 일치하지 않으면 pytest.fail()이 호출됩니다.

    일치한 것과 일치하지 않은 것도 오류 메시지에 함께 표시됩니다.

    **매개변수:**
      - **lines2** ([*Sequence*](../../python/library/collections.abc.md#collections.abc.Sequence "(python에서)")*[*[*str*](../../python/builtins/stdtypes.md#str "(python에서)")*]*) – 일치시킬 문자열 패턴입니다.
      - **consecutive** ([*bool*](../../python/builtins/functions.md#bool "(python에서)")) – 줄을 연속으로 일치시킬지 여부입니다.

  **no_fnmatch_line(*pat*)**
    `fnmatch.fnmatch`를 사용해, 캡처된 줄이 주어진 패턴과 일치하지 않는지 확인합니다.

    **매개변수:**
      **pat** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – 줄과 비교할 패턴입니다.

  **no_re_match_line(*pat*)**
    `re.match`를 사용해, 캡처된 줄이 주어진 패턴과 일치하지 않는지 확인합니다.

    **매개변수:**
      **pat** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – 줄과 비교할 정규식입니다.

  **str()**
    원본 텍스트 전체를 반환합니다.

**final class HookRecorder**
  플러그인 관리자에서 호출된 모든 훅을 기록합니다.

  훅 기록기는 [`Pytester`](#pytest.Pytester "pytest.Pytester")가 만듭니다.

  플러그인 관리자의 모든 훅 호출을 감싸, 정상 호출을 전파하기 전에 각 호출을 기록합니다.

  **getcalls(*names*)**
    주어진 이름(들)의 훅에 대해 기록된 모든 호출을 가져옵니다.

  **matchreport(*inamepart=''*, *names=('pytest_runtest_logreport', 'pytest_collectreport')*, *when=None*)**
    점으로 구분된 임포트 경로가 일치하는 testreport를 반환합니다.

**final class RecordedHookCall**
  기록된 훅 호출입니다.

  훅 호출의 인수는 속성으로 설정됩니다. 예:

  ```python
  calls = hook_recorder.getcalls("pytest_runtest_setup")
  # Suppose pytest_runtest_setup was called once with `item=an_item`.
  assert calls[0].item is an_item
  ```

### record_property

**튜토리얼**: [record_property](../how-to/output.md#record-property-example)

**record_property()**
  호출하는 테스트에 추가 속성을 더합니다.

  사용자 속성은 테스트 보고서의 일부가 되며, JUnit XML처럼 설정된 리포터에서 사용할 수 있습니다.

  이 픽스처는 `name, value`로 호출할 수 있습니다. 값은 자동으로 XML 인코딩됩니다.

  예:

  ```python
  def test_function(record_property):
      record_property("example_key", 1)
  ```

### record_testsuite_property

**튜토리얼**: [record_testsuite_property](../how-to/output.md#record-testsuite-property-example)

**record_testsuite_property()**
  루트 `<testsuite>`의 자식으로 새 `<property>` 태그를 기록합니다.

  전체 테스트 스위트에 대한 전역 정보를 쓰는 데 적합하며, `xunit2` JUnit 계열과 호환됩니다.

  `(name, value)`로 호출하는 `session` 스코프 픽스처입니다. 예:

  ```python
  def test_foo(record_testsuite_property):
      record_testsuite_property("ARCH", "PPC")
      record_testsuite_property("STORAGE_TYPE", "CEPH")
  ```

  **매개변수:**
    - **name** – 속성 이름입니다.
    - **value** – 속성 값입니다. 문자열로 변환됩니다.

  경고

  현재 이 픽스처는 [pytest-xdist](https://github.com/pytest-dev/pytest-xdist) 플러그인과 함께 **동작하지 않습니다**. 자세한 내용은 [#7767](https://github.com/pytest-dev/pytest/issues/7767)을 참고하세요.

### recwarn

**튜토리얼**: [경고 기록하기](../how-to/capture-warnings.md#recwarn)

**recwarn()**
  테스트 함수가 발생시킨 모든 경고를 기록하는 [`WarningsRecorder`](#pytest.WarningsRecorder "_pytest.recwarn.WarningsRecorder") 인스턴스를 반환합니다.

  경고 범주에 대한 정보는 [경고를 캡처하는 방법](../how-to/capture-warnings.md#warnings)을 참고하세요.

**class WarningsRecorder**
  발생한 경고를 기록하는 컨텍스트 관리자입니다.

  기록된 각 경고는 `warnings.WarningMessage`의 인스턴스입니다.

  `warnings.catch_warnings`를 바탕으로 수정했습니다.

  참고

  `DeprecationWarning`과 `PendingDeprecationWarning`은 다르게 취급됩니다. [코드가 사용 중단 경고를 일으키는지 확인하기](../how-to/capture-warnings.md#ensuring-function-triggers)를 참고하세요.

  **property list: [list](#pytest.WarningsRecorder.list "pytest.WarningsRecorder.list")[WarningMessage]**
    기록된 경고의 리스트입니다.

  **__getitem__(*i*)**
    인덱스로 기록된 경고를 가져옵니다.

  **__iter__()**
    기록된 경고를 순회합니다.

  **__len__()**
    기록된 경고의 수입니다.

  **pop(*cls=<class 'Warning'>*)**
    `cls`의 인스턴스이면서 다른 일치 항목의 자식 클래스 인스턴스가 아닌, 첫 번째 기록된 경고를 꺼냅니다. 일치하는 것이 없으면 `AssertionError`를 발생시킵니다.

  **clear()**
    기록된 경고 리스트를 비웁니다.

### request

**예제**: [명령줄 옵션에 따라 테스트 함수에 다른 값 전달하기](../example/simple.md#request-example)

`request` 픽스처는 요청하는 테스트 함수의 정보를 제공하는 특별한 픽스처입니다.

**class FixtureRequest**
  `request` 픽스처의 타입입니다.

  request 객체는 요청하는 테스트 컨텍스트에 대한 접근을 제공하며, 픽스처가 매개변수화된 경우 `param` 속성이 있습니다.

  **fixturename: [Final](../../python/library/typing.md#typing.Final "(python에서)")**
    이 요청의 대상이 되는 픽스처입니다.

  **property scope: [Literal](../../python/library/typing.md#typing.Literal "(python에서)")['session', 'package', 'module', 'class', 'function']**
    스코프 문자열로, “function”, “class”, “module”, “package”, “session” 중 하나입니다.

  **property fixturenames: [list](#pytest.WarningsRecorder.list "pytest.WarningsRecorder.list")[[str](../../python/builtins/stdtypes.md#str "(python에서)")]**
    이 요청에서 활성화된 모든 픽스처의 이름입니다.

  **abstract property node: [Any](../../python/library/typing.md#typing.Any "(python에서)")**
    기반이 되는 수집 노드입니다(현재 요청 스코프에 따라 다릅니다).

  **property config: [Config](#pytest.Config "_pytest.config.Config")**
    이 요청과 연관된 pytest config 객체입니다.

  **property function**
    요청이 함수 단위 스코프를 가지면 테스트 함수 객체입니다.

  **property cls**
    테스트 함수가 수집된 클래스입니다(None일 수 있음).

  **property instance**
    테스트 함수가 수집된 인스턴스입니다(None일 수 있음).

  **property module**
    테스트 함수가 수집된 Python 모듈 객체입니다.

  **property path: [Path](../../python/library/pathlib.md#pathlib.Path "(python에서)")**
    테스트 함수가 수집된 경로입니다.

  **property keywords: [MutableMapping](../../python/library/collections.abc.md#collections.abc.MutableMapping "(python에서)")[[str](../../python/builtins/stdtypes.md#str "(python에서)"), [Any](../../python/library/typing.md#typing.Any "(python에서)")]**
    기반 노드의 [`keywords`](#pytest.nodes.Node.keywords "_pytest.nodes.Node.keywords")입니다.

  **property session: [Session](#pytest.Session "_pytest.main.Session")**
    Pytest 세션 객체입니다.

  **abstractmethod addfinalizer(*finalizer*)**
    요청하는 테스트 컨텍스트 안의 마지막 테스트가 실행을 마친 뒤 인수 없이 호출될 파이널라이저/정리 함수를 추가합니다.

  **applymarker(*marker*)**
    이 픽스처가 실행되는 테스트에 마커를 적용합니다.

    테스트 함수를 데코레이트하면 그 함수의 모든 호출에 마크가 적용되는 것과 달리, 이 메서드는 요청의 `node`에 마커를 추가합니다. 함수 스코프 픽스처에서는 현재 준비 중인 단일 테스트 호출입니다.

    **매개변수:**
      **marker** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)") *|* [*MarkDecorator*](#pytest.MarkDecorator "_pytest.mark.structures.MarkDecorator")) – `pytest.mark.NAME(...)` 호출로 만든 객체입니다.

  **raiseerror(*msg*)**
    FixtureLookupError 예외를 발생시킵니다.

    **매개변수:**
      **msg** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)") *|* *None*) – 선택적인 사용자 지정 오류 메시지입니다.

  **getfixturevalue(*argname*)**
    이름이 지정된 픽스처 함수를 동적으로 실행합니다.

    가능하면 함수 인수로 픽스처를 선언하는 것이 좋습니다. 하지만 다른 픽스처를 사용할지를 테스트 준비 시점에만 결정할 수 있다면, 픽스처나 테스트 함수 본문 안에서 이 함수를 사용해 픽스처를 가져올 수 있습니다.

    이 메서드는 테스트 준비 단계나 테스트 실행 단계에서 사용할 수 있습니다. 정리 단계에서는 사용하지 마세요.

    버전 9.1에서 변경: 정리 중에 `request.getfixturevalue()`를 호출해 아직 요청되지 않은 픽스처를 요청하는 것은 [사용 중단되었습니다](../deprecations.md#dynamic-fixture-request-during-teardown).

    **매개변수:**
      **argname** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – 픽스처 이름입니다.

    **예외 발생:**
      [**pytest.FixtureLookupError**](#pytest.FixtureLookupError "pytest.FixtureLookupError") – 주어진 픽스처를 찾을 수 없는 경우.

### subtests

`subtests` 픽스처를 사용하면 테스트 함수 안에서 서브테스트를 선언할 수 있습니다.

**튜토리얼**: [서브테스트를 사용하는 방법](../how-to/subtests.md#subtests)

**class Subtests**
  서브테스트 픽스처로, [`test()`](#pytest.Subtests.test "pytest.Subtests.test") 메서드를 통해 테스트 함수 안에서 서브테스트를 선언할 수 있게 합니다.

  **test(*msg=None*, *kwargs*)**
    서브테스트용 컨텍스트 관리자입니다. 서브테스트 범위 안에서 발생한 예외를 잡아 assertion 실패와 오류를 개별적으로 보고합니다.

    #### 사용법

    ```python
    def test(subtests):
        for i in range(5):
            with subtests.test("custom message", i=i):
                assert i % 2 == 0
    ```

    **param msg:**
      지정하면 서브테스트가 실패했을 때 테스트 보고서에 이 메시지가 표시됩니다.

    **param kwargs:**
      서브테스트 보고서에 함께 추가되는 임의의 값입니다.

### testdir

[`pytester`](#std-fixture-pytester)와 같지만, 해당하는 경우 메서드가 레거시 `py.path.local` 객체를 대신 반환하는 인스턴스를 제공합니다.

새 코드에서는 [`testdir`](#std-fixture-testdir)를 피하고 [`pytester`](#std-fixture-pytester)를 사용해야 합니다.

**final class Testdir**
  [`Pytester`](#pytest.Pytester "pytest.Pytester")와 비슷하지만, 이 클래스는 대신 레거시 legacy_path 객체로 동작합니다.

  모든 메서드는 내부 [`Pytester`](#pytest.Pytester "pytest.Pytester") 인스턴스로 전달하기만 하며, 필요하면 결과를 `legacy_path` 객체로 변환합니다.

  **exception TimeoutExpired**

  **property tmpdir: LocalPath**
    테스트가 실행되는 임시 디렉터리입니다.

  **make_hook_recorder(*pluginmanager*)**
    [`Pytester.make_hook_recorder()`](#pytest.Pytester.make_hook_recorder "pytest.Pytester.make_hook_recorder")를 참고하세요.

  **chdir()**
    [`Pytester.chdir()`](#pytest.Pytester.chdir "pytest.Pytester.chdir")를 참고하세요.

  **makefile(*ext*, args*, *kwargs*)**
    [`Pytester.makefile()`](#pytest.Pytester.makefile "pytest.Pytester.makefile")을 참고하세요.

  **makeconftest(*source*)**
    [`Pytester.makeconftest()`](#pytest.Pytester.makeconftest "pytest.Pytester.makeconftest")를 참고하세요.

  **makeini(*source*)**
    [`Pytester.makeini()`](#pytest.Pytester.makeini "pytest.Pytester.makeini")를 참고하세요.

  **getinicfg(*source*)**
    [`Pytester.getinicfg()`](#pytest.Pytester.getinicfg "pytest.Pytester.getinicfg")를 참고하세요.

  **makepyprojecttoml(*source*)**
    [`Pytester.makepyprojecttoml()`](#pytest.Pytester.makepyprojecttoml "pytest.Pytester.makepyprojecttoml")을 참고하세요.

  **makepyfile(args*, *kwargs*)**
    [`Pytester.makepyfile()`](#pytest.Pytester.makepyfile "pytest.Pytester.makepyfile")을 참고하세요.

  **maketxtfile(args*, *kwargs*)**
    [`Pytester.maketxtfile()`](#pytest.Pytester.maketxtfile "pytest.Pytester.maketxtfile")을 참고하세요.

  **syspathinsert(*path=None*)**
    [`Pytester.syspathinsert()`](#pytest.Pytester.syspathinsert "pytest.Pytester.syspathinsert")를 참고하세요.

  **mkdir(*name*)**
    [`Pytester.mkdir()`](#pytest.Pytester.mkdir "pytest.Pytester.mkdir")를 참고하세요.

  **mkpydir(*name*)**
    [`Pytester.mkpydir()`](#pytest.Pytester.mkpydir "pytest.Pytester.mkpydir")를 참고하세요.

  **copy_example(*name=None*)**
    [`Pytester.copy_example()`](#pytest.Pytester.copy_example "pytest.Pytester.copy_example")을 참고하세요.

  **getnode(*config*, *arg*)**
    [`Pytester.getnode()`](#pytest.Pytester.getnode "pytest.Pytester.getnode")를 참고하세요.

  **getpathnode(*path*)**
    [`Pytester.getpathnode()`](#pytest.Pytester.getpathnode "pytest.Pytester.getpathnode")를 참고하세요.

  **genitems(*colitems*)**
    [`Pytester.genitems()`](#pytest.Pytester.genitems "pytest.Pytester.genitems")를 참고하세요.

  **runitem(*source*)**
    [`Pytester.runitem()`](#pytest.Pytester.runitem "pytest.Pytester.runitem")을 참고하세요.

  **inline_runsource(*source*, cmdlineargs*)**
    [`Pytester.inline_runsource()`](#pytest.Pytester.inline_runsource "pytest.Pytester.inline_runsource")를 참고하세요.

  **inline_genitems(args*)**
    [`Pytester.inline_genitems()`](#pytest.Pytester.inline_genitems "pytest.Pytester.inline_genitems")를 참고하세요.

  **inline_run(args*, *plugins=()*, *no_reraise_ctrlc=False*)**
    [`Pytester.inline_run()`](#pytest.Pytester.inline_run "pytest.Pytester.inline_run")을 참고하세요.

  **runpytest_inprocess(args*, *kwargs*)**
    [`Pytester.runpytest_inprocess()`](#pytest.Pytester.runpytest_inprocess "pytest.Pytester.runpytest_inprocess")를 참고하세요.

  **runpytest(args*, *kwargs*)**
    [`Pytester.runpytest()`](#pytest.Pytester.runpytest "pytest.Pytester.runpytest")를 참고하세요.

  **parseconfig(args*)**
    [`Pytester.parseconfig()`](#pytest.Pytester.parseconfig "pytest.Pytester.parseconfig")를 참고하세요.

  **parseconfigure(args*)**
    [`Pytester.parseconfigure()`](#pytest.Pytester.parseconfigure "pytest.Pytester.parseconfigure")를 참고하세요.

  **getitem(*source*, *funcname='test_func'*)**
    [`Pytester.getitem()`](#pytest.Pytester.getitem "pytest.Pytester.getitem")을 참고하세요.

  **getitems(*source*)**
    [`Pytester.getitems()`](#pytest.Pytester.getitems "pytest.Pytester.getitems")를 참고하세요.

  **getmodulecol(*source*, *configargs=()*, *withinit=False*)**
    [`Pytester.getmodulecol()`](#pytest.Pytester.getmodulecol "pytest.Pytester.getmodulecol")을 참고하세요.

  **collect_by_name(*modcol*, *name*)**
    [`Pytester.collect_by_name()`](#pytest.Pytester.collect_by_name "pytest.Pytester.collect_by_name")을 참고하세요.

  **popen(*cmdargs*, *stdout=-1*, *stderr=-1*, *stdin=NotSetType.token*, *kw*)**
    [`Pytester.popen()`](#pytest.Pytester.popen "pytest.Pytester.popen")을 참고하세요.

  **run(cmdargs*, *timeout=None*, *stdin=NotSetType.token*)**
    [`Pytester.run()`](#pytest.Pytester.run "pytest.Pytester.run")을 참고하세요.

  **runpython(*script*)**
    [`Pytester.runpython()`](#pytest.Pytester.runpython "pytest.Pytester.runpython")을 참고하세요.

  **runpython_c(*command*)**
    [`Pytester.runpython_c()`](#pytest.Pytester.runpython_c "pytest.Pytester.runpython_c")를 참고하세요.

  **runpytest_subprocess(args*, *timeout=None*)**
    [`Pytester.runpytest_subprocess()`](#pytest.Pytester.runpytest_subprocess "pytest.Pytester.runpytest_subprocess")를 참고하세요.

  **spawn_pytest(*string*, *expect_timeout=10.0*)**
    [`Pytester.spawn_pytest()`](#pytest.Pytester.spawn_pytest "pytest.Pytester.spawn_pytest")를 참고하세요.

  **spawn(*cmd*, *expect_timeout=10.0*)**
    [`Pytester.spawn()`](#pytest.Pytester.spawn "pytest.Pytester.spawn")을 참고하세요.

### tmp_path

**튜토리얼**: [테스트에서 임시 디렉터리와 파일을 사용하는 방법](../how-to/tmp_path.md#tmp-path)

**tmp_path()**
  각 테스트 함수 호출마다 고유한 임시 디렉터리를 ([`pathlib.Path`](../../python/library/pathlib.md#pathlib.Path "(python에서)") 객체로) 반환합니다. 임시 디렉터리는 [임시 디렉터리 위치와 보존](../how-to/tmp_path.md#temporary-directory-location-and-retention)에서 설명하는 것처럼 보존 방식을 설정할 수 있는 기본 임시 디렉터리의 하위 디렉터리로 만들어집니다.

### tmp_path_factory

**튜토리얼**: [tmp_path_factory 픽스처](../how-to/tmp_path.md#tmp-path-factory-example)

`tmp_path_factory`는 [`TempPathFactory`](#pytest.TempPathFactory "pytest.TempPathFactory")의 인스턴스입니다:

**final class TempPathFactory**
  [임시 디렉터리 위치와 보존](../how-to/tmp_path.md#temporary-directory-location-and-retention)에서 설명하는, 공통 기본 임시 디렉터리 아래에 임시 디렉터리를 만드는 팩토리입니다.

  **mktemp(*basename*, *numbered=True*)**
    팩토리가 관리하는 새 임시 디렉터리를 만듭니다.

    **매개변수:**
      - **basename** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – 디렉터리의 기본 이름으로, 상대 경로여야 합니다.
      - **numbered** ([*bool*](../../python/builtins/functions.md#bool "(python에서)")) – `True`이면 번호 접미사를 추가해 디렉터리가 고유하도록 합니다. `basename="foo-"`와 `numbered=True`를 지정하면 이 함수는 `"foo-0"`, `"foo-1"`, `"foo-2"` 등의 이름으로 디렉터리를 만듭니다. 기본 임시 디렉터리에 이미 있는 이름은 건너뜁니다.

    **반환:**
      새 디렉터리의 경로입니다.

    **반환 형식:**
      [*Path*](../../python/library/pathlib.md#pathlib.Path "(python에서)")

  **getbasetemp()**
    기본 임시 디렉터리를 반환하며, 필요하면 만듭니다.

    **반환:**
      기본 임시 디렉터리입니다.

    **반환 형식:**
      [*Path*](../../python/library/pathlib.md#pathlib.Path "(python에서)")

### tmpdir

**튜토리얼**: [tmpdir과 tmpdir_factory 픽스처](../how-to/tmp_path.md#tmpdir-and-tmpdir-factory)

**tmpdir()**
  각 테스트 함수 호출마다 고유한 임시 디렉터리를 ([legacy_path](https://py.readthedocs.io/en/latest/path.html) 객체로) 반환합니다. 임시 디렉터리는 [임시 디렉터리 위치와 보존](../how-to/tmp_path.md#temporary-directory-location-and-retention)에서 설명하는 것처럼 보존 방식을 설정할 수 있는 기본 임시 디렉터리의 하위 디렉터리로 만들어집니다.

  참고

  요즘은 `tmp_path`를 사용하는 것이 좋습니다.

  [About the tmpdir and tmpdir_factory fixtures](../how-to/tmp_path.md#tmpdir-and-tmpdir-factory).

### tmpdir_factory

**튜토리얼**: [tmpdir과 tmpdir_factory 픽스처](../how-to/tmp_path.md#tmpdir-and-tmpdir-factory)

`tmpdir_factory`는 [`TempdirFactory`](#pytest.TempdirFactory "pytest.TempdirFactory")의 인스턴스입니다:

**final class TempdirFactory**
  [`TempPathFactory`](#pytest.TempPathFactory "pytest.TempPathFactory")에 대해 `py.path.local`을 구현하는 하위 호환 래퍼입니다.

  참고

  요즘은 `tmp_path_factory`를 사용하는 것이 좋습니다.

  [About the tmpdir and tmpdir_factory fixtures](../how-to/tmp_path.md#tmpdir-and-tmpdir-factory).

  **mktemp(*basename*, *numbered=True*)**
    [`TempPathFactory.mktemp()`](#pytest.TempPathFactory.mktemp "pytest.TempPathFactory.mktemp")와 같지만 `py.path.local` 객체를 반환합니다.

  **getbasetemp()**
    [`TempPathFactory.getbasetemp()`](#pytest.TempPathFactory.getbasetemp "pytest.TempPathFactory.getbasetemp")와 같지만 `py.path.local` 객체를 반환합니다.

## 훅

**튜토리얼**: [플러그인 작성하기](../how-to/writing_plugins.md#writing-plugins)

[conftest.py 파일](../how-to/writing_plugins.md#localplugin)과 [플러그인](../how-to/writing_plugins.md#plugins)이 구현할 수 있는 모든 훅의 레퍼런스입니다.

### @pytest.hookimpl

**@pytest.hookimpl**
  함수를 훅 구현으로 표시하는 pytest의 데코레이터입니다.

  [훅 함수 작성하기](../how-to/writing_hook_functions.md#writinghooks)와 `pluggy.HookimplMarker()`를 참고하세요.

### @pytest.hookspec

**@pytest.hookspec**
  함수를 훅 명세로 표시하는 pytest의 데코레이터입니다.

  [새 훅 선언하기](../how-to/writing_hook_functions.md#declaringhooks)와 `pluggy.HookspecMarker()`를 참고하세요.

### 부트스트랩 훅

충분히 일찍 등록된 플러그인(내부 플러그인과 서드파티 플러그인)에 대해 호출되는 부트스트랩 훅입니다.

**pytest_load_initial_conftests(*early_config*, *parser*, *args*)**
  명령줄 옵션 파싱에 앞서 [초기 conftest 파일](../how-to/writing_plugins.md#pluginorder)의 로딩을 구현하기 위해 호출됩니다.

  **매개변수:**
    - **early_config** – pytest 설정 객체입니다.
    - **args** – 명령줄에 전달된 인수입니다.
    - **parser** – 명령줄 옵션을 추가하는 데 사용합니다.

  #### conftest 플러그인에서 사용하기

  이 훅은 conftest 파일에 대해서는 호출되지 않습니다.

**pytest_cmdline_parse(*pluginmanager*, *args*)**
  지정한 args를 파싱해 초기화된 [`Config`](#pytest.Config "pytest.Config")를 반환합니다.

  None이 아닌 첫 번째 결과에서 멈춥니다. [firstresult: None이 아닌 첫 결과에서 멈추기](../how-to/writing_hook_functions.md#firstresult)를 참고하세요.

  참고

  이 훅은 [pytest.main](#pytest-main)을 사용해 현재 프로세스 안에서 테스트를 실행할 때 `plugins` 인수로 전달된 플러그인 클래스에 대해서만 호출됩니다.

  **매개변수:**
    - **pluginmanager** – pytest 플러그인 관리자입니다.
    - **args** – 명령줄에 전달된 인수의 리스트입니다.

  **반환:**
    pytest config 객체입니다.

  #### conftest 플러그인에서 사용하기

  이 훅은 conftest 파일에 대해서는 호출되지 않습니다.

**pytest_cmdline_main(*config*)**
  주요 명령줄 동작을 수행하기 위해 호출됩니다.

  기본 구현은 configure 훅과 [`pytest_runtestloop`](#std-hook-pytest_runtestloop)를 호출합니다.

  None이 아닌 첫 번째 결과에서 멈춥니다. [firstresult: None이 아닌 첫 결과에서 멈추기](../how-to/writing_hook_functions.md#firstresult)를 참고하세요.

  **매개변수:**
    **config** – pytest 설정 객체입니다.

  **반환:**
    종료 코드입니다.

  #### conftest 플러그인에서 사용하기

  이 훅은 [초기 conftest](../how-to/writing_plugins.md#pluginorder)에 대해서만 호출됩니다.

### 초기화 훅

플러그인과 `conftest.py` 파일에 대해 호출되는 초기화 훅입니다.

**pytest_addoption(*parser*, *pluginmanager*)**
  테스트 실행을 시작할 때 한 번 호출되며, argparse 방식의 옵션과 설정 방식의 설정 값을 등록합니다.

  **매개변수:**
    - **parser** – 명령줄 옵션을 추가하려면 [`parser.addoption(...)`](#pytest.Parser.addoption "pytest.Parser.addoption")을 호출하세요. 설정 파일 값을 추가하려면 [`parser.addini(...)`](#pytest.Parser.addini "pytest.Parser.addini")를 호출하세요.
    - **pluginmanager** – pytest 플러그인 관리자입니다. [`hookspec()`](#pytest.hookspec "pytest.hookspec")이나 [`hookimpl()`](#pytest.hookimpl "pytest.hookimpl")을 설치하는 데 사용할 수 있으며, 한 플러그인이 다른 플러그인의 훅을 호출해 명령줄 옵션이 추가되는 방식을 바꿀 수 있게 합니다.

  이후 옵션은 [`config`](#pytest.Config "pytest.Config") 객체를 통해 각각 다음과 같이 접근할 수 있습니다.

  - 명령줄 옵션의 값을 가져오려면 [`config.getoption(name)`](#pytest.Config.getoption "pytest.Config.getoption").
  - 설정 파일에서 읽은 값을 가져오려면 [`config.getini(name)`](#pytest.Config.getini "pytest.Config.getini").

  config 객체는 `.config` 속성을 통해 많은 내부 객체에 전달되며, `pytestconfig` 픽스처로 가져올 수도 있습니다.

  참고

  이 훅은 훅 래퍼와 호환되지 않습니다.

  #### conftest 플러그인에서 사용하기

  conftest 플러그인이 이 훅을 구현하면 conftest가 등록될 때 즉시 호출됩니다.

  이 훅은 [초기 conftest](../how-to/writing_plugins.md#pluginorder)에 대해서만 호출됩니다.

**pytest_addhooks(*pluginmanager*)**
  [`pluginmanager.add_hookspecs(module_or_class, prefix)`](#pytest.PytestPluginManager.add_hookspecs "pytest.PytestPluginManager.add_hookspecs")를 호출해 새 훅을 추가할 수 있도록 플러그인 등록 시점에 호출됩니다.

  **매개변수:**
    **pluginmanager** – pytest 플러그인 관리자입니다.

  참고

  이 훅은 훅 래퍼와 호환되지 않습니다.

  #### conftest 플러그인에서 사용하기

  conftest 플러그인이 이 훅을 구현하면 conftest가 등록될 때 즉시 호출됩니다.

**pytest_configure(*config*)**
  플러그인과 conftest 파일이 초기 설정을 수행할 수 있게 합니다.

  참고

  이 훅은 훅 래퍼와 호환되지 않습니다.

  **매개변수:**
    **config** – pytest 설정 객체입니다.

  #### conftest 플러그인에서 사용하기

  이 훅은 명령줄 옵션을 파싱한 뒤 모든 [초기 conftest](../how-to/writing_plugins.md#pluginorder) 파일에 대해 호출됩니다. 그 후에는 다른 conftest 파일이 등록될 때마다 해당 파일에 대해 훅이 호출됩니다.

**pytest_unconfigure(*config*)**
  테스트 프로세스가 종료되기 전에 호출됩니다.

  **매개변수:**
    **config** – pytest 설정 객체입니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일이 이 훅을 구현할 수 있습니다.

**pytest_sessionstart(*session*)**
  `Session` 객체가 생성된 뒤, 수집을 수행하고 테스트 실행 루프에 들어가기 전에 호출됩니다.

  **매개변수:**
    **session** – pytest 세션 객체입니다.

  #### conftest 플러그인에서 사용하기

  이 훅은 [초기 conftest](../how-to/writing_plugins.md#pluginorder)에 대해서만 호출됩니다.

**pytest_sessionfinish(*session*, *exitstatus*)**
  전체 테스트 실행이 끝난 뒤, 시스템에 종료 상태를 반환하기 직전에 호출됩니다.

  **매개변수:**
    - **session** – pytest 세션 객체입니다.
    - **exitstatus** – pytest가 시스템에 반환할 상태입니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일이 이 훅을 구현할 수 있습니다.

**pytest_plugin_registered(*plugin*, *plugin_name*, *manager*)**
  새 pytest 플러그인이 등록되었습니다.

  **매개변수:**
    - **plugin** – 플러그인 모듈 또는 인스턴스입니다.
    - **plugin_name** – 플러그인이 등록된 이름입니다.
    - **manager** – pytest 플러그인 관리자입니다.

  참고

  이 훅은 훅 래퍼와 호환되지 않습니다.

  #### conftest 플러그인에서 사용하기

  conftest 플러그인이 이 훅을 구현하면, conftest가 등록될 때 그때까지 등록된 각 플러그인(자기 자신 포함!)에 대해 한 번씩 즉시 호출되고, 그 이후에는 모든 플러그인이 등록될 때마다 호출됩니다.

### 수집 훅

`pytest`는 파일과 디렉터리를 수집하기 위해 다음 훅을 호출합니다:

**pytest_collection(*session*)**
  주어진 세션의 수집 단계를 수행합니다.

  None이 아닌 첫 번째 결과에서 멈춥니다. [firstresult: None이 아닌 첫 결과에서 멈추기](../how-to/writing_hook_functions.md#firstresult)를 참고하세요. 반환값은 사용되지 않으며 추가 처리를 멈추는 역할만 합니다.

  기본 수집 단계는 다음과 같습니다(전체 세부 사항은 개별 훅을 참고하세요).

  1. 초기 수집기인 `session`에서 시작합니다.

  > 1. `pytest_collectstart(collector)`
  > 2. `report = pytest_make_collect_report(collector)`
  > 3. 대화형 예외가 발생한 경우 `pytest_exception_interact(collector, call, report)`
  > 4. 수집된 각 노드에 대해:
  >
  > > 1. 항목이면 `pytest_itemcollected(item)`
  > > 2. 수집기이면 재귀적으로 들어갑니다.
  >
  > 5. `pytest_collectreport(report)`

  2. `pytest_collection_modifyitems(session, config, items)`

  > 1. 선택 해제된 항목이 있으면 `pytest_deselected(items)`(여러 번 호출될 수 있음)

  3. `session.items`를 수집된 항목의 리스트로 설정합니다(선택 해제된 항목 제외)
  4. `pytest_collection_finish(session)`
  5. `session.testscollected`를 수집된 항목의 수로 설정합니다(선택 해제된 항목 제외)

  수집 전에 어떤 동작만 수행하도록 이 훅을 구현할 수도 있습니다. 예를 들어 터미널 플러그인은 수집 카운터 표시를 시작하는 데 이 훅을 사용합니다(그리고 `None`을 반환합니다).

  **매개변수:**
    **session** – pytest 세션 객체입니다.

  #### conftest 플러그인에서 사용하기

  이 훅은 [초기 conftest](../how-to/writing_plugins.md#pluginorder)에 대해서만 호출됩니다.

**pytest_ignore_collect(*collection_path*, *config*)**
  이 경로를 수집에서 무시하려면 `True`를 반환합니다.

  다른 플러그인이 이 경로를 수집에서 무시할 수 있게 하려면 `None`을 반환합니다.

  `False`를 반환하면 다른 플러그인이 이 경로를 무시할 기회를 주지 않고, 강제로 이 경로를 수집에서 무시하지 *않게* 합니다.

  더 구체적인 훅을 호출하기 전에 모든 파일과 디렉터리에 대해 이 훅을 확인합니다.

  None이 아닌 첫 번째 결과에서 멈춥니다. [firstresult: None이 아닌 첫 결과에서 멈추기](../how-to/writing_hook_functions.md#firstresult)를 참고하세요.

  **매개변수:**
    - **collection_path** ([*pathlib.Path*](../../python/library/pathlib.md#pathlib.Path "(python에서)")) – 분석할 경로입니다.
    - **config** – pytest 설정 객체입니다.

  버전 7.0.0에서 변경: `path` 매개변수에 해당하는 [`pathlib.Path`](../../python/library/pathlib.md#pathlib.Path "(python에서)") 매개변수로 `collection_path`가 추가되었습니다. `path` 매개변수는 사용 중단되었고 pytest 9.0.0에서 제거되었습니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일이 이 훅을 구현할 수 있습니다. 주어진 수집 경로에 대해, 그 경로의 상위 디렉터리에 있는 conftest 파일만 확인합니다(경로가 디렉터리이면 그 디렉터리 자신의 conftest 파일은 확인하지 *않습니다*. 디렉터리는 자기 자신을 무시할 수 없습니다!).

**pytest_collect_directory(*path*, *parent*)**
  주어진 디렉터리의 [`Collector`](#pytest.Collector "pytest.Collector")를 만들거나, 해당하지 않으면 None을 반환합니다.

  버전 8.0에 추가.

  가장 좋은 결과를 얻으려면 반환하는 수집기가 [`Directory`](#pytest.Directory "pytest.Directory")의 하위 클래스여야 하지만, 필수는 아닙니다.

  새 노드는 지정된 `parent`를 부모로 가져야 합니다.

  None이 아닌 첫 번째 결과에서 멈춥니다. [firstresult: None이 아닌 첫 결과에서 멈추기](../how-to/writing_hook_functions.md#firstresult)를 참고하세요.

  **매개변수:**
    **path** ([*pathlib.Path*](../../python/library/pathlib.md#pathlib.Path "(python에서)")) – 분석할 경로입니다.

  이 훅을 사용하는 간단한 예제는 [사용자 지정 디렉터리 수집기 사용하기](../example/customdirectory.md#custom-directory-collectors)를 참고하세요.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일이 이 훅을 구현할 수 있습니다. 주어진 수집 경로에 대해, 그 경로의 상위 디렉터리에 있는 conftest 파일만 확인합니다(경로가 디렉터리이면 그 디렉터리 자신의 conftest 파일은 확인하지 *않습니다*. 디렉터리는 자기 자신을 수집할 수 없습니다!).

**pytest_collect_file(*file_path*, *parent*)**
  주어진 경로의 [`Collector`](#pytest.Collector "pytest.Collector")를 만들거나, 해당하지 않으면 None을 반환합니다.

  가장 좋은 결과를 얻으려면 반환하는 수집기가 [`File`](#pytest.File "pytest.File")의 하위 클래스여야 하지만, 필수는 아닙니다.

  새 노드는 지정된 `parent`를 부모로 가져야 합니다.

  **매개변수:**
    **file_path** ([*pathlib.Path*](../../python/library/pathlib.md#pathlib.Path "(python에서)")) – 분석할 경로입니다.

  버전 7.0.0에서 변경: `path` 매개변수에 해당하는 [`pathlib.Path`](../../python/library/pathlib.md#pathlib.Path "(python에서)") 매개변수로 `file_path`가 추가되었습니다. `path` 매개변수는 사용 중단되었고 pytest 9.0.0에서 제거되었습니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일이 이 훅을 구현할 수 있습니다. 주어진 파일 경로에 대해, 그 경로의 상위 디렉터리에 있는 conftest 파일만 확인합니다.

**pytest_pycollect_makemodule(*module_path*, *parent*)**
  주어진 경로의 [`pytest.Module`](#pytest.Module "pytest.Module") 수집기 또는 None을 반환합니다.

  이 훅은 일치하는 각 테스트 모듈 경로에 대해 호출됩니다. 테스트 모듈로 일치하지 않는 파일의 테스트 모듈을 만들려면 [`pytest_collect_file`](#std-hook-pytest_collect_file) 훅을 사용해야 합니다.

  None이 아닌 첫 번째 결과에서 멈춥니다. [firstresult: None이 아닌 첫 결과에서 멈추기](../how-to/writing_hook_functions.md#firstresult)를 참고하세요.

  **매개변수:**
    **module_path** ([*pathlib.Path*](../../python/library/pathlib.md#pathlib.Path "(python에서)")) – 수집할 모듈의 경로입니다.

  버전 7.0.0에서 변경: `path` 매개변수에 해당하는 [`pathlib.Path`](../../python/library/pathlib.md#pathlib.Path "(python에서)") 매개변수로 `module_path`가 추가되었습니다. `path` 매개변수는 `module_path`로 대체되어 사용 중단되었고 pytest 9.0.0에서 제거되었습니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일이 이 훅을 구현할 수 있습니다. 주어진 부모 수집기에 대해, 그 수집기의 디렉터리와 상위 디렉터리에 있는 conftest 파일만 확인합니다.

Python 모듈의 객체 수집에 영향을 주려면 다음 훅을 사용할 수 있습니다:

**pytest_pycollect_makeitem(*collector*, *name*, *obj*)**
  모듈 안의 Python 객체에 대한 사용자 지정 항목/수집기 또는 None을 반환합니다.

  None이 아닌 첫 번째 결과에서 멈춥니다. [firstresult: None이 아닌 첫 결과에서 멈추기](../how-to/writing_hook_functions.md#firstresult)를 참고하세요.

  **매개변수:**
    - **collector** – 모듈/클래스 수집기입니다.
    - **name** – 모듈/클래스 안에서의 객체 이름입니다.
    - **obj** – 객체입니다.

  **반환:**
    만들어진 항목/수집기입니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일이 이 훅을 구현할 수 있습니다. 주어진 수집기에 대해, 그 수집기의 디렉터리와 상위 디렉터리에 있는 conftest 파일만 확인합니다.

**pytest_generate_tests(*metafunc*)**
  테스트 함수에 대한 (여러) 매개변수화된 호출을 생성합니다.

  **매개변수:**
    **metafunc** – 테스트 함수를 위한 [`Metafunc`](#pytest.Metafunc "pytest.Metafunc") 헬퍼입니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일이 이 훅을 구현할 수 있습니다. 주어진 함수 정의에 대해, 그 함수의 디렉터리와 상위 디렉터리에 있는 conftest 파일만 확인합니다.

**pytest_make_parametrize_id(*config*, *val*, *argname*)**
  @pytest.mark.parametrize 호출에서 사용할, 주어진 `val`의 알아보기 쉬운 문자열 표현을 반환합니다. 훅이 `val`을 알지 못하면 None을 반환합니다.

  필요하면 매개변수 이름을 `argname`으로 사용할 수 있습니다.

  None이 아닌 첫 번째 결과에서 멈춥니다. [firstresult: None이 아닌 첫 결과에서 멈추기](../how-to/writing_hook_functions.md#firstresult)를 참고하세요.

  **매개변수:**
    - **config** – pytest 설정 객체입니다.
    - **val** – 매개변수화된 값입니다.
    - **argname** – pytest가 자동으로 생성한 매개변수 이름입니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일이 이 훅을 구현할 수 있습니다.

테스트 건너뛰기에 영향을 주는 훅:

**pytest_markeval_namespace(*config*)**
  xfail/skipif 마커의 문자열 조건을 평가하는 데 사용할 globals 딕셔너리를 구성할 때 호출됩니다.

  일반적인 불리언 조건은 수집 시점에 객체가 필요합니다. 마커의 조건에 수집 시점에 얻기에는 비용이 크거나 불가능한 객체가 필요할 때 이 훅이 유용합니다.

  버전 6.2에 추가.

  **매개변수:**
    **config** – pytest 설정 객체입니다.

  **반환:**
    추가할 globals의 딕셔너리입니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일이 이 훅을 구현할 수 있습니다. 주어진 항목에 대해, 그 항목의 상위 디렉터리에 있는 conftest 파일만 확인합니다.

수집이 끝난 뒤 항목의 순서를 바꾸거나 테스트 항목을 삭제하거나 그 밖의 방식으로 수정할 수 있습니다:

**pytest_collection_modifyitems(*session*, *config*, *items*)**
  수집이 수행된 뒤 호출됩니다. 항목을 제자리에서 필터링하거나 순서를 바꿀 수 있습니다.

  항목을 선택 해제할 때(`items`에서 걸러 낼 때)는, 예를 들어 `config.hook.pytest_deselected(items=deselected_items)`처럼 선택 해제된 항목과 함께 [`pytest_deselected`](#std-hook-pytest_deselected) 훅을 명시적으로 호출해 다른 플러그인에 제대로 알려야 합니다.

  **매개변수:**
    - **session** – pytest 세션 객체입니다.
    - **config** – pytest 설정 객체입니다.
    - **items** – 항목 객체의 리스트입니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 플러그인이 이 훅을 구현할 수 있습니다.

참고

이 훅을 `conftest.py` 파일에 구현하면, 훅이 구현된 `conftest.py` 아래의 항목만이 아니라 항상 수집된 모든 항목을 받습니다.

**pytest_collection_finish(*session*)**
  수집이 수행되고 수정된 뒤 호출됩니다.

  **매개변수:**
    **session** – pytest 세션 객체입니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 플러그인이 이 훅을 구현할 수 있습니다.

### 테스트 실행(runtest) 훅

모든 runtest 관련 훅은 [`pytest.Item`](#pytest.Item "pytest.Item") 객체를 받습니다.

**pytest_runtestloop(*session*)**
  (수집이 끝난 뒤) 주요 테스트 실행 루프를 수행합니다.

  기본 훅 구현은 수집이 실패했거나 `collectonly` pytest 옵션이 설정된 경우가 아니면, 세션에서 수집된 모든 항목(`session.items`)에 대해 runtest 프로토콜을 수행합니다.

  어느 시점에든 [`pytest.exit()`](#pytest.exit "pytest.exit")이 호출되면 루프는 즉시 종료됩니다.

  어느 시점에든 `session.shouldfail`이나 `session.shouldstop`이 설정되면, 현재 항목의 runtest 프로토콜이 끝난 뒤 루프가 종료됩니다.

  **매개변수:**
    **session** – pytest 세션 객체입니다.

  None이 아닌 첫 번째 결과에서 멈춥니다. [firstresult: None이 아닌 첫 결과에서 멈추기](../how-to/writing_hook_functions.md#firstresult)를 참고하세요. 반환값은 사용되지 않으며 추가 처리를 멈추는 역할만 합니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일이 이 훅을 구현할 수 있습니다.

**pytest_runtest_protocol(*item*, *nextitem*)**
  단일 테스트 항목의 runtest 프로토콜을 수행합니다.

  기본 runtest 프로토콜은 다음과 같습니다(전체 세부 사항은 개별 훅을 참고하세요).

  - `pytest_runtest_logstart(nodeid, location)`
  - **준비(setup) 단계:**
      - `call = pytest_runtest_setup(item)`(`CallInfo(when="setup")`으로 감쌈)
      - `report = pytest_runtest_makereport(item, call)`
      - `pytest_runtest_logreport(report)`
      - 대화형 예외가 발생한 경우 `pytest_exception_interact(call, report)`
  - **준비가 통과했고 `setuponly` pytest 옵션이 설정되지 않은 경우, 호출(call) 단계:**
      - `call = pytest_runtest_call(item)`(`CallInfo(when="call")`로 감쌈)
      - `report = pytest_runtest_makereport(item, call)`
      - `pytest_runtest_logreport(report)`
      - 대화형 예외가 발생한 경우 `pytest_exception_interact(call, report)`
  - **정리(teardown) 단계:**
      - `call = pytest_runtest_teardown(item, nextitem)`(`CallInfo(when="teardown")`으로 감쌈)
      - `report = pytest_runtest_makereport(item, call)`
      - `pytest_runtest_logreport(report)`
      - 대화형 예외가 발생한 경우 `pytest_exception_interact(call, report)`
  - `pytest_runtest_logfinish(nodeid, location)`

  **매개변수:**
    - **item** – runtest 프로토콜을 수행할 테스트 항목입니다.
    - **nextitem** – 다음에 실행할 예정인 테스트 항목입니다(이것이 끝이라면 None).

  None이 아닌 첫 번째 결과에서 멈춥니다. [firstresult: None이 아닌 첫 결과에서 멈추기](../how-to/writing_hook_functions.md#firstresult)를 참고하세요. 반환값은 사용되지 않으며 추가 처리를 멈추는 역할만 합니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일이 이 훅을 구현할 수 있습니다.

**pytest_runtest_logstart(*nodeid*, *location*)**
  단일 항목의 runtest 프로토콜 실행을 시작할 때 호출됩니다.

  runtest 프로토콜에 대한 설명은 [`pytest_runtest_protocol`](#std-hook-pytest_runtest_protocol)을 참고하세요.

  **매개변수:**
    - **nodeid** – 항목의 전체 노드 ID입니다.
    - **location** – `(filename, lineno, testname)` 튜플입니다. `filename`은 `config.rootpath`를 기준으로 한 파일 경로이고 `lineno`는 0부터 시작합니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일에서 이 훅을 구현할 수 있습니다. 주어진 항목에 대해서는 그 항목의 디렉터리와 상위 디렉터리에 있는 conftest 파일만 참조합니다.

**pytest_runtest_logfinish(*nodeid*, *location*)**
  단일 항목의 runtest 프로토콜 실행이 끝날 때 호출됩니다.

  runtest 프로토콜에 대한 설명은 [`pytest_runtest_protocol`](#std-hook-pytest_runtest_protocol)을 참고하세요.

  **매개변수:**
    - **nodeid** – 항목의 전체 노드 ID입니다.
    - **location** – `(filename, lineno, testname)` 튜플입니다. `filename`은 `config.rootpath`를 기준으로 한 파일 경로이고 `lineno`는 0부터 시작합니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일에서 이 훅을 구현할 수 있습니다. 주어진 항목에 대해서는 그 항목의 디렉터리와 상위 디렉터리에 있는 conftest 파일만 참조합니다.

**pytest_runtest_setup(*item*)**
  테스트 항목의 준비 단계를 수행하기 위해 호출됩니다.

  기본 구현은 `item`과 (아직 준비되지 않은) 모든 부모에 대해 `setup()`을 실행합니다. 여기에는 항목에 필요하지만 아직 얻지 않은 픽스처의 값을 얻는 것도 포함됩니다.

  **매개변수:**
    **item** – 항목입니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일에서 이 훅을 구현할 수 있습니다. 주어진 항목에 대해서는 그 항목의 디렉터리와 상위 디렉터리에 있는 conftest 파일만 참조합니다.

**pytest_runtest_call(*item*)**
  테스트 항목의 테스트를 실행하기 위해 호출됩니다(호출 단계).

  기본 구현은 `item.runtest()`를 호출합니다.

  **매개변수:**
    **item** – 항목입니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일에서 이 훅을 구현할 수 있습니다. 주어진 항목에 대해서는 그 항목의 디렉터리와 상위 디렉터리에 있는 conftest 파일만 참조합니다.

**pytest_runtest_teardown(*item*, *nextitem*)**
  테스트 항목의 정리 단계를 수행하기 위해 호출됩니다.

  기본 구현은 파이널라이저를 실행하고 `item`과 (정리가 필요한) 모든 부모에 대해 `teardown()`을 호출합니다. 여기에는 항목에 필요한 픽스처가 스코프를 벗어나는 경우 그 정리 단계를 실행하는 것도 포함됩니다.

  **매개변수:**
    - **item** – 항목입니다.
    - **nextitem** – 다음에 실행할 예정인 테스트 항목입니다(더 예정된 테스트 항목이 없으면 None). 이 인수는 정확한 정리를 수행하는 데 사용됩니다. 즉, nextitem이 준비 함수만 호출하면 되도록 필요한 만큼만 파이널라이저를 호출합니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일에서 이 훅을 구현할 수 있습니다. 주어진 항목에 대해서는 그 항목의 디렉터리와 상위 디렉터리에 있는 conftest 파일만 참조합니다.

**pytest_runtest_makereport(*item*, *call*)**
  테스트 항목의 setup, call, teardown runtest 단계마다 [`TestReport`](#pytest.TestReport "pytest.TestReport")를 만들기 위해 호출됩니다.

  runtest 프로토콜에 대한 설명은 [`pytest_runtest_protocol`](#std-hook-pytest_runtest_protocol)을 참고하세요.

  **매개변수:**
    - **item** – 항목입니다.
    - **call** – 해당 단계의 [`CallInfo`](#pytest.CallInfo "pytest.CallInfo")입니다.

  None이 아닌 첫 번째 결과에서 멈춥니다. [firstresult: None이 아닌 첫 결과에서 멈추기](../how-to/writing_hook_functions.md#firstresult)를 참고하세요.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일에서 이 훅을 구현할 수 있습니다. 주어진 항목에 대해서는 그 항목의 디렉터리와 상위 디렉터리에 있는 conftest 파일만 참조합니다.

**pytest_fixture_setup(*fixturedef*, *request*)**
  픽스처 준비를 실행합니다.

  **매개변수:**
    - **fixturedef** – 픽스처 정의 객체입니다.
    - **request** – 픽스처 request 객체입니다.

  **반환:**
    픽스처 함수 호출의 반환값입니다.

  None이 아닌 첫 번째 결과에서 멈춥니다. [firstresult: None이 아닌 첫 결과에서 멈추기](../how-to/writing_hook_functions.md#firstresult)를 참고하세요.

  참고

  픽스처 함수가 None을 반환하면, [firstresult: None이 아닌 첫 결과에서 멈추기](../how-to/writing_hook_functions.md#firstresult) 옵션의 동작에 따라 이 훅 함수의 다른 구현이 계속 호출됩니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일이 이 훅을 구현할 수 있습니다. 주어진 픽스처에 대해, 그 픽스처 스코프의 디렉터리와 상위 디렉터리에 있는 conftest 파일만 확인합니다.

**pytest_fixture_post_finalizer(*fixturedef*, *request*)**
  픽스처 정리 후, 캐시가 지워지기 전에 호출됩니다. 따라서 픽스처 결과 `fixturedef.cached_result`를 여전히 사용할 수 있습니다(`None`이 아님).

  **매개변수:**
    - **fixturedef** – 픽스처 정의 객체입니다.
    - **request** – 픽스처 request 객체입니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일이 이 훅을 구현할 수 있습니다. 주어진 픽스처에 대해, 그 픽스처 스코프의 디렉터리와 상위 디렉터리에 있는 conftest 파일만 확인합니다.

더 깊이 이해하려면 `_pytest.runner`에 있는 이 훅들의 기본 구현을 살펴보세요. `_pytest.pdb`도 참고할 만합니다. 이는 테스트가 실패했을 때 즉시 대화형 디버깅으로 들어가기 위해 `_pytest.capture` 및 그 입출력 캡처와 상호작용합니다.

**pytest_pyfunc_call(*pyfuncitem*)**
  기반 테스트 함수를 호출합니다.

  None이 아닌 첫 번째 결과에서 멈춥니다. [firstresult: None이 아닌 첫 결과에서 멈추기](../how-to/writing_hook_functions.md#firstresult)를 참고하세요.

  **매개변수:**
    **pyfuncitem** – 함수 항목입니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일에서 이 훅을 구현할 수 있습니다. 주어진 항목에 대해서는 그 항목의 디렉터리와 상위 디렉터리에 있는 conftest 파일만 참조합니다.

### 보고 훅

세션 관련 보고 훅:

**pytest_collectstart(*collector*)**
  수집기가 수집을 시작합니다.

  **매개변수:**
    **collector** – 수집기입니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일이 이 훅을 구현할 수 있습니다. 주어진 수집기에 대해, 그 수집기의 디렉터리와 상위 디렉터리에 있는 conftest 파일만 확인합니다.

**pytest_make_collect_report(*collector*)**
  [`collector.collect()`](#pytest.Collector.collect "pytest.Collector.collect")를 수행하고 [`CollectReport`](#pytest.CollectReport "pytest.CollectReport")를 반환합니다.

  None이 아닌 첫 번째 결과에서 멈춥니다. [firstresult: None이 아닌 첫 결과에서 멈추기](../how-to/writing_hook_functions.md#firstresult)를 참고하세요.

  **매개변수:**
    **collector** – 수집기입니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일이 이 훅을 구현할 수 있습니다. 주어진 수집기에 대해, 그 수집기의 디렉터리와 상위 디렉터리에 있는 conftest 파일만 확인합니다.

**pytest_itemcollected(*item*)**
  방금 테스트 항목을 수집했습니다.

  **매개변수:**
    **item** – 항목입니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일에서 이 훅을 구현할 수 있습니다. 주어진 항목에 대해서는 그 항목의 디렉터리와 상위 디렉터리에 있는 conftest 파일만 참조합니다.

**pytest_collectreport(*report*)**
  수집기가 수집을 마쳤습니다.

  **매개변수:**
    **report** – 수집 보고서입니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일이 이 훅을 구현할 수 있습니다. 주어진 수집기에 대해, 그 수집기의 디렉터리와 상위 디렉터리에 있는 conftest 파일만 확인합니다.

**pytest_deselected(*items*)**
  예를 들어 키워드 때문에 선택 해제된 테스트 항목에 대해 호출됩니다.

  이 훅에는 플러그인을 위한 두 가지 통합 측면이 있습니다.

  - 선택 해제된 항목에 대한 알림을 받기 위해 *구현*할 수 있습니다.
  - (다른 플러그인에 제대로 알리기 위해) 항목을 선택 해제할 때 [`pytest_collection_modifyitems`](#std-hook-pytest_collection_modifyitems) 구현에서 *호출*해야 합니다.

  여러 번 호출될 수 있습니다.

  **매개변수:**
    **items** – 항목들입니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일이 이 훅을 구현할 수 있습니다.

**pytest_report_header(*config*, *start_path*)**
  터미널 보고의 헤더 정보로 표시할 문자열이나 문자열의 리스트를 반환합니다.

  **매개변수:**
    - **config** – pytest 설정 객체입니다.
    - **start_path** ([*pathlib.Path*](../../python/library/pathlib.md#pathlib.Path "(python에서)")) – 시작 디렉터리입니다.

  참고

  플러그인이 반환한 줄은 그보다 먼저 실행된 플러그인의 줄보다 앞에 표시됩니다. 자신의 줄을 가장 먼저 표시하려면 [trylast=True](../how-to/writing_hook_functions.md#plugin-hookorder)를 사용하세요.

  버전 7.0.0에서 변경: `startdir` 매개변수에 해당하는 [`pathlib.Path`](../../python/library/pathlib.md#pathlib.Path "(python에서)") 매개변수로 `start_path`가 추가되었습니다. `startdir` 매개변수는 사용 중단되었고 pytest 9.0.0에서 제거되었습니다.

  #### conftest 플러그인에서 사용하기

  이 훅은 [초기 conftest](../how-to/writing_plugins.md#pluginorder)에 대해서만 호출됩니다.

**pytest_report_collectionfinish(*config*, *start_path*, *items*)**
  수집이 성공적으로 끝난 뒤 표시할 문자열이나 문자열의 리스트를 반환합니다.

  이 문자열은 표준 “collected X items” 메시지 뒤에 표시됩니다.

  버전 3.2에 추가.

  **매개변수:**
    - **config** – pytest 설정 객체입니다.
    - **start_path** ([*pathlib.Path*](../../python/library/pathlib.md#pathlib.Path "(python에서)")) – 시작 디렉터리입니다.
    - **items** – 실행할 pytest 항목의 리스트입니다. 이 리스트는 수정하지 않아야 합니다.

  참고

  플러그인이 반환한 줄은 그보다 먼저 실행된 플러그인의 줄보다 앞에 표시됩니다. 자신의 줄을 가장 먼저 표시하려면 [trylast=True](../how-to/writing_hook_functions.md#plugin-hookorder)를 사용하세요.

  버전 7.0.0에서 변경: `startdir` 매개변수에 해당하는 [`pathlib.Path`](../../python/library/pathlib.md#pathlib.Path "(python에서)") 매개변수로 `start_path`가 추가되었습니다. `startdir` 매개변수는 사용 중단되었고 pytest 9.0.0에서 제거되었습니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 플러그인이 이 훅을 구현할 수 있습니다.

**pytest_report_teststatus(*report*, *config*)**
  상태 보고를 위한 결과 범주, 짧은 글자, 상세 단어를 반환합니다.

  결과 범주는 결과를 집계할 범주로, 예를 들어 “passed”, “skipped”, “error” 또는 빈 문자열입니다.

  짧은 글자는 테스트가 진행되는 동안 표시되며, 예를 들어 “.”, “s”, “E” 또는 빈 문자열입니다.

  상세 단어는 상세 모드에서 테스트가 진행되는 동안 표시되며, 예를 들어 “PASSED”, “SKIPPED”, “ERROR” 또는 빈 문자열입니다.

  pytest는 보고서 결과에 따라 이들에 암묵적으로 스타일을 적용할 수 있습니다. 스타일을 명시적으로 제공하려면 상세 단어에 튜플을 반환하세요. 예: `"rerun", "R", ("RERUN", {"yellow": True})`.

  **매개변수:**
    - **report** – 상태를 반환할 보고서 객체입니다.
    - **config** – pytest 설정 객체입니다.

  **반환:**
    테스트 상태입니다.

  None이 아닌 첫 번째 결과에서 멈춥니다. [firstresult: None이 아닌 첫 결과에서 멈추기](../how-to/writing_hook_functions.md#firstresult)를 참고하세요.

  #### conftest 플러그인에서 사용하기

  모든 conftest 플러그인이 이 훅을 구현할 수 있습니다.

**pytest_report_to_serializable(*config*, *report*)**
  주어진 보고서 객체를 예를 들어 JSON으로 변환하는 등 전송하기에 적합한 데이터 구조로 직렬화합니다.

  **매개변수:**
    - **config** – pytest 설정 객체입니다.
    - **report** – 보고서입니다.

  None이 아닌 첫 번째 결과에서 멈춥니다. [firstresult: None이 아닌 첫 결과에서 멈추기](../how-to/writing_hook_functions.md#firstresult)를 참고하세요.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일이 이 훅을 구현할 수 있습니다. 정확한 세부 사항은 훅을 호출하는 플러그인에 따라 달라질 수 있습니다.

**pytest_report_from_serializable(*config*, *data*)**
  [`pytest_report_to_serializable`](#std-hook-pytest_report_to_serializable)로 이전에 직렬화한 보고서 객체를 복원합니다.

  **매개변수:**
    **config** – pytest 설정 객체입니다.

  None이 아닌 첫 번째 결과에서 멈춥니다. [firstresult: None이 아닌 첫 결과에서 멈추기](../how-to/writing_hook_functions.md#firstresult)를 참고하세요.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일이 이 훅을 구현할 수 있습니다. 정확한 세부 사항은 훅을 호출하는 플러그인에 따라 달라질 수 있습니다.

**pytest_terminal_summary(*terminalreporter*, *exitstatus*, *config*)**
  터미널 요약 보고에 섹션을 추가합니다.

  **매개변수:**
    - **terminalreporter** – 내부 터미널 리포터 객체입니다.
    - **exitstatus** – OS에 보고할 종료 상태입니다.
    - **config** – pytest 설정 객체입니다.

  버전 4.2에 추가: `config` 매개변수.

  #### conftest 플러그인에서 사용하기

  모든 conftest 플러그인이 이 훅을 구현할 수 있습니다.

**pytest_warning_recorded(*warning_message*, *when*, *nodeid*, *location*)**
  내부 pytest 경고 플러그인이 캡처한 경고를 처리합니다.

  **매개변수:**
    - **warning_message** – 캡처된 경고입니다. [`warnings.catch_warnings`](../../python/library/warnings.md#warnings.catch_warnings "(python에서)")가 생성하는 것과 같은 객체이며, [`warnings.showwarning()`](../../python/library/warnings.md#warnings.showwarning "(python에서)")의 매개변수와 같은 속성을 담고 있습니다.
    - **when** – 경고가 캡처된 시점을 나타냅니다. 가능한 값: * `"config"`: pytest 설정/초기화 단계. * `"collect"`: 테스트 수집 중. * `"runtest"`: 테스트 실행 중.
    - **nodeid** – 항목의 전체 id입니다. 특정 노드에 한정되지 않는 경고이면 빈 문자열입니다.
    - **location** – 사용할 수 있는 경우, 캡처된 경고의 실행 컨텍스트에 대한 정보(filename, linenumber, function)를 담습니다. 실행 컨텍스트가 모듈 수준이면 `function`은 <module>이 됩니다.

  버전 6.0에 추가.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일이 이 훅을 구현할 수 있습니다. 경고가 특정 노드에 한정된 것이면, 그 노드의 상위 디렉터리에 있는 conftest 파일만 확인합니다.

테스트 실행 보고를 위한 중심 훅:

**pytest_runtest_logreport(*report*)**
  항목의 setup, call, teardown runtest 단계마다 생성된 [`TestReport`](#pytest.TestReport "pytest.TestReport")를 처리합니다.

  runtest 프로토콜에 대한 설명은 [`pytest_runtest_protocol`](#std-hook-pytest_runtest_protocol)을 참고하세요.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일에서 이 훅을 구현할 수 있습니다. 주어진 항목에 대해서는 그 항목의 디렉터리와 상위 디렉터리에 있는 conftest 파일만 참조합니다.

assertion 관련 훅:

**pytest_assertrepr_compare(*config*, *op*, *left*, *right*)**
  실패한 assert 표현식의 비교에 대한 설명을 반환합니다.

  사용자 지정 설명이 없으면 None을 반환하고, 그렇지 않으면 문자열 리스트를 반환합니다. 문자열은 줄바꿈으로 이어지지만 문자열 *안의* 줄바꿈은 이스케이프됩니다. 첫 줄을 제외한 모든 줄은 약간 들여쓰기되는데, 이는 첫 줄을 요약으로 사용하려는 의도입니다.

  참고

  [`pytest_assertion_pass()`](#pytest.hookspec.pytest_assertion_pass "_pytest.hookspec.pytest_assertion_pass") 훅이 구현되어 있으면 통과한 assertion에 대해서도 이 훅이 호출됩니다.

  **매개변수:**
    - **config** – pytest 설정 객체입니다.
    - **op** – 연산자입니다(예: `"=="`, `"!="`, `"not in"`).
    - **left** – 왼쪽 피연산자입니다.
    - **right** – 오른쪽 피연산자입니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일에서 이 훅을 구현할 수 있습니다. 주어진 항목에 대해서는 그 항목의 디렉터리와 상위 디렉터리에 있는 conftest 파일만 참조합니다.

**pytest_assertion_pass(*item*, *lineno*, *orig*, *expl*)**
  assertion이 통과할 때마다 호출됩니다.

  버전 5.0에 추가.

  통과한 assertion 이후에 어떤 처리를 하려면 이 훅을 사용하세요. 원래 assertion 정보는 `orig` 문자열에서, pytest가 검사한 assertion 정보는 `expl` 문자열에서 얻을 수 있습니다.

  이 훅은 [`enable_assertion_pass_hook`](#confval-enable_assertion_pass_hook) 설정 옵션으로 명시적으로 활성화해야 합니다:

  tomlini

  ```toml
  [pytest]
  enable_assertion_pass_hook = true
  ```

  ```ini
  [pytest]
  enable_assertion_pass_hook = true
  ```

  이 옵션을 활성화할 때는 assertion을 다시 작성해야 하므로, 프로젝트 디렉터리와 인터프리터 라이브러리의 **.pyc 파일을 정리**해야 합니다.

  **매개변수:**
    - **item** – 현재 테스트의 pytest 항목 객체입니다.
    - **lineno** – assert 문의 줄 번호입니다.
    - **orig** – 원래 assertion을 담은 문자열입니다.
    - **expl** – assert 설명을 담은 문자열입니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일에서 이 훅을 구현할 수 있습니다. 주어진 항목에 대해서는 그 항목의 디렉터리와 상위 디렉터리에 있는 conftest 파일만 참조합니다.

### 디버깅/상호작용 훅

특별한 보고나 예외와의 상호작용에 사용할 수 있는 훅이 몇 가지 있습니다:

**pytest_internalerror(*excrepr*, *excinfo*)**
  내부 오류가 발생했을 때 호출됩니다.

  INTERNALERROR 메시지를 sys.stderr에 직접 출력하는 대체 처리를 억제하려면 True를 반환합니다.

  **매개변수:**
    - **excrepr** – 예외 repr 객체입니다.
    - **excinfo** – 예외 정보입니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 플러그인이 이 훅을 구현할 수 있습니다.

**pytest_keyboard_interrupt(*excinfo*)**
  키보드 인터럽트가 발생했을 때 호출됩니다.

  **매개변수:**
    **excinfo** – 예외 정보입니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 플러그인이 이 훅을 구현할 수 있습니다.

**pytest_exception_interact(*node*, *call*, *report*)**
  대화형으로 처리할 수 있는 예외가 발생했을 때 호출됩니다.

  수집 중에 호출될 수 있으며([`pytest_make_collect_report`](#std-hook-pytest_make_collect_report) 참고), 이 경우 `report`는 [`CollectReport`](#pytest.CollectReport "pytest.CollectReport")입니다.

  항목의 runtest 중에 호출될 수 있으며([`pytest_runtest_protocol`](#std-hook-pytest_runtest_protocol) 참고), 이 경우 `report`는 [`TestReport`](#pytest.TestReport "pytest.TestReport")입니다.

  발생한 예외가 `skip.Exception` 같은 내부 예외이면 이 훅은 호출되지 않습니다.

  **매개변수:**
    - **node** – 항목 또는 수집기입니다.
    - **call** – 호출 정보입니다. 예외를 담고 있습니다.
    - **report** – 수집 보고서 또는 테스트 보고서입니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 파일이 이 훅을 구현할 수 있습니다. 주어진 노드에 대해, 그 노드의 상위 디렉터리에 있는 conftest 파일만 확인합니다.

**pytest_enter_pdb(*config*, *pdb*)**
  pdb.set_trace()가 호출되면 호출됩니다.

  플러그인이 Python 디버거가 대화형 모드에 들어가기 직전에 특별한 동작을 수행하는 데 사용할 수 있습니다.

  **매개변수:**
    - **config** – pytest 설정 객체입니다.
    - **pdb** – Pdb 인스턴스입니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 플러그인이 이 훅을 구현할 수 있습니다.

**pytest_leave_pdb(*config*, *pdb*)**
  pdb를 떠날 때(예: pdb.set_trace() 후 continue를 사용할 때) 호출됩니다.

  플러그인이 Python 디버거가 대화형 모드를 떠난 직후에 특별한 동작을 수행하는 데 사용할 수 있습니다.

  **매개변수:**
    - **config** – pytest 설정 객체입니다.
    - **pdb** – Pdb 인스턴스입니다.

  #### conftest 플러그인에서 사용하기

  모든 conftest 플러그인이 이 훅을 구현할 수 있습니다.

## 수집 트리 객체

수집 트리를 구성하는 수집기와 항목 클래스(통틀어 “노드”라고 함)입니다.

### Node

**class Node**
  기반 클래스: [`ABC`](../../python/library/abc.md#abc.ABC "(python에서)")

  테스트 수집 트리의 구성 요소인 [`Collector`](#pytest.Collector "_pytest.nodes.Collector")와 [`Item`](#pytest.Item "_pytest.nodes.Item")의 기본 클래스입니다.

  `Collector`는 트리의 내부 노드이고 `Item`은 말단 노드입니다.

  **fspath: LEGACY_PATH**
    [`path`](#pytest.nodes.Node.path "_pytest.nodes.Node.path") 속성의 `LEGACY_PATH` 사본입니다. [`Item.reportinfo`](#pytest.Item.reportinfo "pytest.Item.reportinfo")처럼 아직 `pathlib.Path`로 마이그레이션되지 않은 메서드에서 사용하기 위한 것입니다. 향후 릴리스에서 사용 중단될 예정이므로 대신 [`path`](#pytest.nodes.Node.path "_pytest.nodes.Node.path")를 사용하는 것이 좋습니다.

  **name: [str](../../python/builtins/stdtypes.md#str "(python에서)")**
    부모 노드의 범위 안에서 고유한 이름입니다.

  **parent**
    부모 수집기 노드입니다.

  **config: [Config](#pytest.Config "pytest.Config")**
    pytest 설정 객체입니다.

  **session: [Session](#pytest.Session "pytest.Session")**
    이 노드가 속한 pytest 세션입니다.

  **path: [pathlib.Path](../../python/library/pathlib.md#pathlib.Path "(python에서)")**
    이 노드가 수집된 파일 시스템 경로입니다.

  **keywords: MutableMapping[[str](../../python/builtins/stdtypes.md#str "(python에서)"), Any]**
    이 노드와 부모에 대해 수집된 이름의 매핑입니다. 노드 이름 자체, 적용된 마커의 이름([`Mark`](#pytest.Mark "pytest.Mark")에 매핑됨), 그리고 테스트 함수의 경우 속성과 매개변수화 id가 들어 있습니다.

    주로 `"markname" in item.keywords` 검사에 유용합니다. 이 매핑은 `-k`가 일치시키는 대상이 아니므로 여기에 값을 써도 테스트 선택에는 영향을 주지 않으며, [`extra_keyword_matches`](#pytest.nodes.Node.extra_keyword_matches "_pytest.nodes.Node.extra_keyword_matches")와도 관계가 없습니다.

  **own_markers: [list](#pytest.WarningsRecorder.list "pytest.WarningsRecorder.list")[[Mark](#pytest.Mark "pytest.Mark")]**
    이 노드에 속한 마커 객체입니다.

  **extra_keyword_matches: [set](../../python/builtins/stdtypes.md#set "(python에서)")[[str](../../python/builtins/stdtypes.md#str "(python에서)")]**
    `-k`로 이 노드와 자식을 일치시키기 위한 추가 이름입니다.

  **stash: [Stash](#pytest.Stash "pytest.Stash")**
    플러그인이 자체 용도로 노드에 정보를 저장할 수 있는 곳입니다.

  **classmethod from_parent(*parent*, *kw*)**
    노드의 공개 생성자입니다.

    이 간접 계층은 노드 생성자에서 깨지기 쉬운 로직을 제거할 수 있도록 도입되었습니다.

    하위 클래스는 생성을 재정의할 때 `super().from_parent(...)`를 사용할 수 있습니다.

    **매개변수:**
      **parent** ([*Collector*](#pytest.Collector "_pytest.nodes.Collector")) – 이 노드의 부모 노드입니다.

  **property ihook: HookRelay**
    pytest 훅을 호출하는 데 사용하는, 경로를 구분하는 훅 프록시입니다.

  **warn(*warning*)**
    이 노드에 대한 경고를 발생시킵니다.

    명시적으로 억제하지 않는 한 경고는 테스트 세션이 끝난 뒤 표시됩니다.

    **매개변수:**
      **warning** ([*Warning*](../../python/builtins/exceptions.md#Warning "(python에서)")) – 발생시킬 경고 인스턴스입니다.

    **예외 발생:**
      [**ValueError**](../../python/builtins/exceptions.md#ValueError "(python에서)") – `warning` 인스턴스가 Warning의 하위 클래스가 아닌 경우.

    사용 예:

    ```python
    node.warn(PytestWarning("some message"))
    node.warn(UserWarning("some message"))
    ```

    버전 6.2에서 변경: 이제 [`PytestWarning`](#pytest.PytestWarning "pytest.PytestWarning")의 하위 클래스뿐 아니라 [`Warning`](../../python/builtins/exceptions.md#Warning "(python에서)")의 모든 하위 클래스를 받습니다.

  **property nodeid: [str](../../python/builtins/stdtypes.md#str "(python에서)")**
    수집 트리에서의 주소를 나타내는, ::로 구분된 문자열입니다.

  **iter_parents()**
    자기 자신에서 시작해(자신 포함) 수집 트리의 루트까지 모든 부모 수집기를 순회합니다.

    버전 8.1에 추가.

  **listchain()**
    수집 트리의 루트에서 시작해 자기 자신까지(자신 포함) 모든 부모 수집기의 리스트를 반환합니다.

  **add_marker(*marker*, *append=True*)**
    노드에 마커 객체를 동적으로 추가합니다.

    **매개변수:**
      - **marker** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)") *|* [*MarkDecorator*](#pytest.MarkDecorator "_pytest.mark.structures.MarkDecorator")) – 마커입니다.
      - **append** ([*bool*](../../python/builtins/functions.md#bool "(python에서)")) – 마커를 뒤에 추가할지 앞에 추가할지 여부입니다.

  **iter_markers(*name=None*)**
    노드의 모든 마커를 순회합니다.

    **매개변수:**
      **name** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)") *|* *None*) – 지정하면 name 속성으로 결과를 필터링합니다.

    **반환:**
      노드의 마커에 대한 이터레이터입니다.

    **반환 형식:**
      [*Iterator*](../../python/library/collections.abc.md#collections.abc.Iterator "(python에서)")[[*Mark*](#pytest.Mark "_pytest.mark.structures.Mark")]

  **iter_markers_with_node(*name=None*)**
    노드의 모든 마커를 순회합니다.

    **매개변수:**
      **name** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)") *|* *None*) – 지정하면 name 속성으로 결과를 필터링합니다.

    **반환:**
      (node, mark) 튜플의 이터레이터입니다.

    **반환 형식:**
      [*Iterator*](../../python/library/collections.abc.md#collections.abc.Iterator "(python에서)")[[tuple](../../python/builtins/stdtypes.md#tuple "(python에서)")[[*Node*](#pytest.nodes.Node "_pytest.nodes.Node"), [*Mark*](#pytest.Mark "_pytest.mark.structures.Mark")]]

  **get_closest_marker(*name: [str](../../python/builtins/stdtypes.md#str "(python에서)")*) → [Mark](#pytest.Mark "_pytest.mark.structures.Mark") | [None](../../python/builtins/constants.md#None "(python에서)")**

  **get_closest_marker(*name: [str](../../python/builtins/stdtypes.md#str "(python에서)")*, *default: [Mark](#pytest.Mark "_pytest.mark.structures.Mark") | [MarkDecorator](#pytest.MarkDecorator "_pytest.mark.structures.MarkDecorator")*) → [Mark](#pytest.Mark "_pytest.mark.structures.Mark")**
    가장 가까운 수준(예: 함수)에서 먼 수준(예: 모듈 수준)의 순서로, 이름이 일치하는 첫 번째 마커를 반환합니다.

    **매개변수:**
      - **default** ([*Mark*](#pytest.Mark "_pytest.mark.structures.Mark") *|* [*MarkDecorator*](#pytest.MarkDecorator "_pytest.mark.structures.MarkDecorator") *|* *None*) – 마커를 찾지 못했을 때의 대체 반환값입니다. `pytest.mark.foo(1)` 같은 [`MarkDecorator`](#pytest.MarkDecorator "pytest.MarkDecorator")도 받으며, 이 경우 그 [`Mark`](#pytest.Mark "pytest.Mark")를 반환합니다.
      - **name** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – 필터링할 이름입니다.

  **listextrakeywords()**
    자기 자신과 모든 부모의 추가 키워드 전체의 집합을 반환합니다.

  **addfinalizer(*fin*)**
    이 노드가 종료 처리될 때 인수 없이 호출될 함수를 등록합니다.

    이 메서드는 이 노드가 준비 체인에서 활성 상태일 때만, 예를 들어 self.setup() 중에만 호출할 수 있습니다.

  **getparent(*cls*)**
    주어진 클래스의 인스턴스인 가장 가까운 부모 노드(자신 포함)를 가져옵니다.

    **매개변수:**
      **cls** ([*type*](#pytest.ExceptionInfo.type "pytest.ExceptionInfo.type")*[**_NodeType**]*) – 검색할 노드 클래스입니다.

    **반환:**
      노드를 찾은 경우 그 노드입니다.

    **반환 형식:**
      *_NodeType* | None

  **repr_failure(*excinfo*, *style=None*)**
    수집 또는 테스트 실패의 표현을 반환합니다.

    더 보기

    [Python이 아닌 테스트 다루기](../example/nonpython.md#non-python-tests)

    **매개변수:**
      **excinfo** ([*ExceptionInfo*](#pytest.ExceptionInfo "_pytest._code.code.ExceptionInfo")*[*[*BaseException*](../../python/builtins/exceptions.md#BaseException "(python에서)")*]*) – 실패에 대한 예외 정보입니다.

### Collector

**class Collector**
  기반 클래스: [`Node`](#pytest.nodes.Node "_pytest.nodes.Node"), [`ABC`](../../python/library/abc.md#abc.ABC "(python에서)")

  모든 수집기의 기본 클래스입니다.

  수집기는 `collect()`를 통해 자식을 만들고, 이렇게 반복적으로 수집 트리를 구성합니다.

  **exception CollectError**
    기반 클래스: [`Exception`](../../python/builtins/exceptions.md#Exception "(python에서)")

    수집 중에 발생한 오류로, 사용자 지정 메시지를 담습니다.

  **abstractmethod collect()**
    이 수집기의 자식(항목과 수집기)을 수집합니다.

  **repr_failure(*excinfo*)**
    수집 실패의 표현을 반환합니다.

    **매개변수:**
      **excinfo** ([*ExceptionInfo*](#pytest.ExceptionInfo "_pytest._code.code.ExceptionInfo")*[*[*BaseException*](../../python/builtins/exceptions.md#BaseException "(python에서)")*]*) – 실패에 대한 예외 정보입니다.

  **config**
    pytest 설정 객체입니다.

  **name**
    부모 노드의 범위 안에서 고유한 이름입니다.

  **parent**
    부모 수집기 노드입니다.

  **path**
    이 노드가 수집된 파일 시스템 경로입니다.

  **session**
    이 노드가 속한 pytest 세션입니다.

### Item

**class Item**
  기반 클래스: [`Node`](#pytest.nodes.Node "_pytest.nodes.Node"), [`ABC`](../../python/library/abc.md#abc.ABC "(python에서)")

  모든 테스트 호출 항목의 기본 클래스입니다.

  하나의 함수에 테스트 호출 항목이 여러 개 있을 수 있습니다.

  **user_properties: [list](#pytest.WarningsRecorder.list "pytest.WarningsRecorder.list")[[tuple](../../python/builtins/stdtypes.md#tuple "(python에서)")[[str](../../python/builtins/stdtypes.md#str "(python에서)"), [object](../../python/builtins/functions.md#object "(python에서)")]]**
    이 테스트의 사용자 정의 속성을 담은 (name, value) 튜플의 리스트입니다.

  **config**
    pytest 설정 객체입니다.

  **name**
    부모 노드의 범위 안에서 고유한 이름입니다.

  **parent**
    부모 수집기 노드입니다.

  **path**
    이 노드가 수집된 파일 시스템 경로입니다.

  **session**
    이 노드가 속한 pytest 세션입니다.

  **abstractmethod runtest()**
    이 항목의 테스트 케이스를 실행합니다.

    하위 클래스에서 구현해야 합니다.

    더 보기

    [Python이 아닌 테스트 다루기](../example/nonpython.md#non-python-tests)

  **add_report_section(*when*, *key*, *content*)**
    새 보고서 섹션을 추가합니다. stdout과 stderr의 캡처된 출력을 추가하기 위해 내부적으로 하는 것과 비슷합니다:

    ```python
    item.add_report_section("call", "stdout", "report section contents")
    ```

    **매개변수:**
      - **when** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – 가능한 캡처 상태 `"setup"`, `"call"`, `"teardown"` 중 하나입니다.
      - **key** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – 섹션의 이름으로, 자유롭게 지정할 수 있습니다. Pytest는 내부적으로 `"stdout"`과 `"stderr"`를 사용합니다.
      - **content** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – 전체 내용을 담은 문자열입니다.

  **reportinfo()**
    테스트 보고서를 위해 이 항목의 위치 정보를 가져옵니다.

    다음 세 요소로 된 튜플을 반환합니다.

    - 테스트의 경로(기본값 `self.path`)
    - 0부터 시작하는 테스트의 줄 번호(기본값 `None`)
    - 표시할 테스트의 이름(기본값 `""`)

    더 보기

    [Python이 아닌 테스트 다루기](../example/nonpython.md#non-python-tests)

  **property location: [tuple](../../python/builtins/stdtypes.md#tuple "(python에서)")[[str](../../python/builtins/stdtypes.md#str "(python에서)"), [int](../../python/builtins/functions.md#int "(python에서)") | [None](../../python/builtins/constants.md#None "(python에서)"), [str](../../python/builtins/stdtypes.md#str "(python에서)")]**
    이 항목의 `(relfspath, lineno, testname)` 튜플을 반환합니다. `relfspath`는 `config.rootpath`를 기준으로 한 파일 경로이고 lineno는 0부터 시작하는 줄 번호입니다.

### File

**class File**
  기반 클래스: [`FSCollector`](#pytest.nodes.FSCollector "_pytest.nodes.FSCollector"), [`ABC`](../../python/library/abc.md#abc.ABC "(python에서)")

  파일에서 테스트를 수집하기 위한 기본 클래스입니다.

  [Python이 아닌 테스트 다루기](../example/nonpython.md#non-python-tests).

  **config**
    pytest 설정 객체입니다.

  **name**
    부모 노드의 범위 안에서 고유한 이름입니다.

  **parent**
    부모 수집기 노드입니다.

  **path**
    이 노드가 수집된 파일 시스템 경로입니다.

  **session**
    이 노드가 속한 pytest 세션입니다.

### FSCollector

**class FSCollector**
  기반 클래스: [`Collector`](#pytest.Collector "_pytest.nodes.Collector"), [`ABC`](../../python/library/abc.md#abc.ABC "(python에서)")

  파일 시스템 수집기의 기본 클래스입니다.

  **path**
    이 노드가 수집된 파일 시스템 경로입니다.

  **classmethod from_parent(*parent*, *, *fspath=None*, *path=None*, *kw*)**
    공개 생성자입니다.

  **config**
    pytest 설정 객체입니다.

  **name**
    부모 노드의 범위 안에서 고유한 이름입니다.

  **parent**
    부모 수집기 노드입니다.

  **session**
    이 노드가 속한 pytest 세션입니다.

### Session

**final class Session**
  기반 클래스: [`Collector`](#pytest.Collector "_pytest.nodes.Collector")

  수집 트리의 루트입니다.

  `Session`은 pytest에 인수로 주어진 초기 경로를 수집합니다.

  **exception Interrupted**
    기반 클래스: [`KeyboardInterrupt`](../../python/builtins/exceptions.md#KeyboardInterrupt "(python에서)")

    테스트 실행이 중단되었음을 알립니다.

  **exception Failed**
    기반 클래스: [`Exception`](../../python/builtins/exceptions.md#Exception "(python에서)")

    실패한 테스트 실행으로 중지됨을 알립니다.

  **property startpath: [Path](../../python/library/pathlib.md#pathlib.Path "(python에서)")**
    pytest가 호출된 경로입니다.

    버전 7.0.0에 추가.

  **isinitpath(*path*, *, *with_parents=False*)**
    path가 초기 경로인지 여부입니다.

    초기 경로는 명령줄에서 pytest에 명시적으로 지정한 경로입니다.

    **매개변수:**
      **with_parents** ([*bool*](../../python/builtins/functions.md#bool "(python에서)")) – 설정하면 경로가 초기 경로의 부모일 때도 True를 반환합니다.

    버전 8.0에서 변경: `with_parents` 매개변수를 추가했습니다.

  **perform_collect(*args: [Sequence](../../python/library/collections.abc.md#collections.abc.Sequence "(python에서)")[[str](../../python/builtins/stdtypes.md#str "(python에서)")] | [None](../../python/builtins/constants.md#None "(python에서)") = None*, *genitems: [Literal](../../python/library/typing.md#typing.Literal "(python에서)")[True] = True*) → [Sequence](../../python/library/collections.abc.md#collections.abc.Sequence "(python에서)")[[Item](#pytest.Item "_pytest.nodes.Item")]**

  **perform_collect(*args: [Sequence](../../python/library/collections.abc.md#collections.abc.Sequence "(python에서)")[[str](../../python/builtins/stdtypes.md#str "(python에서)")] | [None](../../python/builtins/constants.md#None "(python에서)") = None*, *genitems: [bool](../../python/builtins/functions.md#bool "(python에서)") = True*) → [Sequence](../../python/library/collections.abc.md#collections.abc.Sequence "(python에서)")[[Item](#pytest.Item "_pytest.nodes.Item") | [Collector](#pytest.Collector "_pytest.nodes.Collector")]**
    이 세션의 수집 단계를 수행합니다.

    기본 [`pytest_collection`](#std-hook-pytest_collection) 훅 구현이 호출합니다. 자세한 내용은 그 훅의 문서를 참고하세요. 테스트 목적으로 새 `Session`에서 직접 호출할 수도 있습니다.

    이 함수는 보통 세션에서 수집한 모든 수집기를 항목까지 재귀적으로 확장하며, 항목만 반환합니다. 테스트 목적으로 `genitems=False`를 전달해 이를 막을 수 있습니다. 이 경우 반환값에는 이 수집기들이 확장되지 않은 채로 들어 있고 `session.items`는 비어 있습니다.

  **collect()**
    이 수집기의 자식(항목과 수집기)을 수집합니다.

  **config**
    pytest 설정 객체입니다.

  **name**
    부모 노드의 범위 안에서 고유한 이름입니다.

  **parent**
    부모 수집기 노드입니다.

  **path**
    이 노드가 수집된 파일 시스템 경로입니다.

  **session**
    이 노드가 속한 pytest 세션입니다.

### Package

**class Package**
  기반 클래스: [`Directory`](#pytest.Directory "_pytest.nodes.Directory")

  Python 패키지, 즉 `__init__.py` 파일이 있는 디렉터리의 파일과 디렉터리를 위한 수집기입니다.

  참고

  `__init__.py` 파일이 없는 디렉터리는 기본적으로 대신 [`Dir`](#pytest.Dir "pytest.Dir")이 수집합니다. 둘 다 [`Directory`](#pytest.Directory "pytest.Directory") 수집기입니다.

  버전 8.0에서 변경: 이제 [`Directory`](#pytest.Directory "pytest.Directory")를 상속합니다.

  **collect()**
    이 수집기의 자식(항목과 수집기)을 수집합니다.

  **config**
    pytest 설정 객체입니다.

  **name**
    부모 노드의 범위 안에서 고유한 이름입니다.

  **parent**
    부모 수집기 노드입니다.

  **path**
    이 노드가 수집된 파일 시스템 경로입니다.

  **session**
    이 노드가 속한 pytest 세션입니다.

### Module

**class Module**
  기반 클래스: [`File`](#pytest.File "_pytest.nodes.File"), `PyCollector`

  Python 모듈의 테스트 클래스와 함수를 위한 수집기입니다.

  **collect()**
    이 수집기의 자식(항목과 수집기)을 수집합니다.

  **config**
    pytest 설정 객체입니다.

  **name**
    부모 노드의 범위 안에서 고유한 이름입니다.

  **parent**
    부모 수집기 노드입니다.

  **path**
    이 노드가 수집된 파일 시스템 경로입니다.

  **session**
    이 노드가 속한 pytest 세션입니다.

### Class

**class Class**
  기반 클래스: `PyCollector`

  Python 클래스의 테스트 메서드(및 중첩 클래스)를 위한 수집기입니다.

  **classmethod from_parent(*parent*, *, *name*, *obj=None*, *kw*)**
    공개 생성자입니다.

  **collect()**
    이 수집기의 자식(항목과 수집기)을 수집합니다.

  **config**
    pytest 설정 객체입니다.

  **name**
    부모 노드의 범위 안에서 고유한 이름입니다.

  **parent**
    부모 수집기 노드입니다.

  **path**
    이 노드가 수집된 파일 시스템 경로입니다.

  **session**
    이 노드가 속한 pytest 세션입니다.

### Function

**class Function**
  기반 클래스: `PyobjMixin`, [`Item`](#pytest.Item "_pytest.nodes.Item")

  Python 테스트 함수의 준비와 실행을 담당하는 항목입니다.

  **매개변수:**
    - **name** – 매개변수화로 추가된 것 같은 장식(`my_func[my_param]`)을 포함한 전체 함수 이름입니다.
    - **parent** – 부모 노드입니다.
    - **config** – pytest Config 객체입니다.
    - **callspec** – 지정하면 이 함수가 매개변수화된 것이며, callspec에 매개변수화에 대한 메타 정보가 들어 있습니다.
    - **callobj** – 지정하면 Function이 호출될 때 호출할 객체입니다. 지정하지 않으면 `originalname`을 사용해 `parent`에서 callobj를 얻습니다.
    - **keywords** – [`keywords`](#pytest.nodes.Node.keywords "_pytest.nodes.Node.keywords")에 추가할 항목으로, 함수의 속성과 마커보다 우선합니다.
    - **session** – pytest Session 객체입니다.
    - **fixtureinfo** – 이 픽스처 노드에서 이미 해석된 픽스처 정보입니다.
    - **originalname** – 기반 함수 객체에 접근할 때 사용할 속성 이름입니다. 기본값은 `name`입니다. name이 원래 이름과 다르면, 예를 들어 매개변수화로 추가된 것 같은 장식(`my_func[my_param]`)이 포함되어 있으면 이 값을 설정하세요.

  **originalname**
    아무 장식도 없는 원래 함수 이름입니다(예를 들어 매개변수화는 함수 이름에 `"[...]"` 접미사를 추가합니다). (`callobj`를 명시적으로 지정하지 않은 경우) `parent`에서 기반 함수 객체에 접근하는 데 사용됩니다.

    버전 3.0에 추가.

  **classmethod from_parent(*parent*, *kw*)**
    공개 생성자입니다.

  **property function**
    기반이 되는 Python ‘function’ 객체입니다.

  **property instance**
    함수가 바인딩된 Python 인스턴스 객체입니다.

    테스트 메서드가 아니면(예: 독립적인 테스트 함수, 클래스, 모듈) None을 반환합니다.

  **runtest()**
    기반 테스트 함수를 실행합니다.

  **repr_failure(*excinfo*)**
    수집 또는 테스트 실패의 표현을 반환합니다.

    더 보기

    [Python이 아닌 테스트 다루기](../example/nonpython.md#non-python-tests)

    **매개변수:**
      **excinfo** ([*ExceptionInfo*](#pytest.ExceptionInfo "_pytest._code.code.ExceptionInfo")*[*[*BaseException*](../../python/builtins/exceptions.md#BaseException "(python에서)")*]*) – 실패에 대한 예외 정보입니다.

  **config**
    pytest 설정 객체입니다.

  **name**
    부모 노드의 범위 안에서 고유한 이름입니다.

  **parent**
    부모 수집기 노드입니다.

  **path**
    이 노드가 수집된 파일 시스템 경로입니다.

  **session**
    이 노드가 속한 pytest 세션입니다.

### FunctionDefinition

**class FunctionDefinition**
  기반 클래스: [`Function`](#pytest.Function "_pytest.python.Function")

  이 클래스는 실제 함수 정의 노드를 갖추고 `metafunc`를 없앨 수 있을 때까지의 임시방편입니다.

  **runtest()**
    기반 테스트 함수를 실행합니다.

  **setup()**
    기반 테스트 함수를 실행합니다.

  **config**
    pytest 설정 객체입니다.

  **name**
    부모 노드의 범위 안에서 고유한 이름입니다.

  **parent**
    부모 수집기 노드입니다.

  **path**
    이 노드가 수집된 파일 시스템 경로입니다.

  **session**
    이 노드가 속한 pytest 세션입니다.

## 객체

[픽스처](fixtures.md#fixture)나 [훅](#hook-reference)에서 접근할 수 있거나 `pytest`에서 임포트할 수 있는 객체입니다.

### Approx

**class Approx**
  [`pytest.approx()`](#pytest.approx "pytest.approx")의 반환 타입입니다.

  `Approx` 객체는 (근사) 동등 비교와 `repr`을 지원하며, `isinstance(..., pytest.Approx)`에도 사용할 수 있습니다.

  버전 9.2에 추가.

### CallInfo

**final class CallInfo**
  함수 호출의 결과/예외 정보입니다.

  **excinfo: [ExceptionInfo](#pytest.ExceptionInfo "_pytest._code.code.ExceptionInfo")[[BaseException](../../python/builtins/exceptions.md#BaseException "(python에서)")] | [None](../../python/builtins/constants.md#None "(python에서)")**
    호출이 예외를 발생시킨 경우 잡은 예외입니다.

  **start: [float](../../python/builtins/functions.md#float "(python에서)")**
    호출이 시작된 시스템 시간으로, 에포크 이후의 초입니다.

  **stop: [float](../../python/builtins/functions.md#float "(python에서)")**
    호출이 끝난 시스템 시간으로, 에포크 이후의 초입니다.

  **duration: [float](../../python/builtins/functions.md#float "(python에서)")**
    호출 소요 시간(초)입니다.

  **when: [Literal](../../python/library/typing.md#typing.Literal "(python에서)")['collect', 'setup', 'call', 'teardown']**
    호출의 컨텍스트로, “collect”, “setup”, “call”, “teardown” 중 하나입니다.

  **property result: TResult**
    호출이 예외를 발생시키지 않은 경우의 반환값입니다.

    excinfo가 None일 때만 접근할 수 있습니다.

  **classmethod from_call(*func*, *when*, *reraise=None*)**
    func를 호출하고 결과를 CallInfo로 감쌉니다.

    **매개변수:**
      - **func** (*Callable**[**[**]**,* *_pytest.runner.TResult**]*) – 호출할 함수입니다. 인수 없이 호출됩니다.
      - **when** ([*Literal*](../../python/library/typing.md#typing.Literal "(python에서)")*[**'collect'**,* *'setup'**,* *'call'**,* *'teardown'**]*) – 함수가 호출되는 단계입니다.
      - **reraise** ([*type*](#pytest.ExceptionInfo.type "pytest.ExceptionInfo.type")*[*[*BaseException*](../../python/builtins/exceptions.md#BaseException "(python에서)")*]* *|* [*tuple*](../../python/builtins/stdtypes.md#tuple "(python에서)")*[*[*type*](#pytest.ExceptionInfo.type "pytest.ExceptionInfo.type")*[*[*BaseException*](../../python/builtins/exceptions.md#BaseException "(python에서)")*]**,* *...**]* *|* *None*) – 함수가 발생시켰을 때 CallInfo로 감싸지 않고 전파해야 할 예외(들)입니다.

### CollectReport

**final class CollectReport**
  기반 클래스: `BaseReport`

  수집 보고서 객체입니다.

  보고서에는 임의의 추가 속성이 있을 수 있습니다.

  **property id: NodeId**
    `nodeid`의 구조화된(문자열이 아닌) 형태입니다.

  **outcome: [Literal](../../python/library/typing.md#typing.Literal "(python에서)")['passed', 'failed', 'skipped']**
    테스트 결과로, 항상 “passed”, “failed”, “skipped” 중 하나입니다.

  **longrepr: [ExceptionInfo](#pytest.ExceptionInfo "_pytest._code.code.ExceptionInfo")[[BaseException](../../python/builtins/exceptions.md#BaseException "(python에서)")] | [tuple](../../python/builtins/stdtypes.md#tuple "(python에서)")[[str](../../python/builtins/stdtypes.md#str "(python에서)"), [int](../../python/builtins/functions.md#int "(python에서)"), [str](../../python/builtins/stdtypes.md#str "(python에서)")] | [str](../../python/builtins/stdtypes.md#str "(python에서)") | TerminalRepr | [None](../../python/builtins/constants.md#None "(python에서)")**
    None 또는 실패 표현입니다.

  **result**
    수집된 항목과 수집 노드입니다.

  **sections: [list](#pytest.WarningsRecorder.list "pytest.WarningsRecorder.list")[[tuple](../../python/builtins/stdtypes.md#tuple "(python에서)")[[str](../../python/builtins/stdtypes.md#str "(python에서)"), [str](../../python/builtins/stdtypes.md#str "(python에서)")]]**
    테스트 보고서의 추가 정보를 담은 str `(heading, content)` 튜플입니다. pytest가 `stdout`, `stderr`, 가로챈 로깅 이벤트에서 캡처한 텍스트를 추가하는 데 사용합니다. 다른 플러그인이 보고서에 임의의 정보를 추가하는 데 사용할 수도 있습니다.

  **property caplog: [str](../../python/builtins/stdtypes.md#str "(python에서)")**
    로그 캡처가 활성화되어 있으면 캡처된 로그 줄을 반환합니다.

    버전 3.5에 추가.

  **property capstderr: [str](../../python/builtins/stdtypes.md#str "(python에서)")**
    캡처가 활성화되어 있으면 stderr에서 캡처된 텍스트를 반환합니다.

    버전 3.0에 추가.

  **property capstdout: [str](../../python/builtins/stdtypes.md#str "(python에서)")**
    캡처가 활성화되어 있으면 stdout에서 캡처된 텍스트를 반환합니다.

    버전 3.0에 추가.

  **property count_towards_summary: [bool](../../python/builtins/functions.md#bool "(python에서)")**
    **실험적** 테스트 세션이 끝날 때 표시되는 합계(“1 passed, 1 failure, etc”)에 이 보고서를 포함할지 여부입니다.

    참고

    이 함수는 **실험적**인 것으로 간주되므로 패치 릴리스에서도 변경될 수 있다는 점에 주의하세요.

  **property failed: [bool](../../python/builtins/functions.md#bool "(python에서)")**
    결과가 실패인지 여부입니다.

  **property fspath: [str](../../python/builtins/stdtypes.md#str "(python에서)")**
    보고된 노드의 경로 부분을 나타내는 문자열입니다.

  **property head_line: [str](../../python/builtins/stdtypes.md#str "(python에서)") | [None](../../python/builtins/constants.md#None "(python에서)")**
    **실험적** 이 보고서의 longrepr 출력과 함께 표시되는 머리 줄입니다. 주로 실패 시 트레이스백을 표현할 때 나타납니다:

    ```python
    ________ Test.foo ________
    ```

    위 예에서 head_line은 “Test.foo”입니다.

    참고

    이 함수는 **실험적**인 것으로 간주되므로 패치 릴리스에서도 변경될 수 있다는 점에 주의하세요.

  **property longreprtext: [str](../../python/builtins/stdtypes.md#str "(python에서)")**
    `longrepr`의 전체 문자열 표현을 반환하는 읽기 전용 속성입니다.

    버전 3.0에 추가.

  **property passed: [bool](../../python/builtins/functions.md#bool "(python에서)")**
    결과가 통과인지 여부입니다.

  **property skipped: [bool](../../python/builtins/functions.md#bool "(python에서)")**
    결과가 건너뜀인지 여부입니다.

### Config

**final class Config**
  설정 값, 플러그인 관리자, 플러그인 훅에 접근합니다.

  **매개변수:**
    - **pluginmanager** ([*PytestPluginManager*](#pytest.PytestPluginManager "pytest.PytestPluginManager")) – pytest PluginManager입니다.
    - **invocation_params** ([*InvocationParams*](#pytest.Config.InvocationParams "pytest.Config.InvocationParams")) – [`pytest.main()`](#pytest.main "pytest.main") 호출에 관한 매개변수를 담은 객체입니다.

  **final class InvocationParams(*, *args*, *plugins*, *dir*)**
    [`pytest.main()`](#pytest.main "pytest.main") 중에 전달된 매개변수를 담습니다.

    객체 속성은 읽기 전용입니다.

    버전 5.1에 추가.

    참고

    환경 변수 `PYTEST_ADDOPTS`와 `addopts` 설정 옵션은 pytest가 처리하며 `args` 속성에 포함되지 않습니다.

    `InvocationParams`에 접근하는 플러그인은 이 점을 알고 있어야 합니다.

    **args: [tuple](../../python/builtins/stdtypes.md#tuple "(python에서)")[[str](../../python/builtins/stdtypes.md#str "(python에서)"), ...]**
      [`pytest.main()`](#pytest.main "pytest.main")에 전달된 명령줄 인수입니다.

    **plugins: [Sequence](../../python/library/collections.abc.md#collections.abc.Sequence "(python에서)")[[str](../../python/builtins/stdtypes.md#str "(python에서)") | [object](../../python/builtins/functions.md#object "(python에서)")] | [None](../../python/builtins/constants.md#None "(python에서)")**
      추가 플러그인으로, `None`일 수 있습니다.

    **dir: [Path](../../python/library/pathlib.md#pathlib.Path "(python에서)")**
      [`pytest.main()`](#pytest.main "pytest.main")이 호출된 디렉터리입니다.

  **class ArgsSource(values*)**
    테스트 인수의 출처를 나타냅니다.

    버전 7.2에 추가.

    **ARGS = 1**
      명령줄 인수입니다.

    **INVOCATION_DIR = 2**
      호출 디렉터리입니다.

    **TESTPATHS = 3**
      ‘testpaths’ 설정 값입니다.

  **option**
    명령줄 옵션을 속성으로 접근할 수 있게 합니다.

    **타입:**
      [argparse.Namespace](../../python/library/argparse.md#argparse.Namespace "(python에서)")

  **invocation_params**
    pytest가 호출될 때의 매개변수입니다.

    **타입:**
      [InvocationParams](#pytest.Config.InvocationParams "pytest.Config.InvocationParams")

  **pluginmanager**
    플러그인 관리자는 플러그인 등록과 훅 호출을 처리합니다.

    **타입:**
      [PytestPluginManager](#pytest.PytestPluginManager "pytest.PytestPluginManager")

  **stash**
    플러그인이 자체 용도로 config에 정보를 저장할 수 있는 곳입니다.

    **타입:**
      [Stash](#pytest.Stash "pytest.Stash")

  **property rootpath: [Path](../../python/library/pathlib.md#pathlib.Path "(python에서)")**
    [rootdir](customize.md#rootdir)의 경로입니다.

    버전 6.1에 추가.

  **property inipath: [Path](../../python/library/pathlib.md#pathlib.Path "(python에서)") | [None](../../python/builtins/constants.md#None "(python에서)")**
    [configfile](customize.md#configfiles)의 경로입니다.

    버전 6.1에 추가.

  **add_cleanup(*func*)**
    config 객체를 더 이상 사용하지 않게 될 때(보통 pytest_unconfigure와 일치) 호출할 함수를 추가합니다.

  **classmethod fromdictargs(*option_dict*, *args*)**
    서브프로세스에서 사용할 수 있는 생성자입니다.

  **issue_config_time_warning(*warning*, *stacklevel*)**
    “configure” 단계에서 경고를 발생시키고 처리합니다.

    `pytest_configure` 주위에는 훅 래퍼를 둘 수 없으므로, `pytest_configure` 중에는 `catch_warnings_for_item` 함수를 사용해 경고를 캡처할 수 없습니다.

    이 함수는 주로 `pytest_configure`(또는 비슷한 단계) 중에 경고를 발생시켜야 하는 플러그인을 위한 것입니다.

    **매개변수:**
      - **warning** ([*Warning*](../../python/builtins/exceptions.md#Warning "(python에서)")) – 경고 인스턴스입니다.
      - **stacklevel** ([*int*](../../python/builtins/functions.md#int "(python에서)")) – warnings.warn에 전달되는 stacklevel입니다.

  **addinivalue_line(*name*, *line*)**
    설정 옵션에 줄을 추가합니다. 옵션은 선언되어 있어야 하지만 아직 설정되지 않았을 수 있으며, 이 경우 추가한 줄이 값의 첫 번째 줄이 됩니다.

  **getini(*name*)**
    [설정 파일](customize.md#configfiles)의 설정 값을 반환합니다.

    설정 값이 [설정 파일](customize.md#configfiles)에 정의되어 있지 않으면, [`parser.addini`](#pytest.Parser.addini "pytest.Parser.addini")로 설정을 등록할 때 제공한 `default` 값을 반환합니다. `None`도 유효한 기본값으로 제공할 수 있습니다.

    [`parser.addini`](#pytest.Parser.addini "pytest.Parser.addini")로 등록할 때 `default`를 제공하지 않았다면, [`parser.addini`](#pytest.Parser.addini "pytest.Parser.addini")에 전달한 `type` 매개변수에 따른 기본값을 반환합니다. `type`에 따른 기본값은 다음과 같습니다. `paths`, `pathlist`, `args`, `linelist` : 빈 리스트 `[]` `bool` : `False` `string` : 빈 문자열 `""` `int` : `0` `float` : `0.0`

    [`parser.addini`](#pytest.Parser.addini "pytest.Parser.addini")로 설정을 등록할 때 `default`와 `type` 매개변수를 모두 전달하지 않았다면, 설정을 문자열로 취급하고 기본값으로 빈 문자열 ‘’을 반환합니다.

    지정한 이름이 (보통 플러그인의) 이전 [`parser.addini`](#pytest.Parser.addini "pytest.Parser.addini") 호출로 등록되지 않았다면 ValueError가 발생합니다.

    설정 파일에서 읽은 값이 등록된 `type`과 일치하지 않으면 [`UsageError`](#pytest.UsageError "pytest.UsageError")가 발생합니다.

  **getoption(*name*, *default=NotSetType.token*, *skip=False*)**
    명령줄 옵션 값을 반환합니다.

    **매개변수:**
      - **name** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – 옵션의 이름입니다. “dest” 옵션 이름 대신 리터럴 `--OPT` 옵션을 지정할 수도 있습니다.
      - **default** ([*Any*](../../python/library/typing.md#typing.Any "(python에서)")) – 해당 이름의 옵션이 [`pytest_addoption`](#std-hook-pytest_addoption)으로 **선언되지** 않았을 때의 대체 값입니다. 옵션이 **선언되어** 있으면 옵션의 값이 `None`이더라도 이 매개변수는 무시됩니다.
      - **skip** ([*bool*](../../python/builtins/functions.md#bool "(python에서)")) – `True`이면 옵션이 선언되지 않았거나 값이 `None`일 때 [`pytest.skip()`](#pytest.skip "pytest.skip")을 발생시킵니다. `True`이더라도 기본값을 지정했다면 건너뛰는 대신 기본값을 반환합니다.

  **getvalue(*name*, *path=None*)**
    사용 중단됨. 대신 getoption()을 사용하세요.

  **getvalueorskip(*name*, *path=None*)**
    사용 중단됨. 대신 getoption(skip=True)를 사용하세요.

  **VERBOSITY_ASSERTIONS: Final = 'assertions'**
    실패한 assertion의 상세 수준 유형입니다([`verbosity_assertions`](#confval-verbosity_assertions) 참고).

  **VERBOSITY_TEST_CASES: Final = 'test_cases'**
    테스트 케이스 실행의 상세 수준 유형입니다([`verbosity_test_cases`](#confval-verbosity_test_cases) 참고).

  **VERBOSITY_SUBTESTS: Final = 'subtests'**
    실패한 서브테스트의 상세 수준 유형입니다([`verbosity_subtests`](#confval-verbosity_subtests) 참고).

  **get_verbosity(*verbosity_type=None*)**
    세분화된 상세 수준 유형의 상세 수준을 가져옵니다.

    **매개변수:**
      **verbosity_type** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)") *|* *None*) – 수준을 가져올 상세 수준 유형입니다. 주어진 유형에 수준이 설정되어 있으면 그 값을 반환합니다. 주어진 유형이 알려진 상세 수준 유형이 아니면 전역 상세 수준을 반환합니다. 주어진 유형이 None(기본값)이면 전역 상세 수준을 반환합니다.

    세분화된 상세 수준 유형의 수준을 설정하려면 설정 파일에 해당 설정 이름과 상세 수준을 나타내는 숫자 값이 있어야 합니다. 특수 값 “auto”를 사용해 전역 상세 수준을 명시적으로 사용할 수 있습니다.

    예제:

    tomlini

    ```toml
    [tool.pytest]
    verbosity_assertions = 2
    ```

    ```ini
    [pytest]
    verbosity_assertions = 2
    ```

    ```console
    pytest -v
    ```

    ```python
    print(config.get_verbosity())  # 1
    print(config.get_verbosity(Config.VERBOSITY_ASSERTIONS))  # 2
    ```

### Dir

**final class Dir**
  파일 시스템 디렉터리에 있는 파일의 수집기입니다.

  버전 8.0에 추가.

  참고

  `__init__.py` 파일이 있는 Python 디렉터리는 기본적으로 대신 [`Package`](#pytest.Package "pytest.Package")가 수집합니다. 둘 다 [`Directory`](#pytest.Directory "pytest.Directory") 수집기입니다.

  **classmethod from_parent(*parent*, *, *path*)**
    공개 생성자입니다.

    **매개변수:**
      - **parent** ([*nodes.Collector*](#pytest.Collector "_pytest.nodes.Collector")) – 이 Dir의 부모 수집기입니다.
      - **path** ([*pathlib.Path*](../../python/library/pathlib.md#pathlib.Path "(python에서)")) – 디렉터리의 경로입니다.

  **collect()**
    이 수집기의 자식(항목과 수집기)을 수집합니다.

  **config**
    pytest 설정 객체입니다.

  **name**
    부모 노드의 범위 안에서 고유한 이름입니다.

  **parent**
    부모 수집기 노드입니다.

  **path**
    이 노드가 수집된 파일 시스템 경로입니다.

  **session**
    이 노드가 속한 pytest 세션입니다.

### Directory

**class Directory**
  디렉터리에서 파일을 수집하기 위한 기본 클래스입니다.

  기본적인 디렉터리 수집기는 디렉터리의 파일과 하위 디렉터리를 순회하며, [`pytest_ignore_collect`](#std-hook-pytest_ignore_collect)로 무시 대상이 아닌지 확인한 뒤 [`pytest_collect_directory`](#std-hook-pytest_collect_directory)와 [`pytest_collect_file`](#std-hook-pytest_collect_file) 훅을 호출해 수집기를 만듭니다.

  기본 디렉터리 수집기는 [`Dir`](#pytest.Dir "pytest.Dir")과 [`Package`](#pytest.Package "pytest.Package")입니다.

  버전 8.0에 추가.

  [사용자 지정 디렉터리 수집기 사용하기](../example/customdirectory.md#custom-directory-collectors).

  **config**
    pytest 설정 객체입니다.

  **name**
    부모 노드의 범위 안에서 고유한 이름입니다.

  **parent**
    부모 수집기 노드입니다.

  **path**
    이 노드가 수집된 파일 시스템 경로입니다.

  **session**
    이 노드가 속한 pytest 세션입니다.

### ExceptionInfo

**final class ExceptionInfo**
  sys.exc_info() 객체를 감싸고 트레이스백을 탐색하는 데 도움을 줍니다.

  **classmethod from_exception(*exception*, *exprinfo=None*)**
    기존 예외에 대한 ExceptionInfo를 반환합니다.

    예외에는 `None`이 아닌 `__traceback__` 속성이 있어야 하며, 그렇지 않으면 이 함수는 assertion 오류로 실패합니다. 즉, 예외는 이미 발생했거나 [`with_traceback()`](../../python/builtins/exceptions.md#BaseException.with_traceback "(python에서)") 메서드로 트레이스백이 추가된 것이어야 합니다.

    **매개변수:**
      **exprinfo** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)") *|* *None*) – 출력에서 `AssertionError`를 제거해야 하는지 판단하는 데 도움을 주는 텍스트 문자열입니다. 기본값은 예외 메시지/`__str__()`입니다.

    버전 7.4에 추가.

  **classmethod from_exc_info(*exc_info*, *exprinfo=None*)**
    [`from_exception()`](#pytest.ExceptionInfo.from_exception "pytest.ExceptionInfo.from_exception")과 비슷하지만 이전 방식의 exc_info 튜플을 사용합니다.

  **classmethod from_current(*exprinfo=None*)**
    현재 트레이스백에 맞는 ExceptionInfo를 반환합니다.

    경고

    실험적 API

    **매개변수:**
      **exprinfo** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)") *|* *None*) – 출력에서 `AssertionError`를 제거해야 하는지 판단하는 데 도움을 주는 텍스트 문자열입니다. 기본값은 예외 메시지/`__str__()`입니다.

  **classmethod for_later()**
    채워지지 않은 ExceptionInfo를 반환합니다.

  **fill_unfilled(*exc_info*)**
    `for_later()`로 만든 채워지지 않은 ExceptionInfo를 채웁니다.

  **property type: [type](#pytest.ExceptionInfo.type "pytest.ExceptionInfo.type")[E]**
    예외 클래스입니다.

  **property value: E**
    예외 값입니다.

  **property tb: [TracebackType](../../python/library/types.md#types.TracebackType "(python에서)")**
    예외의 원시 트레이스백입니다.

  **property typename: [str](../../python/builtins/stdtypes.md#str "(python에서)")**
    예외의 타입 이름입니다.

  **property traceback: Traceback**
    트레이스백입니다.

  **exconly(*tryshort=False*)**
    예외를 문자열로 반환합니다.

    보통 “<exception type>: <exception str>” 한 줄이지만, 예외 노트를 위한 추가 줄이나 SyntaxError의 자세한 정보가 포함될 수도 있습니다.

    **매개변수:**
      **tryshort** ([*bool*](../../python/builtins/functions.md#bool "(python에서)")) – 참이고 예외가 (assertion 재작성이 활성화된 상태에서) 실패한 `assert` 문이 발생시킨 AssertionError이면, 앞의 ‘AssertionError: ‘를 제거하고 `assert ...` 설명만 남깁니다.

  **errisinstance(*exc*)**
    예외가 exc의 인스턴스이면 True를 반환합니다.

    대신 `isinstance(excinfo.value, exc)` 사용을 고려하세요.

  **getrepr(*showlocals=False*, *style='long'*, *abspath=False*, *tbfilter=True*, *funcargs=False*, *truncate_locals=True*, *truncate_args=True*, *chain=True*)**
    이 예외 정보의 str()로 변환할 수 있는 표현을 반환합니다.

    `style="native"`이면 네이티브 형식을 사용하므로 형식 매개변수는 효과가 없습니다.

    **매개변수:**
      - **showlocals** ([*bool*](../../python/builtins/functions.md#bool "(python에서)")) – 트레이스백 항목마다 로컬 변수를 표시합니다.
      - **style** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – 트레이스백 스타일로, long|short|line|no|native|value 중 하나입니다.
      - **abspath** ([*bool*](../../python/builtins/functions.md#bool "(python에서)")) – 경로를 절대 경로로 바꿀지 그대로 둘지 여부입니다.
      - **tbfilter** ([*bool*](../../python/builtins/functions.md#bool "(python에서)") *|* [*Callable*](../../python/library/collections.abc.md#collections.abc.Callable "(python에서)")*[**[*[*ExceptionInfo*](#pytest.ExceptionInfo "_pytest._code.code.ExceptionInfo")*[*[*BaseException*](../../python/builtins/exceptions.md#BaseException "(python에서)")*]**]**,* *Traceback**]*) – 트레이스백 항목의 필터입니다. * 거짓이면 어떤 항목도 숨기지 않습니다. * 참이면 내부 항목과 로컬 변수 `__tracebackhide__ = True`가 있는 항목을 숨깁니다. * 호출 가능 객체이면 필터링을 그 객체에 맡깁니다.
      - **funcargs** ([*bool*](../../python/builtins/functions.md#bool "(python에서)")) – 트레이스백 항목마다 함수 인수를 표시합니다.
      - **truncate_locals** ([*bool*](../../python/builtins/functions.md#bool "(python에서)")) – 로컬 변수를 크기가 제한된 `repr()`로 표시할지, 전체를 보기 좋게 출력할지 여부입니다.
      - **truncate_args** ([*bool*](../../python/builtins/functions.md#bool "(python에서)")) – 함수 인수를 크기가 제한되어 잘린 `repr()`로 표시할지, 전체를 보기 좋게 출력할지 여부입니다.
      - **chain** ([*bool*](../../python/builtins/functions.md#bool "(python에서)")) – 연쇄된 예외를 표시할지 여부입니다.

    버전 3.9에서 변경: `chain` 매개변수를 추가했습니다.

  **match(*regexp*)**
    [`re.search()`](../../python/library/re.md#re.search "(python에서)")를 사용해 정규식 `regexp`가 예외의 문자열 표현과 일치하는지 검사합니다.

    일치하면 `True`를 반환하고, 그렇지 않으면 `AssertionError`를 발생시킵니다.

  **group_contains(*expected_exception*, *, *match=None*, *depth=None*)**
    잡은 예외 그룹에 일치하는 예외가 들어 있는지 검사합니다.

    **매개변수:**
      - **expected_exception** (*Type**[*[*BaseException*](../../python/builtins/exceptions.md#BaseException "(python에서)")*]* *|* *Tuple**[**Type**[*[*BaseException*](../../python/builtins/exceptions.md#BaseException "(python에서)")*]**]*) – 기대하는 예외 타입입니다. 여러 예외 타입 중 하나를 기대한다면 튜플을 사용합니다.
      - **match** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)") *|* [*re.Pattern*](../../python/library/re.md#re.Pattern "(python에서)")*[*[*str*](../../python/builtins/stdtypes.md#str "(python에서)")*]* *|* *None*) –

        지정하면, 정규식을 담은 문자열 또는 정규식 객체로서 예외의 문자열 표현과 `PEP-678 <https://peps.python.org/pep-0678/>` `__notes__`를 대상으로 [`re.search()`](../../python/library/re.md#re.search "(python에서)")를 사용해 검사합니다.

        [특수 문자](../../python/library/re.md#re-syntax "(python에서)")가 들어 있을 수 있는 리터럴 문자열을 일치시키려면 먼저 [`re.escape()`](../../python/library/re.md#re.escape "(python에서)")으로 패턴을 이스케이프할 수 있습니다.
      - **depth** (*Optional**[*[*int*](../../python/builtins/functions.md#int "(python에서)")*]*) – `None`이면 모든 중첩 깊이에서 일치하는 예외를 찾습니다. 1 이상이면 예외가 지정한 깊이에 있을 때만 일치합니다(깊이 1은 최상위 예외 그룹에 직접 들어 있는 예외입니다).

    버전 8.0에 추가.

    경고

    이 헬퍼를 사용하면 특정 예외가 있는지 쉽게 확인할 수 있지만, 그룹에 *다른 예외*가 *없는지* 확인하는 데는 매우 부적합합니다. 대신 [`pytest.RaisesGroup`](#pytest.RaisesGroup "pytest.RaisesGroup") 사용을 고려해야 합니다.

### ExitCode

**class ExitCode(values*)**
  pytest의 유효한 종료 코드를 나타냅니다.

  현재 사용자와 플러그인은 다른 종료 코드도 제공할 수 있습니다.

  버전 5.0에 추가.

### FixtureDef

**class FixtureDef**
  기반 클래스: [`Generic`](../../python/library/typing.md#typing.Generic "(python에서)")[`FixtureValue`]

  픽스처 정의를 담는 컨테이너입니다.

  참고: 현재는 명시적으로 문서화된 필드와 메서드만 공개된 안정 API로 간주됩니다.

  **property scope: [Literal](../../python/library/typing.md#typing.Literal "(python에서)")['session', 'package', 'module', 'class', 'function']**
    스코프 문자열로, “function”, “class”, “module”, “package”, “session” 중 하나입니다.

  **execute(*request*)**
    이 픽스처의 값을 반환하며, 캐시되어 있지 않으면 실행합니다.

### MarkDecorator

**class MarkDecorator**
  테스트 함수와 클래스에 마크를 적용하는 데코레이터입니다.

  `MarkDecorators`는 `pytest.mark`로 만듭니다:

  ```python
  mark1 = pytest.mark.NAME  # Simple MarkDecorator
  mark2 = pytest.mark.NAME(name1=value)  # Parametrized MarkDecorator
  ```

  그런 다음 테스트 함수에 데코레이터로 적용할 수 있습니다:

  ```python
  @mark2
  def test_function():
      pass
  ```

  `MarkDecorator`를 호출하면 다음과 같이 동작합니다.

  1. 유일한 위치 인수로 클래스 하나를 전달하고 추가 키워드 인수 없이 호출하면, 마크를 클래스에 붙여 그 클래스에 있는 모든 테스트 케이스에 자동으로 적용되게 합니다.
  2. 유일한 위치 인수로 함수 하나를 전달하고 추가 키워드 인수 없이 호출하면, `MarkDecorator` 내부에 이미 저장된 모든 인수를 담은 마크를 함수에 붙입니다.
  3. 그 밖의 경우에 호출하면, 원래 `MarkDecorator`의 내용을 이 호출에 전달된 인수로 갱신한 새 `MarkDecorator` 인스턴스를 반환합니다.

  참고: 위 규칙 때문에 `MarkDecorator`는 추가 키워드 인수나 위치 인수 없이 함수나 클래스 참조 하나만을 위치 인수로 저장할 수 없습니다. `with_args()`를 사용하면 이를 우회할 수 있습니다.

  **property name: [str](../../python/builtins/stdtypes.md#str "(python에서)")**
    mark.name의 별칭입니다.

  **property args: [tuple](../../python/builtins/stdtypes.md#tuple "(python에서)")[[Any](../../python/library/typing.md#typing.Any "(python에서)"), ...]**
    mark.args의 별칭입니다.

  **property kwargs: [Mapping](../../python/library/collections.abc.md#collections.abc.Mapping "(python에서)")[[str](../../python/builtins/stdtypes.md#str "(python에서)"), [Any](../../python/library/typing.md#typing.Any "(python에서)")]**
    mark.kwargs의 별칭입니다.

  **with_args(args*, *kwargs*)**
    추가 인수를 더한 MarkDecorator를 반환합니다.

    MarkDecorator를 호출하는 것과 달리, with_args()는 유일한 인수가 호출 가능 객체/클래스인 경우에도 사용할 수 있습니다.

### MarkGenerator

**final class MarkGenerator**
  [`MarkDecorator`](#pytest.MarkDecorator "pytest.MarkDecorator") 객체의 팩토리입니다. `pytest.mark` 싱글턴 인스턴스로 제공됩니다.

  예:

  ```python
  import pytest

  @pytest.mark.slowtest
  def test_function():
      pass
  ```

  `test_function`에 ‘slowtest’ [`Mark`](#pytest.Mark "pytest.Mark")를 적용합니다.

### Mark

**final class Mark**
  pytest 마크입니다.

  **name: [str](../../python/builtins/stdtypes.md#str "(python에서)")**
    마크의 이름입니다.

  **args: [tuple](../../python/builtins/stdtypes.md#tuple "(python에서)")[[Any](../../python/library/typing.md#typing.Any "(python에서)"), ...]**
    마크 데코레이터의 위치 인수입니다.

  **kwargs: [Mapping](../../python/library/collections.abc.md#collections.abc.Mapping "(python에서)")[[str](../../python/builtins/stdtypes.md#str "(python에서)"), [Any](../../python/library/typing.md#typing.Any "(python에서)")]**
    마크 데코레이터의 키워드 인수입니다.

  **combined_with(*other*)**
    이 Mark와 다른 Mark를 결합한 새 Mark를 반환합니다.

    args는 이어 붙이고 kwargs는 병합해 결합합니다.

    **매개변수:**
      **other** ([*Mark*](#pytest.Mark "pytest.Mark")) – 결합할 마크입니다.

    **반환 형식:**
      [Mark](#pytest.Mark "pytest.Mark")

### Metafunc

**final class Metafunc**
  [`pytest_generate_tests`](#std-hook-pytest_generate_tests) 훅에 전달되는 객체입니다.

  테스트 함수를 검사하고, 테스트 설정이나 테스트 함수가 정의된 클래스 또는 모듈에 지정된 값에 따라 테스트를 생성하는 데 도움을 줍니다.

  **definition**
    기반이 되는 [`_pytest.python.FunctionDefinition`](#pytest.python.FunctionDefinition "_pytest.python.FunctionDefinition")에 대한 접근을 제공합니다.

  **config**
    테스트 세션의 [`pytest.Config`](#pytest.Config "pytest.Config") 객체에 대한 접근을 제공합니다.

  **module**
    테스트 함수가 정의된 모듈 객체입니다.

  **function**
    기반이 되는 Python 테스트 함수입니다.

  **fixturenames**
    테스트 함수에 필요한 픽스처 이름의 집합입니다.

  **cls**
    테스트 함수가 정의된 클래스 객체 또는 `None`입니다.

  **parametrize(*argnames*, *argvalues*, *, *indirect=False*, *ids=None*, *scope=None*, *_param_mark=None*)**
    주어진 argnames에 대한 argvalues 리스트를 사용해 기반 테스트 함수에 새 호출을 추가합니다. 매개변수화는 수집 단계에서 수행됩니다. 비용이 큰 리소스를 준비해야 한다면, `indirect`를 설정해 대신 테스트 준비 시점에 수행하는 방법을 살펴보세요.

    테스트 함수마다 여러 번 호출할 수 있으며(단, 서로 다른 인수 이름에 대해서만), 이 경우 각 호출은 이전의 모든 매개변수화를 다시 매개변수화합니다. 예:

    ```python
    unparametrized:         t
    parametrize ["x", "y"]: t[x], t[y]
    parametrize [1, 2]:     t[x-1], t[x-2], t[y-1], t[y-2]
    ```

    **매개변수:**
      - **argnames** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)") *|* [*Sequence*](../../python/library/collections.abc.md#collections.abc.Sequence "(python에서)")*[*[*str*](../../python/builtins/stdtypes.md#str "(python에서)")*]*) – 하나 이상의 인수 이름을 나타내는 쉼표로 구분된 문자열, 또는 인수 문자열의 리스트/튜플입니다.
      - **argvalues** ([*Iterable*](../../python/library/collections.abc.md#collections.abc.Iterable "(python에서)")*[*[*ParameterSet*](#pytest.ParameterSet "pytest.ParameterSet") *|* [*Sequence*](../../python/library/collections.abc.md#collections.abc.Sequence "(python에서)")*[*[*object*](../../python/builtins/functions.md#object "(python에서)")*]* *|* [*object*](../../python/builtins/functions.md#object "(python에서)")*]*) –

        argvalues 리스트는 서로 다른 인수 값으로 테스트를 몇 번 호출할지 결정합니다.

        argname을 하나만 지정했다면 argvalues는 값의 리스트입니다. argname을 N개 지정했다면 argvalues는 N-튜플의 리스트여야 하며, 각 튜플 요소는 해당 argname의 값을 지정합니다.

        버전 9.1에서 변경: [`Collection`](../../python/library/collections.abc.md#collections.abc.Collection "(python에서)")이 아닌 이터러블(제너레이터나 이터레이터 등)을 전달하는 것은 사용 중단되었습니다. 자세한 내용은 [@pytest.mark.parametrize의 Collection이 아닌 이터러블](../deprecations.md#parametrize-iterators)을 참고하세요.
      - **indirect** ([*bool*](../../python/builtins/functions.md#bool "(python에서)") *|* [*Sequence*](../../python/library/collections.abc.md#collections.abc.Sequence "(python에서)")*[*[*str*](../../python/builtins/stdtypes.md#str "(python에서)")*]*) – 인수 이름의 리스트(argnames의 부분 집합) 또는 불리언입니다. True이면 리스트에 argnames의 모든 이름이 들어갑니다. 이 리스트의 argname에 해당하는 각 argvalue는 해당 argname 픽스처 함수에 request.param으로 전달되므로, 비용이 큰 준비 작업을 수집 시점이 아니라 테스트의 준비 단계에서 수행할 수 있습니다.
      - **ids** ([*Iterable*](../../python/library/collections.abc.md#collections.abc.Iterable "(python에서)")*[*[*object*](../../python/builtins/functions.md#object "(python에서)") *|* *None**]* *|* [*Callable*](../../python/library/collections.abc.md#collections.abc.Callable "(python에서)")*[**[*[*Any*](../../python/library/typing.md#typing.Any "(python에서)")*]**,* [*object*](../../python/builtins/functions.md#object "(python에서)") *|* *None**]* *|* *None*) –

        `argvalues`의 id 시퀀스(또는 제너레이터), 또는 각 argvalue에 대한 id의 일부를 반환하는 호출 가능 객체입니다.

        시퀀스(및 `itertools.count()` 같은 제너레이터)를 사용할 때 반환되는 id는 `string`, `int`, `float`, `bool`, `None` 타입이어야 합니다. 각 id는 `argvalues`의 해당 인덱스에 매핑됩니다. `None`은 자동 생성된 id를 사용한다는 뜻입니다.

        버전 8.4에 추가: [pytest.HIDDEN_PARAM](#hidden-param)은 매개변수 집합을 테스트 이름에서 숨긴다는 의미입니다. 테스트 이름은 고유해야 하므로 최대 한 번만 사용할 수 있습니다.

        호출 가능 객체이면 `argvalues`의 각 항목에 대해 호출되며, 반환값은 전체 집합에 대해 자동 생성되는 id의 일부로 사용됩니다(각 부분은 대시(“-“)로 연결됩니다). 날짜 같은 특정 항목에 더 구체적인 id를 제공할 때 유용합니다. `None`을 반환하면 자동 생성된 id를 사용합니다.

        id를 제공하지 않으면 argvalues에서 자동으로 생성됩니다.
      - **scope** ([*Literal*](../../python/library/typing.md#typing.Literal "(python에서)")*[**'session'**,* *'package'**,* *'module'**,* *'class'**,* *'function'**]* *|* *None*) – 지정하면 매개변수의 스코프를 나타냅니다. 스코프는 매개변수 인스턴스별로 테스트를 그룹화하는 데 사용됩니다. 또한 픽스처 함수에 정의된 스코프를 재정의하므로, 테스트 컨텍스트나 설정을 사용해 동적 스코프를 설정할 수 있습니다.

    버전 9.1에서 변경: 이제 `indirect`, `ids`, `scope`는 키워드 전용입니다.

### Parser

**final class Parser**
  명령줄 인수와 설정 파일 값의 파서입니다.

  **변수:**
    **extra_info** – 명령줄 인수를 처리하는 중 오류가 발생했을 때 표시할 일반 param -> value 딕셔너리입니다.

  **getgroup(*name*, *description=''*, *after=None*)**
    이름이 있는 옵션 Group을 가져옵니다(없으면 만듭니다).

    **매개변수:**
      - **name** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – 옵션 그룹의 이름입니다.
      - **description** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – –help 출력에 사용할 긴 설명입니다.
      - **after** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)") *|* *None*) – 다른 그룹의 이름으로, –help 출력의 순서를 정하는 데 사용합니다.

    **반환:**
      옵션 그룹입니다.

    **반환 형식:**
      [*OptionGroup*](#pytest.OptionGroup "_pytest.config.argparsing.OptionGroup")

    반환된 그룹 객체에는 [`parser.addoption`](#pytest.Parser.addoption "pytest.Parser.addoption")과 시그니처가 같은 `addoption` 메서드가 있지만, 옵션은 `pytest --help` 출력의 해당 그룹에 표시됩니다.

  **addoption(opts*, *attrs*)**
    명령줄 옵션을 등록합니다.

    **매개변수:**
      - **opts** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – 옵션 이름으로, 짧은 옵션이나 긴 옵션일 수 있습니다.
      - **attrs** ([*Any*](../../python/library/typing.md#typing.Any "(python에서)")) – argparse 라이브러리의 [`add_argument()`](../../python/library/argparse.md#argparse.ArgumentParser.add_argument "(python에서)") 함수가 받는 것과 같은 속성입니다.

    명령줄 파싱 후 옵션은 pytest config 객체에서 `config.option.NAME`으로 사용할 수 있습니다. `NAME`은 보통 `dest` 속성을 전달해 설정합니다. 예: `addoption("--long", dest="NAME", ...)`.

  **parse_known_args(*args*, *namespace=None*)**
    이 시점에 알려진 인수를 파싱합니다.

    **반환:**
      argparse 네임스페이스 객체입니다.

    **반환 형식:**
      [*Namespace*](../../python/library/argparse.md#argparse.Namespace "(python에서)")

  **parse_known_and_unknown_args(*args*, *namespace=None*)**
    이 시점에 알려진 인수를 파싱하고, 남은 알 수 없는 플래그 인수도 반환합니다.

    **반환:**
      알려진 인수의 argparse 네임스페이스 객체와 알 수 없는 플래그 인수의 리스트를 담은 튜플입니다.

    **반환 형식:**
      [tuple](../../python/builtins/stdtypes.md#tuple "(python에서)")[[*Namespace*](../../python/library/argparse.md#argparse.Namespace "(python에서)"), [list](#pytest.WarningsRecorder.list "pytest.WarningsRecorder.list")[[str](../../python/builtins/stdtypes.md#str "(python에서)")]]

  **addini(*name*, *help*, *type=None*, *default=NotSetType.token*, *, *aliases=()*)**
    설정 파일 옵션을 등록합니다.

    **매개변수:**
      - **name** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – 설정의 이름입니다.
      - **type** (*_IniTypeArg*) –

        설정의 타입입니다. 다음 중 하나일 수 있습니다.

        > - `string`: 문자열
        > - `bool`: 불리언
        > - `args`: 셸에서처럼 구분된 문자열의 리스트
        > - `linelist`: 줄바꿈으로 구분된 문자열의 리스트
        > - `paths`: 셸에서처럼 구분된 [`pathlib.Path`](../../python/library/pathlib.md#pathlib.Path "(python에서)")의 리스트
        > - `pathlist`: 셸에서처럼 구분된 `py.path`의 리스트
        > - `int`: 정수
        > - `float`: 부동소수점 수
        >
        > 버전 8.4에 추가: `float`와 `int` 타입.

        스칼라 타입에서는 문자열 태그 대신 일반 Python 타입인 `str`, `bool`, `int`, `float`을 전달할 수 있습니다(예: `type=int`). 이 타입들의 유니언은 구성원 중 어느 것의 값이든 받습니다(예: `int | str`). TOML 설정 파일에서는 값이 구성원 타입 중 어느 것이든 될 수 있으며, 문자열 기반 형식(INI 파일, `-o` 재정의)은 값을 받아들이는 첫 번째 구성원으로 변환합니다.

        문자열의 `Literal` 타입은 값을 주어진 선택지로 제한하며(예: `Literal["auto", "long", "short"]`), 유니언의 구성원이 될 수도 있습니다(예: `int | Literal["auto"]`). 선택지에는 명확한 암묵적 기본값이 없으므로 명시적인 `default`를 전달해야 합니다.

        버전 9.2에 추가: `int`, `int | str`, 문자열의 `Literal` 같은 타입 표현식 전달.

        `paths`와 `pathlist` 타입은 설정 파일을 기준으로 한 상대 경로로 간주됩니다. 설정 파일이 정의되지 않은 상태로 실행되는 경우에는 현재 작업 디렉터리를 기준으로 한 상대 경로로 간주됩니다(예: `--override-ini` 사용 시).

        버전 7.0에 추가: `paths` 변수 타입.

        버전 8.1에 추가: 설정 파일이 없을 때 현재 작업 디렉터리를 사용해 `paths`와 `pathlist`를 해석합니다.

        `None`이거나 전달하지 않으면 기본값은 `string`입니다.
      - **default** (*Any*) – 설정 파일 옵션이 없는데 조회했을 때의 기본값입니다.
      - **aliases** (*Sequence**[*[*str*](../../python/builtins/stdtypes.md#str "(python에서)")*]*) –

        이 옵션을 참조할 수 있는 추가 이름입니다. 별칭은 정식 이름으로 해석됩니다.

        버전 9.0에 추가: `aliases` 매개변수.

    설정 키의 값은 [`config.getini(name)`](#pytest.Config.getini "pytest.Config.getini") 호출로 가져올 수 있습니다.

### OptionGroup

**class OptionGroup**
  자체 섹션에 표시되는 옵션 그룹입니다.

  **addoption(opts*, *attrs*)**
    이 그룹에 옵션을 추가합니다.

    긴 옵션의 축약 버전을 지정하면 도움말에서는 숨겨집니다. `addoption('--twowords', '--two-words')`를 사용하면 도움말에는 `--two-words`만 표시되지만, `--twowords`도 받아들여지며 **또한** 자동 대상은 `args.twowords`에 있습니다.

    **매개변수:**
      - **opts** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)")) – 옵션 이름으로, 짧은 옵션이나 긴 옵션일 수 있습니다. 소문자 짧은 옵션(예: `-x`)은 예약되어 있습니다.
      - **attrs** ([*Any*](../../python/library/typing.md#typing.Any "(python에서)")) – argparse 라이브러리의 [`add_argument()`](../../python/library/argparse.md#argparse.ArgumentParser.add_argument "(python에서)") 함수가 받는 것과 같은 속성입니다.

### ParameterSet

**class ParameterSet**
  [`pytest.param()`](#pytest.param "pytest.param")의 반환 타입입니다.

  매개변수 집합에 대한 값의 집합으로, 연관된 마크와 집합의 선택적 ID를 함께 가집니다.

  버전 9.2에 추가.

### PytestPluginManager

**final class PytestPluginManager**
  기반 클래스: `PluginManager`

  pytest에 특화된 기능을 추가한 [`pluggy.PluginManager`](https://pluggy.readthedocs.io/en/stable/api_reference.html#pluggy.PluginManager "(pluggy에서)")입니다:

  - 명령줄, `PYTEST_PLUGINS` 환경 변수, 로드 중인 플러그인에서 발견된 `pytest_plugins` 전역 변수에서 플러그인을 로드합니다.
  - 시작 중에 `conftest.py`를 로드합니다.

  **skipped_plugins: [list](#pytest.WarningsRecorder.list "pytest.WarningsRecorder.list")[[tuple](../../python/builtins/stdtypes.md#tuple "(python에서)")[[str](../../python/builtins/stdtypes.md#str "(python에서)"), [str](../../python/builtins/stdtypes.md#str "(python에서)")]]**

  **rewrite_hook: RewriteHook**

  **register(*plugin*, *name=None*)**
    플러그인을 등록하고 이름을 반환합니다.

    **매개변수:**
      **name** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)") *|* *None*) – 플러그인을 등록할 이름입니다. 지정하지 않으면 [`get_canonical_name()`](#pytest.PytestPluginManager.get_canonical_name "pytest.PytestPluginManager.get_canonical_name")을 사용해 이름을 생성합니다.

    **반환:**
      플러그인 이름입니다. 이름의 등록이 차단되어 있으면 `None`을 반환합니다.

    **반환 형식:**
      [str](../../python/builtins/stdtypes.md#str "(python에서)") | None

    플러그인이 이미 등록되어 있으면 [`ValueError`](../../python/builtins/exceptions.md#ValueError "(python에서)")를 발생시킵니다.

  **getplugin(*name*)**

  **hasplugin(*name*)**
    주어진 이름의 플러그인이 등록되어 있는지 반환합니다.

  **import_plugin(*modname*, *consider_entry_points=False*)**
    `modname`으로 플러그인을 임포트합니다.

    `consider_entry_points`가 True이면 플러그인을 찾을 때 엔트리 포인트 이름도 고려합니다.

  **add_hookcall_monitoring(*before*, *after*)**
    모든 훅에 대해 호출 전/후 추적 함수를 추가합니다.

    호출하면 추가한 추적기를 제거하는 undo 함수를 반환합니다.

    `before(hook_name, hook_impls, kwargs)`는 모든 훅 호출 전에 호출되며, hookcaller 인스턴스, HookImpl 인스턴스의 리스트, 훅 호출의 키워드 인수를 받습니다.

    `after(outcome, hook_name, hook_impls, kwargs)`는 `before`와 같은 인수를 받으며, 전체 훅 호출의 결과를 나타내는 [`Result`](https://pluggy.readthedocs.io/en/stable/api_reference.html#pluggy.Result "(pluggy에서)") 객체도 받습니다.

  **add_hookspecs(*module_or_class*)**
    주어진 `module_or_class`에 정의된 새 훅 명세를 추가합니다.

    함수는 일치하는 `HookspecMarker`로 데코레이트되어 있으면 훅 명세로 인식됩니다.

  **check_pending()**
    훅 명세에 대해 검증되지 않은 모든 훅이 선택적인지 확인하고, 그렇지 않으면 `PluginValidationError`를 발생시킵니다.

  **enable_tracing()**
    훅 호출의 추적을 활성화합니다.

    호출하면 추가한 추적을 제거하는 undo 함수를 반환합니다.

  **get_canonical_name(*plugin*)**
    플러그인 객체의 정식 이름을 반환합니다.

    플러그인은 [`register(plugin, name)`](#pytest.PytestPluginManager.register "pytest.PytestPluginManager.register")의 호출자가 지정한 다른 이름으로 등록되어 있을 수 있습니다. 등록된 플러그인의 이름을 얻으려면 대신 [`get_name(plugin)`](#pytest.PytestPluginManager.get_name "pytest.PytestPluginManager.get_name")을 사용하세요.

  **get_hookcallers(*plugin*)**
    지정한 플러그인의 모든 훅 호출자를 가져옵니다.

    **반환:**
      훅 호출자들입니다. `plugin`이 이 플러그인 관리자에 등록되어 있지 않으면 `None`입니다.

    **반환 형식:**
      [list](#pytest.WarningsRecorder.list "pytest.WarningsRecorder.list")[*HookCaller*] | None

  **get_name(*plugin*)**
    플러그인이 등록된 이름을 반환하며, 등록되어 있지 않으면 `None`을 반환합니다.

  **get_plugin(*name*)**
    주어진 이름으로 등록된 플러그인이 있으면 반환합니다.

  **get_plugins()**
    등록된 모든 플러그인 객체의 집합을 반환합니다.

  **has_plugin(*name*)**
    주어진 이름의 플러그인이 등록되어 있는지 반환합니다.

  **is_blocked(*name*)**
    주어진 플러그인 이름이 차단되어 있는지 반환합니다.

  **is_registered(*plugin*)**
    플러그인이 이미 등록되어 있는지 반환합니다.

  **list_name_plugin()**
    등록된 모든 플러그인의 (name, plugin) 쌍 리스트를 반환합니다.

  **list_plugin_distinfo()**
    setuptools로 등록된 모든 플러그인의 (plugin, distinfo) 쌍 리스트를 반환합니다.

    참고

    distinfo 객체는 레거시 pkg_resources API와의 하위 호환성을 위해 `DistFacade`로 감싸져 있습니다. 원시 [`importlib.metadata.Distribution`](../../python/library/importlib.metadata.md#importlib.metadata.Distribution "(python에서)") 객체를 얻으려면 [`list_plugin_distributions()`](#pytest.PytestPluginManager.list_plugin_distributions "pytest.PytestPluginManager.list_plugin_distributions")를 사용하는 것이 좋습니다.

  **list_plugin_distributions()**
    엔트리 포인트를 통해 로드된 모든 플러그인의 (plugin, distribution) 쌍 리스트를 반환합니다.

    버전 1.7에 추가.

  **set_blocked(*name*)**
    주어진 이름의 등록을 차단하고, 이미 등록되어 있으면 등록을 해제합니다.

  **subset_hook_caller(*name*, *remove_plugins*)**
    이름이 지정된 훅에 대한 프록시 [`HookCaller`](https://pluggy.readthedocs.io/en/stable/api_reference.html#pluggy.HookCaller "(pluggy에서)")를 반환합니다. 이 프록시는 remove_plugins에 있는 것을 제외한 모든 등록된 플러그인을 호출합니다.

  **unblock(*name*)**
    이름의 차단을 해제합니다.

    이름이 실제로 차단되어 있었는지 반환합니다.

  **unregister(*plugin=None*, *name=None*)**
    플러그인과 그 모든 훅 구현의 등록을 해제합니다.

    플러그인은 플러그인 객체나 플러그인 이름으로 지정할 수 있습니다. 둘 다 지정하면 서로 일치해야 합니다.

    등록이 해제된 플러그인을 반환하며, 찾을 수 없으면 `None`을 반환합니다.

  **project_name**
    프로젝트 이름입니다.

  **hook**
    등록된 모든 플러그인의 훅을 호출하는 데 사용하는 “훅 릴레이”입니다. [Calling hooks](https://pluggy.readthedocs.io/en/stable/index.html#calling "(pluggy에서)")을 참고하세요.

  **trace**
    추적 진입점입니다. [Built-in tracing](https://pluggy.readthedocs.io/en/stable/index.html#tracing "(pluggy에서)")을 참고하세요.

### RaisesExc

**final class RaisesExc**
  버전 8.4에 추가.

  [`pytest.raises()`](#pytest.raises "pytest.raises")를 호출할 때 생성되는 클래스이지만, 하위 예외에 대한 요구 사항을 지정하고 싶을 때 [`RaisesGroup`](#pytest.RaisesGroup "pytest.RaisesGroup")과 함께 헬퍼 클래스로 직접 사용할 수도 있습니다.

  [`RaisesGroup`](#pytest.RaisesGroup "pytest.RaisesGroup")은 `type[BaseException]`을 받으므로 타입만 지정하려는 경우에는 이 클래스가 필요하지 않습니다.

  **매개변수:**
    - **expected_exception** ([*type*](#pytest.ExceptionInfo.type "pytest.ExceptionInfo.type")*[*[*BaseException*](../../python/builtins/exceptions.md#BaseException "(python에서)")*]* *|* [*tuple*](../../python/builtins/stdtypes.md#tuple "(python에서)")*[*[*type*](#pytest.ExceptionInfo.type "pytest.ExceptionInfo.type")*[*[*BaseException*](../../python/builtins/exceptions.md#BaseException "(python에서)")*]**]* *|* *None*) –

      기대하는 타입 또는 가능한 여러 타입 중 하나입니다. `match`나 `check`만 사용하려면 `None`일 수 있습니다.

      타입은 [`isinstance()`](../../python/builtins/functions.md#isinstance "(python에서)")로 검사하며 정확히 일치할 필요는 없습니다. 정확한 일치를 원하면 `check` 매개변수를 사용할 수 있습니다.
    - **match** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)") *|* *Pattern**[*[*str*](../../python/builtins/stdtypes.md#str "(python에서)")*]*) – 일치시킬 정규식입니다.
    - **check** (*Callable**[**[*[*BaseException*](../../python/builtins/exceptions.md#BaseException "(python에서)")*]**,* [*bool*](../../python/builtins/functions.md#bool "(python에서)")*]*) – 지정하면, 타입과 (지정된 경우) match 정규식을 검사한 뒤 예외를 매개변수로 받아 호출되는 호출 가능 객체입니다. `True`를 반환하면 일치하는 것으로 보고, 그렇지 않으면 일치하지 않는 것으로 봅니다.

  [`RaisesExc.matches()`](#pytest.RaisesExc.matches "pytest.RaisesExc.matches")를 단독으로 사용해 개별 예외를 검사할 수도 있습니다.

  예:

  ```python
  with RaisesGroup(RaisesExc(ValueError, match="string"))
      ...
  with RaisesGroup(RaisesExc(check=lambda x: x.args == (3, "hello"))):
      ...
  with RaisesGroup(RaisesExc(check=lambda x: type(x) is ValueError)):
      ...
  ```

  **fail_reason**
    [`matches()`](#pytest.RaisesExc.matches "pytest.RaisesExc.matches")를 호출한 뒤 설정되며, 일치하지 않은 이유를 사람이 읽을 수 있는 형태로 제공합니다. 컨텍스트 관리자로 사용하면 이 문자열이 테스트 실패 이유로 출력됩니다.

  **matches(*exception*)**
    예외가 이 [`RaisesExc`](#pytest.RaisesExc "pytest.RaisesExc")의 요구 사항과 일치하는지 검사합니다. 실패하면 [`RaisesExc.fail_reason`](#pytest.RaisesExc.fail_reason "pytest.RaisesExc.fail_reason")이 설정됩니다.

    예:

    ```python
    assert RaisesExc(ValueError).matches(my_exception):
    # is equivalent to
    assert isinstance(my_exception, ValueError)

    # this can be useful when checking e.g. the ``__cause__`` of an exception.
    with pytest.raises(ValueError) as excinfo:
        ...
    assert RaisesExc(SyntaxError, match="foo").matches(excinfo.value.__cause__)
    # above line is equivalent to
    assert isinstance(excinfo.value.__cause__, SyntaxError)
    assert re.search("foo", str(excinfo.value.__cause__)
    ```

### RaisesGroup

**튜토리얼**: [기대하는 예외 그룹 검증](../how-to/assert.md#assert-matching-exception-groups)

**final class RaisesGroup**
  버전 8.4에 추가.

  기대하는 [`ExceptionGroup`](../../python/builtins/exceptions.md#ExceptionGroup "(python에서)")을 검사하는 컨텍스트 관리자입니다. [`pytest.raises()`](#pytest.raises "pytest.raises")와 비슷하게 동작하지만 [`ExceptionGroup`](../../python/builtins/exceptions.md#ExceptionGroup "(python에서)")의 구조를 지정할 수 있습니다. [`ExceptionInfo.group_contains()`](#pytest.ExceptionInfo.group_contains "pytest.ExceptionInfo.group_contains")도 예외 그룹을 처리하려고 하지만, 예기치 않은 예외가 *없었는지* 확인하는 데는 매우 부적합합니다.

  예외를 잡는 동작은 [except*](../../python/reference/compound_stmts.md#except-star "(python에서)")와 다르며, 기본적으로 구조에 훨씬 더 엄격합니다. 단일 예외를 기대할 때 `allow_unwrapped=True`와 `flatten_subgroups=True`를 사용하면 [except*](../../python/reference/compound_stmts.md#except-star "(python에서)")와 완전히 같게 일치시킬 수 있습니다.

  **매개변수:**
    - **args** –

      이 예외에 들어 있는 예외를 지정하는, 임의 개수의 예외 타입, [`RaisesGroup`](#pytest.RaisesGroup "pytest.RaisesGroup"), [`RaisesExc`](#pytest.RaisesExc "pytest.RaisesExc")입니다. 지정한 모든 예외가 발생한 그룹에 있어야 하며, *그 외의 예외는 없어야 합니다*.

      예외의 개수가 가변적일 것으로 예상된다면 [`pytest.raises(ExceptionGroup)`](#pytest.raises "pytest.raises")를 사용하고 들어 있는 예외를 직접 검사해야 합니다. [`RaisesExc.matches()`](#pytest.RaisesExc.matches "pytest.RaisesExc.matches")를 활용하는 것을 고려하세요.

      예외의 순서는 고려하지 않으므로 `RaisesGroup(ValueError, TypeError)`는 `RaisesGroup(TypeError, ValueError)`와 같습니다.
    - **match** ([*str*](../../python/builtins/stdtypes.md#str "(python에서)") *|* [*re.Pattern*](../../python/library/re.md#re.Pattern "(python에서)")*[*[*str*](../../python/builtins/stdtypes.md#str "(python에서)")*]* *|* *None*) –

      지정하면, 정규식을 담은 문자열 또는 정규식 객체로서 예외 그룹의 문자열 표현과 [**PEP 678**](https://peps.python.org/pep-0678/) `__notes__`를 대상으로 [`re.search()`](../../python/library/re.md#re.search "(python에서)")를 사용해 검사합니다.

      [특수 문자](../../python/library/re.md#re-syntax "(python에서)")가 들어 있을 수 있는 리터럴 문자열을 일치시키려면 먼저 [`re.escape()`](../../python/library/re.md#re.escape "(python에서)")으로 패턴을 이스케이프할 수 있습니다.

      일치 여부를 확인하기 전에 `repr`에서 “ (5 subgroups)”가 제거됩니다.
    - **check** (*Callable**[**[**E**]**,* [*bool*](../../python/builtins/functions.md#bool "(python에서)")*]*) – 지정하면, 기대한 예외가 성공적으로 일치한 뒤 그룹을 매개변수로 받아 호출되는 호출 가능 객체입니다. `True`를 반환하면 일치하는 것으로 보고, 그렇지 않으면 일치하지 않는 것으로 봅니다.
    - **allow_unwrapped** ([*bool*](../../python/builtins/functions.md#bool "(python에서)")) –

      단일 예외나 [`RaisesExc`](#pytest.RaisesExc "pytest.RaisesExc")를 기대할 때, 예외가 예외 그룹 안에 있지 않아도 일치합니다.

      `match`나 `check`와 함께 사용하거나 여러 예외를 기대하면서 사용하면 오류가 발생합니다.
    - **flatten_subgroups** ([*bool*](../../python/builtins/functions.md#bool "(python에서)")) – 일치 여부를 확인하기 전에, 발생한 예외 그룹 안의 모든 그룹을 “평탄화”해 중첩된 그룹 안의 모든 예외를 추출합니다. 이 옵션이 없으면 [`RaisesGroup`](#pytest.RaisesGroup "pytest.RaisesGroup")을 기대하는 매개변수로 전달해 중첩 구조를 완전히 지정해야 합니다.

  예:

  ```python
  with RaisesGroup(ValueError):
      raise ExceptionGroup("", (ValueError(),))
  # match
  with RaisesGroup(
      ValueError,
      ValueError,
      RaisesExc(TypeError, match="^expected int$"),
      match="^my group$",
  ):
      raise ExceptionGroup(
          "my group",
          [
              ValueError(),
              TypeError("expected int"),
              ValueError(),
          ],
      )
  # check
  with RaisesGroup(
      KeyboardInterrupt,
      match="^hello$",
      check=lambda x: isinstance(x.__cause__, ValueError),
  ):
      raise BaseExceptionGroup("hello", [KeyboardInterrupt()]) from ValueError
  # nested groups
  with RaisesGroup(RaisesGroup(ValueError)):
      raise ExceptionGroup("", (ExceptionGroup("", (ValueError(),)),))

  # flatten_subgroups
  with RaisesGroup(ValueError, flatten_subgroups=True):
      raise ExceptionGroup("", (ExceptionGroup("", (ValueError(),)),))

  # allow_unwrapped
  with RaisesGroup(ValueError, allow_unwrapped=True):
      raise ValueError
  ```

  [`RaisesGroup.matches()`](#pytest.RaisesGroup.matches "pytest.RaisesGroup.matches")를 직접 사용해 독립적인 예외 그룹을 검사할 수도 있습니다.

  일치 알고리즘은 탐욕적이므로 다음과 같은 경우 실패할 수 있습니다:

  ```python
  with RaisesGroup(ValueError, RaisesExc(ValueError, match="hello")):
      raise ExceptionGroup("", (ValueError("hello"), ValueError("goodbye")))
  ```

  일반적으로 그룹 안의 예외 순서를 고려하지 않는데도 그렇습니다. 이를 피하려면 첫 번째 [`ValueError`](../../python/builtins/exceptions.md#ValueError "(python에서)")도 [`RaisesExc`](#pytest.RaisesExc "pytest.RaisesExc")로 지정해야 합니다.

  참고

  발생한 예외가 기대한 예외와 일치하지 않으면 그 이유를 설명하는 자세한 오류 메시지가 표시됩니다. 설정된 경우 `repr(check)`도 포함되는데, Python에서는 메모리 위치 등을 표시해 지나치게 장황할 수 있습니다.

  `hypothesis` 라이브러리가 설치되어 있고 (예: `conftest.py`에서) 임포트되어 있으면, 더 짧고 읽기 쉬운 repr을 제공하도록 이 출력을 몽키패치합니다.

  **fail_reason**
    [`matches()`](#pytest.RaisesGroup.matches "pytest.RaisesGroup.matches")를 호출한 뒤 설정되며, 일치하지 않은 이유를 사람이 읽을 수 있는 형태로 제공합니다. 컨텍스트 관리자로 사용하면 이 문자열이 테스트 실패 이유로 출력됩니다.

  **matches(*exception: [BaseException](../../python/builtins/exceptions.md#BaseException "(python에서)") | [None](../../python/builtins/constants.md#None "(python에서)")*) → TypeGuard[[ExceptionGroup](../../python/builtins/exceptions.md#ExceptionGroup "(python에서)")[ExcT_1]]**

  **matches(*exception: [BaseException](../../python/builtins/exceptions.md#BaseException "(python에서)") | [None](../../python/builtins/constants.md#None "(python에서)")*) → TypeGuard[[BaseExceptionGroup](../../python/builtins/exceptions.md#BaseExceptionGroup "(python에서)")[BaseExcT_1]]**
    예외가 이 RaisesGroup의 요구 사항과 일치하는지 검사합니다. 실패하면 `RaisesGroup.fail_reason`이 설정됩니다.

    예:

    ```python
    with pytest.raises(TypeError) as excinfo:
        ...
    assert RaisesGroup(ValueError).matches(excinfo.value.__cause__)
    # the above line is equivalent to
    myexc = excinfo.value.__cause
    assert isinstance(myexc, BaseExceptionGroup)
    assert len(myexc.exceptions) == 1
    assert isinstance(myexc.exceptions[0], ValueError)
    ```

### TerminalReporter

**final class TerminalReporter(*config*, *file=None*)**
  **wrap_write(*content*, *, *flush=False*, *margin=8*, *line_sep='\n'*, *markup*)**
    진행 정보를 위한 여백을 두고 메시지를 줄바꿈합니다.

  **rewrite(*line*, *markup*)**
    터미널 커서를 줄의 처음으로 되돌리고 주어진 줄을 씁니다.

    **매개변수:**
      **erase** – True이면 이전 줄이 제대로 지워지도록 터미널 전체 너비까지 공백도 추가합니다.

    나머지 키워드 인수는 마크업 지시입니다.

  **build_summary_stats_line()**
    마지막 요약 통계 줄에 사용되는 부분을 구성합니다.

    요약 통계 줄은 마지막에 표시되는 “=== 12 passed, 2 errors in Xs===” 줄입니다.

    이 함수는 그 줄의 텍스트를 구성하는 “부분”의 리스트를 만듭니다. 위 예에서는 다음과 같습니다:

    ```python
    [
        ("12 passed", {"green": True}),
        ("2 errors", {"red": True}
    ]
    ```

    각 줄의 마지막 딕셔너리는 TerminalWriter가 출력에 색을 입히는 데 사용하는 “마크업 딕셔너리”입니다.

    줄의 최종 색상도 이 함수가 결정하며, 반환되는 튜플의 두 번째 요소입니다.

### TestReport

**class TestReport**
  기반 클래스: `BaseReport`

  기본 테스트 보고서 객체입니다(setup과 teardown 호출이 실패한 경우에도 사용됩니다).

  보고서에는 임의의 추가 속성이 있을 수 있습니다.

  **property id: NodeId**
    `nodeid`의 구조화된(문자열이 아닌) 형태입니다.

  **location: [tuple](../../python/builtins/stdtypes.md#tuple "(python에서)")[[str](../../python/builtins/stdtypes.md#str "(python에서)"), [int](../../python/builtins/functions.md#int "(python에서)") | [None](../../python/builtins/constants.md#None "(python에서)"), [str](../../python/builtins/stdtypes.md#str "(python에서)")]**
    테스트 항목의 실제 위치를 나타내는 (filesystempath, lineno, domaininfo) 튜플입니다. 예를 들어 메서드가 다른 모듈에서 상속된 경우 수집된 위치와 다를 수 있습니다. filesystempath는 `config.rootdir`를 기준으로 한 상대 경로일 수 있습니다. 줄 번호는 0부터 시작합니다.

  **keywords: [Mapping](../../python/library/collections.abc.md#collections.abc.Mapping "(python에서)")[[str](../../python/builtins/stdtypes.md#str "(python에서)"), [Literal](../../python/library/typing.md#typing.Literal "(python에서)")[1]]**
    항목의 [`Node.keywords`](#pytest.nodes.Node.keywords "_pytest.nodes.Node.keywords")에 있는 이름으로, 각각 `1`에 매핑됩니다. 이름만 보고서에 남고 노드 키워드의 값은 전달되지 않습니다.

  **outcome: [Literal](../../python/library/typing.md#typing.Literal "(python에서)")['passed', 'failed', 'skipped']**
    테스트 결과로, 항상 “passed”, “failed”, “skipped” 중 하나입니다.

  **longrepr: [ExceptionInfo](#pytest.ExceptionInfo "_pytest._code.code.ExceptionInfo")[[BaseException](../../python/builtins/exceptions.md#BaseException "(python에서)")] | [tuple](../../python/builtins/stdtypes.md#tuple "(python에서)")[[str](../../python/builtins/stdtypes.md#str "(python에서)"), [int](../../python/builtins/functions.md#int "(python에서)"), [str](../../python/builtins/stdtypes.md#str "(python에서)")] | [str](../../python/builtins/stdtypes.md#str "(python에서)") | TerminalRepr | [None](../../python/builtins/constants.md#None "(python에서)")**
    None 또는 실패 표현입니다.

  **when: [Literal](../../python/library/typing.md#typing.Literal "(python에서)")['setup', 'call', 'teardown']**
    runtest 단계를 나타내며 ‘setup’, ‘call’, ‘teardown’ 중 하나입니다.

  **user_properties**
    테스트의 사용자 정의 속성을 담은 (name, value) 튜플의 리스트입니다.

  **sections: [list](#pytest.WarningsRecorder.list "pytest.WarningsRecorder.list")[[tuple](../../python/builtins/stdtypes.md#tuple "(python에서)")[[str](../../python/builtins/stdtypes.md#str "(python에서)"), [str](../../python/builtins/stdtypes.md#str "(python에서)")]]**
    테스트 보고서의 추가 정보를 담은 str `(heading, content)` 튜플입니다. pytest가 `stdout`, `stderr`, 가로챈 로깅 이벤트에서 캡처한 텍스트를 추가하는 데 사용합니다. 다른 플러그인이 보고서에 임의의 정보를 추가하는 데 사용할 수도 있습니다.

  **duration: [float](../../python/builtins/functions.md#float "(python에서)")**
    테스트만 실행하는 데 걸린 시간입니다.

  **start: [float](../../python/builtins/functions.md#float "(python에서)")**
    호출이 시작된 시스템 시간으로, 에포크 이후의 초입니다.

  **stop: [float](../../python/builtins/functions.md#float "(python에서)")**
    호출이 끝난 시스템 시간으로, 에포크 이후의 초입니다.

  **classmethod from_item_and_call(*item*, *call*)**
    표준 항목과 호출 정보로 TestReport를 만들고 채웁니다.

    **매개변수:**
      - **item** ([*Item*](#pytest.Item "pytest.Item")) – 항목입니다.
      - **call** ([*CallInfo*](#pytest.CallInfo "pytest.CallInfo")*[**None**]*) – 호출 정보입니다.

  **property caplog: [str](../../python/builtins/stdtypes.md#str "(python에서)")**
    로그 캡처가 활성화되어 있으면 캡처된 로그 줄을 반환합니다.

    버전 3.5에 추가.

  **property capstderr: [str](../../python/builtins/stdtypes.md#str "(python에서)")**
    캡처가 활성화되어 있으면 stderr에서 캡처된 텍스트를 반환합니다.

    버전 3.0에 추가.

  **property capstdout: [str](../../python/builtins/stdtypes.md#str "(python에서)")**
    캡처가 활성화되어 있으면 stdout에서 캡처된 텍스트를 반환합니다.

    버전 3.0에 추가.

  **property count_towards_summary: [bool](../../python/builtins/functions.md#bool "(python에서)")**
    **실험적** 테스트 세션이 끝날 때 표시되는 합계(“1 passed, 1 failure, etc”)에 이 보고서를 포함할지 여부입니다.

    참고

    이 함수는 **실험적**인 것으로 간주되므로 패치 릴리스에서도 변경될 수 있다는 점에 주의하세요.

  **property failed: [bool](../../python/builtins/functions.md#bool "(python에서)")**
    결과가 실패인지 여부입니다.

  **property fspath: [str](../../python/builtins/stdtypes.md#str "(python에서)")**
    보고된 노드의 경로 부분을 나타내는 문자열입니다.

  **property head_line: [str](../../python/builtins/stdtypes.md#str "(python에서)") | [None](../../python/builtins/constants.md#None "(python에서)")**
    **실험적** 이 보고서의 longrepr 출력과 함께 표시되는 머리 줄입니다. 주로 실패 시 트레이스백을 표현할 때 나타납니다:

    ```python
    ________ Test.foo ________
    ```

    위 예에서 head_line은 “Test.foo”입니다.

    참고

    이 함수는 **실험적**인 것으로 간주되므로 패치 릴리스에서도 변경될 수 있다는 점에 주의하세요.

  **property longreprtext: [str](../../python/builtins/stdtypes.md#str "(python에서)")**
    `longrepr`의 전체 문자열 표현을 반환하는 읽기 전용 속성입니다.

    버전 3.0에 추가.

  **property passed: [bool](../../python/builtins/functions.md#bool "(python에서)")**
    결과가 통과인지 여부입니다.

  **property skipped: [bool](../../python/builtins/functions.md#bool "(python에서)")**
    결과가 건너뜀인지 여부입니다.

### TestShortLogReport

**class TestShortLogReport**
  테스트 상태의 결과 범주, 짧은 글자, 상세 단어를 저장하는 데 사용합니다. 예: `"rerun", "R", ("RERUN", {"yellow": True})`.

  **변수:**
    - **category** – 결과의 분류입니다. 예를 들어 `“passed”`, `“skipped”`, `“error”` 또는 빈 문자열입니다.
    - **letter** – 테스트가 진행되는 동안 표시되는 짧은 글자입니다. 예를 들어 `"."`, `"s"`, `"E"` 또는 빈 문자열입니다.
    - **word** – 상세 모드에서 테스트가 진행되는 동안 표시되는 상세 단어입니다. 예를 들어 `"PASSED"`, `"SKIPPED"`, `"ERROR"` 또는 빈 문자열입니다.

  **category: [str](../../python/builtins/stdtypes.md#str "(python에서)")**
    0번 필드의 별칭

  **letter: [str](../../python/builtins/stdtypes.md#str "(python에서)")**
    1번 필드의 별칭

  **word: [str](../../python/builtins/stdtypes.md#str "(python에서)") | [tuple](../../python/builtins/stdtypes.md#tuple "(python에서)")[[str](../../python/builtins/stdtypes.md#str "(python에서)"), [Mapping](../../python/library/collections.abc.md#collections.abc.Mapping "(python에서)")[[str](../../python/builtins/stdtypes.md#str "(python에서)"), [bool](../../python/builtins/functions.md#bool "(python에서)")]]**
    2번 필드의 별칭

### Result

[훅 래퍼](../how-to/writing_hook_functions.md#hookwrapper) 안에서 사용하는 결과 객체입니다. 자세한 내용은 [`pluggy 문서의 Result`](https://pluggy.readthedocs.io/en/stable/api_reference.html#pluggy.Result "(pluggy에서)")를 참고하세요.

### Stash

**class Stash**
  `Stash`는 타입 안전한 이종 가변 매핑으로, 키와 값의 타입을 `Stash`가 생성되는 곳과 별도로 정의할 수 있게 합니다.

  보통은 `Stash`가 있는 객체, 예를 들어 [`Config`](#pytest.Config "pytest.Config")나 [`Node`](#pytest.nodes.Node "_pytest.nodes.Node")를 받게 됩니다:

  ```python
  stash: Stash = some_object.stash
  ```

  모듈이나 플러그인이 이 `Stash`에 데이터를 저장하려면 (모듈 수준에서) 키에 사용할 [`StashKey`](#pytest.StashKey "pytest.StashKey")를 만듭니다:

  ```python
  # At the top-level of the module
  some_str_key = StashKey[str]()
  some_bool_key = StashKey[bool]()
  ```

  정보를 저장하려면:

  ```python
  # Value type must match the key.
  stash[some_str_key] = "value"
  stash[some_bool_key] = True
  ```

  정보를 가져오려면:

  ```python
  # The static type of some_str is str.
  some_str = stash[some_str_key]
  # The static type of some_bool is bool.
  some_bool = stash[some_bool_key]
  ```

  버전 7.0에 추가.

  **__setitem__(*key*, *value*)**
    키에 값을 설정합니다.

  **__getitem__(*key*)**
    키의 값을 가져옵니다.

    키가 이전에 설정되지 않았으면 `KeyError`를 발생시킵니다.

  **get(*key*, *default*)**
    키의 값을 가져오며, 키가 이전에 설정되지 않았으면 default를 반환합니다.

  **setdefault(*key*, *default*)**
    키가 이미 설정되어 있으면 그 값을 반환하고, 그렇지 않으면 키의 값을 default로 설정한 뒤 default를 반환합니다.

  **__delitem__(*key*)**
    키의 값을 삭제합니다.

    키가 이전에 설정되지 않았으면 `KeyError`를 발생시킵니다.

  **__contains__(*key*)**
    키가 설정되어 있는지 반환합니다.

  **__len__()**
    stash에 있는 항목의 수를 반환합니다.

**class StashKey**
  기반 클래스: [`Generic`](../../python/library/typing.md#typing.Generic "(python에서)")[`T`]

  `StashKey`는 [`Stash`](#pytest.Stash "pytest.Stash")의 키로 사용하는 객체입니다.

  `StashKey`는 키의 값 타입 `T`와 연관됩니다.

  `StashKey`는 고유하며 다른 키와 충돌할 수 없습니다.

  버전 7.0에 추가.

## 전역 변수

pytest는 테스트 모듈이나 `conftest.py` 파일에 정의된 일부 전역 변수를 특별하게 취급합니다.

**collect_ignore**

**튜토리얼**: [테스트 수집 사용자 지정하기](../example/pythoncollection.md#customizing-test-collection)

테스트 디렉터리나 모듈을 제외하기 위해 *conftest.py 파일*에 선언할 수 있습니다. 경로(`str`, [`pathlib.Path`](../../python/library/pathlib.md#pathlib.Path "(python에서)") 또는 임의의 [`os.PathLike`](../../python/library/os.md#os.PathLike "(python에서)"))의 리스트여야 합니다.

```python
collect_ignore = ["setup.py"]
```

**collect_ignore_glob**

**튜토리얼**: [테스트 수집 사용자 지정하기](../example/pythoncollection.md#customizing-test-collection)

Unix 셸 방식의 와일드카드로 테스트 디렉터리나 모듈을 제외하기 위해 *conftest.py 파일*에 선언할 수 있습니다. `list[str]`이어야 하며, `str`에는 glob 패턴을 사용할 수 있습니다.

```python
collect_ignore_glob = ["*_ignore.py"]
```

**pytest_plugins**

**튜토리얼**: [테스트 모듈이나 conftest 파일에서 플러그인 요구/로드하기](../how-to/plugins.md#available-installable-plugins)

추가 플러그인을 등록하기 위해 *테스트 모듈*과 *conftest.py 파일*의 **전역** 수준에 선언할 수 있습니다. `str` 또는 `Sequence[str]`일 수 있습니다. 각 항목은 임포트할 수 있는 모듈의 이름이거나 설치된 플러그인의 엔트리 포인트 이름일 수 있습니다.

```python
pytest_plugins = "myapp.testsupport.myplugin"
```

```python
pytest_plugins = ("myapp.testsupport.tools", "myapp.testsupport.regression")
```

버전 9.2에서 변경: 이제 임포트할 수 있는 모듈 이름 외에 설치된 플러그인의 엔트리 포인트 이름도 받습니다.

**pytestmark**

**튜토리얼**: [클래스나 모듈 전체 마크하기](../example/markers.md#scoped-marking)

모든 테스트 함수와 메서드에 하나 이상의 [마크](#marks-ref)를 적용하기 위해 *테스트 모듈*의 **전역** 수준에 선언할 수 있습니다. 단일 마크이거나 마크의 리스트(왼쪽에서 오른쪽 순서로 적용됨)일 수 있습니다.

```python
import pytest

pytestmark = pytest.mark.webtest
```

```python
import pytest

pytestmark = [pytest.mark.integration, pytest.mark.slow]
```

## 환경 변수

pytest의 동작을 변경하는 데 사용할 수 있는 환경 변수입니다.

**CI**
  비어 있지 않은 값으로 설정하면 pytest는 CI 프로세스에서 실행 중임을 인식합니다. [CI 파이프라인](../explanation/ci.md#ci-pipelines)도 참고하세요.

**BUILD_NUMBER**
  비어 있지 않은 값으로 설정하면 pytest는 CI 프로세스에서 실행 중임을 인식합니다. [`CI`](#envvar-CI)의 대안입니다. [CI 파이프라인](../explanation/ci.md#ci-pipelines)도 참고하세요.

**PYTEST_ADDOPTS**
  사용자가 지정한 명령줄 **앞에 추가될** 명령줄(py:mod:`shlex` 모듈로 파싱됨)을 담습니다. 자세한 내용은 [내장 설정 파일 옵션](customize.md#adding-default-options)을 참고하세요.

**PYTEST_VERSION**
  이 환경 변수는 pytest 세션이 시작될 때 정의되고 끝난 뒤 정의가 해제됩니다. `pytest.__version__`의 값을 담고 있으며, 무엇보다도 코드가 pytest 실행 안에서 실행 중인지 쉽게 확인하는 데 사용할 수 있습니다.

**PYTEST_CURRENT_TEST**
  사용자가 설정하기 위한 것이 아니라, 다른 프로세스가 검사할 수 있도록 pytest가 내부적으로 현재 테스트의 이름을 설정하는 변수입니다. 자세한 내용은 [PYTEST_CURRENT_TEST 환경 변수](../example/simple.md#pytest-current-test-env)를 참고하세요.

**PYTEST_DEBUG**
  설정하면 pytest가 추적과 디버그 정보를 출력합니다.

**PYTEST_DEBUG_TEMPROOT**
  [`tmp_path`](#std-fixture-tmp_path) 같은 픽스처가 만드는 임시 디렉터리의 루트입니다. [임시 디렉터리 위치와 보존](../how-to/tmp_path.md#temporary-directory-location-and-retention)에서 설명합니다.

**PYTEST_DISABLE_PLUGIN_AUTOLOAD**
  설정하면 [엔트리 포인트 패키징 메타데이터](https://packaging.python.org/en/latest/guides/creating-and-discovering-plugins.html "(packaging에서)")를 통한 플러그인 자동 로딩을 비활성화합니다. [`PYTEST_PLUGINS`](#envvar-PYTEST_PLUGINS)나 [`-p`](#cmdoption-p)로 명시적으로 지정한 플러그인만 로드됩니다. [–disable-plugin-autoload](../how-to/plugins.md#disable-plugin-autoload)도 참고하세요.

**PYTEST_PLUGINS**
  플러그인으로 로드해야 할 모듈 또는 플러그인 엔트리 포인트 이름을 쉼표로 구분한 목록을 담습니다:

  ```bash
  export PYTEST_PLUGINS=mymodule.plugin,xdist
  ```

  [`-p`](#cmdoption-p)도 참고하세요.

  버전 9.2에서 변경: 이제 임포트할 수 있는 모듈 이름 외에 설치된 플러그인의 엔트리 포인트 이름도 받습니다.

**PYTEST_THEME**
  코드 출력에 사용할 [pygments 스타일](https://pygments.org/docs/styles/)을 설정합니다.

**PYTEST_THEME_MODE**
  [`PYTEST_THEME`](#envvar-PYTEST_THEME)을 *dark* 또는 *light*로 설정합니다.

**PY_COLORS**
  `1`로 설정하면 pytest가 터미널 출력에 색을 사용합니다. `0`으로 설정하면 색을 사용하지 않습니다. `PY_COLORS`는 `NO_COLOR`와 `FORCE_COLOR`보다 우선합니다.

**NO_COLOR**
  (값과 관계없이) 비어 있지 않은 문자열로 설정하면 pytest가 터미널 출력에 색을 사용하지 않습니다. `PY_COLORS`는 `NO_COLOR`보다, `NO_COLOR`는 `FORCE_COLOR`보다 우선합니다. 이 커뮤니티 표준을 지원하는 다른 라이브러리는 [no-color.org](https://no-color.org/)를 참고하세요.

**FORCE_COLOR**
  (값과 관계없이) 비어 있지 않은 문자열로 설정하면 pytest가 터미널 출력에 색을 사용합니다. `PY_COLORS`와 `NO_COLOR`가 `FORCE_COLOR`보다 우선합니다.

## 예외

**exception UsageError**
  기반 클래스: [`Exception`](../../python/builtins/exceptions.md#Exception "(python에서)")

  pytest의 사용이나 호출에 오류가 있습니다.

**final exception FixtureLookupError**
  기반 클래스: [`LookupError`](../../python/builtins/exceptions.md#LookupError "(python에서)")

  요청한 픽스처를 반환할 수 없습니다(없거나 유효하지 않음).

## 경고

잘못된 사용이나 사용 중단된 기능 같은 일부 상황에서 생성되는 사용자 지정 경고입니다.

**class PytestWarning**
  기반 클래스: [`UserWarning`](../../python/builtins/exceptions.md#UserWarning "(python에서)")

  pytest가 발생시키는 모든 경고의 기본 클래스입니다.

**class PytestApproxDecimalToleranceWarning**
  기반 클래스: [`PytestWarning`](#pytest.PytestWarning "pytest.PytestWarning")

  [`Decimal`](../../python/library/decimal.md#decimal.Decimal "(python에서)") 비교에서 [`pytest.approx()`](#pytest.approx "pytest.approx")에 float 허용 오차를 지정했을 때 발생하는 경고입니다.

**class PytestAssertRewriteWarning**
  기반 클래스: [`PytestWarning`](#pytest.PytestWarning "pytest.PytestWarning")

  pytest의 assert 재작성 모듈이 발생시키는 경고입니다.

**class PytestCacheWarning**
  기반 클래스: [`PytestWarning`](#pytest.PytestWarning "pytest.PytestWarning")

  캐시 플러그인이 여러 상황에서 발생시키는 경고입니다.

**class PytestCollectionWarning**
  기반 클래스: [`PytestWarning`](#pytest.PytestWarning "pytest.PytestWarning")

  pytest가 모듈의 파일이나 심볼을 수집할 수 없을 때 발생하는 경고입니다.

**class PytestConfigWarning**
  기반 클래스: [`PytestWarning`](#pytest.PytestWarning "pytest.PytestWarning")

  설정 문제에 대해 발생하는 경고입니다.

**class PytestDeprecationWarning**
  기반 클래스: [`PytestWarning`](#pytest.PytestWarning "pytest.PytestWarning"), [`DeprecationWarning`](../../python/builtins/exceptions.md#DeprecationWarning "(python에서)")

  향후 버전에서 제거될 기능에 대한 경고 클래스입니다.

**class PytestExperimentalApiWarning**
  기반 클래스: [`PytestWarning`](#pytest.PytestWarning "pytest.PytestWarning"), [`FutureWarning`](../../python/builtins/exceptions.md#FutureWarning "(python에서)")

  pytest의 실험적 기능을 나타내는 데 사용하는 경고 범주입니다.

  향후 버전에서 API가 변경되거나 완전히 제거될 수도 있으므로 드물게 사용하세요.

**class PytestReturnNotNoneWarning**
  기반 클래스: [`PytestWarning`](#pytest.PytestWarning "pytest.PytestWarning")

  테스트 함수가 `None`이 아닌 값을 반환할 때 발생하는 경고입니다.

  자세한 내용은 [테스트 함수에서 None이 아닌 값 반환하기](../how-to/assert.md#return-not-none)를 참고하세요.

**class PytestRemovedIn10Warning**
  기반 클래스: [`PytestDeprecationWarning`](#pytest.PytestDeprecationWarning "pytest.PytestDeprecationWarning")

  pytest 10에서 제거될 기능에 대한 경고 클래스입니다.

**class PytestUnknownMarkWarning**
  기반 클래스: [`PytestWarning`](#pytest.PytestWarning "pytest.PytestWarning")

  알 수 없는 마커를 사용할 때 발생하는 경고입니다.

  자세한 내용은 [테스트 함수에 어트리뷰트를 마크하는 방법](../how-to/mark.md#mark)을 참고하세요.

**class PytestUnraisableExceptionWarning**
  기반 클래스: [`PytestWarning`](#pytest.PytestWarning "pytest.PytestWarning")

  발생시킬 수 없는(unraisable) 예외가 보고되었습니다.

  발생시킬 수 없는 예외는 [`__del__`](../../python/reference/datamodel.md#object.__del__ "(python에서)") 구현이나 이와 비슷하게 예외를 정상적으로 발생시킬 수 없는 상황에서 발생한 예외입니다.

**class PytestUnhandledThreadExceptionWarning**
  기반 클래스: [`PytestWarning`](#pytest.PytestWarning "pytest.PytestWarning")

  [`Thread`](../../python/library/threading.md#threading.Thread "(python에서)")에서 처리되지 않은 예외가 발생했습니다.

  이런 예외는 정상적으로 전파되지 않습니다.

자세한 내용은 문서의 [pytest 내부 경고](../how-to/capture-warnings.md#internal-warnings) 섹션을 참고하세요.

## 설정 옵션

다음은 `pytest.ini`(또는 `.pytest.ini`), `pyproject.toml`, `tox.ini`, `setup.cfg` 파일에 작성할 수 있는 내장 설정 옵션의 목록입니다. 이 파일은 보통 저장소의 루트에 있습니다.

각 파일 형식을 자세히 보려면 [설정 파일 형식](customize.md#config-file-formats)을 참고하세요.

경고

아주 간단한 용도가 아니라면 `setup.cfg`의 사용은 권장하지 않습니다. `.cfg` 파일은 `pytest.ini`나 `tox.ini`와 다른 파서를 사용하므로 추적하기 어려운 문제가 생길 수 있습니다. 가능하면 뒤의 두 파일이나 `pytest.toml` 또는 `pyproject.toml`에 pytest 설정을 두는 것이 좋습니다.

설정 옵션은 명령줄에서 `-o/--override-ini`를 사용해 덮어쓸 수 있으며, 여러 번 전달할 수도 있습니다. 형식은 `name=value`여야 합니다. 예:

```python
pytest -o console_output_style=classic -o cache_dir=/tmp/mycache
```

**addopts**
  **타입:**
    `list[str]`

  지정한 `OPTS`를 사용자가 지정한 것처럼 명령줄 인수 집합에 추가합니다. 예를 들어 설정 파일 내용이 다음과 같을 때:

  ```toml
  # content of pytest.toml
  [pytest]
  addopts = ["--maxfail=2", "-rf"]  # exit after 2 failures, report fail info
  ```

  `pytest test_hello.py`를 실행하면 실제로는 다음을 의미합니다:

  ```bash
  pytest --maxfail=2 -rf test_hello.py
  ```

**cache_dir**
  **타입:**
    `str`

  **기본값:**
    `".pytest_cache"`

  캐시 플러그인의 내용을 저장할 디렉터리를 설정합니다. 디렉터리는 상대 경로나 절대 경로일 수 있습니다. 상대 경로로 설정하면 [rootdir](customize.md#rootdir)을 기준으로 디렉터리가 만들어집니다. 또한 경로에는 환경 변수가 들어갈 수 있으며 확장됩니다. 캐시 플러그인에 대한 자세한 내용은 [실패한 테스트를 다시 실행하고 테스트 실행 사이에 상태를 유지하는 방법](../how-to/cache.md#cache-provider)을 참고하세요.

**collect_imported_tests**
  **타입:**
    `bool`

  **기본값:**
    `true`

  버전 8.4에 추가.

  `false`로 설정하면 pytest는 (임포트된 것이 아니라) 테스트 파일에 직접 정의된 클래스/함수**만** 수집합니다.

  tomlini

  ```toml
  [pytest]
  collect_imported_tests = false
  ```

  ```ini
  [pytest]
  collect_imported_tests = false
  ```

  pytest는 전통적으로 다른 파일에서 임포트된 것이라도 테스트 모듈 네임스페이스에 있는 클래스/함수를 수집합니다.

  예를 들면 다음과 같습니다.

  ```python
  # contents of src/domain.py
  class Testament: ...

  # contents of tests/test_testament.py
  from domain import Testament

  def test_testament(): ...
  ```

  이 시나리오에서 기본 옵션을 사용하면, `Testament` 클래스는 테스트 모듈 네임스페이스에 임포트된 프로덕션 클래스인데도 이름이 `Test`로 시작하기 때문에 pytest가 `tests/test_testament.py`에서 이 클래스를 수집합니다.

  설정 파일에서 `collected_imported_tests`를 `false`로 설정하면 이를 막을 수 있습니다.

**consider_namespace_packages**
  **타입:**
    `bool`

  **기본값:**
    `false`

  Python 모듈을 수집할 때 pytest가 [네임스페이스 패키지](https://packaging.python.org/en/latest/guides/packaging-namespace-packages)를 식별하려고 시도할지 제어합니다.

  테스트하는 패키지가 네임스페이스 패키지의 일부이면 `True`로 설정하세요. 네임스페이스 패키지는 [`--pyargs`](#cmdoption-pyargs) 대상으로도 지원됩니다.

  [네이티브 네임스페이스 패키지](https://packaging.python.org/en/latest/guides/packaging-namespace-packages/#native-namespace-packages) 만 지원하며, [레거시 네임스페이스 패키지](https://packaging.python.org/en/latest/guides/packaging-namespace-packages/#legacy-namespace-packages)를 지원할 계획은 없습니다.

  `consider_namespace_packages`를 사용할 때 가장 좋은 결과를 얻으려면 pytest가 네임스페이스 패키지를 임포트할 수 있어야 합니다. 이를 위한 가장 좋은 방법은 환경에 패키지를 설치하는 것이며, 가장 흔하게는 [“편집 가능(editable)” 모드](https://packaging.python.org/en/latest/guides/distributing-packages-using-setuptools/#working-in-development-mode)로 설치합니다. 패키지를 설치할 수 없다면 네임스페이스 루트 경로를 [`pythonpath`](#confval-pythonpath)에 추가하는 것을 고려하세요.

  버전 8.1에 추가.

**console_output_style**
  **타입:**
    `"classic" | "progress" | "count" | "times" | "progress-even-when-capture-no"`

  **기본값:**
    `"progress"`

  테스트를 실행하는 동안의 콘솔 출력 스타일을 설정합니다:

  - `classic`: 고전적인 pytest 출력.
  - `progress`: 고전적인 pytest 출력과 비슷하지만 진행률 표시기가 있습니다.
  - `progress-even-when-capture-no`: `capture=no`일 때도 진행률 표시기를 사용할 수 있게 합니다.
  - `count`: progress와 비슷하지만 진행률을 퍼센트 대신 완료된 테스트 수로 표시합니다.
  - `times`: 테스트 소요 시간을 표시합니다.

  원한다면, 또는 새 모드가 예기치 않은 문제를 일으킨다면 `classic`으로 되돌릴 수 있습니다:

  tomlini

  ```toml
  [pytest]
  console_output_style = "classic"
  ```

  ```ini
  [pytest]
  console_output_style = classic
  ```

**disable_test_id_escaping_and_forfeit_all_rights_to_community_support**
  **타입:**
    `bool`

  **기본값:**
    `false`

  버전 4.4에 추가.

  pytest는 매개변수화에 사용된 유니코드 문자열의 ASCII가 아닌 문자를 기본적으로 이스케이프합니다. 이스케이프하지 않으면 몇 가지 단점이 있기 때문입니다. 하지만 매개변수화에 유니코드 문자열을 사용하고 터미널에서 (이스케이프하지 않은) 그대로 보고 싶다면 설정 파일에서 다음 옵션을 사용하세요.

  tomlini

  ```toml
  [pytest]
  disable_test_id_escaping_and_forfeit_all_rights_to_community_support = true
  ```

  ```ini
  [pytest]
  disable_test_id_escaping_and_forfeit_all_rights_to_community_support = true
  ```

  하지만 사용하는 OS와 현재 설치된 플러그인에 따라 원하지 않는 부작용이나 버그가 생길 수도 있으므로, 위험을 감수하고 사용해야 한다는 점을 염두에 두세요.

  [@pytest.mark.parametrize: 테스트 함수 매개변수화하기](../how-to/parametrize.md#parametrizemark)를 참고하세요.

**parametrize_long_str_id_strategy**
  **타입:**
    `"short" | "sha256" | "legacy" | "disallow"`

  **기본값:**
    `"short"`

  버전 9.1에 추가.

  `@pytest.mark.parametrize`의 테스트 ID를 자동 생성할 때 긴 `str` 또는 `bytes` 매개변수 값을 처리하는 전략입니다. 자동 생성된 ID에만 영향을 주며, `ids=[...]`나 `pytest.param(..., id=...)`로 설정한 명시적 ID에는 절대 영향을 주지 않습니다.

  사용할 수 있는 전략:

  **`short`**
    100자를 넘는 값을 `<argname><index>`(예: `a0`, `a1`)로 바꿉니다. 이것이 기본값입니다.

  **`sha256`**
    값을 SHA-256 16진수 다이제스트로 바꾸어, 길이가 고정된 내용 기반 ID를 만듭니다.

  **`legacy`**
    길이와 관계없이 전체 값을 ID로 유지합니다. 마이그레이션 중에 일시적인 하위 호환성이 필요할 때 사용하세요.

  **`disallow`**
    100자를 넘는 값에 대해 오류를 발생시켜, 사용자가 명시적 ID를 설정하도록 요구합니다.

  설정 예:

  tomlini

  ```toml
  [pytest]
  parametrize_long_str_id_strategy = "sha256"
  ```

  ```ini
  [pytest]
  parametrize_long_str_id_strategy = sha256
  ```

  [@pytest.mark.parametrize: 테스트 함수 매개변수화하기](../how-to/parametrize.md#parametrizemark)를 참고하세요.

**doctest_encoding**
  **타입:**
    `str`

  **기본값:**
    `"utf-8"`

  docstring이 있는 텍스트 파일을 디코딩하는 데 사용할 기본 인코딩입니다. [pytest가 doctest를 처리하는 방법을 참고하세요](../how-to/doctest.md#doctest).

**doctest_optionflags**
  **타입:**
    `list[str]`

  표준 `doctest` 모듈의 doctest 플래그 이름 하나 이상입니다. [pytest가 doctest를 처리하는 방법을 참고하세요](../how-to/doctest.md#doctest).

**empty_parameter_set_mark**
  **타입:**
    `"skip" | "xfail" | "fail_at_collect"`

  **기본값:**
    `"skip"`

  매개변수화에서 빈 매개변수 집합에 대한 동작을 선택할 수 있습니다

  - `skip`은 매개변수 집합이 비어 있는 테스트를 건너뜁니다
  - `xfail`은 매개변수 집합이 비어 있는 테스트를 xfail(run=False)로 마크합니다
  - `fail_at_collect`는 parametrize가 빈 매개변수 집합을 수집하면 예외를 발생시킵니다

  tomlini

  ```toml
  [pytest]
  empty_parameter_set_mark = "xfail"
  ```

  ```ini
  [pytest]
  empty_parameter_set_mark = xfail
  ```

  참고

  오류가 발생할 가능성이 더 낮다고 여겨지므로, 향후 릴리스에서 이 옵션의 기본값을 `xfail`로 변경할 계획입니다. 자세한 내용은 [#3155](https://github.com/pytest-dev/pytest/issues/3155)를 참고하세요.

**enable_assertion_pass_hook**
  **타입:**
    `bool`

  **기본값:**
    `false`

  [`pytest_assertion_pass`](#std-hook-pytest_assertion_pass) 훅을 활성화합니다. 이전에 생성된 `.pyc` 캐시 파일을 반드시 삭제하세요.

  tomlini

  ```toml
  [pytest]
  enable_assertion_pass_hook = true
  ```

  ```ini
  [pytest]
  enable_assertion_pass_hook = true
  ```

**faulthandler_exit_on_timeout**
  **타입:**
    `bool`

  **기본값:**
    `false`

  [`faulthandler.dump_traceback_later()`](../../python/library/faulthandler.md#faulthandler.dump_traceback_later "(python에서)") 함수에 `exit=True`를 전달해, 테스트별 타임아웃에 도달하면 pytest 프로세스를 종료합니다. 메인 Python 인터프리터가 교착 상태에 빠지기 쉬운 테스트 스위트에서 CI 리소스 낭비를 막는 데 특히 유용합니다.

  tomlini

  ```toml
  [pytest]
  faulthandler_timeout = 5
  faulthandler_exit_on_timeout = true
  ```

  ```ini
  [pytest]
  faulthandler_timeout = 5
  faulthandler_exit_on_timeout = true
  ```

**faulthandler_timeout**
  **타입:**
    `float`

  **기본값:**
    `0` (disabled)

  테스트 실행이 (픽스처 준비와 정리를 포함해) `X`초보다 오래 걸리면 모든 스레드의 트레이스백을 덤프합니다. [`faulthandler.dump_traceback_later()`](../../python/library/faulthandler.md#faulthandler.dump_traceback_later "(python에서)") 함수로 구현되어 있으므로 그 함수의 모든 주의 사항이 적용됩니다.

  tomlini

  ```toml
  [pytest]
  faulthandler_timeout = 5
  ```

  ```ini
  [pytest]
  faulthandler_timeout = 5
  ```

  자세한 내용은 [오류 처리기(Fault Handler)](../how-to/failures.md#faulthandler)를 참고하세요.

**filterwarnings**
  **타입:**
    `list[str]`

  일치하는 경고에 대해 적용할 필터와 동작의 목록을 설정합니다. 기본적으로 테스트 세션 중에 발생한 모든 경고는 테스트 세션이 끝날 때 요약으로 표시됩니다.

  tomlini

  ```toml
  [pytest]
  filterwarnings = [
      'error',
      'ignore::DeprecationWarning',
      # Note the use of single quote below to denote "raw" strings in TOML.
      'ignore:function ham\(\) should not be used:UserWarning',
  ]
  ```

  ```ini
  [pytest]
  filterwarnings =
      error
      ignore::DeprecationWarning
      ignore:function ham\(\) should not be used:UserWarning
  ```

  이 설정은 pytest가 사용 중단 경고를 무시하고 그 밖의 모든 경고를 오류로 바꾸게 합니다. 자세한 내용은 [경고를 캡처하는 방법](../how-to/capture-warnings.md#warnings)을 참고하세요.

**max_warnings**
  **타입:**
    `int | str`

  버전 9.1에 추가.

  버전 9.2에서 변경: TOML 설정에서 값을 정수로 지정하는 기능을 추가했습니다.

  테스트 실행을 실패로 간주하기 전까지 허용되는 최대 경고 수입니다. 모든 테스트가 통과했지만 전체 경고 수가 이 값을 넘으면 pytest는 [`pytest.ExitCode`](#pytest.ExitCode "pytest.ExitCode") `MAX_WARNINGS_ERROR`(코드 `6`)로 종료합니다.

  tomlini

  ```toml
  [pytest]
  max_warnings = 10
  ```

  ```ini
  [pytest]
  max_warnings = 10
  ```

  [`필터링된 경고`](#confval-filterwarnings)는 이 최대 합계에 포함되지 않습니다.

  [`--max-warnings`](#cmdoption-max-warnings) 명령줄 옵션으로도 설정할 수 있습니다.

**junit_duration_report**
  **타입:**
    `"total" | "call"`

  **기본값:**
    `"total"`

  버전 4.1에 추가.

  JUnit XML 보고서에 소요 시간을 기록하는 방식을 설정합니다:

  - `total`: 보고되는 소요 시간에 setup, call, teardown 시간이 포함됩니다.
  - `call`: 보고되는 소요 시간에 setup과 teardown을 제외한 call 시간만 포함됩니다.

  tomlini

  ```toml
  [pytest]
  junit_duration_report = "call"
  ```

  ```ini
  [pytest]
  junit_duration_report = call
  ```

**junit_family**
  **타입:**
    `"legacy" | "xunit1" | "xunit2"`

  **기본값:**
    `"xunit2"`

  버전 4.2에 추가.

  버전 6.1에서 변경: 기본값이 `xunit2`로 변경되었습니다.

  생성되는 JUnit XML 파일의 형식을 설정합니다. 가능한 옵션은 다음과 같습니다:

  - `xunit1`(또는 `legacy`): xunit 1.0 형식과 호환되는 이전 방식의 출력을 생성합니다.
  - `xunit2`: 최신 Jenkins 버전과 더 잘 호환되는 [xunit 2.0 방식의 출력](https://github.com/jenkinsci/xunit-plugin/blob/xunit-2.3.2/src/main/resources/org/jenkinsci/plugins/xunit/types/model/xsd/junit-10.xsd)을 생성합니다.

  tomlini

  ```toml
  [pytest]
  junit_family = "xunit2"
  ```

  ```ini
  [pytest]
  junit_family = xunit2
  ```

**junit_log_passing_tests**
  **타입:**
    `bool`

  **기본값:**
    `true`

  버전 4.6에 추가.

  `junit_logging != "no"`이면 **통과한** 테스트의 캡처된 출력을 JUnit XML 파일에 쓸지 설정합니다.

  tomlini

  ```toml
  [pytest]
  junit_log_passing_tests = false
  ```

  ```ini
  [pytest]
  junit_log_passing_tests = False
  ```

**junit_logging**
  **타입:**
    `"no" | "log" | "system-out" | "system-err" | "out-err" | "all"`

  **기본값:**
    `"no"`

  버전 3.5에 추가.

  버전 5.4에서 변경: `log`, `all`, `out-err` 옵션을 추가했습니다.

  캡처된 출력을 JUnit XML 파일에 쓸지 설정합니다. 유효한 값은 다음과 같습니다:

  - `log`: `logging`의 캡처된 출력만 씁니다.
  - `system-out`: 캡처된 `stdout` 내용을 씁니다.
  - `system-err`: 캡처된 `stderr` 내용을 씁니다.
  - `out-err`: 캡처된 `stdout`과 `stderr` 내용을 모두 씁니다.
  - `all`: 캡처된 `logging`, `stdout`, `stderr` 내용을 씁니다.
  - `no`: 캡처된 출력을 쓰지 않습니다.

  tomlini

  ```toml
  [pytest]
  junit_logging = "system-out"
  ```

  ```ini
  [pytest]
  junit_logging = system-out
  ```

**junit_suite_name**
  **타입:**
    `str`

  **기본값:**
    `"pytest"`

  루트 테스트 스위트 xml 항목의 이름을 설정하려면 설정 파일에서 `junit_suite_name` 옵션을 설정하면 됩니다.

  tomlini

  ```toml
  [pytest]
  junit_suite_name = "my_suite"
  ```

  ```ini
  [pytest]
  junit_suite_name = my_suite
  ```

**log_auto_indent**
  **타입:**
    `int | bool | str`

  **기본값:**
    `"false"`

  버전 9.2에서 변경: TOML 설정에서 값을 불리언이나 정수로 지정하는 기능을 추가했습니다.

  여러 줄 로그 메시지의 선택적 자동 들여쓰기를 허용합니다.

  명령줄 옵션 [`--log-auto-indent=[value]`](#cmdoption-log-auto-indent)와 설정 옵션 `log_auto_indent = [value]`로 모든 로깅의 자동 들여쓰기 동작을 설정할 수 있습니다.

  **`[value]`는 다음과 같습니다:**
    - “True” 또는 “On” - 여러 줄 로그 메시지를 동적으로 자동 들여쓰기합니다
    - “False” 또는 “Off” 또는 “0” - 여러 줄 로그 메시지를 자동 들여쓰기하지 않습니다
    - “[양의 정수]” - 여러 줄 로그 메시지를 공백 [value]개만큼 자동 들여쓰기합니다

  tomlini

  ```toml
  [pytest]
  log_auto_indent = false
  ```

  ```ini
  [pytest]
  log_auto_indent = false
  ```

  `logging.log()` 호출에 kwarg `extra={"auto_indent": [value]}`를 전달해 로그의 특정 항목에 대한 자동 들여쓰기 동작을 지정할 수 있습니다. `extra` kwarg는 명령줄이나 설정에 지정한 값을 재정의합니다.

**log_cli**
  **타입:**
    `bool`

  **기본값:**
    `false`

  테스트 실행 중 로그 표시를 활성화합니다([“라이브 로깅”](../how-to/logging.md#live-logs)이라고도 합니다).

  tomlini

  ```toml
  [pytest]
  log_cli = true
  ```

  ```ini
  [pytest]
  log_cli = true
  ```

**log_cli_date_format**
  **타입:**
    `str`

  **기본값:**
    Fallback to `log_date_format`

  라이브 로깅에서 날짜 형식을 지정하는 데 사용할 [`time.strftime()`](../../python/library/time.md#time.strftime "(python에서)") 호환 문자열을 설정합니다.

  tomlini

  ```toml
  [pytest]
  log_cli_date_format = "%Y-%m-%d %H:%M:%S"
  ```

  ```ini
  [pytest]
  log_cli_date_format = %Y-%m-%d %H:%M:%S
  ```

  자세한 내용은 [실시간 로그](../how-to/logging.md#live-logs)를 참고하세요.

**log_cli_format**
  **타입:**
    `str`

  **기본값:**
    Fallback to `log_format`

  라이브 로깅 메시지의 형식을 지정하는 데 사용할 [`logging`](../../python/library/logging.md#module-logging "(python에서)") 호환 문자열을 설정합니다.

  tomlini

  ```toml
  [pytest]
  log_cli_format = "%(asctime)s %(levelname)s %(message)s"
  ```

  ```ini
  [pytest]
  log_cli_format = %(asctime)s %(levelname)s %(message)s
  ```

  자세한 내용은 [실시간 로그](../how-to/logging.md#live-logs)를 참고하세요.

**log_cli_level**
  **타입:**
    `int | str`

  **기본값:**
    Fallback to `log_level`

  버전 9.2에서 변경: TOML 설정에서 값을 정수로 지정하는 기능을 추가했습니다.

  라이브 로깅에서 캡처할 최소 로그 메시지 레벨을 설정합니다. 정숫값이나 레벨 이름을 사용할 수 있습니다.

  tomlini

  ```toml
  [pytest]
  log_cli_level = "INFO"
  log_cli_level = 10
  ```

  ```ini
  [pytest]
  log_cli_level = INFO
  log_cli_level = 10
  ```

  자세한 내용은 [실시간 로그](../how-to/logging.md#live-logs)를 참고하세요.

**log_date_format**
  **타입:**
    `str`

  **기본값:**
    `"%H:%M:%S"`

  로깅 캡처에서 날짜 형식을 지정하는 데 사용할 [`time.strftime()`](../../python/library/time.md#time.strftime "(python에서)") 호환 문자열을 설정합니다.

  tomlini

  ```toml
  [pytest]
  log_date_format = "%Y-%m-%d %H:%M:%S"
  ```

  ```ini
  [pytest]
  log_date_format = %Y-%m-%d %H:%M:%S
  ```

  자세한 내용은 [로깅을 관리하는 방법](../how-to/logging.md#logging)을 참고하세요.

**log_file**
  **타입:**
    `str`

  활성화된 다른 로깅 기능에 더해 로그 메시지를 기록할 파일 이름을 현재 작업 디렉터리를 기준으로 설정합니다.

  tomlini

  ```toml
  [pytest]
  log_file = "logs/pytest-logs.txt"
  ```

  ```ini
  [pytest]
  log_file = logs/pytest-logs.txt
  ```

  자세한 내용은 [로깅을 관리하는 방법](../how-to/logging.md#logging)을 참고하세요.

**log_file_date_format**
  **타입:**
    `str`

  **기본값:**
    Fallback to `log_date_format`

  로깅 파일에서 날짜 형식을 지정하는 데 사용할 [`time.strftime()`](../../python/library/time.md#time.strftime "(python에서)") 호환 문자열을 설정합니다.

  tomlini

  ```toml
  [pytest]
  log_file_date_format = "%Y-%m-%d %H:%M:%S"
  ```

  ```ini
  [pytest]
  log_file_date_format = %Y-%m-%d %H:%M:%S
  ```

  자세한 내용은 [로깅을 관리하는 방법](../how-to/logging.md#logging)을 참고하세요.

**log_file_format**
  **타입:**
    `str`

  **기본값:**
    Fallback to `log_format`

  로깅 파일로 보내는 로깅 메시지의 형식을 지정하는 데 사용할 [`logging`](../../python/library/logging.md#module-logging "(python에서)") 호환 문자열을 설정합니다.

  tomlini

  ```toml
  [pytest]
  log_file_format = "%(asctime)s %(levelname)s %(message)s"
  ```

  ```ini
  [pytest]
  log_file_format = %(asctime)s %(levelname)s %(message)s
  ```

  자세한 내용은 [로깅을 관리하는 방법](../how-to/logging.md#logging)을 참고하세요.

**log_file_level**
  **타입:**
    `int | str`

  **기본값:**
    Fallback to `log_level`

  버전 9.2에서 변경: TOML 설정에서 값을 정수로 지정하는 기능을 추가했습니다.

  로깅 파일에 캡처할 최소 로그 메시지 레벨을 설정합니다. 정숫값이나 레벨 이름을 사용할 수 있습니다.

  tomlini

  ```toml
  [pytest]
  log_file_level = "INFO"
  log_file_level = 10
  ```

  ```ini
  [pytest]
  log_file_level = INFO
  log_file_level = 10
  ```

  자세한 내용은 [로깅을 관리하는 방법](../how-to/logging.md#logging)을 참고하세요.

**log_file_mode**
  **타입:**
    `"w" | "a"`

  **기본값:**
    `"w"`

  로깅 파일을 여는 모드를 설정합니다. 파일을 다시 만드는 `"w"` 또는 파일에 덧붙이는 `"a"`를 사용할 수 있습니다.

  tomlini

  ```toml
  [pytest]
  log_file_mode = "a"
  ```

  ```ini
  [pytest]
  log_file_mode = a
  ```

  자세한 내용은 [로깅을 관리하는 방법](../how-to/logging.md#logging)을 참고하세요.

**log_format**
  **타입:**
    `str`

  **기본값:**
    `%(levelname)-8s %(name)s:%(filename)s:%(lineno)d %(message)s`

  캡처된 로깅 메시지의 형식을 지정하는 데 사용할 [`logging`](../../python/library/logging.md#module-logging "(python에서)") 호환 문자열을 설정합니다.

  tomlini

  ```toml
  [pytest]
  log_format = "%(asctime)s %(levelname)s %(message)s"
  ```

  ```ini
  [pytest]
  log_format = %(asctime)s %(levelname)s %(message)s
  ```

  자세한 내용은 [로깅을 관리하는 방법](../how-to/logging.md#logging)을 참고하세요.

**log_level**
  **타입:**
    `int | str`

  버전 9.2에서 변경: TOML 설정에서 값을 정수로 지정하는 기능을 추가했습니다.

  로깅 캡처에서 캡처할 최소 로그 메시지 레벨을 설정합니다. 기본적으로 설정되지 않으므로 루트/부모 로그 핸들러의 유효 레벨에 따라 달라지며, 그 기본값은 `"WARNING"`입니다. 정숫값이나 레벨 이름을 사용할 수 있습니다.

  tomlini

  ```toml
  [pytest]
  log_level = "INFO"
  log_level = 10
  ```

  ```ini
  [pytest]
  log_level = INFO
  log_level = 10
  ```

  자세한 내용은 [로깅을 관리하는 방법](../how-to/logging.md#logging)을 참고하세요.

**markers**
  **타입:**
    `list[str]`

  [`strict_markers`](#confval-strict_markers) 설정 옵션을 설정하면 알려진 마커, 즉 pytest 코어나 플러그인이 코드에서 정의한 마커만 허용됩니다.

  이 설정에 마커를 추가로 나열해 허용 목록에 더할 수 있습니다. 이 경우 앞으로의 회귀를 막기 위해 [`strict_markers`](#confval-strict_markers)를 `true`로 설정하는 것이 좋습니다:

  tomlini

  ```toml
  [pytest]
  addopts = ["--strict-markers"]
  markers = ["slow", "serial"]
  ```

  ```ini
  [pytest]
  strict_markers = true
  markers =
      slow
      serial
  ```

**minversion**
  **타입:**
    `str`

  테스트를 실행하는 데 필요한 최소 pytest 버전을 지정합니다.

  tomlini

  ```toml
  [pytest]
  minversion = "3.0"  # will fail if we run with pytest-2.8
  ```

  ```ini
  [pytest]
  minversion = 3.0  # will fail if we run with pytest-2.8
  ```

**norecursedirs**
  **타입:**
    `list[str]`

  **기본값:**
    `["*.egg", ".*", "_darcs", "build", "CVS", "dist", "node_modules", "venv", "{arch}"]`

  테스트 탐색을 위해 재귀적으로 들어갈 때 피할 디렉터리 기본 이름 패턴을 설정합니다. 개별 (fnmatch 방식) 패턴을 디렉터리의 기본 이름에 적용해 재귀적으로 들어갈지 결정합니다. 패턴 일치 문자:

  ```python
  *       matches everything
  ?       matches any single character
  [seq]   matches any character in seq
  [!seq]  matches any char not in seq
  ```

  `norecursedirs`를 설정하면 기본값을 대체합니다. 다음은 특정 디렉터리를 피하는 예입니다:

  tomlini

  ```toml
  [pytest]
  norecursedirs = [".svn", "_build", "tmp*"]
  ```

  ```ini
  [pytest]
  norecursedirs = .svn _build tmp*
  ```

  이 설정은 `pytest`가 일반적인 subversion 또는 sphinx-build 디렉터리나 `tmp` 접두사가 붙은 디렉터리를 살펴보지 않게 합니다.

  또한 `pytest`는 virtualenv를 지능적으로 식별해 무시하려고 합니다. 가상 환경의 루트로 판단되는 디렉터리는 [`--collect-in-virtualenv`](#cmdoption-collect-in-virtualenv)를 지정하지 않는 한 테스트 수집에서 고려하지 않습니다. `norecursedirs`는 `--collect-in-virtualenv`보다 우선합니다. 예를 들어 기본 디렉터리가 `'.*'`와 일치하는 virtualenv에서 테스트를 실행하려면 `--collect-in-virtualenv` 플래그를 사용하는 것에 더해 `norecursedirs`도 *반드시* 재정의해야 합니다.

**python_classes**
  **타입:**
    `list[str]`

  **기본값:**
    `["Test"]`

  테스트 수집 대상으로 고려할 클래스를 결정하는 하나 이상의 이름 접두사 또는 glob 방식 패턴입니다. 패턴 사이에 공백을 넣어 여러 glob 패턴을 검색할 수 있습니다. 기본적으로 pytest는 `Test` 접두사가 붙은 모든 클래스를 테스트 모음으로 간주합니다. 다음은 `Suite`로 끝나는 클래스에서 테스트를 수집하는 예입니다:

  tomlini

  ```toml
  [pytest]
  python_classes = ["*Suite"]
  ```

  ```ini
  [pytest]
  python_classes = *Suite
  ```

  `unittest.TestCase`에서 파생된 클래스는 `unittest` 자체의 수집 프레임워크로 테스트를 수집하므로, 이 옵션과 관계없이 항상 수집됩니다.

**python_files**
  **타입:**
    `list[str]`

  **기본값:**
    `["test_*.py", "*_test.py"]`

  테스트 모듈로 간주할 Python 파일을 결정하는 하나 이상의 glob 방식 파일 패턴입니다. 패턴 사이에 공백을 넣어 여러 glob 패턴을 검색할 수 있습니다:

  tomlini

  ```toml
  [pytest]
  python_files = ["test_*.py", "check_*.py", "example_*.py"]
  ```

  ```ini
  [pytest]
  python_files = test_*.py check_*.py example_*.py
  ```

  또는 한 줄에 하나씩 적습니다:

  ```ini
  [pytest]
  python_files =
      test_*.py
      check_*.py
      example_*.py
  ```

**python_functions**
  **타입:**
    `list[str]`

  **기본값:**
    `["test"]`

  테스트로 간주할 테스트 함수와 메서드를 결정하는 하나 이상의 이름 접두사 또는 glob 패턴입니다. 패턴 사이에 공백을 넣어 여러 glob 패턴을 검색할 수 있습니다. 기본적으로 pytest는 `test` 접두사가 붙은 모든 함수를 테스트로 간주합니다. 다음은 `_test`로 끝나는 테스트 함수와 메서드를 수집하는 예입니다:

  tomlini

  ```toml
  [pytest]
  python_functions = ["*_test"]
  ```

  ```ini
  [pytest]
  python_functions = *_test
  ```

  `unittest.TestCase`에서 파생된 클래스의 메서드는 `unittest` 자체의 수집 프레임워크로 테스트를 수집하므로, 이 옵션이 영향을 주지 않습니다.

  더 자세한 예제는 [이름 규칙 변경하기](../example/pythoncollection.md#change-naming-conventions)를 참고하세요.

**pythonpath**
  **타입:**
    `list[str]`

  Python 검색 경로에 추가할 디렉터리의 목록을 설정합니다. 디렉터리는 [`sys.path`](../../python/library/sys.md#sys.path "(python에서)")의 맨 앞에 추가됩니다. [`PYTHONPATH`](../../python/using/cmdline.md#envvar-PYTHONPATH "(python에서)") 환경 변수와 비슷하게, Python이 임포트할 모듈을 찾는 위치에 이 디렉터리가 포함됩니다. 경로는 [rootdir](customize.md#rootdir) 디렉터리를 기준으로 합니다. 디렉터리는 테스트 세션이 진행되는 동안 경로에 유지됩니다.

  tomlini

  ```toml
  [pytest]
  pythonpath = ["src1", "src2"]
  ```

  ```ini
  [pytest]
  pythonpath = src1 src2
  ```

**required_plugins**
  **타입:**
    `list[str]`

  pytest를 실행하려면 있어야 하는 플러그인을 공백으로 구분한 목록입니다. 플러그인 이름 바로 뒤에 버전 지정자를 붙이거나 붙이지 않고 나열할 수 있습니다. 서로 다른 버전 지정자 사이에 공백은 허용되지 않습니다. 플러그인 중 하나라도 찾을 수 없으면 오류를 발생시킵니다.

  tomlini

  ```toml
  [pytest]
  required_plugins = ["pytest-django>=3.0.0,<4.0.0", "pytest-html", "pytest-xdist>=1.0.0"]
  ```

  ```ini
  [pytest]
  required_plugins = pytest-django>=3.0.0,<4.0.0 pytest-html pytest-xdist>=1.0.0
  ```

**strict**
  **타입:**
    `bool`

  **기본값:**
    `false`

  `true`로 설정하면 “엄격 모드”를 활성화하며, 다음 옵션이 활성화됩니다:

  - [`strict_config`](#confval-strict_config)
  - [`strict_markers`](#confval-strict_markers)
  - [`strict_parametrization_ids`](#confval-strict_parametrization_ids)
  - [`strict_xfail`](#confval-strict_xfail)

  플러그인도 자체 엄격성 옵션을 활성화할 수 있습니다.

  개별 엄격성 옵션을 명시적으로 설정하면 `strict`보다 우선합니다.

  참고

  앞으로 pytest가 새로운 엄격성 옵션을 추가하면 엄격 모드에서 그 옵션도 활성화됩니다. 따라서 pytest의 고정된(pinned/locked) 버전을 사용하거나, 새로운 엄격성 옵션이 추가될 때 선제적으로 도입하려는 경우에만 엄격 모드를 활성화해야 합니다.

  tomlini

  ```toml
  [pytest]
  strict = true
  ```

  ```ini
  [pytest]
  strict = true
  ```

  버전 9.0에 추가.

**strict_config**
  **타입:**
    `bool`

  **기본값:**
    `false`

  `true`로 설정하면 설정 파일의 `pytest` 섹션을 파싱하는 중 발생한 경고가 오류를 발생시킵니다.

  tomlini

  ```toml
  [pytest]
  strict_config = true
  ```

  ```ini
  [pytest]
  strict_config = true
  ```

  [`strict`](#confval-strict) 옵션으로도 이 옵션을 활성화할 수 있습니다.

**strict_markers**
  **타입:**
    `bool`

  **기본값:**
    `false`

  `true`로 설정하면 설정 파일의 `markers` 섹션에 등록되지 않은 마커가 오류를 발생시킵니다.

  이는 테스트에 적용한 마커(예: `@pytest.mark.slow`)와 [`-m`](#cmdoption-m) 표현식에 사용한 마커 이름에 모두 적용됩니다.

  tomlini

  ```toml
  [pytest]
  strict_markers = true
  ```

  ```ini
  [pytest]
  strict_markers = true
  ```

  [`strict`](#confval-strict) 옵션으로도 이 옵션을 활성화할 수 있습니다.

**strict_parametrization_ids**
  **타입:**
    `bool`

  **기본값:**
    `false`

  `true`로 설정하면 pytest는 고유하지 않은 매개변수 집합 ID를 발견했을 때 오류를 발생시킵니다.

  설정하지 않으면 pytest는 중복된 ID에 `0`, `1`, … 을 추가해 고유하게 만드는 방식으로 자동 처리합니다.

  tomlini

  ```toml
  [pytest]
  strict_parametrization_ids = true
  ```

  ```ini
  [pytest]
  strict_parametrization_ids = true
  ```

  [`strict`](#confval-strict) 옵션으로도 이 옵션을 활성화할 수 있습니다.

  예를 들어,

  ```python
  import pytest

  @pytest.mark.parametrize("letter", ["a", "a"])
  def test_letter_is_ascii(letter):
      assert letter.isascii()
  ```

  이 코드는 두 케이스(매개변수 집합)의 자동 생성된 ID가 모두 “a”로 같기 때문에 오류를 발생시킵니다.

  중복을 유지하기로 했다면, 오류를 해결하기 위해 고유한 ID를 명시적으로 지정하세요:

  ```python
  import pytest

  @pytest.mark.parametrize("letter", ["a", "a"], ids=["a0", "a1"])
  def test_letter_is_ascii(letter):
      assert letter.isascii()
  ```

  ID를 설정하는 다른 방법은 [`parametrize`](#pytest.Metafunc.parametrize "pytest.Metafunc.parametrize")와 [`pytest.param()`](#pytest.param "pytest.param")을 참고하세요.

**strict_xfail**
  **타입:**
    `bool`

  **기본값:**
    `false`

  `true`로 설정하면 `@pytest.mark.xfail`로 마크되었지만 실제로 성공한 테스트가 기본적으로 테스트 스위트를 실패시킵니다. 자세한 내용은 [strict 매개변수](../how-to/skipping.md#xfail-strict-tutorial)를 참고하세요.

  tomlini

  ```toml
  [pytest]
  strict_xfail = true
  ```

  ```ini
  [pytest]
  strict_xfail = true
  ```

  [`strict`](#confval-strict) 옵션으로도 이 옵션을 활성화할 수 있습니다.

  버전 9.0에서 변경: `xfail_strict`에서 `strict_xfail`로 이름이 변경되었습니다. `xfail_strict`는 `strict_xfail`의 별칭으로 받습니다.

**testpaths**
  **타입:**
    `list[str]`

  [rootdir](customize.md#rootdir) 디렉터리에서 pytest를 실행할 때 명령줄에 특정 디렉터리, 파일, 테스트 id를 지정하지 않으면 테스트를 검색할 디렉터리의 목록을 설정합니다. 파일 시스템 경로에는 재귀적인 `**` 패턴을 포함해 셸 방식의 와일드카드를 사용할 수 있습니다.

  프로젝트의 모든 테스트가 알려진 위치에 있을 때 테스트 수집 속도를 높이고 원하지 않는 테스트를 실수로 수집하지 않도록 하는 데 유용합니다.

  tomlini

  ```toml
  [pytest]
  testpaths = ["testing", "doc"]
  ```

  ```ini
  [pytest]
  testpaths = testing doc
  ```

  이 설정을 사용하면 다음을 실행하는 것은:

  ```console
  pytest
  ```

  다음을 실행하는 것과 실질적으로 같은 효과를 냅니다:

  ```console
  pytest testing doc
  ```

**tmp_path_retention_count**
  **타입:**
    `int | str`

  **기본값:**
    `3`

  버전 9.2에서 변경: TOML 설정에서 값을 정수로 지정하는 기능을 추가했습니다.

  [`tmp_path_retention_policy`](#confval-tmp_path_retention_policy)에 따라 pytest가 `tmp_path` 디렉터리를 몇 개의 세션만큼 보존할지 나타냅니다.

  tomlini

  ```toml
  [pytest]
  tmp_path_retention_count = 3
  ```

  ```ini
  [pytest]
  tmp_path_retention_count = 3
  ```

**tmp_path_retention_policy**
  **타입:**
    `"all" | "failed" | "none"`

  **기본값:**
    `"all"`

  `tmp_path` 픽스처가 만든 디렉터리 중 어떤 것을 보존할지 테스트 결과에 따라 제어합니다.

  > - `all`: 결과와 관계없이 모든 테스트의 디렉터리를 보존합니다.
  > - `failed`: 결과가 `error` 또는 `failed`인 테스트의 디렉터리만 보존합니다.
  > - `none`: 결과와 관계없이 각 테스트가 끝난 뒤 항상 디렉터리를 제거합니다.

  tomlini

  ```toml
  [pytest]
  tmp_path_retention_policy = "all"
  ```

  ```ini
  [pytest]
  tmp_path_retention_policy = all
  ```

**truncation_limit_chars**
  **타입:**
    `int | str`

  **기본값:**
    `640`

  assertion 메시지 내용을 자를 최대 문자 수를 제어합니다.

  값을 `0`으로 설정하면 자르기에 대한 문자 수 제한이 비활성화됩니다.

  tomlini

  ```toml
  [pytest]
  truncation_limit_chars = 640
  ```

  ```ini
  [pytest]
  truncation_limit_chars = 640
  ```

  큰 데이터를 비교할 때 콘솔 출력이 넘치는 것을 막기 위해, pytest는 기본적으로 assert 메시지를 일정한 한도까지 자릅니다.

  참고

  pytest가 [CI에서 실행 중](../explanation/ci.md#ci-pipelines)임을 감지하면 자르기는 자동으로 비활성화됩니다.

**truncation_limit_lines**
  **타입:**
    `int | str`

  **기본값:**
    `8`

  assertion 메시지 내용을 자를 최대 줄 수를 제어합니다.

  값을 `0`으로 설정하면 자르기에 대한 줄 수 제한이 비활성화됩니다.

  tomlini

  ```toml
  [pytest]
  truncation_limit_lines = 8
  ```

  ```ini
  [pytest]
  truncation_limit_lines = 8
  ```

  큰 데이터를 비교할 때 콘솔 출력이 넘치는 것을 막기 위해, pytest는 기본적으로 assert 메시지를 일정한 한도까지 자릅니다.

  참고

  pytest가 [CI에서 실행 중](../explanation/ci.md#ci-pipelines)임을 감지하면 자르기는 자동으로 비활성화됩니다.

**usefixtures**
  **타입:**
    `list[str]`

  모든 테스트 함수에 적용할 픽스처의 목록입니다. 의미상 모든 테스트 함수에 `@pytest.mark.usefixtures` 마커를 적용하는 것과 같습니다.

  tomlini

  ```toml
  [pytest]
  usefixtures = ["clean_db"]
  ```

  ```ini
  [pytest]
  usefixtures =
      clean_db
  ```

**verbosity_assertions**
  **타입:**
    `int | "auto"`

  **기본값:**
    `"auto"`

  버전 9.2에서 변경: TOML 설정에서 값을 정수로 지정하는 기능을 추가했습니다.

  assertion 관련 출력에 한정된 상세 수준을 설정해, 애플리케이션 전체 수준을 재정의합니다.

  tomlini

  ```toml
  [pytest]
  verbosity_assertions = 2
  ```

  ```ini
  [pytest]
  verbosity_assertions = 2
  ```

  특수 값 `"auto"`를 사용해 전역 상세 수준을 명시적으로 사용할 수 있습니다.

**assertion_text_diff_style**
  **타입:**
    `"ndiff" | "block"`

  **기본값:**
    `"ndiff"`

  문자열 동등 assertion의 diff를 pytest가 표시하는 방식을 설정합니다.

  지원되는 값은 다음과 같습니다:

  - `ndiff`: 인라인 diff 표시 마커를 사용합니다.
  - `block`: 각 문자열을 별도의 `Left:`와 `Right:` 블록으로 표시합니다.

  tomlini

  ```toml
  [pytest]
  assertion_text_diff_style = "block"
  ```

  ```ini
  [pytest]
  assertion_text_diff_style = block
  ```

**verbosity_subtests**
  **타입:**
    `int | "auto"`

  **기본값:**
    `"auto"`

  버전 9.2에서 변경: TOML 설정에서 값을 정수로 지정하는 기능을 추가했습니다.

  **통과한** 서브테스트에 한정된 상세 수준을 설정합니다.

  tomlini

  ```toml
  [pytest]
  verbosity_subtests = 1
  ```

  ```ini
  [pytest]
  verbosity_subtests = 1
  ```

  값이 `1` 이상이면 **통과한** 서브테스트의 출력을 표시합니다(**실패한** 서브테스트는 항상 보고됩니다). 값 `0`을 사용하면 통과한 서브테스트의 출력을 숨길 수 있으며, 이는 [`-v`](#cmdoption-v) 명령줄 옵션을 재정의합니다.

  특수 값 `"auto"`를 사용해 전역 상세 수준을 명시적으로 사용할 수 있습니다.

  함께 보기: [서브테스트를 사용하는 방법](../how-to/subtests.md#subtests).

**verbosity_test_cases**
  **타입:**
    `int | "auto"`

  **기본값:**
    `"auto"`

  버전 9.2에서 변경: TOML 설정에서 값을 정수로 지정하는 기능을 추가했습니다.

  테스트 케이스 실행 관련 출력에 한정된 상세 수준을 설정해, 애플리케이션 전체 수준을 재정의합니다.

  tomlini

  ```toml
  [pytest]
  verbosity_test_cases = 2
  ```

  ```ini
  [pytest]
  verbosity_test_cases = 2
  ```

  특수 값 `"auto"`를 사용해 전역 상세 수준을 명시적으로 사용할 수 있습니다.

## 명령줄 플래그

이 섹션은 pytest의 코어 플러그인이 제공하는 모든 명령줄 옵션을 설명합니다.

참고

외부 플러그인은 자체 명령줄 옵션을 추가할 수 있습니다. 이 레퍼런스는 pytest 코어 플러그인의 옵션만 설명합니다. 설치된 플러그인의 옵션을 포함해 사용할 수 있는 모든 옵션을 보려면 `pytest --help`를 실행하세요.

### 테스트 선택

**-k EXPRESSION**
  주어진 키워드 표현식과 일치하는 테스트만 실행합니다. 표현식은 이름을 `and`, `or`, `not`, 괄호로 조합해 만듭니다. 각 이름은 대소문자를 구분하지 않고 테스트의 키워드 중 하나의 부분 문자열로 일치시킵니다.

  예:

  ```python
  pytest -k "test_method or test_other"  # matches keywords containing 'test_method' OR 'test_other'
  pytest -k "not test_method"            # matches keywords NOT containing 'test_method'
  pytest -k "not test_method and not test_other"  # excludes both
  ```

  테스트의 키워드는 다음과 같습니다.

  - 매개변수화 id를 포함한 테스트 자신의 이름;
  - 부모 클래스, 모듈, 디렉터리의 이름;
  - 테스트나 부모에 적용된 마커의 이름. 이름만 해당합니다. [`-m`](#cmdoption-m)과 달리 `-k`는 마커를 부분 문자열로 일치시키며 마커의 인수는 일치시킬 수 없습니다;
  - 레거시 방식인 `test_func.slow = True`처럼 테스트 함수에 직접 할당한 속성;
  - 테스트나 부모의 [`extra_keyword_matches`](#pytest.nodes.Node.extra_keyword_matches "_pytest.nodes.Node.extra_keyword_matches") 집합에 추가된 이름.

  자세한 내용과 예제는 [-k expr로 키워드에 따라 테스트 선택하기](../example/markers.md#keyword-expressions)를 참고하세요.

**-m MARKEXPR**
  주어진 마크 표현식과 일치하는 테스트만 실행합니다. `and`, `or`, `not` 연산자를 지원합니다.

  예:

  ```python
  pytest -m slow                   # run tests marked with @pytest.mark.slow
  pytest -m "not slow"             # run tests NOT marked slow
  pytest -m "mark1 and not mark2"  # run tests marked mark1 but not mark2
  pytest -m "device(serial='123')" # run tests marked device with that argument
  ```

  마커 이름은 대소문자를 구분해 정확히 일치시킵니다.

  마커에 대한 자세한 내용은 [테스트 함수에 어트리뷰트를 마크하는 방법](../how-to/mark.md#mark)을 참고하세요.

**--markers**
  사용할 수 있는 모든 마커(내장 마커, 플러그인 마커, 설정에 정의된 프로젝트별 마커)를 표시합니다.

### 테스트 실행 제어

**-x, --exitfirst**
  첫 번째 오류나 실패한 테스트에서 즉시 종료합니다.

**--maxfail=NUM**
  실패나 오류가 `num`번 발생하면 종료합니다. 빠르게 실패하면서도 실패를 몇 개 확인하고 싶은 CI 환경에 유용합니다.

**--last-failed, --lf**
  마지막 실행에서 실패한 테스트만 다시 실행합니다. 실패한 테스트가 없으면(또는 캐시된 데이터가 없으면) 모든 테스트를 실행합니다. [`cache_dir`](#confval-cache_dir)와 [실패한 테스트를 다시 실행하고 테스트 실행 사이에 상태를 유지하는 방법](../how-to/cache.md#cache)도 참고하세요.

**--failed-first, --ff**
  모든 테스트를 실행하되, 마지막에 실패한 것을 먼저 실행합니다. 테스트 순서가 바뀔 수 있으므로 픽스처 준비/정리가 반복될 수 있습니다.

**--new-first, --nf**
  새 파일의 테스트를 먼저 실행한 다음, 나머지 테스트를 파일 수정 시간 순으로 실행합니다.

**--stepwise, --sw**
  테스트가 실패하면 종료하고, 다음번에는 마지막으로 실패한 테스트부터 계속합니다. 여러 테스트 실패를 한 번에 하나씩 고칠 때 유용합니다.

  자세한 내용은 [단계별 실행](../how-to/cache.md#cache-stepwise)을 참고하세요.

**--stepwise-skip, --sw-skip**
  첫 번째로 실패한 테스트는 무시하고 다음으로 실패한 테스트에서 멈춥니다. 암묵적으로 [`--stepwise`](#cmdoption-stepwise)를 활성화합니다.

**--stepwise-reset, --sw-reset**
  stepwise 상태를 초기화해 stepwise 작업 흐름을 다시 시작합니다. 암묵적으로 [`--stepwise`](#cmdoption-stepwise)를 활성화합니다.

**--last-failed-no-failures, --lfnf**
  [`--last-failed`](#cmdoption-last-failed)와 함께 사용하며, 이전에 알려진 실패가 없거나 캐시된 `lastfailed` 데이터를 찾지 못했을 때 테스트를 실행할지 결정합니다.

  - `all`(기본값): 전체 테스트 스위트를 다시 실행합니다
  - `none`: 알려진 실패가 없다는 메시지만 출력하고 성공으로 종료합니다

**--runxfail**
  xfail 테스트의 결과를 마크되지 않은 것처럼 보고합니다. xfail 처리된 테스트를 디버깅할 때 유용합니다. [XFail: 테스트 함수를 실패할 것으로 예상된다고 마크하기](../how-to/skipping.md#xfail)를 참고하세요.

### 수집

**--collect-only, --co**
  테스트를 수집만 하고 실행하지 않습니다. 어떤 테스트가 수집되어 실행될지 표시합니다.

**--pyargs**
  모든 인수를 Python 패키지로 해석하려고 시도합니다. 설치된 패키지의 테스트를 실행할 때 유용합니다:

  ```python
  pytest --pyargs pkg.testing
  ```

**--ignore=PATH**
  수집 중에 경로를 무시합니다(여러 번 사용 가능). 여러 번 지정할 수 있습니다.

**--ignore-glob=PATTERN**
  수집 중에 경로 패턴을 무시합니다(여러 번 사용 가능). glob 패턴을 지원합니다.

**--deselect=NODEID_PREFIX**
  수집 중에 (노드 id 접두사로) 항목을 선택 해제합니다(여러 번 사용 가능).

**--confcutdir=DIR**
  지정한 디렉터리를 기준으로 한 `conftest.py` 파일만 로드합니다.

**--noconftest**
  `conftest.py` 파일을 로드하지 않습니다.

**--keep-duplicates**
  중복된 테스트를 유지합니다. 기본적으로 pytest는 중복된 테스트 항목을 제거합니다.

**--collect-in-virtualenv**
  로컬 virtualenv 디렉터리의 테스트를 무시하지 않습니다. 기본적으로 pytest는 virtualenv 디렉터리의 테스트를 건너뜁니다.

**--continue-on-collection-errors**
  수집 오류가 발생해도 테스트를 강제로 실행합니다.

**--import-mode**
  테스트 모듈과 conftest 파일을 임포트할 때 sys.path의 앞이나 뒤에 추가합니다.

  - `prepend`(기본값): sys.path의 앞에 추가
  - `append`: sys.path의 뒤에 추가
  - `importlib`: importlib를 사용해 테스트 모듈을 임포트

  자세한 내용은 [pytest 임포트 메커니즘과 sys.path/PYTHONPATH](../explanation/pythonpath.md#pythonpath)를 참고하세요.

### 픽스처

**--fixtures, --funcargs**
  사용할 수 있는 픽스처를 플러그인이 나타나는 순서로 정렬해 표시합니다. `_`로 시작하는 픽스처는 [`--verbose`](#cmdoption-v)를 사용할 때만 표시됩니다.

**--fixtures-per-test**
  테스트별 픽스처를 표시합니다.

**--setup-only**
  픽스처 준비만 하고 테스트는 실행하지 않습니다. [픽스처를 사용하는 방법](../how-to/fixtures.md#how-to-fixtures)을 참고하세요.

**--setup-show**
  테스트를 실행하는 동안 픽스처의 준비 과정을 표시합니다.

**--setup-plan**
  어떤 픽스처와 테스트가 실행될지 표시하지만 아무것도 실행하지 않습니다.

### 디버깅

**--pdb**
  오류나 KeyboardInterrupt가 발생하면 대화형 Python 디버거를 시작합니다. [pytest와 함께 pdb 사용하기](../how-to/failures.md#pdb-option)를 참고하세요.

**--pdbcls=MODULENAME:CLASSNAME**
  [`--pdb`](#cmdoption-pdb)와 함께 사용할 사용자 지정 대화형 Python 디버거를 지정합니다.

  예:

  ```python
  pytest --pdbcls=IPython.terminal.debugger:TerminalPdb
  ```

**--trace**
  각 테스트를 실행할 때 즉시 중단점에서 멈춥니다.

  자세한 내용은 [테스트 시작 시 pdb로 들어가기](../how-to/failures.md#trace-option)를 참고하세요.

**--full-trace**
  트레이스백을 자르지 않습니다(기본값은 자르기).

  자세한 내용은 [Python 트레이스백 출력 변경하기](../how-to/output.md#how-to-modifying-python-tb-printing)를 참고하세요.

**--debug, --debug=DEBUG_FILE_NAME**
  내부 추적 디버그 정보를 이 로그 파일에 저장합니다. 이 파일은 `'w'`로 열리므로 기존 내용이 지워지니 주의하세요. 지정하지 않았을 때의 기본 파일 이름: `pytestdebug.log`.

**--trace-config**
  conftest.py 파일을 고려하는 과정을 추적합니다.

### 출력과 보고

**-v, --verbose**
  상세 수준을 높입니다. 여러 번 지정하면(예: `-vv`) 더욱 상세하게 출력합니다.

  상세 수준을 세밀하게 제어하는 방법은 [세밀한 상세 수준](../how-to/output.md#pytest-fine-grained-verbosity)을 참고하세요.

**-q, --quiet**
  상세 수준을 낮춥니다.

**--verbosity=NUM**
  상세 수준을 명시적으로 설정합니다. 기본값: 0.

**-r CHARS, --report-chars=CHARS**
  문자로 지정한 추가 테스트 요약 정보를 표시합니다:

  - `f`: 실패(failed)
  - `E`: 오류(error)
  - `s`: 건너뜀(skipped)
  - `x`: xfailed
  - `X`: xpassed
  - `p`: 통과(passed)
  - `P`: 출력이 있는 통과
  - `a`: 통과(p/P)를 제외한 전부
  - `A`: 전부
  - `w`: 경고(기본적으로 활성화됨)
  - `N`: 목록을 초기화

  기본값: `'fE'`

  예:

  ```python
  pytest -rA           # show all outcomes
  pytest -rfE          # show only failed and errors (default)
  pytest -rfs          # show failed and skipped
  ```

  자세한 내용은 [상세 요약 보고서 만들기](../how-to/output.md#pytest-detailed-failed-tests-usage)를 참고하세요.

**--no-header**
  헤더를 비활성화합니다.

**--no-summary**
  요약을 비활성화합니다.

**--no-fold-skipped**
  짧은 요약에서 건너뛴 테스트를 접지 않습니다.

**--force-short-summary**
  상세 수준과 관계없이 압축된 요약 출력을 강제합니다.

**-l, --showlocals**
  트레이스백에 로컬 변수를 표시합니다(기본적으로 비활성화됨).

**--no-showlocals**
  트레이스백에서 로컬 변수를 숨깁니다(addopts로 전달된 [`--showlocals`](#cmdoption-l)를 무효화).

**--tb=STYLE**
  트레이스백 출력 모드:

  - `auto`: 지능적인 트레이스백 형식(기본값)
  - `long`: 빠짐없고 정보가 풍부한 트레이스백 형식
  - `short`: 더 짧은 트레이스백 형식
  - `line`: 실패한 줄만
  - `native`: Python의 표준 트레이스백
  - `no`: 트레이스백 없음

  예제는 [Python 트레이스백 출력 변경하기](../how-to/output.md#how-to-modifying-python-tb-printing)를 참고하세요.

**--xfail-tb**
  xfail의 트레이스백을 표시합니다([`--tb`](#cmdoption-tb) != `no`인 경우).

**--show-capture**
  실패한 테스트에서 캡처된 stdout/stderr/log를 표시하는 방법을 제어합니다.

  - `no`: 캡처된 출력을 표시하지 않음
  - `stdout`: 캡처된 stdout 표시
  - `stderr`: 캡처된 stderr 표시
  - `log`: 캡처된 로깅 표시
  - `all`(기본값): 캡처된 모든 출력 표시

**--color=WHEN**
  터미널 출력에 색을 사용합니다:

  - `yes`: 항상 색 사용
  - `no`: 색을 사용하지 않음
  - `auto`(기본값): 터미널이 지원하면 색 사용

**--code-highlight={yes,no}**
  코드를 강조 표시할지 여부입니다([`--color`](#cmdoption-color)도 활성화된 경우에만). 기본값: `yes`.

**--pastebin=MODE**
  failed|all 정보를 bpaste.net pastebin 서비스로 보냅니다.

**--durations=NUM**
  가장 느린 setup/test 소요 시간 N개를 표시합니다(N=0이면 전부). [테스트 실행 시간 프로파일링하기](../how-to/usage.md#durations)를 참고하세요.

**--durations-min=NUM**
  가장 느린 목록에 포함할 최소 소요 시간(초)입니다. 기본값: 0.005(`-vv`를 지정하면 0.0).

### 출력 캡처

**--capture=METHOD**
  테스트별 캡처 방법:

  - `fd`: 파일 디스크립터 수준에서 캡처(기본값)
  - `sys`: sys 수준에서 캡처
  - `no`: 출력을 캡처하지 않음
  - `tee-sys`: 캡처하면서 터미널에도 출력 표시

  [stdout/stderr 출력을 캡처하는 방법](../how-to/capture-stdout-stderr.md#captures)을 참고하세요.

**-s**
  [`--capture=no`](#cmdoption-capture)의 단축 옵션입니다.

### JUnit XML

**--junit-xml=PATH, --junitxml=PATH**
  주어진 경로에 junit-xml 방식의 보고서 파일을 만듭니다.

**--junit-prefix=STR, --junitprefix=STR**
  junit-xml 출력의 classname 앞에 접두사를 붙입니다.

### 캐시

**--cache-show[=PATTERN]**
  캐시 내용을 표시하고, 수집이나 테스트는 수행하지 않습니다. 기본 glob 패턴: `'*'`.

**--cache-clear**
  테스트 실행을 시작할 때 모든 캐시 내용을 제거합니다. [실패한 테스트를 다시 실행하고 테스트 실행 사이에 상태를 유지하는 방법](../how-to/cache.md#cache)을 참고하세요.

### 경고

**--disable-pytest-warnings, --disable-warnings**
  경고 요약을 비활성화합니다.

**-W WARNING, --pythonwarnings=WARNING**
  보고할 경고를 설정합니다. Python 자체의 `-W` 옵션을 참고하세요. 여러 번 지정할 수 있습니다.

**--max-warnings=NUM**
  모든 테스트가 통과했지만 경고 수가 주어진 임곗값을 넘으면 [`pytest.ExitCode`](#pytest.ExitCode "pytest.ExitCode") `MAX_WARNINGS_ERROR`(코드 `6`)로 종료합니다. 기본적으로 제한이 없습니다. [`max_warnings`](#confval-max_warnings) 설정 옵션으로도 설정할 수 있습니다.

### Doctest

**--doctest-modules**
  모든 .py 모듈의 doctest를 실행합니다.

  pytest에서 doctest를 사용하는 방법에 대한 자세한 내용은 [doctest를 실행하는 방법](../how-to/doctest.md#doctest)을 참고하세요.

**--doctest-report**
  doctest가 실패했을 때 diff에 사용할 다른 출력 형식을 선택합니다:

  - `none`
  - `cdiff`
  - `ndiff`
  - `udiff`
  - `only_first_failure`

**--doctest-glob=PATTERN**
  doctest 파일을 일치시키는 패턴입니다. 기본값: `test*.txt`.

**--doctest-ignore-import-errors**
  doctest 수집 오류를 무시합니다.

**--doctest-continue-on-failure**
  주어진 doctest에서 첫 번째 실패 후에도 계속 실행합니다.

### 설정

**-c FILE, --config-file=FILE**
  암묵적인 설정 파일을 찾는 대신 `FILE`에서 설정을 로드합니다.

**--rootdir=ROOTDIR**
  테스트의 루트 디렉터리를 정의합니다. 상대 경로: `'root_dir'`, `'./root_dir'`, `'root_dir/another_dir/'`; 절대 경로: `'/home/user/root_dir'`; 변수가 있는 경로: `'$HOME/root_dir'`를 사용할 수 있습니다.

**--basetemp=DIR**
  이 테스트 실행의 기본 임시 디렉터리입니다. 경고: 이 디렉터리가 있으면 제거됩니다.

  자세한 내용은 [임시 디렉터리 위치와 보존](../how-to/tmp_path.md#temporary-directory-location-and-retention)을 참고하세요.

**-o OPTION=VALUE, --override-ini=OPTION=VALUE**
  `option=value` 방식으로 설정 옵션을 재정의합니다. 여러 번 지정할 수 있습니다.

  예:

  ```python
  pytest -o strict_xfail=true -o cache_dir=cache
  ```

**--strict-config**
  [`strict_config`](#confval-strict_config) 옵션을 활성화합니다.

**--strict-markers**
  [`strict_markers`](#confval-strict_markers) 옵션을 활성화합니다.

**--strict**
  [`strict`](#confval-strict) 옵션을 활성화합니다(모든 엄격성 옵션을 활성화합니다).

**--assert=MODE**
  assertion 디버깅 도구를 제어합니다:

  - `plain`: assertion 디버깅을 수행하지 않음
  - `rewrite`(기본값): 임포트할 때 테스트 모듈의 assert 문을 재작성해 assert 표현식 정보를 제공

### 로깅

이 플래그를 사용하는 방법에 대한 안내는 [로깅을 관리하는 방법](../how-to/logging.md#logging)을 참고하세요.

**--log-level=LEVEL**
  잡아서 표시할 메시지의 레벨입니다. 기본적으로 설정되지 않으므로 루트/부모 로그 핸들러의 유효 레벨에 따라 달라지며, 그 기본값은 `WARNING`입니다.

**--log-format=FORMAT**
  로깅 모듈이 사용하는 로그 형식입니다.

**--log-date-format=FORMAT**
  로깅 모듈이 사용하는 로그 날짜 형식입니다.

**--log-cli-level=LEVEL**
  CLI 로깅 레벨입니다. [실시간 로그](../how-to/logging.md#live-logs)를 참고하세요.

**--log-cli-format=FORMAT**
  로깅 모듈이 CLI 출력에 사용하는 로그 형식입니다.

**--log-cli-date-format=FORMAT**
  로깅 모듈이 CLI 출력에 사용하는 로그 날짜 형식입니다.

**--log-file=PATH**
  로그를 기록할 파일의 경로입니다.

**--log-file-mode**
  로그 파일을 여는 모드:

  - `w`(기본값): 파일을 다시 만듦
  - `a`: 파일에 덧붙임

**--log-file-level=LEVEL**
  로그 파일의 로깅 레벨입니다.

**--log-file-format=FORMAT**
  로깅 모듈이 로그 파일에 사용하는 로그 형식입니다.

**--log-file-date-format=FORMAT**
  로깅 모듈이 로그 파일에 사용하는 로그 날짜 형식입니다.

**--log-auto-indent=VALUE**
  로깅 모듈에 전달된 여러 줄 메시지를 자동 들여쓰기합니다. `true|on`, `false|off` 또는 정수를 받습니다.

**--log-disable=LOGGER**
  이름으로 로거를 비활성화합니다. 여러 번 전달할 수 있습니다.

### 플러그인과 확장 관리

**-p NAME**
  주어진 플러그인 모듈 이름이나 엔트리 포인트를 일찍 로드합니다(여러 번 사용 가능). 플러그인 로드를 막으려면 `no:` 접두사를 사용하세요. 예: `no:doctest`. [`--disable-plugin-autoload`](#cmdoption-disable-plugin-autoload)도 참고하세요.

**--disable-plugin-autoload**
  엔트리 포인트 패키징 메타데이터를 통한 플러그인 자동 로딩을 비활성화합니다. [`-p`](#cmdoption-p)나 환경 변수 [`PYTEST_PLUGINS`](#envvar-PYTEST_PLUGINS)로 명시적으로 지정한 플러그인만 로드됩니다.

### 버전과 도움말

**-V, --version**
  pytest 버전과 플러그인에 대한 정보를 표시합니다. 두 번 지정하면 플러그인에 대한 정보도 표시합니다.

**-h, --help**
  도움말 메시지와 설정 정보를 표시합니다.

### 전체 도움말 출력

모든 명령줄 플래그는 `pytest --help`를 실행해서도 확인할 수 있습니다:

```python
$ pytest --help
usage: pytest [options] [file_or_dir] [file_or_dir] [...]

positional arguments:
  file_or_dir

general:
  -k EXPRESSION         Only run tests matching the given keyword
                        expression, e.g. -k 'test_method or test_other', -k
                        'not (slow or network)'.
                        Names in the expression are matched
                        case-insensitively as substrings of the test's
                        keywords, which are:
                        - its own name, including any parametrization id
                        - the names of its class, module and directories
                        - the names of the markers applied to it or to its
                          parents
                        - attributes assigned directly to the test function
                        - any names in its 'extra_keyword_matches' set
                        Use -m to match marker names exactly, including
                        their arguments.
  -m MARKEXPR           Only run tests matching given mark expression. For
                        example: -m 'mark1 and not mark2'.
  --markers             show markers (builtin, plugin and per-project ones).
  -x, --exitfirst       Exit instantly on first error or failed test
  --maxfail=num         Exit after first num failures or errors
  --strict-config       Enables the strict_config option
  --strict-markers      Enables the strict_markers option
  --strict              Enables the strict option
  --fixtures, --funcargs
                        Show available fixtures, sorted by plugin appearance
                        (fixtures with leading '_' are only shown with '-v')
  --fixtures-per-test   Show fixtures per test
  --pdb                 Start the interactive Python debugger on errors or
                        KeyboardInterrupt
  --pdbcls=modulename:classname
                        Specify a custom interactive Python debugger for use
                        with --pdb.For example:
                        --pdbcls=IPython.terminal.debugger:TerminalPdb
  --trace               Immediately break when running each test
  --capture=method      Per-test capturing method: one of fd|sys|no|tee-sys
  -s                    Shortcut for --capture=no
  --runxfail            Report the results of xfail tests as if they were
                        not marked
  --lf, --last-failed   Rerun only the tests that failed at the last run (or
                        all if none failed)
  --ff, --failed-first  Run all tests, but run the last failures first. This
                        may re-order tests and thus lead to repeated fixture
                        setup/teardown.
  --nf, --new-first     Run tests from new files first, then the rest of the
                        tests sorted by file mtime
  --cache-show=[CACHESHOW]
                        Show cache contents, don't perform collection or
                        tests. Optional argument: glob (default: '*').
  --cache-clear         Remove all cache contents at start of test run
  --lfnf, --last-failed-no-failures={all,none}
                        With ``--lf``, determines whether to execute tests
                        when there are no previously (known) failures or
                        when no cached ``lastfailed`` data was found.
                        ``all`` (the default) runs the full test suite
                        again. ``none`` just emits a message about no known
                        failures and exits successfully.
  --sw, --stepwise      Exit on test failure and continue from last failing
                        test next time
  --sw-skip, --stepwise-skip
                        Ignore the first failing test but stop on the next
                        failing test. Implicitly enables --stepwise.
  --sw-reset, --stepwise-reset
                        Resets stepwise state, restarting the stepwise
                        workflow. Implicitly enables --stepwise.

Reporting:
  --durations=N         Show N slowest setup/test durations (N=0 for all)
  --durations-min=N     Minimal duration in seconds for inclusion in slowest
                        list. Default: 0.005 (or 0.0 if -vv is given).
  -v, --verbose         Increase verbosity
  --no-header           Disable header
  --no-summary          Disable summary
  --no-fold-skipped     Do not fold skipped tests in short summary.
  --force-short-summary
                        Force condensed summary output regardless of
                        verbosity level.
  -q, --quiet           Decrease verbosity
  --verbosity=VERBOSE   Set verbosity. Default: 0.
  -r, --report-chars chars
                        Show extra test summary info as specified by chars:
                        (f)ailed, (E)rror, (s)kipped, (x)failed, (X)passed,
                        (p)assed, (P)assed with output, (a)ll except passed
                        (p/P), or (A)ll. (w)arnings are enabled by default
                        (see --disable-warnings), 'N' can be used to reset
                        the list. (default: 'fE').
  --disable-warnings, --disable-pytest-warnings
                        Disable warnings summary
  -l, --showlocals      Show locals in tracebacks (disabled by default)
  --no-showlocals       Hide locals in tracebacks (negate --showlocals
                        passed through addopts)
  --tb=style            Traceback print mode
                        (auto/long/short/line/native/no)
  --xfail-tb            Show tracebacks for xfail (as long as --tb != no)
  --show-capture={no,stdout,stderr,log,all}
                        Controls how captured stdout/stderr/log is shown on
                        failed tests. Default: all.
  --full-trace          Don't cut any tracebacks (default is to cut)
  --color=color         Color terminal output (yes/no/auto)
  --code-highlight={yes,no}
                        Whether code should be highlighted (only if --color
                        is also enabled). Default: yes.
  --pastebin=mode       Send failed|all info to bpaste.net pastebin service
  --junitxml, --junit-xml=path
                        Create junit-xml style report file at given path
  --junitprefix, --junit-prefix=str
                        Prepend prefix to classnames in junit-xml output

pytest-warnings:
  -W, --pythonwarnings PYTHONWARNINGS
                        Set which warnings to report, see -W option of
                        Python itself
  --max-warnings=num    Exit with error if all tests pass but the number of
                        warnings exceeds this threshold

collection:
  --collect-only, --co  Only collect tests, don't execute them
  --pyargs              Try to interpret all arguments as Python packages
  --ignore=path         Ignore path during collection (multi-allowed)
  --ignore-glob=path    Ignore path pattern during collection
                        (multi-allowed)
  --deselect=nodeid_prefix
                        Deselect item (via node id prefix) during collection
                        (multi-allowed)
  --confcutdir=dir      Only load conftest.py's relative to specified dir
  --noconftest          Don't load any conftest.py files
  --keep-duplicates     Keep duplicate tests
  --collect-in-virtualenv
                        Don't ignore tests in a local virtualenv directory
  --continue-on-collection-errors
                        Force test execution even if collection errors occur
  --import-mode={prepend,append,importlib}
                        Prepend/append to sys.path when importing test
                        modules and conftest files. Default: prepend.
  --doctest-modules     Run doctests in all .py modules
  --doctest-report={none,cdiff,ndiff,udiff,only_first_failure}
                        Choose another output format for diffs on doctest
                        failure
  --doctest-glob=pat    Doctests file matching pattern, default: test*.txt
  --doctest-ignore-import-errors
                        Ignore doctest collection errors
  --doctest-continue-on-failure
                        For a given doctest, continue to run after the first
                        failure

test session debugging and configuration:
  -c, --config-file FILE
                        Load configuration from `FILE` instead of trying to
                        locate one of the implicit configuration files.
  --rootdir=ROOTDIR     Define root directory for tests. Can be relative
                        path: 'root_dir', './root_dir',
                        'root_dir/another_dir/'; absolute path:
                        '/home/user/root_dir'; path with variables:
                        '$HOME/root_dir'.
  --basetemp=dir        Base temporary directory for this test run.
                        (Warning: this directory is removed if it exists.)
  -V, --version         Display pytest version and information about
                        plugins. When given twice, also display information
                        about plugins.
  -h, --help            Show help message and configuration info
  -p name               Early-load given plugin module name or entry point
                        (multi-allowed). To avoid loading of plugins, use
                        the `no:` prefix, e.g. `no:doctest`. See also
                        --disable-plugin-autoload.
  --disable-plugin-autoload
                        Disable plugin auto-loading through entry point
                        packaging metadata. Only plugins explicitly
                        specified in -p or env var PYTEST_PLUGINS will be
                        loaded.
  --trace-config        Trace considerations of conftest.py files
  --debug=[DEBUG_FILE_NAME]
                        Store internal tracing debug information in this log
                        file. This file is opened with 'w' and truncated as
                        a result, care advised. Default: pytestdebug.log.
  -o, --override-ini OVERRIDE_INI
                        Override configuration option with "option=value"
                        style, e.g. `-o strict_xfail=True -o
                        cache_dir=cache`.
  --assert=MODE         Control assertion debugging tools.
                        'plain' performs no assertion debugging.
                        'rewrite' (the default) rewrites assert statements
                        in test modules on import to provide assert
                        expression information.
  --setup-only          Only setup fixtures, do not execute tests
  --setup-show          Show setup of fixtures while executing tests
  --setup-plan          Show what fixtures and tests would be executed but
                        don't execute anything

logging:
  --log-level=LEVEL     Level of messages to catch/display. Not set by
                        default, so it depends on the root/parent log
                        handler's effective level, where it is "WARNING" by
                        default.
  --log-format=LOG_FORMAT
                        Log format used by the logging module
  --log-date-format=LOG_DATE_FORMAT
                        Log date format used by the logging module
  --log-cli-level=LOG_CLI_LEVEL
                        CLI logging level
  --log-cli-format=LOG_CLI_FORMAT
                        Log format used by the logging module
  --log-cli-date-format=LOG_CLI_DATE_FORMAT
                        Log date format used by the logging module
  --log-file=LOG_FILE   Path to a file when logging will be written to
  --log-file-mode={w,a}
                        Log file open mode
  --log-file-level=LOG_FILE_LEVEL
                        Log file logging level
  --log-file-format=LOG_FILE_FORMAT
                        Log format used by the logging module
  --log-file-date-format=LOG_FILE_DATE_FORMAT
                        Log date format used by the logging module
  --log-auto-indent=LOG_AUTO_INDENT
                        Auto-indent multiline messages passed to the logging
                        module. Accepts true|on, false|off or an integer.
  --log-disable=LOGGER_DISABLE
                        Disable a logger by name. Can be passed multiple
                        times.

[pytest] configuration options in the first pytest.toml|pytest.ini|tox.ini|setup.cfg|pyproject.toml file found:

  markers (linelist):   Register new markers for test functions
  empty_parameter_set_mark ('skip' | 'xfail' | 'fail_at_collect'):
                        Default marker for empty parametersets
  strict_config (bool): Any warnings encountered while parsing the `pytest`
                        section of the configuration file raise errors
  strict_markers (bool):
                        Markers not registered in the `markers` section of
                        the configuration file raise errors
  strict (bool):        Enables all strictness options, currently:
                        strict_config, strict_markers, strict_xfail,
                        strict_parametrization_ids
  filterwarnings (linelist):
                        Each line specifies a pattern for
                        warnings.filterwarnings. Processed after
                        -W/--pythonwarnings.
  max_warnings (int | string):
                        Exit with error if all tests pass but the number of
                        warnings exceeds this threshold
  norecursedirs (args): Directory patterns to avoid for recursion
  testpaths (args):     Directories to search for tests when no files or
                        directories are given on the command line
  collect_imported_tests (bool):
                        Whether to collect tests in imported modules outside
                        `testpaths`
  consider_namespace_packages (bool):
                        Consider namespace packages when resolving module
                        names during import
  usefixtures (args):   List of default fixtures to be used with this
                        project
  python_files (args):  Glob-style file patterns for Python test module
                        discovery
  python_classes (args):
                        Prefixes or glob names for Python test class
                        discovery
  python_functions (args):
                        Prefixes or glob names for Python test function and
                        method discovery
  disable_test_id_escaping_and_forfeit_all_rights_to_community_support (bool):
                        Disable string escape non-ASCII characters, might
                        cause unwanted side effects(use at your own risk)
  strict_parametrization_ids (bool):
                        Emit an error if non-unique parameter set IDs are
                        detected
  parametrize_long_str_id_strategy ('short' | 'sha256' | 'legacy' | 'disallow'):
                        strategy for long str/bytes parameter values in
                        auto-generated ids
                        - short (default): values over 100 chars fall back
                          to argname+index
                        - sha256: replace value with its sha256 hex digest
                        - legacy: keep the full value (for temporary
                          backward compatibility)
                        - disallow: raise an error requesting explicit ids
  console_output_style ('classic' | 'progress' | 'count' | 'times' | 'progress-even-when-capture-no'):
                        Console output: "classic", or with additional
                        progress information ("progress" (percentage) |
                        "count" | "times" | "progress-even-when-capture-no"
                        (forces progress even when capture=no)
  verbosity_test_cases (int | 'auto'):
                        Specify a verbosity level for test case execution,
                        overriding the main level. Higher levels will
                        provide more detailed information about each test
                        case executed.
  strict_xfail (bool):  Default for the strict parameter of xfail markers
                        when not given explicitly (default: False) (alias:
                        xfail_strict)
  tmp_path_retention_count (int | string):
                        How many sessions should we keep the `tmp_path`
                        directories, according to
                        `tmp_path_retention_policy`.
  tmp_path_retention_policy ('all' | 'failed' | 'none'):
                        Controls which directories created by the `tmp_path`
                        fixture are kept around, based on test outcome.
  enable_assertion_pass_hook (bool):
                        Enables the pytest_assertion_pass hook. Make sure to
                        delete any previously generated pyc cache files.
  truncation_limit_lines (int | string):
                        Set threshold of LINES after which truncation will
                        take effect
  truncation_limit_chars (int | string):
                        Set threshold of CHARS after which truncation will
                        take effect
  assertion_text_diff_style ('ndiff' | 'block'):
                        Choose how pytest renders diffs for string equality
                        assertions
  verbosity_assertions (int | 'auto'):
                        Specify a verbosity level for assertions, overriding
                        the main level. Higher levels will provide more
                        detailed explanation when an assertion fails.
  junit_suite_name (string):
                        Test suite name for JUnit report
  junit_logging ('no' | 'log' | 'system-out' | 'system-err' | 'out-err' | 'all'):
                        Write captured log messages to JUnit report
  junit_log_passing_tests (bool):
                        Capture log information for passing tests to JUnit
                        report:
  junit_duration_report ('total' | 'call'):
                        Duration time to report
  junit_family ('legacy' | 'xunit1' | 'xunit2'):
                        Emit XML for schema
  doctest_optionflags (args):
                        Option flags for doctests
  doctest_encoding (string):
                        Encoding used for doctest files
  cache_dir (string):   Cache directory path
  log_level (int | string):
                        Default value for --log-level
  log_format (string):  Default value for --log-format
  log_date_format (string):
                        Default value for --log-date-format
  log_cli (bool):       Enable log display during test run (also known as
                        "live logging")
  log_cli_level (int | string):
                        Default value for --log-cli-level
  log_cli_format (string):
                        Default value for --log-cli-format
  log_cli_date_format (string):
                        Default value for --log-cli-date-format
  log_file (string):    Default value for --log-file
  log_file_mode ('w' | 'a'):
                        Default value for --log-file-mode
  log_file_level (int | string):
                        Default value for --log-file-level
  log_file_format (string):
                        Default value for --log-file-format
  log_file_date_format (string):
                        Default value for --log-file-date-format
  log_auto_indent (int | bool | string):
                        Default value for --log-auto-indent
  faulthandler_timeout (float | string):
                        Dump the traceback of all threads if a test takes
                        more than TIMEOUT seconds to finish
  faulthandler_exit_on_timeout (bool):
                        Exit the test process if a test takes more than
                        faulthandler_timeout seconds to finish
  verbosity_subtests (int | 'auto'):
                        Specify verbosity level for subtests. Higher levels
                        will generate output for passed subtests. Failed
                        subtests are always reported.
  addopts (args):       Extra command line options
  minversion (string):  Minimally required pytest version
  pythonpath (paths):   Add paths to sys.path
  required_plugins (args):
                        Plugins that must be present for pytest to run

Environment variables:
  CI                       When set to a non-empty value, pytest knows it is running in a CI process and does not truncate summary info
  BUILD_NUMBER             Equivalent to CI
  PYTEST_ADDOPTS           Extra command line options
  PYTEST_PLUGINS           Comma-separated plugins to load during startup
  PYTEST_DISABLE_PLUGIN_AUTOLOAD Set to disable plugin auto-loading
  PYTEST_DEBUG             Set to enable debug tracing of pytest's internals
  PYTEST_DEBUG_TEMPROOT    Override the system temporary directory
  PYTEST_THEME             The Pygments style to use for code output
  PYTEST_THEME_MODE        Set the PYTEST_THEME to be either 'dark' or 'light'

to see available markers type: pytest --markers
to see available fixtures type: pytest --fixtures
(shown according to specified file_or_dir or current dir if not specified; fixtures with leading '_' are only shown with the '-v' option
```
