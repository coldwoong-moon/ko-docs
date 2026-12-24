<!-- 원문: https://docs.pytest.org/en/stable/how-to/output.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest의 출력 관리하기

## Python 트레이스백 출력 변경하기

트레이스백 출력을 변경하는 예:

```bash
pytest --showlocals     # show local variables in tracebacks
pytest -l               # show local variables (shortcut)
pytest --no-showlocals  # hide local variables (if addopts enables them)

pytest --capture=fd  # default, capture at the file descriptor level
pytest --capture=sys # capture at the sys level
pytest --capture=no  # don't capture
pytest -s            # don't capture (shortcut)
pytest --capture=tee-sys # capture to logs but also output to sys level streams

pytest --tb=auto    # (default) 'long' tracebacks for the first and last
                     # entry, but 'short' style for the other entries
pytest --tb=long    # exhaustive, informative traceback formatting
pytest --tb=short   # shorter traceback format
pytest --tb=line    # only one line per failure
pytest --tb=native  # Python standard library formatting
pytest --tb=no      # no traceback at all
```

[`--full-trace`](../reference/reference.md#cmdoption-full-trace)를 사용하면 오류가 발생했을 때 매우 긴 트레이스가 출력됩니다([`--tb=long`](../reference/reference.md#cmdoption-tb)보다 더 깁니다). 또한 **KeyboardInterrupt**(Ctrl+C)가 발생했을 때도 스택 트레이스가 출력됩니다. 테스트가 너무 오래 걸려 어디서 *멈춰 있는지* 알아내려고 Ctrl+C로 중단할 때 매우 유용합니다. 기본적으로는 (pytest가 KeyboardInterrupt를 포착하므로) 아무 출력도 표시되지 않습니다. 이 옵션을 사용하면 트레이스가 반드시 표시됩니다.

## 상세 수준

출력의 상세 수준을 변경하는 예:

```bash
pytest --quiet          # quiet - less verbose - mode
pytest -q               # quiet - less verbose - mode (shortcut)
pytest -v               # increase verbosity, display individual test names
pytest -vv              # more verbose, display more details from the test output
pytest -vvv             # not a standard , but may be used for even more detail in certain setups
```

[`-v`](../reference/reference.md#cmdoption-v) 플래그는 테스트 세션 진행 상황, 테스트가 실패했을 때의 assertion 세부 정보, [`--fixtures`](../reference/reference.md#cmdoption-fixtures)를 사용할 때의 픽스처 세부 정보 등 여러 측면에서 pytest 출력의 상세 수준을 제어합니다.

다음과 같은 간단한 파일을 살펴보겠습니다.

```python
# content of test_verbosity_example.py
def test_ok():
    pass

def test_words_fail():
    fruits1 = ["banana", "apple", "grapes", "melon", "kiwi"]
    fruits2 = ["banana", "apple", "orange", "melon", "kiwi"]
    assert fruits1 == fruits2

def test_numbers_fail():
    number_to_text1 = {str(x): x for x in range(5)}
    number_to_text2 = {str(x * 10): x * 10 for x in range(5)}
    assert number_to_text1 == number_to_text2

def test_long_text_fail():
    long_text = "Lorem ipsum dolor sit amet " * 10
    assert "hello world" in long_text
```

pytest를 평소처럼 실행하면 다음과 같은 출력이 나옵니다(나머지 부분에 집중하기 위해 헤더는 생략했습니다).

```pytest
$ pytest --no-header
=========================== test session starts ============================
collected 4 items

test_verbosity_example.py .FFF                                       [100%]

================================= FAILURES =================================
_____________________________ test_words_fail ______________________________

    def test_words_fail():
        fruits1 = ["banana", "apple", "grapes", "melon", "kiwi"]
        fruits2 = ["banana", "apple", "orange", "melon", "kiwi"]
>       assert fruits1 == fruits2
E       AssertionError: assert ['banana', 'a...elon', 'kiwi'] == ['banana', 'a...elon', 'kiwi']
E
E         At index 2 diff: 'grapes' != 'orange'
E         Use -v to get more diff

test_verbosity_example.py:8: AssertionError
____________________________ test_numbers_fail _____________________________

    def test_numbers_fail():
        number_to_text1 = {str(x): x for x in range(5)}
        number_to_text2 = {str(x * 10): x * 10 for x in range(5)}
>       assert number_to_text1 == number_to_text2
E       AssertionError: assert {'0': 0, '1':..., '3': 3, ...} == {'0': 0, '10'...'30': 30, ...}
E
E         Omitting 1 identical items, use -vv to show
E         Left contains 4 more items:
E         {'1': 1, '2': 2, '3': 3, '4': 4}
E         Right contains 4 more items:
E         {'10': 10, '20': 20, '30': 30, '40': 40}
E         Use -v to get more diff

test_verbosity_example.py:14: AssertionError
___________________________ test_long_text_fail ____________________________

    def test_long_text_fail():
        long_text = "Lorem ipsum dolor sit amet " * 10
>       assert "hello world" in long_text
E       AssertionError: assert 'hello world' in 'Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet Lorem ips... sit amet Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet '

test_verbosity_example.py:19: AssertionError
========================= short test summary info ==========================
FAILED test_verbosity_example.py::test_words_fail - AssertionError: asser...
FAILED test_verbosity_example.py::test_numbers_fail - AssertionError: ass...
FAILED test_verbosity_example.py::test_long_text_fail - AssertionError: a...
======================= 3 failed, 1 passed in 0.12s ========================
```

다음 점에 주목하세요.

- 파일 안의 각 테스트는 출력에서 문자 하나로 표시됩니다. `.`는 통과, `F`는 실패입니다.
- `test_words_fail`이 실패했으며, 두 리스트의 인덱스 2가 다르다는 짧은 요약이 표시됩니다.
- `test_numbers_fail`이 실패했으며, 딕셔너리 항목의 왼쪽/오른쪽 차이점 요약이 표시됩니다. 같은 항목은 생략됩니다.
- `test_long_text_fail`이 실패했으며, `in` 문의 오른쪽이 내부 임곗값(현재 240자)보다 길기 때문에 `` ...` ``로 잘렸습니다.

이제 pytest의 상세 수준을 높여 보겠습니다.

```pytest
$ pytest --no-header -v
=========================== test session starts ============================
collecting ... collected 4 items

test_verbosity_example.py::test_ok PASSED                            [ 25%]
test_verbosity_example.py::test_words_fail FAILED                    [ 50%]
test_verbosity_example.py::test_numbers_fail FAILED                  [ 75%]
test_verbosity_example.py::test_long_text_fail FAILED                [100%]

================================= FAILURES =================================
_____________________________ test_words_fail ______________________________

    def test_words_fail():
        fruits1 = ["banana", "apple", "grapes", "melon", "kiwi"]
        fruits2 = ["banana", "apple", "orange", "melon", "kiwi"]
>       assert fruits1 == fruits2
E       AssertionError: assert ['banana', 'a...elon', 'kiwi'] == ['banana', 'a...elon', 'kiwi']
E
E         At index 2 diff: 'grapes' != 'orange'
E
E         Full diff: (-: missing in left side, +: extra in left side)
E           [
E               'banana',
E               'apple',...
E
E         ...Full output truncated, use '-vv' to show

test_verbosity_example.py:8: AssertionError
____________________________ test_numbers_fail _____________________________

    def test_numbers_fail():
        number_to_text1 = {str(x): x for x in range(5)}
        number_to_text2 = {str(x * 10): x * 10 for x in range(5)}
>       assert number_to_text1 == number_to_text2
E       AssertionError: assert {'0': 0, '1':..., '3': 3, ...} == {'0': 0, '10'...'30': 30, ...}
E
E         Omitting 1 identical items, use -vv to show
E         Left contains 4 more items:
E         {'1': 1, '2': 2, '3': 3, '4': 4}
E         Right contains 4 more items:
E         {'10': 10, '20': 20, '30': 30, '40': 40}
E         ...
E
E         ...Full output truncated, use '-vv' to show

test_verbosity_example.py:14: AssertionError
___________________________ test_long_text_fail ____________________________

    def test_long_text_fail():
        long_text = "Lorem ipsum dolor sit amet " * 10
>       assert "hello world" in long_text
E       AssertionError: assert 'hello world' in 'Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet '

test_verbosity_example.py:19: AssertionError
========================= short test summary info ==========================
FAILED test_verbosity_example.py::test_words_fail - AssertionError: asser...
FAILED test_verbosity_example.py::test_numbers_fail - AssertionError: ass...
FAILED test_verbosity_example.py::test_long_text_fail - AssertionError: a...
======================= 3 failed, 1 passed in 0.12s ========================
```

이제 다음 점에 주목하세요.

- 파일 안의 각 테스트가 출력에서 한 줄씩 차지합니다.
- `test_words_fail`은 이제 어떤 인덱스가 다른지와 함께 실패한 두 리스트 전체를 표시합니다.
- `test_numbers_fail`은 이제 두 딕셔너리의 텍스트 diff를 잘린 형태로 표시합니다.
- `test_long_text_fail`은 더 이상 `in` 문의 오른쪽을 자르지 않습니다. 이제 자르기에 대한 내부 임곗값이 더 크기 때문입니다(현재 2400자).

이제 상세 수준을 더 높이면 다음과 같습니다.

```pytest
$ pytest --no-header -vv
=========================== test session starts ============================
collecting ... collected 4 items

test_verbosity_example.py::test_ok PASSED                            [ 25%]
test_verbosity_example.py::test_words_fail FAILED                    [ 50%]
test_verbosity_example.py::test_numbers_fail FAILED                  [ 75%]
test_verbosity_example.py::test_long_text_fail FAILED                [100%]

================================= FAILURES =================================
_____________________________ test_words_fail ______________________________

    def test_words_fail():
        fruits1 = ["banana", "apple", "grapes", "melon", "kiwi"]
        fruits2 = ["banana", "apple", "orange", "melon", "kiwi"]
>       assert fruits1 == fruits2
E       AssertionError: assert ['banana', 'apple', 'grapes', 'melon', 'kiwi'] == ['banana', 'apple', 'orange', 'melon', 'kiwi']
E
E         At index 2 diff: 'grapes' != 'orange'
E
E         Full diff: (-: missing in left side, +: extra in left side)
E           [
E               'banana',
E               'apple',
E         -     'orange',
E         ?      ^  ^^
E         +     'grapes',
E         ?      ^  ^ +
E               'melon',
E               'kiwi',
E           ]

test_verbosity_example.py:8: AssertionError
____________________________ test_numbers_fail _____________________________

    def test_numbers_fail():
        number_to_text1 = {str(x): x for x in range(5)}
        number_to_text2 = {str(x * 10): x * 10 for x in range(5)}
>       assert number_to_text1 == number_to_text2
E       AssertionError: assert {'0': 0, '1': 1, '2': 2, '3': 3, '4': 4} == {'0': 0, '10': 10, '20': 20, '30': 30, '40': 40}
E
E         Common items:
E         {'0': 0}
E         Left contains 4 more items:
E         {'1': 1, '2': 2, '3': 3, '4': 4}
E         Right contains 4 more items:
E         {'10': 10, '20': 20, '30': 30, '40': 40}
E
E         Full diff: (-: missing in left side, +: extra in left side)
E           {
E               '0': 0,
E         -     '10': 10,
E         ?       -    -
E         +     '1': 1,
E         -     '20': 20,
E         ?       -    -
E         +     '2': 2,
E         -     '30': 30,
E         ?       -    -
E         +     '3': 3,
E         -     '40': 40,
E         ?       -    -
E         +     '4': 4,
E           }

test_verbosity_example.py:14: AssertionError
___________________________ test_long_text_fail ____________________________

    def test_long_text_fail():
        long_text = "Lorem ipsum dolor sit amet " * 10
>       assert "hello world" in long_text
E       AssertionError: assert 'hello world' in 'Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet '

test_verbosity_example.py:19: AssertionError
========================= short test summary info ==========================
FAILED test_verbosity_example.py::test_words_fail - AssertionError: assert ['banana', 'apple', 'grapes', 'melon', 'kiwi'] == ['banana', 'apple', 'orange', 'melon', 'kiwi']

  At index 2 diff: 'grapes' != 'orange'

  Full diff: (-: missing in left side, +: extra in left side)
    [
        'banana',
        'apple',
  -     'orange',
  ?      ^  ^^
  +     'grapes',
  ?      ^  ^ +
        'melon',
        'kiwi',
    ]
FAILED test_verbosity_example.py::test_numbers_fail - AssertionError: assert {'0': 0, '1': 1, '2': 2, '3': 3, '4': 4} == {'0': 0, '10': 10, '20': 20, '30': 30, '40': 40}

  Common items:
  {'0': 0}
  Left contains 4 more items:
  {'1': 1, '2': 2, '3': 3, '4': 4}
  Right contains 4 more items:
  {'10': 10, '20': 20, '30': 30, '40': 40}

  Full diff: (-: missing in left side, +: extra in left side)
    {
        '0': 0,
  -     '10': 10,
  ?       -    -
  +     '1': 1,
  -     '20': 20,
  ?       -    -
  +     '2': 2,
  -     '30': 30,
  ?       -    -
  +     '3': 3,
  -     '40': 40,
  ?       -    -
  +     '4': 4,
    }
FAILED test_verbosity_example.py::test_long_text_fail - AssertionError: assert 'hello world' in 'Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet '
======================= 3 failed, 1 passed in 0.12s ========================
```

이제 다음 점에 주목하세요.

- 파일 안의 각 테스트가 출력에서 한 줄씩 차지합니다.
- 이 경우 `test_words_fail`은 이전과 같은 출력을 냅니다.
- `test_numbers_fail`은 이제 두 딕셔너리의 전체 텍스트 diff를 표시합니다.
- `test_long_text_fail`도 이전처럼 오른쪽을 자르지 않습니다. 하지만 이제 pytest는 크기와 관계없이 어떤 텍스트도 자르지 않습니다.

지금까지는 상세 수준이 일반적인 테스트 세션 출력에 어떤 영향을 주는지 보여 주는 예였습니다. 상세 수준은 다른 상황에서도 사용됩니다. 예를 들어 `pytest --fixtures -v`를 사용하면 `_`로 시작하는 픽스처까지 표시됩니다.

더 높은 상세 수준(`-vvv`, `-vvvv`, …)도 사용할 수 있지만 현재 pytest 자체에서는 아무 효과가 없습니다. 다만 일부 플러그인은 더 높은 상세 수준을 활용할 수 있습니다.

### 세밀한 상세 수준

애플리케이션 전체의 상세 수준을 지정하는 것 외에 특정 측면을 독립적으로 제어할 수도 있습니다. 출력의 특정 측면에 대한 상세 수준을 설정 파일에 설정하면 됩니다.

[`verbosity_assertions`](../reference/reference.md#confval-verbosity_assertions): pytest를 실행할 때 assertion 출력이 얼마나 상세해야 하는지 제어합니다. 값을 `2`로 하고 `pytest --no-header`를 실행하면 앞의 예제와 같은 출력이 나오지만, 파일 안의 각 테스트는 출력에서 문자 하나로 표시됩니다.

[`assertion_text_diff_style`](../reference/reference.md#confval-assertion_text_diff_style): pytest가 `str == str` 실패를 표시하는 방식을 제어합니다.

> - `ndiff`(기본값)는 인라인 diff 표시를 사용해 차이점을 출력합니다.
> - `block`은 문자열 비교를 별도의 `Left:`와 `Right:` 블록으로 출력합니다. 공백이나 들여쓰기 차이가 대부분일 때 읽기 더 쉬울 수 있습니다.
>
> 이 옵션은 (다른 설정 옵션과 마찬가지로) `-o assertion_text_diff_style=block`을 사용해 명령줄에서 직접 설정할 수 있습니다.

[`verbosity_test_cases`](../reference/reference.md#confval-verbosity_test_cases): pytest를 실행할 때 테스트 실행 출력이 얼마나 상세해야 하는지 제어합니다. 값을 `2`로 하고 `pytest --no-header`를 실행하면 첫 번째 상세 수준 예제와 같은 출력이 나오지만, 파일 안의 각 테스트가 출력에서 한 줄씩 차지합니다.

## 상세 요약 보고서 만들기

[`-r`](../reference/reference.md#cmdoption-r) 플래그를 사용하면 테스트 세션 끝에 “짧은 테스트 요약 정보”를 표시할 수 있어, 큰 테스트 스위트에서 모든 실패, 건너뜀, xfail 등을 한눈에 파악하기 쉽습니다.

기본값은 실패와 오류를 나열하는 `fE`입니다.

예제:

```python
# content of test_example.py
import pytest

@pytest.fixture
def error_fixture():
    assert 0

def test_ok():
    print("ok")

def test_fail():
    assert 0

def test_error(error_fixture):
    pass

def test_skip():
    pytest.skip("skipping this test")

def test_xfail():
    pytest.xfail("xfailing this test")

@pytest.mark.xfail(reason="always xfail")
def test_xpass():
    pass
```

```pytest
$ pytest -ra
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 6 items

test_example.py .FEsxX                                               [100%]

================================== ERRORS ==================================
_______________________ ERROR at setup of test_error _______________________

    @pytest.fixture
    def error_fixture():
>       assert 0
E       assert 0

test_example.py:6: AssertionError
================================= FAILURES =================================
________________________________ test_fail _________________________________

    def test_fail():
>       assert 0
E       assert 0

test_example.py:14: AssertionError
================================= XPASSES ==================================
========================= short test summary info ==========================
SKIPPED [1] test_example.py:22: skipping this test
XFAIL test_example.py::test_xfail - xfailing this test
XPASS test_example.py::test_xpass - always xfail
ERROR test_example.py::test_error - assert 0
FAILED test_example.py::test_fail - assert 0
== 1 failed, 1 passed, 1 skipped, 1 xfailed, 1 xpassed, 1 error in 0.12s ===
```

[`-r`](../reference/reference.md#cmdoption-r) 옵션은 뒤에 여러 문자를 받으며, 위에서 사용한 `a`는 “통과를 제외한 모두”를 뜻합니다.

사용할 수 있는 문자의 전체 목록은 다음과 같습니다.

> - `f` - 실패
> - `E` - 오류
> - `s` - 건너뜀
> - `x` - xfailed
> - `X` - xpassed
> - `p` - 통과
> - `P` - 출력이 있는 통과

그룹을 선택(해제)하는 특수 문자:

> - `a` - `pP`를 제외한 모두
> - `A` - 모두
> - `N` - 없음. (`fE`가 기본값이므로) 아무것도 표시하지 않을 때 사용할 수 있습니다

둘 이상의 문자를 사용할 수 있습니다. 예를 들어 실패한 테스트와 건너뛴 테스트만 보려면 다음을 실행합니다.

```pytest
$ pytest -rfs
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 6 items

test_example.py .FEsxX                                               [100%]

================================== ERRORS ==================================
_______________________ ERROR at setup of test_error _______________________

    @pytest.fixture
    def error_fixture():
>       assert 0
E       assert 0

test_example.py:6: AssertionError
================================= FAILURES =================================
________________________________ test_fail _________________________________

    def test_fail():
>       assert 0
E       assert 0

test_example.py:14: AssertionError
========================= short test summary info ==========================
FAILED test_example.py::test_fail - assert 0
SKIPPED [1] test_example.py:22: skipping this test
== 1 failed, 1 passed, 1 skipped, 1 xfailed, 1 xpassed, 1 error in 0.12s ===
```

`p`를 사용하면 통과한 테스트를 나열하고, `P`는 통과했지만 캡처된 출력이 있는 테스트를 담은 “PASSES” 절을 추가합니다.

```pytest
$ pytest -rpP
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 6 items

test_example.py .FEsxX                                               [100%]

================================== ERRORS ==================================
_______________________ ERROR at setup of test_error _______________________

    @pytest.fixture
    def error_fixture():
>       assert 0
E       assert 0

test_example.py:6: AssertionError
================================= FAILURES =================================
________________________________ test_fail _________________________________

    def test_fail():
>       assert 0
E       assert 0

test_example.py:14: AssertionError
================================== PASSES ==================================
_________________________________ test_ok __________________________________
--------------------------- Captured stdout call ---------------------------
ok
========================= short test summary info ==========================
PASSED test_example.py::test_ok
== 1 failed, 1 passed, 1 skipped, 1 xfailed, 1 xpassed, 1 error in 0.12s ===
```

참고

기본적으로 건너뛴 테스트의 매개변수화된 변형은 건너뛴 이유가 같으면 하나로 묶입니다. [`--no-fold-skipped`](../reference/reference.md#cmdoption-no-fold-skipped)를 사용하면 건너뛴 각 테스트를 따로 출력할 수 있습니다.

## 자르기 한도 변경하기

기본 자르기 한도는 8줄 또는 640자 중 먼저 도달하는 쪽입니다. 사용자 지정 자르기 한도를 설정하려면 다음 설정 파일 옵션을 사용할 수 있습니다.

tomlini

```toml
[pytest]
truncation_limit_lines = 10
truncation_limit_chars = 90
```

```ini
[pytest]
truncation_limit_lines = 10
truncation_limit_chars = 90
```

이렇게 하면 pytest가 assertion을 10줄 또는 90자 중 먼저 도달하는 쪽에서 자릅니다.

[`truncation_limit_lines`](../reference/reference.md#confval-truncation_limit_lines)와 [`truncation_limit_chars`](../reference/reference.md#confval-truncation_limit_chars)를 모두 `0`으로 설정하면 자르기가 비활성화됩니다. 하지만 둘 중 하나만 설정하면 한 가지 자르기 방식만 비활성화되고 다른 방식은 그대로 유지됩니다.

## JUnitXML 형식 파일 만들기

[Jenkins](https://jenkins-ci.org)나 다른 지속적 통합 서버가 읽을 수 있는 결과 파일을 만들려면 다음과 같이 호출합니다.

```bash
pytest --junit-xml=path
```

그러면 `path`에 XML 파일이 만들어집니다.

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

버전 4.0에 추가.

JUnit XML 명세는 `"time"` 어트리뷰트가 준비와 정리를 포함한 전체 테스트 실행 시간을 보고해야 한다고 규정하는 것으로 보입니다([1](https://github.com/windyroad/JUnit-Schema/blob/master/JUnit.xsd), [2](https://www.ibm.com/support/knowledgecenter/en/SSQ2R2_14.1.0/com.ibm.rsar.analysis.codereview.cobol.doc/topics/cac_useresults_junit.html)). 이것이 pytest의 기본 동작입니다. 대신 호출 시간만 보고하려면 다음과 같이 `junit_duration_report` 옵션을 설정하세요.

tomlini

```toml
[pytest]
junit_duration_report = "call"
```

```ini
[pytest]
junit_duration_report = call
```

### record_property

테스트에 대한 추가 정보를 기록하려면 `record_property` 픽스처를 사용할 수 있습니다.

```python
def test_function(record_property):
    record_property("example_key", 1)
    assert True
```

이렇게 하면 생성된 `testcase` 태그에 추가 프로퍼티 `example_key="1"`이 더해집니다.

```xml
<testcase classname="test_function" file="test_function.py" line="0" name="test_function" time="0.0009">
  <properties>
    <property name="example_key" value="1" />
  </properties>
</testcase>
```

또는 이 기능을 사용자 지정 마커와 통합할 수도 있습니다.

```python
# content of conftest.py

def pytest_collection_modifyitems(session, config, items):
    for item in items:
        for marker in item.iter_markers(name="test_id"):
            test_id = marker.args[0]
            item.user_properties.append(("test_id", test_id))
```

그리고 테스트에서 다음과 같이 사용합니다.

```python
# content of test_function.py
import pytest

@pytest.mark.test_id(1501)
def test_function():
    assert True
```

결과는 다음과 같습니다.

```xml
<testcase classname="test_function" file="test_function.py" line="0" name="test_function" time="0.0009">
  <properties>
    <property name="test_id" value="1501" />
  </properties>
</testcase>
```

경고

이 기능을 사용하면 최신 JUnitXML 스키마의 스키마 검증에 실패한다는 점에 유의하세요. 일부 CI 서버와 함께 사용할 때 문제가 될 수 있습니다.

### record_xml_attribute

testcase 요소에 xml 어트리뷰트를 추가하려면 `record_xml_attribute` 픽스처를 사용할 수 있습니다. 기존 값을 재정의하는 데도 사용할 수 있습니다.

```python
def test_function(record_xml_attribute):
    record_xml_attribute("assertions", "REQ-1234")
    record_xml_attribute("classname", "custom_classname")
    print("hello world")
    assert True
```

`record_property`와 달리 이 픽스처는 새 자식 요소를 추가하지 않습니다. 대신 생성된 `testcase` 태그 안에 `assertions="REQ-1234"` 어트리뷰트를 추가하고 기본 `classname`을 `"classname=custom_classname"`으로 재정의합니다.

```xml
<testcase classname="custom_classname" file="test_function.py" line="0" name="test_function" time="0.003" assertions="REQ-1234">
    <system-out>
        hello world
    </system-out>
</testcase>
```

경고

`record_xml_attribute`는 실험적인 기능이며, 향후 버전에서 인터페이스가 더 강력하고 일반적인 것으로 대체될 수 있습니다. 하지만 기능 자체는 유지될 것입니다.

ci 도구로 xml 보고서를 파싱할 때는 `record_xml_property` 대신 이 픽스처를 사용하는 것이 도움이 될 수 있습니다. 하지만 일부 파서는 허용하는 요소와 어트리뷰트에 대해 상당히 엄격합니다. 많은 도구가 (아래 예제와 같은) xsd 스키마를 사용해 들어오는 xml을 검증합니다. 사용하는 파서가 허용하는 어트리뷰트 이름을 사용하고 있는지 확인하세요.

다음은 Jenkins가 XML 보고서를 검증할 때 사용하는 스키마입니다.

```xml
<xs:element name="testcase">
    <xs:complexType>
        <xs:sequence>
            <xs:element ref="skipped" minOccurs="0" maxOccurs="1"/>
            <xs:element ref="error" minOccurs="0" maxOccurs="unbounded"/>
            <xs:element ref="failure" minOccurs="0" maxOccurs="unbounded"/>
            <xs:element ref="system-out" minOccurs="0" maxOccurs="unbounded"/>
            <xs:element ref="system-err" minOccurs="0" maxOccurs="unbounded"/>
        </xs:sequence>
        <xs:attribute name="name" type="xs:string" use="required"/>
        <xs:attribute name="assertions" type="xs:string" use="optional"/>
        <xs:attribute name="time" type="xs:string" use="optional"/>
        <xs:attribute name="classname" type="xs:string" use="optional"/>
        <xs:attribute name="status" type="xs:string" use="optional"/>
    </xs:complexType>
</xs:element>
```

경고

이 기능을 사용하면 최신 JUnitXML 스키마의 스키마 검증에 실패한다는 점에 유의하세요. 일부 CI 서버와 함께 사용할 때 문제가 될 수 있습니다.

#### record_testsuite_property

버전 4.5에 추가.

모든 테스트와 관련된 프로퍼티를 담을 수 있는 properties 노드를 테스트 스위트 수준에 추가하려면 세션 스코프 픽스처 `record_testsuite_property`를 사용할 수 있습니다.

세션 스코프 픽스처 `record_testsuite_property`를 사용하면 모든 테스트와 관련된 프로퍼티를 추가할 수 있습니다.

```python
import pytest

@pytest.fixture(scope="session", autouse=True)
def log_global_env_facts(record_testsuite_property):
    record_testsuite_property("ARCH", "PPC")
    record_testsuite_property("STORAGE_TYPE", "CEPH")

class TestMe:
    def test_foo(self):
        assert True
```

이 픽스처는 생성된 xml의 테스트 스위트 수준에 추가되는 `<property>` 태그의 `name`과 `value`를 받는 콜러블입니다.

```xml
<testsuite errors="0" failures="0" name="pytest" skipped="0" tests="1" time="0.006">
  <properties>
    <property name="ARCH" value="PPC"/>
    <property name="STORAGE_TYPE" value="CEPH"/>
  </properties>
  <testcase classname="test_me.TestMe" file="test_me.py" line="16" name="test_foo" time="0.000243663787842"/>
</testsuite>
```

`name`은 문자열이어야 하고, `value`는 문자열로 변환되어 xml에 맞게 이스케이프됩니다.

[record_property](#record-property)와 [record_xml_attribute](#record-xml-attribute)와 달리, 생성된 XML은 최신 `xunit` 표준과 호환됩니다.

## 온라인 pastebin 서비스로 테스트 보고서 보내기

**테스트 실패마다 URL 만들기**:

```bash
pytest --pastebin=failed
```

이렇게 하면 테스트 실행 정보를 원격 Paste 서비스에 제출하고 실패마다 URL을 제공합니다. 평소처럼 테스트를 선택할 수 있으며, 특정 실패 하나만 보내고 싶다면 예를 들어 [`-x`](../reference/reference.md#cmdoption-x)를 추가할 수 있습니다.

**전체 테스트 세션 로그의 URL 만들기**:

```bash
pytest --pastebin=all
```

현재는 <https://bpaste.net/> 서비스에 붙여 넣는 기능만 구현되어 있습니다.

버전 5.2에서 변경.

어떤 이유로든 URL을 만들지 못하면 전체 테스트 스위트를 실패로 처리하는 대신 경고를 생성합니다.
