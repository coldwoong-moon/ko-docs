<!-- 원문: https://hypothesis.readthedocs.io/en/latest/reference/api.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# API 레퍼런스

Hypothesis API에서 전략이 아닌 객체의 레퍼런스입니다. 전략에 관한 문서는 [전략 레퍼런스](strategies.md)를 참고하세요.

## `@given`

**hypothesis.given(_given_arguments*, *_given_kwargs*)**
  [`@given`](#hypothesis.given "hypothesis.given") 데코레이터는 함수를 Hypothesis 테스트로 바꿉니다. Hypothesis의 주 진입점입니다.

  더 보기

  [`@given`](#hypothesis.given "hypothesis.given")으로 Hypothesis 테스트를 정의하는 방법을 소개하는 [Hypothesis 소개](../tutorial/introduction.md) 튜토리얼도 참고하세요.

  ### `@given`의 인수

  [`@given`](#hypothesis.given "hypothesis.given")의 인수는 위치 인수일 수도 있고 키워드 인수일 수도 있습니다.

  ```python
  @given(st.integers(), st.floats())
  def test_one(x, y):
      pass

  @given(x=st.integers(), y=st.floats())
  def test_two(x, y):
      pass
  ```

  키워드 인수를 사용하면 표준 Python 함수와 마찬가지로 인수의 순서는 상관없습니다.

  ```python
  # different order, but still equivalent to before
  @given(y=st.floats(), x=st.integers())
  def test(x, y):
      assert isinstance(x, int)
      assert isinstance(y, float)
  ```

  [`@given`](#hypothesis.given "hypothesis.given")에 데코레이트된 테스트보다 적은 수의 위치 인수를 제공하면, 테스트 인수가 오른쪽부터 채워지고 가장 왼쪽의 위치 인수는 채워지지 않은 채로 남습니다.

  ```python
  @given(st.integers(), st.floats())
  def test(manual_string, y, z):
      assert manual_string == "x"
      assert isinstance(y, int)
      assert isinstance(z, float)

  # `test` is now a callable which takes one argument `manual_string`

  test("x")
  # or equivalently:
  test(manual_string="x")
  ```

  이렇게 “오른쪽부터” 채우는 이유는 `self`를 자동으로 그대로 전달하여 인스턴스 메서드에 [`@given`](#hypothesis.given "hypothesis.given")을 사용할 수 있게 하기 위해서입니다.

  ```python
  class MyTest(TestCase):
      @given(st.integers())
      def test(self, x):
          assert isinstance(self, MyTest)
          assert isinstance(x, int)
  ```

  키워드 인수를 사용하는 경우에는 (그리고 그때에만) [`@given`](#hypothesis.given "hypothesis.given")을 `**kwargs`나 `*args`와 함께 사용할 수 있습니다.

  ```python
  @given(x=integers(), y=integers())
  def test(x, **kwargs):
      assert "y" in kwargs

  @given(x=integers(), y=integers())
  def test(x, *args, **kwargs):
      assert args == ()
      assert "x" not in kwargs
      assert "y" in kwargs
  ```

  다음은 오류입니다.

  - [`@given`](#hypothesis.given "hypothesis.given")에 위치 인수와 키워드 인수를 섞어 쓰는 것.
  - 인수에 기본값이 있는 함수에 [`@given`](#hypothesis.given "hypothesis.given")을 사용하는 것.
  - `*args`, `**kwargs`, 키워드 전용 인수를 사용하는 함수에 위치 인수로 [`@given`](#hypothesis.given "hypothesis.given")을 사용하는 것.

  given이 반환하는 함수는 원래 테스트의 모든 인수에서 [`@given`](#hypothesis.given "hypothesis.given")이 채운 인수를 뺀 것과 같은 인수를 가집니다. 이것이 [pytest](https://pypi.org/project/pytest/) 픽스처 같은 다른 테스트 라이브러리의 기능과 어떻게 상호작용하는지는 [프레임워크 호환성에 관한 설명](../compatibility.md#framework-compatibility)을 참고하세요.

**hypothesis.infer**
  `...`([`Ellipsis`](../../python/builtins/constants.md#Ellipsis "(in Python v3.15)"))의 별칭입니다. [`infer`](#hypothesis.infer "hypothesis.infer")를 [`@given`](#hypothesis.given "hypothesis.given")이나 [`builds()`](strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")에 전달하면 해당 매개변수의 전략을 타입 어노테이션에서 추론하라는 뜻이 됩니다.

  모든 경우에 [`infer`](#hypothesis.infer "hypothesis.infer")를 사용하는 것은 `...`를 사용하는 것과 같습니다.

### 추론된 전략

인수를 생략했을 때 무엇을 해야 하는지 Hypothesis가 알아낼 수 있는 경우가 있습니다. 이는 마법이 *아니라* 인트로스펙션에 기반하므로 한계가 명확하게 정의되어 있습니다.

[`builds()`](strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")는 ([`inspect.signature()`](../../python/library/inspect.md#inspect.signature "(in Python v3.15)")를 사용해) `target`의 시그니처를 확인합니다. 타입 어노테이션이 있는 필수 인수에 대해 [`builds()`](strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")에 전략이 전달되지 않았다면 [`from_type()`](strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")으로 이를 채웁니다. 키워드 인수로 `...`(`Ellipsis`) 값을 전달하여 기본값이 있는 인수에도 이 추론을 강제할 수 있습니다.

```pycon
>>> def func(a: int, b: str):
...     return [a, b]
...
>>> builds(func).example()
[-6993, '']
```

[`@given`](#hypothesis.given "hypothesis.given")은 필수 인수에 대해 암묵적인 추론을 전혀 하지 않습니다. 그렇게 하면 pytest 픽스처와의 호환성이 깨지기 때문입니다. `...`([`Ellipsis`](../../python/builtins/constants.md#Ellipsis "(in Python v3.15)"))를 키워드 인수로 사용하면 타입 어노테이션으로 인수를 명시적으로 채울 수 있습니다. 리터럴 `...`를 쓰는 것이 너무 이상해 보이면 [`infer`](#hypothesis.infer "hypothesis.infer") 별칭을 사용해도 됩니다.

```python
@given(a=...)  # or @given(a=infer)
def test(a: int):
    pass

# is equivalent to
@given(a=from_type(int))
def test(a):
    pass
```

`@given(...)`으로 지정하면 모든 인수를 타입 어노테이션으로 채울 수도 있습니다.

```python
@given(...)
def test(a: int, b: str):
    pass

# is equivalent to
@given(a=..., b=...)
def test(a, b):
    pass
```

#### 제한 사항

Hypothesis는 런타임에 [**PEP 484**](https://peps.python.org/pep-0484/) 타입 주석을 검사하지 않습니다. [`from_type()`](strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")은 평소처럼 동작하지만, [`builds()`](strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")와 [`@given`](#hypothesis.given "hypothesis.given")의 추론은 `__annotations__` 어트리뷰트를 직접 만들었을 때만(예: `@annotations(...)`와 `@returns(...)` 데코레이터 사용) 동작합니다.

[`typing`](../../python/library/typing.md#module-typing "(in Python v3.15)") 모듈은 마이너 버전을 비롯해 Python 릴리스마다 바뀝니다. 모두 최선을 다해 지원하지만 문제를 만날 수도 있습니다. 문제가 있으면 보고해 주시고, 우회책으로 더 새로운 버전의 Python으로 업데이트하는 것도 고려해 보세요.

## 명시적 입력

더 보기

명시적 입력을 사용해 실패를 재현하는 방법을 다루는 [실패한 테스트 재현하기](../tutorial/replaying-failures.md) 튜토리얼도 참고하세요.

**class hypothesis.example(args*, *kwargs*)**
  Hypothesis 테스트에 명시적 입력을 추가합니다. Hypothesis는 무작위 입력을 생성하기 전에 항상 이 입력을 먼저 시도합니다. 이로써 Hypothesis 생성의 무작위성과 전통적인 매개변수화 테스트를 결합합니다.

  예를 들면 다음과 같습니다.

  ```python
  @example("Hello world")
  @example("some string with special significance")
  @given(st.text())
  def test_strings(s):
      pass
  ```

  무작위 입력을 생성하기 전에 `test_strings("Hello World")`와 `test_strings("some string with special significance")`를 호출합니다. [`@example`](#hypothesis.example "hypothesis.example")은 [`@given`](#hypothesis.given "hypothesis.given") 및 [`@settings`](#hypothesis.settings "hypothesis.settings")에 대해 어떤 순서로 두어도 됩니다.

  [`@example`](#hypothesis.example "hypothesis.example")로 추가한 [명시적 예제](../glossary.md#term-explicit-example)는 [`Phase.explicit`](#hypothesis.Phase.explicit "hypothesis.Phase.explicit") 단계에서 실행됩니다. 명시적 예제는 [`settings.max_examples`](#hypothesis.settings.max_examples "hypothesis.settings.max_examples")에 포함해 세지 않습니다. [`@example`](#hypothesis.example "hypothesis.example")로 추가한 명시적 예제는 축소되지 않습니다. 명시적 예제가 실패하면 Hypothesis는 무작위 입력을 전혀 생성하지 않고 멈춰 실패를 보고합니다.

  [`@example`](#hypothesis.example "hypothesis.example")은 실패를 쉽게 재현하는 데에도 사용할 수 있습니다. 예를 들어 Hypothesis가 `f(n=[0, math.nan])`이 실패한다고 보고하면, 테스트에 `@example(n=[0, math.nan])`을 추가해 그 실패를 빠르게 재현할 수 있습니다.

  ### `@example`의 인수

  [`@example`](#hypothesis.example "hypothesis.example")의 인수는 [`@given`](#hypothesis.given "hypothesis.given")의 인수와 동작과 제한이 같습니다. 즉 위치 인수이거나 키워드 인수일 수 있습니다(단, 같은 [`@example`](#hypothesis.example "hypothesis.example")에서 둘을 함께 쓸 수는 없습니다).

  ```python
  @example(1, 2)
  @example(x=1, y=2)
  @given(st.integers(), st.integers())
  def test(x, y):
      pass
  ```

  [`@given`](#hypothesis.given "hypothesis.given")의 인수는 ([`integers()`](strategies.md#hypothesis.strategies.integers "hypothesis.strategies.integers") 같은) 전략이지만 [`@example`](#hypothesis.example "hypothesis.example")의 인수는 (`1` 같은) 값이라는 점에 유의하세요.

  자세한 내용은 [@given의 인수](#given-arguments) 절을 참고하세요.

**example.xfail(**

  *condition=True*,

  ***,

  *reason=''*,

  *raises=<class 'BaseException'>*,

)
  `pytest.mark.xfail(strict=True)`과 비슷하게, 이 예제를 실패가 예상되는 것으로 표시합니다.

  실패가 예상되는 예제를 사용하면 테스트가 일부 예제에서 실제로 실패하는지 확인할 수 있습니다. 따라서 테스트가 *통과*하는 이유가 테스트에 빠진 것이 있어서가 아니라 코드가 잘 동작해서라는 확신을 가질 수 있습니다.

  ```python
  @example(...).xfail()
  @example(...).xfail(reason="Prices must be non-negative")
  @example(...).xfail(raises=(KeyError, ValueError))
  @example(...).xfail(sys.version_info[:2] >= (3, 12), reason="needs py 3.12")
  @example(...).xfail(condition=sys.platform != "linux", raises=OSError)
  def test(x):
      pass
  ```

  참고

  실패가 예상되는 예제는 전략이 생성한 예제와 별도로 처리되므로, 대개 서로 겹치지 않도록 해야 합니다.

  ```python
  @example(x=1, y=0).xfail(raises=ZeroDivisionError)
  @given(x=st.just(1), y=st.integers())  # Missing `.filter(bool)`!
  def test_fraction(x, y):
      # This test will try the explicit example and see it fail as
      # expected, then go on to generate more examples from the
      # strategy.  If we happen to generate y=0, the test will fail
      # because only the explicit example is treated as xfailing.
      x / y
  ```

**example.via(*whence*, */*)**
  이 예제의 출처가 무엇인지 나타내는, 기계가 읽을 수 있는 레이블을 붙입니다. [`example.via`](#hypothesis.example.via "hypothesis.example.via")는 전적으로 선택 사항이며 런타임 동작을 바꾸지 않습니다.

  [`example.via`](#hypothesis.example.via "hypothesis.example.via")는 코드 자체가 문서 역할을 하게 하고, [`@example`](#hypothesis.example "hypothesis.example") 데코레이터를 자동으로 추가(하거나 제거)하는 도구를 지원하기 위한 것입니다. 예를 들면 다음과 같습니다.

  ```python
  # Annotating examples is optional and does not change runtime behavior
  @example(...)
  @example(...).via("regression test for issue #42")
  @example(...).via("discovered failure")
  def test(x):
      pass
  ```

  참고

  [HypoFuzz](../hypofuzz/index.md)는 대시보드의 패치 페이지에서, 커버리지가 높은 명시적 입력 집합의 패치에 들어 있는 예제에 태그를 붙이는 데 [`example.via`](#hypothesis.example.via "hypothesis.example.via")를 사용합니다.

## 입력 재현하기

더 보기

[실패한 테스트 재현하기](../tutorial/replaying-failures.md) 튜토리얼도 참고하세요.

**hypothesis.reproduce_failure(*version*, *blob*)**
  실패를 재현하기 위해 바이너리 `blob`에 해당하는 [테스트 케이스](../glossary.md#term-test-case)를 실행합니다. `blob`은 Hypothesis 내부 입력 표현을 직렬화한 것입니다.

  [`@reproduce_failure`](#hypothesis.reproduce_failure "hypothesis.reproduce_failure")로 데코레이트된 테스트는 항상 테스트 케이스를 정확히 하나만 실행하며, 이 테스트 케이스는 실패를 일으킬 것으로 예상됩니다. 제공된 `blob`이 실패를 일으키지 않으면 Hypothesis는 [`DidNotReproduce`](#hypothesis.errors.DidNotReproduce "hypothesis.errors.DidNotReproduce")를 발생시킵니다.

  [`settings.print_blob`](#hypothesis.settings.print_blob "hypothesis.settings.print_blob")이 `True`이면(CI에서는 이것이 기본값) Hypothesis가 [`@reproduce_failure`](#hypothesis.reproduce_failure "hypothesis.reproduce_failure") 데코레이터를 출력합니다.

  [`@reproduce_failure`](#hypothesis.reproduce_failure "hypothesis.reproduce_failure")는 실패를 재현하기 위해 테스트 스위트에 임시로 추가하는 용도입니다. 테스트 스위트에 영구적으로 추가하기 위한 것이 아닙니다. 그래서 Hypothesis 버전 간의 호환성은 보장하지 않으며, [`@reproduce_failure`](#hypothesis.reproduce_failure "hypothesis.reproduce_failure")를 생성된 버전과 다른 Hypothesis 버전에서 사용하면 오류가 발생합니다.

  더 보기

  [실패한 테스트 재현하기](../tutorial/replaying-failures.md) 튜토리얼도 참고하세요.

**hypothesis.seed(*seed*)**
  이 테스트의 무작위성에 시드를 지정합니다.

  `seed`는 해시 가능한 어떤 객체든 될 수 있습니다. (타이밍, 해시 무작위화, 외부 상태 같은 다른 비결정성의 원천이 없다고 가정할 때) 고정된 시드 값에 대해 Hypothesis가 같은 [테스트 케이스](../glossary.md#term-test-case)를 만들어 낸다는 것 외에 `seed`의 정확한 의미는 정해져 있지 않습니다.

  예를 들어 다음 테스트 함수와 [`RuleBasedStateMachine`](#hypothesis.stateful.RuleBasedStateMachine "hypothesis.stateful.RuleBasedStateMachine")은 실행할 때마다 각각 같은 일련의 테스트 케이스를 생성합니다.

  ```python
  @seed(1234)
  @given(st.integers())
  def test(n): ...

  @seed(6789)
  class MyMachine(RuleBasedStateMachine): ...
  ```

  pytest를 사용한다면 대신 명령줄에서 `--hypothesis-seed`를 전달할 수 있습니다.

  시드를 설정하면 [`settings.derandomize`](#hypothesis.settings.derandomize "hypothesis.settings.derandomize")가 재정의됩니다. 이 설정은 관찰된 실패를 재현하기 위한 것이 아니라 CI 테스트를 결정적으로 만들기 위해 설계된 것입니다.

  Hypothesis는 Hypothesis 내부에서 실패하는 등 테스트가 예상치 못한 방식으로 실패했을 때만 그 실패를 재현하는 시드를 출력합니다.

## 제어

테스트 안의 어디에서든 호출할 수 있는 함수로, Hypothesis가 현재 [테스트 케이스](../glossary.md#term-test-case)를 다루는 방식을 바꾸거나 현재 테스트 케이스에 관한 정보를 Hypothesis에 더 제공합니다.

**hypothesis.assume(*condition*)**
  `assume`을 호출하는 것은 테스트를 실패시키는 대신 [테스트 케이스](../glossary.md#term-test-case)가 나쁘다고 표시하는 [assert](../../python/reference/simple_stmts.md#assert "(in Python v3.15)")와 같습니다.

  이로써 참이라고 *가정*하는 속성을 지정하고, 앞으로 Hypothesis가 비슷한 테스트 케이스를 피하려고 시도하게 할 수 있습니다.

**hypothesis.note(*value*)**
  이 [테스트 케이스](../glossary.md#term-test-case)에 메모를 기록합니다. 문자열이 아닌 값은 자동으로 문자열로 변환됩니다.

  이 값은 [최소 실패 테스트 케이스](../glossary.md#term-minimal-failing-test-case)에 대해, 그리고 [`Verbosity.verbose`](#hypothesis.Verbosity.verbose "hypothesis.Verbosity.verbose") 이상에서 보고됩니다.

  [관측 가능성](integrations.md#observability)이 활성화되어 있으면 메모는 각 테스트 케이스 관측 결과의 `metadata.notes` 키에도 기록됩니다.

**hypothesis.event(*value*, *payload=''*)**
  이 테스트 중에 발생한 이벤트를 기록합니다. 통계 보고 모드로 Hypothesis를 실행하면 각 이벤트가 발생한 테스트 실행 횟수의 통계가 마지막에 보고됩니다.

  이벤트 값은 문자열이거나 문자열로 변환할 수 있어야 합니다. 선택적인 페이로드를 주면 [테스트 통계](integrations.md#statistics)용 문자열에 포함됩니다.

[`event()`](#hypothesis.event "hypothesis.event")를 사용해 테스트에서 사용자 정의 이벤트를 표시할 수 있습니다.

```python
from hypothesis import event, given, strategies as st

@given(st.integers().filter(lambda x: x % 2 == 0))
def test_even_integers(i):
    event(f"i mod 3 = {i%3}")
```

이런 이벤트는 [관측 가능성](integrations.md#observability) 출력에 나타나며, `--hypothesis-show-statistics`와 함께 실행한 [pytest 플러그인](integrations.md#pytest-plugin)의 출력에도 나타납니다.

예를 들어 후자의 경우 다음과 같은 출력을 볼 수 있습니다.

```text
test_even_integers:

  - during generate phase (0.09 seconds):
      - Typical runtimes: < 1ms, ~ 59% in data generation
      - 100 passing, 0 failing, and 32 invalid test cases
      - Events:
        * 54.55%, Retried draw from integers().filter(lambda x: x % 2 == 0) to satisfy filter
        * 31.06%, i mod 3 = 2
        * 28.79%, i mod 3 = 0
        * 24.24%, Aborted test because unable to satisfy integers().filter(lambda x: x % 2 == 0)
        * 15.91%, i mod 3 = 1
  - Stopped because settings.max_examples=100
```

`event`의 인수는 해시 가능한 어떤 타입이든 될 수 있지만, 두 이벤트를 [`str`](../../python/builtins/stdtypes.md#str "(in Python v3.15)")로 변환한 문자열이 같으면 같은 이벤트로 간주합니다.

### 목표 지향 속성 기반 테스트

목표 지향 속성 기반 테스트는 탐색 기반 테스트와 속성 기반 테스트의 장점을 결합합니다. 완전히 무작위로 하는 대신, 목표 지향 PBT는 탐색 기반 구성 요소를 사용해 속성을 반증할 확률이 더 높은 값 쪽으로 입력 생성을 유도합니다. 이는 무작위 PBT보다 입력 공간을 더 효과적으로 탐색하며, 버그를 찾거나 테스트 대상 시스템에 대한 높은 신뢰를 얻는 데 필요한 테스트 수도 더 적습니다. ([Löscher and Sagonas](http://proper.softlab.ntua.gr/Publications.html))

이것이 *언제나* 좋은 생각은 아닙니다. 예를 들어 탐색 지표를 계산하느라, 더 균등하게 무작위인 테스트 케이스를 더 실행하는 데 쓰는 편이 나았을 시간을 쓰거나, 목표 지표가 우연히 Hypothesis를 버그에서 *멀어지게* 할 수도 있습니다. 하지만 “부동소수점 오차”, “부하율”, “큐 길이” 같은 자연스러운 지표가 있다면 목표 지향 테스트를 실험해 볼 것을 권장합니다.

목표 지향 PBT를 소개한 [ISSTA 2017](http://proper.softlab.ntua.gr/papers/issta2017.pdf)과 [ICST 2018](http://proper.softlab.ntua.gr/papers/icst2018.pdf)의 논문도 훑어볼 것을 권장합니다. 궁금한 분을 위해 덧붙이면, Hypothesis의 초기 구현은 변이형 퍼저를 통한 언덕 오르기(hill-climbing) 탐색을 사용하며, 지역 최댓값에 갇혀 끝없이 변이시키는 일을 피하기 위해 담금질 기법에서 영감을 받은 몇 가지 전술을 씁니다.

```python
from hypothesis import given, strategies as st, target

@given(st.floats(0, 1e100), st.floats(0, 1e100), st.floats(0, 1e100))
def test_associativity_with_target(a, b, c):
    ab_c = (a + b) + c
    a_bc = a + (b + c)
    difference = abs(ab_c - a_bc)
    target(difference)  # Without this, the test almost always passes
    assert difference < 2.0
```

**hypothesis.target(*observation*, *, *label=''*)**
  `int` 또는 `float` 관측값으로 이 함수를 호출하면, 평소의 모든 휴리스틱에 더해 오류를 일으킬 입력을 찾는 탐색을 이끌 피드백이 주어집니다. 관측값은 항상 유한해야 합니다.

  Hypothesis는 여러 [테스트 케이스](../glossary.md#term-test-case)에 걸쳐 관측값을 최대화하려고 시도합니다. 값을 늘리는 것이 말이 되는 한 거의 모든 지표를 쓸 수 있습니다. 예를 들어 `-abs(error)`는 `error`가 0에 가까워질수록 증가하는 지표입니다.

  지표의 예:

  - 컬렉션의 요소 수 또는 큐의 작업 수
  - 작업의 평균 또는 최대 실행 시간(`label`을 사용하면 둘 다)
  - 데이터의 압축률(알고리즘별 또는 레벨별도 가능)
  - 상태 기계가 수행한 단계 수

  선택적인 `label` 인수를 사용하면 데이터셋의 평균과 표준 편차처럼 서로 다른 관측값을 구분하고, 따라서 따로 최적화할 수 있습니다. 테스트 케이스 하나에서 같은 레이블로 `target()`을 두 번 이상 호출하는 것은 오류입니다.

  참고

  테스트 케이스를 더 많이 실행할수록 이 기법이 더 잘 동작합니다.

  경험칙으로 보면, 목표 지향 효과는 [`max_examples=1000`](#hypothesis.settings.max_examples "hypothesis.settings.max_examples")보다 클 때 눈에 띄기 시작하고, 테스트에서 사용하는 *레이블마다* 테스트 케이스가 만 개 정도면 곧바로 분명해집니다.

  [테스트 통계](integrations.md#statistics)에는 레이블마다 관측된 가장 좋은 점수가 포함됩니다. 최소 테스트 케이스가 실패의 임곗값까지 바로 축소되는 [임곗값 문제](https://hypothesis.works/articles/threshold-problem/)를 피하는 데 도움이 될 수 있습니다([issue #2180](https://github.com/HypothesisWorks/hypothesis/issues/2180)).

## 설정

더 보기

[설정 튜토리얼](../tutorial/settings.md)도 참고하세요.

**class hypothesis.settings(**

  *parent=None*,

  ***,

  *max_examples=not_set*,

  *derandomize=not_set*,

  *database=not_set*,

  *verbosity=not_set*,

  *phases=not_set*,

  *stateful_step_count=not_set*,

  *report_multiple_bugs=not_set*,

  *suppress_health_check=not_set*,

  *deadline=not_set*,

  *print_blob=not_set*,

  *backend=not_set*,

  *observability=not_set*,

)
  settings 객체는 테스트 동작의 다음 측면을 제어합니다. [`max_examples`](#hypothesis.settings.max_examples "hypothesis.settings.max_examples"), [`derandomize`](#hypothesis.settings.derandomize "hypothesis.settings.derandomize"), [`database`](#hypothesis.settings.database "hypothesis.settings.database"), [`verbosity`](#hypothesis.settings.verbosity "hypothesis.settings.verbosity"), [`phases`](#hypothesis.settings.phases "hypothesis.settings.phases"), [`stateful_step_count`](#hypothesis.settings.stateful_step_count "hypothesis.settings.stateful_step_count"), [`report_multiple_bugs`](#hypothesis.settings.report_multiple_bugs "hypothesis.settings.report_multiple_bugs"), [`suppress_health_check`](#hypothesis.settings.suppress_health_check "hypothesis.settings.suppress_health_check"), [`deadline`](#hypothesis.settings.deadline "hypothesis.settings.deadline"), [`print_blob`](#hypothesis.settings.print_blob "hypothesis.settings.print_blob"), [`backend`](#hypothesis.settings.backend "hypothesis.settings.backend"), [`observability`](#hypothesis.settings.observability "hypothesis.settings.observability").

  settings 객체는 테스트 함수에 데코레이터로 적용할 수 있으며, 이 경우 그 테스트 함수는 해당 설정을 사용합니다. 테스트에는 settings 객체를 하나만 적용할 수 있습니다. settings 객체는 [`register_profile()`](#hypothesis.settings.register_profile "hypothesis.settings.register_profile")에 전달하거나 다른 [`settings`](#hypothesis.settings "hypothesis.settings")의 부모로 전달할 수도 있습니다.

  ### 어트리뷰트 상속

  settings 객체는 생성된 뒤에는 불변입니다. settings 객체가 생성될 때 각 어트리뷰트에 지정된 값을 사용합니다. 지정하지 않은 어트리뷰트는 `parent` settings 객체의 값을 상속합니다. `parent`를 전달하지 않으면 지정하지 않은 어트리뷰트는 대신 현재 설정 프로필에서 상속합니다.

  예를 들어 `settings(max_examples=10)`의 `max_examples`는 `10`이고, 다른 모든 어트리뷰트의 값은 현재 설정 프로필의 값과 같습니다.

  [`load_profile()`](#hypothesis.settings.load_profile "hypothesis.settings.load_profile")로 새 설정 프로필을 활성화하여 생긴 변경은 프로필이 로드된 뒤에 생성된 settings 객체에는 반영되지만 기존 settings 객체에는 반영되지 않습니다.

  ### 내장 프로필

  [`register_profile()`](#hypothesis.settings.register_profile "hypothesis.settings.register_profile")로 프로필을 추가로 등록할 수 있지만, Hypothesis에는 `default`와 `ci`라는 두 가지 내장 프로필이 있습니다.

  기본적으로 `default` 프로필이 활성화됩니다. `CI` 환경 변수가 어떤 값으로든 설정되어 있으면 기본적으로 `ci` 프로필이 활성화됩니다. Hypothesis는 여러 업체별 CI 환경 변수도 자동으로 감지합니다.

  현재 활성화된 설정 프로필의 어트리뷰트는 `settings()`로 가져올 수 있습니다(따라서 `settings().max_examples`는 [`settings.max_examples`](#hypothesis.settings.max_examples "hypothesis.settings.max_examples")의 현재 활성화된 기본값입니다).

  내장 프로필의 설정 어트리뷰트는 다음과 같습니다.

  ```python
  default = settings.register_profile(
      "default",
      max_examples=100,
      derandomize=False,
      database=not_set,  # see settings.database for default behavior
      verbosity=Verbosity.normal,
      phases=tuple(Phase),
      stateful_step_count=50,
      report_multiple_bugs=True,
      suppress_health_check=(),
      deadline=duration(milliseconds=200),
      print_blob=False,
      backend="hypothesis",
  )

  ci = settings.register_profile(
      "ci",
      parent=default,
      derandomize=True,
      deadline=None,
      database=None,
      print_blob=True,
      suppress_health_check=[HealthCheck.too_slow],
  )
  ```

  [`register_profile()`](#hypothesis.settings.register_profile "hypothesis.settings.register_profile")로 내장 프로필을 어느 것이든 교체할 수 있습니다.

  ```python
  # run more examples in CI
  settings.register_profile(
      "ci",
      settings.get_profile("ci"),
      max_examples=1000,
  )
  ```

  **property max_examples**
    실패하는 테스트 케이스를 찾지 못한 채 조건을 만족하는 [테스트 케이스](../glossary.md#term-test-case)를 이만큼 검토하면 Hypothesis는 탐색을 멈춥니다.

    참고

    역사적으로 Hypothesis는 이 설정의 이름을 포함해 테스트 케이스를 “examples”라고 불렀습니다. 이제는 문서와 코드베이스 전체에서 테스트 케이스라고 부릅니다.

    이 설정은 예외입니다. 생태계의 혼란을 피하기 위해 계속 `max_examples`라고 부릅니다. 개념적으로는 “max test cases”로 생각하는 편이 낫습니다.

    버그를 일찍 찾거나 탐색 공간을 다 소진했음을 알 수 있으면 테스트 함수를 더 적게 호출할 수 있습니다. 반대로 .filter(), assume(), 또는 테스트 케이스가 성공적으로 완료되지 못하게 하는 몇 가지 다른 것 때문에 일부 테스트 케이스를 버리면 더 많이 호출할 수 있습니다.

    기본값은 테스트가 로컬이나 CI 서버에서 정기적으로 실행되는 스위트에 포함되는 작업 흐름에 맞춰, 총 실행 시간과 버그를 놓칠 확률의 균형을 잡도록 선택했습니다.

    일회성 테스트를 작성한다면 테스트 케이스를 수만 개 실행하는 것도 충분히 합리적입니다. 기본 설정으로는 흔치 않은 버그를 놓칠 수 있기 때문입니다. 매우 복잡한 코드의 경우, [SymPy](https://pypi.org/project/sympy/)를 테스트할 때 *수백만* 개의 테스트 케이스를 실행한 뒤에 Hypothesis가 새로운 버그를 찾는 것을 관찰한 적이 있습니다. 한 테스트에서 테스트 케이스를 10만 개 넘게 실행한다면 [커버리지 기반 퍼징을 위한 통합](#fuzz-one-input)을 고려해 보세요. 몇 분이나 몇 시간 동안 실행할 때 진가를 발휘합니다.

    max examples의 기본값은 `100`입니다.

    참고

    [`max_examples`](#hypothesis.settings.max_examples "hypothesis.settings.max_examples")가 Hypothesis의 다른 부분과 어떻게 상호작용하는지에 관한 자세한 내용은 [Hypothesis는 테스트를 몇 번 실행하나요?](../explanation/test-case-count.md)를 참고하세요.

  **property derandomize**
    True이면 테스트 함수의 해시로 Hypothesis의 난수 생성기에 시드를 지정합니다. 따라서 Hypothesis, Python, 테스트 함수를 업데이트하기 전까지는 실행할 때마다 같은 테스트 케이스 집합을 테스트합니다.

    이렇게 하면 별도의 설정 프로필로 [회귀 확인과 버그 탐색](https://blog.nelhage.com/post/two-kinds-of-testing/)을 나누어 할 수 있습니다. 예를 들어 커밋마다 빠른 결정적 테스트를 실행하고, 밤에는 더 긴 비결정적 테스트를 실행할 수 있습니다.

    기본값은 `False`입니다. CI에서 실행하면 기본값이 대신 `True`입니다.

  **property database**
    실패하는 [테스트 케이스](../glossary.md#term-test-case)를 저장하고 이전에 실패한 테스트 케이스를 로드할 [`ExampleDatabase`](#hypothesis.database.ExampleDatabase "hypothesis.database.ExampleDatabase") 인스턴스입니다.

    설정하지 않으면 현재 작업 디렉터리의 `.hypothesis/examples` 아래에 [`DirectoryBasedExampleDatabase`](#hypothesis.database.DirectoryBasedExampleDatabase "hypothesis.database.DirectoryBasedExampleDatabase")가 생성됩니다. 읽기 권한이나 쓰기 권한이 없는 등의 이유로 이 위치를 사용할 수 없으면 Hypothesis는 경고를 내보내고 [`InMemoryExampleDatabase`](#hypothesis.database.InMemoryExampleDatabase "hypothesis.database.InMemoryExampleDatabase")로 대체합니다.

    `None`이면 저장소를 사용하지 않습니다.

    데이터베이스 클래스 목록과 사용자 정의 데이터베이스 클래스를 정의하는 방법은 [데이터베이스 문서](#database)를 참고하세요.

  **property verbosity**
    Hypothesis 메시지의 상세 수준을 제어합니다.

    Hypothesis가 테스트를 실행하는 동안 무슨 일이 일어나는지 보려면 상세 수준 설정을 높이면 됩니다.

    ```pycon
    >>> from hypothesis import settings, Verbosity
    >>> from hypothesis.strategies import lists, integers
    >>> @given(lists(integers()))
    ... @settings(verbosity=Verbosity.verbose)
    ... def f(x):
    ...     assert not any(x)
    ... f()
    Test case: []
    Failing test case:  [-1198601713, -67, 116, -29578]
    Shrunk test case to [-1198601713]
    Shrunk test case to [-128]
    Shrunk test case to [32]
    Shrunk test case to [1]
    [1]
    ```

    네 가지 수준은 [`Verbosity.quiet`](#hypothesis.Verbosity.quiet "hypothesis.Verbosity.quiet"), [`Verbosity.normal`](#hypothesis.Verbosity.normal "hypothesis.Verbosity.normal"), [`Verbosity.verbose`](#hypothesis.Verbosity.verbose "hypothesis.Verbosity.verbose"), [`Verbosity.debug`](#hypothesis.Verbosity.debug "hypothesis.Verbosity.debug")입니다. [`Verbosity.normal`](#hypothesis.Verbosity.normal "hypothesis.Verbosity.normal")이 기본값입니다. [`Verbosity.quiet`](#hypothesis.Verbosity.quiet "hypothesis.Verbosity.quiet")이면 Hypothesis는 [최소 실패 테스트 케이스](../glossary.md#term-minimal-failing-test-case)조차 출력하지 않고 아무것도 출력하지 않습니다. [`Verbosity.debug`](#hypothesis.Verbosity.debug "hypothesis.Verbosity.debug")는 기본적으로 [`Verbosity.verbose`](#hypothesis.Verbosity.verbose "hypothesis.Verbosity.verbose")와 같지만 조금 더 상세합니다. 아마 필요하지 않을 것입니다.

    상세 수준은 [`Verbosity`](#hypothesis.Verbosity "hypothesis.Verbosity") 열거형 값, 해당하는 문자열 값, 또는 해당하는 정숫값으로 전달할 수 있습니다. 예를 들면 다음과 같습니다.

    ```python
    # these three are equivalent
    settings(verbosity=Verbosity.verbose)
    settings(verbosity="verbose")
    ```

    [pytest](https://pypi.org/project/pytest/)를 사용한다면, 테스트가 실행될 때 상세 출력을 보기 위해 [통과하는 테스트의 출력 캡처를 비활성화](https://docs.pytest.org/en/stable/how-to/capture-stdout-stderr.html)해야 할 수도 있습니다.

  **property phases**
    어떤 단계를 실행할지 제어합니다.

    Hypothesis는 테스트를 논리적으로 구분되는 단계로 나눕니다.

    - [`Phase.explicit`](#hypothesis.Phase.explicit "hypothesis.Phase.explicit"): [`@example`](#hypothesis.example "hypothesis.example")의 [명시적 예제](../glossary.md#term-explicit-example)를 실행합니다.
    - [`Phase.reuse`](#hypothesis.Phase.reuse "hypothesis.Phase.reuse"): 이전에 실패한 [테스트 케이스](../glossary.md#term-test-case)를 데이터베이스에서 가져와 실행합니다.
    - [`Phase.generate`](#hypothesis.Phase.generate "hypothesis.Phase.generate"): 새로운 무작위 테스트 케이스를 생성합니다.
    - [`Phase.target`](#hypothesis.Phase.target "hypothesis.Phase.target"): [목표 지향 속성 기반 테스트](#targeted)를 위해 테스트 케이스를 변이시킵니다. [`Phase.generate`](#hypothesis.Phase.generate "hypothesis.Phase.generate")가 필요합니다.
    - [`Phase.shrink`](#hypothesis.Phase.shrink "hypothesis.Phase.shrink"): [실패하는 테스트 케이스](../glossary.md#term-failing-test-case)를 축소합니다.
    - [`Phase.explain`](#hypothesis.Phase.explain "hypothesis.Phase.explain"): 실패가 발생한 이유를 설명하려고 시도합니다. [`Phase.shrink`](#hypothesis.Phase.shrink "hypothesis.Phase.shrink")가 필요합니다.

    phases 인수는 이들의 임의의 부분집합으로 이루어진 컬렉션을 받습니다. 예를 들어 `settings(phases=[Phase.generate, Phase.shrink])`는 새로운 테스트 케이스를 생성하고 축소하지만 명시적 예제를 실행하거나 이전 실패를 재사용하지 않습니다. 반면 `settings(phases=[Phase.explicit])`는 [`@example`](#hypothesis.example "hypothesis.example")의 명시적 예제만 실행합니다.

    단계는 [`Phase`](#hypothesis.Phase "hypothesis.Phase") 열거형 값 또는 해당하는 문자열 값으로 전달할 수 있습니다. 예를 들면 다음과 같습니다.

    ```python
    # these two are equivalent
    settings(phases=[Phase.explicit])
    settings(phases=["explicit"])
    ```

    첫 번째 실패 뒤에 Hypothesis는 (대개, 어떤 [`Phase`](#hypothesis.Phase "hypothesis.Phase")가 활성화되어 있는지에 따라) 실패하는 입력에서는 항상 실행되지만 통과하는 입력에서는 절대 실행되지 않는 코드 줄을 추적합니다. 3.12 이상에서는 [`sys.monitoring`](../../python/library/sys.monitoring.md#module-sys.monitoring "(in Python v3.15)")을 사용하고, 3.11 이하에서는 [`sys.settrace()`](../../python/library/sys.md#sys.settrace "(in Python v3.15)")를 사용합니다. 그래서 Python 3.11 이하에서는 PyPy이거나 [coverage](https://pypi.org/project/coverage/) 또는 디버거를 사용하면 설명 단계를 자동으로 비활성화합니다. 뚜렷하게 의심스러운 코드 줄이 없으면 [**추측하려는 유혹을 뿌리칩니다**](https://peps.python.org/pep-0020/).

    최소 실패 테스트 케이스로 축소한 뒤, Hypothesis는 최소 실패 테스트 케이스의 결과를 바꾸지 않으면서 자유롭게 바뀔 수 있는 테스트 케이스의 부분(예: [`@given`](#hypothesis.given "hypothesis.given")의 개별 인수)을 찾으려고 합니다. 자동화된 실험이 통과하는 변형을 찾지 못하고 끝나면 최종 보고에 주석을 남깁니다.

    ```python
    test_x_divided_by_y(
        x=0,  # or any other generated value
        y=0,
    )
    ```

    설명이 *없다*는 것은 때로는 Hypothesis가 효율적으로 설명을 찾지 못했다는 뜻일 뿐, 설명(또는 더 단순한 실패하는 테스트 케이스)이 존재하지 않는다는 뜻은 아니라는 점을 기억하세요.

  **property stateful_step_count**
    [상태 기반 테스트](#stateful)에서 버그 찾기를 포기하기 전에 추가 [`@rule`](#hypothesis.stateful.rule "hypothesis.stateful.rule") 메서드를 호출하는 최대 횟수입니다.

    각 테스트 케이스가 최대 `stateful_step_count` 단계 동안 실행되므로, 이 설정은 사실상 max_examples와 곱해지는 효과가 있습니다.

    상태 기반 단계 수의 기본값은 `50`입니다.

  **property report_multiple_bugs**
    Hypothesis는 테스트를 여러 번 실행하므로 한 번의 실행에서 여러 버그를 찾을 때도 있습니다. 모두 한꺼번에 보고하는 것이 대개 매우 유용하지만, 예외를 교체하는 것이 가끔 디버거와 충돌할 수 있습니다. 비활성화하면 [최소 실패 테스트 케이스](../glossary.md#term-minimal-failing-test-case)가 가장 작은 예외만 발생합니다.

    기본값은 `True`입니다.

  **property suppress_health_check**
    주어진 [`HealthCheck`](#hypothesis.HealthCheck "hypothesis.HealthCheck") 예외를 억제합니다. Hypothesis는 해당 헬스 체크를 발생시키지 않습니다. 모든 헬스 체크를 억제하려면 `suppress_health_check=list(HealthCheck)`를 전달하면 됩니다.

    헬스 체크는 [`HealthCheck`](#hypothesis.HealthCheck "hypothesis.HealthCheck") 열거형 값 또는 해당하는 문자열 값으로 전달할 수 있습니다. 예를 들면 다음과 같습니다.

    ```python
    # these two are equivalent
    settings(suppress_health_check=[HealthCheck.filter_too_much])
    settings(suppress_health_check=["filter_too_much"])
    ```

    헬스 체크는 정확성 오류가 아니라 사전 경고입니다. 따라서 문제가 되지 않는다고 판단했거나 근본적인 문제를 고칠 가치가 없다고 판단했다면 헬스 체크를 억제할 것을 권장합니다.

    더 보기

    사용법 안내의 [모든 곳에서 헬스 체크 억제하기](../how-to/suppress-healthchecks.md)도 참고하세요.

  **property deadline**
    개별 [테스트 케이스](../glossary.md#term-test-case)에 허용되는 최대 시간(밀리초)입니다. 정수, 부동소수점 수, timedelta를 전달할 수 있습니다. `None`이면 제한 시간이 완전히 비활성화됩니다.

    타이밍 변동으로 인한 불안정성을 피할 수 있는 일부 경우에는 제한 시간을 느슨한 한도로 취급합니다.

    제한 시간의 기본값은 200밀리초입니다. CI에서 실행하면 기본값이 대신 `None`입니다.

  **property print_blob**
    `True`로 설정하면 Hypothesis는 [실패하는 테스트 케이스](../glossary.md#term-failing-test-case)를 재현하기 위해 [`@reproduce_failure`](#hypothesis.reproduce_failure "hypothesis.reproduce_failure")와 함께 사용할 수 있는 코드를 출력합니다.

    기본값은 `False`입니다. CI에서 실행하면 기본값이 대신 `True`입니다.

  **property backend**
    경고

    실험적이며 불안정합니다. [Hypothesis의 대체 백엔드](../extensions.md#alternative-backends)를 참고하세요.

    Hypothesis가 기본 타입을 생성하는 데 사용할 백엔드의 임포트 가능한 이름입니다. 휴리스틱 무작위 기반, 해결기 기반, 퍼징 기반 백엔드를 지원합니다.

  **property observability**
    [관측 가능성](integrations.md#observability)을 제어합니다.

    유효한 값은 `True`, `False`, `None`, [`ObservabilityConfig`](#hypothesis.ObservabilityConfig "hypothesis.ObservabilityConfig") 인스턴스입니다. `True`를 전달하면 관측 결과를 `.hypothesis/observed` 디렉터리에 기록하는 기본 구성으로 관측 가능성이 활성화됩니다. [`ObservabilityConfig`](#hypothesis.ObservabilityConfig "hypothesis.ObservabilityConfig")를 전달하면 어떤 데이터를 수집하고 어디로 전달할지 세밀하게 제어하면서 관측 가능성을 활성화합니다. `False`와 `None`은 모두 관측 가능성을 비활성화합니다.

    예를 들면 다음과 같습니다.

    ```python
    from hypothesis import ObservabilityConfig, settings

    # enable observability
    settings(observability=True)

    # enable observability, additionally collecting the choice sequence
    settings(observability=ObservabilityConfig(choices=True))
    ```

    `True`, `False`, `None`을 전달하는 것은 안정적입니다. [`ObservabilityConfig`](#hypothesis.ObservabilityConfig "hypothesis.ObservabilityConfig")는 아직 안정적이지 않으며 마이너 릴리스에서 바뀔 수 있습니다.

    settings 인스턴스에서 읽으면 이 설정은 정규화됩니다. 항상 [`ObservabilityConfig`](#hypothesis.ObservabilityConfig "hypothesis.ObservabilityConfig") 인스턴스이거나, 관측 가능성이 비활성화되어 있으면 `None`입니다.

    설정하지 않으면 기본값은 `None`입니다. 의도적으로 이 설정을 위한 환경 변수는 지원하지 않습니다. 환경에 따라 관측 가능성을 구성하려면 원하는 환경 변수를 바탕으로 설정 프로필을 선택하거나 만드세요([`register_profile()`](#hypothesis.settings.register_profile "hypothesis.settings.register_profile") 참고).

  **static register_profile(*name*, *parent=None*, *kwargs*)**
    settings 객체를 `name`이라는 이름의 설정 프로필로 등록합니다. 이 메서드의 `parent` 인수와 `kwargs` 인수는 [`settings`](#hypothesis.settings "hypothesis.settings")의 것과 같습니다.

    `name`으로 등록된 설정 프로필이 이미 있으면 덮어씁니다. 현재 활성화된 프로필과 같은 이름으로 프로필을 등록하면 그 변경이 활성 프로필에 즉시 적용되며, 프로필을 다시 로드할 필요가 없습니다.

    등록한 설정 프로필은 나중에 [`get_profile()`](#hypothesis.settings.get_profile "hypothesis.settings.get_profile")로 이름을 지정해 가져올 수 있습니다.

  **static get_profile(*name*)**
    `name`으로 등록된 설정 프로필을 반환합니다. `name`으로 등록된 설정 프로필이 없으면 [`InvalidArgument`](#hypothesis.errors.InvalidArgument "hypothesis.errors.InvalidArgument")를 발생시킵니다.

  **static load_profile(*name*)**
    `name`으로 등록된 설정 프로필을 활성 프로필로 만듭니다.

    `name`으로 등록된 설정 프로필이 없으면 [`InvalidArgument`](#hypothesis.errors.InvalidArgument "hypothesis.errors.InvalidArgument")를 발생시킵니다.

  **static get_current_profile_name()**
    현재 설정 프로필의 이름입니다. 예를 들면 다음과 같습니다.

    ```python
    >>> settings.load_profile("myprofile")
    >>> settings.get_current_profile_name()
    'myprofile'
    ```

**class hypothesis.Phase(values*)**
  [`@settings`](#hypothesis.settings "hypothesis.settings")의 [`settings.phases`](#hypothesis.settings.phases "hypothesis.settings.phases") 인수에 사용할 수 있는 옵션입니다.

  **explicit = 'explicit'**
    [명시적 예제](../glossary.md#term-explicit-example)를 실행할지 제어합니다.

  **reuse = 'reuse'**
    이전 테스트 케이스를 재사용할지 제어합니다.

  **generate = 'generate'**
    새로운 테스트 케이스를 생성할지 제어합니다.

  **target = 'target'**
    목표 지향을 위해 테스트 케이스를 변이시킬지 제어합니다.

  **shrink = 'shrink'**
    실패하는 테스트 케이스를 축소할지 제어합니다.

  **explain = 'explain'**
    Hypothesis가 테스트 실패를 설명하려고 시도할지 제어합니다.

    설명 단계는 두 부분으로 이루어지며, 각각 최선을 다하는 수준입니다. 유용한 설명을 찾지 못하면 [최소 실패 테스트 케이스](../glossary.md#term-minimal-failing-test-case)만 출력합니다.

**class hypothesis.Verbosity(values*)**
  [`@settings`](#hypothesis.settings "hypothesis.settings")의 [`settings.verbosity`](#hypothesis.settings.verbosity "hypothesis.settings.verbosity") 인수에 사용할 수 있는 옵션입니다.

  **quiet = 'quiet'**
    Hypothesis는 [최소 실패 테스트 케이스](../glossary.md#term-minimal-failing-test-case)조차 출력하지 않고 아무것도 출력하지 않습니다.

  **normal = 'normal'**
    표준 상세 수준입니다. Hypothesis는 [최소 실패 테스트 케이스](../glossary.md#term-minimal-failing-test-case)를 [`note()`](#hypothesis.note "hypothesis.note")로 남긴 메모와 함께 출력합니다(최소 실패 테스트 케이스에 대해서만).

  **verbose = 'verbose'**
    더 높은 상세 수준입니다. [`Verbosity.normal`](#hypothesis.Verbosity.normal "hypothesis.Verbosity.normal")의 모든 것에 더해 Hypothesis는 다음을 수행합니다.

    - 각 [테스트 케이스](../glossary.md#term-test-case)를 시도할 때마다 출력합니다
    - 각 테스트 케이스에서 [`note()`](#hypothesis.note "hypothesis.note")로 남긴 메모를 출력합니다
    - 각 축소 시도를 출력합니다
    - [`@example`](#hypothesis.example "hypothesis.example")을 사용할 때 가장 단순한 것만이 아니라 실패하는 명시적 예제를 모두 출력합니다

  **debug = 'debug'**
    훨씬 더 높은 상세 수준입니다. Hypothesis 내부를 디버깅하는 데 유용합니다. 아마 필요하지 않을 것입니다.

**class hypothesis.ObservabilityConfig(**

  *coverage=True*,

  *choices=False*,

  *callbacks=(<function deliver_to_file>*,

  *)*,

)
  [`settings.observability`](#hypothesis.settings.observability "hypothesis.settings.observability") 설정을 위한 세밀한 구성입니다.

  경고

  이 클래스는 아직 안정적이지 않으며 사용 중단 기간 없이 마이너 릴리스에서 바뀔 수 있습니다. 예를 들어 불리언 어트리뷰트가 열거형으로 일반화되어 줄 커버리지와 분기 커버리지, 또는 선택 값과 선택 노드를 구분하게 될 수 있습니다. `settings(observability=True)`는 안정적이며, 여기의 옵션이 필요하지 않다면 관측 가능성을 활성화하는 가장 좋은 방법입니다.

  **매개변수:**
    - **coverage** ([*bool*](../../python/builtins/functions.md#bool "(in Python v3.15)")) – 테스트 케이스 관측 결과에 `coverage` 필드를 포함할지 여부입니다. 기본값은 `True`입니다. Python 3.11 이하에서는 커버리지 수집이 느릴 수 있습니다.
    - **choices** ([*bool*](../../python/builtins/functions.md#bool "(in Python v3.15)")) – 테스트 케이스 관측 결과에 `metadata.choice_nodes` 필드와 `metadata.choice_spans` 필드를 포함할지 여부입니다. 데이터의 양이 상당할 수 있으므로 기본값은 `False`입니다.
    - **callbacks** ([*tuple*](../../python/builtins/stdtypes.md#tuple "(in Python v3.15)")*[**Callable**,* *...**]*) –

      각 관측 결과를 전달할 콜백입니다. 기본값은 관측 결과를 `.hypothesis/observed` 디렉터리에 기록하는 `(deliver_to_file,)`입니다.

      콜백은 테스트 케이스를 실행한 스레드에서 동기적으로 호출됩니다. 따라서 테스트가 둘 이상의 스레드에서 실행되면 콜백이 여러 스레드에서 동시에 호출될 수 있으며, [`deliver_to_file()`](lowlevel.md#hypothesis.observability.deliver_to_file "hypothesis.observability.deliver_to_file")처럼 스레드 안전성을 스스로 책임져야 합니다.

**class hypothesis.HealthCheck(values*)**
  [`HealthCheck`](#hypothesis.HealthCheck "hypothesis.HealthCheck")는 테스트에 성능 문제가 있어 기대보다 덜 엄밀한 테스트가 될 수 있음을 감지했을 때 Hypothesis가 사전에 발생시킵니다. 예를 들어 입력을 생성하는 데 오래 걸리거나 [`assume()`](#hypothesis.assume "hypothesis.assume") 또는 [`.filter()`](strategies.md#hypothesis.strategies.SearchStrategy.filter "hypothesis.strategies.SearchStrategy.filter")로 입력을 너무 많이 걸러 내면 Hypothesis는 해당하는 헬스 체크를 발생시킵니다.

  헬스 체크는 오류가 아니라 사전 경고입니다. 문제가 되지 않는다고 판단했거나 근본적인 문제를 고칠 가치가 없다고 판단했다면 헬스 체크를 억제할 것을 권장합니다.

  [`HealthCheck.function_scoped_fixture`](#hypothesis.HealthCheck.function_scoped_fixture "hypothesis.HealthCheck.function_scoped_fixture")와 [`HealthCheck.differing_executors`](#hypothesis.HealthCheck.differing_executors "hypothesis.HealthCheck.differing_executors")를 제외한 모든 헬스 체크는 정확성 오류가 아니라 성능 문제를 경고합니다.

  ### 헬스 체크 비활성화하기

  헬스 체크는 [`settings.suppress_health_check`](#hypothesis.settings.suppress_health_check "hypothesis.settings.suppress_health_check")로 비활성화할 수 있습니다. 모든 헬스 체크를 억제하려면 `suppress_health_check=list(HealthCheck)`를 전달하면 됩니다.

  더 보기

  사용법 안내의 [모든 곳에서 헬스 체크 억제하기](../how-to/suppress-healthchecks.md)도 참고하세요.

  ### 정확성 헬스 체크

  일부 헬스 체크는 성능 문제가 아니라 잠재적인 정확성 오류를 보고합니다.

  - [`HealthCheck.function_scoped_fixture`](#hypothesis.HealthCheck.function_scoped_fixture "hypothesis.HealthCheck.function_scoped_fixture")는 [`@given`](#hypothesis.given "hypothesis.given") 테스트가 함수 범위 pytest 픽스처를 사용함을 나타냅니다. 많은 Hypothesis 사용자가 함수 범위 픽스처는 입력마다 한 번씩 초기화되리라 기대하지만, 실제로는 테스트마다 한 번 초기화됩니다. 이 경우를 고려했는지 확인하도록 [`HealthCheck.function_scoped_fixture`](#hypothesis.HealthCheck.function_scoped_fixture "hypothesis.HealthCheck.function_scoped_fixture")를 사전에 발생시킵니다.
  - [`HealthCheck.differing_executors`](#hypothesis.HealthCheck.differing_executors "hypothesis.HealthCheck.differing_executors")는 같은 [`@given`](#hypothesis.given "hypothesis.given") 테스트가 서로 다른 여러 실행기로 여러 번 실행되었음을 나타냅니다.

  이 헬스 체크들은 억제하면 테스트가 건전하지 않게 될 수 있으므로 더 신중하게 다룰 것을 권장합니다.

  **data_too_large = 'data_too_large'**
    너무 크다는 이유로 중단된 테스트 케이스가 너무 많은지 확인합니다.

    이는 생성된 객체의 크기가 아니라 Hypothesis가 무언가를 생성하기 위해 내리는 무작위 선택의 횟수로 측정합니다. 예를 들어 미리 정의된 리스트에서 100MB 크기의 객체를 고르는 데에는 몇 비트만 필요하지만, 10KB의 JSON을 처음부터 생성하면 이 헬스 체크가 발생할 수 있습니다.

  **filter_too_much = 'filter_too_much'**
    [`assume()`](#hypothesis.assume "hypothesis.assume")이나 [`.filter()`](strategies.md#hypothesis.strategies.SearchStrategy.filter "hypothesis.strategies.SearchStrategy.filter")의 사용으로, 또는 가끔은 Hypothesis 내부의 이유로 테스트가 테스트 케이스를 너무 많이 걸러 내고 있는지 확인합니다.

  **too_slow = 'too_slow'**
    입력 생성이 매우 느린지 확인합니다. Hypothesis는 테스트를 실행할 때마다 (기본적으로) 입력 100개를 생성하므로, 각 입력의 생성이 느려지면 전체 테스트가 매우 느려질 수 있습니다.

  **return_value = 'return_value'**
    사용 중단되었습니다. 테스트가 None이 아닌 값을 반환하면 언제나 오류를 발생시킵니다.

  **large_base_example = 'large_base_example'**
    테스트의 가장 작은 자연스러운 입력이 매우 큰지 확인합니다. 그런 경우 Hypothesis가 좋은 입력을 생성하기 어려우며, 특히 실패하는 입력을 축소하려고 할 때 그렇습니다.

  **not_a_test_method = 'not_a_test_method'**
    사용 중단되었습니다. [`unittest.TestCase`](../../python/library/unittest.md#unittest.TestCase "(in Python v3.15)")가 정의한 (즉 테스트가 아닌) 메서드에 [`@given`](#hypothesis.given "hypothesis.given")을 적용하면 언제나 오류를 발생시킵니다.

  **function_scoped_fixture = 'function_scoped_fixture'**
    함수 범위 pytest 픽스처를 사용하는 테스트에 [`@given`](#hypothesis.given "hypothesis.given")이 적용되었는지 확인합니다. 함수 범위 픽스처는 테스트 케이스마다 한 번이 아니라 전체 함수에 대해 한 번 실행되며, 이는 대개 원하는 동작이 아닙니다.

    이 제한 때문에 테스트 케이스마다 상태를 설정하거나 초기화해야 하는 테스트는 테스트 자체 안에서 직접, 일반적으로 적절한 컨텍스트 관리자를 사용해 그렇게 해야 합니다.

    개별 테스트 케이스 사이에 초기화할 필요가 없는 함수 범위 픽스처를 사용하면서 어떤 이유로 더 넓은 픽스처 범위(예: 세션 범위, 모듈 범위, 클래스 범위)를 사용할 수 없는 드문 경우에만 이 헬스 체크를 억제하세요.

    이 검사에는 [Hypothesis pytest 플러그인](integrations.md#pytest-plugin)이 필요하며, pytest 안에서 Hypothesis를 실행하면 기본적으로 활성화됩니다.

  **differing_executors = 'differing_executors'**
    서로 다른 [실행기](#custom-function-execution)로 실행되는 테스트에 [`@given`](#hypothesis.given "hypothesis.given")이 적용되었는지 확인합니다. 테스트 함수를 클래스의 메서드로 정의하면 그 클래스가 실행기가 되며, 서브클래스가 상속받은 테스트를 실행하는 것이 문제가 생기는 흔한 경로입니다.

    올바른 해결책은 대개 서브클래스를 명시적으로 매개변수화하거나 서브클래스에서 표집하여 실행기 인스턴스를 hypothesis의 제어 아래에 두거나, 말단 서브클래스에 [`@given`](#hypothesis.given "hypothesis.given")을 지정하도록 리팩터링하는 것입니다.

  **nested_given = 'nested_given'**
    [`@given`](#hypothesis.given "hypothesis.given")이 다른 [`@given`](#hypothesis.given "hypothesis.given") 안에서 사용되는지 확인합니다. 이렇게 하면 생성과 축소가 이차적으로 늘어나며, 대개 안쪽 [`@given`](#hypothesis.given "hypothesis.given")을 [`data()`](strategies.md#hypothesis.strategies.data "hypothesis.strategies.data")로 바꾸어 더 깔끔하게 표현할 수 있습니다.

    이차적으로 늘어나는 동작에 적절한 한도를 설정했고 안쪽 함수를 [`data()`](strategies.md#hypothesis.strategies.data "hypothesis.strategies.data")로 쉽게 바꿔 표현할 수 없다면 @given을 중첩하는 것이 적절할 수 있습니다. 이 헬스 체크를 억제하려면 바깥쪽 [`@given`](#hypothesis.given "hypothesis.given")에 `suppress_health_check=[HealthCheck.nested_given]`을 설정하세요. 안쪽 [`@given`](#hypothesis.given "hypothesis.given")에 설정하면 효과가 없습니다. 중첩이 두 단계 이상이면 가장 안쪽을 제외한 모든 [`@given`](#hypothesis.given "hypothesis.given")에 이 헬스 체크의 억제를 추가하세요.

## 데이터베이스

**class hypothesis.database.ExampleDatabase**
  [`settings.database`](#hypothesis.settings.database "hypothesis.settings.database")에 사용하는 Hypothesis 데이터베이스입니다.

  Hypothesis는 실패를 [`settings.database`](#hypothesis.settings.database "hypothesis.settings.database")에 설정된 데이터베이스에 자동으로 저장합니다. 다음에 그 테스트를 실행하면 Hypothesis는 [`settings.database`](#hypothesis.settings.database "hypothesis.settings.database")의 데이터베이스에 있는 그 테스트의 모든 실패를 ([`Phase.reuse`](#hypothesis.Phase.reuse "hypothesis.Phase.reuse")에서) 재생합니다.

  데이터베이스는 절대 무효화할 필요가 없는 캐시라고 생각하는 것이 가장 좋습니다. Hypothesis 버전을 업그레이드하거나 테스트를 변경하면 항목이 투명하게 삭제될 수 있습니다. 정확성을 데이터베이스에 의존하지 마세요. Hypothesis가 어떤 입력을 항상 시도하게 하려면 [`@example`](#hypothesis.example "hypothesis.example")을 사용하세요.

  Hypothesis 데이터베이스는 바이트열에서 바이트열 집합으로의 단순한 매핑입니다. Hypothesis는 여러 구체적인 데이터베이스 서브클래스를 제공합니다. 데이터베이스 클래스를 직접 작성하려면 [사용자 정의 Hypothesis 데이터베이스 작성하기](../how-to/custom-database.md)를 참고하세요.

  ### 변경 감지

  변경 감지는 [`ExampleDatabase`](#hypothesis.database.ExampleDatabase "hypothesis.database.ExampleDatabase")의 선택적 확장입니다. 변경 감지를 지원하는 데이터베이스에서 [`add_listener()`](#hypothesis.database.ExampleDatabase.add_listener "hypothesis.database.ExampleDatabase.add_listener")를 호출하면 함수가 변경 리스너로 추가되고, 데이터베이스에서 값이 추가, 삭제, 이동될 때마다 호출됩니다. 자세한 내용은 [`add_listener()`](#hypothesis.database.ExampleDatabase.add_listener "hypothesis.database.ExampleDatabase.add_listener")를 참고하세요.

  Hypothesis의 모든 데이터베이스는 변경 감지를 지원합니다. 사용자 정의 데이터베이스 클래스가 변경 감지를 반드시 지원할 필요는 없지만, 지원하기 전에는 변경 감지가 필요한 기능과 호환되지 않습니다.

  참고

  현재 변경 감지가 필요한 Hypothesis 기능은 없지만, [HypoFuzz](../hypofuzz/index.md)에는 변경 감지가 필요합니다.

  ### 데이터베이스 메서드

  필수 메서드:

  - [`save()`](#hypothesis.database.ExampleDatabase.save "hypothesis.database.ExampleDatabase.save")
  - [`fetch()`](#hypothesis.database.ExampleDatabase.fetch "hypothesis.database.ExampleDatabase.fetch")
  - [`delete()`](#hypothesis.database.ExampleDatabase.delete "hypothesis.database.ExampleDatabase.delete")

  선택적 메서드:

  - [`move()`](#hypothesis.database.ExampleDatabase.move "hypothesis.database.ExampleDatabase.move")

  변경 감지 메서드:

  - [`add_listener()`](#hypothesis.database.ExampleDatabase.add_listener "hypothesis.database.ExampleDatabase.add_listener")
  - [`remove_listener()`](#hypothesis.database.ExampleDatabase.remove_listener "hypothesis.database.ExampleDatabase.remove_listener")
  - [`clear_listeners()`](#hypothesis.database.ExampleDatabase.clear_listeners "hypothesis.database.ExampleDatabase.clear_listeners")
  - [`_start_listening()`](#hypothesis.database.ExampleDatabase._start_listening "hypothesis.database.ExampleDatabase._start_listening")
  - [`_stop_listening()`](#hypothesis.database.ExampleDatabase._stop_listening "hypothesis.database.ExampleDatabase._stop_listening")
  - [`_broadcast_change()`](#hypothesis.database.ExampleDatabase._broadcast_change "hypothesis.database.ExampleDatabase._broadcast_change")

  **abstractmethod save(*key*, *value*)**
    `value`를 `key` 아래에 저장합니다.

    `value`가 이미 `key`에 있으면 조용히 아무 일도 하지 않습니다.

  **abstractmethod fetch(*key*)**
    이 키와 일치하는 모든 값에 대한 이터러블을 반환합니다.

  **abstractmethod delete(*key*, *value*)**
    `key`에서 `value`를 제거합니다.

    `value`가 `key`에 없으면 조용히 아무 일도 하지 않습니다.

  **move(*src*, *dest*, *value*)**
    키 `src`에서 키 `dest`로 `value`를 이동합니다.

    `delete(src, value)` 다음에 `save(src, value)`를 호출하는 것과 같지만, 더 효율적으로 구현될 수 있습니다.

    현재 `src`에 있는지와 관계없이 `value`가 `dest`에 삽입된다는 점에 유의하세요.

  **add_listener(*f*, */*)**
    변경 리스너를 추가합니다. 데이터베이스에서 값이 저장, 삭제, 이동될 때마다 `f`가 호출됩니다.

    `f`는 두 가지 서로 다른 이벤트 값으로 호출될 수 있습니다.

    - `("save", (key, value))`
    - `("delete", (key, value))`

    여기서 `key`와 `value`는 모두 `bytes`입니다.

    `move` 이벤트는 없습니다. 대신 이동은 `delete` 이벤트와 그 뒤를 잇는 `save` 이벤트로 알려집니다.

    `delete` 이벤트에서는 `value`가 `None`일 수 있습니다. 데이터베이스가 `key`에서 삭제가 일어났음은 알지만 어떤 값이 삭제되었는지는 모를 때 이런 일이 생길 수 있습니다.

  **remove_listener(*f*, */*)**
    변경 리스너 목록에서 `f`를 제거합니다.

    `f`가 변경 리스너 목록에 없으면 조용히 아무 일도 하지 않습니다.

  **clear_listeners()**
    모든 변경 리스너를 제거합니다.

  **_broadcast_change(*event*)**
    내부 데이터베이스 저장소의 키에 값이 추가되거나 키에서 값이 삭제되었을 때 호출됩니다. `event`에 가능한 값은 다음과 같습니다.

    - `("save", (key, value))`
    - `("delete", (key, value))`

    `delete` 이벤트에서는 `value`가 `None`일 수 있습니다. 이는 이 키 아래에서 어떤 값이 삭제되었음은 알지만 정확한 값은 모른다는 뜻입니다.

    자신의 인스턴스가 내부 데이터베이스 저장소에 대한 유일한 참조라고 가정해서는 안 된다는 점에 유의하세요. 예를 들어 [`DirectoryBasedExampleDatabase`](#hypothesis.database.DirectoryBasedExampleDatabase "hypothesis.database.DirectoryBasedExampleDatabase") 인스턴스 두 개가 같은 디렉터리를 참조한다면, 그 데이터베이스가 파일을 변경한 것이 아니더라도 디렉터리에 파일이 추가되거나 제거될 때마다 _broadcast_change를 호출해야 합니다.

  **_start_listening()**
    데이터베이스가 변경 리스너를 추가할 때 이전에 변경 리스너가 하나도 없었다면 호출됩니다. 비용이 큰 감지 작업을 필요할 때까지 시작하지 않고 기다릴 수 있도록 하기 위한 것입니다.

    `_start_listening`과 `_stop_listening`은 번갈아 호출됨이 보장되므로, 중간에 `_stop_listening` 호출 없이 `_start_listening`이 연속으로 여러 번 호출되는 경우는 처리하지 않아도 됩니다.

  **_stop_listening()**
    데이터베이스에 변경 리스너가 하나도 남지 않게 될 때마다 호출됩니다.

    `_stop_listening`과 `_start_listening`은 번갈아 호출됨이 보장되므로, 중간에 `_start_listening` 호출 없이 `_stop_listening`이 연속으로 여러 번 호출되는 경우는 처리하지 않아도 됩니다.

**class hypothesis.database.InMemoryExampleDatabase**
  인메모리 딕셔너리로 구현한 비영속 예제 데이터베이스입니다.

  한 세션에서 테스트 함수를 여러 번 호출하거나 다른 데이터베이스 구현을 테스트할 때 유용할 수 있지만, 실행 사이에 유지되지 않으므로 일반적인 용도로는 권장하지 않습니다.

**class hypothesis.database.DirectoryBasedExampleDatabase(*path*)**
  디렉터리를 사용해 Hypothesis 예제를 파일로 저장합니다.

  각 테스트는 디렉터리 하나에 대응하고, 각 예제는 그 디렉터리 안의 파일 하나에 대응합니다. 내용은 꽤 불투명하지만, 예를 들어 다음 `.gitignore`와 함께 디렉터리를 버전 관리에 체크인하여 [`DirectoryBasedExampleDatabase`](#hypothesis.database.DirectoryBasedExampleDatabase "hypothesis.database.DirectoryBasedExampleDatabase")를 공유할 수 있습니다:

  ```python
  # Ignore files cached by Hypothesis...
  .hypothesis/*
  # except for the examples directory
  !.hypothesis/examples/
  ```

  다만 이는 Hypothesis를 정확한 버전으로 고정할 때만 의미가 있으며, 대개는 네트워크 데이터 저장소로 공유 데이터베이스를 구현할 것을 권장합니다. [`ExampleDatabase`](#hypothesis.database.ExampleDatabase "hypothesis.database.ExampleDatabase")와 [`MultiplexedDatabase`](#hypothesis.database.MultiplexedDatabase "hypothesis.database.MultiplexedDatabase") 헬퍼를 참고하세요.

**class hypothesis.database.GitHubArtifactDatabase(**

  *owner*,

  *repo*,

  *artifact_name='hypothesis-example-db'*,

  *cache_timeout=datetime.timedelta(days=1)*,

  *path=None*,

)
  [GitHub Actions](https://docs.github.com/en/actions) 아티팩트에서 로드하는 파일 기반 데이터베이스입니다.

  CI 실행과 개발자 사이에 예제 데이터베이스를 공유하는 데 사용할 수 있으며, 개발자는 CI의 데이터베이스에 읽기 전용으로 접근하게 됩니다. 이는 지속적 퍼징(즉 [HypoFuzz](../hypofuzz/index.md))에 특히 유용합니다. CI 시스템은 퍼징으로 새로운 실패하는 테스트 케이스를 찾는 데 도움을 주고, 개발자는 별다른 수작업 없이 로컬에서 이를 재현할 수 있습니다.

  참고

  `GITHUB_TOKEN`을 환경 변수로 제공해야 합니다. CI에서는 Github Actions가 자동으로 제공하지만, 로컬에서 사용하려면 직접 설정해야 합니다. 개발자 컴퓨터에서는 대개 [Personal Access Token](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens)을 사용합니다. 저장소가 비공개라면 토큰에 classic 토큰의 경우 `repo` 범위가, fine-grained 토큰의 경우 `actions:read`가 있어야 합니다.

  대부분의 경우 로컬의 디렉터리 기반 데이터베이스와 이 데이터베이스를 결합하여 [`MultiplexedDatabase`](#hypothesis.database.MultiplexedDatabase "hypothesis.database.MultiplexedDatabase")를 통해 사용합니다. 예를 들면 다음과 같습니다.

  ```python
  local = DirectoryBasedExampleDatabase(".hypothesis/examples")
  shared = ReadOnlyDatabase(GitHubArtifactDatabase("user", "repo"))

  settings.register_profile("ci", database=local)
  settings.register_profile("dev", database=MultiplexedDatabase(local, shared))
  # We don't want to use the shared database in CI, only to populate its local one.
  # which the workflow should then upload as an artifact.
  settings.load_profile("ci" if os.environ.get("CI") else "dev")
  ```

  참고

  이 데이터베이스는 읽기 전용이므로 항상 [`ReadOnlyDatabase`](#hypothesis.database.ReadOnlyDatabase "hypothesis.database.ReadOnlyDatabase")로 감싸야 합니다.

  이런 설정은 다음과 같은 내용을 포함하는 GitHub Actions 워크플로와 함께 사용할 수 있습니다.

  ```yaml
  - name: Download example database
    uses: dawidd6/action-download-artifact@v9
    with:
      name: hypothesis-example-db
      path: .hypothesis/examples
      if_no_artifact_found: warn
      workflow_conclusion: completed

  - name: Run tests
    run: pytest

  - name: Upload example database
    uses: actions/upload-artifact@v3
    if: always()
    with:
      name: hypothesis-example-db
      path: .hypothesis/examples
  ```

  공식 [actions/download-artifact](https://github.com/actions/download-artifact)는 이전 워크플로 실행의 아티팩트 다운로드를 지원하지 않으므로, 이 워크플로에서는 [dawidd6/action-download-artifact](https://github.com/dawidd6/action-download-artifact)로 최신 아티팩트를 다운로드합니다.

  이 데이터베이스는 기본 만료 기간이 1일인 간단한 파일 기반 캐시를 자동으로 구현합니다. `cache_timeout` 프로퍼티로 조정할 수 있습니다.

  모노레포를 지원하려면 고유한 `artifact_name`을 제공할 수 있습니다(예: `hypofuzz-example-db-frontend`).

**class hypothesis.database.ReadOnlyDatabase(*db*)**
  주어진 데이터베이스를 읽기 전용으로 만드는 래퍼입니다.

  구현은 `fetch`를 그대로 통과시키고 `save`, `delete`, `move`를 조용히 아무 일도 하지 않게 만듭니다.

  이렇게 하면 오래된 예제를 자동으로 버리는 Hypothesis의 기능이 비활성화된다는 점에 유의하세요. 로컬이나 개발 중인 브랜치의 변경을 되돌려 전파하지 않으면서, 로컬 컴퓨터가 (CI 서버 등의) 공유 데이터베이스에 접근할 수 있게 하려고 설계되었습니다.

**class hypothesis.database.MultiplexedDatabase(dbs*)**
  여러 데이터베이스를 감싸는 래퍼입니다.

  각 `save`, `fetch`, `move`, `delete` 연산은 감싼 모든 데이터베이스에 대해 실행됩니다. 감싼 데이터베이스 가운데 둘 이상에 같은 값이 있더라도 `fetch`는 중복된 값을 내지 않습니다.

  다음과 같이 [`ReadOnlyDatabase`](#hypothesis.database.ReadOnlyDatabase "hypothesis.database.ReadOnlyDatabase")와 잘 결합됩니다.

  ```python
  local = DirectoryBasedExampleDatabase("/tmp/hypothesis/examples/")
  shared = CustomNetworkDatabase()

  settings.register_profile("ci", database=shared)
  settings.register_profile(
      "dev", database=MultiplexedDatabase(local, ReadOnlyDatabase(shared))
  )
  settings.load_profile("ci" if os.environ.get("CI") else "dev")
  ```

  이렇게 하면 CI 시스템이나 퍼징 실행이 중앙의 공유 데이터베이스를 채울 수 있습니다. 개발 컴퓨터의 로컬 실행은 CI의 모든 실패를 재현할 수 있지만, 자신의 실패만 로컬에 캐시하며 공유 데이터베이스에서 예제를 제거할 수 없습니다.

**class hypothesis.database.BackgroundWriteDatabase(*db*)**
  주어진 데이터베이스에 대한 쓰기를 백그라운드 스레드로 미루는 래퍼입니다.

  [`fetch()`](#hypothesis.database.ExampleDatabase.fetch "hypothesis.database.ExampleDatabase.fetch")를 호출하면 데이터베이스에서 가져오기 전에 큐에 쌓인 쓰기가 끝나기를 기다립니다.

**class hypothesis.extra.redis.RedisExampleDatabase(**

  *redis*,

  ***,

  *expire_after=datetime.timedelta(days=8)*,

  *key_prefix=b'hypothesis-example:'*,

  *listener_channel='hypothesis-changes'*,

)
  Hypothesis 예제를 주어진 [`Redis`](https://redis.readthedocs.io/en/stable/connections.html#redis.Redis) 데이터 저장소에 집합으로 저장합니다.

  [`MultiplexedDatabase`](#hypothesis.database.MultiplexedDatabase "hypothesis.database.MultiplexedDatabase")의 레시피에 나온 것처럼 공유 데이터베이스에 특히 유용합니다.

  참고

  테스트가 `expire_after` 동안 실행되지 않으면 해당 예제의 만료가 허용됩니다. 기본 유지 시간은 매주 실행하는 경우 그 사이에 예제가 유지되는 길이입니다.

## 상태 기반 테스트

**class hypothesis.stateful.RuleBasedStateMachine**
  RuleBasedStateMachine은 상태 기계를 정의하는 구조화된 방법을 제공합니다.

  상태 기계가 테스트 대상 시스템과 일부 보조 데이터를 가지고 있다는 것이 기본 발상입니다. 이 데이터는 인스턴스 변수에 저장하거나 Bundle로 나눌 수 있습니다. 상태 기계에는 번들(또는 일반 전략)에서 데이터를 읽거나, 번들에 데이터를 넣거나, 기계의 상태를 바꾸거나, 속성을 검증할 수 있는 규칙의 집합이 있습니다. 어느 시점에서든 적용할 수 있는 규칙이 무작위로 실행됩니다.

### 규칙

**hypothesis.stateful.rule(*, *targets=()*, *target=None*, *kwargs*)**
  RuleBasedStateMachine용 데코레이터입니다. `target`이나 `targets`에 있는 모든 Bundle은 이 함수의 최종 결과가 어디로 가야 하는지 정의합니다. 둘 다 비어 있으면 최종 결과는 버려집니다.

  `target`은 Bundle이어야 하며, 결과를 여러 번들에 복제해야 한다면 번들의 튜플을 `targets` 인수로 전달할 수 있습니다. 한 규칙에 두 인수를 모두 사용하는 것은 유효하지 않습니다. 결과가 여러 번들 가운데 정확히 하나로 가야 한다면 각 경우마다 별도의 규칙을 정의하세요.

  kwargs는 함수 호출에 전달할 인수를 정의합니다. 그 값이 Bundle이거나 `b`가 Bundle인 `consumes(b)`이면, 이전에 그 번들을 위해 만들어진 값이 제공됩니다. `consumes`를 사용하면 그 값이 번들에서 제거되기도 합니다.

  그 밖의 kwargs는 전략이어야 하며, 전략에서 나온 값이 제공됩니다.

**hypothesis.stateful.consumes(*bundle*)**
  RuleBasedStateMachine에 규칙을 도입할 때 이 함수를 사용하면, 주어진 규칙의 단계에서 사용된 각 값을 어느 번들에서 제거해야 하는지 표시할 수 있습니다. 이 함수는 다른 전략처럼 다루고 결합할 수 있는 전략 객체를 반환합니다.

  예를 들어 다음과 같이 선언된 규칙은

  `@rule(value1=b1, value2=consumes(b2), value3=lists(consumes(b3)))`

  실행될 때마다 Bundle `b2`의 값 하나와 Bundle `b3`의 값 여러 개를 소비해 `value2`와 `value3`을 채웁니다.

**hypothesis.stateful.multiple(args*)**
  이 함수를 사용하면 규칙의 대상에 여러 결과를 전달할 수 있습니다. 규칙에서 `return multiple(result1, result2, ...)`를 사용하면 됩니다.

  인수 없이 `return multiple()`을 사용해 아무 결과도 전달하지 않고 규칙을 끝낼 수도 있습니다.

**class hypothesis.stateful.Bundle(**

  *name*,

  ***,

  *consume=False*,

  *draw_references=False*,

  *transformations=()*,

)
  상태 기반 테스트에서 사용하는 값의 컬렉션입니다.

  번들은 규칙이 값을 추가할 수 있고, (다른 전략처럼) 이후 규칙의 입력으로 사용할 수 있는 일종의 전략입니다.

  전달되는 `name` 인수는 상태 기계가 내부적으로 번들을 가리키는 이름입니다. 두 번들의 이름이 같을 수 없습니다. 대입하는 어트리뷰트를 Bundle의 이름으로 사용하는 것이 관례입니다:

  ```python
  class MyStateMachine(RuleBasedStateMachine):
      keys = Bundle("keys")
  ```

  번들은 같은 값을 두 번 이상 포함할 수 있습니다. 이는 [`consumes()`](#hypothesis.stateful.consumes "hypothesis.stateful.consumes")로 값을 다시 제거할 때 중요해집니다.

  `consume` 인수가 True로 설정되어 있으면, 이 번들에서 뽑은 모든 값은 요청될 때 (위와 같이) 소비됩니다.

  번들은 다른 전략처럼 [`.filter()`](strategies.md#hypothesis.strategies.SearchStrategy.filter "hypothesis.strategies.SearchStrategy.filter") 및 [`.map()`](strategies.md#hypothesis.strategies.SearchStrategy.map "hypothesis.strategies.SearchStrategy.map")과 함께 사용할 수 있으며, 어떤 순서로든 [`consumes()`](#hypothesis.stateful.consumes "hypothesis.stateful.consumes")와 합성됩니다. 예를 들어 `consumes(b.filter(fn))`과 `consumes(b).filter(fn)`은 동등하며, 실제로 뽑은 값만 소비합니다.

**hypothesis.stateful.initialize(*, *targets=()*, *target=None*, *kwargs*)**
  RuleBasedStateMachine용 데코레이터입니다.

  initialize 데코레이터는 rule처럼 동작하지만, `@initialize()`로 데코레이트된 모든 메서드는 `@rule()`로 데코레이트된 메서드보다 먼저 임의의 순서로 호출됩니다. 각 `@initialize()` 메서드는 실행마다 정확히 한 번 호출됩니다. 단, 하나가 예외를 발생시키면 그 뒤에는 `.teardown()` 메서드만 실행됩니다. `@initialize()` 메서드에는 사전 조건을 둘 수 없습니다.

**hypothesis.stateful.precondition(*precond*)**
  RuleBasedStateMachine의 규칙에 사전 조건을 적용하는 데코레이터입니다. 규칙이 상태 기계에서 유효한 단계로 간주되기 위한 사전 조건을 지정하며, 규칙 안에서 [`assume()`](#hypothesis.assume "hypothesis.assume")을 사용하는 것보다 효율적입니다. `precond` 함수는 RuleBasedStateMachine 인스턴스로 호출되며 True 또는 False를 반환해야 합니다. 대개 그 인스턴스의 어트리뷰트를 확인해야 합니다.

  예를 들면 다음과 같습니다:

  ```python
  class MyTestMachine(RuleBasedStateMachine):
      state = 1

      @precondition(lambda self: self.state != 0)
      @rule(numerator=integers())
      def divide_with(self, numerator):
          self.state = numerator / self.state
  ```

  한 규칙에 여러 사전 조건을 적용하면 모두 True를 반환할 때만 유효한 단계로 간주됩니다. 사전 조건은 규칙뿐 아니라 불변 조건에도 적용할 수 있습니다.

**hypothesis.stateful.invariant(*, *check_during_init=False*)**
  RuleBasedStateMachine의 규칙에 불변 조건을 적용하는 데코레이터입니다. 데코레이트된 함수는 모든 규칙 뒤에 실행되며, 예외를 발생시켜 불변 조건이 깨졌음을 나타낼 수 있습니다.

  예를 들면 다음과 같습니다:

  ```python
  class MyTestMachine(RuleBasedStateMachine):
      state = 1

      @invariant()
      def is_nonzero(self):
          assert self.state != 0
  ```

  기본적으로 불변 조건은 모든 [`@initialize()`](#hypothesis.stateful.initialize "hypothesis.stateful.initialize") 규칙이 실행된 뒤에만 확인합니다. 초기화 중에도 확인할 수 있는 불변 조건에는 `check_during_init=True`를 전달하세요.

### 상태 기계 실행하기

TestCase 인프라를 우회하려면 직접 호출할 수 있습니다. stateful 모듈은 [`run_state_machine_as_test()`](#hypothesis.stateful.run_state_machine_as_test "hypothesis.stateful.run_state_machine_as_test")를 제공합니다. 이 함수는 [`RuleBasedStateMachine`](#hypothesis.stateful.RuleBasedStateMachine "hypothesis.stateful.RuleBasedStateMachine")을 반환하는 임의의 함수와 선택적인 settings 매개변수를 받으며, 제공되는 클래스 기반 runTest와 같은 일을 합니다.

**hypothesis.stateful.run_state_machine_as_test(**

  *state_machine_factory*,

  ***,

  *settings=None*,

  *_min_steps=0*,

)
  상태 기계 정의를 테스트로 실행합니다. 조용히 아무 일도 하지 않거나, 문제를 일으키는 최소 프로그램을 출력하고 예외를 발생시킵니다.

  state_machine_factory는 인수 없이 호출했을 때 RuleBasedStateMachine 인스턴스를 반환하는 것이면 무엇이든 됩니다. 클래스일 수도 있고 함수일 수도 있습니다. settings는 테스트의 실행을 제어하는 데 사용됩니다.

## Hypothesis 예외

Hypothesis가 발생시키는 사용자 정의 예외입니다.

**class hypothesis.errors.HypothesisException**
  Hypothesis가 던지는 예외의 일반적인 부모 클래스입니다.

**class hypothesis.errors.HypothesisDeprecationWarning**
  Hypothesis가 내보내는 사용 중단 경고입니다.

  DeprecationWarning은 기본 경고 필터에서 숨겨지므로 실제로는 FutureWarning을 상속합니다.

  [`warnings`](../../python/library/warnings.md#module-warnings "(in Python v3.15)") 모듈을 설정하여 이 경고를 다른 경고와 다르게 처리할 수 있습니다. 오류로 바꾸거나 완전히 억제할 수 있습니다. 물론 저희는 전자를 선호합니다!

**class hypothesis.errors.NonInteractiveExampleWarning**
  [`.example()`](strategies.md#hypothesis.strategies.SearchStrategy.example "hypothesis.strategies.SearchStrategy.example")이 대화형 사용이 아닌 곳에서 쓰이면 내보냅니다.

  [`.example()`](strategies.md#hypothesis.strategies.SearchStrategy.example "hypothesis.strategies.SearchStrategy.example")은 탐색적이고 대화형인 작업을 위한 것이며, 테스트 스위트의 일부로 실행하기 위한 것이 아닙니다.

**class hypothesis.errors.NonRoundTrippableCharactersWarning**
  [`characters()`](strategies.md#hypothesis.strategies.characters "hypothesis.strategies.characters")의 `codec` 인수가, 인코딩에는 성공하지만 같은 문자로 다시 디코딩되지 않는 문자의 생성을 허용할 때 내보냅니다.

  이 경고를 없애려면 그런 문자를 각각 `include_characters`나 `exclude_characters`에 전달하세요.

**class hypothesis.errors.Flaky**
  비결정적 실패의 기반 클래스입니다. 대개 더 구체적인 서브클래스([`FlakyFailure`](#hypothesis.errors.FlakyFailure "hypothesis.errors.FlakyFailure") 또는 [`FlakyStrategyDefinition`](#hypothesis.errors.FlakyStrategyDefinition "hypothesis.errors.FlakyStrategyDefinition")) 중 하나가 발생합니다.

  더 보기

  [불안정한 실패 튜토리얼](../tutorial/flaky.md)도 참고하세요.

**class hypothesis.errors.FlakyStrategyDefinition**
  이 함수가 일관되지 않은 데이터 생성을 일으키는 것으로 보입니다.

  **이 문제의 흔한 원인은 다음과 같습니다.**
    1. 전략이 외부 상태에 의존합니다. 예를 들어 외부 난수 생성기를 사용합니다. 관련된 모든 상태를 Hypothesis에서 전달받는 버전을 만들어 보세요.

  더 보기

  [불안정한 실패 튜토리얼](../tutorial/flaky.md)도 참고하세요.

**class hypothesis.errors.FlakyFailure(*msg*, *group*)**
  이 함수가 비결정적으로 실패하는 것으로 보입니다. 이 값을 전달했을 때 적어도 한 번은 실패했지만, 이후 호출에서는 실패하지 않았거나 다른 오류가 발생했습니다.

  **이 문제의 흔한 원인은 다음과 같습니다.**
    1. 함수가 외부 상태에 의존합니다. 예를 들어 외부 난수 생성기를 사용합니다. 관련된 모든 상태를 Hypothesis에서 전달받는 버전을 만들어 보세요.
    2. 함수의 재귀가 지나치게 깊어, 어디에서 호출되었는지에 따라 실패 여부가 민감하게 달라집니다.
    3. 함수가 타이밍에 민감하여 걸리는 시간에 따라 실패하거나 통과할 수 있습니다. 그렇지 않은 더 작은 함수로 나누어 대신 그 함수들을 테스트해 보세요.

  더 보기

  [불안정한 실패 튜토리얼](../tutorial/flaky.md)도 참고하세요.

**class hypothesis.errors.FlakyBackendFailure(*msg*, *group*)**
  [대체 백엔드](../extensions.md#alternative-backends)가 실패를 보고했지만, Hypothesis 백엔드에서 재생했을 때 그 실패가 재현되지 않았습니다.

  대체 백엔드가 실패를 보고하면 Hypothesis는 먼저 불안정한지 확인하기 위해 표준 Hypothesis 백엔드에서 재생합니다. 실패가 재현되지 않으면 Hypothesis는 이 예외를 발생시킵니다.

**class hypothesis.errors.InvalidArgument**
  Hypothesis 함수의 인수가 어떤 식으로든 잘못되었음을 나타냅니다.

**class hypothesis.errors.ResolutionFailed**
  Hypothesis가 타입을 전략으로 해석해야 했지만 실패했습니다.

  타입 추론은 최선을 다하는 수준이므로, 어노테이션이 있지만 `builds()` 대상의 필수 인수에 대해 해석할 수 없었거나 사용자가 `...`를 전달한 경우에만 발생합니다.

**class hypothesis.errors.Unsatisfiable**
  이 가설의 가정을 만족하는 테스트 케이스를 충분히 찾기 전에 테스트 케이스가 다 떨어졌습니다.

  함수가 만족하기 너무 어려운 방식으로 [`assume()`](#hypothesis.assume "hypothesis.assume")을 사용하기 때문일 수 있습니다. 그렇다면 사용자 정의 전략을 작성하거나 더 나은 출발점을 사용해 보세요(예를 들어 리스트의 값이 고유해야 한다고 요구하고 있다면, 대신 리스트에서 중복된 값을 모두 걸러 낼 수 있습니다).

**class hypothesis.errors.DidNotReproduce**

**class hypothesis.errors.DeadlineExceeded(*runtime*, *deadline*)**
  [`settings.deadline`](#hypothesis.settings.deadline "hypothesis.settings.deadline") 설정에 비해 입력을 실행하는 데 너무 오래 걸리면 발생합니다.

## Django

더 보기

`hypothesis.extra.django` 모듈의 전략에 관한 문서는 [Django 전략 레퍼런스](strategies.md#django-strategies)를 참고하세요.

Hypothesis는 Django 테스트에 특화된 여러 기능을 제공하며, `hypothesis[django]` [추가 기능](../extras.md)으로 사용할 수 있습니다. 일반 지원 또는 확장 지원 중인 모든 버전 계열로 테스트하므로, 아직 보안 패치를 받고 있다면 Hypothesis로 테스트할 수 있습니다.

**class hypothesis.extra.django.TestCase(args*, *kwargs*)**

사용법은 꽤 간단합니다. [`hypothesis.extra.django.TestCase`](#hypothesis.extra.django.TestCase "hypothesis.extra.django.TestCase"), [`hypothesis.extra.django.SimpleTestCase`](#hypothesis.extra.django.SimpleTestCase "hypothesis.extra.django.SimpleTestCase"), [`hypothesis.extra.django.TransactionTestCase`](#hypothesis.extra.django.TransactionTestCase "hypothesis.extra.django.TransactionTestCase"), [`LiveServerTestCase`](#hypothesis.extra.django.LiveServerTestCase "hypothesis.extra.django.LiveServerTestCase"), [`StaticLiveServerTestCase`](#hypothesis.extra.django.StaticLiveServerTestCase "hypothesis.extra.django.StaticLiveServerTestCase") 중 하나의 서브클래스를 만들기만 하면 [`@given`](#hypothesis.given "hypothesis.given")을 평소처럼 사용할 수 있습니다. 이때 트랜잭션은, 일반 django 테스트 스위트에서 [`@given`](#hypothesis.given "hypothesis.given")을 사용했을 때처럼 테스트 함수 단위가 아니라 테스트 케이스 단위가 됩니다(테스트 함수가 여러 번 호출되고 서로 간섭하지 않기를 원하므로 이 점이 중요합니다). 이 클래스들에서 [`@given`](#hypothesis.given "hypothesis.given")을 사용하지 않는 테스트 케이스는 [`django:django.test.TestCase`](https://docs.djangoproject.com/en/stable/topics/testing/tools/#django.test.TestCase)나 [`django:django.test.TransactionTestCase`](https://docs.djangoproject.com/en/stable/topics/testing/tools/#django.test.TransactionTestCase)와 마찬가지로 평소처럼 실행됩니다.

**class hypothesis.extra.django.SimpleTestCase(args*, *kwargs*)**

**class hypothesis.extra.django.TransactionTestCase(args*, *kwargs*)**

**class hypothesis.extra.django.LiveServerTestCase(args*, *kwargs*)**

**class hypothesis.extra.django.StaticLiveServerTestCase(args*, *kwargs*)**

정말로 각 테스트 케이스를 데이터베이스 트랜잭션에서 실행해야 하는 경우가 아니라면 [`TransactionTestCase`](#hypothesis.extra.django.TransactionTestCase "hypothesis.extra.django.TransactionTestCase")는 피할 것을 권장합니다. Hypothesis가 이를 반복문에서 실행하므로 [`django:django.test.TransactionTestCase`](https://docs.djangoproject.com/en/stable/topics/testing/tools/#django.test.TransactionTestCase)에 원래 있던 성능 문제가 크게 심해져 테스트가 정말 느려집니다. [`TransactionTestCase`](#hypothesis.extra.django.TransactionTestCase "hypothesis.extra.django.TransactionTestCase")를 사용한다면, 느린 테스트 케이스 생성으로 인한 [`HealthCheck`](#hypothesis.HealthCheck "hypothesis.HealthCheck") 오류를 피하기 위해 `@settings(suppress_health_check=[HealthCheck.too_slow])`를 사용해야 할 수 있습니다.

테스트 클래스를 설정했으면 이제 [`from_model()`](strategies.md#hypothesis.extra.django.from_model "hypothesis.extra.django.from_model")로 만든 Django 모델 전략을 [`@given`](#hypothesis.given "hypothesis.given")에 전달할 수 있습니다. 예를 들어 [테스트에 사용하는 간단한 django 프로젝트](https://github.com/HypothesisWorks/hypothesis/blob/master/hypothesis/tests/django/toystore/models.py)를 사용하면 다음과 같습니다.

```pycon
>>> from hypothesis.extra.django import from_model
>>> from toystore.models import Customer
>>> c = from_model(Customer).example()
>>> c
<Customer: Customer object>
>>> c.email
'jaime.urbina@gmail.com'
>>> c.name
'\U00109d3d\U000e07be\U000165f8\U0003fabf\U000c12cd\U000f1910\U00059f12\U000519b0\U0003fabf\U000f1910\U000423fb\U000423fb\U00059f12\U000e07be\U000c12cd\U000e07be\U000519b0\U000165f8\U0003fabf\U0007bc31'
>>> c.age
-873375803
```

Hypothesis는 관련 데이터 타입에 맞는 아무 값으로 이것을 만들었습니다.

고객의 나이는 분명히 현실적이지 않은데, 이는 이 필드의 유효한 범위를 설정하는 [`MinValueValidator`](https://docs.djangoproject.com/en/stable/ref/validators/#django.core.validators.MinValueValidator) 등을 사용하지 않았기 때문입니다(또는 최댓값 검증기만 필요한 [`PositiveSmallIntegerField`](https://docs.djangoproject.com/en/stable/ref/models/fields/#django.db.models.PositiveSmallIntegerField)를 사용하지 않았기 때문입니다).

검증기를 *붙였다면* Hypothesis는 유효성 검사를 통과하는 테스트 케이스만 생성합니다. 때로는 이 필터링 때문에 [`HealthCheck`](#hypothesis.HealthCheck "hypothesis.HealthCheck")에 걸릴 수 있으므로, 전략 수준에서 유효성 검사를 건너뛰도록 전략을 명시적으로 전달해 보겠습니다.

```pycon
>>> from hypothesis.strategies import integers
>>> c = from_model(Customer, age=integers(min_value=0, max_value=120)).example()
>>> c
<Customer: Customer object>
>>> c.age
5
```

### 사용자 정의 필드 타입

사용자 정의 Django 필드 타입이 있다면, 그 타입의 기본 전략을 등록하여 Hypothesis의 모델 도출 기능에 등록할 수 있습니다.

```pycon
>>> from toystore.models import CustomishField, Customish
>>> from_model(Customish).example()
hypothesis.errors.InvalidArgument: Missing arguments for mandatory field
    customish for model Customish
>>> from hypothesis.extra.django import register_field_strategy
>>> from hypothesis.strategies import just
>>> register_field_strategy(CustomishField, just("hi"))
>>> x = from_model(Customish).example()
>>> x.customish
'hi'
```

이 매핑은 정확한 타입을 기준으로 합니다. 서브타입은 이를 상속하지 않습니다.

### 자식 모델 생성하기

현재 hypothesis-django는 의존 모델 생성을 명시적으로 지원하지 않습니다. 즉 Company 모델은 Shop을 생성하지 않습니다. 하지만 의존 모델도 생성하고 싶다면 다음과 같이 [`.flatmap()`](strategies.md#hypothesis.strategies.SearchStrategy.flatmap "hypothesis.strategies.SearchStrategy.flatmap") 함수를 사용해 흉내 낼 수 있습니다.

```python
from hypothesis.strategies import just, lists

def generate_with_shops(company):
    return lists(from_model(Shop, company=just(company))).map(lambda _: company)

company_with_shops_strategy = from_model(Company).flatmap(generate_with_shops)
```

이 코드가 하는 일을 풀어 보겠습니다.

flatmap은 원래 전략에서 값을 뽑고, 그 값에 새로운 전략을 돌려주는 함수를 적용하는 방식으로 동작합니다. 그런 다음 *그* 전략에서 값을 뽑습니다. 이 경우에는 먼저 회사를 뽑은 다음 그 회사에 속하는 상점의 리스트를 뽑습니다. [`just()`](strategies.md#hypothesis.strategies.just "hypothesis.strategies.just") 전략은 뽑을 때마다 항상 그 하나의 값을 만들어 내는 전략이므로, `from_model(Shop, company=just(company))`는 원래 회사에 속하는 Shop을 생성하는 전략입니다.

따라서 다음 코드는 모두 같은 회사에 속하는 상점의 리스트를 만들어 줍니다.

```python
from_model(Company).flatmap(lambda c: lists(from_model(Shop, company=just(c))))
```

이것과 위 코드의 유일한 차이는 상점이 아니라 회사를 원한다는 점입니다. 여기서 안쪽 map이 쓰입니다. 상점 리스트를 만든 다음 버리고, 대신 처음에 시작한 회사를 반환합니다. Hypothesis가 생성하는 모델은 데이터베이스에 저장되므로 이렇게 해도 동작합니다. 즉 데이터베이스에 자식을 만드는 부수 효과만을 위해 안쪽 전략을 실행하는 셈입니다.

### 기본 키 값 생성하기

모델에 (기본 자동 증가 기본 키가 아니라) 전략으로 생성하려는 사용자 정의 기본 키가 있다면, Hypothesis는 기본 키가 중복될 가능성에 대처해야 합니다.

모델 전략이 기본 키 필드의 값을 생성하면, Hypothesis는 [`update_or_create()`](https://docs.djangoproject.com/en/stable/ref/models/querysets/#django.db.models.query.QuerySet.update_or_create)로 모델 인스턴스를 생성합니다. 이때 이 테스트 케이스의 데이터베이스에 같은 기본 키를 가진 기존 인스턴스가 있으면 덮어씁니다.

### `MultiValueField`에 관하여

Django 폼에는 여러 필드를 이름 있는 한 필드 아래에 결합할 수 있는 [`MultiValueField`](https://docs.djangoproject.com/en/stable/ref/forms/fields/#django.forms.MultiValueField)가 있으며, 대표적인 예가 [`SplitDateTimeField`](https://docs.djangoproject.com/en/stable/ref/forms/fields/#django.forms.SplitDateTimeField)입니다.

```python
class CustomerForm(forms.Form):
    name = forms.CharField()
    birth_date_time = forms.SplitDateTimeField()
```

[`from_form()`](strategies.md#hypothesis.extra.django.from_form "hypothesis.extra.django.from_form")은 `MultiValueField` 서브클래스를 직접 지원합니다. 하지만 전략을 직접 정의하려면 Django가 `MultiValueField`의 데이터를 독특한 방식으로 바인딩한다는 점을 알아 두세요. 구체적으로, 각 하위 필드는 필드 이름(예: `birth_date_time`)과 `MultiValueField` 안에서의 하위 필드 인덱스로 지정되는 자신만의 항목을 `data`에 가져야 합니다. 따라서 위 예제의 폼 `data`는 다음과 같은 모습일 수 있습니다.

```python
{
    "name": "Samuel John",
    "birth_date_time_0": "2018-05-19",  # the date, as the first sub-field
    "birth_date_time_1": "15:18:00",  # the time, as the second sub-field
}
```

그러므로 이런 필드의 전략을 직접 정의하려면 하위 필드를 적절하게 지정해야 합니다.

```python
from_form(CustomerForm, birth_date_time_0=just("2018-05-19"))
```

## 외부 퍼저

**hypothesis.core.HypothesisHandle.fuzz_one_input = <property object>**
  바이트열 `buffer`로 구동하여 테스트를 퍼징 대상으로 실행합니다.

  전달된 `buffer`에 따라 다음 세 가지 중 하나가 일어납니다.

  - 너무 짧거나 [`assume()`](#hypothesis.assume "hypothesis.assume") 또는 [`.filter()`](strategies.md#hypothesis.strategies.SearchStrategy.filter "hypothesis.strategies.SearchStrategy.filter")로 걸러지는 등의 이유로 바이트열이 유효하지 않으면 [`fuzz_one_input()`](#hypothesis.core.HypothesisHandle.fuzz_one_input "hypothesis.core.HypothesisHandle.fuzz_one_input")은 `None`을 반환합니다.
  - 바이트열이 유효하고 테스트가 통과하면 [`fuzz_one_input()`](#hypothesis.core.HypothesisHandle.fuzz_one_input "hypothesis.core.HypothesisHandle.fuzz_one_input")은 그 [테스트 케이스](../glossary.md#term-test-case)를 재생하는, 정규화되고 가지치기된 바이트열을 반환합니다. 이는 변이형 퍼저의 성능을 개선하는 선택지로 제공되지만, 무시해도 안전합니다.
  - 테스트가 *실패*하면, 즉 예외가 발생하면 [`fuzz_one_input()`](#hypothesis.core.HypothesisHandle.fuzz_one_input "hypothesis.core.HypothesisHandle.fuzz_one_input")은 가지치기된 버퍼를 [Hypothesis 예제 데이터베이스](#database)에 추가한 다음 그 예외를 다시 발생시킵니다. 퍼징으로 찾은 모든 실패를 재현하고 최소화하고 중복을 제거하려면 테스트 스위트를 실행하기만 하면 됩니다!

  데이터베이스 쓰기가 성능에 미치는 영향을 줄이기 위해 [`fuzz_one_input()`](#hypothesis.core.HypothesisHandle.fuzz_one_input "hypothesis.core.HypothesisHandle.fuzz_one_input")은 알려진 실패의 유효한 축소에 해당하는 실패 입력만 기록합니다. 따라서 쓰기 횟수는 실행 시간에 선형으로 비례하지 않고 상수와 log(N) 사이 어딘가입니다. 하지만 이 추적은 지속되는 퍼징 프로세스 안에서만 동작합니다. forkserver 퍼저의 경우 본 실행에는 `database=None`을 사용하고, 실패를 분석해야 하면 데이터베이스를 활성화해 재생할 것을 권장합니다.

  입력 바이트열과 출력 바이트열의 해석은 [데이터베이스](#database)나 [`@reproduce_failure`](#hypothesis.reproduce_failure "hypothesis.reproduce_failure")와 마찬가지로, 사용 중인 Hypothesis의 정확한 버전과 테스트에 주어진 전략에 따라 달라진다는 점에 유의하세요.

  ### [`@settings`](#hypothesis.settings "hypothesis.settings")와의 상호작용

  [`fuzz_one_input()`](#hypothesis.core.HypothesisHandle.fuzz_one_input "hypothesis.core.HypothesisHandle.fuzz_one_input")은 바이트열로 테스트 함수를 구동하는 데 필요한 만큼만 Hypothesis 내부 기능을 사용하므로, 대부분의 설정은 이 모드에서 효과가 없습니다. 퍼징하기 전에 평소 방식으로 테스트를 실행해 헬스 체크의 이점을 얻고, 퍼징한 뒤에도 실행해 발견된 오류를 재생하고 축소하고 중복을 제거해 보고할 것을 권장합니다.

  - [`settings.database`](#hypothesis.settings.database "hypothesis.settings.database")는 [`fuzz_one_input()`](#hypothesis.core.HypothesisHandle.fuzz_one_input "hypothesis.core.HypothesisHandle.fuzz_one_input")에서 *사용됩니다*. 다음에 테스트를 실행할 때 재생되도록 실패를 데이터베이스에 추가하는 것이, Hypothesis가 선호하는 보고 메커니즘이자 [‘퍼저 길들이기’ 문제](https://blog.regehr.org/archives/925)에 대한 답입니다.
  - [`settings.verbosity`](#hypothesis.settings.verbosity "hypothesis.settings.verbosity")와 [`settings.stateful_step_count`](#hypothesis.settings.stateful_step_count "hypothesis.settings.stateful_step_count")는 평소처럼 동작합니다.
  - [`deadline`](#hypothesis.settings.deadline "hypothesis.settings.deadline"), [`derandomize`](#hypothesis.settings.derandomize "hypothesis.settings.derandomize"), [`max_examples`](#hypothesis.settings.max_examples "hypothesis.settings.max_examples"), [`phases`](#hypothesis.settings.phases "hypothesis.settings.phases"), [`print_blob`](#hypothesis.settings.print_blob "hypothesis.settings.print_blob"), [`report_multiple_bugs`](#hypothesis.settings.report_multiple_bugs "hypothesis.settings.report_multiple_bugs"), [`suppress_health_check`](#hypothesis.settings.suppress_health_check "hypothesis.settings.suppress_health_check") 설정은 [`fuzz_one_input()`](#hypothesis.core.HypothesisHandle.fuzz_one_input "hypothesis.core.HypothesisHandle.fuzz_one_input")에 영향을 주지 않습니다.

  ### 사용 예

  ```python
  @given(st.text())
  def test_foo(s): ...

  # This is a traditional fuzz target - call it with a bytestring,
  # or a binary IO object, and it runs the test once.
  fuzz_target = test_foo.hypothesis.fuzz_one_input

  # For example:
  fuzz_target(b"\x00\x00\x00\x00\x00\x00\x00\x00")
  fuzz_target(io.BytesIO(b"\x01"))
  ```

  팁

  [`fuzz_one_input()`](#hypothesis.core.HypothesisHandle.fuzz_one_input "hypothesis.core.HypothesisHandle.fuzz_one_input")을 사용하는 동안 실패를 많이 발견하리라 예상한다면, 낮은 오버헤드로 실패를 기록할 수 있도록 데이터베이스를 [`BackgroundWriteDatabase`](#hypothesis.database.BackgroundWriteDatabase "hypothesis.database.BackgroundWriteDatabase")로 감싸는 것을 고려하세요.

  팁

  팀의 로컬 테스트, CI, 지속적 퍼징을 통합한 작업 흐름을 원하시나요?

  [HypoFuzz](../hypofuzz/index.md)를 사용해 전체 테스트 스위트를 퍼징하고, 같은 테스트로 더 많은 버그를 찾으세요!

  더 보기

  사용법 안내의 [외부 퍼저와 함께 Hypothesis 사용하기](../how-to/external-fuzzers.md)도 참고하세요.

## 사용자 정의 함수 실행

Hypothesis는 테스트 케이스를 실행하는 방식을 제어할 수 있는 훅을 제공합니다.

이를 이용하면 각 테스트 케이스 전후로 설정과 해제를 하거나, 하위 프로세스에서 테스트 케이스를 실행하거나, 코루틴 테스트를 일반 테스트로 변환하는 등의 일을 할 수 있습니다. 예를 들어 Django 추가 기능의 [`TransactionTestCase`](#hypothesis.extra.django.TransactionTestCase "hypothesis.extra.django.TransactionTestCase")는 각 테스트 케이스를 별도의 데이터베이스 트랜잭션에서 실행합니다.

이는 실행기(executor)라는 개념을 도입하여 동작합니다. 실행기는 본질적으로 코드 블록을 받아 실행하는 함수입니다. 기본 실행기는 다음과 같습니다.

```python
def default_executor(function):
    return function()
```

실행기는 클래스에 `execute_example` 메서드를 정의해서 정의합니다. 그 클래스에서 [`@given`](#hypothesis.given "hypothesis.given")이 적용된 모든 테스트 메서드는 `self.execute_example`을 실행기로 사용해 테스트를 실행합니다. 예를 들어 다음 실행기는 모든 코드를 두 번 실행합니다.

```python
from unittest import TestCase

class TestTryReallyHard(TestCase):
    @given(integers())
    def test_something(self, i):
        perform_some_unreliable_operation(i)

    def execute_example(self, f):
        f()
        return f()
```

참고: map 등에 사용하는 함수는 실행기 *안에서* 실행됩니다. 즉 `execute_example`에 전달된 함수를 호출하기 전까지는 호출되지 않습니다.

실행기는 None을 반환하는 함수가 전달되는 경우를 처리할 수 있어야 합니다. 그렇지 않으면 일반 테스트 케이스를 실행할 수 없습니다. 예를 들어 다음 실행기는 유효하지 않으며

```python
from unittest import TestCase

class TestRunTwice(TestCase):
    def execute_example(self, f):
        return f()()
```

다음과 같이 다시 작성해야 합니다.

```python
from unittest import TestCase

class TestRunTwice(TestCase):
    def execute_example(self, f):
        result = f()
        if callable(result):
            result = result()
        return result
```

`execute_example` 메서드를 사용할 수 없는 [pytest-trio](https://pypi.org/project/pytest-trio/) 같은 테스트 러너 확장을 위해 대체 훅을 제공합니다. 최종 사용자에게는 권장하지 **않습니다**. [`@given`](#hypothesis.given "hypothesis.given")을 적용하기 전에 같은 변환을 하는 데코레이터를 사용하는 등의 방법으로 완전한 테스트 함수를 직접 작성하는 편이 낫습니다.

```python
@given(x=integers())
@pytest.mark.trio
async def test(x): ...

# Illustrative code, inside the pytest-trio plugin
test.hypothesis.inner_test = lambda x: trio.run(test, x)
```

하지만 테스트 러너의 작성자라면, 테스트의 `hypothesis` 어트리뷰트의 `inner_test` 어트리뷰트에 대입하여 내부 테스트를 교체할 수 있습니다.

참고

새 `inner_test`는 원래 테스트가 기대하는 모든 `*args`와 `**kwargs`를 받아 그대로 전달해야 합니다.

최종 사용자가 `execute_example` 메서드로 사용자 정의 실행기도 지정했다면, 그 실행기와 그 밖의 모든 실행 시점 로직은 테스트 러너가 대입한 *새로운* 내부 테스트에 적용됩니다.

## 감지

**hypothesis.is_hypothesis_test(*f*)**
  `f`가 Hypothesis로 정의된 테스트 함수를 나타내면 `True`를 반환합니다. 다음의 경우에 참입니다.

  - [`@given`](#hypothesis.given "hypothesis.given")으로 데코레이트된 함수
  - 상태 기반 테스트의 `runTest` 메서드

  예를 들면 다음과 같습니다.

  ```python
  @given(st.integers())
  def f(n): ...

  class MyStateMachine(RuleBasedStateMachine): ...

  assert is_hypothesis_test(f)
  assert is_hypothesis_test(MyStateMachine.TestCase().runTest)
  ```

  더 보기

  사용법 안내의 [Hypothesis 테스트 감지하기](../how-to/detect-hypothesis-tests.md)도 참고하세요.

**hypothesis.currently_in_test_context()**
  호출하는 코드가 현재 [`@given`](#hypothesis.given "hypothesis.given") 테스트나 [상태 기반](#stateful) 테스트 안에서 실행 중이면 `True`를, 그렇지 않으면 `False`를 반환합니다.

  전통적인 테스트에서도 속성 기반 테스트에서도 호출될 수 있으며, 후자의 경우에만 [`assume()`](#hypothesis.assume "hypothesis.assume")이나 [`target()`](#hypothesis.target "hypothesis.target") 등을 사용할 수 있는 서드파티 통합과 어서션 헬퍼에 유용합니다.

**hypothesis.extra.hypofuzz.in_hypofuzz_run()**
  [`in_hypofuzz_run()`](#hypothesis.extra.hypofuzz.in_hypofuzz_run "hypothesis.extra.hypofuzz.in_hypofuzz_run")은 HypoFuzz가 `hypothesis fuzz`나 다른 진입점으로 실행되었으면 `True`를, 그렇지 않으면 `False`를 반환합니다. HypoFuzz가 단순히 임포트되었을 뿐인지, 아니면 현재 퍼징 중인지(또는 곧 퍼징을 시작하는지) 확인하는 데 사용할 수 있습니다.
