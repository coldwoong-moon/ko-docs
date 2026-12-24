<!-- 원문: https://hypothesis.readthedocs.io/en/latest/reference/lowlevel.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# 저수준 레퍼런스

경고

이 페이지는 Hypothesis의 여러 저수준 인터페이스를 문서화합니다. 일부는 꽤 안정적이지만 다른 것들은 아직 실험적입니다. 어느 쪽이든 표준 [사용 중단 정책](../compatibility.md#deprecation-policy)이 적용되지 않으며, 마이너 릴리스나 패치 릴리스에서 호환되지 않게 바뀔 수 있습니다.

이 페이지는 고급 사용자와, Hypothesis를 기반으로 도구, 라이브러리, 연구를 만드는 사람을 위한 것입니다. 여기에 해당한다면 연락해 주세요! 무엇을 하고 있는지 듣고 싶고, 그 용도를 지원할 더 안정적인 방법도 함께 찾아보고 싶습니다.

## 저수준 API

참고

`hypothesis.lowlevel` 모듈에는 저수준 API가 들어 있습니다. `hypothesis.lowlevel`은 Hypothesis의 고급 사용을 위한 것으로, 사용 편의성과 안전성을 희생하여 강력함과 제어력을 얻습니다.

`hypothesis.lowlevel`은 실제로 꽤 안정적이지만 [표준 사용 중단 정책](../compatibility.md#deprecation-policy)보다 약한 정책이 적용됩니다. 메이저 버전 업데이트에서는 사용 중단 기간 없이, 마이너 버전 업데이트에서는 3개월의 사용 중단 기간 뒤에 호환되지 않게 바뀔 수 있습니다.

**hypothesis.lowlevel.weighted_booleans(*, *p*)**
  확률 `p`로 `True`인 불리언을 생성합니다.

  [`weighted_booleans()`](#hypothesis.lowlevel.weighted_booleans "hypothesis.lowlevel.weighted_booleans")는 [`booleans()`](strategies.md#hypothesis.strategies.booleans "hypothesis.strategies.booleans")의 저수준 대안입니다. [`booleans()`](strategies.md#hypothesis.strategies.booleans "hypothesis.strategies.booleans")는 대략 `weighted_booleans(p=0.5)`와 같습니다.

  `p`는 0 이상 1 이하여야 합니다. `0`이면 `False`만 생성됩니다. `True`이면 `True`만 생성됩니다.

  `p`는 보장이 아니라 Hypothesis에 주는 힌트라는 점에 유의하세요. [`Phase.generate`](api.md#hypothesis.Phase.generate "hypothesis.Phase.generate") 단계에서는 대체로 지켜지지만, [`Phase.shrink`](api.md#hypothesis.Phase.shrink "hypothesis.Phase.shrink")나 [`Phase.reuse`](api.md#hypothesis.Phase.reuse "hypothesis.Phase.reuse") 같은 다른 단계에서는 무시될 수 있습니다.

**class hypothesis.lowlevel.many(**

  ***,

  *min_size=0*,

  *max_size=None*,

  *average_size=None*,

  *_data=None*,

  *_observe=True*,

)
  [`many`](#hypothesis.lowlevel.many "hypothesis.lowlevel.many")는 컬렉션 크기에 대한 저수준 제어를 제공합니다. [`many`](#hypothesis.lowlevel.many "hypothesis.lowlevel.many")는 어떤 동작을 무작위 횟수만큼 수행하도록 요청하면서 그 횟수의 분포를 어느 정도 제어하는 추상적인 방법입니다.

  [`many`](#hypothesis.lowlevel.many "hypothesis.lowlevel.many")는 컨텍스트 관리자이며, 스스로 정한 크기와 같은 횟수만큼 반복하는 이터레이터를 반환합니다. [`many`](#hypothesis.lowlevel.many "hypothesis.lowlevel.many")를 사용하는 일반적인 방법은 이를 반복하면서 매번 요소를 하나씩 뽑는 것입니다.

  ```python
  @st.composite
  def custom_int_list(draw):
      lst = []
      with many(min_size=20) as elements:
          for _ in elements:
              lst.append(draw(st.integers()))
      return lst
  ```

  `min_size`, `max_size`, `average_size` 매개변수는 반복 횟수의 분포를 제어합니다. 기본적으로 `min_size`는 `0`이고, `max_size`는 제한이 없으며, `average_size`는 둘 사이의 적당한 중간값으로 선택됩니다.

  이 매개변수의 예로, Hypothesis의 기본 동작보다 더 큰 리스트 쪽으로 치우치게 하려면 다음과 같이 작성할 수 있습니다.

  ```python
  @st.composite
  def large_lists(draw):
      with many(average_size=20) as elements:
          return [draw(st.integers()) for _ in elements]
  ```

  그러면 길이가 20인 리스트가 많이, 길이가 15와 25인 리스트가 일부, 길이가 10과 30인 리스트가 더 적게 반환되는 식이 됩니다.

  각 [`many`](#hypothesis.lowlevel.many "hypothesis.lowlevel.many")는 `with` 블록 안에서 한 번 진입하고 한 번 반복할 수 있습니다. `zip` 등을 사용해 여러 [`many`](#hypothesis.lowlevel.many "hypothesis.lowlevel.many") 객체를 동시에 반복하는 것은 오류입니다.

  ### 요소 거부하기

  반복문 안에서 [`many.reject()`](#hypothesis.lowlevel.many.reject "hypothesis.lowlevel.many.reject")를 호출하면, [`many`](#hypothesis.lowlevel.many "hypothesis.lowlevel.many")의 이번 반복에서 이루어진 선택이 [테스트 케이스](../glossary.md#term-test-case)와 관련이 없다고 표시합니다. 자세한 내용은 [`many.reject()`](#hypothesis.lowlevel.many.reject "hypothesis.lowlevel.many.reject")를 참고하세요.

  ### 일찍 멈추기

  `break`, `return`, 예외로 반복문을 일찍 떠나는 것이 지원됩니다. 이는 [`many`](#hypothesis.lowlevel.many "hypothesis.lowlevel.many")를 강제로 끝낼 때 유용합니다. 예를 들어 최대 크기가 뽑은 요소에 의존해 미리 정할 수 없는 경우입니다.

  ```python
  with many() as elements:
      for _ in elements:
          n = draw(st.integers())
          if n == 0:
              break
  ```

  요소가 `min_size`보다 적을 때 일찍 멈추면 [`assume()`](api.md#hypothesis.assume "hypothesis.assume")이 실패했을 때와 마찬가지로 테스트 케이스가 유효하지 않다고 표시됩니다.

  **reject(*why=None*)**
    이 [`many`](#hypothesis.lowlevel.many "hypothesis.lowlevel.many")의 현재 요소를 거부합니다.

    [`many.reject()`](#hypothesis.lowlevel.many.reject "hypothesis.lowlevel.many.reject")를 호출하면 [`many`](#hypothesis.lowlevel.many "hypothesis.lowlevel.many")의 이번 반복에서 이루어진 선택이 [테스트 케이스](../glossary.md#term-test-case)와 관련이 없다고 표시합니다. 다시 말해, Hypothesis 엔진은 이번 반복이 일어나지 않은 것처럼 여겨도 일어났을 때와 동등한 관찰 가능한 결과를 얻을 수 있어야 합니다.

    이런 일은 뽑은 요소를 컬렉션에 추가하기 전에 요소가 어떤 조건을 만족하도록 요구할 때 자주 생깁니다.

    ```python
    ret = set()
    with many() as elements:
        for _ in elements:
            val = draw(st.integers())
            if val in ret:
                elements.reject()
                continue
            ret.add(val)
    ```

    거부된 요소는 [`many`](#hypothesis.lowlevel.many "hypothesis.lowlevel.many")의 크기에 포함해 세지 않습니다. 너무 많은 요소가 거부되면 [`many`](#hypothesis.lowlevel.many "hypothesis.lowlevel.many")는 포기합니다. 즉 반복을 멈추거나, `min_size`에 도달하지 못했으면 테스트 케이스가 유효하지 않다고 표시합니다.

    거부된 요소를 컬렉션에 추가하지 않는 한 [`many.reject()`](#hypothesis.lowlevel.many.reject "hypothesis.lowlevel.many.reject")는 Hypothesis 엔진을 위한 성능 최적화일 뿐이라는 점에 유의하세요. 거부한 반복이 생성된 테스트 케이스에 관찰 가능한 차이를 만들어 잘못 사용한 경우, [`many.reject()`](#hypothesis.lowlevel.many.reject "hypothesis.lowlevel.many.reject")는 오히려 엔진의 성능을 떨어뜨릴 수 있습니다. 주의해서 사용하세요!

    `why` 매개변수를 전달하면 [관측 가능성](integrations.md#observability) 출력에서 거부 이유로 사용됩니다.

    [`many.reject()`](#hypothesis.lowlevel.many.reject "hypothesis.lowlevel.many.reject")는 반복문 안에서만, 요소마다 최대 한 번만 호출할 수 있습니다.

## 대체 백엔드

더 보기

사용자용 문서인 [Hypothesis의 대체 백엔드](../extensions.md#alternative-backends)도 참고하세요.

**class hypothesis.internal.conjecture.providers.PrimitiveProvider(*conjecturedata*, */*)**
  [`PrimitiveProvider`](#hypothesis.internal.conjecture.providers.PrimitiveProvider "hypothesis.internal.conjecture.providers.PrimitiveProvider")는 [Hypothesis 백엔드](../extensions.md#alternative-backends)의 구현 인터페이스입니다.

  [`PrimitiveProvider`](#hypothesis.internal.conjecture.providers.PrimitiveProvider "hypothesis.internal.conjecture.providers.PrimitiveProvider")는 다음 다섯 가지 `draw_*` 메서드를 구현해야 합니다.

  - [`draw_integer()`](#hypothesis.internal.conjecture.providers.PrimitiveProvider.draw_integer "hypothesis.internal.conjecture.providers.PrimitiveProvider.draw_integer")
  - [`draw_boolean()`](#hypothesis.internal.conjecture.providers.PrimitiveProvider.draw_boolean "hypothesis.internal.conjecture.providers.PrimitiveProvider.draw_boolean")
  - [`draw_float()`](#hypothesis.internal.conjecture.providers.PrimitiveProvider.draw_float "hypothesis.internal.conjecture.providers.PrimitiveProvider.draw_float")
  - [`draw_string()`](#hypothesis.internal.conjecture.providers.PrimitiveProvider.draw_string "hypothesis.internal.conjecture.providers.PrimitiveProvider.draw_string")
  - [`draw_bytes()`](#hypothesis.internal.conjecture.providers.PrimitiveProvider.draw_bytes "hypothesis.internal.conjecture.providers.PrimitiveProvider.draw_bytes")

  Hypothesis의 각 전략은 이 다섯 메서드에서 일련의 선택을 뽑아 값을 생성합니다. [`PrimitiveProvider`](#hypothesis.internal.conjecture.providers.PrimitiveProvider "hypothesis.internal.conjecture.providers.PrimitiveProvider")는 이를 재정의하여 Hypothesis가 생성하는 입력의 분포를 제어할 수 있습니다.

  예를 들어 [hypothesis-crosshair](https://pypi.org/project/hypothesis-crosshair/)는 SMT 해결기를 사용해 새로운 분기를 드러내는 입력을 생성하는 [`PrimitiveProvider`](#hypothesis.internal.conjecture.providers.PrimitiveProvider "hypothesis.internal.conjecture.providers.PrimitiveProvider")를 구현합니다.

  [`PrimitiveProvider`](#hypothesis.internal.conjecture.providers.PrimitiveProvider "hypothesis.internal.conjecture.providers.PrimitiveProvider")를 구현하면 [`AVAILABLE_PROVIDERS`](#hypothesis.internal.conjecture.providers.AVAILABLE_PROVIDERS "hypothesis.internal.conjecture.providers.AVAILABLE_PROVIDERS")를 통해 사용할 수 있게 만들 수 있습니다.

  **lifetime = 'test_function'**
    [`PrimitiveProvider`](#hypothesis.internal.conjecture.providers.PrimitiveProvider "hypothesis.internal.conjecture.providers.PrimitiveProvider") 인스턴스의 수명입니다. `test_function` 또는 `test_case`입니다.

    `test_function`(기본값)이면 각 테스트 함수 전체에 대해 하나의 프로바이더 인스턴스가 생성되어 사용됩니다(즉 [`@given`](api.md#hypothesis.given "hypothesis.given") 어노테이션마다 대략 프로바이더 하나). 테스트 함수 전체에 걸쳐 상태를 추적하는 데 유용할 수 있습니다.

    `test_case`이면 Hypothesis가 생성하는 각 입력마다 새로운 프로바이더 인스턴스가 생성되어 사용됩니다.

    `PrimitiveProvider.__init__`의 `conjecturedata` 인수는 수명이 `test_function`이면 `None`이고, 수명이 `test_case`이면 `ConjectureData` 인스턴스입니다.

    서드파티 프로바이더는 대개 수명을 `test_function`으로 설정하는 것이 좋습니다.

  **avoid_realization = False**
    `hypothesis-crosshair` 같은 해결기 기반 백엔드는 새로운 경로를 발견하기 위해, 자신에게 수행된 연산을 기록하는 기호 값을 사용합니다. `avoid_realization`이 `True`로 설정되어 있으면 hypothesis는, 해결기가 그 기호 값의 가능한 범위를 좁히도록 강제하는 어떤 방식으로도 프로바이더가 반환한 기호 선택과 상호작용하지 않습니다.

    이를 `True`로 설정하면 일부 hypothesis 기능과 최적화가 비활성화됩니다. 백엔드에 꼭 필요한 경우에만 `True`로 설정하세요.

  **add_observability_callback = False**
    경고

    [`observability`](#hypothesis.internal.conjecture.providers.PrimitiveProvider.observability "hypothesis.internal.conjecture.providers.PrimitiveProvider.observability")로 대체되어 사용 중단되었으며 결국 제거될 것입니다. 이를 `True`로 설정하면 사용 중단 경고와 함께 `observability`가 `ObservabilityConfig(coverage=False, callbacks=(self.on_observation,))`인 것으로 취급합니다.

  **abstractmethod draw_boolean(*p=0.5*)**
    불리언 선택을 뽑습니다.

    **매개변수:**
      **p** ([*float*](../../python/builtins/functions.md#float "(in Python v3.15)")) –

      `True`를 반환할 확률입니다. 0 이상 1 이하입니다.

      `0`과 `1`을 제외하면 `p` 값은 Hypothesis가 제공하는 힌트이며, 백엔드가 무시할 수 있습니다.

      `0`이면 프로바이더는 `False`를 반환해야 합니다. `1`이면 프로바이더는 `True`를 반환해야 합니다.

  **abstractmethod draw_integer(**

    *min_value=None*,

    *max_value=None*,

    ***,

    *weights=None*,

    *shrink_towards=0*,

  )
    정수 선택을 뽑습니다.

    **매개변수:**
      - **min_value** ([*int*](../../python/builtins/functions.md#int "(in Python v3.15)") *|* *None*) – 정숫값의 하한(포함)입니다. `None`이면 하한이 없습니다.
      - **max_value** ([*int*](../../python/builtins/functions.md#int "(in Python v3.15)") *|* *None*) – 정숫값의 상한(포함)입니다. `None`이면 상한이 없습니다.
      - **weights** ([*dict*](../../python/builtins/stdtypes.md#dict "(in Python v3.15)")*[*[*int*](../../python/builtins/functions.md#int "(in Python v3.15)")*,* [*float*](../../python/builtins/functions.md#float "(in Python v3.15)")*]* *|* *None*) – [`min_value`, `max_value`] 범위의 키를 그 키를 반환할 확률로 매핑합니다.
      - **shrink_towards** ([*int*](../../python/builtins/functions.md#int "(in Python v3.15)")) – 축소할 때 향하는 정수입니다. 생성 중에는 사용되지 않으며 백엔드가 무시해도 됩니다.

  **abstractmethod draw_float(**

    ***,

    *min_value=-inf*,

    *max_value=inf*,

    *allow_nan=True*,

    *smallest_nonzero_magnitude*,

  )
    부동소수점 선택을 뽑습니다.

    **매개변수:**
      - **min_value** ([*float*](../../python/builtins/functions.md#float "(in Python v3.15)")) – 부동소수점 값의 하한(포함)입니다.
      - **max_value** ([*float*](../../python/builtins/functions.md#float "(in Python v3.15)")) – 부동소수점 값의 상한(포함)입니다.
      - **allow_nan** ([*bool*](../../python/builtins/functions.md#bool "(in Python v3.15)")) – `False`이면 `math.nan`을 반환하는 것은 유효하지 않습니다.
      - **smallest_nonzero_magnitude** ([*float*](../../python/builtins/functions.md#float "(in Python v3.15)")) – 허용되는 0이 아닌 가장 작은 크기입니다. `draw_float`는 `abs(f) < smallest_nonzero_magnitude`인 부동소수점 수 `f`를 반환하지 않아야 합니다.

  **abstractmethod draw_string(**

    *intervals*,

    ***,

    *min_size=0*,

    *max_size=10000000000*,

  )
    문자열 선택을 뽑습니다.

    **매개변수:**
      - **intervals** ([*IntervalSet*](#hypothesis.internal.intervalsets.IntervalSet "hypothesis.internal.intervalsets.IntervalSet")) – 표집할 코드 포인트의 집합입니다.
      - **min_size** ([*int*](../../python/builtins/functions.md#int "(in Python v3.15)")) – 문자열 길이의 하한(포함)입니다.
      - **max_size** ([*int*](../../python/builtins/functions.md#int "(in Python v3.15)")) – 문자열 길이의 상한(포함)입니다.

  **abstractmethod draw_bytes(**

    *min_size=0*,

    *max_size=10000000000*,

  )
    바이트열 선택을 뽑습니다.

    **매개변수:**
      - **min_size** ([*int*](../../python/builtins/functions.md#int "(in Python v3.15)")) – 바이트열 길이의 하한(포함)입니다.
      - **max_size** ([*int*](../../python/builtins/functions.md#int "(in Python v3.15)")) – 바이트열 길이의 상한(포함)입니다.

  **per_test_case_context_manager()**
    Hypothesis가 [테스트 케이스](../glossary.md#term-test-case) 하나의 생성과 실행을 시작할 때마다 진입하고, 예외가 발생한 경우를 포함해 그 테스트 케이스의 생성과 실행이 끝날 때 종료되는 컨텍스트 관리자를 반환합니다.

    Hypothesis 테스트의 수명 주기에서 이는 각 테스트 케이스의 전략 값을 생성하기 전에 호출됩니다. [사용자 정의 실행기](api.md#custom-function-execution)가 호출되기 직전입니다.

    사용자 정의 컨텍스트 관리자를 반환하지 않더라도, [`PrimitiveProvider`](#hypothesis.internal.conjecture.providers.PrimitiveProvider "hypothesis.internal.conjecture.providers.PrimitiveProvider") 서브클래스는 Hypothesis가 단일 테스트 케이스의 실행을 언제 시작하고 끝내는지 알기 위해 이 메서드를 재정의해도 좋습니다.

  **realize(*value*, *, *for_failure=False*)**
    hypothesis가 기호일 수 있는 값에서 구체적인(기호가 아닌) 값을 필요로 할 때마다 호출됩니다. Hypothesis는 `realize`를 호출하기 전에 `value`가 기호인지 확인하지 않으므로, `value`가 기호가 아닌 경우도 처리해야 합니다.

    반환하는 값은 기호가 아니어야 합니다. 값을 제공할 수 없으면 `"discard_test_case"` 값으로 [`BackendCannotProceed`](#hypothesis.errors.BackendCannotProceed "hypothesis.errors.BackendCannotProceed")를 발생시키세요.

    `for_failure`가 `True`이면 그 값은 [실패하는 테스트 케이스](../glossary.md#term-failing-test-case)와 연관되어 있습니다. 실패하는 테스트 케이스를 버리지 않는 것이 중요하므로, 이 경우 백엔드는 값을 구체화하려고 시도할 때 상당히 더 많은 노력을 들여야 합니다. 구체화가 정말로 불가능하거나 예상보다 훨씬 오래(예를 들어 5분) 걸린다면, `for_failure`가 `True`일 때도 백엔드가 [`BackendCannotProceed`](#hypothesis.errors.BackendCannotProceed "hypothesis.errors.BackendCannotProceed")를 발생시킬 수 있습니다.

  **replay_choices(*choices*)**
    다음에 [테스트 케이스](../glossary.md#term-test-case) 생성을 요청할 때 프로바이더가 처음부터 생성하는 대신 자신의 계측 아래에서 재생하도록 큐에 넣고 싶어 할 만한 [선택 시퀀스](../glossary.md#term-choice-sequence)가 Hypothesis에 있을 때 호출됩니다.

    예를 들어 오래된 코퍼스에서 온 경우처럼, 선택 시퀀스가 현재 테스트가 뽑는 값과 일치하지 않을 수 있습니다. 따라서 프로바이더는 어떤 타입이든 어떤 순서로든 나오는 임의의 선택을 감당해야 합니다.

    이는 예를 들어 [HypoFuzz](../hypofuzz/index.md)가 발견한 코드 커버리지가 높은 입력의 코퍼스로 [hypothesis-crosshair](https://pypi.org/project/hypothesis-crosshair/)를 웜 스타트하는 데 사용됩니다.

  **observe_test_case()**
    [관측 가능성](integrations.md#observability)이 활성화되어 있을 때 [테스트 케이스](../glossary.md#term-test-case)가 끝나면 호출됩니다.

    반환값은 기호가 아니고 JSON으로 인코딩할 수 있는 딕셔너리여야 하며, 관측 결과에 `observation["metadata"]["backend"]`로 포함됩니다.

  **observe_information_messages(*, *lifetime*)**
    각 [테스트 케이스](../glossary.md#term-test-case)가 끝날 때, 그리고 테스트 함수가 끝날 때 다시 호출됩니다.

    개별 정보 메시지로 전달될 `{type: info/alert/error, title: str, content: str | dict}` 딕셔너리의 이터러블을 반환합니다. `run_start` 타임스탬프와 `property` 이름은 Hypothesis가 추가해 줍니다.

  **property observability**
    이 프로바이더가 테스트 케이스를 생성하는 동안 필요로 하는 관측 가능성 옵션으로, `ObservabilityConfig`이거나, 프로바이더가 관측 가능성을 사용하지 않으면 `None`(기본값)입니다. 관측 가능성을 활성화하면 실행 시간이나 메모리 사용량이 늘어날 수 있으므로, 프로바이더는 이를 명시적으로 선택해야 합니다.

    `None`이 아니면 Hypothesis는 이 프로바이더를 사용하는 각 [테스트 케이스](../glossary.md#term-test-case)에 대해 이 구성과 사용자 수준의 관측 가능성 구성의 합집합을 취하고, 결과로 나온 `observation["type"] == "test_case"` 관측 결과로 이 구성의 각 콜백을 호출합니다.

    콜백이 이 프로바이더 인스턴스의 메서드가 될 수 있도록 이를 프로퍼티로 정의할 것을 권장합니다. 예를 들어 선택 시퀀스는 필요하지만 커버리지 정보는 필요 없는 프로바이더라면 다음과 같이 작성할 수 있습니다.

    ```python
    class MyProvider(PrimitiveProvider):
        @property
        def observability(self):
            return ObservabilityConfig(
                coverage=False, choices=True, callbacks=(self._observe,)
            )

        def _observe(self, observation):
            assert observation.type == "test_case"
            ...
    ```

    이 콜백의 호출은 [`per_test_case_context_manager()`](#hypothesis.internal.conjecture.providers.PrimitiveProvider.per_test_case_context_manager "hypothesis.internal.conjecture.providers.PrimitiveProvider.per_test_case_context_manager") 호출과 번갈아 일어남이 보장됩니다. 예를 들면 다음과 같습니다.

    ```python
    # test function starts
    per_test_case_context_manager()
    callback(observation)
    per_test_case_context_manager()
    callback(observation)
    ...
    # test function ends
    ```

    생성 중에 이 프로바이더를 사용하지 않은 테스트 케이스에 대해서는 콜백이 호출되지 않는다는 점에 유의하세요. 예를 들어 [`Phase.reuse`](api.md#hypothesis.Phase.reuse "hypothesis.Phase.reuse")나 [`Phase.shrink`](api.md#hypothesis.Phase.shrink "hypothesis.Phase.shrink") 중이거나, 이 백엔드가 [`BackendCannotProceed`](#hypothesis.errors.BackendCannotProceed "hypothesis.errors.BackendCannotProceed") 예외를 너무 많이 발생시켜 Hypothesis가 표준 Hypothesis 백엔드로 전환한 경우입니다.

  **on_observation(*observation*)**
    경고

    [`observability`](#hypothesis.internal.conjecture.providers.PrimitiveProvider.observability "hypothesis.internal.conjecture.providers.PrimitiveProvider.observability")의 콜백으로 대체되어 사용 중단되었으며 결국 제거될 것입니다.

    사용 중단된 [`add_observability_callback`](#hypothesis.internal.conjecture.providers.PrimitiveProvider.add_observability_callback "hypothesis.internal.conjecture.providers.PrimitiveProvider.add_observability_callback")이 `True`이고 [`observability`](#hypothesis.internal.conjecture.providers.PrimitiveProvider.observability "hypothesis.internal.conjecture.providers.PrimitiveProvider.observability")가 `None`이면, 이 프로바이더를 사용하는 각 [테스트 케이스](../glossary.md#term-test-case)가 끝날 때 그 테스트 케이스의 `observation["type"] == "test_case"` 관측 결과로 호출됩니다.

  **span_start(*label*, */*)**
    의미상 뜻이 있는 선택의 스팬이 시작됨을 표시합니다.

    스팬은 깊이 우선 트리 구조입니다. 스팬은 [`span_start()`](#hypothesis.internal.conjecture.providers.PrimitiveProvider.span_start "hypothesis.internal.conjecture.providers.PrimitiveProvider.span_start") 호출로 열리고, [`span_end()`](#hypothesis.internal.conjecture.providers.PrimitiveProvider.span_end "hypothesis.internal.conjecture.providers.PrimitiveProvider.span_end") 호출은 가장 최근에 열린 스팬을 닫습니다. 따라서 다음과 같은 일련의 호출은

    ```python
    span_start(label=1)
    n1 = draw_integer()
    span_start(label=2)
    b1 = draw_boolean()
    n2 = draw_integer()
    span_end()
    f1 = draw_float()
    span_end()
    ```

    다음 두 개의 선택 스팬을 만들어 냅니다.

    ```python
    1: [n1, b1, n2, f1]
    2: [b1, n2]
    ```

    Hypothesis는 “의미상 뜻이 있는” 선택의 시퀀스를 나타내는 데 스팬을 사용합니다. 예를 들어 Hypothesis는 각 전략에서 값을 뽑는 동안 이루어지는 선택의 시퀀스에 대해 스팬을 엽니다. 모든 스팬이 전략에 대응하는 것은 아닙니다. [`lists()`](strategies.md#hypothesis.strategies.lists "hypothesis.strategies.lists")의 각 요소를 생성하는 과정 등도 스팬으로 표시됩니다.

    `label`은 의미가 정의되지 않은 불투명한 정수입니다. Hypothesis가 보장하는 것은 “의미”가 같은 모든 스팬이 같은 `label`을 공유한다는 것뿐입니다. 따라서 같은 전략에서 나온 모든 스팬은 같은 레이블을 공유하며, [`lists()`](strategies.md#hypothesis.strategies.lists "hypothesis.strategies.lists") 요소의 스팬 등도 마찬가지입니다.

    프로바이더는 [`span_start()`](#hypothesis.internal.conjecture.providers.PrimitiveProvider.span_start "hypothesis.internal.conjecture.providers.PrimitiveProvider.span_start") 호출과 [`span_end()`](#hypothesis.internal.conjecture.providers.PrimitiveProvider.span_end "hypothesis.internal.conjecture.providers.PrimitiveProvider.span_end") 호출을 추적해 테스트의 [선택 시퀀스](../glossary.md#term-choice-sequence)가 가진 의미에 관해 무언가를 알아낼 수 있습니다. 예를 들어 프로바이더는 스팬 트리의 깊이나 고유한 레이블의 수를 추적할 수 있으며, 이는 생성되는 선택의 복잡도에 관해 알려 줍니다. 또는 어떤 전략이 어떤 맥락에서 사용되는지 판단하기 위해 여러 [테스트 케이스](../glossary.md#term-test-case)에 걸쳐 스팬 트리를 추적할 수도 있습니다.

    Hypothesis가 중간에 `draw_*` 메서드를 호출하지 않고 스팬을 시작한 뒤 곧바로 멈출 수도 있습니다. 이런 스팬에는 선택이 0개 들어 있습니다.

    Hypothesis는 [`span_start()`](#hypothesis.internal.conjecture.providers.PrimitiveProvider.span_start "hypothesis.internal.conjecture.providers.PrimitiveProvider.span_start") 호출 횟수와 [`span_end()`](#hypothesis.internal.conjecture.providers.PrimitiveProvider.span_end "hypothesis.internal.conjecture.providers.PrimitiveProvider.span_end") 호출 횟수를 항상 맞춥니다. [`span_start()`](#hypothesis.internal.conjecture.providers.PrimitiveProvider.span_start "hypothesis.internal.conjecture.providers.PrimitiveProvider.span_start")가 호출되면 테스트 케이스가 끝나기 전에 항상 [`span_end()`](#hypothesis.internal.conjecture.providers.PrimitiveProvider.span_end "hypothesis.internal.conjecture.providers.PrimitiveProvider.span_end")가 뒤따라 호출됩니다.

    [`span_start()`](#hypothesis.internal.conjecture.providers.PrimitiveProvider.span_start "hypothesis.internal.conjecture.providers.PrimitiveProvider.span_start")는 내부적으로 `ConjectureData.start_span()`에서 호출됩니다.

  **span_end(*discard*, */*)**
    의미상 뜻이 있는 선택의 스팬이 끝남을 표시합니다.

    뽑은 값이 필터링되었거나, 그 밖의 이유로 사용자의 테스트가 보는 입력 데이터에 기여하지 않을 것 같다고 표시되면 `discard`가 `True`입니다. 다만 부수 효과 때문에 이 판단이 건전하지 않을 수 있다는 점에 유의하세요.

    [`span_end()`](#hypothesis.internal.conjecture.providers.PrimitiveProvider.span_end "hypothesis.internal.conjecture.providers.PrimitiveProvider.span_end")는 내부적으로 `ConjectureData.stop_span()`에서 호출됩니다.

**hypothesis.internal.conjecture.providers.AVAILABLE_PROVIDERS**
  등록된 Hypothesis 백엔드입니다. 키가 [`settings.backend`](api.md#hypothesis.settings.backend "hypothesis.settings.backend")에서 사용할 이름인 딕셔너리입니다. 키의 값은 다음 중 하나일 수 있습니다.

  - [`PrimitiveProvider`](#hypothesis.internal.conjecture.providers.PrimitiveProvider "hypothesis.internal.conjecture.providers.PrimitiveProvider") 서브클래스의 임포트 가능한 절대 경로에 해당하는 문자열
  - [`PrimitiveProvider`](#hypothesis.internal.conjecture.providers.PrimitiveProvider "hypothesis.internal.conjecture.providers.PrimitiveProvider") 서브클래스(클래스의 인스턴스가 아니라 클래스 자체)

  테스트의 [`settings.backend`](api.md#hypothesis.settings.backend "hypothesis.settings.backend") 값이 백엔드를 요청하면 Hypothesis는 해당하는 [`PrimitiveProvider`](#hypothesis.internal.conjecture.providers.PrimitiveProvider "hypothesis.internal.conjecture.providers.PrimitiveProvider") 서브클래스의 인스턴스를 만듭니다.

  예를 들어 기본 Hypothesis 백엔드는 다음과 같이 등록되어 있습니다.

  ```python
  from hypothesis.internal.conjecture.providers import AVAILABLE_PROVIDERS

  AVAILABLE_PROVIDERS["hypothesis"] = "hypothesis.internal.conjecture.providers.HypothesisProvider"
  # or
  AVAILABLE_PROVIDERS["hypothesis"] = HypothesisProvider
  ```

  그리고 다음과 같이 사용할 수 있습니다.

  ```python
  from hypothesis import given, settings, strategies as st

  @given(st.integers())
  @settings(backend="hypothesis")
  def f(n):
      pass
  ```

  다만 `backend="hypothesis"`가 기본 설정이므로 위 코드는 일반적으로 아무 효과가 없습니다.

  서드파티 백엔드 작성자에게는 `import hypothesis`가 패키지의 비용이 큰 부분을 자동으로 임포트하지 않도록 할 것을 강력히 권장합니다. 방법은 다음과 같습니다.

  - 여기에 프로바이더 클래스 대신 문자열 경로를 설정합니다
  - 등록된 hypothesis 플러그인 경로가, AVAILABLE_PROVIDERS만 설정하고 패키지는 임포트하지 않는 경로를 참조하게 합니다

**hypothesis.internal.conjecture.provider_conformance.run_conformance_test(**

  *Provider*,

  ***,

  *provider_kw=None*,

  *context_manager_exceptions=()*,

  *settings=None*,

  *check_findability=True*,

  *_realize_objects=st.from_type(object) | st.from_type(type).flatmap(st.from_type)*,

)
  주어진 `Provider` 클래스가 [`PrimitiveProvider`](#hypothesis.internal.conjecture.providers.PrimitiveProvider "hypothesis.internal.conjecture.providers.PrimitiveProvider") 인터페이스를 준수하는지 테스트합니다.

  예를 들어 `Provider`의 어떤 `draw_*` 메서드도 범위를 벗어난 선택을 반환하지 않고 Hypothesis가 의존하는 다른 불변 조건을 위반하지 않는지 테스트합니다. 또한 프로바이더가 각 선택 타입에 대해 대표적인 값을 다양하게 생성할 수 있는지도 확인합니다. 예를 들어 `draw_integer`가 음의 정수를 절대 반환할 수 없는 프로바이더는 준수하는 것이 아닙니다.

  이 함수는 런타임이 아니라 테스트 시점에 호출하기 위한 것입니다. 서드파티 백엔드 작성자가 자신의 프로바이더를 쉽게 테스트할 수 있도록 Hypothesis가 제공합니다. 프로바이더를 테스트하려는 백엔드 작성자는 테스트 스위트에 다음과 비슷한 테스트를 포함해야 합니다.

  ```python
  from hypothesis.internal.conjecture.provider_conformance import run_conformance_test

  def test_conformance():
      run_conformance_test(MyProvider)
  ```

  프로바이더의 `__init__`이 표준 `conjecturedata` 인수 외에 필수 인수를 받는다면, 각 인수 이름을 그 인수의 값에 대한 전략으로 매핑하는 딕셔너리를 `provider_kw`로 전달하세요. 예를 들어 `BytestringProvider`는 `provider_kw={"bytestring": st.binary()}`로 테스트합니다.

  프로바이더가 다섯 가지 `draw_*` 메서드 안에서 제어 흐름 예외를 발생시키고 프로바이더의 `per_test_case_context_manager`가 이를 처리한다면, 그 예외 타입의 리스트를 `context_manager_exceptions`에 전달하세요. 그렇지 않으면 `run_conformance_test`는 그 예외를 치명적인 오류로 취급합니다. 프로바이더는 엔트로피가 다 떨어진 경우 등에 자신의 `ConjectureData` 인스턴스에서 `mark_overrun`이나 `mark_invalid`를 호출해 `StopTest`를 발생시킬 수도 있습니다. 이는 언제나 테스트 케이스를 끝내는 예상된 제어 흐름으로 취급됩니다.

  준수 테스트 상태 기계의 한 실행에서 연속하는 테스트 케이스들은, 이전에 뽑은 값에 따라 분기하는 제어 흐름을 제외하면 같은 순서로 프로바이더를 호출합니다. 이는 실제 테스트 함수의 결정성을 반영한 것입니다. hypothesis-crosshair가 그러듯이 프로바이더는 이에 의존해도 됩니다.

  프로바이더가 대표적인 값을 생성할 수 있는지 확인하는 검사를 비활성화하려면 `check_findability=False`를 전달하세요. 이는 기호 기반 프로바이더처럼 인스턴스화를 탐색하는 것이 의미 없는 특이한 프로바이더를 위한 것입니다. 대부분의 프로바이더는 활성화된 상태로 두어야 합니다.

**class hypothesis.errors.BackendCannotProceed(*scope='other'*, */*)**
  [`PrimitiveProvider`](#hypothesis.internal.conjecture.providers.PrimitiveProvider "hypothesis.internal.conjecture.providers.PrimitiveProvider")가 더 진행할 수 없을 때 대체 백엔드가 발생시킵니다. `.draw_*()` 메서드 중 하나의 안에서, 또는 기호 실행의 경우 [`realize()`](#hypothesis.internal.conjecture.providers.PrimitiveProvider.realize "hypothesis.internal.conjecture.providers.PrimitiveProvider.realize")에서 발생할 것으로 예상됩니다.

  선택적인 `scope` 인수를 사용하면 더 똑똑한 통합이 가능합니다.

  > **verified:**
  >   이 백엔드에 더 이상 [테스트 케이스](../glossary.md#term-test-case)를 요청하지 않습니다. 다른 백엔드로 테스트 케이스를 더 생성*할 수도* 있습니다. 그중 하나가 실패하면 Hypothesis는 이 백엔드의 검증이 건전하지 않다는 것도 보고합니다.
  >
  > **exhausted:**
  >   이 백엔드에 더 이상 테스트 케이스를 요청하지 않고, 기본 백엔드로 생성한 테스트 케이스로 테스트를 마칩니다. 예를 들어 네이티브 코드가 기호 추론을 아주 일찍 막을 때 흔합니다.
  >
  > **discard_test_case:**
  >   이 특정 테스트 케이스를 구체적인 값으로 변환할 수 없었습니다. 이후 처리를 건너뛰고 이 백엔드의 다른 테스트 케이스로 계속합니다.

**final class hypothesis.internal.intervalsets.IntervalSet(*intervals=()*)**
  `(a, b)` 구간 집합의 간결하고 효율적인 표현입니다. `n`이 `(a, b)` 구간 중 하나에라도 포함되면 `n in intervals`가 `True`를, 그렇지 않으면 `False`를 반환한다는 점에서 정수 집합처럼 다룰 수 있습니다.

## 관측 가능성

**hypothesis.observability.deliver_to_file(*observation*)**
  기본 [관측 가능성](integrations.md#observability) 콜백으로, 각 관측 결과를 `.hypothesis/observed` 디렉터리의 [jsonlines](https://jsonlines.org/) 파일에 기록합니다.

  이 콜백은 스레드 안전합니다. 다른 관측 가능성 콜백과 마찬가지로 테스트를 실행하는 모든 스레드에서 동시에 호출될 수 있습니다. 사용자 정의 콜백은 스레드 안전성을 스스로 책임져야 합니다.

**hypothesis.internal.observability.add_observability_callback(*f*, */*, *, *all_threads=False*)**
  `f`를 [관측 가능성](integrations.md#observability) 콜백으로 추가합니다. `f`는 관측 결과인 인수 하나를 받아야 합니다. Hypothesis는 새로운 관측 결과를 만들 때마다 그 관측 결과로 각 콜백을 호출합니다.

  Hypothesis 테스트를 여러 스레드에서 실행하면 콜백은 스레드별로 추적됩니다. 다시 말해 `add_observability_callback(f)`는 그 스레드에서 만들어진 관측 결과에 대해서만 `f`를 관측 가능성 콜백으로 추가합니다.

  `all_threads=True`를 전달하면 대신 `f`가 모든 스레드의 콜백으로 등록됩니다. 즉 `f`를 콜백으로 등록한 스레드뿐 아니라 모든 스레드가 생성한 관측 결과에 대해 호출됩니다. 이 경우 `f`에는 두 인수가 전달됩니다. 첫 번째는 관측 결과이고, 두 번째는 그 관측 결과가 생성된 스레드의 [`threading.get_ident()`](../../python/library/threading.md#threading.get_ident "(in Python v3.15)") 정수 스레드 id입니다.

  [`remove_observability_callback`](#hypothesis.internal.observability.remove_observability_callback "hypothesis.internal.observability.remove_observability_callback")의 의미가 불분명해지므로, `f`를 `all_threads=True`와 기본값인 `all_threads=False` 양쪽의 콜백으로 등록하지 말 것을 권장합니다.

**hypothesis.internal.observability.remove_observability_callback(*f*, */*)**
  [관측 가능성](integrations.md#observability) 콜백에서 `f`를 제거합니다.

  `f`가 관측 가능성 콜백 목록에 없으면 조용히 아무 일도 하지 않습니다.

  여러 스레드에서 실행 중이면 `f`는 이 스레드의 콜백에서만 제거됩니다.

**hypothesis.internal.observability.with_observability_callback(*f*, */*, *, *all_threads=False*)**
  진입할 때 `f`에 대해 [`add_observability_callback`](#hypothesis.internal.observability.add_observability_callback "hypothesis.internal.observability.add_observability_callback")을 호출하고 종료할 때 `f`에 대해 [`remove_observability_callback`](#hypothesis.internal.observability.remove_observability_callback "hypothesis.internal.observability.remove_observability_callback")을 호출하는 간단한 컨텍스트 관리자입니다.

**hypothesis.internal.observability.observability_enabled()**
  [`settings.observability`](api.md#hypothesis.settings.observability "hypothesis.settings.observability")를 통해서든 등록된 관측 가능성 콜백에 의해서든, Hypothesis가 [관측 가능성](integrations.md#observability)을 활성화된 것으로 간주하는지 여부를 반환합니다.

  호출자는 이 메서드를 사용해 관측 가능성에서만 쓰이는 비용이 큰 표현을 계산해야 하는지 판단할 수 있습니다. 예를 들어 [대체 백엔드](../extensions.md#alternative-backends)가 그렇습니다.

**hypothesis.internal.observability.TESTCASE_CALLBACKS = <hypothesis.internal.observability._TestcaseCallbacks object>**
  경고

  [`add_observability_callback`](#hypothesis.internal.observability.add_observability_callback "hypothesis.internal.observability.add_observability_callback"), [`remove_observability_callback`](#hypothesis.internal.observability.remove_observability_callback "hypothesis.internal.observability.remove_observability_callback"), [`observability_enabled`](#hypothesis.internal.observability.observability_enabled "hypothesis.internal.observability.observability_enabled")로 대체되어 사용 중단되었습니다.

  [`TESTCASE_CALLBACKS`](#hypothesis.internal.observability.TESTCASE_CALLBACKS "hypothesis.internal.observability.TESTCASE_CALLBACKS")는 `.append`, `.remove`, `bool()`을 이 세 메서드로 전달하는 얇은 호환성 계층으로 남아 있습니다. 이전의 `TESTCASE_CALLBACKS = []`와 완전히 호환되려는 것은 아니므로 반복이나 그 밖의 사용은 더 이상 동작하지 않습니다. 대신 새 메서드를 사용하도록 업데이트하세요.

  [`TESTCASE_CALLBACKS`](#hypothesis.internal.observability.TESTCASE_CALLBACKS "hypothesis.internal.observability.TESTCASE_CALLBACKS")는 결국 제거될 것입니다.

**hypothesis.internal.observability.OBSERVABILITY_COLLECT_COVERAGE = True**
  경고

  `ObservabilityConfig(coverage=...)`로 대체되었으며 결국 제거될 것입니다. 이 전역 변수는 이제 레거시 [`add_observability_callback`](#hypothesis.internal.observability.add_observability_callback "hypothesis.internal.observability.add_observability_callback") 인터페이스로 등록한 콜백에만 적용됩니다.

  `False`이면 관측 가능성이 활성화되어 있을 때 커버리지 정보를 수집하지 않습니다.

**hypothesis.internal.observability.OBSERVABILITY_CHOICES = False**
  경고

  `ObservabilityConfig(choices=...)`로 대체되었으며 결국 제거될 것입니다. 이 전역 변수는 이제 레거시 [`add_observability_callback`](#hypothesis.internal.observability.add_observability_callback "hypothesis.internal.observability.add_observability_callback") 인터페이스로 등록한 콜백에만 적용됩니다.

  `True`이면 테스트 케이스 관측 결과에 `metadata.choice_nodes` 키와 `metadata.choice_spans` 키를 포함합니다.

## 엔진 상수

이 상수들에는 합리적인 값을 골라 두었지만, 꼭 필요하다면 몽키 패치할 수 있습니다. (그 결과 생길 수 있는 성능 저하는 Hypothesis의 책임이 아닙니다.)

**hypothesis.internal.conjecture.engine.MAX_SHRINKS = 500**
  축소기가 포기하기 전에 실패하는 입력의 복잡도를 줄이는 최대 횟수입니다. 이는 축소기가 진행하는 것처럼 보이지만 완전히 끝나기까지 상당히 오래 걸리는, 지수적인(또는 더 나쁜) 복잡도의 함정에 빠지는 일을 막습니다.

**hypothesis.internal.conjecture.engine.MAX_SHRINKING_SECONDS = 300**
  축소기가 포기하기 전에 실패를 축소하려고 시도하는 최대 총 시간(초)입니다. 이는 같은 실패의 모든 축소에 걸친 시간이므로, 축소기가 한 실패의 복잡도를 여러 번 성공적으로 줄이더라도 총 소요 시간이 [`MAX_SHRINKING_SECONDS`](#hypothesis.internal.conjecture.engine.MAX_SHRINKING_SECONDS "hypothesis.internal.conjecture.engine.MAX_SHRINKING_SECONDS")에 도달하면 멈춥니다.

**hypothesis.internal.conjecture.engine.BUFFER_SIZE = 8192**
  입력을 생성하는 동안 무작위 선택을 하면서 포기하기 전에 테스트 케이스 하나가 사용할 수 있는 최대 엔트로피 양입니다.

  [`BUFFER_SIZE`](#hypothesis.internal.conjecture.engine.BUFFER_SIZE "hypothesis.internal.conjecture.engine.BUFFER_SIZE") 하나의 “단위”에는 정의된 의미가 없으므로 이에 의존해서는 안 됩니다. 단, [`BUFFER_SIZE`](#hypothesis.internal.conjecture.engine.BUFFER_SIZE "hypothesis.internal.conjecture.engine.BUFFER_SIZE")를 선형으로 늘리면 테스트 케이스가 생성 중에 사용할 수 있는 엔트로피 양이 선형으로 늘어납니다.
