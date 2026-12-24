<!-- 원문: https://hypothesis.readthedocs.io/en/latest/changelog.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# 변경 이력

지금까지의 모든 Hypothesis 릴리스와 그 내용을 최신순으로 기록한 문서입니다. 이전 릴리스는 모두 [PyPI에서](https://pypi.org/project/hypothesis/) 계속 받을 수 있습니다.

## Hypothesis 6.x

### 6.177.3 - 2026-12-22

pytest 플러그인이 Hypothesis를 사용하지 않은 테스트 세션의 끝에서 더 이상 Hypothesis를 임포트하지 않습니다. 이로써 Hypothesis가 설치되어 있지만 사용되지 않는 환경의 모든 테스트 세션에서 Hypothesis 임포트 시간이 절약됩니다.

### 6.177.2 - 2026-12-22

pytest 플러그인이 이제 `getplugin()` 별칭 대신 `pluginmanager.get_plugin()`을 사용합니다. 이 별칭은 pytest 10에서 사용 중단될 예정입니다.

### 6.177.1 - 2026-12-17

이 패치는 명확성을 위해 일부 내부 이름을 변경합니다 ([issue #4166](https://github.com/HypothesisWorks/hypothesis/issues/4166)). 사용자에게 보이는 변경은 없습니다.

### 6.177.0 - 2026-12-16

이 릴리스는 또 한 묶음의 버그를 수정합니다.

[`settings.derandomize`](reference/api.md#hypothesis.settings.derandomize "hypothesis.settings.derandomize")가 설정된 테스트에 `--hypothesis-seed`를 사용하면 이제 경고가 발생합니다. 이런 테스트에는 시드가 아무 영향도 주지 않기 때문입니다.

생성해서는 안 되는 값을 생성할 수 있었던 전략:

- `allow_infinity=True`이고 `min_value`와 `max_value` 중 하나만 지정한 [`decimals()`](reference/strategies.md#hypothesis.strategies.decimals "hypothesis.strategies.decimals")가 해당 경계를 벗어난 무한대를 생성했습니다.
- `min_magnitude`가 아주 작고 `width=32` 또는 `width=64`인 [`complex_numbers()`](reference/strategies.md#hypothesis.strategies.complex_numbers "hypothesis.strategies.complex_numbers")가 0을 생성할 수 있었습니다. `max_magnitude`가 `width`에 비해 너무 큰 경우에도 값을 뽑을 때 더 이상 오류가 발생하지 않습니다.
- [`from_regex()`](reference/strategies.md#hypothesis.strategies.from_regex "hypothesis.strategies.from_regex")가 `a$` 같은 패턴의 일치 결과 뒤에 줄바꿈을 덧붙였으며, `alphabet`에서 줄바꿈이 제외된 경우에도 그러했습니다.
- [`slices()`](reference/strategies.md#hypothesis.strategies.slices "hypothesis.strategies.slices")가 start와 stop이 다른 빈 슬라이스를 생성할 수 있었고, `x[2:]` 또는 `x[:2:-1]` 같은 슬라이스는 전혀 생성하지 않았습니다.
- [`randoms()`](reference/strategies.md#hypothesis.strategies.randoms "hypothesis.strategies.randoms")가 `choices()`의 `weights` 및 `cum_weights` 인수와 `sample()`의 `counts` 인수를 무시했고, 여러 메서드가 실제 메서드라면 절대 반환하지 않을 값을 반환할 수 있었습니다. 예를 들어 `gauss(mu, 0)`은 이제 항상 `mu`를 반환합니다.
- [`from_regex()`](reference/strategies.md#hypothesis.strategies.from_regex "hypothesis.strategies.from_regex")가 `(?i)[^a-z]`에 대한 켈빈 기호 `K`처럼 대소문자를 구분하지 않는 부정 문자 클래스에 해당하는 문자를 생성할 수 있었습니다. 이 수정을 제공한 waw666waw666님께 감사드립니다!
- [`text()`](reference/strategies.md#hypothesis.strategies.text "hypothesis.strategies.text") 또는 [`binary()`](reference/strategies.md#hypothesis.strategies.binary "hypothesis.strategies.binary")에 대한 `.filter(pattern.match)`가 여러 줄 패턴에서 일치하지 않는 문자열을 허용했고, 일부 유효한 패턴에서는 오류를 발생시켰습니다. 이 수정을 제공한 Angel Rodriguez님께 감사드립니다!
- `.filter(str.split)`은 공백만 있는 문자열을 허용했고, `.filter(str.isascii)`는 빈 문자열을 제외했으며, 바이트에서도 마찬가지였습니다.
- [`floats()`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats")를 0과의 비교로 필터링하면 `-0.0`을 잘못 처리할 수 있었습니다.
- [`arrays()`](reference/strategies.md#hypothesis.extra.numpy.arrays "hypothesis.extra.numpy.arrays")가 단위가 없는 `datetime64` 및 `timedelta64` dtype에 대해 `elements` 인수의 딕셔너리를 무시했습니다.
- `rows=`와 범위 인덱스가 아닌 인덱스를 사용하는 [`data_frames()`](reference/strategies.md#hypothesis.extra.pandas.data_frames "hypothesis.extra.pandas.data_frames")가 정수 및 불리언 열의 dtype을 변경했습니다.

그 밖의 수정:

- [`BackgroundWriteDatabase`](reference/api.md#hypothesis.database.BackgroundWriteDatabase "hypothesis.database.BackgroundWriteDatabase")가 래핑된 데이터베이스에서 오류가 발생한 후 영원히 멈췄습니다. 이제 데이터베이스에 대한 다음 작업에서 오류가 발생합니다.
- 잘린 데이터베이스 항목이 폐기되지 않고 다른 테스트 케이스로 재생될 수 있었습니다.
- [`RedisExampleDatabase`](reference/api.md#hypothesis.extra.redis.RedisExampleDatabase "hypothesis.extra.redis.RedisExampleDatabase")가 변경 리스너를 전혀 호출하지 않았습니다.
- [관측성](reference/integrations.md#observability)이 실패하는 [`@example`](reference/api.md#hypothesis.example "hypothesis.example")을 `"gave_up"` 상태로, 트레이스백 없이 보고했습니다.
- 위치 인수를 위한 `hypothesis codemod`가 [`recursive()`](reference/strategies.md#hypothesis.strategies.recursive "hypothesis.strategies.recursive")와 [`characters()`](reference/strategies.md#hypothesis.strategies.characters "hypothesis.strategies.characters")에 잘못된 키워드를 사용했습니다.
- HypoFuzz가 타임아웃이 되어도 축소를 멈추지 않았습니다.
- 테스트 중에 임포트된 모듈에서 상수를 스캔하는 시간이 더 이상 다음 테스트의 생성 시간에 포함되지 않습니다. 이전에는 이 때문에 [`HealthCheck.too_slow`](reference/api.md#hypothesis.HealthCheck.too_slow "hypothesis.HealthCheck.too_slow")가 실패할 수 있었습니다 ([issue #5051](https://github.com/HypothesisWorks/hypothesis/issues/5051)).

### 6.176.1 - 2026-12-16

[HypoFuzz](hypofuzz/index.md)가 이제 각 테스트가 새로운 동작을 얼마나 빨리 발견하고 있는지와 그 테스트로 전환하는 데 드는 비용을 추정하여 다음에 퍼징할 테스트를 선택합니다. 이로써 픽스처를 설정하고 정리하는 데 드는 시간이 줄고, 찾을 것이 가장 많이 남은 테스트에 더 많은 시간을 사용합니다.

### 6.176.0 - 2026-12-16

[`Phase.explain`](reference/api.md#hypothesis.Phase.explain "hypothesis.Phase.explain") 단계가 이제 실패하는 테스트 케이스에서만 항상 실행된 첫 번째 줄을 보고하고, 그 줄이 사용자 코드의 첫 줄과 다르면 사용자 코드의 첫 줄도 보고합니다. 이전에는 그런 줄을 특정한 순서 없이 최대 다섯 개까지 보고했습니다. [`Verbosity.verbose`](reference/api.md#hypothesis.Verbosity.verbose "hypothesis.Verbosity.verbose")를 사용하면 모든 줄을 실행된 순서대로 보고합니다. 또한 각 인수가 다른 어떤 생성 값이어도 된다고 보고하기 전에 인수를 바꿔 보는 시도 횟수가 절반으로 줄었습니다.

[관측성](reference/integrations.md#observability)을 위한 커버리지 수집과 [`Phase.explain`](reference/api.md#hypothesis.Phase.explain "hypothesis.Phase.explain") 단계를 활성화한 상태에서의 실패하는 테스트 축소가 Python 3.12 이상에서 더 빨라졌으며, 이제 둘 다 PyPy 3.12에서 작동합니다.

[HypoFuzz](hypofuzz/index.md)가 이제 Python 3.14 이상에서 훨씬 적은 오버헤드로 분기 커버리지를 수집하며, 특히 반복문에서 시간을 보내는 테스트에서 효과가 큽니다. 커버리지를 전혀 수집할 수 없으면 이제 커버리지 없이 퍼징하는 대신 오류를 발생시킵니다. 실패하는 테스트를 찾으면 이제 서로 다른 실패를 각각 축소하며, 대시보드는 실패하는 테스트 케이스에서만 항상 실행된 줄을 표시합니다.

### 6.175.0 - 2026-12-15

이 릴리스는 여러 버그를 수정합니다.

- `lambda t: t[0] ** 2` 같은 `unique_by` 람다를 사용하는 튜플의 [`lists()`](reference/strategies.md#hypothesis.strategies.lists "hypothesis.strategies.lists")가 오류를 발생시킬 수 있었습니다.
- [`settings.deadline`](reference/api.md#hypothesis.settings.deadline "hypothesis.settings.deadline")이 [상태 기반 테스트](reference/api.md#stateful)의 규칙과 불변 조건에 적용되지 않았습니다.
- `min_value`와 `max_value` 중 하나만 지정한 [`floats()`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats")가 무한대나 엄청나게 큰 값을 너무 자주 생성했습니다.
- `allow_subnormal=False`이고 경계가 0만 허용하는 [`floats()`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats")가 비정규(subnormal) 부동소수점 수를 생성하거나 멈출 수 있었습니다.
- [`arrays()`](reference/strategies.md#hypothesis.extra.numpy.arrays "hypothesis.extra.numpy.arrays")가 NumPy 2에서 float 또는 complex 요소를 배열 dtype으로 정확히 표현할 수 없다는 것을 알아차리지 못해 `unique=True` 배열에 중복이 포함될 수 있었습니다. 이제 NumPy 1에서처럼 다시 오류가 됩니다. 예를 들어 `float32` 배열에는 [`floats()`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats")에 `width=32`를 전달하세요.
- [`randoms()`](reference/strategies.md#hypothesis.strategies.randoms "hypothesis.strategies.randoms")가 시드를 다시 설정하거나 상태를 복원한 후, 다른 인수를 사용한 이전 호출의 결과를 반환할 수 있었습니다.

또한 목표 지향 속성 기반 테스트와 축소의 효과를 약간 떨어뜨리던 일부 내부 버그를 수정합니다.

### 6.174.1 - 2026-12-15

이 패치는 문자열과 바이트 문자열의 축소를 개선합니다. 축소기가 이제 각 문자나 바이트를 다른 선택과 거의 똑같이 다룰 수 있으므로, 예를 들어 문자열 중간에서 삭제하거나, 한 바이트의 값을 이웃 바이트로 옮기거나, 문자를 정수와 함께 낮출 수 있습니다.

### 6.174.0 - 2026-12-15

이 릴리스는 [관측성](reference/integrations.md#observability)을 안정화하며, 이 기능은 더 이상 실험적이지 않습니다.

관측성을 활성화하면 Hypothesis는 시간 내역, 커버리지 정보, 인수의 표현, 결과를 포함하여 각 테스트 케이스에 대한 데이터를 기록하고, 기본적으로 이를 분석하기 좋은 [jsonlines](https://jsonlines.org/) 형식으로 `.hypothesis/observed` 디렉터리에 씁니다.

이제 새로운 [`settings.observability`](reference/api.md#hypothesis.settings.observability "hypothesis.settings.observability") 설정으로 관측성을 활성화할 수 있습니다. 사용자 콜백으로의 인메모리 전달과 선택 시퀀스의 선택적 기록을 포함한 세밀한 제어가 필요하면 새로운 [`ObservabilityConfig`](reference/api.md#hypothesis.ObservabilityConfig "hypothesis.ObservabilityConfig") 클래스를 전달하세요. 이 클래스는 아직 안정적이지 않으며 마이너 릴리스에서 변경될 수 있습니다. 자세한 내용은 [관측성 구성](reference/integrations.md#observability-configuration)을 참조하세요.

실험적인 `HYPOTHESIS_EXPERIMENTAL_OBSERVABILITY`, `HYPOTHESIS_EXPERIMENTAL_OBSERVABILITY_CHOICES`, `HYPOTHESIS_EXPERIMENTAL_OBSERVABILITY_NOCOVER` 환경 변수는 사용 중단되었으며 [`settings.observability`](reference/api.md#hypothesis.settings.observability "hypothesis.settings.observability")로 대체됩니다. 환경에서 관측성을 구성하려면 원하는 환경 변수를 조건으로 하는 설정 프로필을 사용하세요.

### 6.173.4 - 2026-12-15

[HypoFuzz](hypofuzz/index.md)가 이제 이전 입력 두 개를 임의의 지점에서 이어 붙이는 대신 전략의 구조를 따라 입력을 변이시킵니다. 입력의 한 부분을 다른 입력의 대응하는 부분으로 바꾸고, 리스트의 요소나 상태 머신의 단계를 제거, 반복, 재정렬하고, 나머지를 유지하면서 입력의 한 부분만 새로 뽑을 수 있습니다.

[`Phase.explain`](reference/api.md#hypothesis.Phase.explain "hypothesis.Phase.explain") 단계는 새로운 값을 시도하여 각 인수가 “any other generated value”일 수 있는지 확인합니다. 이제 최소 예제의 각 기반 선택을 제자리에서 바꾸는 대신, 생성할 때와 마찬가지로 인수의 전략에서 해당 값을 뽑습니다.

### 6.173.3 - 2026-12-14

이 패치는 Windows에서 Hypothesis가 설치된 패키지를 경로로 식별하지 못하던 버그를 수정합니다. 로컬 모듈에서 상수를 수집하는 동안 설치된 모듈의 경로를 디스크에서 해석했기 때문에 대규모 임포트 후 이후 테스트가 [`HealthCheck.too_slow`](reference/api.md#hypothesis.HealthCheck.too_slow "hypothesis.HealthCheck.too_slow") 상태 검사에 실패할 수 있었고, 사용자 site 디렉터리의 패키지에서 상수를 수집했습니다 ([issue #5042](https://github.com/HypothesisWorks/hypothesis/issues/5042)).

이 수정을 제공한 Aleksandr Filippov님께 감사드립니다!

### 6.173.2 - 2026-12-11

이 패치는 [HypoFuzz](hypofuzz/index.md)의 여러 버그를 수정합니다.

- [`unittest.TestCase`](../python/library/unittest.md#unittest.TestCase "(in Python v3.15)") 테스트에서 `setUpClass`와 `tearDownClass`가 각각 두 번 호출되었고, `tearDown`이 `tearDownClass` 전이 아니라 후에 실행되었습니다.
- 퍼즈 워커가 실패를 축소하는 데 한 시간 넘게 쓰면 충돌했습니다.
- `hypothesis fuzz`를 중단하면 그 시점에 실행 중이던 테스트에서 치명적인 오류가 보고될 수 있었습니다.
- 더 이상 재현되지 않는 실패가 8일이 아니라 영원히 데이터베이스에 보관되었습니다.
- 같은 실패나 커버리지 예제를 두 번 저장하면 대시보드가 이에 대해 표시하는 세부 정보가 사라졌습니다.
- 퍼즈 워커가 실패의 축소를 마치는 순간 워커를 중지하면 해당 실패가 유실될 수 있었습니다.
- 워커보다 테스트가 적을 때 일부 워커가 할 일 없이 남았습니다.
- 브라우저 탭이 좋지 않은 순간에 연결을 끊으면 대시보드가 충돌할 수 있었습니다.
- 함수 스코프 pytest 픽스처를 사용하는 테스트로 두 번째 전환할 때 퍼즈 워커가 오류를 보고했습니다.

`fuzz` extra가 이제 대시보드가 작동하는 [hypercorn](https://pypi.org/project/hypercorn/), [starlette](https://pypi.org/project/starlette/), [trio](https://pypi.org/project/trio/)의 가장 오래된 버전도 요구 사항으로 지정합니다.

의존성을 설치하지 않고 `hypofuzz` [백엔드](extensions.md#alternative-backends)를 사용하면 이제 `hypothesis[fuzz]` 설치를 제안하며, 백엔드 로드에 실패했을 때 내부 오류가 더 이상 원래 오류를 가리지 않습니다.

또한 [Pyodide](https://pyodide.org)의 [`BackgroundWriteDatabase`](reference/api.md#hypothesis.database.BackgroundWriteDatabase "hypothesis.database.BackgroundWriteDatabase")를 수정합니다. 이전에는 쓰기에 사용할 스레드가 없어 오류가 발생했지만, 이제는 대신 즉시 씁니다.

### 6.173.1 - 2026-12-11

이 패치는 [`arrays()`](reference/strategies.md#hypothesis.extra.numpy.arrays "hypothesis.extra.numpy.arrays")와 `NDArray` 어노테이션에 대한 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")의 유니언 `dtype` 처리를 수정하여, `np.str_`, `np.bytes_`, `np.object_` 같은 비숫자 스칼라 타입을 포함해 [`typing.Union`](../python/library/typing.md#typing.Union "(in Python v3.15)")과 `|` 유니언이 모두 작동하도록 합니다.

### 6.173.0 - 2026-12-11

이 릴리스는 [`observability`](reference/lowlevel.md#hypothesis.internal.conjecture.providers.PrimitiveProvider.observability "hypothesis.internal.conjecture.providers.PrimitiveProvider.observability")를 추가합니다. 이를 통해 [대체 백엔드](extensions.md#alternative-backends)는 커버리지 정보 없는 선택 시퀀스처럼 어떤 [관측성](reference/integrations.md#observability) 데이터가 필요한지, 그리고 어떤 콜백이 이를 받아야 하는지 선언할 수 있습니다. 이는 이제 사용 중단된 `PrimitiveProvider.add_observability_callback`과 [`on_observation()`](reference/lowlevel.md#hypothesis.internal.conjecture.providers.PrimitiveProvider.on_observation "hypothesis.internal.conjecture.providers.PrimitiveProvider.on_observation")을 대체합니다.

또한 백엔드가 관측을 사용하도록 선택하더라도 그 부수 효과로 커버리지 수집이 더 이상 활성화되지 않습니다.

### 6.172.0 - 2026-12-11

이 릴리스는 “저수준” API를 위한 새로운 네임스페이스인 [`hypothesis.lowlevel`](reference/lowlevel.md#module-hypothesis.lowlevel "hypothesis.lowlevel")을 추가합니다. [`hypothesis.lowlevel`](reference/lowlevel.md#module-hypothesis.lowlevel "hypothesis.lowlevel")은 Hypothesis의 고급 사용을 위한 것으로, 편의성과 안전성을 희생하는 대신 강력함과 제어를 제공합니다.

우선 [`hypothesis.lowlevel`](reference/lowlevel.md#module-hypothesis.lowlevel "hypothesis.lowlevel")에는 다음과 같은 새로운 API가 포함됩니다.

- [`weighted_booleans()`](reference/lowlevel.md#hypothesis.lowlevel.weighted_booleans "hypothesis.lowlevel.weighted_booleans"): 확률 `p`로 `True`를 생성하는 저수준 전략입니다.
- [`many`](reference/lowlevel.md#hypothesis.lowlevel.many "hypothesis.lowlevel.many"): 컬렉션 크기를 제어하기 위한 저수준 유틸리티입니다.

`hypothesis.lowlevel`은 실제로 꽤 안정적이지만 [표준 사용 중단 정책](compatibility.md#deprecation-policy)보다 약한 정책이 적용됩니다. 메이저 버전 업데이트에서는 사용 중단 기간 없이, 마이너 버전 업데이트에서는 3개월의 사용 중단 기간 뒤에 호환되지 않게 바뀔 수 있습니다.

### 6.171.0 - 2026-12-11

이 릴리스는 Hypothesis 테스트를 위한 커버리지 기반 퍼저이자 대시보드인 [HypoFuzz](hypofuzz/index.md)를 Hypothesis 자체에 병합합니다. 사용하려면 `pip install "hypothesis[fuzz]"`를 실행한 뒤 `hypothesis fuzz`를 실행하세요.

HypoFuzz는 이제 Hypothesis의 나머지 부분과 마찬가지로 MPL-2.0으로 릴리스됩니다. 독립 실행형 `hypofuzz` 패키지는 더 이상 필요하지 않으며, 여전히 설치되어 있으면 Hypothesis가 해당 플러그인을 무시합니다.

### 6.170.44 - 2026-12-11

이 패치는 [`arrays()`](reference/strategies.md#hypothesis.extra.numpy.arrays "hypothesis.extra.numpy.arrays")와 [`integer_array_indices()`](reference/strategies.md#hypothesis.extra.numpy.integer_array_indices "hypothesis.extra.numpy.integer_array_indices")의 타입 어노테이션을 업데이트하여 NumPy 스칼라 타입(예: `np.int8` 또는 `np.float64`)을 받고, 반환되는 `NDArray` 전략에서 구체적인 스칼라 요소 타입을 보존하도록 합니다.

### 6.170.43 - 2026-12-11

이 패치는 데이터베이스가 임시 디렉터리와 다른 파일 시스템에 있는 경우 [`DirectoryBasedExampleDatabase`](reference/api.md#hypothesis.database.DirectoryBasedExampleDatabase "hypothesis.database.DirectoryBasedExampleDatabase")의 리스너가 불완전한 키나 값을 받을 수 있던 경쟁 상태를 수정합니다.

### 6.170.42 - 2026-12-11

`django` extra가 이제 `zoneinfo` extra도 설치하므로, `pip install hypothesis[django]`는 [tzdata](https://pypi.org/project/tzdata/)가 필요한 플랫폼에서 이를 함께 설치합니다 ([issue #4849](https://github.com/HypothesisWorks/hypothesis/issues/4849)).

이 기여를 해 주신 robin11030o님께 감사드립니다!

### 6.170.41 - 2026-12-10

이 패치는 테스트가 실행 중에 전략을 구성하는 경우, 예를 들어 테스트 중에 생성된 객체에 [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from")을 호출하는 경우, [`derandomize`](reference/api.md#hypothesis.settings.derandomize "hypothesis.settings.derandomize") 설정에서도 실행할 때마다 다른 예제를 생성할 수 있던 버그를 수정합니다 ([issue #4958](https://github.com/HypothesisWorks/hypothesis/issues/4958)).

### 6.170.40 - 2026-12-10

`import hypothesis`가 이제 `hypothesis.stateful`과 `hypothesis.provisional`을 포함한 Hypothesis의 모든 공개 하위 모듈도 명시적으로 임포트할 필요 없이 사용할 수 있게 합니다 ([issue #4917](https://github.com/HypothesisWorks/hypothesis/issues/4917)).

### 6.170.39 - 2026-12-10

이 패치는 `@pytest.mark.parametrize`가 적용된 테스트를 [pytest](https://pypi.org/project/pytest/)가 호출할 때마다 테스트의 설정 객체가 한 겹씩 더 래핑되어, 매개변수마다 설정 폴백 체인이 길어지고 결국 어트리뷰트 조회에서 [`RecursionError`](../python/builtins/exceptions.md#RecursionError "(in Python v3.15)")가 발생하던 버그를 수정합니다 ([issue #5020](https://github.com/HypothesisWorks/hypothesis/issues/5020)).

이 수정을 제공한 Vikash Gopalak님께 감사드립니다!

### 6.170.38 - 2026-12-10

이 패치는 관측성 안정화를 준비하며 [관측성](reference/integrations.md#observability) 내부를 리팩터링합니다 ([issue #4387](https://github.com/HypothesisWorks/hypothesis/issues/4387)). 사용자에게 보이는 변경은 없습니다.

### 6.170.37 - 2026-12-10

이 릴리스는 최근의 축소 개선을 다른 전략에 문자열 연결, 단일 필드 포매팅 또는 `str()` 자체를 매핑하여 만든 값으로 확장합니다. 예를 들면 `st.text().map("id-{}".format)`, `st.sampled_from(...).map(lambda s: "id-" + s)`, `st.integers().map(str)`입니다. 이런 전략이 유니언의 더 넓은 분기인 경우, 더 구체적인 분기에서 생성된 값을 이제 매핑된 전략이 생성한 것처럼 다시 인코딩하고 축소할 수 있습니다.

### 6.170.36 - 2026-12-09

이 패치는 각 테스트 케이스에 대한 Hypothesis의 오버헤드를 더 줄입니다. 주로 전역 random 상태를 테스트 케이스마다가 아니라 테스트마다 한 번 저장하고 복원하는 방식으로 이루어집니다. 단순한 속성과 전략에서는 테스트 케이스 생성 시간이 최대 4분의 1 줄어들며, 대부분의 테스트에서는 그보다 작은 개선을 보게 됩니다.

### 6.170.35 - 2026-12-08

이 패치는 다시 무작위화된 시도의 스팬이 초기 축소 대상보다 적거나 다르게 정렬된 경우 축소기의 대안 축소 패스에서 발생하던 `IndexError`를 수정합니다 ([issue #4977](https://github.com/HypothesisWorks/hypothesis/issues/4977)). 이는 `ParetoOptimiser`를 사용한 목표 최적화 중에 발생할 수 있었습니다.

이 버그 수정을 제공한 Asım Mirza Çiftler님께 감사드립니다!

### 6.170.34 - 2026-12-08

이 패치는 [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from")의 타입 어노테이션을 개선하여, [`Enum`](../python/library/enum.md#enum.Enum "(in Python v3.15)") 서브클래스를 전달하면 `SearchStrategy[Any]` 대신 `SearchStrategy[MyEnum]`으로 추론되도록 합니다.

### 6.170.33 - 2026-12-07

이 패치는 내부 타입 어노테이션을 약간 개선하며, 사용자에게 보이는 변경은 없습니다.

### 6.170.32 - 2026-12-06

[`from_regex()`](reference/strategies.md#hypothesis.strategies.from_regex "hypothesis.strategies.from_regex")가 `re.IGNORECASE`로 컴파일된, `rb"[^a]"`처럼 부정된 단일 문자를 포함하는 바이트 패턴에 대해 더 이상 `AttributeError`를 발생시키지 않습니다.

대소문자를 구분하지 않는 문자열 패턴의 경우, `(?i)[^k]` 같은 부정된 단일 문자가 이제 켈빈 기호 `K`처럼 정규식 엔진이 같은 글자로 취급하는 다른 모든 문자도 생성한 뒤 거부하는 대신 아예 피합니다.

### 6.170.31 - 2026-12-06

이 패치는 [Ghostwriter](reference/integrations.md#ghostwriter)의 임포트 감지를 개선합니다 ([issue #4943](https://github.com/HypothesisWorks/hypothesis/issues/4943)). Ghostwriter가 작성한 테스트가 이제 [annotated-types](https://pypi.org/project/annotated-types/) 경계에서 나오는 [`functools.partial()`](../python/library/functools.md#functools.partial "(in Python v3.15)") 필터를 임포트하며, 여기에는 경계가 필터를 흡수하는 [`floats()`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats") 전략의 필터도 포함됩니다. 또한 [`Annotated`](../python/library/typing.md#typing.Annotated "(in Python v3.15)") 매개변수의 메타데이터를 해당 모듈과 함께 작성합니다.

이 수정을 제공한 Zac Kienzle님께 감사드립니다!

### 6.170.30 - 2026-12-06

이 패치는 [`datetimes()`](reference/strategies.md#hypothesis.strategies.datetimes "hypothesis.strategies.datetimes")의 타입 어노테이션을 수정합니다. [v6.158.0](https://hypothesis.readthedocs.io/en/latest/changelog/changelog.html.html#v6-158-0)부터 이 어노테이션은 `None`과 [`tzinfo`](../python/library/datetime.md#datetime.tzinfo "(in Python v3.15)") 객체를 모두 생성할 수 있는 `timezones` 전략과 결합된 naive 경계를 거부했습니다.

### 6.170.29 - 2026-12-05

이 패치는 [`ip_addresses()`](reference/strategies.md#hypothesis.strategies.ip_addresses "hypothesis.strategies.ip_addresses")의 타입 어노테이션을 개선하여, 타입 검사기가 두 주소 타입 모두에 대한 전략이 아니라 `v=4` 또는 [`IPv4Network`](../python/library/ipaddress.md#ipaddress.IPv4Network "(in Python v3.15)")로부터 [`IPv4Address`](../python/library/ipaddress.md#ipaddress.IPv4Address "(in Python v3.15)")의 전략을, `v=6` 또는 [`IPv6Network`](../python/library/ipaddress.md#ipaddress.IPv6Network "(in Python v3.15)")로부터 [`IPv6Address`](../python/library/ipaddress.md#ipaddress.IPv6Address "(in Python v3.15)")의 전략을 추론하도록 합니다.

### 6.170.28 - 2026-12-04

이 패치는 nixpkgs `python3.withPackages` 환경에서 Hypothesis가 표준 라이브러리를 로컬 코드로 취급하던 버그를 수정합니다. 이 때문에 임포트된 모든 표준 라이브러리 모듈에서 상수를 수집하고, 실패하는 테스트의 설명에 표준 라이브러리 줄을 포함했습니다 ([issue #5004](https://github.com/HypothesisWorks/hypothesis/issues/5004)).

이 수정을 제공한 Matthew DeSouza님께 감사드립니다!

### 6.170.27 - 2026-11-30

이 패치는 상태 머신 클래스가 128개 넘게 생성되면 [`@settings`](reference/api.md#hypothesis.settings "hypothesis.settings") 데코레이터로 [`RuleBasedStateMachine`](reference/api.md#hypothesis.stateful.RuleBasedStateMachine "hypothesis.stateful.RuleBasedStateMachine") 서브클래스에 적용한 설정이 조용히 버려지던 버그를 수정합니다.

### 6.170.26 - 2026-11-30

이 패치는 상대적 차이가 고정된 인접한 정수들을 동시에 줄이는 축소 패스를 수정합니다. 이 패스는 이전에 0이 아닌 목표(예: [`dates()`](reference/strategies.md#hypothesis.strategies.dates "hypothesis.strategies.dates")의 연도 값)를 향해 축소할 때 실패했습니다.

### 6.170.25 - 2026-11-30

이 패치는 [`shared()`](reference/strategies.md#hypothesis.strategies.shared "hypothesis.strategies.shared")가 `0`, `False`, `""`처럼 거짓으로 평가되는 `key`를 무시하던 문제를 수정합니다. 거짓으로 평가되는 같은 키를 가진 전략도 이제 다른 키를 가진 전략과 마찬가지로 값을 공유합니다 ([issue #4992](https://github.com/HypothesisWorks/hypothesis/issues/4992)).

이 수정을 제공한 Justin Guida님께 감사드립니다!

### 6.170.24 - 2026-11-29

[`@given`](reference/api.md#hypothesis.given "hypothesis.given")으로 데코레이트된 테스트 안에서 디버거를 종료하면([`bdb.BdbQuit`](../python/library/bdb.md#bdb.BdbQuit "(in Python v3.15)")를 발생시키는 [`pdb`](../python/library/pdb.md#module-pdb "(in Python v3.15)")의 `q`, 또는 pytest 자체의 디버거 래퍼가 사용하는 `pytest.exit()`) 이제 [`KeyboardInterrupt`](../python/builtins/exceptions.md#KeyboardInterrupt "(in Python v3.15)")와 같은 방식으로 실행이 즉시 중지됩니다.

이전에는 이러한 예외가 일반적인 테스트 실패로 처리되었기 때문에, Hypothesis가 그 “실패”를 계속 축소하면서 매 축소 시도마다 테스트의 `breakpoint()`에 다시 걸려 디버거에서 빠져나오기가 매우 어려웠습니다.

### 6.170.23 - 2026-11-28

이 패치는 전역 [`random`](../python/library/random.md#module-random "(in Python v3.15)") 상태를 더 적은 비용으로 관리하여 각 테스트 케이스를 실행하는 오버헤드를 줄이며, 인수가 여러 개인 [`@given`](reference/api.md#hypothesis.given "hypothesis.given") 테스트에서는 최대 10%까지 줄입니다.

### 6.170.22 - 2026-11-27

이 패치는 CI의 [pytest-xdist](https://pypi.org/project/pytest-xdist/) 워커처럼 아직 [상수 캐시](#v6-131-1)가 없는 동시 프로세스의 시작 속도를 높입니다. 각 프로세스가 이제 로컬 모듈을 서로 다른 순서로 스캔하므로, 작업을 반복하는 대신 대부분 나누어 처리합니다 ([issue #4978](https://github.com/HypothesisWorks/hypothesis/issues/4978)).

### 6.170.21 - 2026-11-27

이 패치는 임시(provisional) [`domains()`](reference/strategies.md#hypothesis.provisional.domains "hypothesis.provisional.domains") 전략이 사용하는, 저장소에 포함된 [최상위 도메인 목록](https://www.iana.org/domains/root/db)을 업데이트합니다.

### 6.170.20 - 2026-11-27

이 패치는 디스크에서 경로를 해석하기 전에 경로만으로 테스트 파일을 인식하여, 많은 테스트 모듈이 임포트될 때 로컬 모듈에서 상수를 수집하는 속도를 높입니다 ([issue #4978](https://github.com/HypothesisWorks/hypothesis/issues/4978)).

### 6.170.19 - 2026-11-27

이 패치는 먼저 UTC를 거쳐 변환하는 대신 `tz.fromutc()`를 직접 호출하여 [`datetimes()`](reference/strategies.md#hypothesis.strategies.datetimes "hypothesis.strategies.datetimes")의 시간대 전환 찾기를 약 30% 빠르게 합니다.

### 6.170.18 - 2026-11-27

이 패치는 [`randoms()`](reference/strategies.md#hypothesis.strategies.randoms "hypothesis.strategies.randoms")가 생성하는 `Random` 인스턴스가 잘못된 인수에 대해 실제 [`random.Random`](../python/library/random.md#random.Random "(in Python v3.15)")의 오류 동작과 더 가깝게 일치하도록 합니다.

### 6.170.17 - 2026-11-20

이 패치는 테스트가 완료된 후에도 [`Phase.explain`](reference/api.md#hypothesis.Phase.explain "hypothesis.Phase.explain")을 위한 `sys.monitoring` 줄 이벤트가 활성화된 채로 남아 있던 Python 3.12 및 3.13의 성능 회귀를 수정합니다 ([issue #4964](https://github.com/HypothesisWorks/hypothesis/issues/4964)).

이 수정을 제공한 Anubhav Lal님께 감사드립니다!

### 6.170.16 - 2026-11-19

이 패치는 시도마다 모든 선택의 정렬 키를 계산하는 대신 후보를 현재 축소 대상과 지연 비교하여 축소 속도를 높입니다.

또한 Python 3.16에서 임포트할 때의 사용 중단 경고를 방지합니다.

### 6.170.15 - 2026-11-06

Hypothesis의 공개 API는 이제 [pyrefly](https://pypi.org/project/pyrefly/)로 검사했을 때 타입 커버리지가 100%입니다.

### 6.170.14 - 2026-10-30

이 패치는 새 의존성에 맞춰 커버리지 설정을 조정합니다. 사용자에게 보이는 변경은 없습니다.

### 6.170.13 - 2026-10-28

이 패치는 사용 중단된 [`characters()`](reference/strategies.md#hypothesis.strategies.characters "hypothesis.strategies.characters") 인수에 대한 [codemod](reference/integrations.md#codemods)를 수정합니다. 이전에는 `**kwargs`도 함께 전달되면 오류가 발생했습니다.

### 6.170.12 - 2026-10-26

이 패치는 각 테스트 케이스에 대한 Hypothesis의 오버헤드를 줄입니다. 단순한 속성과 전략에서는 테스트 케이스 생성 시간이 최대 3분의 1 줄고 실패하는 예제의 축소가 최대 두 배 빨라지며, 대부분의 테스트에서는 그보다 작은 개선을 보게 됩니다. `import hypothesis`도 약 20% 빨라졌습니다.

### 6.170.11 - 2026-10-26

이 패치는 테스트가 여러 스레드에서 실행될 때 [관측성](reference/integrations.md#observability) 데이터를 `.hypothesis/observed`에 쓰는 비용을 줄이고, 오래된 관측 파일의 정리를 임포트 시점에서 관측이 처음 기록되는 시점으로 미룹니다.

### 6.170.10 - 2026-10-25

이 패치는 요소가 필터링된 [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from")이고 허용되는 값이 너무 적어 `min_size`에 도달할 수 없을 때 `unique=True`인 [`lists()`](reference/strategies.md#hypothesis.strategies.lists "hypothesis.strategies.lists")에서 발생하던 내부 오류를 수정합니다. 또한 `max_length`가 작더라도 [`domains()`](reference/strategies.md#hypothesis.provisional.domains "hypothesis.provisional.domains")가 항상 하나 이상의 하위 도메인을 생성하도록 보장합니다.

또한 [`recursive()`](reference/strategies.md#hypothesis.strategies.recursive "hypothesis.strategies.recursive") 등에 의해 생성 중에 예외가 발생하고 포착될 때 잘못될 수 있던 일부 내부 상태 기록을 수정했습니다. 이 문제는 축소의 효과를 떨어뜨릴 수 있었습니다.

### 6.170.9 - 2026-10-23

이 릴리스는 [dateutil](https://pypi.org/project/dateutil/) 3.0 이상에서 [`hypothesis.extra.dateutil`](reference/strategies.md#module-hypothesis.extra.dateutil "hypothesis.extra.dateutil")을 임포트할 때 발생하던 [`DeprecationWarning`](../python/builtins/exceptions.md#DeprecationWarning "(in Python v3.15)")을 수정합니다 ([issue #4934](https://github.com/HypothesisWorks/hypothesis/issues/4934)).

### 6.170.8 - 2026-10-22

이 패치는 [버전 6.170.1](#v6-170-1)의 회귀를 수정합니다. 이 회귀로 `st.sets(st.frozensets(st.integers(), min_size=1), min_size=1)`처럼 비어 있지 않은 컬렉션의 고유한 컬렉션이 [`HealthCheck.large_base_example`](reference/api.md#hypothesis.HealthCheck.large_base_example "hypothesis.HealthCheck.large_base_example") 상태 검사에 실패할 수 있었습니다 ([issue #4918](https://github.com/HypothesisWorks/hypothesis/issues/4918)).

### 6.170.7 - 2026-10-22

[상태 기반 테스트](reference/api.md#stateful)의 타입 커버리지를 개선합니다.

### 6.170.6 - 2026-10-22

이 패치는 릴리스에 PyPy 3.12 휠을 추가합니다 ([issue #4921](https://github.com/HypothesisWorks/hypothesis/issues/4921)).

이 기여를 해 주신 @moreati님께 감사드립니다!

### 6.170.5 - 2026-10-20

이 패치는 [`PrimitiveProvider`](reference/lowlevel.md#hypothesis.internal.conjecture.providers.PrimitiveProvider "hypothesis.internal.conjecture.providers.PrimitiveProvider") 인터페이스 사용자에게 영향을 주던, `draw_integer`가 이전 추출의 가중치를 잘못 재사용할 수 있던 버그를 수정합니다 ([issue #4908](https://github.com/HypothesisWorks/hypothesis/issues/4908)).

### 6.170.4 - 2026-10-19

[`settings.max_examples`](reference/api.md#hypothesis.settings.max_examples "hypothesis.settings.max_examples")와 [`settings.database`](reference/api.md#hypothesis.settings.database "hypothesis.settings.database") 등 [`settings`](reference/api.md#hypothesis.settings "hypothesis.settings")의 공개 어트리뷰트에 누락되어 있던 타입 어노테이션을 채웁니다.

### 6.170.3 - 2026-10-19

이 패치는 축소기가 특정한 유효하지 않은 값을 시도할 때, 예를 들어 알파벳이 서로 다른 텍스트 전략 간의 [`one_of()`](reference/strategies.md#hypothesis.strategies.one_of "hypothesis.strategies.one_of")를 축소할 때 발생하던 내부 오류를 수정합니다 ([issue #4905](https://github.com/HypothesisWorks/hypothesis/issues/4905)).

### 6.170.2 - 2026-10-19

아직 알파 단계인 Python 3.16에 대한 지원을 추가합니다.

### 6.170.1 - 2026-10-16

이 패치는 [`sets()`](reference/strategies.md#hypothesis.strategies.sets "hypothesis.strategies.sets")나 `unique=True`인 [`lists()`](reference/strategies.md#hypothesis.strategies.lists "hypothesis.strategies.lists") 같은 고유 컬렉션의 생성을 상당히 더 효율적으로 만듭니다 ([issue #4458](https://github.com/HypothesisWorks/hypothesis/issues/4458)). Hypothesis는 더 이상 고유 컬렉션의 한 요소를 같은 컬렉션의 다른 요소에 덮어 복사하여 테스트 케이스를 변이시키지 않으며, 모든 요소를 가장 단순한 값으로 뽑아 최소 예제를 탐색하지도 않습니다. 둘 다 거부될 것이 확실했으며, 실제로 반환된 것보다 몇 배 많은 요소 전략 추출을 낭비할 수 있었습니다.

### 6.170.0 - 2026-10-15

이 릴리스는 [대체 백엔드](extensions.md#alternative-backends) 작성자가 제공자를 테스트하는 데 사용할 수 있는 [`run_conformance_test()`](reference/lowlevel.md#hypothesis.internal.conjecture.provider_conformance.run_conformance_test "hypothesis.internal.conjecture.provider_conformance.run_conformance_test")를 크게 강화합니다. 이제 생성자 인수가 필요한 제공자를 테스트할 수 있고, 각 제공자에 대해 많은 테스트 케이스를 실행하며, 엔트로피 소진을 예상된 제어 흐름으로 처리하고, 제공자가 대표성 있는 범위의 값을 생성할 수 있는지 확인합니다.

이 새로운 검사는 [fuzz_one_input](reference/api.md#fuzz-one-input)의 기반이 되는 제공자에서 두 가지 버그를 잡아냈으며, 이 릴리스는 이 버그들도 수정합니다. 정수 추출이 음수 값을 전혀 생성할 수 없었고, 빈 알파벳에서의 문자열 추출이 빈 문자열을 반환하는 대신 버퍼 전체를 소비했습니다.

[상태 기반 테스트](reference/api.md#stateful)의 자세한 출력이 이제 콜론 뒤에서 끊기지 않고 `Test case: <state machine>`으로 표시됩니다.

정수 버그를 보고하고 이러한 개선의 프로토타입을 만들어 주신 @reachsridhard님께 감사드립니다.

### 6.169.4 - 2026-10-15

이 릴리스는 명시적 전략이 제공된 경우, Python 3.14에서 타입 검사 중에만 사용할 수 있는 타입을 참조하는 어노테이션이 있는 함수에 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")을 적용할 때 발생하던 오류를 수정합니다 ([issue #4897](https://github.com/HypothesisWorks/hypothesis/issues/4897)).

이 수정을 제공한 Arjun Aravind님께 감사드립니다!

### 6.169.3 - 2026-10-15

[`randoms()`](reference/strategies.md#hypothesis.strategies.randoms "hypothesis.strategies.randoms")의 `.seed()` 메서드가 이제 `a=`, `version=` 등 [`random.Random.seed()`](../python/library/random.md#random.Random.seed "(in Python v3.15)")와 동일한 인수를 받습니다. 이전에는 정확히 하나의 위치 인수가 필요했습니다. 시드 없이 `.seed()`를 호출하면 이제 더 명확한 오류가 발생합니다.

### 6.169.2 - 2026-10-14

[Ghostwriter](reference/integrations.md#ghostwriter)가 이제 인수를 받지 않는 함수에 대해 유효하지 않은 빈 `@given()` 데코레이터가 있는 테스트를 작성하는 대신 도움이 되는 오류를 발생시킵니다 ([issue #4882](https://github.com/HypothesisWorks/hypothesis/issues/4882)).

이 수정을 제공한 deepak7lal님께 감사드립니다!

### 6.169.1 - 2026-10-14

[`data()`](reference/strategies.md#hypothesis.strategies.data "hypothesis.strategies.data")에 대해 키워드 인수로 `.map()` 또는 `.flatmap()`을 호출하면 이제 예기치 않은 키워드 인수에 대한 일반적인 오류 대신, 이것이 지원되지 않는다고 설명하는 의도된 오류가 발생합니다.

### 6.169.0 - 2026-10-11

이 릴리스는 [2026년 10월에 수명이 종료된](https://devguide.python.org/versions/) Python 3.10에 대한 지원을 중단합니다.

### 6.168.5 - 2026-10-05

이 패치는 [`from_field()`](reference/strategies.md#hypothesis.extra.django.from_field "hypothesis.extra.django.from_field")의 타입 어노테이션을 수정합니다. 이 어노테이션은 필드의 값에 대한 전략이 아니라 필드 타입의 인스턴스에 대한 전략을 반환한다고 표시하고 있었습니다.

### 6.168.4 - 2026-10-05

이 패치는 PyPy 3.12에 대한 지원을 추가합니다.

### 6.168.3 - 2026-09-28

이 패치는 테스트 실행의 통계를 요약할 때의 이차 시간 동작을 수정합니다. Hypothesis는 [pytest](https://pypi.org/project/pytest/)에서 실행될 때 모든 테스트에 대해 이 작업을 수행합니다. 이로써 테스트 케이스 수가 많을 때(>100k) 마지막 테스트 케이스 이후 멈춘 것처럼 보이던 현상을 방지합니다.

### 6.168.2 - 2026-09-27

이 패치는 로컬 소스 파일에서 수집한 상수의 캐시에 대한 쓰기를 원자적으로 만듭니다. 이전에는 다른 [pytest-xdist](https://pypi.org/project/pytest-xdist/) 워커처럼 동일한 `.hypothesis` 디렉터리를 공유하는 동시 프로세스가 일부만 기록된 캐시 파일을 읽을 수 있었고, 이 때문에 주어진 [`@seed`](reference/api.md#hypothesis.seed "hypothesis.seed")에 대해 생성되는 데이터가 조용히 바뀌었습니다 ([issue #4885](https://github.com/HypothesisWorks/hypothesis/issues/4885)).

### 6.168.1 - 2026-09-23

이제 Linux s390x(manylinux)와 Linux i686(musllinux)용 abi3 휠을 배포합니다.

### 6.168.0 - 2026-09-08

[`datetimes()`](reference/strategies.md#hypothesis.strategies.datetimes "hypothesis.strategies.datetimes")가 이제 “까다로운” datetime을 더 자주 생성합니다. 뽑힌 시간대의 일광 절약 시간 및 기타 utc 오프셋 전환 시점이나 그 부근의 값(존재하지 않는 벽시계 시각과, 각 `fold` 값을 가진 모호한 시각 포함)은 물론, 윤초와 밀레니엄 및 부호 있는 32비트 Unix 에포크의 끝 같은 잘 알려진 datetime에 인접한 시각이 이에 해당합니다 ([issue #69](https://github.com/HypothesisWorks/hypothesis/issues/69)).

이 릴리스는 또한 드물게 발생하는 일부 내부 오류를 수정합니다. 예를 들어 깊이 재귀하는 전략이 `RecursionError`를 발생시키는 경우처럼, 내부 캐시를 업데이트하는 도중에 발생한 오류로 해당 캐시가 손상된 채 남을 수 있었습니다.

### 6.167.1 - 2026-08-30

이 패치는 `unique=True`인 [`lists()`](reference/strategies.md#hypothesis.strategies.lists "hypothesis.strategies.lists")처럼 뽑은 요소 중 일부를 거부하는 컬렉션 전략의 축소와 생성을 개선합니다. 거부된 요소가 이제 폐기된 것으로 표시되므로, 축소기가 이를 통째로 삭제할 수 있고 생성 과정에서는 다시 거부될 선택을 재방문하지 않습니다.

### 6.167.0 - 2026-08-30

[관측 가능성](reference/integrations.md#observability)의 테스트 케이스 관측이 이제 테스트 케이스가 실패하거나 중단된 이유를 더 자세히 제공합니다 ([issue #3845](https://github.com/HypothesisWorks/hypothesis/issues/3845)). `metadata`에 새로운 `status_reason_location` 키가 포함됩니다. 이는 알려진 경우 `status_reason`에 대한 `filename:lineno` 위치로, 예를 들어 실패한 [`assume()`](reference/api.md#hypothesis.assume "hypothesis.assume") 호출의 위치, 마지막으로 뽑힌 값을 조건 함수가 거부한 [`.filter()`](reference/strategies.md#hypothesis.strategies.SearchStrategy.filter "hypothesis.strategies.SearchStrategy.filter") 호출의 위치, 또는 실패하는 테스트의 예외 위치입니다.

허용된 최대 크기를 초과한 테스트 케이스도 이제 비어 있지 않은 `status_reason`을 보고합니다.

### 6.166.0 - 2026-08-29

[`Phase.explain`](reference/api.md#hypothesis.Phase.explain "hypothesis.Phase.explain") 단계가 이제 [`data()`](reference/strategies.md#hypothesis.strategies.data "hypothesis.strategies.data")의 대화형 추출도 변화시키며, [`@given`](reference/api.md#hypothesis.given "hypothesis.given") 인수와 마찬가지로 자유롭게 바뀔 수 있는 각 `Draw n: ...` 줄에 `# or any other generated value` 주석을 답니다 ([issue #4403](https://github.com/HypothesisWorks/hypothesis/issues/4403)).

이 릴리스는 또한 explain 단계의 두 가지 버그를 수정합니다. 가능한 입력 집합이 완전히 열거되는 바로 그 시점에 발견된 실패하는 테스트 케이스가 [`Phase.shrink`](reference/api.md#hypothesis.Phase.shrink "hypothesis.Phase.shrink") 및 [`Phase.explain`](reference/api.md#hypothesis.Phase.explain "hypothesis.Phase.explain") 단계를 실행하지 않고 보고되었으며, 실패하는 예제가 주석이 없는 부분으로 끝나면 explain 단계가 주석이 달린 부분들을 함께 변화시킬 수 있다는 것을 보고하지 못할 수 있었습니다.

### 6.165.11 - 2026-08-29

이 패치는 `MAX_PRECISE_INTEGER`를 넘는 부동소수점 정밀도 손실을 방지할 때 `node2.type` 대신 `node1.type`을 잘못 검사하던 `redistribute_numeric_pairs` 축소 패스를 수정합니다.

### 6.165.10 - 2026-08-16

이 패치는 여러 [`from_regex()`](reference/strategies.md#hypothesis.strategies.from_regex "hypothesis.strategies.from_regex") 버그를 수정합니다 ([issue #4857](https://github.com/HypothesisWorks/hypothesis/issues/4857), [issue #4858](https://github.com/HypothesisWorks/hypothesis/issues/4858), [issue #4859](https://github.com/HypothesisWorks/hypothesis/issues/4859)).

- `[\W_]`처럼 부정 범주를 다른 구성원과 결합하는 문자 클래스가 이제 문자를 잘못 제외하는 대신 구성원의 합집합과 일치합니다.
- [`re.ASCII`](../python/library/re.md#re.ASCII "(in Python v3.15)") 플래그로 컴파일된 패턴이 이제 올바르게 처리됩니다. `\D` 같은 반전 범주는 비ASCII 문자를 포함하여 해당 ascii 범주의 여집합과 일치하고, 문자 클래스의 명시적 문자와 범위는 ascii로 제한되지 않으며, [`re.IGNORECASE`](../python/library/re.md#re.IGNORECASE "(in Python v3.15)")에서는 ascii 문자만 대소문자 변환됩니다.
- `st.from_regex(r"a*b*", alphabet="a")`의 `b*`처럼 `alphabet`으로 생성할 수 없지만 0번 반복될 수 있는 하위 패턴이 더 이상 오류를 발생시키지 않습니다.

### 6.165.9 - 2026-08-15

이 패치는 `st.integers() | st.nothing()`처럼 하나의 실제 전략으로 단순화할 수 있는 경우 [`one_of()`](reference/strategies.md#hypothesis.strategies.one_of "hypothesis.strategies.one_of")의 성능을 개선합니다.

### 6.165.8 - 2026-08-14

이 패치는 `st.from_regex(r"\d", alphabet="abc")`처럼 전달된 패턴과 알파벳이 호환되지 않는 일부 [`from_regex()`](reference/strategies.md#hypothesis.strategies.from_regex "hypothesis.strategies.from_regex") 사례에 더 나은 오류 메시지를 제공합니다.

이 수정을 제공한 Dmitry Dygalo님께 감사드립니다!

### 6.165.7 - 2026-08-14

이 릴리스는 Python 3.15에 대한 지원을 추가합니다. [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")이 이제 새로운 `sentinel` 내장 객체를 해석할 수 있습니다.

### 6.165.6 - 2026-08-14

이제 Windows arm64와 Linux ppc64le용 abi3 휠을 배포합니다(manylinux + musllinux; [issue #4852](https://github.com/HypothesisWorks/hypothesis/issues/4852)).

### 6.165.5 - 2026-08-12

이 릴리스는 [버전 6.159.0](#v6-159-0)의 용어 변경을 이어 가며, 더 많은 내부 문구와 이름을 “example”에서 “test case”로 업데이트합니다.

### 6.165.4 - 2026-08-12

이 릴리스는 [`hypothesis.target()`](reference/api.md#hypothesis.target "hypothesis.target")의 점수를 최적화하는 [`Phase.target`](reference/api.md#hypothesis.Phase.target "hypothesis.Phase.target") 단계를 언제 실행할지에 대한 휴리스틱을 개선합니다. [`max_examples`](reference/api.md#hypothesis.settings.max_examples "hypothesis.settings.max_examples")가 1000 미만이면 동작이 바뀌지 않습니다. 더 큰 예산에서는 실행 중간에 최적화 패스를 한 번만 실행하는 대신, 이제 훨씬 일찍 최적화를 시작하고 점수가 계속 개선되는 한 생성과 최적화를 번갈아 수행합니다. 큰 예산으로 [`target()`](reference/api.md#hypothesis.target "hypothesis.target")을 사용하는 탐색적 검색은 이제 예산을 훨씬 더 잘 활용할 것입니다 ([issue #3176](https://github.com/HypothesisWorks/hypothesis/issues/3176)).

### 6.165.3 - 2026-08-11

이 패치는 음의 부동소수점 수를 생성할 수 있도록 `BytestringProvider.draw_float`를 수정합니다. 이전에는 65비트 부동소수점 인덱스 형식에 대해 64비트만 뽑았기 때문에, 부호 비트가 항상 0이고 음의 부동소수점 수가 전혀 생성될 수 없었습니다.

### 6.165.2 - 2026-08-05

이 릴리스는 최근의 축소 개선을 훨씬 더 많은 전략으로 확장합니다. `wide_strategy | specific_strategy` 같은 유니언에서, 관련 전략이 [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from"), [`lists()`](reference/strategies.md#hypothesis.strategies.lists "hypothesis.strategies.lists"), [`tuples()`](reference/strategies.md#hypothesis.strategies.tuples "hypothesis.strategies.tuples"), [`dictionaries()`](reference/strategies.md#hypothesis.strategies.dictionaries "hypothesis.strategies.dictionaries") 및 [`fixed_dictionaries()`](reference/strategies.md#hypothesis.strategies.fixed_dictionaries "hypothesis.strategies.fixed_dictionaries"), dataclass의 [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds"), [`permutations()`](reference/strategies.md#hypothesis.strategies.permutations "hypothesis.strategies.permutations"), [`dates()`](reference/strategies.md#hypothesis.strategies.dates "hypothesis.strategies.dates") 계열 전략, 그리고 이들의 필터링, 지연 또는 재귀 조합을 포함하는 경우, 구체적인 분기가 생성한 값을 이제 더 넓은 분기가 생성한 것처럼 다시 인코딩하고 축소할 수 있습니다.

### 6.165.1 - 2026-08-04

이 릴리스는 `st.text() | some_more_complicated_strategy` 같은 전략의 축소를 개선합니다. 더 구체적인 전략이 생성한 값을 이제 더 넓은 전략이 생성한 것처럼 축소할 수 있습니다. ([`just()`](reference/strategies.md#hypothesis.strategies.just "hypothesis.strategies.just")의 값은 예외입니다. 이를 생성할 때는 다시 인코딩할 수 있는 선택을 하지 않기 때문입니다.)

### 6.165.0 - 2026-08-02

[`characters()`](reference/strategies.md#hypothesis.strategies.characters "hypothesis.strategies.characters")가 이제 `codec` 인수가 인코딩은 성공하지만 같은 문자로 디코딩되지 않는 문자의 생성을 허용하면 새로운 [`NonRoundTrippableCharactersWarning`](reference/api.md#hypothesis.errors.NonRoundTrippableCharactersWarning "hypothesis.errors.NonRoundTrippableCharactersWarning")을 발생시킵니다. 예를 들어 `shift_jis`에서는 엔 기호가 백슬래시가 됩니다. 이런 문자가 포함된 문자열은 왕복 변환되지 않기 때문입니다 ([issue #4813](https://github.com/HypothesisWorks/hypothesis/issues/4813)). 경고 없이 생성하려면 해당 문자를 각각 `include_characters`에 전달하고, 왕복 변환되는 문자만 생성하려면 `exclude_characters`에 전달하세요.

### 6.164.0 - 2026-07-30

[`functions()`](reference/strategies.md#hypothesis.strategies.functions "hypothesis.strategies.functions")가 이제 `like=` 인수와 같은 종류의 함수를 생성하므로, 일반 함수뿐 아니라 비동기 함수, 제너레이터 함수, 비동기 제너레이터 함수도 모방할 수 있습니다 ([issue #4149](https://github.com/HypothesisWorks/hypothesis/issues/4149)). `pure=True`는 일반 함수에서만 지원됩니다.

생성된 제너레이터 함수는 `returns`에서 뽑은 값의 리스트를 산출하며, `Iterator[int]` 또는 `AsyncIterator[int]` 반환 타입 어노테이션에서 예를 들어 `returns=integers()`를 추론합니다. 생성된 비동기 함수는 Trio 스타일의 체크포인트 의미 체계를 따릅니다.

### 6.163.1 - 2026-07-30

이제 CI 작업 전체의 커버리지 데이터를 결합하므로 ([issue #4261](https://github.com/HypothesisWorks/hypothesis/issues/4261)), 이 패치는 더 이상 필요하지 않은 약 백 개의 `# pragma: no cover` 주석을 제거하고 이전에 제외되었던 여러 파일로 100% 커버리지 요구 사항을 확대합니다.

`explain` 단계가 더 이상 표준 라이브러리 내부의 줄을 보고하지 않습니다. 이런 줄은 가끔 설명에 포함되어 오해를 일으켰습니다.

[버전 6.131.1](#v6-131-1)에서 도입된 상수 수집 기능이 이제 `3.5j` 같은 복소수 리터럴의 float 성분도 수집합니다.

### 6.163.0 - 2026-07-28

[`from_regex()`](reference/strategies.md#hypothesis.strategies.from_regex "hypothesis.strategies.from_regex")의 `alphabet=` 인수가 이제 문자의 튜플이나 리스트처럼 길이가 1인 문자열의 모든 컬렉션을 받습니다 ([issue #4829](https://github.com/HypothesisWorks/hypothesis/issues/4829)). 이는 [`text()`](reference/strategies.md#hypothesis.strategies.text "hypothesis.strategies.text")의 기존 동작과 일치합니다.

### 6.162.0 - 2026-07-28

이 릴리스는 [hypothesis.extra.pandas](reference/strategies.md#hypothesis-pandas)에서 시간대 인식 datetime을 생성하는 지원을 추가합니다. 이제 `"datetime64[ns, UTC]"` 같은 [`DatetimeTZDtype`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeTZDtype.html)을 [`series()`](reference/strategies.md#hypothesis.extra.pandas.series "hypothesis.extra.pandas.series"), [`indexes()`](reference/strategies.md#hypothesis.extra.pandas.indexes "hypothesis.extra.pandas.indexes"), [`column()`](reference/strategies.md#hypothesis.extra.pandas.column "hypothesis.extra.pandas.column")의 `dtype`으로 전달할 수 있으며, 모든 값이 그 하나의 시간대를 공유합니다. datetime 해상도는 dtype에서 가져오므로 예를 들어 `"datetime64[us, UTC]"` 열도 생성할 수 있습니다. UTC 및 기타 고정 오프셋 시간대의 경우 생성된 값은 해당 해상도에서 표현할 수 있는 전체 범위를 포괄하며, 더 거친 단위에서는 대략 1677-2262인 `datetime64[ns]` 범위보다 훨씬 넓습니다 ([issue #4020](https://github.com/HypothesisWorks/hypothesis/issues/4020)).

시간대 인식 생성에는 pandas >= 2.1이 필요합니다. `NaT`를 제외하는 요소 전략을 전달하지 않는 한 생성된 값에는 이 값이 포함됩니다.

### 6.161.8 - 2026-07-27

이 패치는 불필요한 `# pragma: no cover` 주석을 제거합니다. 사용자에게 보이는 변경은 없습니다.

### 6.161.7 - 2026-07-27

이 패치는 임시(provisional) [`domains()`](reference/strategies.md#hypothesis.provisional.domains "hypothesis.provisional.domains") 전략이 사용하는, 저장소에 포함된 [최상위 도메인 목록](https://www.iana.org/domains/root/db)을 업데이트합니다.

### 6.161.6 - 2026-07-27

이 패치는 [`functions()`](reference/strategies.md#hypothesis.strategies.functions "hypothesis.strategies.functions")가 생성한 함수의 표시를 개선합니다. `returns=` 전략이 하나의 값만 생성할 수 있으면, 함수에 대한 각 호출을 따로 표시하는 대신 이제 `f=lambda x: 3` 같은 상수 람다로 표시됩니다.

또한 실패하는 예제의 인수 등 몇 군데 더 많은 곳에서, `_repr_pretty_()` 메서드를 정의하는 객체의 해당 메서드를 반영합니다.

### 6.161.5 - 2026-07-25

이 패치는 람다가 우연히 같은 인수를 받는 관련 없는 람다의 정의로 표시될 수 있던 버그를 수정합니다. 예를 들어 실패하는 예제에 표시되는, [`functions()`](reference/strategies.md#hypothesis.strategies.functions "hypothesis.strategies.functions")가 생성한 함수에서 이런 일이 발생할 수 있었습니다.

### 6.161.4 - 2026-07-25

이제 manylinux와 musllinux 모두에 대해 Linux armv7l용 abi3 휠을 배포합니다 ([issue #4818](https://github.com/HypothesisWorks/hypothesis/issues/4818)).

### 6.161.3 - 2026-07-25

이 패치는 내부 `@proxies` 데코레이터를 개선하여 이제 데코레이트된 함수의 종류를 보존하도록 합니다. 비동기 함수, 제너레이터 함수, 비동기 제너레이터 함수의 프록시는 그 자체로 같은 종류의 함수입니다. 이는 앞으로의 [`functions()`](reference/strategies.md#hypothesis.strategies.functions "hypothesis.strategies.functions") 지원을 준비하기 위한 것입니다 ([issue #4149](https://github.com/HypothesisWorks/hypothesis/issues/4149)).

### 6.161.2 - 2026-07-24

이제 manylinux와 musllinux 모두에 대해 Linux riscv64용 abi3 휠을 배포합니다 ([issue #4815](https://github.com/HypothesisWorks/hypothesis/issues/4815)).

### 6.161.1 - 2026-07-23

[`from_lark()`](reference/strategies.md#hypothesis.extra.lark.from_lark "hypothesis.extra.lark.from_lark")가 원래 생성 대상인 터미널과 다르게 문법의 렉서가 토큰화하는, 따라서 파싱에 실패하는 문자열을 생성할 수 있었습니다. 예를 들어 Lark의 내장 `ESCAPED_STRING` 터미널에 대한 `'"""'`가 그렇습니다 ([issue #4325](https://github.com/HypothesisWorks/hypothesis/issues/4325)). 터미널 전략이 이제 렉서가 전체를 일치시키는 문자열만 생성합니다.

### 6.161.0 - 2026-07-23

[`note()`](reference/api.md#hypothesis.note "hypothesis.note")로 기록한 값이 이제 [관측성](reference/integrations.md#observability) 보고서에 포함됩니다. 각 테스트 케이스 관측의 `metadata.notes` 키 아래에 순서가 있는 문자열 리스트로 들어갑니다. 이전에는 note가 터미널에서 [최소 실패 테스트 케이스](glossary.md#term-minimal-failing-test-case)에 대해서만(또는 [`Verbosity.verbose`](reference/api.md#hypothesis.Verbosity.verbose "hypothesis.Verbosity.verbose")에서는 모든 테스트 케이스에 대해) 표시되었고, 관측에는 전혀 나타나지 않았습니다.

### 6.160.0 - 2026-07-22

[`Bundle`](reference/api.md#hypothesis.stateful.Bundle "hypothesis.stateful.Bundle")이 이제 효율적인 [`.filter()`](reference/strategies.md#hypothesis.strategies.SearchStrategy.filter "hypothesis.strategies.SearchStrategy.filter") 및 [`.map()`](reference/strategies.md#hypothesis.strategies.SearchStrategy.map "hypothesis.strategies.SearchStrategy.map") 메서드를 지원하며, 이들은 어느 순서로든 [`consumes()`](reference/api.md#hypothesis.stateful.consumes "hypothesis.stateful.consumes")와 조합할 수 있습니다 ([issue #3944](https://github.com/HypothesisWorks/hypothesis/issues/3944)). 이전에는 `consumes(bundle).filter(fn)`이 재시도 중에 거부된 값을 번들에서 제거할 수 있었고, `consumes(bundle.filter(fn))`은 타입 오류였습니다. 이제 필터링된 추출은 현재 조건에 맞는 값 중에서 선택하고 실제로 뽑힌 값만 소비합니다.

[pull request #4084](https://github.com/HypothesisWorks/hypothesis/pull/4084)에서 이 기능을 처음 구현한 Reagan Lee님께 감사드립니다!

### 6.159.0 - 2026-07-22

Hypothesis는 전통적으로 테스트 함수의 단일 실행을 “예제(example)”라고 불러 왔습니다. 그러나 최근 몇 년간은 단일 실행을 대신 “테스트 케이스(test case)”라고 부르는 경향이 있었으며, 우리는 이것이 더 정확하고 의미가 덜 중복되는 용어라고 생각합니다.

이 릴리스는 “테스트 케이스(test case)” 용어를 사용하도록 사용자용 문서, 로그 메시지, 오류 메시지를 업데이트합니다. 그 결과 Hypothesis의 원시 문자열을 담는 일부 [관측 가능성](reference/integrations.md#observability) 필드의 형식이 바뀔 수 있습니다.

의도적으로 코드 API는 변경하지 않았으므로 호환성을 깨는 변경이 아닙니다. 특히 [`settings.max_examples`](reference/api.md#hypothesis.settings.max_examples "hypothesis.settings.max_examples")는 변경되지 않았습니다.

### 6.158.1 - 2026-07-21

이 패치는 [`times()`](reference/strategies.md#hypothesis.strategies.times "hypothesis.strategies.times")와 [`datetimes()`](reference/strategies.md#hypothesis.strategies.datetimes "hypothesis.strategies.datetimes")에 대한 필터 재작성을 구현합니다. `.filter(partial(operator.ge, bound))` 같은 단순 비교 필터는 [`dates()`](reference/strategies.md#hypothesis.strategies.dates "hypothesis.strategies.dates")가 이미 그랬던 것처럼 효율적인 경계로 재작성됩니다. 여기에는 `Annotated[datetime, Gt(...)]` 같은 [annotated-types](https://pypi.org/project/annotated-types/) 경계에서 추론된 전략도 포함되며, 모순되는 필터는 이제 상태 검사에 실패하는 대신 빈 전략이 됩니다.

### 6.158.0 - 2026-07-21

[`datetimes()`](reference/strategies.md#hypothesis.strategies.datetimes "hypothesis.strategies.datetimes")가 이제 시간대 인식 `min_value` 및 `max_value` 경계를 받으며, 이는 시간상의 특정 순간으로 취급됩니다. 이 경우 `timezones`의 기본값은 [`timezones()`](reference/strategies.md#hypothesis.strategies.timezones "hypothesis.strategies.timezones")이고, 생성되는 각 datetime은 두 순간 사이에 있습니다. 시간대 인식 경계와 naive 경계를 하나씩 전달하면 오류입니다.

[annotated-types](https://pypi.org/project/annotated-types/)가 임포트되어 있으면 이 전략의 오버로드된 타입 힌트가 이제 `Timezone` 메타데이터를 사용하여 naive datetime과 시간대 인식 datetime을 구분합니다.

### 6.157.2 - 2026-07-20

이 패치는 일부 내부 float 헬퍼를 이식하여 Hypothesis 내부를 rust로 마이그레이션하는 작업을 이어 갑니다 ([issue #4740](https://github.com/HypothesisWorks/hypothesis/issues/4740)). 사용자에게 보이는 변경은 없을 것입니다. 동작의 변화를 발견하면 이슈를 열어 주세요.

### 6.157.1 - 2026-07-20

[`Phase.explain`](reference/api.md#hypothesis.Phase.explain "hypothesis.Phase.explain")이 실패하는 예제의 어떤 부분이 달라질 수 있는지 추적하는 방식을 내부적으로 리팩터링했으며, 사용자에게 보이는 변경은 없습니다.

### 6.157.0 - 2026-07-19

[`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")이 이제 [`datetime`](../python/library/datetime.md#datetime.datetime "(in Python v3.15)")과 [`time`](../python/library/datetime.md#datetime.time "(in Python v3.15)")에 대한 [annotated-types](https://pypi.org/project/annotated-types/) `Timezone` 제약 조건을 지원하고, Python 3.12+의 네이티브 형태뿐 아니라 [typing-extensions](https://pypi.org/project/typing-extensions/)의 `TypeAliasType` 백포트도 해석하며, `annotated_types.LowerCase` 같은 제네릭 별칭을 `Annotated` 메타데이터로 잘못 전달하면 서브스크립트를 적용하도록 제안합니다.

### 6.156.9 - 2026-07-19

이 릴리스는 [`data()`](reference/strategies.md#hypothesis.strategies.data "hypothesis.strategies.data")가 생성한 인수를 `data(...)`로 표시하여 심볼릭 백엔드에서의 관측성 출력을 개선합니다.

이 수정을 제공한 zhangli091011님께 감사드립니다!

### 6.156.8 - 2026-07-19

이 패치는 [hypothesis-crosshair](https://pypi.org/project/hypothesis-crosshair/) 같은 심볼릭 실행 백엔드에서, [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from")의 [`sets()`](reference/strategies.md#hypothesis.strategies.sets "hypothesis.strategies.sets")처럼 고정된 요소 풀에서 뽑는 고유 컬렉션의 성능을 개선합니다.

### 6.156.7 - 2026-07-18

이 패치는 [`consumes()`](reference/api.md#hypothesis.stateful.consumes "hypothesis.stateful.consumes") 번들에 `.flatmap()`을 호출하면 오류가 발생하던 버그를 수정합니다 ([issue #4427](https://github.com/HypothesisWorks/hypothesis/issues/4427)).

### 6.156.6 - 2026-07-10

이 패치는 `Authorization` 헤더의 충돌로 [`GitHubArtifactDatabase`](reference/api.md#hypothesis.database.GitHubArtifactDatabase "hypothesis.database.GitHubArtifactDatabase")가 아티팩트를 다운로드하지 못하던 문제를 수정합니다.

### 6.156.5 - 2026-07-10

이제 32비트 linux와 32비트 windows용 abi3 휠을 배포합니다.

### 6.156.4 - 2026-07-08

버전별 휠에 더해, 이제 3.10 안정 ABI를 대상으로 빌드된 `abi3` 휠도 배포합니다.

### 6.156.3 - 2026-07-08

[v6.156.0](https://hypothesis.readthedocs.io/en/latest/changelog/changelog.html.html#v6-156-0)부터 PyPI에 소스 배포판을 업로드하지 않던 문제를 수정합니다.

### 6.156.2 - 2026-07-07

이 패치는 zip 파일에 명시적인 디렉터리 항목이 없는 아티팩트를 읽을 때 [`GitHubArtifactDatabase`](reference/api.md#hypothesis.database.GitHubArtifactDatabase "hypothesis.database.GitHubArtifactDatabase")에서 발생하던 `KeyError`를 수정합니다. `actions/upload-artifact`가 생성한 zip이 이에 해당합니다.

### 6.156.1 - 2026-07-03

이 패치는 [v6.156.0](https://hypothesis.readthedocs.io/en/latest/changelog/changelog.html.html#v6-156-0)의 빌드 파이프라인을 수정하여 휠이 실제로 배포되도록 합니다.

### 6.156.0 - 2026-07-01

이 릴리스는 Hypothesis 내부를 Python에서 Rust로 마이그레이션하는 작업의 시작입니다 ([issue #4740](https://github.com/HypothesisWorks/hypothesis/issues/4740)).

첫 단계로 이 릴리스는 단순한 내부 헬퍼 하나를 Rust로 마이그레이션합니다. 이 릴리스부터 Hypothesis를 (네이티브 휠에서 설치하지 않고) 소스에서 빌드하려면 rust 툴체인이 필요합니다.

Hypothesis는 이제 매우 다양한 네이티브 휠을 PyPI에 배포합니다.

Python 버전: 3.10, 3.11, 3.12, 3.13, 3.14, 3.14t, 그리고 (musllinux 제외) PyPy 3.11 플랫폼: Linux x86_64/aarch64 manylinux/musllinux, macOS x86_64/arm64, Windows x64.

추가로 Python 3.13용 Pyodide(wasm32-unknown-emscripten) 휠도 배포합니다([자세한 내용](https://blog.pyodide.org/posts/314-release/)).

여기에 언급되지 않은 플랫폼용 네이티브 휠을 Hypothesis가 제공하기를 원하면 이슈를 열어 주세요.

### 6.155.7 - 2026-06-21

이 패치는 드문 경우 동일한 전략 인스턴스를 동시에 사용하면 오류가 발생할 수 있던 스레드 안전성 버그를 수정합니다. ([issue #4475](https://github.com/HypothesisWorks/hypothesis/issues/4475)).

### 6.155.6 - 2026-06-19

이 패치는 일부 내부 `%` 스타일 문자열 포매팅을 f-string으로 대체합니다. 사용자에게 보이는 변경은 없습니다.

### 6.155.5 - 2026-06-18

[`dates()`](reference/strategies.md#hypothesis.strategies.dates "hypothesis.strategies.dates")가 이제 `min_value` 또는 `max_value`로 [`datetime`](../python/library/datetime.md#datetime.datetime "(in Python v3.15)")이 전달되면 `InvalidArgument`를 발생시킵니다. `datetime`은 [`date`](../python/library/datetime.md#datetime.date "(in Python v3.15)")의 서브클래스이므로, 이전에는 이러한 경계가 허용된 뒤 예제를 생성하는 동안 혼란스러운 `TypeError`로 실패했습니다.

### 6.155.4 - 2026-06-18

이 패치는 [`dates()`](reference/strategies.md#hypothesis.strategies.dates "hypothesis.strategies.dates") 필터가 재작성될 때마다 실행되던 불필요한 `print()`를 제거합니다.

### 6.155.3 - 2026-06-16

[hypothesis-crosshair](https://pypi.org/project/hypothesis-crosshair/) 같은 대체 백엔드를 사용할 때, 백엔드가 *테스트 본문이 실행되기 전에* `BackendCannotProceed`로 중단한 반복에 대해 Hypothesis가 더 이상 `test_case` 관측을 내보내지 않습니다. 이전에는 예를 들어 crosshair 백엔드가 탐색 경로를 모두 소진했을 때, 엔진이 이미 그 반복을 완전히 폐기하는데도 이런 반복이 추출이 없고 표현이 비어 있는 허위 `passed` 관측으로 나타날 수 있었습니다.

### 6.155.2 - 2026-06-05

이 패치는 내부 날짜 및 시간 추출 헬퍼가 뽑은 값에 따라 분기하는 대신 단순한 산술 연산을 사용하도록 다시 작성합니다. 생성되는 분포는 변하지 않지만, [`dates()`](reference/strategies.md#hypothesis.strategies.dates "hypothesis.strategies.dates"), [`datetimes()`](reference/strategies.md#hypothesis.strategies.datetimes "hypothesis.strategies.datetimes"), [`times()`](reference/strategies.md#hypothesis.strategies.times "hypothesis.strategies.times")가 이제 [crosshair-tool](https://pypi.org/project/crosshair-tool/) 같은 심볼릭 실행 백엔드에서 훨씬 더 효율적입니다. 이런 백엔드는 이제 후보를 열거하는 대신 특정 날짜를 직접 풀어낼 수 있습니다 ([issue #4759](https://github.com/HypothesisWorks/hypothesis/issues/4759)).

### 6.155.1 - 2026-05-29

큰 부동소수점 수, 문자열, 바이트 문자열의 축소가 이제 일부 경우에 훨씬 빨라졌습니다 ([issue #4006](https://github.com/HypothesisWorks/hypothesis/issues/4006)).

### 6.155.0 - 2026-05-28

[`from_dtype()`](reference/strategies.md#hypothesis.extra.numpy.from_dtype "hypothesis.extra.numpy.from_dtype")이 이제 가변 너비 문자열 dtype인 [`numpy:numpy.dtypes.StringDType`](https://numpy.org/doc/stable/reference/generated/numpy.dtypes.StringDType.html)을 지원하며, [`text()`](reference/strategies.md#hypothesis.strategies.text "hypothesis.strategies.text")를 통해 임의의 문자열을 생성합니다 ([issue #4039](https://github.com/HypothesisWorks/hypothesis/issues/4039)).

또한 `np.dtypes.StringDType()` 같은 인스턴스가 필요한 곳에 `np.dtypes.StringDType` 같은 dtype *클래스*를 전달하면, 이전의 혼란스러운 메시지(또는 [`arrays()`](reference/strategies.md#hypothesis.extra.numpy.arrays "hypothesis.extra.numpy.arrays")에서 object dtype으로 조용히 강제 변환되던 동작) 대신 이제 명확한 오류가 발생합니다.

### 6.154.2 - 2026-05-28

이 패치는 [`fixed_dictionaries()`](reference/strategies.md#hypothesis.strategies.fixed_dictionaries "hypothesis.strategies.fixed_dictionaries")의 타입 어노테이션을 개선합니다. 이제 불변(invariant) `dict`를 요구하는 대신 [`Mapping`](../python/library/collections.abc.md#collections.abc.Mapping "(in Python v3.15)")을 받습니다. 값 타입이 공변이므로, 예를 들어 `dict[str, SearchStrategy[int] | SearchStrategy[str]]`로 어노테이션된 `mapping`처럼 전략이 이질적인 경우에도 타입 검사기가 이제 생성되는 타입을 추론할 수 있습니다 ([issue #4665](https://github.com/HypothesisWorks/hypothesis/issues/4665)).

`mapping`과 `optional` 인수는 이제 서로 다른 키 및 값 타입을 가질 수도 있으며, 추론된 결과에서 이들은 유니언으로 합쳐집니다.

### 6.154.1 - 2026-05-28

이 패치는 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")에서 재귀적 전방 참조([v6.152.11](https://hypothesis.readthedocs.io/en/latest/changelog/changelog.html.html#v6-152-11)에서 추가된 `A = list[Union["A", str]]` 등)를 해석할 때 지연 전략으로 폴백하기 전에 인터프리터의 재귀 한도에 도달할 때까지 재귀할 수 있던 버그를 수정합니다. 이는 주변 스택 깊이에 따라 달라졌으므로, 가끔 허위 `RecursionError`나 다른 불안정한 실패로 나타났습니다. 이제 지연 처리를 통해 순환을 즉시 끊으므로, 참조가 얼마나 깊이 중첩되었는지와 관계없이 해석에 작고 일정한 양의 스택만 사용합니다.

### 6.154.0 - 2026-05-28

[`fixed_dictionaries()`](reference/strategies.md#hypothesis.strategies.fixed_dictionaries "hypothesis.strategies.fixed_dictionaries")가 이제 항상 필수 키를 앞에 두는 대신 생성하는 딕셔너리의 반복 순서를 변화시켜, 키 순서에 민감한 코드의 버그를 찾는 데 도움을 줍니다 ([issue #3906](https://github.com/HypothesisWorks/hypothesis/issues/3906)). 안정적인 순서가 필요하면 `fixed_dictionaries(...).map(stable_sort_function)` 등을 사용하는 것이 좋습니다.

### 6.153.6 - 2026-05-27

`--hypothesis-show-statistics` 보고서가 이제 [`Phase.explain`](reference/api.md#hypothesis.Phase.explain "hypothesis.Phase.explain") 단계의 실행 시간과 테스트 케이스를 [`Phase.shrink`](reference/api.md#hypothesis.Phase.shrink "hypothesis.Phase.shrink") 단계에 포함하지 않고 별도로 집계합니다 ([issue #4179](https://github.com/HypothesisWorks/hypothesis/issues/4179)).

### 6.153.5 - 2026-05-27

이 패치는 서브클래스가 어노테이션에서 (직접 또는 형제 서브클래스를 통해) 기본 클래스를 다시 참조하는 추상 클래스 계층에 대한 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")의 성능을 극적으로 개선합니다. 이전에는 해석에 서브클래스 수의 세제곱에 비례하는 시간이 걸렸지만, 이제 각 타입을 한 번만 해석합니다 ([issue #4729](https://github.com/HypothesisWorks/hypothesis/issues/4729)).

### 6.153.4 - 2026-05-27

이 패치는 [fuzz_one_input](reference/api.md#fuzz-one-input)이 실패의 `interesting_origin`을 추적하지 않던 버그를 수정합니다 ([issue #4420](https://github.com/HypothesisWorks/hypothesis/issues/4420)). 그 결과 서로 다른 실패 각각의 가장 작은 예제가 아니라 가장 작은 실패 하나만 데이터베이스에 저장했으며, [관측성](reference/integrations.md#observability) 보고서에서 `interesting_origin`이 누락되었습니다.

### 6.153.3 - 2026-05-27

이 패치는 `places` 인수를 사용하는 [`decimals()`](reference/strategies.md#hypothesis.strategies.decimals "hypothesis.strategies.decimals")에서 `min_value`와 `max_value` 경계의 소수 자릿수가 `places`보다 많을 때 해당 경계를 벗어난 값을 생성할 수 있던 버그를 수정합니다 ([issue #4651](https://github.com/HypothesisWorks/hypothesis/issues/4651)).

### 6.153.2 - 2026-05-27

이 패치는 규칙이 많은 상태 머신에 대한 [상태 기반 테스트](reference/api.md#stateful)의 성능을 개선합니다 ([issue #4465](https://github.com/HypothesisWorks/hypothesis/issues/4465)).

### 6.153.1 - 2026-05-27

이 패치는 파일 하나의 끝에 줄바꿈이 없을 때 잘못된 git 패치 파일을 내보내던 버그를 수정합니다 ([issue #4744](https://github.com/HypothesisWorks/hypothesis/issues/4744)).

### 6.153.0 - 2026-05-26

[`event()`](reference/api.md#hypothesis.event "hypothesis.event")의 `payload`가 이제 [`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)")를 받는 것으로 타입이 지정되어, 문자열로 변환할 수 있는 모든 객체를 받는 런타임 동작과 일치합니다.

### 6.152.12 - 2026-05-26

Hypothesis가 데이터 생성이 불안정하다는 것을 감지하고 [`FlakyStrategyDefinition`](reference/api.md#hypothesis.errors.FlakyStrategyDefinition "hypothesis.errors.FlakyStrategyDefinition")을 발생시킬 때, 이제 오류 메시지가 생성이 일관되지 않다는 사실만 보고하는 대신 다른 선택 타입, 다른 제약 조건, 더 많거나 적은 데이터 추출처럼 두 실행 간에 *무엇이* 달랐는지와 뽑고 있던 전략의 스택을 설명합니다. 상태 기반 테스트에서는 오류에 이르기까지의 단계도 보고합니다.

이 개선을 제공한 Ian Hunt-Isaak님께 감사드립니다!

### 6.152.11 - 2026-05-26

이 패치는 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")에서 전방 참조를 해석하는 지원을 추가합니다 ([issue #4542](https://github.com/HypothesisWorks/hypothesis/issues/4542)).

```python
# this now works
A = list[Union["A", str]]
st.from_type(A).example()

# this also now works
s = st.from_type(list["B"])

@dataclass
class B:
    v: int

s.example()
```

이전에는 이런 코드가 오류를 발생시켰습니다. 이제 Hypothesis는 호출자의 네임스페이스에서 전방 참조를 조회하여 자동으로 해석합니다.

### 6.152.10 - 2026-05-25

이 패치는 소스 코드 디렉터리의 이름을 `hypothesis-python`에서 `hypothesis`로 변경하고, git 태그의 표준 체계를 `hypothesis-python-X.Y.Z`에서 `vX.Y.Z`로 변경합니다.

새로운 `vX.Y.Z` 체계로 기존 git 태그를 소급하여 채워 넣었습니다. git 태그 체계에 의존하는 배포판이나 빌드 스크립트는 새 체계로 업데이트해야 합니다.

### 6.152.9 - 2026-05-19

이 릴리스는 정수 생성을 위한 내부 분포를 크게 개선합니다. 이 릴리스의 효과는 [`integers()`](reference/strategies.md#hypothesis.strategies.integers "hypothesis.strategies.integers")에서 가장 뚜렷하지만, 내부적으로 정수를 뽑는 다른 전략도 부수적으로 개선될 수 있습니다.

기존 정수 분포에는 두 가지 문제가 있었습니다. 첫째, 샘플링 방식을 전환하는 특정 값에서 들쭉날쭉한 불연속이 있었습니다. 둘째, 경계가 있는 범위와 없는 범위에 서로 다른 분포를 사용했기 때문에, `st.integers()`와 `st.integers(-2**64, 2**64)`가 의미상 비슷한데도 매우 다른 분포를 생성했습니다.

이제 `st.integers()`와 `st.integers(a, b)` 모두에 매끄러운 분포를 사용하며, 이로써 두 문제가 모두 해결됩니다. 특정 경우에 테스트 능력이 크게 향상될 것입니다.

이 릴리스에서 사용자가 알아차릴 수 있는 점은 더 많은 버그를 찾는다는 것뿐이어야 합니다! 예를 들어 더 느려지거나 일부 경우에 더 나쁜 분포를 생성하는 등 다른 방식으로 변화가 눈에 띄면 이슈를 열어 주세요.

### 6.152.8 - 2026-05-18

이 릴리스는 수명이 종료된 [Django](https://pypi.org/project/Django/) 4.2에 대한 지원을 중단합니다.

### 6.152.7 - 2026-05-13

이 패치는 [`typing.TypeGuard`](../python/library/typing.md#typing.TypeGuard "(in Python v3.15)")와 함께 작동하도록 [`.filter()`](reference/strategies.md#hypothesis.strategies.SearchStrategy.filter "hypothesis.strategies.SearchStrategy.filter")의 타입 힌트를 개선합니다. 예를 들면 다음과 같습니다.

```python
from typing import TypeGuard

from hypothesis import strategies as st

def is_str(x: object) -> TypeGuard[str]:
    return isinstance(x, str)

s = st.from_type(object).filter(is_str)

# previously: SearchStrategy[object]
# now: SearchStrategy[str]
reveal_type(s)
```

### 6.152.6 - 2026-05-11

이 패치는 문자열 선택의 개별 문자에 유니코드 분해(NFD/NFKD)와 대소문자 매핑 같은 자연스러운 텍스트 변환을 시도하는 축소 패스를 추가합니다. 예를 들어 `"À" != "À".lower()`와 관련된 실패가 이제 가끔 높은 코드 포인트의 악센트 형태에 머무르는 대신 `"A"`로 안정적으로 축소됩니다 ([issue #4725](https://github.com/HypothesisWorks/hypothesis/issues/4725)).

### 6.152.5 - 2026-05-10

이 패치는 `assert n1 == n2` 같은 단순한 경우에 더 이상 오해의 소지가 있는 `# or any other generated value` 주석이 달리지 않도록 [`Phase.explain`](reference/api.md#hypothesis.Phase.explain "hypothesis.Phase.explain") 단계를 개선합니다 ([issue #4715](https://github.com/HypothesisWorks/hypothesis/issues/4715)). 이제 무작위 샘플링으로 폴백하기 전에 형태가 일치하는 다른 각 인수 슬라이스의 값을 빌려 오는 것도 시도합니다.

### 6.152.4 - 2026-04-27

이 패치는 [version 6.149.0](https://hypothesis.readthedocs.io/en/latest/changelog/changelog.html.html#v6-149-0)에서 도입된, 특정 전략에 대해 [`Phase.explain`](reference/api.md#hypothesis.Phase.explain "hypothesis.Phase.explain") 중에 드물게 발생하던 내부 오류를 수정합니다 ([issue #4708](https://github.com/HypothesisWorks/hypothesis/issues/4708)).

### 6.152.3 - 2026-04-26

`hypothesis-urandom` [백엔드](extensions.md#alternative-backends)가 이제 버퍼링을 비활성화한 상태로 `/dev/urandom`을 읽습니다. 이로써 Hypothesis의 무작위 결정을 변경하거나 읽기 위해 `/dev/urandom`을 후킹하는 사용자의 제어 능력이 향상됩니다.

### 6.152.2 - 2026-04-24

이 릴리스는 [version 6.151.11](https://hypothesis.readthedocs.io/en/latest/changelog/changelog.html.html#v6-151-11)의 변경을 바탕으로 생성된 값의 출력을 더욱 개선합니다.

주요 변경 사항:

- 값을 생성하는 복잡한 표현식을 출력하던 많은 경우에, 이제 해당 값의 repr(또는 이를 보기 좋게 출력한 버전)을 출력합니다.
- 또한 람다가 포함된 복잡한 표현식을 출력하던 일부 경우에, 이제 그 표현식을 더 읽기 쉬운 형태로 단순화할 수 있습니다.

### 6.152.1 - 2026-04-14

일부 내부 타입 힌트를 개선합니다.

### 6.152.0 - 2026-04-14

Hypothesis는 일반적으로 `.hypothesis` 디렉터리를 버전 관리에 체크인하지 않을 것을 권장합니다. 이에 따라 Hypothesis는 이제 `.hypothesis` 디렉터리에 `*`가 들어 있는 `.gitignore`를 자동으로 생성하여 git이 이를 추적하지 않도록 합니다.

`.hypothesis`를 git에 체크인하고 싶다면 `.gitignore` 파일을 제거하면 됩니다. `.hypothesis` 디렉터리 전체가 제거되지 않는 한 Hypothesis는 이 파일을 다시 생성하지 않습니다.

### 6.151.14 - 2026-04-13

이 패치는 `from_regex(..., alphabet=None)`이 허용되도록 [`from_regex()`](reference/strategies.md#hypothesis.strategies.from_regex "hypothesis.strategies.from_regex") 타입 어노테이션을 수정합니다.

이 패치는 또한 런타임에 가중치를 높일 상수 문자열 목록에 유니코드 줄바꿈과 태국어 결합 모음을 추가합니다.

### 6.151.13 - 2026-04-13

이 패치는 새롭게 불필요해진 일부 `# type: ignore` 주석을 제거합니다.

### 6.151.12 - 2026-04-08

이 릴리스는 변동의 가능한 원인에서 pytest 관련 [syrupy](https://pypi.org/project/syrupy/) 파일을 제외하여 [`Phase.explain`](reference/api.md#hypothesis.Phase.explain "hypothesis.Phase.explain") 출력을 개선합니다.

### 6.151.11 - 2026-04-05

이 패치는 복잡한 전략에서 생성된 원시 값의 출력을 개선하며, 특히 [`from_regex()`](reference/strategies.md#hypothesis.strategies.from_regex "hypothesis.strategies.from_regex")에서 효과적입니다. 이전에는 이런 값이 생성 방법을 나타내는 함수 호출로 출력되는 경우가 많았습니다. 이제 항상 리터럴 값으로 출력됩니다.

### 6.151.10 - 2026-03-29

축소가 5분 넘게 걸리면 Hypothesis가 이제 느린 축소 경고와 함께 `@seed` 데코레이터를 출력하므로 실패를 재현할 수 있습니다.

이 기여를 해 주신 Ian Hunt-Isaak님께 감사드립니다!

### 6.151.9 - 2026-02-16

사용하지 않는 오래된 코드를 일부 제거합니다.

### 6.151.8 - 2026-02-16

이 패치는 [`sys.modules`](../python/library/sys.md#sys.modules "(in Python v3.15)")에 [`SimpleNamespace`](../python/library/types.md#types.SimpleNamespace "(in Python v3.15)") 객체 같은 해시할 수 없는 값이 포함되어 있을 때 발생하던 충돌을 수정합니다 ([issue #4660](https://github.com/HypothesisWorks/hypothesis/issues/4660)).

### 6.151.7 - 2026-02-16

이 패치는 임시(provisional) [`domains()`](reference/strategies.md#hypothesis.provisional.domains "hypothesis.provisional.domains") 전략이 사용하는, 저장소에 포함된 [최상위 도메인 목록](https://www.iana.org/domains/root/db)을 업데이트합니다.

### 6.151.6 - 2026-02-11

이 패치는 주석과 문서에서 단어가 중복된 여러 오타를 수정합니다.

### 6.151.5 - 2026-02-03

이 패치는 pytest가 테스트를 수집할 때 pytest 플러그인이 [흥미로운 상수를 찾도록](#v6-131-1) 하여, 우연히 먼저 실행된 테스트 함수에 지연 시간이 임의로 귀속되는 것을 방지합니다 ([issue #4627](https://github.com/HypothesisWorks/hypothesis/issues/4627)).

### 6.151.4 - 2026-01-29

이 패치는 통과하는 테스트 케이스가 <1%라는 99% 신뢰도를 유지하면서, [version 6.151.3](https://hypothesis.readthedocs.io/en/latest/changelog/changelog.html.html#v6-151-3)에서 도입된 중지 임곗값의 계산 방식을 조정합니다.

### 6.151.3 - 2026-01-28

이 패치는 충족하는 데 오래 걸리는 `assume()` 호출에 대해 Hypothesis가 더 관대해지도록 합니다. 이전에는 Hypothesis가 `max_examples * 10`번 시도한 후 포기했지만, 이제는 통계 검정을 사용하여 통과할 예제가 <1%라고 99% 확신할 때만 중지합니다 ([issue #4623](https://github.com/HypothesisWorks/hypothesis/issues/4623)).

이 개선을 제공한 @ajdavis님께 감사드립니다!

### 6.151.2 - 2026-01-26

[black](https://pypi.org/project/black/)의 최신 버전으로 코드를 포매팅합니다.

### 6.151.1 - 2026-01-26

[대체 백엔드](extensions.md#alternative-backends)가 [`BackendCannotProceed`](reference/lowlevel.md#hypothesis.errors.BackendCannotProceed "hypothesis.errors.BackendCannotProceed")를 발생시킬 때의 테스트 케이스 내부 분류를 개선합니다.

### 6.151.0 - 2026-01-25

`hypothesis.extra.array_api`에서 인식하는 Array API 버전 목록에 2025.12를 추가합니다.

### 6.150.3 - 2026-01-23

[`integers()`](reference/strategies.md#hypothesis.strategies.integers "hypothesis.strategies.integers")를 사용할 때 Hypothesis가 이제 2의 거듭제곱을 더 자주 생성합니다.

### 6.150.2 - 2026-01-13

일부 내부 타입 힌트를 업데이트합니다.

### 6.150.1 - 2026-01-12

이 패치는 `extend=` 함수가 인수를 참조하지 않는 경우 [`recursive()`](reference/strategies.md#hypothesis.strategies.recursive "hypothesis.strategies.recursive")가 실패하던 버그를 수정합니다. 그렇지 않으면 전략이 실제로 재귀할 수 없기 때문에, 최근의 `min_leaves=` 기능은 인수를 참조한다고 가정하고 있었습니다. ([issue #4638](https://github.com/HypothesisWorks/hypothesis/issues/4638))

이제 기존 동작은 작동하지만 사용 중단된 상태이며, `min_leaves=`를 명시적으로 전달하면 오류입니다.

### 6.150.0 - 2026-01-06

이 릴리스는 생성된 재귀 구조가 지정된 수 이상의 리프 노드를 갖도록 보장하는 `min_leaves` 인수를 [`recursive()`](reference/strategies.md#hypothesis.strategies.recursive "hypothesis.strategies.recursive")에 추가합니다 ([issue #4205](https://github.com/HypothesisWorks/hypothesis/issues/4205)).

### 6.149.1 - 2026-01-05

내부 클래스에 타입 힌트를 추가합니다.

### 6.149.0 - 2026-01-05

이 릴리스는 explain 단계의 `# or any other generated value` 주석을 [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds"), [`tuples()`](reference/strategies.md#hypothesis.strategies.tuples "hypothesis.strategies.tuples"), [`fixed_dictionaries()`](reference/strategies.md#hypothesis.strategies.fixed_dictionaries "hypothesis.strategies.fixed_dictionaries") 내의 하위 인수로 확장합니다.

이전에는 이런 주석이 최상위 테스트 인수에만 나타났습니다. 이제 테스트 실패에 영향을 주지 않고 하위 인수가 자유롭게 바뀔 수 있다고 explain 단계가 판단하면 다음과 같은 주석이 표시됩니다:

```python
Falsifying example: test_foo(
    obj=MyClass(
        x=0,  # or any other generated value
        y=True,
    ),
    data=(
        '',  # or any other generated value
        42,
    ),
)
```

이로써 복잡한 입력 중 어느 부분이 실패를 재현하는 데 실제로 중요한지 더 쉽게 이해할 수 있습니다.

### 6.148.13 - 2026-01-05

내부 헬퍼를 정리합니다.

### 6.148.12 - 2026-01-04

이 패치는 Python 3.12+의 [**PEP 695**](https://peps.python.org/pep-0695/) `type` 문으로 만든 매개변수화된 타입 별칭을 올바르게 처리하도록 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")을 수정합니다. 예를 들어 `type A[T] = list[T]`인 경우 `st.from_type(A[int])`가 이제 `TypeError`를 발생시키는 대신 `lists(integers())`로 올바르게 해석됩니다 ([issue #4628](https://github.com/HypothesisWorks/hypothesis/issues/4628)).

### 6.148.11 - 2026-01-03

[대체 백엔드](extensions.md#alternative-backends)에서 다른 백엔드로 전환할 때 Hypothesis가 이제 [`Verbosity.verbose`](reference/api.md#hypothesis.Verbosity.verbose "hypothesis.Verbosity.verbose") 로그를 출력합니다.

### 6.148.10 - 2026-01-03

[numpy](https://pypi.org/project/numpy/) >= 2.4.0에 대한 [Ghostwriter](reference/integrations.md#ghostwriter) 출력을 수정합니다. 또한 (아직 릴리스되지 않은) [numpy](https://pypi.org/project/numpy/) 2.5.0 나이틀리에 대한 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type") 지원을 추가합니다.

### 6.148.9 - 2026-01-01

[`.example()`](reference/strategies.md#hypothesis.strategies.SearchStrategy.example "hypothesis.strategies.SearchStrategy.example")이 python 파일을 직접 실행할 때 더 이상 [`NonInteractiveExampleWarning`](reference/api.md#hypothesis.errors.NonInteractiveExampleWarning "hypothesis.errors.NonInteractiveExampleWarning")을 발생시키지 않습니다. 즉, 예를 들어 [`.example()`](reference/strategies.md#hypothesis.strategies.SearchStrategy.example "hypothesis.strategies.SearchStrategy.example")을 사용한 탐색 작업 중에 `python my_sandbox.py`를 실행해도 더 이상 경고가 발생하지 않습니다.

### 6.148.8 - 2025-12-23

Hypothesis가 가끔 생성하는 상수 문자열 목록에 `__dict__`와 `__proto__`를 추가합니다.

### 6.148.7 - 2025-12-05

여러 명시적 [`@example`](reference/api.md#hypothesis.example "hypothesis.example") 데코레이터가 같은 오류로 실패하면, Hypothesis가 이제 (shortlex 순서상) 가장 단순한 실패 예제만 표시하고 다른 예제가 몇 개나 더 실패했는지를 함께 알려 줍니다 ([issue #4520](https://github.com/HypothesisWorks/hypothesis/issues/4520)).

실패한 모든 예제를 보려면 [`Verbosity.verbose`](reference/api.md#hypothesis.Verbosity.verbose "hypothesis.Verbosity.verbose") 이상을 사용하세요.

### 6.148.6 - 2025-12-04

솔버 기반 [대체 백엔드](extensions.md#alternative-backends)의 심볼릭 값을 [`event()`](reference/api.md#hypothesis.event "hypothesis.event")에 유지하던 버그를 수정합니다.

### 6.148.5 - 2025-12-01

이 패치는 규칙의 전제 조건이 불안정할 때 [`FlakyStrategyDefinition`](reference/api.md#hypothesis.errors.FlakyStrategyDefinition "hypothesis.errors.FlakyStrategyDefinition")의 오류 메시지를 개선합니다 ([issue #4206](https://github.com/HypothesisWorks/hypothesis/issues/4206)).

### 6.148.4 - 2025-12-01

이 패치는 [`basic_indices()`](reference/strategies.md#hypothesis.extra.numpy.basic_indices "hypothesis.extra.numpy.basic_indices")의 타입 어노테이션을 개선합니다. 반환 타입이 이제 `allow_ellipsis`와 `allow_newaxis` 매개변수를 정확히 반영하며, 해당 인덱스 타입이 비활성화되면 유니언에서 `EllipsisType` 또는 `None`을 제외합니다 ([issue #4607](https://github.com/HypothesisWorks/hypothesis/issues/4607)).

또한 [`assume()`](reference/api.md#hypothesis.assume "hypothesis.assume")에 이제 오버로드된 타입 어노테이션이 있습니다. `assume(True)`는 `Literal[True]`를 반환하고, `assume(False)`와 `assume(None)`은 `NoReturn`을 반환합니다.

### 6.148.3 - 2025-11-27

일부 내부 코드를 정리합니다.

### 6.148.2 - 2025-11-18

[`fuzz_one_input()`](reference/api.md#hypothesis.core.HypothesisHandle.fuzz_one_input "hypothesis.core.HypothesisHandle.fuzz_one_input")을 문서화합니다.

### 6.148.1 - 2025-11-16

이 패치는 임시(provisional) [`domains()`](reference/strategies.md#hypothesis.provisional.domains "hypothesis.provisional.domains") 전략이 사용하는, 저장소에 포함된 [최상위 도메인 목록](https://www.iana.org/domains/root/db)을 업데이트합니다.

### 6.148.0 - 2025-11-15

[`@settings`](reference/api.md#hypothesis.settings "hypothesis.settings")로 데코레이트된 테스트 안에서 [`register_profile()`](reference/api.md#hypothesis.settings.register_profile "hypothesis.settings.register_profile")을 호출하는 것은 이제 사용 중단되었습니다. 새 프로필의 기준으로 어떤 설정이 사용되는지에 대한 혼동을 피하기 위해서입니다.

### 6.147.0 - 2025-11-06

이 릴리스는 9년 전에 개발이 중단되었고 Python 3.10 이상을 지원하지 않는 [nose](https://pypi.org/project/nose/)에 대한 지원을 중단합니다.

Hypothesis는 [nose2](https://pypi.org/project/nose2/)를 계속 지원합니다. CI에서 `nose2`를 테스트하지는 않지만, 보고되는 버그는 수정할 것입니다.

### 6.146.0 - 2025-11-05

[`@settings`](reference/api.md#hypothesis.settings "hypothesis.settings")가 이제 [`settings.verbosity`](reference/api.md#hypothesis.settings.verbosity "hypothesis.settings.verbosity"), [`settings.phases`](reference/api.md#hypothesis.settings.phases "hypothesis.settings.phases"), [`settings.suppress_health_check`](reference/api.md#hypothesis.settings.suppress_health_check "hypothesis.settings.suppress_health_check")에 대해 동등한 문자열 표현을 받습니다. 예를 들면 다음과 같습니다.

```python
# these two are now equivalent...
settings(verbosity=Verbosity.verbose)
settings(verbosity="verbose")

# ...as are these two...
settings(phases=[Phase.explicit])
settings(phases=["explicit"])

# ...and these two.
settings(suppress_health_check=[HealthCheck.filter_too_much])
settings(suppress_health_check=["filter_too_much"])
```

이 릴리스는 또한 [`Verbosity`](reference/api.md#hypothesis.Verbosity "hypothesis.Verbosity"), [`Phase`](reference/api.md#hypothesis.Phase "hypothesis.Phase"), [`HealthCheck`](reference/api.md#hypothesis.HealthCheck "hypothesis.HealthCheck") 멤버의 표준 값을 정수에서 문자열로 변경합니다. 예를 들어 이전에는 `Phase.reuse.value == 1`이었지만 이 릴리스부터 `Phase.reuse.value == "explicit"`입니다.

`Verbosity(0)`처럼 정수로 [`Verbosity`](reference/api.md#hypothesis.Verbosity "hypothesis.Verbosity"), [`Phase`](reference/api.md#hypothesis.Phase "hypothesis.Phase"), [`HealthCheck`](reference/api.md#hypothesis.HealthCheck "hypothesis.HealthCheck")를 인스턴스화하는 것은 이제 사용 중단되었습니다.

### 6.145.1 - 2025-11-03

전략 정의와 관련된 일부 내부 로직을 리팩터링합니다.

### 6.145.0 - 2025-11-03

Hypothesis는 이전에 의존성으로 [attrs](https://pypi.org/project/attrs/)가 필요했습니다. 이 릴리스는 그 의존성을 제거하므로, Hypothesis의 유일한 필수 의존성은 [sortedcontainers](https://pypi.org/project/sortedcontainers/)입니다.

attrs 클래스에 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")을 사용하는 등 Hypothesis의 모든 attrs 관련 기능은 이전과 같이 계속 작동합니다.

### 6.144.1 - 2025-11-03

드문 조건에서 발생하는 오류를 수정하기 위해 Hypothesis가 내부 트레이스백을 숨기는 방식을 조정합니다 ([issue #3822](https://github.com/HypothesisWorks/hypothesis/issues/3822)).

### 6.144.0 - 2025-11-02

이 릴리스는 목표 정밀도의 decimal로 정확히 표현할 수 있는 경우 [`decimals()`](reference/strategies.md#hypothesis.strategies.decimals "hypothesis.strategies.decimals")의 `min_value` 및 `max_value` 경계로 [`Fraction`](../python/library/fractions.md#fractions.Fraction "(in Python v3.15)") 객체를 사용할 수 있도록 지원을 추가합니다 ([issue #4466](https://github.com/HypothesisWorks/hypothesis/issues/4466)).

정확히 표현할 수 없는 *다른* 값으로 [`decimals()`](reference/strategies.md#hypothesis.strategies.decimals "hypothesis.strategies.decimals")의 경계를 지정하는 것은 이제 사용 중단되었습니다. 이전에는 경계가 하나 어긋날 수 있었습니다.

### 6.143.1 - 2025-11-02

[`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")이 이제 [`ReadOnly`](../python/library/typing.md#typing.ReadOnly "(in Python v3.15)"), [`Required`](../python/library/typing.md#typing.Required "(in Python v3.15)") 또는 [`NotRequired`](../python/library/typing.md#typing.NotRequired "(in Python v3.15)")로도 표시된 [`typing.TypedDict`](../python/library/typing.md#typing.TypedDict "(in Python v3.15)") 필드의 [annotated-types](https://pypi.org/project/annotated-types/) 어노테이션을 올바르게 처리합니다 ([issue #4474](https://github.com/HypothesisWorks/hypothesis/issues/4474)).

### 6.143.0 - 2025-11-01

[NumPy](reference/strategies.md#hypothesis-numpy)와 [pandas](reference/strategies.md#hypothesis-pandas) extra가 이제 `dtype="O"`에 대한 전략의 자동 추론을 지원합니다. 이전에는 예를 들어 `nps.arrays("O", shape=(1,), elements=st.just(object()))`처럼 명시적인 요소 전략을 전달해야 했습니다. 이제 Hypothesis가 자동으로 `elements=st.from_type(object)`를 추론합니다.

이를 발견하고 수정한 Shaun Read님께 감사드립니다!

### 6.142.5 - 2025-10-31

이 패치는 numpy 배열 매개변수가 있는 함수의 테스트를 Ghostwriter로 작성할 때 [`arrays()`](reference/strategies.md#hypothesis.extra.numpy.arrays "hypothesis.extra.numpy.arrays"), [`scalar_dtypes()`](reference/strategies.md#hypothesis.extra.numpy.scalar_dtypes "hypothesis.extra.numpy.scalar_dtypes"), [`array_shapes()`](reference/strategies.md#hypothesis.extra.numpy.array_shapes "hypothesis.extra.numpy.array_shapes") 같은 [`hypothesis.extra.numpy`](reference/strategies.md#module-hypothesis.extra.numpy "hypothesis.extra.numpy") 전략의 임포트를 포함하도록 [`binary_operation()`](reference/integrations.md#hypothesis.extra.ghostwriter.binary_operation "hypothesis.extra.ghostwriter.binary_operation")을 수정합니다 ([issue #4576](https://github.com/HypothesisWorks/hypothesis/issues/4576)).

### 6.142.4 - 2025-10-25

각 테스트 케이스의 시작 시간을 테스트가 실행되는 시점에 더 가깝게 추적하여 테스트 시간 보고의 정확도를 개선합니다.

### 6.142.3 - 2025-10-22

[관측성](reference/integrations.md#observability)이 활성화되어 있고 테스트가 `a = []; a.append(a)`처럼 재귀 참조가 있는 객체를 생성할 때 발생하던 재귀 오류를 수정합니다.

### 6.142.2 - 2025-10-20

Hypothesis 내부 요소를 직접 사용하면 Hypothesis가 전역 [`random.Random`](../python/library/random.md#random.Random "(in Python v3.15)") 인스턴스와 상호 작용하던 경우를 제거합니다.

### 6.142.1 - 2025-10-16

Python 3.9 지원을 중단한 후 일부 내부 타이핑 로직을 단순화합니다.

### 6.142.0 - 2025-10-16

이 릴리스는 [2025년 10월에 수명이 종료된](https://devguide.python.org/versions/) Python 3.9에 대한 지원을 중단합니다.

### 6.141.1 - 2025-10-15

Python 3.14에서 [`typing.ForwardRef`](../python/library/typing.md#typing.ForwardRef "(in Python v3.15)")가 포함된 어노테이션에 [Ghostwriter](reference/integrations.md#ghostwriter)를 사용할 때 발생하던 오류를 수정합니다 ([issue #4565](https://github.com/HypothesisWorks/hypothesis/issues/4565)).

### 6.141.0 - 2025-10-15

[Django extra](reference/api.md#hypothesis-django)의 [`from_field()`](reference/strategies.md#hypothesis.extra.django.from_field "hypothesis.extra.django.from_field") 및 [`from_form()`](reference/strategies.md#hypothesis.extra.django.from_form "hypothesis.extra.django.from_form") 전략이 이제 [`FileField`](https://docs.djangoproject.com/en/stable/ref/models/fields/#django.db.models.FileField)를 지원합니다.

이 수정을 제공한 Arjoonn Sharma님께 감사드립니다!

### 6.140.4 - 2025-10-14

내부 `@overload` 타입 어노테이션을 정리합니다.

### 6.140.3 - 2025-10-04

함께 제공되는 [`run_conformance_test()`](reference/lowlevel.md#hypothesis.internal.conjecture.provider_conformance.run_conformance_test "hypothesis.internal.conjecture.provider_conformance.run_conformance_test")가 [`avoid_realization`](reference/lowlevel.md#hypothesis.internal.conjecture.providers.PrimitiveProvider.avoid_realization "hypothesis.internal.conjecture.providers.PrimitiveProvider.avoid_realization")을 반영하지 않던 문제를 수정합니다.

### 6.140.2 - 2025-09-23

CI [`설정 프로필`](reference/api.md#hypothesis.settings "hypothesis.settings")로의 자동 전환이 이제 [tox](https://pypi.org/project/tox/)에서도 작동합니다(`tox >= 4.30.0`).

### 6.140.1 - 2025-09-22

이 패치는 [v6.133.0](https://hypothesis.readthedocs.io/en/latest/changelog/changelog.html.html#v6-133-0)에서 처음 활성화되었다가 [v6.135.15](https://hypothesis.readthedocs.io/en/latest/changelog/changelog.html.html#v6-135-15)에서 비활성화된, 호환되지 않는 [`shared()`](reference/strategies.md#hypothesis.strategies.shared "hypothesis.strategies.shared") 전략에 대한 경고를 다시 활성화합니다.

### 6.140.0 - 2025-09-22

[`characters()`](reference/strategies.md#hypothesis.strategies.characters "hypothesis.strategies.characters")가 이제 `exclude_characters`와 `include_characters` 인수의 요소가 단일 문자인지 검증합니다. 이는 내부적으로 항상 가정하던 사항입니다. 예를 들어 `exclude_characters=["a", "b"]`는 유효하지만, `exclude_characters=["ab"]`는 이제 미리 오류를 발생시킵니다.

### 6.139.3 - 2025-09-22

[관측성](reference/integrations.md#observability)의 [hypothesis 전용 메타데이터](reference/integrations.md#observability-hypothesis-metadata)에 `phase`를 추가합니다.

### 6.139.2 - 2025-09-18

새로운 린트 규칙을 위한 내부 리팩터링.

### 6.139.1 - 2025-09-16

함수 스코프 픽스처 관련 오류 메시지의 또 다른 오타를 수정했습니다.

### 6.139.0 - 2025-09-16

현재 설정 프로필의 이름을 반환하는 [`get_current_profile_name()`](reference/api.md#hypothesis.settings.get_current_profile_name "hypothesis.settings.get_current_profile_name")을 추가합니다.

### 6.138.17 - 2025-09-15

함수 스코프 픽스처 관련 오류 메시지의 오타를 수정했습니다.

### 6.138.16 - 2025-09-13

[`DeadlineExceeded`](reference/api.md#hypothesis.errors.DeadlineExceeded "hypothesis.errors.DeadlineExceeded")의 오류 메시지를 개선했습니다.

### 6.138.15 - 2025-09-08

서드파티 라이브러리가 더 쉽게 사용할 수 있도록 일부 상태 기반 테스트 내부를 리팩터링합니다.

### 6.138.14 - 2025-09-02

여러 [`@example`](reference/api.md#hypothesis.example "hypothesis.example") 데코레이터가 있을 때 hypothesis가 작성하는 패치 파일이 이제 결정적 순서를 사용합니다.

### 6.138.13 - 2025-09-01

복잡한 기본 인수가 있는 람다의 보기 좋은 출력(pretty-printing)에 영향을 주던 오타를 수정합니다.

### 6.138.12 - 2025-09-01

다양한 공급업체별 CI 시스템에서 [CI 프로필](reference/api.md#builtin-profiles)의 자동 감지를 개선합니다.

### 6.138.11 - 2025-09-01

이 패치는 임시(provisional) [`domains()`](reference/strategies.md#hypothesis.provisional.domains "hypothesis.provisional.domains") 전략이 사용하는, 저장소에 포함된 [최상위 도메인 목록](https://www.iana.org/domains/root/db)을 업데이트합니다.

### 6.138.10 - 2025-08-31

[`SearchStrategy`](reference/strategies.md#hypothesis.strategies.SearchStrategy "hypothesis.strategies.SearchStrategy")를 단순화하기 위한 내부 리팩터링.

### 6.138.9 - 2025-08-31

이 패치는 동일한 코드 객체로 컴파일되는 것이 확인되지 않는 한 람다 소스를 반환하지 않도록 하여 람다의 문자열화를 더욱 개선합니다. 이 더 엄격한 검사 덕분에 일치하는 소스 블록의 검색 범위를 넓힐 수 있어, 파일이 편집된 경우에도 이를 찾을 수 있는 경우가 많습니다.

### 6.138.8 - 2025-08-29

[`deferred()`](reference/strategies.md#hypothesis.strategies.deferred "hypothesis.strategies.deferred")를 사용할 때 스레딩 환경에서 발생하던 경쟁 상태를 수정합니다.

### 6.138.7 - 2025-08-28

[v6.135.12](https://hypothesis.readthedocs.io/en/latest/changelog/changelog.html.html#v6-135-12)의 캐시 제거 문제에 대한 우회 방법을 개선합니다.

### 6.138.6 - 2025-08-27

문서 조정.

### 6.138.5 - 2025-08-27

`st.integers().filter(lambda x: abs(x) > 100)`처럼 필터 재작성 규칙을 유발하는 전략에서 스레딩 환경에서 발생하던 경쟁 상태를 수정합니다.

### 6.138.4 - 2025-08-27

실패하는 입력을 줄이기 위한 축소 패스 중 하나는 두 숫자의 합이 같은 값이어야 하는 실패를 대상으로 합니다. 이 패스는 이전에 양수에만 작동했습니다. 이 패치는 이를 수정하여 음수에도 작동하도록 합니다.

### 6.138.3 - 2025-08-24

이 패치는 [`dictionaries()`](reference/strategies.md#hypothesis.strategies.dictionaries "hypothesis.strategies.dictionaries")와 특정 고유 [`lists()`](reference/strategies.md#hypothesis.strategies.lists "hypothesis.strategies.lists")의 캐시 적중률을 약간 개선합니다.

### 6.138.2 - 2025-08-16

[`register_type_strategy()`](reference/strategies.md#hypothesis.strategies.register_type_strategy "hypothesis.strategies.register_type_strategy")의 타입 어노테이션이 이제 [`typing.TypeAliasType`](../python/library/typing.md#typing.TypeAliasType "(in Python v3.15)")으로 만든 타입(즉 `type MyType = int`)의 등록을 허용함을 나타냅니다.

### 6.138.1 - 2025-08-15

내부 리팩터링과 정리. 그 결과 `hypothesis[cli]`와 `hypothesis[ghostwriter]`에 이제 이전의 `black>=19.10b0` 대신 `black>=20.8b0`이 필요합니다.

### 6.138.0 - 2025-08-13

Python 3.14에서 [`memoryview`](../python/builtins/stdtypes.md#memoryview "(in Python v3.15)")가 새롭게 제네릭이 되었습니다. 이 릴리스는 3.14에서 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")이 `st.from_type(memoryview[CustomBufferClass])`처럼 제네릭 [`memoryview`](../python/builtins/stdtypes.md#memoryview "(in Python v3.15)") 타입을 해석하는 기능을 추가합니다. `CustomBufferClass`는 [`memoryview`](../python/builtins/stdtypes.md#memoryview "(in Python v3.15)")가 기대하는 대로 `__buffer__`를 구현해야 합니다.

### 6.137.3 - 2025-08-11

이 패치는 람다의 문자열화와 그에 따른 특정 자동 필터 재작성 작업을 더 견고하게 합니다. 이로써 [`inspect.getsource()`](../python/library/inspect.md#inspect.getsource "(in Python v3.15)")가 람다 정의의 첫 줄만 반환하기 때문에 람다가 항등 연산자로 잘못 식별되던 [issue #4498](https://github.com/HypothesisWorks/hypothesis/issues/4498)이 수정됩니다.

그 결과 람다 함수로 필터링되거나 매핑된 전략의 `repr`이 약간 바뀔 수 있습니다.

### 6.137.2 - 2025-08-11

[현재 릴리스 후보 1 단계인](https://devguide.python.org/versions/) Python 3.14에 대한 지원을 추가합니다.

### 6.137.1 - 2025-08-05

[crosshair](https://github.com/pschanely/CrossHair) 같은 솔버 기반 [대체 백엔드](extensions.md#alternative-backends)에서 [`event()`](reference/api.md#hypothesis.event "hypothesis.event")에 전달된 심볼릭 값이 테스트 케이스가 끝날 때 구체적인 값으로 실현되지 않던 버그를 수정합니다.

### 6.137.0 - 2025-08-05

[관측성](reference/integrations.md#observability) 인터페이스에 [`add_observability_callback`](reference/lowlevel.md#hypothesis.internal.observability.add_observability_callback "hypothesis.internal.observability.add_observability_callback"), [`remove_observability_callback`](reference/lowlevel.md#hypothesis.internal.observability.remove_observability_callback "hypothesis.internal.observability.remove_observability_callback"), [`with_observability_callback`](reference/lowlevel.md#hypothesis.internal.observability.with_observability_callback "hypothesis.internal.observability.with_observability_callback"), [`observability_enabled`](reference/lowlevel.md#hypothesis.internal.observability.observability_enabled "hypothesis.internal.observability.observability_enabled") 메서드를 추가합니다. 이전의 [`TESTCASE_CALLBACKS`](reference/lowlevel.md#hypothesis.internal.observability.TESTCASE_CALLBACKS "hypothesis.internal.observability.TESTCASE_CALLBACKS")는 사용 중단되었습니다.

이 릴리스는 또한 관측성 콜백에 더 나은 스레딩 지원을 추가합니다. 관측성 콜백은 이제 같은 스레드에서 생성된 관측에 대해서만 호출됩니다.

### 6.136.9 - 2025-08-04

[`one_of()`](reference/strategies.md#hypothesis.strategies.one_of "hypothesis.strategies.one_of") 초기화의 스레딩 경쟁 상태를 수정합니다.

### 6.136.8 - 2025-08-04

[`HealthCheck`](reference/api.md#hypothesis.HealthCheck "hypothesis.HealthCheck")의 오류 메시지와 문서를 개선합니다. 무엇보다 상태 검사가 정확성 오류가 아니라 사전 경고라는 점이 이제 메시지에서 더 명확합니다.

### 6.136.7 - 2025-08-01

GraalPy에서 오류를 방지하도록 sys.monitoring 감지를 개선합니다.

### 6.136.6 - 2025-07-28

테스트가 여러 스레드에서 동시에 실행될 때 [`HealthCheck.too_slow`](reference/api.md#hypothesis.HealthCheck.too_slow "hypothesis.HealthCheck.too_slow")가 이제 비활성화됩니다. Python 런타임이 임의의 긴 시간 동안 스레드에서 다른 곳으로 전환할 수 있고, Hypothesis가 스레드별 실행 시간을 추적할 수 없기 때문입니다.

### 6.136.5 - 2025-07-28

이 패치는 임시(provisional) [`domains()`](reference/strategies.md#hypothesis.provisional.domains "hypothesis.provisional.domains") 전략이 사용하는, 저장소에 포함된 [최상위 도메인 목록](https://www.iana.org/domains/root/db)을 업데이트합니다.

### 6.136.4 - 2025-07-25

테스트가 서로 다른 스레드에서 서로 다른 실행기로 실행되는 경우 [`HealthCheck.differing_executors`](reference/api.md#hypothesis.HealthCheck.differing_executors "hypothesis.HealthCheck.differing_executors")가 더 이상 발생하지 않습니다. 같은 스레드에서 서로 다른 실행기로 테스트가 실행되면 [`HealthCheck.differing_executors`](reference/api.md#hypothesis.HealthCheck.differing_executors "hypothesis.HealthCheck.differing_executors")가 여전히 발생합니다.

### 6.136.3 - 2025-07-23

테스트가 여러 스레드에서 동시에 실행될 때 [`DeadlineExceeded`](reference/api.md#hypothesis.errors.DeadlineExceeded "hypothesis.errors.DeadlineExceeded")가 이제 비활성화됩니다. Python 런타임이 [`settings.deadline`](reference/api.md#hypothesis.settings.deadline "hypothesis.settings.deadline")보다 오래 스레드에서 다른 곳으로 전환할 수 있고, Hypothesis가 스레드별 실행 시간을 추적할 수 없기 때문입니다. [issue #4478](https://github.com/HypothesisWorks/hypothesis/issues/4478)을 참조하세요.

### 6.136.2 - 2025-07-21

[`@precondition`](reference/api.md#hypothesis.stateful.precondition "hypothesis.stateful.precondition")을 [`@rule`](reference/api.md#hypothesis.stateful.rule "hypothesis.stateful.rule") 또는 [`@invariant`](reference/api.md#hypothesis.stateful.invariant "hypothesis.stateful.invariant") 없이 사용하면 이제 오류가 발생합니다. 그렇게 사용해도 아무 효과가 없으며 사용자 오류를 나타내기 때문입니다 ([issue #4413](https://github.com/HypothesisWorks/hypothesis/issues/4413)).

### 6.136.1 - 2025-07-20

테스트가 실패한 경우 [`on_observation()`](reference/lowlevel.md#hypothesis.internal.conjecture.providers.PrimitiveProvider.on_observation "hypothesis.internal.conjecture.providers.PrimitiveProvider.on_observation")이 자신이 생성하지 않은 관측으로 호출되던 문제를 수정합니다.

### 6.136.0 - 2025-07-19

[대체 백엔드](extensions.md#alternative-backends)가 찾은 실패가 Hypothesis 백엔드에서 재현되지 않으면, 이제 내부 `FlakyReplay` 예외 대신 [`FlakyBackendFailure`](reference/api.md#hypothesis.errors.FlakyBackendFailure "hypothesis.errors.FlakyBackendFailure")를 발생시킵니다.

### 6.135.33 - 2025-07-18

전략 레이블 계산의 스레드 안전성 문제에 대한 추정에 기반한 수정.

### 6.135.32 - 2025-07-15

전략 유효성 검사의 스레드 안전성을 개선합니다.

이 릴리스 이전에는 `SearchStrategy` 서브클래스에서 `super().__init__()`을 호출하도록 요구하지 않았습니다. `SearchStrategy`의 서브클래스를 만드는 것은 지원되지 않으며 공개 API의 일부가 아니지만, 그럼에도 서브클래스를 만들고 있다면 이 릴리스부터는 반드시 `super().__init__()`을 호출해야 합니다.

### 6.135.31 - 2025-07-15

전역 random 인스턴스 사용에 대한 사용 중단 경고에 남아 있던 스레드 안전성 문제를 수정합니다([v6.135.24](#v6-135-24) 참조).

### 6.135.30 - 2025-07-14

외부 호출자가 `sys.setrecursionlimit`을 설정할 때 Hypothesis가 발생시키는 재귀 한도 경고에 남아 있던 스레드 안전성 문제를 수정합니다([v6.135.23](#v6-135-23) 참조).

### 6.135.29 - 2025-07-12

[`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from")의 성능과 [상태 기반 테스트](reference/api.md#stateful) 규칙의 내부 선택 성능을 최적화합니다.

### 6.135.28 - 2025-07-12

정수를 압축하여 저장하는 내부 데이터 구조의 메모리와 속도를 최적화합니다.

### 6.135.27 - 2025-07-12

상태 기반 [`@initialize`](reference/api.md#hypothesis.stateful.initialize "hypothesis.stateful.initialize") 규칙의 스레드 안전성을 개선합니다.

### 6.135.26 - 2025-07-05

여러 스레드에서 [`register_random()`](reference/strategies.md#hypothesis.register_random "hypothesis.register_random")을 사용할 때 발생할 수 있던 “dictionary changed size during iteration” 오류를 수정합니다.

### 6.135.25 - 2025-07-05

([`Phase.shrink`](reference/api.md#hypothesis.Phase.shrink "hypothesis.Phase.shrink") 및 [`Phase.explain`](reference/api.md#hypothesis.Phase.explain "hypothesis.Phase.explain") 단계에 의한) [`sys.monitoring`](../python/library/sys.monitoring.md#module-sys.monitoring "(in Python v3.15)") 사용과 전략 레이블의 내부 계산에 대한 스레드 안전성을 개선합니다.

### 6.135.24 - 2025-07-03

스레드 안전성을 위한 작업의 일환으로, 전역 random 인스턴스 사용에 대한 사용 중단 경고를 스레드 안전하게 만듭니다 ([issue #4451](https://github.com/HypothesisWorks/hypothesis/issues/4451)).

### 6.135.23 - 2025-07-02

`RecursionError` 실패의 불안정성을 없애기 위해 Hypothesis는 `sys.setrecursionlimit`에 결정적인 한도를 설정합니다. 이 패치는 이 한도를 설정할 때 여러 스레드에서의 Hypothesis 사용을 인식하도록 하여, 멀티스레드 환경에서 허위 경고를 발생시키지 않게 합니다.

### 6.135.22 - 2025-07-02

전략 정의 캐싱과 [`.map()`](reference/strategies.md#hypothesis.strategies.SearchStrategy.map "hypothesis.strategies.SearchStrategy.map"), [`.filter()`](reference/strategies.md#hypothesis.strategies.SearchStrategy.filter "hypothesis.strategies.SearchStrategy.filter") 같은 전략 변환 사용의 스레드 안전성을 개선합니다.

### 6.135.21 - 2025-07-02

[`RuleBasedStateMachine`](reference/api.md#hypothesis.stateful.RuleBasedStateMachine "hypothesis.stateful.RuleBasedStateMachine")에서 [`@rule`](reference/api.md#hypothesis.stateful.rule "hypothesis.stateful.rule") 정의의 스레드 안전성을 수정합니다.

### 6.135.20 - 2025-06-30

`reproduction_decorator`가 있어야 하는데도 많은 [관측성](reference/integrations.md#observability) 관측의 [hypothesis 전용 메타데이터](reference/integrations.md#observability-hypothesis-metadata)에서 누락되던 문제를 수정합니다.

### 6.135.19 - 2025-06-30

결정적 rng 시드 설정을 관리하는 내부 헬퍼의 스레딩 호환성을 개선합니다.

### 6.135.18 - 2025-06-30

(1) 테스트의 소스 코드에 람다가 있고 (2) python 프로세스가 시작된 시점과 Hypothesis가 속성을 실행하는 시점 사이에 디스크에서 소스 코드 파일이 편집된 경우 발생할 수 있던 내부 단언문을 제거합니다.

### 6.135.17 - 2025-06-30

프리 스레딩과의 호환성을 높이기 위해 축소기 관련 일부 내부를 리팩터링합니다 ([issue #4451](https://github.com/HypothesisWorks/hypothesis/issues/4451)).

### 6.135.16 - 2025-06-26

`sys.modules`에 `_pytest` 모듈은 있지만 `_pytest.outcomes` 또는 `_pytest.fixtures` 모듈은 *없을* 때 발생하던 오류를 수정합니다. 이는 `pytest`를 임포트하지 않고 `_pytest`만 임포트하는 코드에서 발생할 수 있습니다.

### 6.135.15 - 2025-06-25

잘못된 경보 때문에, 같은 `key`를 가진 [`shared()`](reference/strategies.md#hypothesis.strategies.shared "hypothesis.strategies.shared") 전략이 서로 다른 기본 전략에서 뽑을 때의 경고를 일시적으로 비활성화합니다. 향후 릴리스에서 잘못된 경보를 수정하면 경고를 다시 활성화할 것입니다.

### 6.135.14 - 2025-06-20

repr의 평가를 미루고 큰 컬렉션(요소 512개 초과)의 repr을 잘라 [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from") 사용 속도를 높입니다. 이는 큰 컬렉션에 [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from")을 사용할 때 특히 두드러집니다. 이 릴리스의 결과로 사용자 지정 repr이 있는 시퀀스 클래스를 포함하는 [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from") 전략의 repr이 바뀔 수 있습니다.

### 6.135.13 - 2025-06-20

[버전 6.131.20](#v6-131-20)부터 존재하던, 문자열 표현 계산으로 인한 상태 기반 테스트의 상당한 성능 회귀를 수정합니다.

### 6.135.12 - 2025-06-19

내부 캐시 제거 로직의 드문 경쟁 상태를 수정합니다.

### 6.135.11 - 2025-06-17

이 패치는 `INSTALLED_APPS`에 `django.contrib.auth`가 없을 때 (`hypothesis.extra.django`를 통해) [django extra](reference/api.md#hypothesis-django)를 임포트하면 발생하던 오류를 수정합니다 ([issue #3716](https://github.com/HypothesisWorks/hypothesis/issues/3716)).

이 수정을 제공한 Chris Wesseling님께 감사드립니다!

### 6.135.10 - 2025-06-15

존재하지 않는 디렉터리에서 읽을 수 있던 [`fetch()`](reference/api.md#hypothesis.database.ExampleDatabase.fetch "hypothesis.database.ExampleDatabase.fetch")의 드문 경쟁 상태를 수정합니다.

### 6.135.9 - 2025-06-13

더 쉽게 테스트할 수 있도록 패치 관련 일부 내부 코드를 리팩터링합니다.

### 6.135.8 - 2025-06-13

패치 관련 내부 코드에 타입 힌트를 추가합니다.

### 6.135.7 - 2025-06-12

버전 [6.135.1](#v6-135-1) 이후 [`DirectoryBasedExampleDatabase`](reference/api.md#hypothesis.database.DirectoryBasedExampleDatabase "hypothesis.database.DirectoryBasedExampleDatabase")의 [`add_listener()`](reference/api.md#hypothesis.database.ExampleDatabase.add_listener "hypothesis.database.ExampleDatabase.add_listener")에서 리스너가 존재하지 않는 파일을 읽으려고 시도할 수 있던 경쟁 상태를 수정합니다.

### 6.135.6 - 2025-06-11

이 패치는 배열 관련 몇몇 오류 메시지의 f-string 포매팅을 바로잡습니다.

### 6.135.5 - 2025-06-10

pytest 8.4.0에서 [pytest](https://pypi.org/project/pytest/) 픽스처에 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")을 적용할 때의 오류 메시지를 개선합니다.

### 6.135.4 - 2025-06-09

큰 파일과 상수가 많은 파일을 무시하여 [버전 6.131.1](#v6-131-1)에서 도입된 상수 수집 기능의 성능을 더욱 개선합니다.

### 6.135.3 - 2025-06-08

이 릴리스는 [관측성](reference/integrations.md#observability)을 위한 실험적이고 불안정한 [`OBSERVABILITY_CHOICES`](reference/lowlevel.md#hypothesis.internal.observability.OBSERVABILITY_CHOICES "hypothesis.internal.observability.OBSERVABILITY_CHOICES") 옵션을 추가합니다. 설정하면 선택 시퀀스가 `metadata.choice_nodes`에, 선택 시퀀스 스팬이 `metadata.choice_spans`에 포함됩니다.

이들은 Hypothesis의 비교적 저수준 구현 세부 사항이며, Hypothesis를 기반으로 도구나 연구를 구축하는 사용자를 위해 관측성에 노출됩니다. 선택 시퀀스와 선택 스팬에 대한 자세한 내용은 [`PrimitiveProvider`](reference/lowlevel.md#hypothesis.internal.conjecture.providers.PrimitiveProvider "hypothesis.internal.conjecture.providers.PrimitiveProvider")를 참조하세요.

이를 위한 더 나은 인터페이스를 적극적으로 개발하고 있습니다. [`OBSERVABILITY_CHOICES`](reference/lowlevel.md#hypothesis.internal.observability.OBSERVABILITY_CHOICES "hypothesis.internal.observability.OBSERVABILITY_CHOICES")로 자유롭게 실험해 보되, 아직 이에 의존하지는 마세요!

### 6.135.2 - 2025-06-08

이 패치는 [레거시 Python 3.9 LL(1) 파서](https://docs.python.org/3/whatsnew/3.9.html#new-parser)를 사용할 때의 호환성을 또다시 복원합니다. [버전 6.131.33](#v6-131-33)의 수정이 너무 취약했기 때문입니다.

이 수정을 제공한 Marco Ricci님께 감사드립니다!

### 6.135.1 - 2025-06-05

[`DirectoryBasedExampleDatabase`](reference/api.md#hypothesis.database.DirectoryBasedExampleDatabase "hypothesis.database.DirectoryBasedExampleDatabase")가 이제 [`delete()`](reference/api.md#hypothesis.database.ExampleDatabase.delete "hypothesis.database.ExampleDatabase.delete")가 호출된 후 빈 디렉터리를 제거합니다.

### 6.135.0 - 2025-06-03

이 릴리스는 [대체 백엔드](extensions.md#alternative-backends) 구현을 테스트하는 데 사용할 수 있는 [`run_conformance_test()`](reference/lowlevel.md#hypothesis.internal.conjecture.provider_conformance.run_conformance_test "hypothesis.internal.conjecture.provider_conformance.run_conformance_test")를 추가합니다.

### 6.134.0 - 2025-06-03

이 패치는 [`hypothesis.extra.django.SimpleTestCase`](reference/api.md#hypothesis.extra.django.SimpleTestCase "hypothesis.extra.django.SimpleTestCase")를 추가합니다 ([issue #4117](https://github.com/HypothesisWorks/hypothesis/issues/4117))

이 기여를 해 주신 Chris Wesseling님께 감사드립니다!

### 6.133.2 - 2025-06-03

[HypoFuzz](hypofuzz/index.md)를 지원하기 위한 내부 변경.

### 6.133.1 - 2025-06-03

[관측성](reference/integrations.md#observability) 보고서를 작성할 때 내부적으로 사용되는 `to_json` 훅이 이제 (가장 바깥쪽 dataclass에 더해) 중첩된 dataclass에서도 지원됩니다.

### 6.133.0 - 2025-06-02

같은 `key`를 가진 [`shared()`](reference/strategies.md#hypothesis.strategies.shared "hypothesis.strategies.shared") 전략이 서로 다른 기본 전략에서 뽑으면 경고합니다. 이는 미묘한 실패나 예상보다 낮은 예제 커버리지로 이어질 수 있었습니다.

### 6.132.0 - 2025-05-31

내부 [대체 백엔드](reference/lowlevel.md#alternative-backends-internals) 인터페이스에 [`on_observation()`](reference/lowlevel.md#hypothesis.internal.conjecture.providers.PrimitiveProvider.on_observation "hypothesis.internal.conjecture.providers.PrimitiveProvider.on_observation")을 추가합니다.

### 6.131.33 - 2025-05-31

이 패치는 [레거시 Python 3.9 LL(1) 파서](https://docs.python.org/3/whatsnew/3.9.html#new-parser)를 사용할 때의 호환성을 복원합니다. 이 호환성은 [버전 6.130.13](#v6-130-13)부터 실수로 깨져 있었습니다.

이 수정을 제공한 Marco Ricci님께 감사드립니다!

### 6.131.32 - 2025-05-30

[fuzz_one_input](reference/api.md#fuzz-one-input)이 이제 관측성이 활성화되어 있으면 [관측성 보고서](reference/integrations.md#observability)를 작성하여, Hypothesis 테스트를 호출하는 다른 표준 방법의 동작과 일치합니다.

### 6.131.31 - 2025-05-30

[`@example`](reference/api.md#hypothesis.example "hypothesis.example")의 문서를 개선합니다.

### 6.131.30 - 2025-05-27

이 패치는 정수 키로 인덱싱하여 발생하던 Pandas FutureWarning ([issue #4400](https://github.com/HypothesisWorks/hypothesis/issues/4400))을 해결합니다.

### 6.131.29 - 2025-05-27

[`TESTCASE_CALLBACKS`](reference/lowlevel.md#hypothesis.internal.observability.TESTCASE_CALLBACKS "hypothesis.internal.observability.TESTCASE_CALLBACKS")에 전달되는 관측이 이제 딕셔너리가 아니라 dataclass입니다. `HYPOTHESIS_EXPERIMENTAL_OBSERVABILITY`에서 `.hypothesis/observed`에 기록되는 내용은 그대로입니다.

### 6.131.28 - 2025-05-25

일부 내부 API에 문서를 추가합니다.

### 6.131.27 - 2025-05-24

[hypofuzz](https://pypi.org/project/hypofuzz/)에서 [hypothesis-crosshair](https://pypi.org/project/hypothesis-crosshair/) 등을 웜 스타트할 수 있도록 [대체 백엔드](extensions.md#alternative-backends) 인터페이스에 `PrimitiveProvider.replay_choices`를 추가합니다.

### 6.131.26 - 2025-05-24

[`ExampleDatabase`](reference/api.md#hypothesis.database.ExampleDatabase "hypothesis.database.ExampleDatabase") 문서를 개선합니다.

### 6.131.25 - 2025-05-23

일부 내부 타입 힌트를 추가합니다.

### 6.131.24 - 2025-05-23

[`@settings`](reference/api.md#hypothesis.settings "hypothesis.settings") 문서를 개선합니다.

### 6.131.23 - 2025-05-23

이 패치는 기본 CI [`settings`](reference/api.md#hypothesis.settings "hypothesis.settings") 프로필을 활성화할 때 확인하는 환경 변수에 `GITLAB_CI`를 추가합니다.

이 기여를 해 주신 Genevieve Mendoza님께 감사드립니다!

### 6.131.22 - 2025-05-22

Hypothesis가 생성하는 출력과 더 가깝게 일치하도록, 실패하는 예제에 대한 [관측성 보고서](reference/integrations.md#observability)의 “representation” 필드에 [`note()`](reference/api.md#hypothesis.note "hypothesis.note") 및 [`Phase.explain`](reference/api.md#hypothesis.Phase.explain "hypothesis.Phase.explain") 출력을 포함합니다.

### 6.131.21 - 2025-05-21

[`BackgroundWriteDatabase`](reference/api.md#hypothesis.database.BackgroundWriteDatabase "hypothesis.database.BackgroundWriteDatabase") 인스턴스가 이제 처음 사용할 때까지 스레드의 생성과 시작을 미룹니다.

### 6.131.20 - 2025-05-20

일부 경우에 [`characters()`](reference/strategies.md#hypothesis.strategies.characters "hypothesis.strategies.characters")의 문자열 표현을 개선합니다.

### 6.131.19 - 2025-05-19

긴 바이트 문자열은 유용할 가능성이 낮으므로, [버전 6.131.1](#v6-131-1)에서 도입된 상수 수집 기능에서 수집하는 바이트 문자열의 길이를 제한합니다.

### 6.131.18 - 2025-05-17

Hypothesis의 모든 [`ExampleDatabase`](reference/api.md#hypothesis.database.ExampleDatabase "hypothesis.database.ExampleDatabase") 구현이 이제 `__eq__`를 구현합니다.

### 6.131.17 - 2025-05-14

큰 집합의 합집합 연산을 개선하여 [버전 6.131.1](#v6-131-1)에서 도입된 새 기능의 성능을 더욱 개선합니다.

### 6.131.16 - 2025-05-13

가능한 선택의 수를 세는 내부 메서드의 성능을 개선합니다.

### 6.131.15 - 2025-05-07

상태 기반 규칙에서 여러 대상 번들에 값을 할당할 때의 출력을 개선합니다 ([issue #4361](https://github.com/HypothesisWorks/hypothesis/issues/4361)).

### 6.131.14 - 2025-05-07

중복되는 선택 시퀀스 스팬을 줄이기 위한 내부 최적화.

### 6.131.13 - 2025-05-07

[대체 백엔드](extensions.md#alternative-backends)의 `provider.realize`에 `for_failure: bool = False` 매개변수를 추가하여, 심볼릭 기반 백엔드가 일반 예제보다 더 중요한 실패를 실현할 때 타임아웃을 늘릴 수 있게 합니다.

### 6.131.12 - 2025-05-06

[`one_of()`](reference/strategies.md#hypothesis.strategies.one_of "hypothesis.strategies.one_of")의 단일 인수 형태에 대한 타입 힌트를 개선합니다. `st.one_of(strategies)`가 이제 `st.one_of(*strategies)`의 타입과 일치합니다. 예를 들어 `st.one_of([st.integers(), st.none()])`의 타입이 이제 `SearchStrategy[Any]` 대신 올바른 타입인 `SearchStrategy[int | None]`입니다.

### 6.131.11 - 2025-05-06

일부 경우에 [대체 백엔드](extensions.md#alternative-backends)를 건전하지 않다(unsound)고 잘못 보고하던 문제를 수정합니다.

### 6.131.10 - 2025-05-06

[`Phase.explain`](reference/api.md#hypothesis.Phase.explain "hypothesis.Phase.explain") 출력에서 거짓 양성 위치를 더 제거하고, 실패하는 예제에 대한 [관측성 보고서](reference/integrations.md#observability)에 새로운 `metadata.reproduction_decorator` 필드를 추가합니다.

### 6.131.9 - 2025-04-25

소스 코드가 일반 문자열과 바이너리 문자열에서 같은 값을 사용하는 경우 [버전 6.131.1](#v6-131-1) 이후 발생하던 `BytesWarning`을 수정합니다.

### 6.131.8 - 2025-04-23

원자적 쓰기 후 이름 변경에 사용하는 임시 디렉터리가 설정된 데이터베이스 위치와 다른 파일 시스템에 있으면, [`DirectoryBasedExampleDatabase`](reference/api.md#hypothesis.database.DirectoryBasedExampleDatabase "hypothesis.database.DirectoryBasedExampleDatabase")가 이제 이름 변경 대신 (원자적이지 않을 수 있는) 복사로 폴백합니다 ([issue #4335](https://github.com/HypothesisWorks/hypothesis/issues/4335)).

### 6.131.7 - 2025-04-22

[버전 6.131.1](#v6-131-1)에서 도입된 새 기능의 성능을 더욱 개선합니다.

### 6.131.6 - 2025-04-19

이 패치는 [버전 6.131.1](#v6-131-1)에서 도입된 새 기능을 훨씬 빠르게 만들고, 깊이 중첩된 코드를 다룰 때 발생하던 내부 `RecursionError`를 수정합니다.

### 6.131.5 - 2025-04-18

[`Phase.target`](reference/api.md#hypothesis.Phase.target "hypothesis.Phase.target")을 사용할 때 데이터베이스 항목이 더 이상 필요하지 않은데도 유지되던 드문 경우를 수정합니다.

### 6.131.4 - 2025-04-18

[`@settings`](reference/api.md#hypothesis.settings "hypothesis.settings") 객체의 내부 리팩터링이며, 사용자에게 보이는 변경은 없습니다.

### 6.131.3 - 2025-04-18

다른 스레드에서 실행된 임포트의 부수 효과 등으로 [`sys.modules`](../python/library/sys.md#sys.modules "(in Python v3.15)")가 동시에 수정되면 [버전 6.131.1](#v6-131-1)의 새 코드가 실패할 수 있던 드문 내부 오류를 수정합니다. [스레드 안전성 정책](compatibility.md#thread-safety-policy)는 이런 사용이 지원된다고 약속하지 않지만, 합리적인 수정은 기꺼이 받아들입니다.

이 문제를 보고하고 수정한 Tony Li님께 감사드립니다.

### 6.131.2 - 2025-04-17

[Hypothesis 데이터베이스](reference/api.md#database)의 pub-sub 변경 수신 인터페이스가 이제 리스너가 추가된 후에 디렉터리가 생성된 경우에도 [`DirectoryBasedExampleDatabase`](reference/api.md#hypothesis.database.DirectoryBasedExampleDatabase "hypothesis.database.DirectoryBasedExampleDatabase")에 대해 이벤트를 올바르게 발생시킵니다.

또한 상당한 속도 저하를 일으키던 emscripten에서 [6.131.1 - 2025-04-17](#v6-131-1)에 도입된 상수 추출 기능을 비활성화합니다.

### 6.131.1 - 2025-04-17

Hypothesis가 이제 프로그램의 소스 코드에서 상수 값을 찾아 예제를 생성할 때 가끔 사용합니다. 이를 통해 Hypothesis는 해당 프로그램에 특화된 흥미로운 입력을 생성할 수 있습니다.

### 6.131.0 - 2025-04-10

테스트가 Hypothesis로 정의되었는지 확인하려는 서드파티 라이브러리를 위해 [`is_hypothesis_test()`](reference/api.md#hypothesis.is_hypothesis_test "hypothesis.is_hypothesis_test")를 추가합니다.

### 6.130.13 - 2025-04-09

일부 내부를 리팩터링합니다.

### 6.130.12 - 2025-04-09

버그 발견 능력을 높이기 위해 테스트 대상 코드에서 흥미로운 리터럴을 수집하는 향후 작업의 기반을 마련합니다 ([issue #3127](https://github.com/HypothesisWorks/hypothesis/issues/3127)). (아직은!) 사용자에게 보이는 변경이 없습니다.

### 6.130.11 - 2025-04-08

드문 경우 내부 단언문 실패로 이어지던 [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from")의 캐싱 동작을 수정합니다 ([issue #4339](https://github.com/HypothesisWorks/hypothesis/issues/4339)).

### 6.130.10 - 2025-04-07

이 패치는 추상 `ExampleDatabase()` 클래스를 사용하여 데이터베이스를 만드는 것을 사용 중단합니다. 대신 다음 중 하나를 사용하세요.

- `ExampleDatabase(":memory:")`를 [`InMemoryExampleDatabase`](reference/api.md#hypothesis.database.InMemoryExampleDatabase "hypothesis.database.InMemoryExampleDatabase")로 바꾸세요.
- `ExampleDatabase("/path/to/dir")`을 [`DirectoryBasedExampleDatabase`](reference/api.md#hypothesis.database.DirectoryBasedExampleDatabase "hypothesis.database.DirectoryBasedExampleDatabase")로 바꾸세요.
- 필요에 따라 `ExampleDatabase()`를 [`InMemoryExampleDatabase`](reference/api.md#hypothesis.database.InMemoryExampleDatabase "hypothesis.database.InMemoryExampleDatabase") 또는 [`DirectoryBasedExampleDatabase`](reference/api.md#hypothesis.database.DirectoryBasedExampleDatabase "hypothesis.database.DirectoryBasedExampleDatabase")로 바꾸세요. 이전에 Hypothesis는 `ExampleDatabase()`를 기본 `.hypothesis` 디렉터리의 [`DirectoryBasedExampleDatabase`](reference/api.md#hypothesis.database.DirectoryBasedExampleDatabase "hypothesis.database.DirectoryBasedExampleDatabase")로 해석했으며, 해당 위치를 사용할 수 없으면 [`InMemoryExampleDatabase`](reference/api.md#hypothesis.database.InMemoryExampleDatabase "hypothesis.database.InMemoryExampleDatabase")로 폴백했습니다.

### 6.130.9 - 2025-04-06

[`Phase.explain`](reference/api.md#hypothesis.Phase.explain "hypothesis.Phase.explain") 단계에서 항상 실패하고 절대 통과하지 않는 줄을 보고할 때, 이제 로컬 코드가 먼저 나오고 그다음에 서드파티 라이브러리 코드, 표준 라이브러리 코드 순으로 나오도록 보고되는 줄을 정렬합니다.

### 6.130.8 - 2025-04-02

[`settings.verbosity`](reference/api.md#hypothesis.settings.verbosity "hypothesis.settings.verbosity") 객체의 문서를 개선합니다.

### 6.130.7 - 2025-04-02

명확성을 위해 내부 변수의 이름을 변경합니다.

### 6.130.6 - 2025-03-31

[`HealthCheck`](reference/api.md#hypothesis.HealthCheck "hypothesis.HealthCheck") 오류 메시지의 문서 링크를 새 문서 위치로 업데이트합니다.

### 6.130.5 - 2025-03-28

내부 타입 힌트를 개선합니다.

### 6.130.4 - 2025-03-25

[hypothesis-crosshair](https://pypi.org/project/hypothesis-crosshair/) [백엔드](extensions.md#alternative-backends)와 [관측성 도구](reference/integrations.md#observability) 사이의 또 다른 상호 작용을 개선합니다.

### 6.130.3 - 2025-03-24

이 패치는 [hypothesis-crosshair](https://pypi.org/project/hypothesis-crosshair/) [백엔드](extensions.md#alternative-backends)와 [관측성 도구](reference/integrations.md#observability) 사이의 상호 작용을 개선합니다.

### 6.130.2 - 2025-03-22

Hypothesis가 엔진에서 내부 오류를 만났을 때 [대체 백엔드](extensions.md#alternative-backends)가 제공한 심볼릭 값을 실현하는 문제를 수정합니다.

### 6.130.1 - 2025-03-22

[`@composite`](reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite")와 [`data()`](reference/strategies.md#hypothesis.strategies.data "hypothesis.strategies.data")를 포함한 일부 전략의 문서를 개선합니다.

### 6.130.0 - 2025-03-21

[`@given`](reference/api.md#hypothesis.given "hypothesis.given") 안에 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")을 중첩하면 이제 [`HealthCheck`](reference/api.md#hypothesis.HealthCheck "hypothesis.HealthCheck") 실패가 됩니다. [`@given`](reference/api.md#hypothesis.given "hypothesis.given")을 중첩하면 생성과 축소가 이차 시간 동작을 보이며, 대개 내부 함수를 바깥쪽 given의 [`data()`](reference/strategies.md#hypothesis.strategies.data "hypothesis.strategies.data") 매개변수로 대체하면 더 깔끔하게 표현할 수 있습니다. 자세한 내용은 [`nested_given`](reference/api.md#hypothesis.HealthCheck.nested_given "hypothesis.HealthCheck.nested_given")을 참조하세요. ([issue #4167](https://github.com/HypothesisWorks/hypothesis/issues/4167))

### 6.129.5 - 2025-03-21

특정 [대체 백엔드](extensions.md#alternative-backends)가 처음 생성한 예제에서 바로 실패를 찾을 때 발생하던 내부 오류를 수정합니다.

### 6.129.4 - 2025-03-18

[`nothing()`](reference/strategies.md#hypothesis.strategies.nothing "hypothesis.strategies.nothing")에서는 어떤 값도 뽑을 수 없으므로 이제 타입이 `SearchStrategy[Never]`로 지정됩니다. 이는 타입 검사기가 일부 코드에 도달할 수 없음을 정적으로 판단하는 데 도움이 될 수 있습니다.

### 6.129.3 - 2025-03-16

이 패치는 [`fixed_dictionaries()`](reference/strategies.md#hypothesis.strategies.fixed_dictionaries "hypothesis.strategies.fixed_dictionaries")의 문자열 표현을 개선합니다.

### 6.129.2 - 2025-03-14

축소기가 불필요한 작업을 확인하는 방식을 개선하여, 품질 저하 없이 축소에 드는 시간을 평균 10% 줄입니다.

### 6.129.1 - 2025-03-13

[`randoms()`](reference/strategies.md#hypothesis.strategies.randoms "hypothesis.strategies.randoms")가 더 이상 `1.0`을 생성하지 않으며, 이는 [`random.Random.random`](../python/library/random.md#random.Random.random "(in Python v3.15)")의 배타적 상한과 일치합니다 ([issue #4297](https://github.com/HypothesisWorks/hypothesis/issues/4297)).

### 6.129.0 - 2025-03-11

이 릴리스는 Python의 PRNG 대신 `/dev/urandom`에서 무작위성을 얻는 `"hypothesis-urandom"` [백엔드](extensions.md#alternative-backends)를 추가합니다. 이는 Hypothesis 테스트도 가지고 있는 [Antithesis](https://antithesis.com/) 사용자에게 유용하며, `/dev/urandom`에 대한 Antithesis의 변이가 Hypothesis의 생성을 이끌 수 있게 합니다. 그 밖의 모든 사용자에게는 기본 백엔드보다 반드시 느릴 것으로 예상합니다.

`@settings(backend="hypothesis-urandom")`으로 활성화할 수 있습니다.

### 6.128.3 - 2025-03-11

[`recursive()`](reference/strategies.md#hypothesis.strategies.recursive "hypothesis.strategies.recursive")와 [`deferred()`](reference/strategies.md#hypothesis.strategies.deferred "hypothesis.strategies.deferred")를 포함하여 재귀적으로 추출하는 전략의 경우, 이제 중복된 하위 트리가 있는 예제를 더 자주 생성합니다. 이는 테스트에서 흥미로운 동작을 드러내는 경향이 있습니다.

예를 들어 이제 다음과 같은 트리를 더 자주 생성할 수 있습니다(세부 사항은 전략에 따라 다름).

```text
               ┌─────┐
        ┌──────┤  a  ├──────┐
        │      └─────┘      │
     ┌──┴──┐             ┌──┴──┐
     │  b  │             │  a  │
     └──┬──┘             └──┬──┘
   ┌────┴────┐         ┌────┴────┐
┌──┴──┐   ┌──┴──┐   ┌──┴──┐   ┌──┴──┐
│  c  │   │  d  │   │  b  │   │ ... │
└─────┘   └─────┘   └──┬──┘   └─────┘
                  ┌────┴────┐
               ┌──┴──┐   ┌──┴──┐
               │  c  │   │  d  │
               └─────┘   └─────┘
```

### 6.128.2 - 2025-03-10

[pandas extra](reference/strategies.md#hypothesis-pandas)의 여러 전략에 대한 입력 유효성 검사를 개선하여, `OverflowError` 대신 도움이 되는 `InvalidArgument`를 발생시키도록 합니다.

최근의 [문자열 생성 업그레이드](#v6-128-0) 덕분에 발견되었습니다.

### 6.128.1 - 2025-03-09

명확성을 위해 몇몇 내부 클래스의 이름을 변경합니다.

### 6.128.0 - 2025-03-09

[`text()`](reference/strategies.md#hypothesis.strategies.text "hypothesis.strategies.text")가 이제 버그를 찾을 가능성이 높은 미리 선택된 문자열 목록에서 가끔 값을 생성합니다. 여기에는 합자(ligature), 오른쪽에서 왼쪽 및 위에서 아래로 쓰는 텍스트, 이모지, 이모지 수정자, `"Infinity"`, `"None"`, `"FALSE"` 같은 문자열과 그 밖의 흥미로운 것들이 포함됩니다. 이는 탐색 공간이 너무 커서 균일 샘플링이 그다지 효과적이지 않은 전체 유니코드 범위를 테스트할 때 특히 유용합니다.

물론 이렇게 생성된 예제도 평소와 똑같이 축소됩니다. Hypothesis가 이런 문자열을 생성하는 것은 이전에도 항상 가능했으며, 이 변경 이후 가능성이 더 높아졌을 뿐입니다. 외부에서 보면 Hypothesis가 예제를 완전히 무작위로 생성한 것과 같습니다.

이 목록의 기반이 된 [Big List of Naughty Strings](https://github.com/minimaxir/big-list-of-naughty-strings), [Text Rendering Hates You](https://faultlore.com/blah/text-hates-you/), [Text Editing Hates You Too](https://lord.io/text-editing-hates-you-too/)에 깊이 감사드립니다.

### 6.127.9 - 2025-03-06

이제 연속된 `|` 조합을 평탄화하여 [`one_of()`](reference/strategies.md#hypothesis.strategies.one_of "hypothesis.strategies.one_of") 전략에 더 나은 문자열 표현을 제공합니다. 예를 들면 다음과 같습니다.

```pycon
>>> st.integers() | st.text() | st.booleans()
# previously: one_of(one_of(integers(), text()), booleans())
one_of(integers(), text(), booleans())
```

복잡한 [`one_of()`](reference/strategies.md#hypothesis.strategies.one_of "hypothesis.strategies.one_of") 구성을 더 쉽게 추적할 수 있도록, [`one_of()`](reference/strategies.md#hypothesis.strategies.one_of "hypothesis.strategies.one_of")의 명시적 호출은 평탄화하지 않은 채로 둡니다.

```pycon
>>> st.one_of(st.integers(), st.one_of(st.text(), st.booleans()))
one_of(integers(), one_of(text(), booleans()))
```

모호함을 피하기 위해 전체 `one_of`를 사용하는 `.filter` 또는 `.map` 호출이 포함된 repr과의 일관성을 위해, repr에 (`integers() | text() | ...` 대신) `one_of`를 출력합니다.

### 6.127.8 - 2025-03-06

이 패치는 `"zzzabc"`처럼 중복된 요소를 포함하는 [`text()`](reference/strategies.md#hypothesis.strategies.text "hypothesis.strategies.text") 및 [`binary()`](reference/strategies.md#hypothesis.strategies.binary "hypothesis.strategies.binary") 값의 축소 동작을 개선합니다. 또한 서로 다른 두 [`text()`](reference/strategies.md#hypothesis.strategies.text "hypothesis.strategies.text") 전략에서 같은 문자가 뽑혀야 발생하는 버그의 축소도 개선합니다.

### 6.127.7 - 2025-03-05

`.filter` 조건 함수의 인수 타입을 더 이상 보장하지 않던 [버전 6.125.1](#v6-125-1)의 타입 힌트 회귀를 수정합니다 ([issue #4269](https://github.com/HypothesisWorks/hypothesis/issues/4269)).

```python
# x was previously Unknown, but is now correctly guaranteed to be int
st.integers().filter(lambda x: x > 0)
```

### 6.127.6 - 2025-03-04

이 패치는 [`Phase.target`](reference/api.md#hypothesis.Phase.target "hypothesis.Phase.target")의 성능을 조정하여, 생성을 마치는 편이 나은 일부 테스트 케이스를 중단하지 않도록 합니다.

### 6.127.5 - 2025-03-03

이 패치는 [`Protocol`](../python/library/typing.md#typing.Protocol "(in Python v3.15)")과 관련된 특정 타입에서 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")이 오류를 발생시키던 버그를 수정합니다 ([issue #4194](https://github.com/HypothesisWorks/hypothesis/issues/4194)).

### 6.127.4 - 2025-03-02

이 패치는 임시(provisional) [`domains()`](reference/strategies.md#hypothesis.provisional.domains "hypothesis.provisional.domains") 전략이 사용하는, 저장소에 포함된 [최상위 도메인 목록](https://www.iana.org/domains/root/db)을 업데이트합니다.

### 6.127.3 - 2025-02-28

비표준 NaN 부동소수점 값의 축소를 개선합니다 ([issue #4277](https://github.com/HypothesisWorks/hypothesis/issues/4277)).

### 6.127.2 - 2025-02-24

[버전 6.126.0](#v6-126-0)의 pub-sub 데이터베이스 구현에 대한 타입 힌트를 조정하고, 구현에 남아 있던 디버그 출력을 제거합니다.

### 6.127.1 - 2025-02-23

일반 전략에서 뽑은 값과 같은 값을 가진 [`Bundle`](reference/api.md#hypothesis.stateful.Bundle "hypothesis.stateful.Bundle") 참조가 혼란스럽게 표시되지 않도록 하여, [상태 기반 테스트](reference/api.md#stateful)에서 출력되는 반례의 명확성을 개선합니다.

예를 들어 이제 다음과 같이 출력합니다.

```python
a_0 = state.add_to_bundle(a=0)
state.unrelated(value=0)
```

이전의 다음 출력을 대체합니다.

```python
a_0 = state.add_to_bundle(a=0)
state.unrelated(value=a_0)
```

이는 `unrelated` 규칙이 `a` 번들이 아니라 [`integers()`](reference/strategies.md#hypothesis.strategies.integers "hypothesis.strategies.integers") 같은 일반 전략에서 뽑는 경우입니다.

### 6.127.0 - 2025-02-23

이 릴리스는 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")과 [`register_type_strategy()`](reference/strategies.md#hypothesis.strategies.register_type_strategy "hypothesis.strategies.register_type_strategy")에 (python 3.12에서 새로 추가된) [`type`](../python/reference/simple_stmts.md#type "(in Python v3.15)") 문으로 만든 타입 별칭에 대한 지원을 추가합니다.

### 6.126.0 - 2025-02-18

[Hypothesis 데이터베이스](reference/api.md#database)가 이제 `.add_listener`와 `.remove_listener`를 통해 데이터베이스의 변경을 효율적으로 수신하는 pub-sub 인터페이스를 지원합니다. Hypothesis와 함께 제공되는 모든 데이터베이스가 이 인터페이스를 지원하지만, 사용자 지정 데이터베이스 서브클래스에서는 이를 구현하지 않아도 됩니다. 지원하지 않는 데이터베이스에서 수신하려고 하면 Hypothesis가 경고합니다.

이 기능은 현재 다운스트림인 [hypofuzz](https://github.com/zac-hd/hypofuzz)에서만 사용됩니다.

### 6.125.3 - 2025-02-11

일부 내부 캐시 동작의 공유를 개선합니다.

### 6.125.2 - 2025-02-06

성능을 최적화하고(속도 약 5% 향상) 오류 메시지의 문구를 명확히 합니다.

### 6.125.1 - 2025-02-03

[버전 6.124.4](#v6-124-4) 무렵부터 `st.floats(min_value=0.0)`에 대해 `-0.0`을 생성할 수 있던 버그를 수정합니다. 이는 건전하지 않은(unsound) 동작이었습니다.

### 6.125.0 - 2025-02-03

`hypothesis.extra.array_api`에서 인식하는 Array API 버전 목록에 2024.12를 추가합니다.

### 6.124.9 - 2025-02-01

실험적인 [Hypothesis의 대체 백엔드](extensions.md#alternative-backends)의 등록이 이제 `hypothesis.internal.conjecture.data.AVAILABLE_PROVIDERS` 대신 `hypothesis.internal.conjecture.providers.AVAILABLE_PROVIDERS`를 통해 이루어집니다.

### 6.124.8 - 2025-02-01

더 나은 타입 힌트를 위해 일부 내부를 리팩터링합니다.

### 6.124.7 - 2025-01-25

내부 이름 변경.

### 6.124.6 - 2025-01-25

내부 타입 힌트에 대한 추가 작업.

### 6.124.5 - 2025-01-25

일부 상태 기반 내부 요소에 더 쉽게 접근할 수 있도록 하는 내부 리팩터링.

### 6.124.4 - 2025-01-25

내부 입력 생성을 리팩터링했습니다. 테스트 입력의 분포에는 아무 변화가 없어야 합니다. 변화를 발견하면 이슈를 열어 주세요!

### 6.124.3 - 2025-01-24

일부 Hypothesis 내부 요소가 이제 입력 크기의 척도로 선택이 소비한 엔트로피 대신 선택의 수를 사용합니다. 이로 인한 큰 동작 변화는 없을 것으로 예상합니다.

### 6.124.2 - 2025-01-21

테스트 케이스에 대한 내부 캐싱 로직을 개선합니다.

### 6.124.1 - 2025-01-18

[fuzz_one_input](reference/api.md#fuzz-one-input)이 이제 [대체 백엔드](extensions.md#alternative-backends)를 사용하여 구현됩니다. 이로써 퍼저가 제공한 바이트 문자열의 해석이 퍼저의 변이에 더 가까워져 변이가 더 안정적으로 작동합니다. 앞으로 이 백엔드 기능을 사용하여 퍼징 통합(예: [atheris 이슈 #20](https://github.com/google/atheris/issues/20))을 개선하기를 기대합니다!

### 6.124.0 - 2025-01-16

[Hypothesis 예제 데이터베이스](reference/api.md#database)가 이제 예제를 저장하는 데 새로운 내부 형식을 사용합니다. 이 새 형식은 이전 형식과 호환되지 않으므로 저장된 항목은 이전되지 않습니다.

데이터베이스는 때때로 무효화될 수 있는 캐시로 생각하는 것이 가장 좋습니다. 정확성을 위해 데이터베이스에 의존하는 대신 [`@example`](reference/api.md#hypothesis.example "hypothesis.example")을 사용하여 명시적 예제를 지정하는 것을 권장합니다. (CI의 [`GitHubArtifactDatabase`](reference/api.md#hypothesis.database.GitHubArtifactDatabase "hypothesis.database.GitHubArtifactDatabase") 데이터베이스를 로컬 환경에 연결하는 경우처럼) 여러 환경에서 데이터베이스를 사용할 때는, 재현성을 최대한 높이기 위해 가능하면 각 환경에서 같은 버전의 Hypothesis를 사용하는 것을 권장합니다.

### 6.123.17 - 2025-01-13

이 패치는 불안정한(flaky) 오류 보고의 특정 특수 사례를 개선합니다 ([issue #4183](https://github.com/HypothesisWorks/hypothesis/issues/4183) 및 [issue #4228](https://github.com/HypothesisWorks/hypothesis/issues/4228)).

### 6.123.16 - 2025-01-13

정수 및 부동소수점 축소 패스 중 하나의 경계 사례를 개선합니다.

### 6.123.15 - 2025-01-11

버그가 발생하려면 일정한 상대적 차이가 필요한 정수에 대한 축소 패스 중 하나를 개선합니다.

### 6.123.14 - 2025-01-11

[`Verbosity`](reference/api.md#hypothesis.Verbosity "hypothesis.Verbosity")가 `verbose` 이상일 때 [Hypothesis의 대체 백엔드](extensions.md#alternative-backends)의 심볼릭 값을 실현하지 않도록 합니다.

### 6.123.13 - 2025-01-09

추가적인 내부 코드 리팩터링.

### 6.123.12 - 2025-01-09

[`DirectoryBasedExampleDatabase`](reference/api.md#hypothesis.database.DirectoryBasedExampleDatabase "hypothesis.database.DirectoryBasedExampleDatabase")가 이제 데이터베이스 항목을 나타내는 파일을 원자적으로 생성하여, 파일이 생성되었지만 아직 기록되지 않은 아주 짧은 중간 상태를 방지합니다.

### 6.123.11 - 2025-01-09

내부 코드 리팩터링.

### 6.123.10 - 2025-01-09

[대체 백엔드](extensions.md#alternative-backends)가 특정한 경우에 `hypothesis.errors.BackendCannotProceed`를 발생시켜 생기던 버그를 수정합니다.

### 6.123.9 - 2025-01-08

프리티 프린터에 내부 타입 힌트를 추가합니다.

### 6.123.8 - 2025-01-08

축소기에는 합이 특정 값이 되어야 하는 정수를 대상으로 하는 패스가 있습니다. 이 패치는 그 패스를 부동소수점 수로도 확장합니다.

### 6.123.7 - 2025-01-07

내부 타입 힌트 추가 및 리팩터링.

### 6.123.6 - 2025-01-07

[`@reproduce_failure()`](reference/api.md#hypothesis.reproduce_failure "hypothesis.reproduce_failure")가 이제 실패를 표현하는 데 더 새로운 내부 인터페이스를 사용합니다. 다시 말하지만, 이 표현은 버전 간에 또는 테스트가 변경될 때 안정적으로 유지되도록 의도된 것이 아닙니다.

### 6.123.5 - 2025-01-07

타입이 지정된 선택 시퀀스를 위한 내부 코드 리팩터링 ([issue #3921](https://github.com/HypothesisWorks/hypothesis/issues/3921)). 축소에 좋지도 나쁘지도 않은 영향이 약간 있을 수 있습니다.

### 6.123.4 - 2025-01-06

이 패치는 값이 실패와 관련이 없는 긴 문자열이나 바이트 시퀀스를 포함하는 축소를 개선합니다.

### 6.123.3 - 2025-01-06

이 릴리스는 [`one_of()`](reference/strategies.md#hypothesis.strategies.one_of "hypothesis.strategies.one_of")를 사용하는 전략의 축소를 더욱 개선하여, 축소기가 전략의 분기 사이를 더 안정적으로 이동할 수 있게 합니다.

### 6.123.2 - 2024-12-27

축소기가 이제 실패하는 예제의 순서를 정할 때 타입이 지정된 선택 시퀀스 ([issue #3921](https://github.com/HypothesisWorks/hypothesis/issues/3921))를 사용합니다. 그 결과 Hypothesis가 일부 테스트에서 이제 다른 최소 실패 예제를 보고할 수 있습니다. 대부분의 경우는 바뀌지 않을 것으로 예상합니다.

### 6.123.1 - 2024-12-24

`.hypothesis` 디렉터리에서 테스트를 검색하게 되는 방식으로 Pytest의 `norecursedirs` 설정 옵션을 지정하면 pytest 플러그인이 이제 경고를 발생시킵니다. 이는 테스트 수집을 느리게 하는 실수를 했다는 확실한 신호이며, 대개 설정이 실제로는 무시 패턴 집합을 대체하는데도 확장한다고 가정한 경우입니다. ([issue #4200](https://github.com/HypothesisWorks/hypothesis/issues/4200))

### 6.123.0 - 2024-12-23

[`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")이 이제 타입 어노테이션이 있는 경우 필수 위치 전용 인수가 있는 생성자를 처리할 수 있습니다. 이전에는 키워드로만 인수를 전달했습니다.

### 6.122.7 - 2024-12-23

이 패치는 내부 표현을 타입이 지정된 선택 시퀀스로 마이그레이션하기 위한 기반을 마련합니다 ([issue #3921](https://github.com/HypothesisWorks/hypothesis/issues/3921))

### 6.122.6 - 2024-12-21

이 패치는 부동소수점 수의 범위 제한(clamping)과 관련된 일부 내부 코드를 정리합니다.

### 6.122.5 - 2024-12-20

이 릴리스는 일부 경우, 특히 [`one_of()`](reference/strategies.md#hypothesis.strategies.one_of "hypothesis.strategies.one_of")를 사용하는 전략의 축소를 개선합니다. 일반적으로 축소 속도가 빨라지며, 경우에 따라 최종 결과도 개선될 수 있습니다.

### 6.122.4 - 2024-12-19

이 패치는 임시(provisional) [`domains()`](reference/strategies.md#hypothesis.provisional.domains "hypothesis.provisional.domains") 전략과 그 파생 전략인 [`urls()`](reference/strategies.md#hypothesis.provisional.urls "hypothesis.provisional.urls") 및 [`emails()`](reference/strategies.md#hypothesis.strategies.emails "hypothesis.strategies.emails")의 생성 성능을 개선합니다.

### 6.122.3 - 2024-12-08

이 패치는 오류 및 경고 메시지를 개선합니다.

- `st.text("ascii")`에 대한 경고를 추가합니다. 아마도 `st.text(st.characters(codec="ascii"))`를 의도했을 것입니다. `"utf-8"`도 마찬가지입니다.
- `Unsatisfiable` 오류 메시지에서 해결 방법을 권장합니다.
- 추가 키워드 인수가 주어져 `@given`이 오류를 발생시키고 그 키워드가 `max_examples` 같은 설정 이름과 일치하면, 대신 `@settings(max_examples=...)`를 사용하도록 권장합니다.

### 6.122.2 - 2024-12-08

이 패치는 문서의 오래된 외부 링크 일부를 업데이트합니다.

### 6.122.1 - 2024-12-01

[`collections.abc.Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")에 대한 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")이 `None`을 반환하던 문제를 수정합니다.

### 6.122.0 - 2024-11-29

이 릴리스는 [Hypothesis의 대체 백엔드](extensions.md#alternative-backends)에서 사용할 수 있도록 내부 `PrimitiveProvider` 인터페이스에 `.span_start()`와 `.span_end()` 메서드를 추가합니다.

### 6.121.2 - 2024-11-29

이 패치는 자동 포매팅 도구를 업데이트하여 API 변경 없이 코드 스타일을 개선합니다.

### 6.121.1 - 2024-11-29

이 릴리스는 [`hypothesis.stateful.Bundle`](reference/api.md#hypothesis.stateful.Bundle "hypothesis.stateful.Bundle")의 이전 표현을 되살리며, [PR #4124](https://github.com/HypothesisWorks/hypothesis/pull/4124)의 변경 대부분을 되돌립니다.

### 6.121.0 - 2024-11-28

이 릴리스는 래핑된 데이터베이스에 대한 쓰기를 백그라운드 스레드로 미루는 새로운 데이터베이스 백엔드 [`BackgroundWriteDatabase`](reference/api.md#hypothesis.database.BackgroundWriteDatabase "hypothesis.database.BackgroundWriteDatabase")를 추가합니다. 이를 통해 [fuzz_one_input](reference/api.md#fuzz-one-input)처럼 성능이 중요한 환경에서 오버헤드가 낮은 쓰기가 가능합니다.

### 6.120.0 - 2024-11-27

- 이 릴리스는 `max_examples`가 낮을 때의 입력 분포를 변경합니다. 이전에는 속성에 대한 초기 입력은 작아야 한다는 이유로 적어도 처음 10개의 입력을 생성할 때 입력 크기를 제한했습니다. 그러나 이 때문에 `max_examples=10`인 속성은 전부 작은 입력으로만 구성되었습니다. 이 패치는 이러한 속성에 대한 입력이 입력 공간을 더 잘 대표하도록 엄격한 하한을 제거합니다.
- 사용자가 `strategy.example`을 통해 대화형 입력을 요청하면, 100개의 입력 묶음을 생성하여 캐시하고 첫 번째 입력을 반환합니다. 이는 전략이 크거나 예제가 몇 개만 필요할 때 비용이 클 수 있습니다. 이 릴리스는 묶음 크기를 10으로 낮춰 `strategy.example`의 속도를 개선합니다.

### 6.119.4 - 2024-11-22

이 패치는 [6.99.13 - 2024-03-24](#v6-99-13)부터 (`data.draw`를 통해) 대화형으로 생성된 값만 [관측성 출력](reference/integrations.md#observability)의 `arguments` 필드에 보고되던 버그를 수정합니다. 이제 모든 값이 보고됩니다.

### 6.119.3 - 2024-11-17

Hypothesis는 더 유익한 오류 메시지를 표시하기 위해 [`Phase.shrink`](reference/api.md#hypothesis.Phase.shrink "hypothesis.Phase.shrink") 및 [`Phase.explain`](reference/api.md#hypothesis.Phase.explain "hypothesis.Phase.explain") 단계에서 커버리지 정보를 수집합니다. 3.12+에서는 여기에 [`sys.monitoring`](../python/library/sys.monitoring.md#module-sys.monitoring "(in Python v3.15)")을 사용합니다. 이 패치는 필요하지 않은 이벤트를 비활성화하여 3.12+에서 커버리지 수집의 성능을 개선합니다.

### 6.119.2 - 2024-11-17

이 패치는 IR을 사용하는 향후 작업을 준비하기 위해 일부 내부를 리팩터링합니다 ([issue #3921](https://github.com/HypothesisWorks/hypothesis/issues/3921)).

### 6.119.1 - 2024-11-15

이 패치는 (새로운 입력 생성과 관련된) 내부 요소를 IR 계층으로 더 마이그레이션합니다 ([issue #3921](https://github.com/HypothesisWorks/hypothesis/issues/3921)).

### 6.119.0 - 2024-11-15

이 릴리스는 Hypothesis의 ExceptionGroup 처리를 개선합니다. 이제 그룹 안에 있는 마커 감지를 인식할 수 있으며 이를 해결하려고 시도합니다. 이 처리는 아직 진행 중인 작업이며 경계 사례를 최적으로 처리하지 못할 수 있다는 점에 유의하세요. 문제나 예기치 않은 동작이 발생하면 이슈를 열어 주세요.

### 6.118.9 - 2024-11-15

예정된 변경을 준비하기 위한 내부 리팩터링.

### 6.118.8 - 2024-11-12

내부 이름 변경.

### 6.118.7 - 2024-11-10

이 패치는 [mypy](https://pypi.org/project/mypy/) 업데이트에 따라 일부 `# type: ignore` 주석을 제거합니다.

### 6.118.6 - 2024-11-10

Hypothesis가 테스트 데이터베이스에서 이전에 완전히 축소된 것으로 알려진 예제를 재생할 때, 더 이상 다시 축소하려고 하지 않습니다.

테스트를 다시 실행할 때 축소가 상당한 지연을 일으킬 수 있었으므로, 느린 테스트의 개발 워크플로 속도가 크게 빨라질 것입니다.

일부 드문 경우 예제 품질이 약간 떨어질 수 있습니다. 이는 테스트 실행 시간 개선을 위해 받아들일 만한 절충으로 판단했습니다.

### 6.118.5 - 2024-11-10

이 패치는 필요하지 않을 일부 문자열 표현의 계산을 피하여 속도를 약간 높입니다([issue #4139](https://github.com/HypothesisWorks/hypothesis/issues/4139)의 일부).

### 6.118.4 - 2024-11-10

이 패치는 [목표 지향 속성 기반 테스트](reference/api.md#targeted)의 최적화 알고리즘을 IR 계층으로 마이그레이션합니다 ([issue #3921](https://github.com/HypothesisWorks/hypothesis/issues/3921)). 이로써 [`hypothesis.target()`](reference/api.md#hypothesis.target "hypothesis.target")을 사용하는 테스트의 탐색 동작이 어느 정도 달라지고 (바라건대 개선될) 것입니다.

### 6.118.3 - 2024-11-10

이 패치는 내부 Hypothesis 코드에 타입 힌트를 더 추가합니다.

### 6.118.2 - 2024-11-09

이 패치는 [`Phase.explain`](reference/api.md#hypothesis.Phase.explain "hypothesis.Phase.explain") 단계를 IR 계층으로 마이그레이션합니다 ([issue #3921](https://github.com/HypothesisWorks/hypothesis/issues/3921)). 속도와 정밀도가 모두 개선될 것입니다.

### 6.118.1 - 2024-11-09

이 패치는 입력이 너무 커서 생성을 마칠 수 없다고 판단하는 방식과 관련된 일부 내부를 업데이트합니다.

### 6.118.0 - 2024-11-08

[`urls()`](reference/strategies.md#hypothesis.provisional.urls "hypothesis.provisional.urls") 전략이 더 이상 포트 번호가 0인 URL을 생성하지 않습니다.

이 변경은 생성된 URL이 적어도 이론상으로는 가져올 수 있어야 한다는 생각에서 비롯되었습니다. 포트 번호 0은 특수합니다. 서버가 포트 0에 바인딩하면 커널이 대신 사용되지 않는 0이 아닌 포트를 할당합니다. 즉, 서버가 실제로 포트 0에서 수신 대기하는 것은 불가능합니다. 이 동기는 [`urls()`](reference/strategies.md#hypothesis.provisional.urls "hypothesis.provisional.urls") 문서에 간략히 설명되어 있습니다.

[issue #4157](https://github.com/HypothesisWorks/hypothesis/issues/4157)을 수정한 @gmacon님께 감사드립니다!

### 6.117.0 - 2024-11-07

설정 프로필의 동작을 변경하여, 현재 로드된 프로필을 다시 등록하면 자동으로 다시 로드됩니다. 이전에는 다시 로드해야 했습니다.

특히 이는 “ci” 프로필을 등록하면 Hypothesis가 CI에서 실행 중임을 감지할 때 해당 프로필이 자동으로 사용된다는 의미입니다.

### 6.116.0 - 2024-11-01

Hypothesis가 이제 CI 서버에서 실행 중인지 감지하고, 그런 경우 CI 실행에 더 적합한 기본 설정을 제공합니다.

### 6.115.6 - 2024-10-30

이 패치는 보기 좋은 출력(pretty printing) 로직의 우선순위를 변경하여, dataclass처럼 출력하는 방식 등보다 사용자가 제공한 출력 메서드를 항상 우선하여 사용합니다.

### 6.115.5 - 2024-10-23

이 패치는 [`from_type(type)`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type") 출력의 다양성을 복원합니다 ([issue #4144](https://github.com/HypothesisWorks/hypothesis/issues/4144)).

### 6.115.4 - 2024-10-23

이 릴리스는 중첩 클래스의 보기 좋은 출력을 개선하여 출력되는 표현에 외부 클래스 이름을 포함합니다.

### 6.115.3 - 2024-10-16

이 패치는 `min_value`와 `max_value`가 특정 값일 때 [`integers()`](reference/strategies.md#hypothesis.strategies.integers "hypothesis.strategies.integers")에서 값을 생성하면 오류가 발생하던 [버전 6.115.2](#v6-115-2)의 회귀를 수정합니다.

### 6.115.2 - 2024-10-14

이 릴리스는 [`integers()`](reference/strategies.md#hypothesis.strategies.integers "hypothesis.strategies.integers")의 끝점 가중치 상향을 IR의 `weights` 매개변수에 통합하여 정수 축소를 개선합니다 ([issue #3921](https://github.com/HypothesisWorks/hypothesis/issues/3921)).

(현재는 명시적으로 불안정한) [Hypothesis의 대체 백엔드](extensions.md#alternative-backends)의 일부로 대체 백엔드를 유지 관리하고 있다면, 이 릴리스는 `draw_integer`에 대한 `weights` 매개변수의 타입을 변경하므로 호환성을 깨는 변경이 될 수 있습니다.

### 6.115.1 - 2024-10-14

이 패치는 [pydantic.types.condate](https://docs.pydantic.dev/latest/api/types/#pydantic.types.condate)를 사용하는 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")의 성능을 개선합니다 ([issue #4000](https://github.com/HypothesisWorks/hypothesis/issues/4000)).

### 6.115.0 - 2024-10-12

반증 예제를 출력할 때 dataclass와 attrs 클래스의 포매팅을 개선합니다.

### 6.114.1 - 2024-10-10

이 패치는 남은 타입 어노테이션을 Python 3.9 구문으로 업그레이드합니다.

### 6.114.0 - 2024-10-09

이 릴리스는 [2024-10-07에 수명이 종료된](https://devguide.python.org/versions/) Python 3.8에 대한 지원을 중단합니다.

### 6.113.0 - 2024-10-09

이 릴리스는 [Hypothesis의 대체 백엔드](extensions.md#alternative-backends)에서 사용할 불안정한 API인 `hypothesis.errors.BackendCannotProceed`를 추가합니다.

### 6.112.5 - 2024-10-08

이 릴리스는 [`hypothesis.stateful.Bundle`](reference/api.md#hypothesis.stateful.Bundle "hypothesis.stateful.Bundle")이 [`.flatmap()`](reference/strategies.md#hypothesis.strategies.SearchStrategy.flatmap "hypothesis.strategies.SearchStrategy.flatmap") 기능과 제대로 작동하지 않던 회귀를 수정합니다 ([issue #4128](https://github.com/HypothesisWorks/hypothesis/issues/4128)).

### 6.112.4 - 2024-10-06

이 패치는 `git apply`와 `patch`가 모두 기본적으로 작동하도록 `@example(...)` 패치의 경로를 조정합니다.

### 6.112.3 - 2024-10-05

이 릴리스는 내부적으로 더 일관된 표현을 갖도록 [`hypothesis.stateful.Bundle`](reference/api.md#hypothesis.stateful.Bundle "hypothesis.stateful.Bundle")의 내부를 리팩터링합니다.

### 6.112.2 - 2024-09-29

이 패치는 발생한 예외의 `__context__` 어트리뷰트가 순환으로 이어질 때 발생하던 내부 오류를 수정합니다 ([issue #4115](https://github.com/HypothesisWorks/hypothesis/issues/4115)).

### 6.112.1 - 2024-09-13

이 패치는 최근의 numpy 변경(현재 numpy의 나이틀리 릴리스에만 있음) 이후 더 이상 올바르지 않게 된, numpy의 타이핑에 대한 내부 단언문을 제거합니다.

### 6.112.0 - 2024-09-05

이 릴리스는 IR 계층에 가변 너비 바이트에 대한 지원을 추가합니다 ([issue #3921](https://github.com/HypothesisWorks/hypothesis/issues/3921)). 이로써 [`binary()`](reference/strategies.md#hypothesis.strategies.binary "hypothesis.strategies.binary")를 사용하는 모든 곳에서 성능이 개선될 것입니다. (현재는 명시적으로 불안정한) [Hypothesis의 대체 백엔드](extensions.md#alternative-backends)의 일부로 대체 백엔드를 유지 관리하고 있다면, 이 릴리스는 `draw_*` 인터페이스를 변경하므로 호환성을 깨는 변경이 될 수 있습니다.

### 6.111.2 - 2024-08-24

이 패치에는 일부 내부 코드 정리가 포함되어 있습니다. 사용자에게 보이는 변경은 없습니다.

### 6.111.1 - 2024-08-15

이 패치는 한 전략에서 다른 전략으로의 ‘미끄러짐(slip)’이 관련된 경우의 축소를 개선합니다. 고도로 복합적인 전략이 이 변경의 혜택을 가장 많이 받을 것입니다.

이 패치는 또한 <https://code.djangoproject.com/ticket/35683> 을 피하기 위해 [`from_model()`](reference/strategies.md#hypothesis.extra.django.from_model "hypothesis.extra.django.from_model")이 생성하는 [`datetime.datetime`](../python/library/datetime.md#datetime.datetime "(in Python v3.15)")의 범위를 줄입니다.

### 6.111.0 - 2024-08-11

[Hypothesis의 대체 백엔드](extensions.md#alternative-backends)가 이제 `.observe_test_case()`와 `observe_information_message()` 메서드를 구현하여 백엔드 전용 메타데이터와 메시지를 [관측성 출력](reference/integrations.md#observability)에 기록할 수 있습니다([issue #3845](https://github.com/HypothesisWorks/hypothesis/issues/3845) 및 [hypothesis-crosshair#22](https://github.com/pschanely/hypothesis-crosshair/issues/22)).

### 6.110.2 - 2024-08-11

[`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")에서 [`TypeVar`](../python/library/typing.md#typing.TypeVar "(in Python v3.15)")의 `__default__` 필드를 지원하고 [typing-extensions](https://pypi.org/project/typing-extensions/)의 동일한 필드도 지원합니다.

### 6.110.1 - 2024-08-08

[`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")에서 [`TypeIs`](../python/library/typing.md#typing.TypeIs "(in Python v3.15)") 타입에 대한 더 나은 오류 메시지를 추가합니다.

### 6.110.0 - 2024-08-07

[`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")에서 [`LiteralString`](../python/library/typing.md#typing.LiteralString "(in Python v3.15)")을 지원합니다.

### 6.109.1 - 2024-08-07

이 패치는 내부 conjecture 엔진에 타입 힌트를 추가하는 작업을 진전시킵니다 ([issue #3074](https://github.com/HypothesisWorks/hypothesis/issues/3074)).

### 6.109.0 - 2024-08-07

이 릴리스는 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")에서 [`TypedDict`](../python/library/typing.md#typing.TypedDict "(in Python v3.15)") 값 타입에 [`Annotated`](../python/library/typing.md#typing.Annotated "(in Python v3.15)") 및 `ReadOnly` 타입을 사용할 수 있게 합니다.

### 6.108.10 - 2024-08-06

이 패치는 CPython 나이틀리 빌드인 3.14.0 프리 알파에서 [attrs==24.1.0](https://pypi.org/project/attrs/)와의 호환성을 수정합니다 ([issue #4067](https://github.com/HypothesisWorks/hypothesis/issues/4067)).

### 6.108.9 - 2024-08-05

이 패치는 소수의 매우 큰 추출이 관련된 드문 상황에서 실제로 위반될 수 있던 단언문을 제거합니다.

### 6.108.8 - 2024-08-04

이 패치는 내부 캐시 구현을 조정하여 예제 생성 성능을 개선합니다.

### 6.108.7 - 2024-08-04

이 패치는 특이한 숫자에 대한 프리티 프린터를 개선합니다.

- 신호 NaN(signalling NaN)은 이제 [`struct`](../python/library/struct.md#module-struct "(in Python v3.15)") 모듈을 사용하여 16진수 정수로부터 변환하는 방식으로 정확한 값을 표시합니다
- CPython은 DDOS 공격을 완화하기 위해 [정수와 문자열 간 변환을 제한합니다](https://docs.python.org/3/library/stdtypes.html#integer-string-conversion-length-limitation). 이제 매우 큰 정수에는 16진수를 사용하고, 10자리 이상의 정수에는 밑줄 구분자를 포함합니다.

### 6.108.6 - 2024-08-04

이 패치는 실패하지 않는 예제에 대한 보기 좋은 출력 오버헤드를 피하여 일부 경우 생성 속도를 개선합니다.

### 6.108.5 - 2024-07-28

이 패치는 예제 수가 많고 특정 `{min, max}_value` 매개변수를 지정한 [`integers()`](reference/strategies.md#hypothesis.strategies.integers "hypothesis.strategies.integers")를 사용할 때 드물게 발생하던 내부 오류를 수정합니다 ([pull request #4059](https://github.com/HypothesisWorks/hypothesis/pull/4059)).

### 6.108.4 - 2024-07-22

이 패치는 테스트 실행 중에 hypothesis가 모킹된 `time.perf_counter`에 접근할 수 있던 문제를 해결합니다 ([issue #4051](https://github.com/HypothesisWorks/hypothesis/issues/4051)).

### 6.108.3 - 2024-07-22

일부 오류 처리 및 보고 코드에 대한 내부 전용의 사소한 정리.

### 6.108.2 - 2024-07-15

이 패치는 [`hypothesis.target()`](reference/api.md#hypothesis.target "hypothesis.target")이 작동하지 않는 대체 백엔드에서 이를 비활성화합니다.

### 6.108.1 - 2024-07-14

이 패치는 임시(provisional) [`domains()`](reference/strategies.md#hypothesis.provisional.domains "hypothesis.provisional.domains") 전략이 사용하는, 저장소에 포함된 [최상위 도메인 목록](https://www.iana.org/domains/root/db)을 업데이트합니다.

### 6.108.0 - 2024-07-13

이 패치는 대부분의 `Flaky` 오류가 [`ExceptionGroup`](../python/builtins/exceptions.md#ExceptionGroup "(in Python v3.15)")을 사용하도록 변경하여, 이러한 오류의 표현을 더 쉽게 이해할 수 있게 합니다.

### 6.107.0 - 2024-07-13

[`from_regex()`](reference/strategies.md#hypothesis.strategies.from_regex "hypothesis.strategies.from_regex")의 `alphabet=` 인수가 이제 [`characters()`](reference/strategies.md#hypothesis.strategies.characters "hypothesis.strategies.characters") 전략과 [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from") 전략을 각각 받는 것에 더해 이들의 유니언도 받습니다.

이 패치는 또한 정규식 패턴에 `|`가 포함되어 있으면 `text(...).filter(re.compile(...).match)`가 일치하지 않는 인스턴스를 생성할 수 있던 버그를 수정합니다 ([issue #4008](https://github.com/HypothesisWorks/hypothesis/issues/4008)).

### 6.106.1 - 2024-07-12

이 패치는 프리티 프린터를 개선합니다 ([issue #4037](https://github.com/HypothesisWorks/hypothesis/issues/4037)).

또한 [버전 6.72](#v6-72-0)의 `HealthCheck.all()`용 codemod를 수정합니다. 이 codemod는 대신 `Healthcheck.all()`을 수정하려 하고 있었습니다. 소문자 `c`에 주목하세요! 테스트에도 같은 오타가 있었기 때문에 모든 것이 괜찮아 보였습니다… [issue #4030](https://github.com/HypothesisWorks/hypothesis/issues/4030)이 나오기 전까지는요.

### 6.106.0 - 2024-07-12

이 릴리스는 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")과 [`arrays()`](reference/strategies.md#hypothesis.extra.numpy.arrays "hypothesis.extra.numpy.arrays")에서 `np.float64 | np.complex128` 같은 [numpy](https://pypi.org/project/numpy/) dtype의 유니언에 대한 지원을 개선합니다 ([issue #4041](https://github.com/HypothesisWorks/hypothesis/issues/4041)).

### 6.105.2 - 2024-07-12

이 패치는 특정 불안정한(flaky) 오류의 보고를 개선합니다.

### 6.105.1 - 2024-07-07

이 패치는 대체 백엔드([Hypothesis의 대체 백엔드](extensions.md#alternative-backends))에 대한 실험적 지원을 계속 발전시킵니다. 자세한 내용은 [pull request #4029](https://github.com/HypothesisWorks/hypothesis/pull/4029)를 참조하세요.

### 6.105.0 - 2024-07-04

이 릴리스는 Django 5.0에 대한 지원을 개선하고, 수명이 종료된 Django 버전(< 4.2)에 대한 지원을 중단합니다.

이 기여를 해 주신 Joshua Munn님께 감사드립니다.

### 6.104.4 - 2024-07-04

내부 캐시 구현을 정리합니다.

### 6.104.3 - 2024-07-04

이 패치는 자동 포매팅 도구를 업데이트하여 API 변경 없이 코드 스타일을 개선합니다.

### 6.104.2 - 2024-06-29

이 패치는 실험적인 [`backend`](reference/api.md#hypothesis.settings.backend "hypothesis.settings.backend") 설정에서 심볼릭 값을 실현할 때의 문제를 수정합니다.

### 6.104.1 - 2024-06-25

내부 테스트 커버리지를 개선합니다.

### 6.104.0 - 2024-06-24

이 릴리스는 Django의 `ModelChoiceField`와 `ModelMultipleChoiceField`에 대한 전략을 추가합니다 ([issue #4010](https://github.com/HypothesisWorks/hypothesis/issues/4010)).

이 기여를 해 주신 Joshua Munn님께 감사드립니다.

### 6.103.5 - 2024-06-24

[pull request #3935](https://github.com/HypothesisWorks/hypothesis/pull/3935)에서 실수로 비활성화되었던 내부 테스트의 전체 커버리지를 수정하고 복원합니다 ([issue #4003](https://github.com/HypothesisWorks/hypothesis/issues/4003)).

### 6.103.4 - 2024-06-24

이 릴리스는 내부 캐시 구현 안의 경쟁 상태를 방지합니다.

### 6.103.3 - 2024-06-24

이 패치는 임시(provisional) [`domains()`](reference/strategies.md#hypothesis.provisional.domains "hypothesis.provisional.domains") 전략이 사용하는, 저장소에 포함된 [최상위 도메인 목록](https://www.iana.org/domains/root/db)을 업데이트합니다.

### 6.103.2 - 2024-06-14

이 패치는 모든 전략에 걸친 중복 제거 추적을 개선합니다 ([pull request #4007](https://github.com/HypothesisWorks/hypothesis/pull/4007)). Hypothesis가 이제 같은 입력을 두 번 생성할 가능성이 줄었습니다.

### 6.103.1 - 2024-06-05

[issue #3975](https://github.com/HypothesisWorks/hypothesis/issues/3975)에서 나타난 것과 같은 불안정한 `DeadlineExceeded` 오류를 방지하기 위해, 테스트 중 가비지 컬렉션에 소요된 시간을 고려합니다.

또한 [버전 6.98.9](#v6-98-9)로 거슬러 올라가는 사소한 관측성 버그인, 상태 기반 실행 시간의 과다 집계를 수정합니다 ([pull request #3890](https://github.com/HypothesisWorks/hypothesis/pull/3890)).

### 6.103.0 - 2024-05-29

이 릴리스는 축소기를 IR 계층이라고 하는 새로운 내부 표현으로 마이그레이션합니다 ([pull request #3962](https://github.com/HypothesisWorks/hypothesis/pull/3962)). 이로써 대부분의 경우 축소기의 성능이 개선됩니다. 예를 들어 Hypothesis 테스트 스위트에서 축소는 중앙값 기준 1.38배 빨라졌습니다.

이 릴리스로 인해 특정 전략을 축소할 때 성능이 저하될 수도 있습니다. 이전보다 확실히 더 느리게 축소되는(또는 어떤 식으로든 느리게 축소되는) 전략을 발견하면 이슈를 열어 주세요!

IR 계층에 대한 자세한 내용은 [issue #3921](https://github.com/HypothesisWorks/hypothesis/issues/3921)에서 읽을 수 있습니다.

### 6.102.6 - 2024-05-23

이 패치는 축소 패스 중 하나가 드물게 `O(log(n))` 대신 `O(n)`이 되던 경우를 수정합니다.

### 6.102.5 - 2024-05-22

이 패치는 Ghostwriter와 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")에서 Python 3.11.9 및 3.13.0b1에 새로 나타난 일부 인트로스펙션 오류를 수정합니다.

### 6.102.4 - 2024-05-15

내부 개발자 문서이며, 사용자에게 보이는 변경은 없습니다.

### 6.102.3 - 2024-05-15

이 패치는 [`dictionaries()`](reference/strategies.md#hypothesis.strategies.dictionaries "hypothesis.strategies.dictionaries"), [`sets()`](reference/strategies.md#hypothesis.strategies.sets "hypothesis.strategies.sets"), `unique=True`인 [`lists()`](reference/strategies.md#hypothesis.strategies.lists "hypothesis.strategies.lists") 같은 고유 컬렉션의 축소를 개선합니다.

### 6.102.2 - 2024-05-15

이 패치는 전략에서 매우 큰 요소를 생성할 때 드물게 발생하던 내부 오류를 수정합니다 ([issue #3874](https://github.com/HypothesisWorks/hypothesis/issues/3874)).

### 6.102.1 - 2024-05-13

이 패치는 지나치게 엄격한 내부 타입 단언문을 수정합니다.

### 6.102.0 - 2024-05-13

이 릴리스는 [annotated-types](https://pypi.org/project/annotated-types/)의 이터러블 `GroupedMetadata` 프로토콜에 대한 지원을 개선합니다. 요소를 “마치 언패킹된 것처럼” 취급하기 위해, 그러한 요소 중 하나가 [`SearchStrategy`](reference/strategies.md#hypothesis.strategies.SearchStrategy "hypothesis.strategies.SearchStrategy")이면 이제 해당 전략으로 해석합니다. 이전에는 이를 알 수 없는 필터 조건 함수로 취급했습니다.

이는 사용자 지정 메타데이터를 구현하는 라이브러리에 유용할 것으로 예상합니다. 다운스트림 통합을 요구하는 대신, 프로토콜을 구현하고 지연 생성된 전략을 산출하면 됩니다. Hypothesis가 [`sys.modules`](../python/library/sys.md#sys.modules "(in Python v3.15)")에 있을 때만 그렇게 하면 런타임 오버헤드나 추가 의존성 없이 강력한 통합을 얻을 수 있습니다.

### 6.101.0 - 2024-05-13

[`from_model()`](reference/strategies.md#hypothesis.extra.django.from_model "hypothesis.extra.django.from_model") 함수는 현재 [`auto_created`](https://docs.djangoproject.com/en/stable/ref/models/fields/#django.db.models.Field.auto_created)가 [`True`](../python/builtins/constants.md#True "(in Python v3.15)")로 설정되지 않은 [`AutoField`](https://docs.djangoproject.com/en/stable/ref/models/fields/#django.db.models.AutoField) 필드에 대해 전략을 만들려고 합니다. 문서에는 모든 [`AutoField`](https://docs.djangoproject.com/en/stable/ref/models/fields/#django.db.models.AutoField) 필드를 건너뛰어야 한다고 되어 있으므로, 이 패치는 문서에 적힌 대로 동작하도록 코드를 업데이트합니다 ([issue #3978](https://github.com/HypothesisWorks/hypothesis/issues/3978)).

### 6.100.8 - 2024-05-13

이 패치는 일부 내부 타입 어노테이션을 추가합니다 ([issue #3074](https://github.com/HypothesisWorks/hypothesis/issues/3074)). 기여해 주신 Andrew Sansom님께 감사드립니다!

### 6.100.7 - 2024-05-12

이 패치는 `max_examples` 설정이 높은 상태에서 [`integers()`](reference/strategies.md#hypothesis.strategies.integers "hypothesis.strategies.integers")를 사용할 때 드물게 발생하던 내부 오류를 수정합니다 ([issue #3974](https://github.com/HypothesisWorks/hypothesis/issues/3974)).

### 6.100.6 - 2024-05-10

이 패치는 내부 캐싱 로직을 개선합니다. (아직은!) 이로 인한 성능 향상은 예상하지 않습니다.

### 6.100.5 - 2024-05-06

이 패치는 CPython 3.13의 프리 스레딩 빌드에서, 참조되지 않을 가능성이 있는 RNG 인스턴스에 대한 [`register_random()`](reference/strategies.md#hypothesis.register_random "hypothesis.register_random")의 검사를 끕니다. 프리 스레딩 빌드에서는 이 검사의 거짓 양성 비율이 훨씬 높기 때문입니다 ([issue #3965](https://github.com/HypothesisWorks/hypothesis/issues/3965)).

이 패치를 제공한 Nathan Goldbaum님께 감사드립니다.

### 6.100.4 - 2024-05-05

이 패치는 [`typing.overload()`](../python/library/typing.md#typing.overload "(in Python v3.15)")로, 그다음에 [`composite()`](reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite")로 데코레이트된 함수에 대한 경고를 끕니다. 단, 이 순서인 경우에만 해당합니다 ([issue #3970](https://github.com/HypothesisWorks/hypothesis/issues/3970)).

### 6.100.3 - 2024-05-04

이 패치는 내부적으로 비용이 큰 repr 포매팅 때문에 일부 경우 [`precondition()`](reference/api.md#hypothesis.stateful.precondition "hypothesis.stateful.precondition") 데코레이터를 사용할 때 크게 느려지던 문제를 수정합니다 ([issue #3963](https://github.com/HypothesisWorks/hypothesis/issues/3963)).

### 6.100.2 - 2024-04-28

[numpy==2.0](https://pypi.org/project/numpy/) 릴리스에 대비하여 [`numpy.finfo.smallest_normal`](https://numpy.org/doc/stable/reference/generated/numpy.finfo.html)를 내장 [`float`](../python/builtins/functions.md#float "(in Python v3.15)")로 명시적으로 캐스팅합니다 ([issue #3950](https://github.com/HypothesisWorks/hypothesis/issues/3950))

### 6.100.1 - 2024-04-08

이 패치는 불안정한(flaky) 테스트에 대한 드문 오류 메시지를 개선합니다 ([issue #3940](https://github.com/HypothesisWorks/hypothesis/issues/3940)).

### 6.100.0 - 2024-03-31

[`from_dtype()`](reference/strategies.md#hypothesis.extra.numpy.from_dtype "hypothesis.extra.numpy.from_dtype") 함수에 `allow_nan=False`가 전달되면 더 이상 `datetime64` 또는 `timedelta64` dtype에 대해 `NaT`(“not-a-time”) 값을 생성하지 않습니다 ([issue #3943](https://github.com/HypothesisWorks/hypothesis/issues/3943)).

### 6.99.13 - 2024-03-24

이 패치는 [관측성 출력](reference/integrations.md#observability)의 `how_generated` 필드에 [`backend`](reference/api.md#hypothesis.settings.backend "hypothesis.settings.backend") 설정을 포함합니다.

### 6.99.12 - 2024-03-23

(현재 알파인) Python 3.13을 [pytest-xdist](https://pypi.org/project/pytest-xdist/)와 함께 실행하면서 [`eval()`](../python/builtins/functions.md#eval "(in Python v3.15)") 내장 함수로 만든 `lambda` 함수를 보기 좋게 출력하려고 하면 AssertionError가 발생했습니다. 이제 예상대로 `"lambda ...: <unknown>"`이 표시됩니다.

### 6.99.11 - 2024-03-20

이 릴리스는 내부 불변 조건을 개선합니다.

### 6.99.10 - 2024-03-20

이 패치는 `nan`을 포함한 고유한 부동소수점 수의 컬렉션을 생성할 때 Hypothesis가 가끔 `Flaky` 오류를 발생시키던 문제를 수정합니다. 자세한 내용은 [issue #3926](https://github.com/HypothesisWorks/hypothesis/issues/3926)을 참고하세요.

### 6.99.9 - 2024-03-19

이 패치는 축소기(shrinker) 리팩터링 작업을 이어갑니다([issue #3921](https://github.com/HypothesisWorks/hypothesis/issues/3921)).

### 6.99.8 - 2024-03-18

이 패치는 축소기 내부 구현의 리팩터링 작업을 이어갑니다([issue #3921](https://github.com/HypothesisWorks/hypothesis/issues/3921)).

### 6.99.7 - 2024-03-18

이 릴리스는 접근할 수 없는 경로에 데이터베이스를 만들 때 발생하던 [`PermissionError`](../python/builtins/exceptions.md#PermissionError "(in Python v3.15)")를 해결합니다.

### 6.99.6 - 2024-03-14

이 패치는 축소기 내부 구현의 리팩터링 작업을 시작합니다. 사용자에게 보이는 변경은 없습니다.

### 6.99.5 - 2024-03-12

이 패치는 상태 기반 테스트(stateful testing)의 오래된 성능 문제를 수정합니다([issue #3618](https://github.com/HypothesisWorks/hypothesis/issues/3618)). 각 단계에서 상당한 양의 입력을 생성하는 상태 머신이 최대 엔트로피 양에 도달한 뒤 `Unsatisfiable` 오류로 실패하던 문제입니다.

이제 엔트로피 한도에 가까워지면 추가 단계를 실행하지 않으므로, 영향을 받지 않는 테스트는 건드리지 않으면서 문제가 깔끔하게 해결됩니다.

### 6.99.4 - 2024-03-11

Python 3.13.0a3에서 TypeVar에 [**PEP 696**](https://peps.python.org/pep-0696/) 기본값을 사용하여 발생한 회귀를 수정합니다.

### 6.99.3 - 2024-03-11

이 패치는 [`hypothesis.extra.numpy`](reference/strategies.md#module-hypothesis.extra.numpy "hypothesis.extra.numpy")의 타입 어노테이션을 더욱 개선합니다.

### 6.99.2 - 2024-03-10

[**PEP 696**](https://peps.python.org/pep-0696/)을 사용해 오버로딩을 피함으로써 [`column()`](reference/strategies.md#hypothesis.extra.pandas.column "hypothesis.extra.pandas.column")과 [`columns()`](reference/strategies.md#hypothesis.extra.pandas.columns "hypothesis.extra.pandas.columns")의 타입 어노테이션을 단순화합니다.

### 6.99.1 - 2024-03-10

이 패치는 [`column()`](reference/strategies.md#hypothesis.extra.pandas.column "hypothesis.extra.pandas.column")의 타입 어노테이션을 구현합니다.

### 6.99.0 - 2024-03-09

이 릴리스는 **실험적이고 불안정한** [`backend`](reference/api.md#hypothesis.settings.backend "hypothesis.settings.backend") 설정을 추가합니다. 자세한 내용은 [Hypothesis의 대체 백엔드](extensions.md#alternative-backends)를 참고하세요.

### 6.98.18 - 2024-03-09

이 패치는 [6.98.12 - 2024-02-25](#v6-98-12)와 [6.97.1 - 2024-01-27](#v6-97-1)의 상호작용으로 생긴 [`arrays()`](reference/strategies.md#hypothesis.extra.numpy.arrays "hypothesis.extra.numpy.arrays")의 성능 회귀인 [issue #3900](https://github.com/HypothesisWorks/hypothesis/issues/3900)을 수정합니다.

### 6.98.17 - 2024-03-04

이 패치는 [`hypothesis.extra.numpy`](reference/strategies.md#module-hypothesis.extra.numpy "hypothesis.extra.numpy")의 타입 어노테이션을 개선합니다. 그 결과 [mypy](https://pypi.org/project/mypy/)와 [pyright](https://pypi.org/project/pyright/) 모두에서 추론되는 타입이 더 정밀해지고, 후자의 일부 strict 모드 오류가 수정됩니다.

[pull request #3889](https://github.com/HypothesisWorks/hypothesis/pull/3889)에서 이 문제를 보고하고 수정해 주신 Jonathan Plasse님께 감사드립니다!

### 6.98.16 - 2024-03-04

이 패치는 향후 축소기 개선을 위한 기반을 마련합니다. 사용자에게 보이는 변경은 없습니다.

### 6.98.15 - 2024-02-29

이 릴리스는 [`make_strategies_namespace()`](reference/strategies.md#hypothesis.extra.array_api.make_strategies_namespace "hypothesis.extra.array_api.make_strategies_namespace")의 `api_version` 인수를 통해 Array API의 [2023.12 릴리스](https://data-apis.org/array-api/2023.12/) 지원을 추가합니다. `2023.12` 명세의 API 추가 및 수정 사항은 Hypothesis 전략의 변경을 필요로 하지 않으므로, `2022.12` 전략 네임스페이스와 `2023.12` 전략 네임스페이스 사이에는 차이가 없습니다.

### 6.98.14 - 2024-02-29

이 패치는 상태 기반 테스트를 사용할 때 번들 값이 그 이름에 대응하여 출력되도록 조정합니다.

### 6.98.13 - 2024-02-27

이 패치는 [`re.compile()`](../python/library/re.md#re.compile "(in Python v3.15)")d 정규식의 [`search()`](../python/library/re.md#re.Pattern.search "(in Python v3.15)"), [`match()`](../python/library/re.md#re.Pattern.match "(in Python v3.15)"), [`fullmatch()`](../python/library/re.md#re.Pattern.fullmatch "(in Python v3.15)") 메서드를 사용하는 [`text()`](reference/strategies.md#hypothesis.strategies.text "hypothesis.strategies.text")와 [`binary()`](reference/strategies.md#hypothesis.strategies.binary "hypothesis.strategies.binary")에 대해 필터 재작성을 구현합니다.

### 6.98.12 - 2024-02-25

이 패치는 몇 가지 추가 컬렉션 타입에서 대부분의 길이 필터에 대한 필터 재작성을 구현하고([issue #3795](https://github.com/HypothesisWorks/hypothesis/issues/3795)), 충족할 수 없거나 부분적으로 실현 불가능한 재작성이 내부 오류를 일으킬 수 있던 여러 잠재 버그를 수정합니다.

### 6.98.11 - 2024-02-24

이 패치는 가능한 규칙이 몇 개뿐일 때 상태 기반 테스트가 멈춰 버릴 가능성을 다소 줄입니다.

### 6.98.10 - 2024-02-22

이 패치는 전략에서 값을 추출(draw)하는 동안 발생하는 오류에 [**노트를 추가**](https://peps.python.org/pep-0678/)하여, 이런 경우에 테스트가 왜 실패했는지 더 쉽게 알 수 있게 합니다.

### 6.98.9 - 2024-02-20

이 패치는 [`RuleBasedStateMachine`](reference/api.md#hypothesis.stateful.RuleBasedStateMachine "hypothesis.stateful.RuleBasedStateMachine") 상태 기반 테스트의 [관측 가능성](reference/integrations.md#observability) 출력에 유용한 정보를 담은 repr과 더 자세한 시간 정보가 포함되도록 합니다.

### 6.98.8 - 2024-02-18

이 패치는 이항 연산자에 대한 [Ghostwriter](reference/integrations.md#ghostwriter)를 개선합니다.

### 6.98.7 - 2024-02-18

이 패치는 [Ghostwriter](reference/integrations.md#ghostwriter)의 임포트 감지를 개선합니다([issue #3884](https://github.com/HypothesisWorks/hypothesis/issues/3884)). 특히 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")과 `hypothesis.extra.*`의 전략에 대해 개선되었습니다.

### 6.98.6 - 2024-02-15

이 패치는 상태 기반 테스트에 관한 문서를 명확하게 합니다([issue #3511](https://github.com/HypothesisWorks/hypothesis/issues/3511)).

### 6.98.5 - 2024-02-14

이 패치는 [관측 가능성](reference/integrations.md#observability) 출력을 위한 인수의 json 변환을 개선합니다. dataclass 지원 같은 몇 가지 다른 선택지보다 *먼저* 객체에 `.to_json()` 메서드가 있는지 확인하므로 사용자가 이 과정을 더 잘 제어할 수 있습니다([issue #3880](https://github.com/HypothesisWorks/hypothesis/issues/3880)).

### 6.98.4 - 2024-02-12

이 패치는 임시(provisional) [`domains()`](reference/strategies.md#hypothesis.provisional.domains "hypothesis.provisional.domains") 전략이 사용하는, 저장소에 포함된 [최상위 도메인 목록](https://www.iana.org/domains/root/db)을 업데이트합니다.

### 6.98.3 - 2024-02-08

이 패치는 큰(`n > 1e308`) 정수가 포함된 [관측 가능성](reference/integrations.md#observability) 보고서를 생성할 때 발생하던 오류를 수정합니다.

### 6.98.2 - 2024-02-05

이 패치는 일부 내부 구현을 리팩터링합니다. 사용자에게 보이는 변경은 없습니다.

### 6.98.1 - 2024-02-05

이 릴리스는 이전에 생성한 값을 더 잘 추적하여 다시 생성하지 않도록 함으로써 모든 전략에서 생성되는 값의 분포를 개선합니다.

예를 들어 이전에는 `st.lists(st.integers())`가 100개의 예제에서 `[]`와 `[0]`을 각각 5번 정도 생성했습니다. 이 릴리스에서는 `[]`와 `[0]`이 각각 1~2번 정도 생성됩니다.

### 6.98.0 - 2024-02-05

이 릴리스는 전략에서 값을 추출하는 동안 전역 난수 생성기를 사용하는 것을 사용 중단합니다. 이는 테스트 케이스의 다양성을 떨어뜨리고 최소 반례를 보고하지 못하게 하기 때문입니다([issue #3810](https://github.com/HypothesisWorks/hypothesis/issues/3810)).

이 새로운 경고가 보이면 [`randoms()`](reference/strategies.md#hypothesis.strategies.randoms "hypothesis.strategies.randoms")를 사용해 빠르게 고칠 수 있습니다. 또는 [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from"), [`floats()`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats"), [`integers()`](reference/strategies.md#hypothesis.strategies.integers "hypothesis.strategies.integers") 등 더 관용적인 전략을 사용하세요.

같은 문제가 `numpy.random` 등에도 적용되지만, 성능상의 이유로 표준 라이브러리의 [`random`](../python/library/random.md#module-random "(in Python v3.15)") 모듈만 검사하며 [`register_random()`](reference/strategies.md#hypothesis.register_random "hypothesis.register_random")에 전달된 다른 소스조차 무시한다는 점에 유의하세요.

### 6.97.6 - 2024-02-04

이 패치는 임시(provisional) [`domains()`](reference/strategies.md#hypothesis.provisional.domains "hypothesis.provisional.domains") 전략이 사용하는, 저장소에 포함된 [최상위 도메인 목록](https://www.iana.org/domains/root/db)을 업데이트합니다.

### 6.97.5 - 2024-02-03

이 패치는 [`assume()`](reference/api.md#hypothesis.assume "hypothesis.assume")이나 [`precondition()`](reference/api.md#hypothesis.stateful.precondition "hypothesis.stateful.precondition")의 조건식이 몇 번 충족되었는지에 관한 [관측 가능성 정보](reference/integrations.md#observability)를 추가합니다. 이를 통해 어떤 조건식이 어느 테스트 케이스에서도 *한 번도* 충족되지 않았을 때 하위 도구가 경고할 수 있습니다.

### 6.97.4 - 2024-01-31

이 패치는 문서의 서식을 개선하고 상호 참조를 몇 가지 추가합니다.

### 6.97.3 - 2024-01-30

내부 테스트를 리팩터링했습니다.

### 6.97.2 - 2024-01-30

이 패치는 [데이터베이스](reference/api.md#database)의 예제를 재실행하는 방식을 조금 바꿉니다. 저장된 예제의 동작이 바뀌었다면, 이제 저장된 예제의 크기에서 중단하지 않고 테스트 케이스를 계속 실행합니다. *같은* 예제가 아니라는 것은 알지만, 그래도 테스트를 계속 실행하는 편이 낫습니다!

이제 영향을 받는 테스트에서 예제를 몇 개 더 끝까지 실행하므로 약간 느려질 수 있지만, 그만큼 버그를 찾을 가능성도 높아집니다.

[`Phase.target`](reference/api.md#hypothesis.Phase.target "hypothesis.Phase.target") 단계에도 비슷한 기법을 적용했으며, 여기서는 영향을 받는 테스트의 순수한 성능 개선입니다.

### 6.97.1 - 2024-01-27

고유한 값을 생성할 때 [`arrays()`](reference/strategies.md#hypothesis.extra.numpy.arrays "hypothesis.extra.numpy.arrays") 전략의 성능을 개선합니다.

### 6.97.0 - 2024-01-25

[`Flag`](../python/library/enum.md#enum.Flag "(in Python v3.15)")에서 표본을 추출할 때 [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from")의 분포를 변경합니다. 이전에는 플래그가 하나도 설정되지 않은 값이 전혀 생성되지 않았고, 큰 enum에서는 모든 플래그가 설정된 값이 나올 가능성이 낮았습니다. 이 변경으로 설정된 플래그 수의 분포가 더 균일해집니다.

### 6.96.4 - 2024-01-23

이 패치는 일부 내부 구현을 조금 리팩터링합니다. 사용자에게 보이는 변경은 없습니다.

### 6.96.3 - 2024-01-22

이 패치는 `HYPOTHESIS_EXPERIMENTAL_OBSERVABILITY`가 설정되었을 때 느린 임포트에 대해 잘못 표시되던 경고를 수정합니다.

### 6.96.2 - 2024-01-21

이 패치는 대체 백엔드 지원 작업을 이어가며 내부 구현을 좀 더 리팩터링합니다([issue #3086](https://github.com/HypothesisWorks/hypothesis/issues/3086)). 사용자에게 보이는 변경은 없습니다.

### 6.96.1 - 2024-01-18

pytest의 테스트 스위트를 실행할 때 나타나던 잘못된 경고를 수정합니다. 훅 호출의 짝이 맞지 않아 초기화가 끝났다는 것을 인식하지 못한 것이 원인이었습니다.

### 6.96.0 - 2024-01-17

지나치게 긴 [`repr`](../python/builtins/functions.md#repr "(in Python v3.15)")을 만들 때 경고합니다. 이는 임의의 전략을 문자열로 변환할 때 실수로 일어날 수 있으며 시간과 메모리 비용이 큽니다. 이와 함께 [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from")에서 이런 긴 문자열의 생성을 지연하므로 성능도 개선될 것입니다.

### 6.95.0 - 2024-01-17

이 릴리스는 [`note()`](reference/api.md#hypothesis.note "hypothesis.note")에 문자열뿐 아니라 모든 객체를 전달할 수 있는 기능을 추가합니다. 객체의 정돈된 출력(pretty-print) 표현이 사용됩니다.

[issue #3843](https://github.com/HypothesisWorks/hypothesis/issues/3843)도 참고하세요.

### 6.94.0 - 2024-01-16

이 릴리스는 [`register_type_strategy()`](reference/strategies.md#hypothesis.strategies.register_type_strategy "hypothesis.strategies.register_type_strategy")를 사용할 때 `.hypothesis` 디렉터리를 만들지 않도록 하고([issue #3836](https://github.com/HypothesisWorks/hypothesis/issues/3836)), 다른 방법으로 디렉터리를 만들거나 그 밖의 의도하지 않은 부작용이 있는 플러그인에 대한 경고를 추가합니다.

### 6.93.2 - 2024-01-15

이 패치는 시간 정보를 `metadata`에서 새로운 `timing` 키로 옮기고, `.to_json()` 메서드를 통해 더 많은 인수 타입(예: Pandas 데이터프레임 포함)을 문자열 repr 대신 json으로 변환하도록 지원하여 [관측 가능성](reference/integrations.md#observability) 보고서를 개선합니다.

또한 [`too_slow`](reference/api.md#hypothesis.HealthCheck.too_slow "hypothesis.HealthCheck.too_slow") 상태 검사(health check)는 이제 *어떤* 전략이 느렸는지 보고합니다. 예를 들어 전략 a, b, c, …에 대해 다음과 같습니다:

```python
    count | fraction |    slowest draws (seconds)
a |    3  |     65%  |      --      --      --   0.357,  2.000
b |    8  |     16%  |   0.100,  0.100,  0.100,  0.111,  0.123
c |    3  |      8%  |      --      --   0.030,  0.050,  0.200
(skipped 2 rows of fast draws)
```

### 6.93.1 - 2024-01-15

이 패치는 대체 백엔드 지원 작업을 이어가며 일부 내부 구현을 리팩터링합니다([issue #3086](https://github.com/HypothesisWorks/hypothesis/issues/3086)). 사용자에게 보이는 변경은 없습니다.

### 6.93.0 - 2024-01-13

[`from_lark()`](reference/strategies.md#hypothesis.extra.lark.from_lark "hypothesis.extra.lark.from_lark") 전략은 이제 `alphabet=` 인수를 받으며, 이 인수는 [`from_regex()`](reference/strategies.md#hypothesis.strategies.from_regex "hypothesis.strategies.from_regex")로 전달됩니다. 따라서 예를 들어 생성되는 문자열을 특정 코덱으로 제한할 수 있습니다.

이 기능을 지원하기 위해 [`from_regex()`](reference/strategies.md#hypothesis.strategies.from_regex "hypothesis.strategies.from_regex")는 alphabet에 맞지 않는 선택적 부분을 생성하지 않습니다. 예를 들어 `from_regex(r"abc|def", alphabet="abcd")`는 이전에는 오류였지만 이제 `'abc'`만 생성합니다. 유효한 문자열이 없는 경우는 여전히 오류입니다.

### 6.92.9 - 2024-01-12

이 패치는 대체 백엔드 지원 작업을 이어가며 일부 내부 구현을 리팩터링합니다([issue #3086](https://github.com/HypothesisWorks/hypothesis/issues/3086)). 사용자에게 보이는 변경은 없습니다.

### 6.92.8 - 2024-01-11

이 패치는 생성된 예제가 [`assume`](reference/api.md#hypothesis.assume "hypothesis.assume")을 통해 거부될 때 [테스트 통계](reference/integrations.md#statistics) 이벤트를 추가합니다.

이는 [관측 가능성](reference/integrations.md#observability)에서 `gave_up` 예제를 구분하는 데에도 도움이 될 수 있습니다([issue #3827](https://github.com/HypothesisWorks/hypothesis/issues/3827)).

### 6.92.7 - 2024-01-10

일부 컬렉션 전략에서 길이 필터의 재작성을 도입합니다([issue #3791](https://github.com/HypothesisWorks/hypothesis/issues/3791)).

이 기능을 구현해 주신 Reagan Lee님께 감사드립니다!

### 6.92.6 - 2024-01-08

테스트가 전략의 시퀀스에 [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from")을 사용하고 `TypeError`를 발생시키면, 이제 [`one_of()`](reference/strategies.md#hypothesis.strategies.one_of "hypothesis.strategies.one_of")를 사용하려던 것은 아닌지 묻는 [**노트를 추가**](https://peps.python.org/pep-0678/)합니다.

이 힌트를 제안하고 구현해 주신 Vince Reuter님께 감사드립니다!

### 6.92.5 - 2024-01-08

이 패치는 몇 가지 내장 타입에 대한 명시적 전략을 등록합니다. PyPy 7.3.14의 개선된 인트로스펙션이 기존 내부 경고를 유발한 것이 계기가 되었습니다. 무엇이 바뀌었는지 알아내는 데 도움을 주신 Carl Friedrich Bolz-Tereick님께 감사드립니다!

### 6.92.4 - 2024-01-08

이 패치는 미리 만들어진 `.hypothesis` 디렉터리 없이 [관측 가능성](reference/integrations.md#observability) 보고서를 쓸 때 발생하던 오류를 수정합니다.

### 6.92.3 - 2024-01-08

이 패치는 새 환경 변수 `HYPOTHESIS_EXPERIMENTAL_OBSERVABILITY_NOCOVER`를 추가합니다. 이 변수는 코드 커버리지 데이터를 수집하지 않으면서 [관측 가능성](reference/integrations.md#observability) 데이터 수집을 켜며, Python 3.11 이하에서 더 빠를 수 있습니다.

[issue #3821](https://github.com/HypothesisWorks/hypothesis/issues/3821)을 보고하고 수정해 주신 Harrison Goldstein님께 감사드립니다.

### 6.92.2 - 2023-12-27

이 패치는 임시(provisional) [`domains()`](reference/strategies.md#hypothesis.provisional.domains "hypothesis.provisional.domains") 전략이 사용하는, 저장소에 포함된 [최상위 도메인 목록](https://www.iana.org/domains/root/db)을 업데이트합니다.

### 6.92.1 - 2023-12-16

이 패치는 [버전 6.92.0](#v6-92-0)에서 도입된 버그를 수정합니다. [`data()`](reference/strategies.md#hypothesis.strategies.data "hypothesis.strategies.data") 전략을 사용할 때 [`defaultdict`](../python/library/collections.md#collections.defaultdict "(in Python v3.15)") 필드가 있는 [`dataclass()`](../python/library/dataclasses.md#dataclasses.dataclass "(in Python v3.15)")를 추출하지 못하던 버그입니다. 이는 표준 라이브러리의 버그 때문이었고 [3.12에서 수정되었으므로](https://github.com/python/cpython/pull/32056), 그 수정 코드를 가져와 내장했습니다.

### 6.92.0 - 2023-12-10

이 릴리스는 실험적인 [관측 가능성](https://en.wikipedia.org/wiki/Observability_(software)) 모드를 추가합니다. [관련 문서는 여기에서 읽을 수 있습니다](reference/integrations.md#observability).

### 6.91.2 - 2023-12-10

이 패치는 대체 백엔드 지원 작업을 이어가며 내부 구현을 좀 더 리팩터링합니다([issue #3086](https://github.com/HypothesisWorks/hypothesis/issues/3086)). 사용자에게 보이는 변경은 없습니다.

### 6.91.1 - 2023-12-08

이 패치는 비공개 어트리뷰트(즉 이름이 밑줄로 시작하는 어트리뷰트)를 정의한 [attrs](https://pypi.org/project/attrs/) 객체에 [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")를 사용할 수 없던 문제를 수정합니다. [issue #3791](https://github.com/HypothesisWorks/hypothesis/issues/3791)도 참고하세요.

또한 이 패치는 이전에는 지원되지 않던, attrs의 `alias` 매개변수와 함께 [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")를 사용하는 것에 대한 지원을 더 일반적으로 추가합니다.

이 패치는 attrs의 최소 요구 버전을 22.2.0으로 올립니다.

### 6.91.0 - 2023-11-27

이 릴리스는 [`hypothesis.event()`](reference/api.md#hypothesis.event "hypothesis.event")에 선택적 `payload` 인수를 추가하여, 관측의 레이블과 값의 차이를 명확하게 표현할 수 있게 합니다. [테스트 통계](reference/integrations.md#statistics)는 여전히 이를 문자열로 요약하지만, 향후의 관측 가능성 옵션에서는 이 구분을 유지할 수 있습니다.

### 6.90.1 - 2023-11-27

이 패치는 [`RuleBasedStateMachine`](reference/api.md#hypothesis.stateful.RuleBasedStateMachine "hypothesis.stateful.RuleBasedStateMachine")의 `.TestCase` 어트리뷰트의 서브클래스에서 `settings = settings(...)`를 클래스 어트리뷰트로 할당하는 것을 지원합니다. 이전에는 아무런 효과도 없었습니다.

```python
# works as of this release
class TestMyStatefulMachine(MyStatefulMachine.TestCase):
    settings = settings(max_examples=10000)

# the old way still works, but it's more verbose.
MyStateMachine.TestCase.settings = settings(max_examples=10000)

class TestMyStatefulMachine(MyStatefulMachine.TestCase):
    pass
```

상태 기반 테스트에서 설정과 관련된 이러한 경계 사례를 보고해 주신 Joey Tran님께 감사드립니다.

### 6.90.0 - 2023-11-20

이 릴리스는 [`RuleBasedStateMachine`](reference/api.md#hypothesis.stateful.RuleBasedStateMachine "hypothesis.stateful.RuleBasedStateMachine")에서 `settings = settings(...)`를 클래스 어트리뷰트로 할당하는 것을 오류로 처리합니다. 이는 지금까지 아무런 효과가 없었으며, 대신 데코레이터로 사용해야 합니다:

```python
class BadMachine(RuleBasedStateMachine):
    """This doesn't do anything, and is now an error!"""

    settings = settings(derandomize=True)

@settings(derandomize=True)
class GoodMachine(RuleBasedStateMachine):
    """This is the right way to do it :-)"""
```

### 6.89.1 - 2023-11-19

이 패치는 일부 내부 구현을 리팩터링합니다. 사용자에게 보이는 변경은 없지만, 앞으로 성능을 개선하고 [crosshair를 이용한 심볼릭 실행](https://pypi.org/project/crosshair-tool/) 같은 대체 백엔드를 지원할 수 있게 되기를 바랍니다([issue #3086](https://github.com/HypothesisWorks/hypothesis/issues/3086)).

이 훌륭한 기여를 해 주신 Liam DeVoe님께 감사드립니다!

### 6.89.0 - 2023-11-16

이 릴리스는 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")이 [annotated-types](https://pypi.org/project/annotated-types/) 패키지가 나타내는 제약 조건을 처리하게 합니다. 이 패키지는 [pydantic](https://pypi.org/project/pydantic/) 등에서 사용됩니다. 보통은 효율적이지만, 남아 있는 몇몇 경우에는 필터링으로 대체됩니다.

[pull request #3780](https://github.com/HypothesisWorks/hypothesis/pull/3780)을 제공해 주신 Viicos님께 감사드립니다!

### 6.88.4 - 2023-11-13

이 패치는 [`@st.composite`](reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite")가 [`SearchStrategy`](reference/strategies.md#hypothesis.strategies.SearchStrategy "hypothesis.strategies.SearchStrategy")를 반환한다고 어노테이션된 함수를 감쌀 때 경고를 추가합니다. 이는 보통 오류이기 때문입니다([issue #3786](https://github.com/HypothesisWorks/hypothesis/issues/3786)). 함수는 값을 반환해야 하며, 데코레이터가 이를 전략을 반환하는 함수로 변환합니다.

### 6.88.3 - 2023-11-05

이 패치는 `from_type(typing.Tuple)`을 리팩터링하여, [`register_type_strategy()`](reference/strategies.md#hypothesis.strategies.register_type_strategy "hypothesis.strategies.register_type_strategy")가 튜플에 대해 조용히 무시되지 않고 효력을 갖게 합니다([issue #3750](https://github.com/HypothesisWorks/hypothesis/issues/3750)).

이 이슈를 보고하고 폭넓게 작업해 주신 Nick Collins님께 감사드립니다.

### 6.88.2 - 2023-11-05

이 패치는 커버리지 수집에 [`sys.settrace`](../python/library/sys.md#sys.settrace "(in Python v3.15)") 대신 새로운 [`sys.monitoring`](../python/library/sys.monitoring.md#module-sys.monitoring "(in Python v3.15)") 모듈을 사용하여 python 3.12+에서 explain 단계의 속도를 개선합니다.

[pull request #3776](https://github.com/HypothesisWorks/hypothesis/pull/3776)을 제공해 주신 Liam DeVoe님께 감사드립니다!

### 6.88.1 - 2023-10-16

이 패치는 `tuple` 서브클래스가 제네릭으로 해석되어 `st.from_type(Sequence[int])` 같은 전략에 제공되지 않도록 하여, 이들과 함께 사용할 때의 [`register_type_strategy()`](reference/strategies.md#hypothesis.strategies.register_type_strategy "hypothesis.strategies.register_type_strategy")를 개선합니다([issue #3767](https://github.com/HypothesisWorks/hypothesis/issues/3767)).

### 6.88.0 - 2023-10-15

이 릴리스는 [`register_type_strategy()`](reference/strategies.md#hypothesis.strategies.register_type_strategy "hypothesis.strategies.register_type_strategy")로 등록한 전략 생성 함수가 [`NotImplemented`](../python/builtins/constants.md#NotImplemented "(in Python v3.15)")를 반환하여 조건에 따라 전략을 반환하지 않을 수 있게 합니다([issue #3767](https://github.com/HypothesisWorks/hypothesis/issues/3767)).

### 6.87.4 - 2023-10-12

`use_true_randoms=False`로 [`randoms()`](reference/strategies.md#hypothesis.strategies.randoms "hypothesis.strategies.randoms")를 호출했을 때 `r.sample([], 0)`을 호출하면 오류가 발생했지만, [`random.sample()`](../python/library/random.md#random.sample "(in Python v3.15)")의 일반적인 동작과 일치하도록 빈 시퀀스를 반환했어야 합니다. 이 불일치를 수정합니다([issue #3765](https://github.com/HypothesisWorks/hypothesis/issues/3765)).

### 6.87.3 - 2023-10-06

이 패치는 파일 중 하나에 잘못된 구문이 있을 때 [hypothesis codemod](reference/integrations.md#codemods) CLI가 내부 오류로 중단되지 않고 경고를 출력하도록 합니다([issue #3759](https://github.com/HypothesisWorks/hypothesis/issues/3759)).

### 6.87.2 - 2023-10-06

이 패치는 향후 버전과의 호환성을 보장하기 위해 NumPy 통합에 몇 가지 작은 변경을 합니다. [pull request #3761](https://github.com/HypothesisWorks/hypothesis/pull/3761)을 제공해 주신 Mateusz Sokół님께 감사드립니다.

### 6.87.1 - 2023-10-01

내부 조건 하나가 결국 도달 가능한 것으로 밝혀진 [issue #3755](https://github.com/HypothesisWorks/hypothesis/issues/3755)를 수정합니다.

### 6.87.0 - 2023-09-25

이 릴리스는 속성 기반 테스트 밖에서 [`assume()`](reference/api.md#hypothesis.assume "hypothesis.assume")과 `reject()`를 사용하는 것을 사용 중단합니다. 이 함수들은 특별한 예외를 발생시켜 동작하기 때문입니다([issue #3743](https://github.com/HypothesisWorks/hypothesis/issues/3743)). 또한 일부 타입 어노테이션을 수정합니다([issue #3753](https://github.com/HypothesisWorks/hypothesis/issues/3753)).

### 6.86.2 - 2023-09-18

explain 모드의 버그인 [issue #3747](https://github.com/HypothesisWorks/hypothesis/issues/3747)에 대한 핫픽스입니다. 매우 드물게 발생하여 6개월 동안 직접 사용하면서도 놓쳤던 버그입니다. 이를 발견하고 신속하게 보고해 주신 [mygrad](https://pypi.org/project/mygrad/)에 감사드립니다!

### 6.86.1 - 2023-09-17

이 패치는 [`@example(...).via()`](reference/api.md#hypothesis.example.via "hypothesis.example.via")와 마찬가지로 [**PEP 614**](https://peps.python.org/pep-0614/)에 관한 참고 사항을 추가하여 [`@example(...).xfail()`](reference/api.md#hypothesis.example.xfail "hypothesis.example.xfail")의 문서를 개선하고, 전략이 xfail로 표시된 예제가 제공한 것과 동일해 보이는 테스트 케이스를 생성할 때 경고를 추가합니다.

### 6.86.0 - 2023-09-17

이 릴리스는 [`Phase.explain`](reference/api.md#hypothesis.Phase.explain "hypothesis.Phase.explain") 단계를 기본으로 활성화합니다. 실패한 테스트가 *왜* 실패했는지 이해하는 데 도움이 되기를 바랍니다!

### 6.85.1 - 2023-09-16

이 패치는 UUID나 IP 주소 버전처럼 몇 가지 특정 값만 허용되는 경우 일부 타입 어노테이션이 [`typing.Literal`](../python/library/typing.md#typing.Literal "(in Python v3.15)")을 사용하도록 전환합니다.

### 6.85.0 - 2023-09-16

이 릴리스는 [`characters()`](reference/strategies.md#hypothesis.strategies.characters "hypothesis.strategies.characters")의 기존 whitelist/blacklist 인수를 사용 중단하고, 생성할 수 있는 문자 집합에 미치는 영향을 더 명확하게 설명하는 include/exclude 인수로 대체합니다.

[Hypothesis의 codemod를 사용하여](reference/integrations.md#codemods) 새로운 인수 이름으로 자동 업그레이드할 수 있습니다. 향후 버전에서는 기존 이름이 `DeprecationWarning`을 발생시키기 시작할 것입니다.

### 6.84.3 - 2023-09-10

이 패치는 pytest의 매개변수화된 테스트이기도 한 메서드에 대해 [`differing_executors`](reference/api.md#hypothesis.HealthCheck.differing_executors "hypothesis.HealthCheck.differing_executors") 상태 검사를 자동으로 비활성화합니다. 이들은 대부분 오탐이었기 때문입니다([issue #3733](https://github.com/HypothesisWorks/hypothesis/issues/3733)).

### 6.84.2 - 2023-09-06

최근 릴리스를 바탕으로, [`characters()`](reference/strategies.md#hypothesis.strategies.characters "hypothesis.strategies.characters")는 이제 `"utf-8"`과 `"ascii"`뿐 아니라 _모든_ `codec=`을 받습니다.

여기에는 [`codecs`](../python/library/codecs.md#module-codecs "(in Python v3.15)") 모듈의 표준 코덱과 그 별칭, 사용 가능한 경우 플랫폼별 코덱과 사용자가 등록한 코덱, 그리고 [Python 전용 텍스트 인코딩](https://docs.python.org/3/library/codecs.html#python-specific-encodings)이 포함됩니다(단, 텍스트 변환이나 바이너리 변환은 포함되지 않습니다).

### 6.84.1 - 2023-09-05

Reagan Lee님의 이 패치는 `st.text(...).filter(str.isidentifier)`가 효율적인 사용자 정의 전략을 반환하게 합니다([issue #3480](https://github.com/HypothesisWorks/hypothesis/issues/3480)).

### 6.84.0 - 2023-09-04

[`from_regex()`](reference/strategies.md#hypothesis.strategies.from_regex "hypothesis.strategies.from_regex") 전략은 이제 [`text()`](reference/strategies.md#hypothesis.strategies.text "hypothesis.strategies.text")처럼 유니코드 문자열에 대해 선택적인 `alphabet=characters(codec="utf-8")` 인수를 받습니다.

이는 이전에 하드코딩되어 있던 제한을 없애 생성되는 문자열을 더 많이, 더 일관되게 제어할 수 있게 합니다. `fullmatch=False`와 `alphabet=characters()`를 사용하면 이제 일치하는 본문뿐 아니라 앞뒤 텍스트에도 서로게이트 문자가 나올 수 있습니다. `[^A-Z]`나 `\S` 같은 부정 문자 클래스에는 제어 문자와 서로게이트 문자가 제외되도록 하드코딩되어 있었지만, 이제는 해당 클래스와 일치하는 `alphabet=`의 모든 문자를 허용하며 제어 문자도 기본으로 허용됩니다.

### 6.83.2 - 2023-09-04

같은 테스트가 [서로 다른 실행기](reference/api.md#custom-function-execution)에 의해 여러 번 실행되는지 감지하는 상태 검사를 추가합니다. 이런 상황은 [issue #3446](https://github.com/HypothesisWorks/hypothesis/issues/3446)처럼 디버깅하기 어려운 문제로 이어질 수 있습니다.

### 6.83.1 - 2023-09-03

실패한 예제의 정돈된 출력에 이제 `IPython.lib.pretty.for_type()`이나 `for_type_by_name()`으로 등록한 함수를 사용할 수 있으며, [버전 6.61.2](#v6-61-2)에서 실수로 깨진 `_repr_pretty_` 콜백 메서드와의 호환성도 복원됩니다([issue #3721](https://github.com/HypothesisWorks/hypothesis/issues/3721)).

### 6.83.0 - 2023-09-01

[`characters()`](reference/strategies.md#hypothesis.strategies.characters "hypothesis.strategies.characters")에 새로운 `codec=` 옵션을 추가하여, `ascii`나 `utf-8` 바이트열로 인코딩할 수 있는 문자만 편리하게 생성할 수 있게 합니다.

다른 코덱에 대한 지원은 향후 릴리스에서 추가될 예정입니다.

### 6.82.7 - 2023-08-28

이 패치는 자동 포매팅 도구를 업데이트하여 API 변경 없이 코드 스타일을 개선합니다.

### 6.82.6 - 2023-08-20

이 패치는 [ruff](https://pypi.org/project/ruff/)의 린트 규칙을 훨씬 더 많이 활성화하고 해당 문제를 수정합니다.

### 6.82.5 - 2023-08-18

`[cli]` 추가 의존성이 없을 때의 오류 메시지를 수정합니다.

### 6.82.4 - 2023-08-12

이 패치는 [`GitHubArtifactDatabase`](reference/api.md#hypothesis.database.GitHubArtifactDatabase "hypothesis.database.GitHubArtifactDatabase")에서 다운로드 연결을 항상 닫도록 합니다.

### 6.82.3 - 2023-08-08

이제 `SomeFlag(0)`처럼 [`enum.Flag`](../python/library/enum.md#enum.Flag "(in Python v3.15)") 값 *0개*의 조합도 정돈하여 출력할 수 있습니다. 이는 이전에는 한 번도 동작한 적이 없습니다.

### 6.82.2 - 2023-08-06

이 패치는 이전에 오류가 발생하던 [`enum.Flag`](../python/library/enum.md#enum.Flag "(in Python v3.15)") 값 조합의 정돈된 출력을 수정합니다([issue #3709](https://github.com/HypothesisWorks/hypothesis/issues/3709)).

### 6.82.1 - 2023-08-05

정수 경계를 넘지 않는 좁은 영역에서 부동소수점 수의 축소를 개선합니다. [issue #3357](https://github.com/HypothesisWorks/hypothesis/issues/3357)을 해결합니다.

### 6.82.0 - 2023-07-20

[`from_regex()`](reference/strategies.md#hypothesis.strategies.from_regex "hypothesis.strategies.from_regex")는 이제 [Python 3.11에 추가된](https://docs.python.org/3/whatsnew/3.11.html#re) 원자 그룹(`(?>...)`)과 소유 수량자(`*+`, `++`, `?+`, `{m,n}+`) 구문을 지원합니다.

이를 구현해 주신 Cheuk Ting Ho님께 감사드립니다!

### 6.81.2 - 2023-07-15

[`HYPOTHESIS_NO_PLUGINS`](extensions.md#envvar-HYPOTHESIS_NO_PLUGINS) 환경 변수가 설정되어 있으면 [이전 Pydantic 통합](https://docs.pydantic.dev/latest/integrations/hypothesis/)이나 [HypoFuzz의 CLI 옵션](reference/integrations.md#hypothesis-cli-fuzz) 같은 [플러그인 로드](extensions.md#entry-points)를 하지 않습니다.

아마도 자체 셀프 테스트에만 유용하겠지만, 복잡한 환경에서 특히 이상한 버그의 범위를 좁히는 데 도움이 될 수도 있어 문서화했습니다.

### 6.81.1 - 2023-07-11

[`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")의 재귀 타입 추론에 남아 있던 문제를 수정합니다. [issue #3525](https://github.com/HypothesisWorks/hypothesis/issues/3525)를 해결합니다.

### 6.81.0 - 2023-07-10

이 릴리스는 [버전 6.75](#v6-75-0)에서 도입된 `.patch` 파일 지원을 더욱 개선하여, 중복, [`data()`](reference/strategies.md#hypothesis.strategies.data "hypothesis.strategies.data")를 사용하는(그리고 [`@example()`](reference/api.md#hypothesis.example "hypothesis.example")을 지원하지 않는) 테스트, 그리고 여러 깨진 경계 사례를 건너뜁니다.

[libCST](https://pypi.org/project/libcst/)가 네이티브 파서를 기본으로 사용하는 1.0 버전을 릴리스했으므로 더 이상 `LIBCST_PARSER_TYPE=native` 환경 변수를 설정하지 않습니다. 이전 버전을 사용하고 있다면 업그레이드하거나 이 환경 변수를 직접 설정해야 할 수 있습니다.

### 6.80.1 - 2023-07-06

이 패치는 셀프 테스트를 위한 일부 내부 코드를 업데이트합니다. 사용자에게 보이는 변경은 없습니다.

### 6.80.0 - 2023-06-27

이 릴리스는 [2023-06-27에 지원이 종료된](https://devguide.python.org/versions/) Python 3.7에 대한 지원을 중단합니다.

### 6.79.4 - 2023-06-27

깊게 중첩된 전략의 유효성을 검사할 때 가끔 재귀 한도 초과 오류가 발생하던 문제를 수정합니다. 해결: [issue #3671](https://github.com/HypothesisWorks/hypothesis/issues/3671)

### 6.79.3 - 2023-06-26

이 패치는 임시(provisional) [`domains()`](reference/strategies.md#hypothesis.provisional.domains "hypothesis.provisional.domains") 전략이 사용하는, 저장소에 포함된 [최상위 도메인 목록](https://www.iana.org/domains/root/db)을 업데이트합니다.

### 6.79.2 - 2023-06-22

[`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")에서 렌더링되는 타입을 개선하여 Ghostwriter의 적용 범위를 넓힙니다.

### 6.79.1 - 2023-06-19

이제 CI에서 Python 3.12 베타로 테스트하며, 이 패치는 새로 생긴 몇 가지 사용 중단 문제를 수정합니다.

### 6.79.0 - 2023-06-17

이 릴리스는 [**PEP 585**](https://peps.python.org/pep-0585/)와의 호환성을 위해 [`register_type_strategy()`](reference/strategies.md#hypothesis.strategies.register_type_strategy "hypothesis.strategies.register_type_strategy")를 변경합니다. 이제 각 타입의 내장 버전과 `typing` 모듈 버전 모두에 사용되는 하나의 전략 또는 리졸버 함수만 저장합니다([issue #3635](https://github.com/HypothesisWorks/hypothesis/issues/3635)).

이전에 `list`와 `typing.List` 등에 별도의 전략을 등록하는 방식에 의존했다면, 타입에서 전략을 추론하는 대신 명시적 전략을 사용해야 할 수 있습니다.

### 6.78.3 - 2023-06-15

이 릴리스는 Ghostwriter가 `collections`에 있는 `collections.abc` 클래스의 사용 중단된 별칭을 사용하지 않도록 합니다.

### 6.78.2 - 2023-06-13

이 패치는 다시 내보낸 함수와 클래스에 대해 Ghostwriter가 정규화된 이름을 사용하는 방식을 개선하고, 쓸모없는 [`TypeVar`](../python/library/typing.md#typing.TypeVar "(in Python v3.15)")를 임포트하지 않도록 합니다.

### 6.78.1 - 2023-06-12

이 패치는 임시(provisional) [`domains()`](reference/strategies.md#hypothesis.provisional.domains "hypothesis.provisional.domains") 전략이 사용하는, 저장소에 포함된 [최상위 도메인 목록](https://www.iana.org/domains/root/db)을 업데이트합니다.

### 6.78.0 - 2023-06-11

[`recursive()`](reference/strategies.md#hypothesis.strategies.recursive "hypothesis.strategies.recursive")에 새로 추가된 입력 유효성 검사는 잘못된 `max_leaves=` 인수가 전달되면 무한정 멈춰 있는 대신 오류를 발생시킵니다.

### 6.77.0 - 2023-06-09

[`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")은 이제 numpy 배열 타입인 [`np.typing.ArrayLike`](https://numpy.org/doc/stable/reference/generated/numpy.typing.ArrayLike.html), [`np.typing.NDArray`](https://numpy.org/doc/stable/reference/generated/numpy.typing.NDArray.html), 그리고 [`np.ndarray[shape, elem_type]`](https://numpy.org/doc/stable/reference/generated/numpy.ndarray.html)를 포함한 매개변수화된 버전을 처리합니다.

### 6.76.0 - 2023-06-04

[`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")에서 추론된 전략에 변화가 없으면(항상 기본 인스턴스를 반환하면) 경고합니다. 또한 해당 dtype에 대해 [`from_dtype()`](reference/strategies.md#hypothesis.extra.numpy.from_dtype "hypothesis.extra.numpy.from_dtype")을 호출하여 numpy 데이터 타입을 처리하므로, 이러한 타입에서 적절한 변화가 보장됩니다.

### 6.75.9 - 2023-05-31

[`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")은 이제 인스턴스를 만들기 위해 [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")를 사용하고 생성자에 재귀로 이어질 인수가 있는 경우에도 동작합니다. 이전에는 해당 인수에 기본값이 있으면 오류가 발생했습니다.

이 문제를 보고하고 수정해 주신 Joachim B Haga님께 감사드립니다.

### 6.75.8 - 2023-05-31

[hypothesis.extra.array_api](reference/strategies.md#array-api)에서 JAX를 지원하기 위한 준비로, 이 릴리스는 [`xps.arrays()`](reference/strategies.md#xps.arrays "xps.arrays")를 통해 불변 배열을 생성하는 것을 지원합니다. 구체적으로는 불변 배열에서 불가능한 제자리(in-place) 배열 수정 한 곳을 내부적으로 제거했습니다.

### 6.75.7 - 2023-05-30

이 릴리스는 [버전 6.75](#v6-75-0)의 `.patch` 파일 관련 버그를 몇 가지 수정하고, 테스트 파일의 현재 스타일에 따라 `@hypothesis.example()` 또는 `@example()`을 자동으로 쓰는 지원을 추가합니다. 기본값은 후자입니다.

이 기능을 사용하려면 [libcst](https://pypi.org/project/libcst/)가 설치되어 있어야 하며, [black](https://pypi.org/project/black/)을 강력히 권장합니다. `pip install "hypothesis[cli,codemods]"`로 의존성을 갖출 수 있습니다.

### 6.75.6 - 2023-05-27

이 패치는 [pyflakes](https://pypi.org/project/pyflakes/), [flake8-comprehensions](https://pypi.org/project/flake8-comprehensions/), [flake8-implicit-str-concat](https://pypi.org/project/flake8-implicit-str-concat/)에 대한 [ruff](https://pypi.org/project/ruff/) 린터 규칙을 추가하여 [pull request #3651](https://github.com/HypothesisWorks/hypothesis/pull/3651)에서 시작한 작업을 이어갑니다.

### 6.75.5 - 2023-05-26

이 패치는 린터 스택이 [ruff](https://pypi.org/project/ruff/)를 사용하도록 업데이트하고, 이전에 무시되던 일부 린트 문제를 수정합니다. 꼼꼼한 리뷰와 [pull request #3651](https://github.com/HypothesisWorks/hypothesis/pull/3651)을 제공해 주신 Christian Clauss님께 감사드립니다!

### 6.75.4 - 2023-05-26

Hypothesis는 이제 내부 깊이 한도를 초과한 경우를 포함하여 데이터가 유효하지 않은 것으로 표시되는 더 많은 경우에 이벤트를 기록합니다.

### 6.75.3 - 2023-05-14

이 패치는 32비트와 64비트 너비, 즉 16비트와 32비트 부동소수점에 대해 magnitude 인수가 전달되었을 때, 내부적으로 숫자를 다운캐스트하지 않아 [`complex_numbers()`](reference/strategies.md#hypothesis.strategies.complex_numbers "hypothesis.strategies.complex_numbers")가 실수로 스스로를 유효하지 않게 만들던 문제를 수정합니다([issue #3573](https://github.com/HypothesisWorks/hypothesis/issues/3573)).

### 6.75.2 - 2023-05-04

[`GitHubArtifactDatabase`](reference/api.md#hypothesis.database.GitHubArtifactDatabase "hypothesis.database.GitHubArtifactDatabase") 사용 방법에 관한 문서를 개선하고, 기존 아티팩트가 없는 저장소에서 발생하던 버그를 수정했습니다.

이 기여를 해 주신 Agustín Covarrubias님께 감사드립니다.

### 6.75.1 - 2023-04-30

`hypothesis.errors`는 이제 정의되지 않은 어트리뷰트에 접근하려 하면 [`None`](../python/builtins/constants.md#None "(in Python v3.15)")을 반환하는 대신 [`AttributeError`](../python/builtins/exceptions.md#AttributeError "(in Python v3.15)")를 발생시킵니다.

### 6.75.0 - 2023-04-30

[`@example()`](reference/api.md#hypothesis.example "hypothesis.example")을 손으로 추가하는 데 지치셨나요? 이제 Pytest 플러그인이 이를 대신 삽입해 주는 `.patch` 파일을 작성하여 [이 워크플로](https://blog.nelhage.com/post/property-testing-like-afl/)를 그 어느 때보다 쉽게 만들어 줍니다.

[LibCST](https://pypi.org/project/libcst/)가 필요하며([hypothesis[codemods]](reference/integrations.md#codemods)를 통해), [`@example().via()`](reference/api.md#hypothesis.example.via "hypothesis.example.via")에는 [**PEP 614**](https://peps.python.org/pep-0614/)(Python 3.9 이상)가 필요하다는 점에 유의하세요.

### 6.74.1 - 2023-04-28

이 패치는 Pandas 확장에서 datetime 및 timedelta와 관련된 잘못된 dtype에 대해 더 나은 오류 메시지를 제공합니다([issue #3518](https://github.com/HypothesisWorks/hypothesis/issues/3518)). PyCon 스프린트에서 작업해 주신 Nick Muoh님께 감사드립니다!

### 6.74.0 - 2023-04-26

이 릴리스는 [`pandas()`](reference/strategies.md#module-hypothesis.extra.pandas "hypothesis.extra.pandas")에 [null 허용 pandas dtype](https://pandas.pydata.org/docs/user_guide/integer_na.html) 지원을 추가합니다([issue #3604](https://github.com/HypothesisWorks/hypothesis/issues/3604)). PyCon 스프린트에서 이를 구현해 주신 Cheuk Ting Ho님께 감사드립니다!

### 6.73.1 - 2023-04-27

이 패치는 Numpy 최소 버전을 1.16으로 업데이트하고, Hypothesis 6.72.4의 실수로 깨졌던 1.20 이전 버전과의 호환성을 복원합니다([issue #3625](https://github.com/HypothesisWorks/hypothesis/issues/3625)).

### 6.73.0 - 2023-04-25

이 릴리스는 [`Phase.explain`](reference/api.md#hypothesis.Phase.explain "hypothesis.Phase.explain") 단계를 업그레이드합니다([issue #3411](https://github.com/HypothesisWorks/hypothesis/issues/3411)).

- 첫 번째 실패 이후 Hypothesis는 (활성화된 [`Phase`](reference/api.md#hypothesis.Phase "hypothesis.Phase")에 따라 다르지만 보통은) 통과한 예제와 실패한 예제가 각각 어떤 코드 줄을 실행했는지 추적하고, 어디에서 갈라졌는지 보고합니다. 이때 도움이 되지 않는 보고를 걸러 내기 위해 몇 가지 휴리스틱을 사용합니다. 이는 기존 기능이지만 이번에 업그레이드되었고 새롭게 기본으로 활성화되었습니다.
- 최소 실패 예제로 축소한 뒤, Hypothesis는 최소 실패 예제의 결과를 바꾸지 않으면서 자유롭게 달라질 수 있는 예제의 부분(예: [`@given()`](reference/api.md#hypothesis.given "hypothesis.given")의 개별 인수)을 찾으려고 시도합니다. 자동화된 실험이 통과하는 변형을 찾지 못한 채 끝나면 최종 보고서에 주석을 남깁니다:

  ```python
  test_x_divided_by_y(
      x=0,  # or any other generated value
      y=0,
  )
  ```

설명이 *없다*는 것은 때로는 Hypothesis가 설명을 효율적으로 찾지 못했다는 뜻일 뿐, 설명(또는 더 단순한 실패 예제)이 존재하지 않는다는 뜻은 아니라는 점을 기억하세요.

### 6.72.4 - 2023-04-25

이 패치는 [`arrays()`](reference/strategies.md#hypothesis.extra.numpy.arrays "hypothesis.extra.numpy.arrays") 전략의 타입 어노테이션을 수정합니다. [pull request #3602](https://github.com/HypothesisWorks/hypothesis/pull/3602)를 제공해 주신 Francesc Elies님께 감사드립니다.

### 6.72.3 - 2023-04-25

이 패치는 `dict[tuple[int, int], str]`에 대한 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")의 버그를 수정합니다([issue #3527](https://github.com/HypothesisWorks/hypothesis/issues/3527)). PyCon 스프린트에서 작업해 주신 Nick Muoh님께 감사드립니다!

### 6.72.2 - 2023-04-24

이 패치는 곧 추가될 기능을 용이하게 하기 위해 내부 구현을 리팩터링합니다.

### 6.72.1 - 2023-04-19

이 패치는 일부 문서를 수정하고 향후 기능을 준비합니다.

### 6.72.0 - 2023-04-16

이 릴리스는 `Healthcheck.all()`을 사용 중단하고, 이를 `list(Healthcheck)`로 자동으로 바꿔 주는 [codemod를 추가합니다](reference/integrations.md#codemods)([issue #3596](https://github.com/HypothesisWorks/hypothesis/issues/3596)).

### 6.71.0 - 2023-04-07

이 릴리스는 Github Actions CI 작업에서 발견된 예제에 개발자가 접근할 수 있게 해 주는 새로운 데이터베이스 백엔드 [`GitHubArtifactDatabase`](reference/api.md#hypothesis.database.GitHubArtifactDatabase "hypothesis.database.GitHubArtifactDatabase")를 추가합니다. 이는 [HypoFuzz](hypofuzz/index.md)처럼 지속적 퍼징을 수반하는 워크플로에 특히 유용합니다.

이 기능을 제공해 주신 Agustín Covarrubias님께 감사드립니다!

### 6.70.2 - 2023-04-03

이 패치는 데이터 생성에 소요된 시간의 보고를 명확하게 합니다. 소요 시간 비율의 단순 산술 평균은 오해를 부를 수 있으므로, 실제 소요 시간을 보고하여 오해를 방지합니다.

[issue #3598](https://github.com/HypothesisWorks/hypothesis/issues/3598)을 보고하고 수정해 주신 Andrea Reina님께 감사드립니다!

### 6.70.1 - 2023-03-27

이 패치는 임시(provisional) [`domains()`](reference/strategies.md#hypothesis.provisional.domains "hypothesis.provisional.domains") 전략이 사용하는, 저장소에 포함된 [최상위 도메인 목록](https://www.iana.org/domains/root/db)을 업데이트합니다.

### 6.70.0 - 2023-03-16

이 릴리스는 [`emails()`](reference/strategies.md#hypothesis.strategies.emails "hypothesis.strategies.emails") 전략에 선택적 `domains=` 매개변수를 추가하고, 특수 용도인 [.arpa](https://en.wikipedia.org/wiki/.arpa) 도메인을 기본 전략에서 제외합니다([issue #3567](https://github.com/HypothesisWorks/hypothesis/issues/3567)).

이 버그를 보고하고 수정해 주신 Jens Tröger님께 감사드립니다!

### 6.69.0 - 2023-03-15

이 릴리스는 `HealthCheck.return_value`와 `HealthCheck.not_a_test_method`를 무조건적인 오류로 바꿉니다. 따라서 이들을 `suppress_health_check=`에 전달하는 것은 사용 중단되었으며 아무런 동작도 하지 않습니다([issue #3568](https://github.com/HypothesisWorks/hypothesis/issues/3568)). 패치를 제공해 주신 Reagan Lee님께 감사드립니다!

이와 별개로, GraalPy는 이제 hypothesis 테스트 스위트의 대부분을 실행하고 통과할 수 있습니다([issue #3587](https://github.com/HypothesisWorks/hypothesis/issues/3587)).

### 6.68.3 - 2023-03-15

이 패치는 임시(provisional) [`domains()`](reference/strategies.md#hypothesis.provisional.domains "hypothesis.provisional.domains") 전략이 사용하는, 저장소에 포함된 [최상위 도메인 목록](https://www.iana.org/domains/root/db)을 업데이트합니다.

### 6.68.2 - 2023-02-17

이 패치는 컴파일된 패턴이나 정규식 플래그를 포함하는 테스트를 [고스트라이팅](reference/integrations.md#ghostwriter)할 때 [`re`](../python/library/re.md#module-re "(in Python v3.15)") 모듈의 임포트가 누락되던 문제를 수정합니다. 이 버그를 보고하고 신속하게 수정해 주신 Jens Heinrich님께 감사드립니다!

### 6.68.1 - 2023-02-12

이 패치는 [Schemathesis](https://github.com/schemathesis/schemathesis) 연구에 사용할 비공개 훅을 몇 가지 추가합니다([프리프린트는 여기에서 볼 수 있습니다](https://arxiv.org/abs/2112.10328)).

### 6.68.0 - 2023-02-09

이 릴리스는 [`make_strategies_namespace()`](reference/strategies.md#hypothesis.extra.array_api.make_strategies_namespace "hypothesis.extra.array_api.make_strategies_namespace")의 `api_version` 인수를 통해 Array API의 [2022.12 릴리스](https://data-apis.org/array-api/2022.12/) 지원을 추가합니다. 구체적으로는 기존 전략에서의 복소수 지원과 새로 도입된 [`xps.complex_dtypes()`](reference/strategies.md#xps.complex_dtypes "xps.complex_dtypes") 전략이 포함됩니다.

또한 이 릴리스부터 [hypothesis.extra.array_api](reference/strategies.md#array-api)를 안정된 것으로 취급합니다. 즉 호환성을 깨는 변경은 Hypothesis의 메이저 릴리스에서만 이루어져야 합니다.

### 6.67.1 - 2023-02-05

이 패치는 자동 포매팅 도구를 업데이트하여 API 변경 없이 코드 스타일을 개선합니다.

### 6.67.0 - 2023-02-05

이 릴리스는 `width`, `min_magnitude`, `min_magnitude` 인수를 지원하여 [`from_dtype()`](reference/strategies.md#hypothesis.extra.numpy.from_dtype "hypothesis.extra.numpy.from_dtype")으로 복소수를 더 정밀하게 생성할 수 있게 합니다([issue #3468](https://github.com/HypothesisWorks/hypothesis/issues/3468)).

이 기능을 제공해 주신 Felix Divo님께 감사드립니다!

### 6.66.2 - 2023-02-04

이 패치는 타입 전용 출력기가 없는 여러 줄 객체를 정돈하여 출력할 때 드물게 발생하던 `RecursionError`를 수정합니다. 해당 객체가 `.map()`이나 [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")를 통해 같은 객체를 반환하는 함수에 전달되어, Hypothesis [6.65.0 - 2023-01-24](#v6-65-0)의 새로운 정돈된 repr 때문에 재귀가 일어난 것입니다([issue #3560](https://github.com/HypothesisWorks/hypothesis/issues/3560)). 영향을 받은 모든 분께 사과드립니다.

### 6.66.1 - 2023-02-03

[`from_dtype()`](reference/strategies.md#hypothesis.extra.numpy.from_dtype "hypothesis.extra.numpy.from_dtype")이 복소수 dtype에 대해 `allow_subnormal` 매개변수를 전달하게 합니다.

### 6.66.0 - 2023-02-02

이 릴리스는 [`floats()`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats")와 비슷하게 [`complex_numbers()`](reference/strategies.md#hypothesis.strategies.complex_numbers "hypothesis.strategies.complex_numbers")에 `width` 매개변수를 추가합니다.

새로운 기능을 제공해 주신 Felix Divo님께 감사드립니다!

### 6.65.2 - 2023-01-27

이 패치는 [Ghostwriter](reference/integrations.md#ghostwriter)가 생성한 테스트에서 감지된 잘못된 어노테이션을 수정합니다. 이제 타입 인수가 하나뿐인 `Optional` 타입을 올바르게 생성하고, 타입 인수 안의 유니언 표현식을 올바르게 처리합니다. 또한 Python 3.10 이상에서 `from __future__ import annotations` 표시가 있는 코드를 이제 지원합니다.

### 6.65.1 - 2023-01-26

이 릴리스는 반증 예제에서 enum의 정돈된 출력을 개선하여, repr 대신 전체 식별자로 출력되게 합니다.

### 6.65.0 - 2023-01-24

Hypothesis는 이제 일부 실패 입력을 객체의 repr이 아니라 객체를 생성한 호출을 보여 주는 방식으로 보고합니다. 이는 기본 repr에 관련 세부 정보가 모두 포함되지 않은 경우에 도움이 될 수 있으며, 향후 버전에서 추가 개선을 가능하게 합니다.

현재로서는 [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")와 [`.map()`](reference/strategies.md#hypothesis.strategies.SearchStrategy.map "hypothesis.strategies.SearchStrategy.map")을 통해 이루어진 호출을 캡처합니다.

### 6.64.0 - 2023-01-23

[Ghostwriter](reference/integrations.md#ghostwriter)는 이제 타입 어노테이션이 있는 코드의 테스트에 타입 어노테이션을 포함합니다. 이를 강제로 켜거나 끄려면 Python 함수의 새로운 `annotate=` 인수에 불리언을 전달하거나 `--[no-]annotate` CLI 플래그를 사용하세요.

이 새로운 기능을 제공해 주신 Nicolas Ganz님께 감사드립니다!

### 6.63.0 - 2023-01-20

[`range_indexes()`](reference/strategies.md#hypothesis.extra.pandas.range_indexes "hypothesis.extra.pandas.range_indexes")는 이제 이름이 있는 [`pandas.RangeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.RangeIndex.html) 객체를 생성하기 위해 `name=` 인수를 받습니다.

이 새로운 기능을 제공해 주신 Sam Watts님께 감사드립니다!

### 6.62.1 - 2023-01-14

이 패치는 PyTorch 호환성을 개선하기 위해 [`xps.arrays()`](reference/strategies.md#xps.arrays "xps.arrays") 내부 구현을 조정합니다. 구체적으로 `torch.full()`은 shape 인수(참고로 torch에서는 엄밀히 말해 “size”)로 정수를 받지 않지만 내부 코드에서는 이런 동작을 기대하므로, `torch` 모듈을 복사하고 제대로 동작하는 `full()` 함수를 패치해 넣습니다.

### 6.62.0 - 2023-01-08

테스트할 때의 고전적인 실수는, 허용되지 않는 입력이나 수동으로 제공한 입력에 대해서도 절대 실패할 수 없는 테스트 함수를 작성하는 것입니다. 다음 디자인 패턴에서 착안하여:

```python
@pytest.mark.parametrize("arg", [
    ...,  # passing examples
    pytest.param(..., marks=[pytest.mark.xfail])  # expected-failing input
])
```

이제 [`@example(...).xfail()`](reference/api.md#hypothesis.example.xfail "hypothesis.example.xfail")을 지원하며, `pytest.mark.xfail()`과 동일한 (선택적) `condition`, `reason`, `raises` 인수를 받습니다.

예상대로 실패하는 예제의 출처를 표시하고 싶다면 당연히 `.via(...).xfail(...)`이나 `.xfail(...).via(...)`로도 쓸 수 있습니다.

### 6.61.3 - 2023-01-08

이 패치는 개선된 [`get_type_hints()`](../python/library/typing.md#typing.get_type_hints "(in Python v3.15)") 함수가 [`partial`](../python/library/functools.md#functools.partial "(in Python v3.15)") 적용을 ‘꿰뚫어 볼’ 수 있게 하여, 표준 라이브러리 버전에서 (아직!) 지원하지 않는 몇 가지 경우에도 타입 힌트로부터의 추론이 동작하게 합니다.

### 6.61.2 - 2023-01-07

이 패치는 실패한 예제의 정돈된 출력을 개선하며, 앞으로 나올 흥미로운 기능을 준비하기 위한 리팩터링도 포함합니다.

### 6.61.1 - 2023-01-06

이 패치는 [`domains()`](reference/strategies.md#hypothesis.provisional.domains "hypothesis.provisional.domains")와 [`emails()`](reference/strategies.md#hypothesis.strategies.emails "hypothesis.strategies.emails") 전략이 [**RFC 5890 §2.3.1**](https://datatracker.ietf.org/doc/html/rfc5890.html)을 준수하게 합니다. 세 번째와 네 번째 문자가 `--`인 도메인 부분(“R-LDH 레이블”)은 더 이상 생성하지 않지만, 향후 버전에서는 `xn--` 퓨니코드 레이블을 의도적으로 생성할 *수도* 있습니다. [이를 보고해 주신](https://github.com/JoshData/python-email-validator/issues/92) [python-email-validator](https://pypi.org/project/python-email-validator/)에 감사드립니다!

### 6.61.0 - 2022-12-11

이 릴리스는 무엇보다도 테스트 함수의 소스 코드를 기반으로 하는 데이터베이스 키의 처리를 개선합니다. 이제 이 소스를 후처리하여 데코레이터, 주석, 줄 끝 공백, 빈 줄을 무시합니다. 따라서 알려진 실패 예제나 커버링 예제의 재실행을 막지 않으면서 [`@example()`](reference/api.md#hypothesis.example "hypothesis.example")을 추가하거나 동작에 영향이 없는 작은 수정을 코드에 할 수 있습니다.

### 6.60.1 - 2022-12-11

이 패치는 임시(provisional) [`domains()`](reference/strategies.md#hypothesis.provisional.domains "hypothesis.provisional.domains") 전략이 사용하는, 저장소에 포함된 [최상위 도메인 목록](https://www.iana.org/domains/root/db)을 업데이트합니다.

### 6.60.0 - 2022-12-04

이 릴리스는 타입 어노테이션의 전방 참조를 해석하는 Hypothesis의 능력을 개선합니다. [업데이트된 전방 참조가 있는 pydantic 모델](https://pydantic-docs.helpmanual.io/usage/postponed_annotations/)에 [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")를 사용할 수 없던 버그를 수정합니다. [issue #3519](https://github.com/HypothesisWorks/hypothesis/issues/3519)를 참고하세요.

### 6.59.0 - 2022-12-02

[`@example(...)`](reference/api.md#hypothesis.example "hypothesis.example") 데코레이터에 이제 `.via()` 메서드가 있습니다. 향후 도구들은 자동으로 추가된 커버링 예제를 추적하는 데 이를 사용할 것입니다([issue #3506](https://github.com/HypothesisWorks/hypothesis/issues/3506)).

### 6.58.2 - 2022-11-30

이 패치는 임시(provisional) [`domains()`](reference/strategies.md#hypothesis.provisional.domains "hypothesis.provisional.domains") 전략이 사용하는, 저장소에 포함된 [최상위 도메인 목록](https://www.iana.org/domains/root/db)을 업데이트합니다.

### 6.58.1 - 2022-11-26

이 패치는 `hypothesis[lark]`의 의존성을 기존 [lark-parser](https://pypi.org/project/lark-parser/) 패키지에서 새로운 [lark](https://pypi.org/project/lark/) 패키지로 옮깁니다. Hypothesis의 코드 변경은 없으며, Lark가 1.0 버전부터 PyPI에서 새 이름을 쓰게 되었을 뿐입니다.

### 6.58.0 - 2022-11-19

[`register_random()`](reference/strategies.md#hypothesis.register_random "hypothesis.register_random")은 [6.27.1 - 2021-11-22](#v6-27-1)부터 [`weakref`](../python/library/weakref.md#module-weakref "(in Python v3.15)")를 사용하여, 남아 있는 다른 참조가 없을 때 [`Random`](../python/library/random.md#random.Random "(in Python v3.15)") 호환 객체가 가비지 컬렉션될 수 있게 함으로써 메모리 누수를 방지해 왔습니다. 이제 이런 일이 즉시 일어날 것으로 보이면 오류를 발생시키거나 경고를 내보냅니다.

[`register_random()`](reference/strategies.md#hypothesis.register_random "hypothesis.register_random")의 타입 어노테이션도 확장되어, [`Random`](../python/library/random.md#random.Random "(in Python v3.15)")의 구조적 서브타입이 정적 타입 검사기에서 허용됩니다.

### 6.57.1 - 2022-11-14

이 패치는 일부 내부 타입 어노테이션을 업데이트하고 [`explain`](reference/api.md#hypothesis.Phase.explain "hypothesis.Phase.explain") 단계 보고의 서식 버그를 수정합니다.

### 6.57.0 - 2022-11-14

Hypothesis는 이제 [`text()`](reference/strategies.md#hypothesis.strategies.text "hypothesis.strategies.text")의 `alphabet=` 인수로 전략을 전달했는데 그 전략이 길이가 1인 문자열이 아닌 것을 생성하면 오류를 발생시킵니다. 이는 지금까지 지원된 적이 없으며, [이 StackOverflow 질문](https://stackoverflow.com/a/74336909/9297601) 같은 경우를 잡아내기 위해 명시적인 유효성 검사를 추가하는 것뿐입니다.

### 6.56.4 - 2022-10-28

이 패치는 일부 문서를 업데이트하고, 이전 버전의 버그를 피하기 위해 [exceptiongroup](https://pypi.org/project/exceptiongroup/) 1.0.0 최종 버전에 의존합니다.

### 6.56.3 - 2022-10-17

이 패치는 [`text()`](reference/strategies.md#hypothesis.strategies.text "hypothesis.strategies.text")가 필터 조건식을 몇 가지 더 재작성하게 합니다([issue #3134](https://github.com/HypothesisWorks/hypothesis/issues/3134)). 변화를 알아차리기는 어려울 것입니다.

### 6.56.2 - 2022-10-10

이 패치는 잠정(provisional) [`domains()`](reference/strategies.md#hypothesis.provisional.domains "hypothesis.provisional.domains") 전략이 사용하는 내장 [최상위 도메인 목록](https://www.iana.org/domains/root/db)을 업데이트하고, [`mutually_broadcastable_shapes()`](reference/strategies.md#hypothesis.extra.numpy.mutually_broadcastable_shapes "hypothesis.extra.numpy.mutually_broadcastable_shapes") 문서의 잘못된 예제를 일부 수정합니다.

### 6.56.1 - 2022-10-05

이 패치는 Hypothesis가 부동소수점의 “flush to zero” 모드를 감지했을 때의 오류 메시지를 개선합니다. 이제 어떤 패키지가 이 모드를 활성화했는지 보고하므로 디버깅이 훨씬 쉬워질 수 있습니다. 자세한 내용은 [issue #3458](https://github.com/HypothesisWorks/hypothesis/issues/3458)을 참고하세요.

### 6.56.0 - 2022-10-02

이 릴리스는 [`SearchStrategy`](reference/strategies.md#hypothesis.strategies.SearchStrategy "hypothesis.strategies.SearchStrategy")에 `__bool__()`을 정의합니다. 이전과 마찬가지로 항상 `True`를 반환하지만, 값을 추출하려고 의도했던 경우에 도움이 되도록 경고도 내보냅니다([issue #3463](https://github.com/HypothesisWorks/hypothesis/issues/3463)).

### 6.55.0 - 2022-09-29

[Array API 표준의 향후 버전](https://data-apis.org/array-api/latest/future_API_evolution.html)에 대비하여, [`make_strategies_namespace()`](reference/strategies.md#hypothesis.extra.array_api.make_strategies_namespace "hypothesis.extra.array_api.make_strategies_namespace")는 이제 반환되는 전략 네임스페이스가 준수할 버전을 결정하는 선택적 `api_version` 인수를 받습니다. `None`이면 전달된 배열 모듈 `xp`의 버전을 추론합니다.

이 릴리스는 또한 [`xps.real_dtypes()`](reference/strategies.md#xps.real_dtypes "xps.real_dtypes")를 도입합니다. 현재는 기존 [`xps.numeric_dtypes()`](reference/strategies.md#xps.numeric_dtypes "xps.numeric_dtypes") 전략과 동일하지만, 후자가 표준의 다음 버전에서 복소수를 포함할 것으로 예상되기 때문에 존재합니다.

### 6.54.6 - 2022-09-18

여러 명시적 예제([`@example()`](reference/api.md#hypothesis.example "hypothesis.example")에서 온 것)가 Skip 예외를 발생시키면, 생성된 예제와의 일관성을 위해 이제 이들을 ExceptionGroup으로 모으지 않고 첫 번째 예외를 다시 발생시킵니다([issue #3453](https://github.com/HypothesisWorks/hypothesis/issues/3453)).

### 6.54.5 - 2022-09-05

이 패치는 자동 포매팅 도구를 업데이트하여 API 변경 없이 코드 스타일을 개선합니다.

### 6.54.4 - 2022-08-20

이 패치는 Python 3.9 이하의 일부 타입 어노테이션을 수정하고([issue #3397](https://github.com/HypothesisWorks/hypothesis/issues/3397)), [`Phase.explain`](reference/api.md#hypothesis.Phase.explain "hypothesis.Phase.explain") 단계에 굳이 보고할 필요가 없는 특정 위치를 알려 줍니다([issue #3439](https://github.com/HypothesisWorks/hypothesis/issues/3439)).

### 6.54.3 - 2022-08-12

이 패치는 Ghostwriter에 함수와 클래스 위치에 대한 추가 검사를 넣어, 공개 API를 더 자주 사용하게 합니다.

### 6.54.2 - 2022-08-10

이 패치는 [ExceptionGroup의 내부 예외가 표시되지 않는 pytest 버그](https://github.com/pytest-dev/pytest/issues/9159)에 대한 우회 방법을 수정합니다([issue #3430](https://github.com/HypothesisWorks/hypothesis/issues/3430)).

### 6.54.1 - 2022-08-02

이 패치는 Django의 병렬 테스트 러너와의 호환성을 위해 `FailedHealthCheck`와 `DeadlineExceeded` 예외를 피클링할 수 있게 합니다([issue #3426](https://github.com/HypothesisWorks/hypothesis/issues/3426)).

### 6.54.0 - 2022-08-02

[`여러 실패 예제`](reference/api.md#hypothesis.settings.report_multiple_bugs "hypothesis.settings.report_multiple_bugs")의 보고에 이제 [**PEP 654**](https://peps.python.org/pep-0654/) [ExceptionGroup](https://docs.python.org/3.11/library/exceptions.html#ExceptionGroup) 타입을 사용합니다. 이 타입은 Python 3.10 이하에서는 [exceptiongroup](https://pypi.org/project/exceptiongroup/) 백포트가 제공합니다([issue #3175](https://github.com/HypothesisWorks/hypothesis/issues/3175)). 따라서 `hypothesis.errors.MultipleFailures`는 사용 중단되었습니다.

실패한 예제와 기타 보고는 이제 [**PEP 678**](https://peps.python.org/pep-0678/) 예외 노트로 저장됩니다. 이로써 항상 해당 오류의 트레이스백 및 다른 정보와 함께 표시됩니다.

### 6.53.0 - 2022-07-25

[`from_field()`](reference/strategies.md#hypothesis.extra.django.from_field "hypothesis.extra.django.from_field")는 이제 [`django.contrib.auth.forms`](https://docs.djangoproject.com/en/stable/ref/models/fields/#django.contrib.auth.forms)의 `UsernameField`를 지원합니다.

[issue #3417](https://github.com/HypothesisWorks/hypothesis/issues/3417)을 보고하고 작업해 주신 Afonso Silva님께 감사드립니다.

### 6.52.4 - 2022-07-22

이 패치는 모듈이나 함수의 이름을 받는 **hypothesis write** CLI에 파일 이름을 전달했을 때의 오류 메시지를 개선합니다(예를 들어 **hypothesis write script.py**가 아니라 **hypothesis write gzip**이나 **hypothesis write package.some_function**이어야 합니다).

SciPy 2022 스프린트의 일환으로 이를 구현해 주신 Ed Rogers님께 감사드립니다!

### 6.52.3 - 2022-07-19

이 패치는 비대화형 `.example()`에 대한 경고가 Hypothesis 내부가 아니라 사용자 코드를 가리키도록 합니다([issue #3403](https://github.com/HypothesisWorks/hypothesis/issues/3403)).

이 수정을 제공해 주신 @jameslamb님께 감사드립니다.

### 6.52.2 - 2022-07-19

이 패치는 양쪽 끝이 정해진 큰 구간에서 [`integers()`](reference/strategies.md#hypothesis.strategies.integers "hypothesis.strategies.integers")가 경곗값을 생성할 가능성을 높입니다([issue #2942](https://github.com/HypothesisWorks/hypothesis/issues/2942)).

### 6.52.1 - 2022-07-18

이 패치는 [`integers()`](reference/strategies.md#hypothesis.strategies.integers "hypothesis.strategies.integers")나 [`floats()`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats")에 적용된 [`math.isfinite()`](../python/library/math.md#math.isfinite "(in Python v3.15)"), [`math.isinf()`](../python/library/math.md#math.isinf "(in Python v3.15)"), [`math.isnan()`](../python/library/math.md#math.isnan "(in Python v3.15)")에 대한 필터 재작성을 추가합니다([issue #2701](https://github.com/HypothesisWorks/hypothesis/issues/2701)).

SciPy 스프린트에서 작업해 주신 Sam Clamons님께 감사드립니다!

### 6.52.0 - 2022-07-18

이 릴리스는 [`complex_numbers()`](reference/strategies.md#hypothesis.strategies.complex_numbers "hypothesis.strategies.complex_numbers")에 `allow_subnormal` 인수를 추가하며, 이는 실수부와 허수부 각각에 따로 적용됩니다. [issue #3390](https://github.com/HypothesisWorks/hypothesis/issues/3390)을 해결합니다.

이 수정을 제공해 주신 Evan Tey님께 감사드립니다.

### 6.51.0 - 2022-07-17

[`@composite`](reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite")로 데코레이트된 함수가 아무 값도 추출하지 않으면 사용 중단 경고를 내보냅니다([issue #3384](https://github.com/HypothesisWorks/hypothesis/issues/3384)).

EuroPython 스프린트에서 이 작업을 해 주신 Grzegorz Zieba, Rodrigo Girão, Thomas Ball님께 감사드립니다!

### 6.50.1 - 2022-07-09

이 패치는 최근 [6.49.1](#v6-49-1) 릴리스에 이어 [`@example()`](reference/api.md#hypothesis.example "hypothesis.example") 인수 유효성 검사의 오류 메시지를 개선합니다.

### 6.50.0 - 2022-07-09

이 릴리스는 [`from_dtype()`](reference/strategies.md#hypothesis.extra.numpy.from_dtype "hypothesis.extra.numpy.from_dtype")이 UTF-8로는 인코딩할 수 없지만 (UTF-32를 사용하는) Numpy 배열에서는 유효한 유니코드 문자열을 생성할 수 있게 합니다.

이 로직은 [numpy](https://pypi.org/project/numpy/) >= 1.19에서만 사용됩니다. 이전 버전에는 지난번에 [Hypothesis 5.2](#v5-2-0)를 되돌리게 만든 [이슈](https://github.com/numpy/numpy/issues/15363)가 있기 때문입니다!

### 6.49.1 - 2022-07-05

이 패치는 [`@example`](reference/api.md#hypothesis.example "hypothesis.example")과 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")의 인수 처리 사이에 있던 일부 불일치를 수정합니다([2706](https://github.com/HypothesisWorks/hypothesis/issues/2706#issuecomment-1168363177)).

### 6.49.0 - 2022-07-04

이 릴리스는 [**PEP 612**](https://peps.python.org/pep-0612/) [`typing.ParamSpec`](../python/library/typing.md#typing.ParamSpec "(in Python v3.15)")(또는 [typing-extensions](https://pypi.org/project/typing-extensions/) 백포트)을 사용하여, 첫 번째 인수를 제거하는 [`@st.composite`](reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite")의 동작과 [`functions()`](reference/strategies.md#hypothesis.strategies.functions "hypothesis.strategies.functions")의 시그니처 보존을 IDE, 편집기 플러그인, 그리고 [mypy](https://pypi.org/project/mypy/) 같은 정적 타입 검사기에 표현합니다.

### 6.48.3 - 2022-07-03

[`hypothesis.event()`](reference/api.md#hypothesis.event "hypothesis.event")는 이제 정수나 튜플처럼 약한 참조를 지원하지 않는 해시 가능한 객체에도 동작합니다.

### 6.48.2 - 2022-06-29

이 패치는 일부 내부 인트로스펙션 로직을 정리하며, 이는 향후 릴리스에서 위치 전용 인수의 지원을 개선할 것입니다([issue #2706](https://github.com/HypothesisWorks/hypothesis/issues/2706)).

### 6.48.1 - 2022-06-27

이 릴리스는 조건식의 AST를 바탕으로 `floats().filter(lambda x: x >= 10)` 같은 일부 단순한 필터를 더 효율적인 `floats(min_value=10)`으로 자동으로 재작성합니다.

가능하면 효율적인 형태를 직접 사용할 것을 계속 권장하지만, 이미 단순한 조건식이 있고 수동으로 옮기기가 정말 번거로운 [pandera](https://pypi.org/project/pandera/)의 “`Checks`” 같은 경우에 유용할 것입니다. 자세한 내용은 [issue #2701](https://github.com/HypothesisWorks/hypothesis/issues/2701)을 참고하세요.

### 6.48.0 - 2022-06-27

이 릴리스는 예제를 한 번도 실행하지 않은 테스트에 대해 [`SkipTest`](../python/library/unittest.md#unittest.SkipTest "(in Python v3.15)")를 발생시킵니다. 예를 들어 [`phases`](reference/api.md#hypothesis.settings.phases "hypothesis.settings.phases") 설정이 [`explicit`](reference/api.md#hypothesis.Phase.explicit "hypothesis.Phase.explicit"), [`reuse`](reference/api.md#hypothesis.Phase.reuse "hypothesis.Phase.reuse"), [`generate`](reference/api.md#hypothesis.Phase.generate "hypothesis.Phase.generate") 단계를 제외한 경우입니다. 이는 실제로 실행되지 않아서 고장 난 테스트가 통과하는 것처럼 보이는 경우를 피하는 데 도움이 됩니다([issue #3328](https://github.com/HypothesisWorks/hypothesis/issues/3328)).

### 6.47.5 - 2022-06-25

이 패치는 Python 3.10 이전 버전에서 타입 검사기가 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")의 시그니처를 부분적으로 알 수 없게 만들던 타입 어노테이션을 수정합니다.

### 6.47.4 - 2022-06-23

이 패치는 [python/cpython#93754](https://github.com/python/cpython/pull/93754/)에 따라 Python 3.11에서 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")을 수정합니다.

### 6.47.3 - 2022-06-15

이 패치는 [`too_slow`](reference/api.md#hypothesis.HealthCheck.too_slow "hypothesis.HealthCheck.too_slow") 상태 검사가 [`deadline`](reference/api.md#hypothesis.settings.deadline "hypothesis.settings.deadline")이 긴 테스트와 더 일관되게 동작하도록 하고([issue #3367](https://github.com/HypothesisWorks/hypothesis/issues/3367)), [Hypothesis 6.47.2](#v6-47-2)에서 도입된 [pipenv](https://pypi.org/project/pipenv/) 환경의 설치 문제를 수정합니다([issue #3374](https://github.com/HypothesisWorks/hypothesis/issues/3374)).

### 6.47.2 - 2022-06-12

이제 [**PEP 654**](https://peps.python.org/pep-0654/) [ExceptionGroup](https://docs.python.org/3.11/library/exceptions.html#ExceptionGroup) 타입(이전 Python에서는 [exceptiongroup](https://pypi.org/project/exceptiongroup/) 백포트가 제공)을 사용하여, 정리(teardown) 중에 여러 오류가 발생하면 모두 전파되도록 합니다.

### 6.47.1 - 2022-06-10

Python 3.7+에서는 반복 순서가 안정적이고 이것이 예제 재현에 영향을 줄 수 있으므로, 정돈된 출력기는 더 이상 딕셔너리 키를 정렬하지 않습니다([issue #3370](https://github.com/HypothesisWorks/hypothesis/issues/3370)). 이 PR은 [Ordina Pythoneers](https://www.ordina.nl/vakgebieden/python/)의 후원을 받았습니다.

### 6.47.0 - 2022-06-07

[Ghostwriter](reference/integrations.md#ghostwriter)는 이제 함수와 기타 콜러블에 대한 기존 지원에 더해 [`@classmethod`](../python/builtins/functions.md#classmethod "(in Python v3.15)")나 [`@staticmethod`](../python/builtins/functions.md#staticmethod "(in Python v3.15)") 메서드에 대한 테스트도 작성할 수 있습니다([issue #3318](https://github.com/HypothesisWorks/hypothesis/issues/3318)). 패치를 제공해 주신 Cheuk Ting Ho님께 감사드립니다.

### 6.46.11 - 2022-06-02

완전성을 위해 [`hypothesis.strategies.datetimes()`](reference/strategies.md#hypothesis.strategies.datetimes "hypothesis.strategies.datetimes")의 문서에 [`hypothesis.strategies.timezones()`](reference/strategies.md#hypothesis.strategies.timezones "hypothesis.strategies.timezones")를 언급합니다.

이를 추가해 주신 George Macon님께 감사드립니다.

### 6.46.10 - 2022-06-01

이 릴리스에는 문서에 대한 작은 개선이 몇 가지 포함되어 있습니다. 기여해 주신 Felix Divo님께 감사드립니다!

### 6.46.9 - 2022-05-25

Adrian Garcia Badaracco님의 이 패치는 일부 비공개 내부 구현에 타입 어노테이션을 추가합니다([issue #3074](https://github.com/HypothesisWorks/hypothesis/issues/3074)).

### 6.46.8 - 2022-05-25

Phillip Schanely님의 이 패치는 `min_value`나 `max_value`가 있을 때의 [`floats()`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats") 전략을 변경합니다. Hypothesis는 이제 범위 내에서 표현 가능한 모든 값을 생성할 수 있습니다. hypothesis가 경계 근처의 값과 0에 매우 가까운 값을 테스트할 가능성이 더 높아진 것을 알아차릴 수도 있습니다.

이 변경은 향후 심볼릭 실행 도구 및 퍼저와의 통합도 지원합니다([issue #3086](https://github.com/HypothesisWorks/hypothesis/issues/3086)).

### 6.46.7 - 2022-05-19

이 패치는 [`tuples()`](reference/strategies.md#hypothesis.strategies.tuples "hypothesis.strategies.tuples")와 [`one_of()`](reference/strategies.md#hypothesis.strategies.one_of "hypothesis.strategies.one_of")의 타입 어노테이션을 업데이트하여, 타입 검사기가 인수를 위치 전용으로 요구하게 하고 pyright-strict 모드에서 더 이상 실패하지 않게 합니다([issue #3348](https://github.com/HypothesisWorks/hypothesis/issues/3348) 참고). pyright 검사를 개선하기 위해 Hypothesis 내부 구현도 추가로 변경했습니다.

### 6.46.6 - 2022-05-18

Cheuk Ting Ho님의 이 패치는 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")에서 [`TypedDict`](../python/library/typing.md#typing.TypedDict "(in Python v3.15)")의 어트리뷰트로서 [**PEP 655**](https://peps.python.org/pep-0655/) `Required`와 `NotRequired`에 대한 지원을 추가합니다([issue #3339](https://github.com/HypothesisWorks/hypothesis/issues/3339)).

### 6.46.5 - 2022-05-15

이 패치는 긴 정밀도 부동소수점 데이터 타입(타입 코드 `g`. [`numpy:numpy.typename()`](https://numpy.org/doc/stable/reference/generated/numpy.typename.html) 참고)에 대한 [`from_dtype()`](reference/strategies.md#hypothesis.extra.numpy.from_dtype "hypothesis.extra.numpy.from_dtype")을 수정합니다.

### 6.46.4 - 2022-05-15

이 패치는 잘못된 매개변수 이름이 포함된 사용자 정의 시그니처에 대한 일부 오류 메시지를 개선합니다([issue #3317](https://github.com/HypothesisWorks/hypothesis/issues/3317)).

### 6.46.3 - 2022-05-11

Cheuk Ting Ho님의 이 패치는 런타임 인스턴스가 없는 타입으로 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")이나 [`register_type_strategy()`](reference/strategies.md#hypothesis.strategies.register_type_strategy "hypothesis.strategies.register_type_strategy")를 호출하는 것을 명시적 오류로 처리합니다([issue #3280](https://github.com/HypothesisWorks/hypothesis/issues/3280)).

### 6.46.2 - 2022-05-03

이 패치는 [`@example`](reference/api.md#hypothesis.example "hypothesis.example") 데코레이터가 자기 자신에게 적용될 때 예제가 조용히 누락되던 문제를 수정합니다([issue #3319](https://github.com/HypothesisWorks/hypothesis/issues/3319)). 이는 원래부터 이상한 패턴이었지만, 이제는 동작합니다. 이 패치를 작업해 주신 Ray Sogata, Keeri Tramm, Kevin Khuong님께 감사드립니다!

### 6.46.1 - 2022-05-01

이 패치는 콜러블에 명시적으로 할당된 `__signature__`가 있을 때 [`empty`](../python/library/inspect.md#inspect.Parameter.empty "(in Python v3.15)")를 타입 어노테이션으로 잘못 취급할 수 있던 드문 버그를 수정합니다.

### 6.46.0 - 2022-05-01

이 릴리스는 [`uuids()`](reference/strategies.md#hypothesis.strategies.uuids "hypothesis.strategies.uuids")에 `allow_nil` 인수를 추가합니다. 이것으로 할 수 있는 일은… nil UUID를 생성하는 것입니다. 패치를 제공해 주신 Shlok Gandhi님께 감사드립니다!

### 6.45.4 - 2022-05-01

이 패치는 일부 [Ghostwriter로 작성한](reference/integrations.md#ghostwriter) 테스트에서 누락된 임포트를 수정합니다. [issue #3316](https://github.com/HypothesisWorks/hypothesis/issues/3316)을 수정해 주신 Mel Seto님께 감사드립니다.

### 6.45.3 - 2022-04-30

이 패치는 [Ghostwriter](reference/integrations.md#ghostwriter)가 흔히 쓰이는 인수 이름을 훨씬 더 많이 인식하게 합니다([issue #3311](https://github.com/HypothesisWorks/hypothesis/issues/3311)).

### 6.45.2 - 2022-04-29

이 패치는 [issue #3314](https://github.com/HypothesisWorks/hypothesis/issues/3314)를 수정합니다. 설치가 미묘하게 깨진 일부 드문 상황에서 Hypothesis가 [`domains()`](reference/strategies.md#hypothesis.provisional.domains "hypothesis.provisional.domains")에서, 또는 (Windows에서만) [`timezones()`](reference/strategies.md#hypothesis.strategies.timezones "hypothesis.strategies.timezones")에서 내부 오류를 발생시키던 문제입니다.

이 기여를 해 주신 Munir Abdinur님께 감사드립니다.

### 6.45.1 - 2022-04-27

이 릴리스는 Python 3.11에서 Hypothesis를 실행할 때 `sre_compile`과 `sre_parse` 임포트 및 `importlib.resources` 사용에 대해 나타나던 사용 중단 경고를 수정합니다.

이 기여를 해 주신 Florian Bruhin님께 감사드립니다.

### 6.45.0 - 2022-04-22

이 릴리스는 기본값이 `False`인 `allow_newaxis` 인수를 도입하여 [`xps.indices()`](reference/strategies.md#xps.indices "xps.indices")를 업데이트합니다. `allow_newaxis=True`이면 배열에 차원을 추가하는 인덱스를 생성할 수 있으며, 이는 인덱서에 `None`이 포함됨으로써 이루어집니다. 이 변경은 인덱싱을 통해 차원을 확장하는 명세 변경([data-apis/array-api#408](https://github.com/data-apis/array-api/pull/408))을 지원하기 위한 것입니다.

### 6.44.0 - 2022-04-21

이 릴리스는 [`indexes()`](reference/strategies.md#hypothesis.extra.pandas.indexes "hypothesis.extra.pandas.indexes")와 [`series()`](reference/strategies.md#hypothesis.extra.pandas.series "hypothesis.extra.pandas.series")에 `names` 인수를 추가하여, 특정한 이름이나 다양한 이름을 가진 Pandas 객체를 만들 수 있게 합니다.

Sam Watts님이 기여했습니다.

### 6.43.3 - 2022-04-18

이 패치는 타입 검사기가 위치 인수와 키워드 인수의 혼용에 대해 경고하도록 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")의 타입 어노테이션을 업데이트하고, [issue #3296](https://github.com/HypothesisWorks/hypothesis/issues/3296)을 수정합니다.

### 6.43.2 - 2022-04-16

`pyright --strict`를 위한 타입 어노테이션을 수정했습니다([issue #3287](https://github.com/HypothesisWorks/hypothesis/issues/3287)).

### 6.43.1 - 2022-04-13

이 패치는 [Pydantic GenericModel](https://docs.pydantic.dev/latest/concepts/models/#generic-models)과 콜러블로 [`register_type_strategy()`](reference/strategies.md#hypothesis.strategies.register_type_strategy "hypothesis.strategies.register_type_strategy")를 호출하는 것을 명시적 오류로 처리합니다. `GenericModel`은 런타임에 실제 제네릭 타입이 아니므로 각각의 “매개변수화된 버전”(실제로는 서브클래스!)을 수동으로 등록해야 하기 때문입니다. 자세한 내용은 [issue #2940](https://github.com/HypothesisWorks/hypothesis/issues/2940)을 참고하세요.

### 6.43.0 - 2022-04-12

이 릴리스는 이미 [`@given()`](reference/api.md#hypothesis.given "hypothesis.given")으로 데코레이트된 함수에 `@pytest.fixture`를 적용하는 것을 명시적 오류로 처리합니다. 이전에는 `pytest`가 테스트를 픽스처로 변환한 뒤 전혀 실행하지 않았습니다.

### 6.42.3 - 2022-04-10

이 패치는 `from __future__ import annotations`를 사용하는 파일에 정의된, 복잡한 어노테이션이 있는 [`TypedDict`](../python/library/typing.md#typing.TypedDict "(in Python v3.15)")에 대한 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")을 수정합니다. 이 버그를 찾아내고 수정해 주신 Katelyn Gigante님께 감사드립니다!

### 6.42.2 - 2022-04-10

`--junit-xml`이 지정되었을 때 Hypothesis pytest 플러그인이 유효한 xunit2 노드를 출력하지 않았습니다. 이는 junit 보고서에 노드를 추가하는 내부 API를 변경한 Pytest 5.4부터 깨져 있었습니다.

이는 또한 `--junit-xml` 및 `pytest-xdist`와 함께 hypothesis를 사용할 때 junit xml 보고서가 xunit2와 호환되지 않던 문제도 수정합니다. 이제 `pytest-xdist`와 함께 사용하면 junit 보고서에서 `<properties>` 노드가 그냥 생략됩니다.

자세한 내용은 [이 pytest 이슈](https://github.com/pytest-dev/pytest/issues/1126#issuecomment-484581283), [이 pytest 이슈](https://github.com/pytest-dev/pytest/issues/7767#issuecomment-1082436256), 그리고 [issue #1935](https://github.com/HypothesisWorks/hypothesis/issues/1935)를 참고하세요.

이 버그를 수정해 주신 Brandon Chinn님께 감사드립니다!

### 6.42.1 - 2022-04-10

이 패치는 Python 3.11.0a7에서 정규식의 정돈된 출력을 수정하고, 내장 [최상위 도메인 목록](https://www.iana.org/domains/root/db)을 업데이트합니다.

### 6.42.0 - 2022-04-09

이 릴리스는 [`st.functions(pure=True)`](reference/strategies.md#hypothesis.strategies.functions "hypothesis.strategies.functions")의 불필요한 출력을 줄이고([issue #3253](https://github.com/HypothesisWorks/hypothesis/issues/3253)), 함수의 정돈된 출력을 전반적으로 개선합니다.

### 6.41.0 - 2022-04-01

이 릴리스는 [`infer`](reference/api.md#hypothesis.infer "hypothesis.infer")의 구현을 [`Ellipsis`](../python/builtins/constants.md#Ellipsis "(in Python v3.15)")의 별칭으로 변경합니다. 예를 들어 `@given(a=infer)`는 이제 `@given(a=...)`과 동일합니다. 또한 이제 `@given(...)`을 지정하면 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")이 데코레이트된 함수의 어노테이션을 바탕으로 *모든* 인수의 전략을 추론합니다.

### 6.40.3 - 2022-04-01

이 패치는 [`make_strategies_namespace()`](reference/strategies.md#hypothesis.extra.array_api.make_strategies_namespace "hypothesis.extra.array_api.make_strategies_namespace")에서 반환되는 전략 네임스페이스의 repr을 단순화합니다. 예를 들면 다음과 같습니다.

```pycon
>>> from hypothesis.extra.array_api import make_strategies_namespace
>>> from numpy import array_api as xp
>>> xps = make_strategies_namespace(xp)
>>> xps
make_strategies_namespace(numpy.array_api)
```

### 6.40.2 - 2022-04-01

`int | None` 같은 [**PEP 604**](https://peps.python.org/pep-0604/) 유니언 타입에 대한 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type") 지원을 수정했습니다([issue #3255](https://github.com/HypothesisWorks/hypothesis/issues/3255)).

### 6.40.1 - 2022-04-01

[`given()`](reference/api.md#hypothesis.given "hypothesis.given")에 람다가 전달되었을 때 발생하던 내부 오류를 수정했습니다.

### 6.40.0 - 2022-03-29

[Ghostwriter](reference/integrations.md#ghostwriter)는 이제 둘 이상의 함수가 유효한 입력에 대해 동등한지, *또는* 유효하지 않은 입력에 대해 같은 타입의 예외를 발생시키는지 확인하는 테스트를 작성할 수 있습니다([issue #3267](https://github.com/HypothesisWorks/hypothesis/issues/3267)).

### 6.39.6 - 2022-03-27

이 패치는 [Ghostwriter](reference/integrations.md#ghostwriter)의 사용 편의성을 몇 가지 개선합니다. 이름이 `text`인 인수에는 [`text()`](reference/strategies.md#hypothesis.strategies.text "hypothesis.strategies.text") 전략을 추측하며(…지나고 보니 당연하죠?), 실수로 [`nothing()`](reference/strategies.md#hypothesis.strategies.nothing "hypothesis.strategies.nothing")을 남겨 두었거나 [rich](https://pypi.org/project/rich/) 설치가 깨진 경우의 오류 메시지를 개선했습니다.

### 6.39.5 - 2022-03-26

이 패치는 `-0.0`을 지원하지 않는 Python 구현에서 Hypothesis를 실행할 때의 오류 감지와 메시지를 개선합니다. 이 지원은 [`floats()`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats") 전략에 필요하지만 [안전하지 않은 컴파일러 옵션](https://simonbyrne.github.io/notes/fastmath/)으로 비활성화될 수 있습니다([issue #3265](https://github.com/HypothesisWorks/hypothesis/issues/3265)).

### 6.39.4 - 2022-03-17

이 패치는 일부 내부 서식을 조정합니다. 사용자에게 보이는 변경은 없습니다.

### 6.39.3 - 2022-03-07

[`shrink`](reference/api.md#hypothesis.Phase.shrink "hypothesis.Phase.shrink") 단계가 비활성화되어 있으면, 이제 `report_multiple_examples` 설정 값과 관계없이 오류가 발견되는 즉시 [`generate`](reference/api.md#hypothesis.Phase.generate "hypothesis.Phase.generate") 단계를 중단합니다. 아마도 그것이 원하는 동작일 것이기 때문입니다([issue #3244](https://github.com/HypothesisWorks/hypothesis/issues/3244)).

### 6.39.2 - 2022-03-07

이 패치는 [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")([issue #3225](https://github.com/HypothesisWorks/hypothesis/issues/3225))와 [`floats()`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats")([issue #3207](https://github.com/HypothesisWorks/hypothesis/issues/3207))의 드문 오류 메시지를 명확하게 합니다.

### 6.39.1 - 2022-03-03

이 패치는 바인딩된 내부 함수(`your_test.hypothesis.inner_test`)가 인수를 이름으로 전달받지 않고 위치 인수로 호출되어 [pytest-asyncio](https://pypi.org/project/pytest-asyncio/)가 깨지던 회귀를 수정합니다([issue #3245](https://github.com/HypothesisWorks/hypothesis/issues/3245)).

### 6.39.0 - 2022-03-01

이 릴리스는 Hypothesis의 위치 전용 인수 처리를 개선합니다. 이제 [`@st.composite`](reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite") 전략에서 위치 전용 인수가 허용됩니다.

Python 3.8 이상에서 [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")와 [`from_model()`](reference/strategies.md#hypothesis.extra.django.from_model "hypothesis.extra.django.from_model")의 첫 번째 인수는 이제 언어 차원에서 위치 전용입니다. 따라서 이미 오류였던 경우에, 잘못된 사용으로 인한 `TypeError`는 전략 객체를 사용할 때가 아니라 함수를 호출하는 즉시 발생합니다.

### 6.38.0 - 2022-02-26

이 릴리스는 부동소수점 하드웨어가 [비정규 수](https://en.wikipedia.org/wiki/Subnormal_number)에 대해 IEEE-754를 위반하도록 설정되어 있을 때, 내부 단언문에 걸린 경우에만이 아니라 *일관되게* [`floats()`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats")가 오류를 발생시키도록 합니다([issue #3092](https://github.com/HypothesisWorks/hypothesis/issues/3092)).

이런 일이 생기면 `allow_subnormal=False`를 전달하여 명시적 오류를 억제할 수 있습니다. 그러나 전역적으로 영향을 미치는 안전하지 않은 수학 컴파일러 옵션을 비활성화하여 근본 원인을 고치거나, 최소한 Simon Byrne의 [Beware of fast-math](https://simonbyrne.github.io/notes/fastmath/) 같은 해설을 먼저 참고할 것을 강력히 권장합니다.

### 6.37.2 - 2022-02-21

이 패치는 상태 기반 테스트에서 [`multiple()`](reference/api.md#hypothesis.stateful.multiple "hypothesis.stateful.multiple")로 감싼 단일 값을 반환하면 할당된 변수가 단일 요소가 아니라 튜플인 것처럼 출력되던 버그를 수정합니다([issue #3236](https://github.com/HypothesisWorks/hypothesis/issues/3236)).

### 6.37.1 - 2022-02-21

이 패치는 [pytest](https://pypi.org/project/pytest/) 7에서 rich 트레이스백 표시 로직과 관련하여 나타나던 경고를 수정합니다([issue #3223](https://github.com/HypothesisWorks/hypothesis/issues/3223)).

### 6.37.0 - 2022-02-18

여러 오류를 구분할 때 Hypothesis는 이제 [**PEP 654**](https://peps.python.org/pep-0654/) `ExceptionGroup`의 내부 예외를 살펴봅니다.

### 6.36.2 - 2022-02-13

이 패치는 임시(provisional) [`domains()`](reference/strategies.md#hypothesis.provisional.domains "hypothesis.provisional.domains") 전략이 사용하는, 저장소에 포함된 [최상위 도메인 목록](https://www.iana.org/domains/root/db)을 업데이트합니다.

### 6.36.1 - 2022-01-31

이 패치는 [pytest](https://pypi.org/project/pytest/) 7.0의 일부 사용 중단 경고를 수정하고, 코드 서식과 문서도 일부 업데이트합니다.

### 6.36.0 - 2022-01-19

이 릴리스는 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")과 [`register_type_strategy()`](reference/strategies.md#hypothesis.strategies.register_type_strategy "hypothesis.strategies.register_type_strategy")에 [`typing.Final`](../python/library/typing.md#typing.Final "(in Python v3.15)")을 사용하는 것을 금지합니다.

왜일까요? `Final`은 `class` 정의 중에만 사용할 수 있기 때문입니다. Hypothesis는 클래스 어트리뷰트를 생성하지 않습니다.

또한 그 자체로는 런타임 타입으로서도 의미가 없습니다.

### 6.35.1 - 2022-01-17

이 패치는 [rich](https://pypi.org/project/rich/) 버전 12.0 이상에서 `hypothesis write` 출력의 강조 표시를 수정합니다.

### 6.35.0 - 2022-01-08

이 릴리스는 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")과 [`register_type_strategy()`](reference/strategies.md#hypothesis.strategies.register_type_strategy "hypothesis.strategies.register_type_strategy")에 [`typing.ClassVar`](../python/library/typing.md#typing.ClassVar "(in Python v3.15)")를 사용하는 것을 금지합니다.

왜일까요? `ClassVar`는 `class` 정의 중에만 사용할 수 있기 때문입니다. Hypothesis는 클래스 어트리뷰트를 생성하지 않습니다.

또한 그 자체로는 런타임 타입으로서도 의미가 없습니다.

### 6.34.2 - 2022-01-05

이 패치는 임시(provisional) [`domains()`](reference/strategies.md#hypothesis.provisional.domains "hypothesis.provisional.domains") 전략이 사용하는, 저장소에 포함된 [최상위 도메인 목록](https://www.iana.org/domains/root/db)을 업데이트합니다.

### 6.34.1 - 2021-12-31

이 패치는 [issue #3169](https://github.com/HypothesisWorks/hypothesis/issues/3169)를 수정합니다. 내부의 최소 최근 재사용(least-recently-reused) 캐시가 새로 추가된 항목을 추가 직후에 버리면 발생하던 극히 드문 버그입니다.

### 6.34.0 - 2021-12-31

이 릴리스는 [issue #3133](https://github.com/HypothesisWorks/hypothesis/issues/3133)과 [issue #3144](https://github.com/HypothesisWorks/hypothesis/issues/3144)를 수정합니다. `dtype=object`를 지정하지 않으면 리스트나 집합의 Pandas 시리즈를 생성하려는 시도가 혼란스러운 오류와 함께 실패하던 문제입니다.

### 6.33.0 - 2021-12-30

이 릴리스는 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")과 [`register_type_strategy()`](reference/strategies.md#hypothesis.strategies.register_type_strategy "hypothesis.strategies.register_type_strategy")에 [`typing.TypeAlias`](../python/library/typing.md#typing.TypeAlias "(in Python v3.15)")를 사용하는 것을 금지합니다.

왜일까요? `TypeAlias`는 실제로는 타입이 아니라, 어떤 표현식이 다른 것이 아닌 타입 별칭임을 타입 검사기에 알려 주는 태그이기 때문입니다.

Hypothesis가 이를 전략으로 해석하는 것은 의미가 없습니다. 참고: [issue #2978](https://github.com/HypothesisWorks/hypothesis/issues/2978).

### 6.32.1 - 2021-12-23

이 패치는 자동 포매팅 도구를 업데이트하여 API 변경 없이 코드 스타일을 개선합니다.

### 6.32.0 - 2021-12-23

이 릴리스는 2021-12-23에 [업스트림 지원이 종료된](https://devguide.python.org/#status-of-python-branches) Python 3.6에 대한 지원을 중단합니다.

### 6.31.6 - 2021-12-15

이 패치는 공개 API의 일부가 아닌, 하위 도구를 위한 임시 훅을 추가합니다.

### 6.31.5 - 2021-12-14

이 릴리스는 저작권 헤더를 [일반적인 저작자 표시를 사용하고 연도를 생략하도록](https://www.linuxfoundation.org/blog/copyright-notices-in-open-source-software-projects/) 업데이트합니다.

### 6.31.4 - 2021-12-11

이 패치는 `.example()` 메서드가 테스트 시점의 데이터 생성을 더 잘 대표하게 합니다. 다만 가독성이 크게 떨어지는 경우가 많습니다([issue #3182](https://github.com/HypothesisWorks/hypothesis/issues/3182)).

### 6.31.3 - 2021-12-10

이 패치는 일부 전략의 시그니처를 알아보기 쉽게 하기 위해 Hypothesis의 일부 내부 함수의 어노테이션을 개선합니다. 특히 [hypothesis.extra.numpy](reference/strategies.md#hypothesis-numpy)와 [hypothesis.extra.array_api 확장](reference/strategies.md#array-api)이 공유하는 전략이 이 패치의 혜택을 받습니다.

### 6.31.2 - 2021-12-10

이 패치는 상태 기반 테스트의 반증 예제에서 불변 조건(invariant) 표시를 수정합니다([issue #3185](https://github.com/HypothesisWorks/hypothesis/issues/3185)).

### 6.31.1 - 2021-12-10

이 패치는 평면(flat) 인덱스가 생성되지 않도록 [`xps.indices()`](reference/strategies.md#xps.indices "xps.indices")를 업데이트합니다. 즉 생성된 인덱스는 이제 줄임표가 없으면 항상 배열의 각 축을 명시적으로 포함합니다. 이는 평면 인덱싱 지원을 중단한 명세 변경([#272](https://github.com/data-apis/array-api/pull/272))과 일치시키기 위한 것입니다.

### 6.31.0 - 2021-12-09

이 릴리스는 [Django](https://pypi.org/project/Django/) 4.0과 호환되게 합니다. 특히 [`zoneinfo`](../python/library/zoneinfo.md#module-zoneinfo "(in Python v3.15)") 시간대 사용에 대한 지원을 추가합니다(다만 필요한 경우 새로운 `USE_DEPRECATED_PYTZ` 설정을 따릅니다).

### 6.30.1 - 2021-12-05

이 패치는 임시(provisional) [`domains()`](reference/strategies.md#hypothesis.provisional.domains "hypothesis.provisional.domains") 전략이 사용하는, 저장소에 포함된 [최상위 도메인 목록](https://www.iana.org/domains/root/db)을 업데이트합니다.

### 6.30.0 - 2021-12-03

이 릴리스는 [`floats()`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats") 전략에 [비정규 부동소수점 수](https://en.wikipedia.org/wiki/Subnormal_number)의 생성을 명시적으로 켜고 끌 수 있는 `allow_subnormal` 인수를 추가합니다([issue #3155](https://github.com/HypothesisWorks/hypothesis/issues/3155)). 이러한 생성을 비활성화하는 것은 라이브러리의 flush-to-zero 빌드를 테스트할 때 유용합니다.

[`nps.from_dtype()`](reference/strategies.md#hypothesis.extra.numpy.from_dtype "hypothesis.extra.numpy.from_dtype")과 [`xps.from_dtype()`](reference/strategies.md#xps.from_dtype "xps.from_dtype")도 `allow_subnormal` 인수를 받을 수 있으며, 배열 모듈 `xp`가 flush-to-zero로 동작하는 것이 감지되면(CuPy에서 일반적임) [`xps.from_dtype()`](reference/strategies.md#xps.from_dtype "xps.from_dtype")이나 [`xps.arrays()`](reference/strategies.md#xps.arrays "xps.arrays")는 기본적으로 비정규 수를 비활성화합니다.

### 6.29.3 - 2021-12-02

이 패치는 `base_shape`를 넘어 확장되는 차원에 대해 생성할 수 있는 크기 1 차원의 패턴을 제한하던 [`mutually_broadcastable_shapes()`](reference/strategies.md#hypothesis.extra.numpy.mutually_broadcastable_shapes "hypothesis.extra.numpy.mutually_broadcastable_shapes")의 버그를 수정합니다([issue #3170](https://github.com/HypothesisWorks/hypothesis/issues/3170)).

### 6.29.2 - 2021-12-02

이 패치는 DataFrame의 정돈된 출력을 명확하게 합니다([issue #3114](https://github.com/HypothesisWorks/hypothesis/issues/3114)).

### 6.29.1 - 2021-12-02

이 패치는 [`timezones()`](reference/strategies.md#hypothesis.strategies.timezones "hypothesis.strategies.timezones")의 [tzdata](https://pypi.org/project/tzdata/) 패키지에 대한 [Windows 전용 요구 사항](https://docs.python.org/3/library/zoneinfo.html#data-sources)을 문서화하고, `pip install hypothesis[zoneinfo]`가 최신 버전을 설치하도록 합니다.

### 6.29.0 - 2021-11-29

이 릴리스는 [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")가 인식되지 않는 타입 힌트를 해석할 때 [`deferred()`](reference/strategies.md#hypothesis.strategies.deferred "hypothesis.strategies.deferred")를 사용하게 하여, 일부 인수에 제약 조건이 있는 재귀 타입의 전략을 편리하게 등록할 수 있게 합니다([issue #3026](https://github.com/HypothesisWorks/hypothesis/issues/3026)):

```python
class RecursiveClass:
    def __init__(self, value: int, next_node: typing.Optional["SomeClass"]):
        assert value > 0
        self.value = value
        self.next_node = next_node

st.register_type_strategy(
    RecursiveClass, st.builds(RecursiveClass, value=st.integers(min_value=1))
)
```

### 6.28.1 - 2021-11-28

이 릴리스는 컬렉션 크기와 관련된 일부 내부 계산을 수정합니다([issue #3143](https://github.com/HypothesisWorks/hypothesis/issues/3143)).

### 6.28.0 - 2021-11-28

이 릴리스는 Hypothesis가 설치되어 있지만 실제로 사용되지는 않는 테스트 스위트에서 Hypothesis를 임포트하여 [Hypothesis의 엔트리 포인트](extensions.md#entry-points)를 실행시키는 일을 피하도록 [pytest](https://pypi.org/project/pytest/) 플러그인을 수정합니다([issue #3140](https://github.com/HypothesisWorks/hypothesis/issues/3140)).

### 6.27.3 - 2021-11-28

이 릴리스는 Python 3.9 이상에서 [**PEP 585**](https://peps.python.org/pep-0585/) 내장 제네릭 타입(예: `list[int]`)을 포함하는 유니언에 대해 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")이 실패하던 [issue #3080](https://github.com/HypothesisWorks/hypothesis/issues/3080)을 수정합니다.

### 6.27.2 - 2021-11-26

이 패치는 **hypothesis codemod** [명령](reference/integrations.md#hypothesis-cli)을 다소 빠르게 합니다.

### 6.27.1 - 2021-11-22

이 패치는 [`register_random()`](reference/strategies.md#hypothesis.register_random "hypothesis.register_random")과 몇 가지 내부 캐시의 기반 자료 구조가 [`weakref.WeakValueDictionary`](../python/library/weakref.md#weakref.WeakValueDictionary "(in Python v3.15)")를 사용하도록 변경합니다. 이는 메모리 사용량을 줄이며, 등록된 [`Random`](../python/library/random.md#random.Random "(in Python v3.15)") 인스턴스가 일부 테스트에서만 사용될 때 성능을 개선할 수 있습니다([issue #3131](https://github.com/HypothesisWorks/hypothesis/issues/3131)).

### 6.27.0 - 2021-11-22

이 릴리스는 [pytest](https://pypi.org/project/pytest/)나 [better-exceptions](https://pypi.org/project/better-exceptions/)가 설치되고 활성화되어 있으면 Hypothesis의 다중 오류 보고가 이를 사용해 트레이스백의 서식을 지정하게 합니다([issue #3116](https://github.com/HypothesisWorks/hypothesis/issues/3116)).

### 6.26.0 - 2021-11-21

가능한 264개의 부동소수점 수 중 253개가 `nan`이고, Python은 이들을 모두 똑같이 출력한다는 사실을 알고 계셨나요?

nan은 *보통* 부호 비트와 가수부가 모두 0이지만, [항상 그런 것은 아니며](https://wingolog.org/archives/2011/05/18/value-representation-in-javascript-implementations), [‘신호(signaling)’ nan은 트랩이나 오류를 일으킬 수 있습니다](https://en.wikipedia.org/wiki/NaN#Signaling_NaN). CI 로그 등에서 이런 오류를 구분하는 데 도움이 되도록, Hypothesis는 이제 음수 nan을 `-nan`으로 출력하고 해당하는 경우 `# Saw 3 signaling NaNs` 같은 주석을 추가합니다.

### 6.25.0 - 2021-11-19

이 릴리스는 `s.map(lambda x: x)`와 `lists().filter(len)` 같은 몇 가지 특수한 경우를 더 효율적으로 만드는 특별한 필터링 로직을 추가합니다([issue #2701](https://github.com/HypothesisWorks/hypothesis/issues/2701)).

### 6.24.6 - 2021-11-18

이 패치는 [`floats()`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats")가 [“비정규” 부동소수점 수](https://en.wikipedia.org/wiki/Subnormal_number)를 더 자주 생성하게 합니다. 이 드문 값들은 [-ffast-math 같은 안전하지 않은 컴파일러 최적화](https://simonbyrne.github.io/notes/fastmath/#flushing_subnormals_to_zero)와 이상한 상호작용을 일으킬 수 있기 때문입니다([issue #2976](https://github.com/HypothesisWorks/hypothesis/issues/2976)).

### 6.24.5 - 2021-11-16

이 패치는 [`datetimes()`](reference/strategies.md#hypothesis.strategies.datetimes "hypothesis.strategies.datetimes") 전략의 드문 내부 오류를 수정합니다. *만약* DST 오프셋이 음수이고(`Europe/Dublin`만 해당하며, 나름의 이유가 있으리라 생각합니다) `tzinfo` 객체가 ([**PEP 495**](https://peps.python.org/pep-0495/) 이전에 나온) [pytz](https://pypi.org/project/pytz/) 시간대이면, DST 전환으로 건너뛰는 한 시간 안의 시각을 검사할 때 `allow_imaginary=False`의 구현이 비정상 종료되던 문제입니다.

### 6.24.4 - 2021-11-15

이 패치는 Hypothesis에 자체 내부 [`Random`](../python/library/random.md#random.Random "(in Python v3.15)") 인스턴스를 부여하여, 전역 난수 상태를 재설정하는 테스트 스위트가 속성 기반 테스트 사이에 이상한 상관관계를 유발하지 않도록 합니다([issue #2135](https://github.com/HypothesisWorks/hypothesis/issues/2135)).

### 6.24.3 - 2021-11-13

이 패치는 [`note()`](reference/api.md#hypothesis.note "hypothesis.note")의 문서를 업데이트합니다([issue #3147](https://github.com/HypothesisWorks/hypothesis/issues/3147)).

### 6.24.2 - 2021-11-05

이 패치는 [Array API 확장](reference/strategies.md#array-api)의 내부 테스트가 새로운 명세 변경과 일치하도록 업데이트합니다. 해당 변경은 `sum()`이 불리언 배열을 받지 않는 것([#234](https://github.com/data-apis/array-api/pull/234)), `unique()`가 별도의 함수들로 나뉜 것([#275](https://github.com/data-apis/array-api/pull/275)), NaN을 서로 다른 값으로 취급하는 것([#310](https://github.com/data-apis/array-api/pull/310))입니다. 사용자에게 보이는 영향은 없습니다.

### 6.24.1 - 2021-11-01

이 패치는 임시(provisional) [`domains()`](reference/strategies.md#hypothesis.provisional.domains "hypothesis.provisional.domains") 전략이 사용하는, 저장소에 포함된 [최상위 도메인 목록](https://www.iana.org/domains/root/db)을 업데이트합니다.

### 6.24.0 - 2021-10-23

이 패치는 잠정(provisional) [`domains()`](reference/strategies.md#hypothesis.provisional.domains "hypothesis.provisional.domains") 전략이 사용하는 내장 [최상위 도메인 목록](https://data.iana.org/TLD/tlds-alpha-by-domain.txt)을 업데이트합니다.

(gTLD는 [추가될](https://newgtlds.icann.org/en/) 수도 있고 [제거될](https://www.icann.org/resources/pages/gtld-registry-agreement-termination-2015-10-09-en) 수도 있다는 사실을 알고 계셨나요?)

### 6.23.4 - 2021-10-20

이 패치는 [`xps.arrays()`](reference/strategies.md#xps.arrays "xps.arrays")의 `shapes`로 유효한 shape도 전략도 아닌 것이 전달되었을 때의 오류를 추가합니다.

### 6.23.3 - 2021-10-18

이 패치는 [shed](https://pypi.org/project/shed/)로 코드 서식을 업데이트합니다.

### 6.23.2 - 2021-10-08

이 패치는 [NumPy](https://numpy.org/doc/stable/index.html) API 문서에 대한 외부 링크를 `sphinx.ext.intersphinx` 상호 참조로 바꿉니다. 순수한 문서 개선입니다.

### 6.23.1 - 2021-09-29

이 패치는 [`xps.arrays()`](reference/strategies.md#xps.arrays "xps.arrays")의 내부 로직을 정리합니다. 사용자에게 보이는 변경은 없습니다.

### 6.23.0 - 2021-09-26

이 릴리스는 [pytest](https://pypi.org/project/pytest/)를 따라 [`SystemExit`](../python/builtins/exceptions.md#SystemExit "(in Python v3.15)")와 [`GeneratorExit`](../python/builtins/exceptions.md#GeneratorExit "(in Python v3.15)") 예외를 테스트 실패로 간주합니다. 즉 이들이 [`BaseException`](../python/builtins/exceptions.md#BaseException "(in Python v3.15)")을 직접 서브클래싱하더라도 최소 예제로 축소하고 불안정성(flakiness)을 검사합니다([issue #2223](https://github.com/HypothesisWorks/hypothesis/issues/2223)).

[`KeyboardInterrupt`](../python/builtins/exceptions.md#KeyboardInterrupt "(in Python v3.15)")는 계속해서 모든 것을 중단시키며, 즉시 다시 발생합니다.

### 6.22.0 - 2021-09-24

이 릴리스는 django 테스트를 위한 [`LiveServerTestCase`](reference/api.md#hypothesis.extra.django.LiveServerTestCase "hypothesis.extra.django.LiveServerTestCase")와 [`StaticLiveServerTestCase`](reference/api.md#hypothesis.extra.django.StaticLiveServerTestCase "hypothesis.extra.django.StaticLiveServerTestCase")를 추가합니다. 이 기능을 제공해 주신 Ivan Tham님께 감사드립니다!

### 6.21.6 - 2021-09-19

이 패치는 명시적 예외 연쇄에 대한 [flake8-bugbear](https://pypi.org/project/flake8-bugbear/)의 `B904` 같은 새로운 린터 경고를 일부 수정하므로, 트레이스백이 조금 더 보기 좋아질 수 있습니다.

### 6.21.5 - 2021-09-16

이 릴리스는 [Array API 확장](reference/strategies.md#array-api)의 [`from_dtype()`](reference/strategies.md#xps.from_dtype "xps.from_dtype")과 [`arrays()`](reference/strategies.md#xps.arrays "xps.arrays")에서 `None`이 float64 dtype으로 추론되던 문제를 수정합니다.

### 6.21.4 - 2021-09-16

이 릴리스는 `async` 함수를 데코레이트할 때 [`@given()`](reference/api.md#hypothesis.given "hypothesis.given") 데코레이터의 타입 힌트를 수정합니다([issue #3099](https://github.com/HypothesisWorks/hypothesis/issues/3099)).

### 6.21.3 - 2021-09-15

이 릴리스는 내장 함수에 대해 Ghostwriter가 작성하는 테스트를 개선합니다([issue #2977](https://github.com/HypothesisWorks/hypothesis/issues/2977)).

### 6.21.2 - 2021-09-15

이 릴리스는 [`basic_indices()`](reference/strategies.md#hypothesis.extra.numpy.basic_indices "hypothesis.extra.numpy.basic_indices")에서 `allow_newaxis == False`일 때 `min_dims > len(shape)`와 `max_dims > len(shape)`를 사용하는 것을 모두 사용 중단합니다([issue #3091](https://github.com/HypothesisWorks/hypothesis/issues/3091)).

### 6.21.1 - 2021-09-13

이 릴리스는 데코레이터와 관련된 특정 상황에서 [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")와 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")의 동작을 개선합니다([issue #2495](https://github.com/HypothesisWorks/hypothesis/issues/2495) 및 [issue #3029](https://github.com/HypothesisWorks/hypothesis/issues/3029)).

### 6.21.0 - 2021-09-11

이 릴리스는 [Array API 표준](https://data-apis.org/)을 채택한 배열/텐서 라이브러리를 위한 전략을 도입합니다([issue #3037](https://github.com/HypothesisWorks/hypothesis/issues/3037)). 이 전략들은 [hypothesis.extra.array_api 확장](reference/strategies.md#array-api)에서 사용할 수 있으며, 기존의 [NumPy용 전략](reference/strategies.md#hypothesis-numpy)과 거의 같은 방식으로 동작합니다.

### 6.20.1 - 2021-09-10

이 패치는 바운드 메서드에 `given()`을 인라인으로 호출하면 `self` 인수를 올바르게 처리하지 못하던 [issue #961](https://github.com/HypothesisWorks/hypothesis/issues/961)을 수정합니다.

### 6.20.0 - 2021-09-09

이 릴리스는 [`slices()`](reference/strategies.md#hypothesis.strategies.slices "hypothesis.strategies.slices")가 `step=None`을 생성할 수 있게 하고, `start` 인덱스가 `size`와 같아질 수 있던 off-by-one 오류를 수정합니다. 이는 모든 Python 시퀀스와 Numpy 배열에서는 잘 동작하지만 [Array API 표준](https://data-apis.org/)에서는 정의되지 않은 동작입니다([pull request #3065](https://github.com/HypothesisWorks/hypothesis/pull/3065) 참고).

### 6.19.0 - 2021-09-08

이 릴리스는 예상 밖이거나 지원되지 않는 일을 했을 때 [상태 기반 테스트](reference/api.md#stateful)가 이를 알려 줄 가능성을 높입니다:

- [`return_value`](reference/api.md#hypothesis.HealthCheck.return_value "hypothesis.HealthCheck.return_value") 상태 검사는 이제 [`invariant()`](reference/api.md#hypothesis.stateful.invariant "hypothesis.stateful.invariant")뿐 아니라, `target` 번들이 없는 [`rule()`](reference/api.md#hypothesis.stateful.rule "hypothesis.stateful.rule")과 [`initialize()`](reference/api.md#hypothesis.stateful.initialize "hypothesis.stateful.initialize") 규칙에도 적용됩니다.
- [`consumes()`](reference/api.md#hypothesis.stateful.consumes "hypothesis.stateful.consumes") 번들을 `target`으로 사용하는 것은 사용 중단되었으며, 향후 버전에서 오류가 될 것입니다.

기존 코드에서 이 새로운 검사가 발동한다면 관련된 버그나 오해가 있는지 확인하세요. 이러한 패턴은 *한 번도* 효과가 있었던 적이 없습니다.

### 6.18.0 - 2021-09-06

이 릴리스는 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")에 멋진 기능을 추가합니다. [`typing.Annotated`](../python/library/typing.md#typing.Annotated "(in Python v3.15)") 타입을 해석할 때 어노테이션 중 하나가 전략 객체이면 이를 추론된 전략으로 사용합니다. 예를 들면 다음과 같습니다:

```python
PositiveInt = Annotated[int, st.integers(min_value=1)]
```

전략이 여러 개이면 가장 바깥쪽의 마지막 어노테이션을 사용합니다. 논의는 [issue #2978](https://github.com/HypothesisWorks/hypothesis/issues/2978)과 [pull request #3082](https://github.com/HypothesisWorks/hypothesis/pull/3082)를 참고하세요.

[`get_type_hints(..., include_extras=False)`](../python/library/typing.md#typing.get_type_hints "(in Python v3.15)")*를 위해 Python 3.9 이상이 필요합니다.*

### 6.17.4 - 2021-08-31

이 패치는 고유한 [`arrays()`](reference/strategies.md#hypothesis.extra.numpy.arrays "hypothesis.extra.numpy.arrays")를 훨씬 더 효율적으로 만듭니다. 특히 8비트 정수처럼 유효한 요소가 몇 개뿐일 때 효과가 큽니다([issue #3066](https://github.com/HypothesisWorks/hypothesis/issues/3066)).

### 6.17.3 - 2021-08-30

이 패치는 [`array_shapes()`](reference/strategies.md#hypothesis.extra.numpy.array_shapes "hypothesis.extra.numpy.array_shapes")의 repr을 수정합니다.

### 6.17.2 - 2021-08-30

이 패치는 프록시 데코레이터의 일부 내부 헬퍼 코드를 감싸서, 메서드 독스트링의 변경이 해당 메서드의 다른 인스턴스로 옮겨 가지 않도록 합니다.

### 6.17.1 - 2021-08-29

이 패치는 [issue #3065](https://github.com/HypothesisWorks/hypothesis/issues/3065)를 준비하기 위해 일부 내부 헬퍼 코드를 옮깁니다. 문서화되지 않은 내부 구현에 의존하지 않았다면 사용자에게 보이는 변경은 없습니다.

### 6.17.0 - 2021-08-27

이 릴리스는 [상태 기반 테스트](reference/api.md#stateful) API에 타입 어노테이션을 추가합니다.

이 기여를 해 주신 Ruben Opdebeeck님께 감사드립니다!

### 6.16.0 - 2021-08-27

이 릴리스는 [`@composite`](reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite") 함수의 `draw` 인수에 재사용할 수 있는 타입 힌트로 [`DrawFn`](reference/strategies.md#hypothesis.strategies.DrawFn "hypothesis.strategies.DrawFn") 타입을 추가합니다.

이 기여를 해 주신 Ruben Opdebeeck님께 감사드립니다!

### 6.15.0 - 2021-08-22

이 릴리스는 [`@given()`](reference/api.md#hypothesis.given "hypothesis.given")이 코루틴 함수, 즉 `async def`로 정의한 함수에 적용되었을 때 더 유용한 오류 메시지를 내보냅니다([issue #3054](https://github.com/HypothesisWorks/hypothesis/issues/3054)).

이는 이전에는 일반적인 [`return_value`](reference/api.md#hypothesis.HealthCheck.return_value "hypothesis.HealthCheck.return_value") 상태 검사로만 처리되었는데, 이 검사는 [사용자 정의 실행기](reference/api.md#custom-function-execution)를 사용하거나 이를 대신 처리해 주는 [pytest-trio](https://pypi.org/project/pytest-trio/) 또는 [pytest-asyncio](https://pypi.org/project/pytest-asyncio/) 같은 라이브러리를 사용하도록 안내하지 않습니다.

### 6.14.9 - 2021-08-20

이 패치는 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")이 여러 매개변수화된 제네릭 타입을 상속하는 타입을 해석하지 못하던 Hypothesis 6.14.8의 회귀를 수정합니다. 이 회귀는 [returns](https://pypi.org/project/returns/) 패키지에 영향을 주었습니다([issue #3060](https://github.com/HypothesisWorks/hypothesis/issues/3060)).

### 6.14.8 - 2021-08-16

이 패치는 `class Lines(Sequence[str]):`처럼 매개변수화된 제네릭 타입의 서브클래스에 대해 전략을 등록해도 `st.from_type(Sequence[int])` 같은 관련 없는 전략으로 “새어 나가지” 않도록 합니다([issue #2951](https://github.com/HypothesisWorks/hypothesis/issues/2951)). 안타깝게도 이 수정에는 [**PEP 560**](https://peps.python.org/pep-0560/), 즉 Python 3.7 이상이 필요합니다.

### 6.14.7 - 2021-08-14

이 패치는 [attrs](https://pypi.org/project/attrs/) 클래스가 [ghostwriter](reference/integrations.md#ghostwriter)에서 내부 오류를 일으킬 수 있던 [issue #3050](https://github.com/HypothesisWorks/hypothesis/issues/3050)을 수정합니다.

### 6.14.6 - 2021-08-07

이 패치는 자기 참조 전방 참조 문자열이 있는 [**PEP 585**](https://peps.python.org/pep-0585/) 내장 제네릭을 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")이 전략으로 해석할 수 없는 [issue #3016](https://github.com/HypothesisWorks/hypothesis/issues/3016)의 오류 메시지를 개선합니다.

### 6.14.5 - 2021-07-27

이 패치는 `hypothesis.strategies._internal.types.is_a_new_type`을 수정합니다. 이는 `NewType`이 함수인 Python `3.10.0b4`에서 실패하고 있었습니다.

### 6.14.4 - 2021-07-26

이 패치는 Python 3.10에서 [`typing.NewType`](../python/library/typing.md#typing.NewType "(in Python v3.15)")에 대한 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")과 [`register_type_strategy()`](reference/strategies.md#hypothesis.strategies.register_type_strategy "hypothesis.strategies.register_type_strategy")를 수정합니다. Python 3.10에서 기반 구현이 변경되었습니다(자세한 내용은 [bpo-44353](https://bugs.python.org/issue44353) 참고).

### 6.14.3 - 2021-07-18

이 패치는 자동 포매팅 도구를 업데이트하여 API 변경 없이 코드 스타일을 개선합니다.

### 6.14.2 - 2021-07-12

이 패치는 실행 간에 데이터 생성이 일관되지 않아 실패하는(즉 `Flaky`를 발생시키는) 테스트의 트레이스백이 짧아지도록 합니다.

### 6.14.1 - 2021-07-02

이 패치는 일부 내부 타입 어노테이션을 업데이트합니다. 사용자에게 보이는 변경은 없습니다.

### 6.14.0 - 2021-06-09

[`Phase.explain`](reference/api.md#hypothesis.Phase.explain "hypothesis.Phase.explain") 단계는 이제 축소가 활성화되어 있어야 하며, deadline 초과 오류에 대해서는 자동으로 건너뜁니다.

### 6.13.14 - 2021-06-04

이 패치는 길이 5까지의 튜플에 대해 요소 타입을 보존하도록 [`tuples()`](reference/strategies.md#hypothesis.strategies.tuples "hypothesis.strategies.tuples") 전략의 타입 어노테이션을 개선합니다([issue #3005](https://github.com/HypothesisWorks/hypothesis/issues/3005)).

[`one_of()`](reference/strategies.md#hypothesis.strategies.one_of "hypothesis.strategies.one_of")와 마찬가지로, 이것이 [**PEP 646**](https://peps.python.org/pep-0646/)에 대한 [계획된 확장](https://mail.python.org/archives/list/typing-sig@python.org/thread/LOQFV3IIWGFDB7F5BDX746EZJG4VVBI3/)이 (바라건대 Python 3.11에서) 릴리스되기 전까지 할 수 있는 최선입니다.

### 6.13.13 - 2021-06-04

이 패치는 [Ghostwriter](reference/integrations.md#ghostwriter)에 *어떤* 모듈에서든 그 모듈이 정의한 [사용자 정의 ufunc](https://numpy.org/doc/stable/reference/ufuncs.html)를 찾는 방법과, `yaml.unsafe_load()`가 `yaml.safe_load()`를 되돌리는 것이 아니라는 점을 가르칩니다.

### 6.13.12 - 2021-06-03

이 패치는 테스트 스위트의 코드 커버리지 검사에서 제외되는 내부 코드의 양을 줄입니다.

사용자에게 보이는 변경은 없습니다.

### 6.13.11 - 2021-06-02

이 패치는 이전에 Python 2 호환성을 쉽게 유지하기 위해 존재하던 오래된 내부 헬퍼 코드를 제거합니다.

사용자에게 보이는 변경은 없습니다.

### 6.13.10 - 2021-05-30

이 릴리스는 테스트 스위트의 안정성을 높이기 위해 일부 내부 코드를 조정합니다.

사용자에게 보이는 변경은 없습니다.

### 6.13.9 - 2021-05-30

이 패치는 전략 필터링과 관련된 일부 내부 코드를 정리합니다.

사용자에게 보이는 변경은 없습니다.

### 6.13.8 - 2021-05-28

이 패치는 정수를 생성하는 일부 내부 코드의 성능을 약간 개선합니다.

### 6.13.7 - 2021-05-27

이 패치는 `from_regex("", fullmatch=True)`가 의도치 않게 비어 있지 않은 문자열을 생성하게 하던 [`from_regex()`](reference/strategies.md#hypothesis.strategies.from_regex "hypothesis.strategies.from_regex")의 버그를 수정합니다([issue #4982](https://github.com/HypothesisWorks/hypothesis/issues/4982)).

빈 정규식 패턴에 완전히 일치하는 문자열은 빈 문자열뿐입니다.

### 6.13.6 - 2021-05-26

이 패치는 일부 경우에 [`integers()`](reference/strategies.md#hypothesis.strategies.integers "hypothesis.strategies.integers")가 양수 값이 아니라 음수 값 쪽으로 축소되던 버그를 수정합니다.

### 6.13.5 - 2021-05-24

이 패치는 `hypothesis write --binary-op`가 항등원을 찾는 내부 탐색에서 나온 [재현 방법 안내](reference/api.md#reproducing-inputs)를 출력할 수 있던 드문 경우를 수정합니다.

### 6.13.4 - 2021-05-24

이 패치는 [pyupgrade](https://pypi.org/project/pyupgrade/)와 [shed](https://pypi.org/project/shed/)의 최신 버전을 사용하여 불필요한 중간 리스트 컴프리헨션을 일부 제거합니다.

### 6.13.3 - 2021-05-23

이 패치는 유효하지 않은 테스트 함수에 `.hypothesis` 프로퍼티를 추가하여 유효한 테스트와 일치시키고, [pytest-asyncio](https://pypi.org/project/pytest-asyncio/)가 실제 오류 메시지를 삼키고 버전 비호환 오류를 잘못 발생시키던 버그를 수정합니다.

### 6.13.2 - 2021-05-23

Hypothesis의 일부 numpy/pandas 전략은 큰 배열의 생성을 빠르게 하기 위해 `fill` 인수를 사용합니다. 모든 슬롯을 하나씩 채우는 대신 채우기 값 하나를 생성하여 여러 배열 슬롯에서 공유합니다.

`fill` 인수가 제공되지 않으면, Hypothesis는 더 빠른 방식을 계속 사용할 수 있도록 `elements` 인수를 자동으로 채우기 전략으로 사용해도 괜찮은지 감지하려고 시도합니다.

이 패치는 괜찮다고 100% 보장할 수 없는 일부 경우에도 이 최적화가 적용되던 버그를 수정합니다.

이 때문에 일부 numpy/pandas 테스트가 느려진다면, Hypothesis가 항상 더 빠른 방식을 사용하도록 관련 전략에 명시적인 `fill` 인수를 추가해 보세요.

### 6.13.1 - 2021-05-20

이 패치는 내장 전략에 대한 임포트 시점의 일부 내부 일관성 검사를 강화합니다.

사용자에게 보이는 변경은 없습니다.

### 6.13.0 - 2021-05-18

이 릴리스는 [`urls()`](reference/strategies.md#hypothesis.provisional.urls "hypothesis.provisional.urls") 전략에 URL 프래그먼트 생성을 추가합니다([issue #2908](https://github.com/HypothesisWorks/hypothesis/issues/2908)). [PyCon US 멘토링 스프린트](https://us.pycon.org/2021/summits/mentored-sprints/)에서 이 패치를 기여해 주신 Pax (R. Margret)님께 감사드립니다!

### 6.12.1 - 2021-05-17

이 패치는 [버전 5.43.7](#v5-43-7)부터 [`just()`](reference/strategies.md#hypothesis.strategies.just "hypothesis.strategies.just")와 [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from") 전략의 `repr()`에서 `.map()`과 `.filter()` 메서드가 누락되던 [issue #2964](https://github.com/HypothesisWorks/hypothesis/issues/2964)를 수정합니다.

### 6.12.0 - 2021-05-06

이 릴리스는 조건식의 AST를 바탕으로 `integers().filter(lambda x: x > 9)` 같은 일부 단순한 필터를 더 효율적인 `integers(min_value=10)`으로 자동으로 재작성합니다.

가능하면 효율적인 형태를 직접 사용할 것을 계속 권장하지만, 이미 단순한 조건식이 있고 수동으로 옮기기가 정말 번거로운 [pandera](https://pypi.org/project/pandera/)의 “`Checks`” 같은 경우에 유용할 것입니다. floats와 단순한 text 전략에 관한 아이디어는 [issue #2701](https://github.com/HypothesisWorks/hypothesis/issues/2701)을 참고하세요.

### 6.11.0 - 2021-05-06

[`hypothesis.target()`](reference/api.md#hypothesis.target "hypothesis.target")은 이제 `observation` 값을 반환하므로, `assert target(abs(a - b)) < 0.1` 같은 표현식 안에서 편리하게 인라인으로 사용할 수 있습니다.

### 6.10.1 - 2021-04-26

이 패치는 [Pydantic의 통합](https://docs.pydantic.dev/latest/hypothesis_plugin/) 같은 [서드파티 플러그인](extensions.md#entry-points)을 로드하는 데 사용하는 [importlib-metadata](https://pypi.org/project/importlib-metadata/)의 최신 버전을 쓸 때 나타나던 사용 중단 경고를 수정합니다([issue #2934](https://github.com/HypothesisWorks/hypothesis/issues/2934)). [importlib-metadata](https://pypi.org/project/importlib-metadata/)의 이전 버전에서는 변경이 없으며 업그레이드할 필요가 없습니다.

### 6.10.0 - 2021-04-17

이 릴리스는 [Ghostwriter](reference/integrations.md#ghostwriter)가 Sphinx, Google, Numpy 스타일의 구조화된 독스트링에서 매개변수 타입을 읽게 하고, 과학 및 수치 프로그램을 테스트하는 방법에 관한 관련 휴리스틱을 일부 개선합니다.

### 6.9.2 - 2021-04-15

이 릴리스는 함수 독스트링의 `:raises ...:` 항목을 읽고 테스트 단언문이 발생시킨 오류를 억제하지 않도록 하여 [Ghostwriter의](reference/integrations.md#ghostwriter) 예외 처리를 개선합니다.

### 6.9.1 - 2021-04-12

이 패치는 자동 포매팅 도구를 업데이트하여 API 변경 없이 코드 스타일을 개선합니다.

### 6.9.0 - 2021-04-11

이 릴리스는 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")이 [`typing.Annotated`](../python/library/typing.md#typing.Annotated "(in Python v3.15)")의 내부 타입을 볼 수 있게 합니다. [issue #2919](https://github.com/HypothesisWorks/hypothesis/issues/2919)를 보고하고 수정해 주신 Vytautas Strimaitis님께 감사드립니다!

### 6.8.12 - 2021-04-11

[rich](https://pypi.org/project/rich/)가 설치되어 있으면 **hypothesis write** 명령이 이를 사용하여 [Ghostwriter가 작성한](reference/integrations.md#ghostwriter) 코드의 구문을 강조 표시합니다.

### 6.8.11 - 2021-04-11

이 패치는 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")이 더 적합한 경우에 [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")가 내는 오류 메시지를 개선합니다([issue #2930](https://github.com/HypothesisWorks/hypothesis/issues/2930)).

### 6.8.10 - 2021-04-11

이 패치는 `shape: SearchStrategy[int]`가 지원된다는 점을 반영하도록 [`arrays()`](reference/strategies.md#hypothesis.extra.numpy.arrays "hypothesis.extra.numpy.arrays")의 타입 어노테이션을 업데이트합니다.

### 6.8.9 - 2021-04-07

이 패치는 `__init__`에 필수이지만 타입 어노테이션이 없는 인수가 있거나, [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")이 일부 구상 서브클래스는 처리할 수 있지만 다른 것은 처리할 수 없는 [`추상 타입`](../python/library/abc.md#module-abc "(in Python v3.15)")에 대한 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")을 수정합니다.

### 6.8.8 - 2021-04-07

이 패치는 테스트할 함수를 정의한 모듈에서 역함수를 찾는 등의 방법으로, **hypothesis write**가 더 많은 경우에 가능한 왕복 변환(roundtrip)을 확인하게 합니다.

### 6.8.7 - 2021-04-07

이 패치는 멤버는 없지만 [`dataclass()`](../python/library/dataclasses.md#dataclasses.dataclass "(in Python v3.15)") 스타일의 어노테이션은 *있는* [`Enum`](../python/library/enum.md#enum.Enum "(in Python v3.15)")에 [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from")을 호출하려고 할 때 더 도움이 되는 오류 메시지를 추가합니다([issue #2923](https://github.com/HypothesisWorks/hypothesis/issues/2923)).

### 6.8.6 - 2021-04-06

[`fixed_dictionaries()`](reference/strategies.md#hypothesis.strategies.fixed_dictionaries "hypothesis.strategies.fixed_dictionaries") 전략은 이제 키를 정렬하는 대신 딕셔너리의 반복 순서를 보존합니다. 이는 [`@given()`](reference/api.md#hypothesis.given "hypothesis.given")에 대한 키워드 인수의 정돈된 출력에도 영향을 줍니다([issue #2913](https://github.com/HypothesisWorks/hypothesis/issues/2913)).

### 6.8.5 - 2021-04-05

이 패치는 **hypothesis write**가 [pytest](https://pypi.org/project/pytest/)가 설치된 경우에만 기본적으로 `--style=pytest`로 테스트를 고스트라이팅하고, 그렇지 않으면 `--style=unittest`를 사용하게 합니다.

### 6.8.4 - 2021-04-01

이 패치는 strict 모드로 mypy를 실행할 때의 오류를 피하기 위해 [`settings`](reference/api.md#hypothesis.settings "hypothesis.settings") 데코레이터에 타입 어노테이션을 추가합니다.

### 6.8.3 - 2021-03-28

이 패치는 frozenset, keysview, valuesview, 정규식 일치 및 패턴 등 여러 까다로운 타입을 생성하는 전략에 대한 [Ghostwriter의](reference/integrations.md#ghostwriter) 처리를 개선합니다.

### 6.8.2 - 2021-03-27

이 패치는 일부 내부 오타를 수정합니다. 사용자에게 보이는 변경은 없습니다.

### 6.8.1 - 2021-03-14

이 패치는 필터 재작성을 위한 기반 작업을 추가로 진행합니다([issue #2701](https://github.com/HypothesisWorks/hypothesis/issues/2701)). 사용자에게 보이는 변경은… 아직 없습니다.

### 6.8.0 - 2021-03-11

이 릴리스는 나머지 내장 타입을 [`등록하고`](reference/strategies.md#hypothesis.strategies.register_type_strategy "hypothesis.strategies.register_type_strategy"), [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")이 내장 타입에 대한 [`ForwardRef`](../python/library/typing.md#typing.ForwardRef "(in Python v3.15)")와 [`Type`](../python/library/typing.md#typing.Type "(in Python v3.15)") 참조의 해석을 시도하게 합니다.

### 6.7.0 - 2021-03-10

이 릴리스는 [`RuleBasedStateMachine`](reference/api.md#hypothesis.stateful.RuleBasedStateMachine "hypothesis.stateful.RuleBasedStateMachine")이 모든 [`initialize()`](reference/api.md#hypothesis.stateful.initialize "hypothesis.stateful.initialize") 규칙이 실행될 때까지 [`invariant()`](reference/api.md#hypothesis.stateful.invariant "hypothesis.stateful.invariant")를 검사하지 않게 합니다. `@invariant(check_during_init=True)`를 사용하면 초기화가 완료되지 않은 머신에 대해 특정 불변 조건의 검사를 활성화할 수 있습니다([issue #2868](https://github.com/HypothesisWorks/hypothesis/issues/2868)).

이전 버전에서는 번거롭기는 해도 [`precondition()`](reference/api.md#hypothesis.stateful.precondition "hypothesis.stateful.precondition")과 보조 변수를 사용하여 이 동작을 구현할 수 있었습니다.

### 6.6.1 - 2021-03-09

이 패치는 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")이 `Type["int"]`처럼 [`typing.Type`](../python/library/typing.md#typing.Type "(in Python v3.15)") 안의 전방 참조를 해석하지 못할 때의 오류 메시지를 개선합니다([issue #2565](https://github.com/HypothesisWorks/hypothesis/issues/2565)).

### 6.6.0 - 2021-03-07

이 릴리스는 [상태 기반 테스트](reference/api.md#stateful)에서 [`rule()`](reference/api.md#hypothesis.stateful.rule "hypothesis.stateful.rule")이나 [`initialize()`](reference/api.md#hypothesis.stateful.initialize "hypothesis.stateful.initialize") 규칙에 [`invariant()`](reference/api.md#hypothesis.stateful.invariant "hypothesis.stateful.invariant")를 적용하는 것을 명시적 오류로 처리합니다. 이런 조합은 특히 [`precondition()`](reference/api.md#hypothesis.stateful.precondition "hypothesis.stateful.precondition")과 함께 쓸 때 의미가 불분명했고, 애초에 허용할 의도가 없었습니다([issue #2681](https://github.com/HypothesisWorks/hypothesis/issues/2681)).

### 6.5.0 - 2021-03-07

이 릴리스는 [`Phase.explain`](reference/api.md#hypothesis.Phase.explain "hypothesis.Phase.explain")을 추가합니다. 이 단계에서 Hypothesis는 의심스러운 코드 줄(즉 실패하는 입력에서 항상, 그리고 그때만 실행된 줄)을 가리켜 테스트가 *왜* 실패했는지 설명하려고 시도합니다. 향후 릴리스에서는 이 단계에 실패 예제의 “일반화”를 포함할 계획입니다([issue #2192](https://github.com/HypothesisWorks/hypothesis/issues/2192)).

### 6.4.3 - 2021-03-04

이 패치는 [`recursive()`](reference/strategies.md#hypothesis.strategies.recursive "hypothesis.strategies.recursive") 전략 안에 [`deferred()`](reference/strategies.md#hypothesis.strategies.deferred "hypothesis.strategies.deferred") 전략을 중첩하면 내부 단언문이 발동할 수 있던 [issue #2794](https://github.com/HypothesisWorks/hypothesis/issues/2794)를 수정합니다. 더 합리적인 전략으로도 항상 같은 결과를 얻을 수 있었지만, 이제는 이 복잡한 형태도 동작합니다.

### 6.4.2 - 2021-03-04

이 패치는 사용자 프로젝트에서 [–no-implicit-reexport](https://mypy.readthedocs.io/en/stable/command_line.html#cmdoption-mypy-no-implicit-reexport)가 활성화되었을 때 `mypy`에서 발생하던 여러 문제를 수정합니다.

[issue #2884](https://github.com/HypothesisWorks/hypothesis/issues/2884)를 수정해 주신 Nikita Sobolev님께 감사드립니다!

### 6.4.1 - 2021-03-04

이 패치는 Python 3.6에서 [typing-extensions](https://pypi.org/project/typing-extensions/) `Literal` 백포트의 타입 유니언을 사용할 때 발생하는 예외를 수정합니다.

이 버그를 찾아내고 수정해 주신 Ben Anhalt님께 감사드립니다.

### 6.4.0 - 2021-03-02

이 릴리스는 [`precondition()`](reference/api.md#hypothesis.stateful.precondition "hypothesis.stateful.precondition") 데코레이터가 여러 개인 [상태 기반 테스트 메서드](reference/api.md#stateful)를 수정합니다. 이전에는 가장 바깥쪽의 사전 조건만 검사되었습니다([issue #2681](https://github.com/HypothesisWorks/hypothesis/issues/2681)).

### 6.3.4 - 2021-02-28

이 패치는 [`RuleBasedStateMachine`](reference/api.md#hypothesis.stateful.RuleBasedStateMachine "hypothesis.stateful.RuleBasedStateMachine")의 일부 내부 구현을 리팩터링합니다. 공개 API나 동작에는 변경이 없습니다.

### 6.3.3 - 2021-02-26

이 패치는 향후 작업에서 순환 임포트를 만들지 않을 수 있도록 일부 내부 코드를 옮깁니다. 사용자에게 보이는 변경은 없습니다.

### 6.3.2 - 2021-02-25

이 패치는 [`typing.TypedDict`](../python/library/typing.md#typing.TypedDict "(in Python v3.15)")의 서브클래스에 대해 [`register_type_strategy()`](reference/strategies.md#hypothesis.strategies.register_type_strategy "hypothesis.strategies.register_type_strategy")를 사용할 수 있게 합니다. 이전에는 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")이 등록된 전략을 무시했습니다([issue #2872](https://github.com/HypothesisWorks/hypothesis/issues/2872)).

이 버그를 찾아내고 수정해 주신 Ilya Lebedev님께 감사드립니다!

### 6.3.1 - 2021-02-24

이 릴리스는 단순한 필터의 자동 재작성, 예를 들어 `integers().filter(lambda x: x > 9)`를 `integers(min_value=10)`으로 변환하는 것을 위한 기반을 마련합니다.

이는 **아직 지원되지 않으며**, 가능하면 효율적인 형태를 직접 작성할 것을 계속 권장한다는 점에 유의하세요. 조건식 재작성은 주로 이를 직접 구현해야 했을 하위 라이브러리(예: [pandera](https://pypi.org/project/pandera/)와 [icontract-hypothesis](https://pypi.org/project/icontract-hypothesis/))를 위해 제공됩니다. 자세한 내용은 [issue #2701](https://github.com/HypothesisWorks/hypothesis/issues/2701)을 참고하세요.

### 6.3.0 - 2021-02-20

Hypothesis [pytest](https://pypi.org/project/pytest/) 플러그인은 이제 pytest 4.6 이상을 요구합니다. 플러그인이 더 이전 버전의 pytest를 감지하면 자동으로 비활성화됩니다.

[(4.6.x is the earliest pytest branch that still accepts community bugfixes.)](https://docs.pytest.org/en/6.2.x/py27-py34-deprecation.html)

Hypothesis 기반 테스트는 이전 버전의 pytest에서도 계속 동작하겠지만, 플러그인이 제공하는 향상된 통합(예: `--hypothesis-show-statistics`와 기타 명령줄 플래그)은 오래된 pytest 버전에서 더 이상 사용할 수 없습니다.

### 6.2.0 - 2021-02-12

[pytest-html](https://pypi.org/project/pytest-html/)을 사용하는 경우, Hypothesis는 이제 명령줄 출력에 통계를 표시하는 `--hypothesis-show-statistics` 인수의 전달 여부와 관계없이 [각 테스트의 요약 통계](reference/integrations.md#statistics)를 HTML 보고서에 포함합니다.

### 6.1.1 - 2021-01-31

이 패치는 자동 코드 서식 지정에 [shed](https://pypi.org/project/shed/)를 사용하도록 업데이트합니다. 여기에는 [autoflake](https://pypi.org/project/autoflake/), [black](https://pypi.org/project/black/), [isort](https://pypi.org/project/isort/), [pyupgrade](https://pypi.org/project/pyupgrade/)가 포함됩니다([issue #2780](https://github.com/HypothesisWorks/hypothesis/issues/2780)).

### 6.1.0 - 2021-01-29

이 릴리스는 Hypothesis가 [그 외에는 동일한 예외의 __cause__나 __context__](https://docs.python.org/3/library/exceptions.html)를 바탕으로 오류를 구분하게 합니다. 이는 다음과 같이 내부 오류가 라이브러리 고유의 예외나 의미상 적절한 예외로 감싸질 수 있을 때 특히 유용합니다:

```python
try:
    do_the_thing(foo, timeout=10)
except Exception as err:
    raise FooError("Failed to do the thing") from err
```

이전 버전의 Hypothesis는 `FooError`만 볼 수 있었지만, 이제는 예를 들어 내부 단언문 때문에 발생한 `FooError`와 `TimeoutExceeded` 예외 때문에 발생한 것을 구분할 수 있습니다.

### 6.0.4 - 2021-01-27

이 릴리스는 [`recursive()`](reference/strategies.md#hypothesis.strategies.recursive "hypothesis.strategies.recursive") 전략 내부의 경쟁 상태를 방지합니다. 이 경쟁 상태는 여러 스레드에서 실행되는 테스트들이 같은 [`recursive()`](reference/strategies.md#hypothesis.strategies.recursive "hypothesis.strategies.recursive") 전략을 공유할 때 발생합니다([issue #2717](https://github.com/HypothesisWorks/hypothesis/issues/2717)).

### 6.0.3 - 2021-01-23

이 패치는 [`one_of()`](reference/strategies.md#hypothesis.strategies.one_of "hypothesis.strategies.one_of")의 타입 어노테이션을 개선합니다. [`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)")로 대체되기 전에 최대 다섯 개의 서로 다른 인수를 [`Union`](../python/library/typing.md#typing.Union "(in Python v3.15)")으로 처리하는 오버로드를 추가하고, 전략의 `|`(`__or__`) 연산자에도 어노테이션을 추가합니다([issue #2765](https://github.com/HypothesisWorks/hypothesis/issues/2765)).

### 6.0.2 - 2021-01-14

이 릴리스는 필터링된 전략의 동작 방식을 조금 개선합니다. 필터링된 전략을 축소할 때의 성능이 개선될 것이며, (아마도 드문) 일부 상황에서는 생성된 예제의 다양성도 개선될 수 있습니다.

### 6.0.1 - 2021-01-13

이 패치는 [테스트 통계](reference/integrations.md#statistics) 처리로 인해 Pytest의 `--junit-xml` 출력이 엄격한 `xunit2` 스키마에 대한 유효성 검사에 실패하던 상호작용을 수정합니다([issue #1975](https://github.com/HypothesisWorks/hypothesis/issues/1975)).

### 6.0.0 - 2021-01-08

Hypothesis의 다음 메이저 버전에 오신 것을 환영합니다!

새 기능은 마이너 버전에서 릴리스하므로 여기에는 새 기능이 없습니다. 대신 6.0은 사용 중단된 기능(상당수는 이미 아무 동작도 하지 않도록 바뀌었습니다)을 제거하고 여러 경고를 오류로 바꾸는 기회입니다.

Hypothesis 5.x의 마지막 버전을 *Hypothesis 사용 중단 경고 없이* 실행하고 있었다면 이번 업그레이드는 아주 지루할 것입니다. **사실 아무것도 바뀌지 않습니다.**

#### 변경 사항

- 이제 많은 함수가 [**PEP 3102**](https://peps.python.org/pep-3102/) 키워드 전용 인수를 사용합니다. 위치 인수의 전달은 [5.5부터 사용 중단되었습니다](#v5-5-0).
- [`hypothesis.extra.django.from_model()`](reference/strategies.md#hypothesis.extra.django.from_model "hypothesis.extra.django.from_model")은 “model”이라는 이름의 필드와 충돌할 수 있으므로 더 이상 `model`을 키워드 인수로 받지 않습니다.
- [`randoms()`](reference/strategies.md#hypothesis.strategies.randoms "hypothesis.strategies.randoms")의 기본값은 이제 `use_true_random=False`입니다.
- [`complex_numbers()`](reference/strategies.md#hypothesis.strategies.complex_numbers "hypothesis.strategies.complex_numbers")는 더 이상 `min_magnitude=None`을 받지 않습니다. `min_magnitude=0`을 사용하거나 인수를 그냥 생략하세요.
- `hypothesis.provisional.ip4_addr_strings`와 `ip6_addr_strings`는 제거되었으며 [`ip_addresses(v=...).map(str)`](reference/strategies.md#hypothesis.strategies.ip_addresses "hypothesis.strategies.ip_addresses")로 대체됩니다.
- [`register_type_strategy()`](reference/strategies.md#hypothesis.strategies.register_type_strategy "hypothesis.strategies.register_type_strategy")는 더 이상 타입 인수가 있는 제네릭 타입을 받지 않습니다. 이는 항상 꽤 심하게 깨져 있었습니다.
- 함수 범위 pytest 픽스처를 사용하는 것은 이제 경고가 아니라 상태 검사 오류입니다.

팁

**hypothesis codemod** 명령은 코드를 자동으로 리팩터링할 수 있으며, 특히 키워드 인수가 필수가 된 곳에서 위치 인수를 키워드 인수로 변환할 수 있습니다.

## Hypothesis 5.x

### 5.49.0 - 2021-01-07

이 릴리스는 [`function_scoped_fixture`](reference/api.md#hypothesis.HealthCheck.function_scoped_fixture "hypothesis.HealthCheck.function_scoped_fixture") 상태 검사 값을 추가합니다. 이 값은 pytest 함수 범위 픽스처를 사용하는 테스트에 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")을 적용할 때 나타나는 기존 경고를 억제하는 데 사용할 수 있습니다.

(이 경고가 존재하는 이유는 함수 범위 픽스처가 예제마다 한 번이 아니라 함수마다 한 번만 실행되기 때문입니다. 이는 보통 예상과 다르며 미묘한 문제를 일으킬 수 있습니다.)

향후 릴리스에서 이 경고가 상태 검사 오류가 되면 Python 경고 설정으로 억제할 수 없게 됩니다. 드물게 함수당 한 번 실행되는 동작이 의도된 경우에는 [`function_scoped_fixture`](reference/api.md#hypothesis.HealthCheck.function_scoped_fixture "hypothesis.HealthCheck.function_scoped_fixture")를 사용하여 특정 테스트를 상태 검사 오류에서 제외할 수 있습니다.

### 5.48.0 - 2021-01-06

이 릴리스는 호출한 코드가 현재 [`@given`](reference/api.md#hypothesis.given "hypothesis.given") 테스트나 [상태 기반](reference/api.md#stateful) 테스트 안에서 실행 중인지 확인하는 데 사용할 수 있는 [`hypothesis.currently_in_test_context()`](reference/api.md#hypothesis.currently_in_test_context "hypothesis.currently_in_test_context")를 추가합니다.

이는 헬퍼를 속성 기반 테스트에서만 사용하도록 요구하지 않으면서 [`assume()`](reference/api.md#hypothesis.assume "hypothesis.assume")이나 [`target()`](reference/api.md#hypothesis.target "hypothesis.target")을 사용하려는 서드파티 통합과 단언 헬퍼에 가장 유용합니다([issue #2581](https://github.com/HypothesisWorks/hypothesis/issues/2581)).

### 5.47.0 - 2021-01-05

이 릴리스는 [고스트라이팅된 테스트](reference/integrations.md#ghostwriter)의 임포트 로직을 업그레이드하여, 이전에는 임포트가 누락되거나 예상치 못한 위치에서 이루어지던 많은 경우를 처리합니다.

### 5.46.0 - 2021-01-04

이 릴리스는 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")을 업그레이드하여, [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")로 대체되는 경우에 타입 어노테이션이 있는 인수라면 기본값이 있더라도 전략을 추론하게 합니다([issue #2708](https://github.com/HypothesisWorks/hypothesis/issues/2708)).

### 5.45.0 - 2021-01-04

이 릴리스는 사용 중단된 Hypothesis API의 사용 같은 문제를 확인하고 자동으로 수정하는 데 사용할 수 있는 [hypothesis[codemods]](reference/integrations.md#codemods) 확장을 추가합니다([issue #2705](https://github.com/HypothesisWorks/hypothesis/issues/2705)).

### 5.44.0 - 2021-01-03

이 패치는 Python 3.6에서 [typing-extensions](https://pypi.org/project/typing-extensions/) `Literal` 백포트에 대한 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")을 수정합니다.

### 5.43.9 - 2021-01-02

이 패치는 [`register_type_strategy()`](reference/strategies.md#hypothesis.strategies.register_type_strategy "hypothesis.strategies.register_type_strategy"), [`ForwardRef`](../python/library/typing.md#typing.ForwardRef "(in Python v3.15)"), [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")의 특정한 순서가 내부 오류를 일으킬 수 있던 [issue #2722](https://github.com/HypothesisWorks/hypothesis/issues/2722)를 수정합니다.

### 5.43.8 - 2021-01-02

이 패치는 `dictionaries(keys=sampled_from(...), values=..)`와 `lists(tuples(sampled_from(...), ...), unique_by=lambda x: x[0])`를 포함하여 고유성 제약 조건이 있는 컬렉션의 일부 전략을 훨씬 더 효율적으로 만듭니다. ([issue #2036](https://github.com/HypothesisWorks/hypothesis/issues/2036) 관련)

### 5.43.7 - 2021-01-02

이 패치는 고유한 [`lists()`](reference/strategies.md#hypothesis.strategies.lists "hypothesis.strategies.lists")의 [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from") 요소에 대한 더 빠른 특수 처리를 확장하여, `.map(...)`과 `.filter(...)` 호출의 연쇄도 고려합니다([issue #2036](https://github.com/HypothesisWorks/hypothesis/issues/2036)).

### 5.43.6 - 2021-01-02

이 패치는 [`assume()`](reference/api.md#hypothesis.assume "hypothesis.assume")과 [`@reproduce_failure()`](reference/api.md#hypothesis.reproduce_failure "hypothesis.reproduce_failure")의 타입 어노테이션을 개선합니다.

### 5.43.5 - 2021-01-01

이 패치는 저작권 헤더에 2021년을 포함하도록 업데이트합니다. 새해 복 많이 받으세요!

### 5.43.4 - 2020-12-24

이 변경은 [`database`](reference/api.md#hypothesis.settings.database "hypothesis.settings.database") 설정의 문서 오류를 수정합니다.

이전 문서는 호출자가 데이터베이스 경로 문자열이나 특수 문자열 `":memory:"`를 지정할 수 있다고 안내했지만, 이 설정은 실제로 문자열 인수를 허용한 적이 없습니다.

허용되는 값은 `None`과 [`ExampleDatabase`](reference/api.md#hypothesis.database.ExampleDatabase "hypothesis.database.ExampleDatabase")의 인스턴스입니다.

### 5.43.3 - 2020-12-11

이 패치는 [`@example`](reference/api.md#hypothesis.example "hypothesis.example") 데코레이터를 사용하고 [`verbosity`](reference/api.md#hypothesis.settings.verbosity "hypothesis.settings.verbosity") 설정이 `quiet`일 때 발생하던 내부 오류인 [issue #2696](https://github.com/HypothesisWorks/hypothesis/issues/2696)을 수정합니다.

### 5.43.2 - 2020-12-10

이 패치는 `rows`와 `columns` 인수가 모두 주어졌지만 `rows`에 누락된 항목이 있고 해당 열에 `fill` 값이 없을 때 [`data_frames()`](reference/strategies.md#hypothesis.extra.pandas.data_frames "hypothesis.extra.pandas.data_frames") 전략이 내는 오류 메시지를 개선합니다([issue #2678](https://github.com/HypothesisWorks/hypothesis/issues/2678)).

### 5.43.1 - 2020-12-10

이 패치는 인수 없이 호출할 수 없는 [`Enum`](../python/library/enum.md#enum.Enum "(in Python v3.15)")이 [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")에 전달되었을 때의 오류 메시지를 개선하여 [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from")을 사용하도록 제안합니다([issue #2693](https://github.com/HypothesisWorks/hypothesis/issues/2693)).

### 5.43.0 - 2020-12-09

이 릴리스는 Python 3.9의 새로운 [`zoneinfo`](../python/library/zoneinfo.md#module-zoneinfo "(in Python v3.15)") 모듈을 기반으로 하는 새로운 [`timezones()`](reference/strategies.md#hypothesis.strategies.timezones "hypothesis.strategies.timezones")와 [`timezone_keys()`](reference/strategies.md#hypothesis.strategies.timezone_keys "hypothesis.strategies.timezone_keys") 전략을 추가합니다([issue #2630](https://github.com/HypothesisWorks/hypothesis/issues/2630)).

`pip install hypothesis[zoneinfo]`를 사용하면 필요한 경우 적절한 백포트가 설치됩니다.

### 5.42.3 - 2020-12-09

이 패치는 `timezones` 인수가 `tzinfo=None`을 생성할 수 있을 때 `allow_imaginary=False`를 사용한 [`datetimes()`](reference/strategies.md#hypothesis.strategies.datetimes "hypothesis.strategies.datetimes")에서 발생하던 내부 오류를 수정합니다([issue #2662](https://github.com/HypothesisWorks/hypothesis/issues/2662)).

### 5.42.2 - 2020-12-09

이 패치는 [`hypothesis.extra.django.from_field()`](reference/strategies.md#hypothesis.extra.django.from_field "hypothesis.extra.django.from_field")가 숫자 및 문자열 필드의 필드 검증기를 (필터링에만 쓰는 것이 아니라) 검사하여 더 효율적인 전략을 추론하게 합니다([issue #1116](https://github.com/HypothesisWorks/hypothesis/issues/1116)).

### 5.42.1 - 2020-12-09

이 패치는 [`hypothesis.settings`](reference/api.md#hypothesis.settings "hypothesis.settings")가 `**kwargs` 대신 타입 어노테이션이 있는 키워드 인수를 사용하도록 리팩터링하여, 탭 자동 완성은 물론 [mypy](https://pypi.org/project/mypy/) 같은 타입 검사기도 훨씬 유용하게 합니다.

### 5.42.0 - 2020-12-09

이 패치는 [`magic()`](reference/integrations.md#hypothesis.extra.ghostwriter.magic "hypothesis.extra.ghostwriter.magic") 고스트라이터가 일반적인 encode/decode 패턴 외에도 encrypt/decrypt나 encipher/decipher 같은 “en/de” 함수의 왕복 변환을 인식하게 합니다.

### 5.41.5 - 2020-12-05

이 패치는 [.fuzz_one_input 훅](reference/api.md#fuzz-one-input)을 사용할 때 중복된 시드를 저장하지 않도록 성능 최적화를 추가합니다.

### 5.41.4 - 2020-11-28

이 패치는 [`re.IGNORECASE`](../python/library/re.md#re.IGNORECASE "(in Python v3.15)")로 컴파일한 유니코드 패턴을 [`from_regex()`](reference/strategies.md#hypothesis.strategies.from_regex "hypothesis.strategies.from_regex")에 전달했을 때, 문자의 대소문자 폴딩으로 더 긴 문자열이 만들어지면(예: `"\u0130".lower() -> "i\u0370"`) 내부 오류가 발생할 수 있던 [issue #2657](https://github.com/HypothesisWorks/hypothesis/issues/2657)을 수정합니다.

### 5.41.3 - 2020-11-18

이 패치는 [플러그인 로직](extensions.md#entry-points)에 최종 대체 절을 추가하여, Python < 3.8에서 [importlib-metadata](https://pypi.org/project/importlib-metadata/)(권장) 패키지와 [setuptools](https://pypi.org/project/setuptools/)(대체) 패키지를 모두 사용할 수 없을 때 오류 대신 경고로 실패하게 합니다.

### 5.41.2 - 2020-11-08

이 패치는 `~`(물결표)가 URL에 안전한 문자 중 하나로 취급되도록 [`urls()`](reference/strategies.md#hypothesis.provisional.urls "hypothesis.provisional.urls") 전략을 수정합니다([issue #2658](https://github.com/HypothesisWorks/hypothesis/issues/2658)).

### 5.41.1 - 2020-11-03

이 패치는 [CLI 도움말과 문서](reference/integrations.md#hypothesis-cli)를 개선합니다.

### 5.41.0 - 2020-10-30

Hypothesis는 이제 전략에서 값을 추출하는 동안 오류가 발생한 예제도 축소합니다. 이로써 복잡한 사용자 정의 전략을 디버깅하기가 *훨씬* 쉬워지지만, 그런 오류를 잡아서 무시하는 사용 사례에서는 느려집니다.

### 5.40.0 - 2020-10-30

이 릴리스는 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")이 [`ChainMap`](../python/library/typing.md#typing.ChainMap "(in Python v3.15)"), [`Counter`](../python/library/typing.md#typing.Counter "(in Python v3.15)"), [`Deque`](../python/library/typing.md#typing.Deque "(in Python v3.15)"), [`Generator`](../python/library/typing.md#typing.Generator "(in Python v3.15)"), [`Match`](../python/library/typing.md#typing.Match "(in Python v3.15)"), [`OrderedDict`](../python/library/typing.md#typing.OrderedDict "(in Python v3.15)"), [`Pattern`](../python/library/typing.md#typing.Pattern "(in Python v3.15)"), [`Set`](../python/library/collections.abc.md#collections.abc.Set "(in Python v3.15)")을 처리하게 합니다([issue #2654](https://github.com/HypothesisWorks/hypothesis/issues/2654)).

### 5.39.0 - 2020-10-30

[`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")은 이제 Python 3.9에 새로 추가된 [**PEP 585**](https://peps.python.org/pep-0585/) 매개변수화된 표준 컬렉션 타입을 해석할 수 있습니다([issue #2629](https://github.com/HypothesisWorks/hypothesis/issues/2629)).

### 5.38.1 - 2020-10-26

이 패치는 [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")를 수정합니다. 명시적인 `__signature__` 어트리뷰트를 정의한 클래스를 만들 때, [`Optional`](../python/library/typing.md#typing.Optional "(in Python v3.15)")이 아닌 타입 어노테이션과 `None` 기본값을 가진 인수에 [`infer`](reference/api.md#hypothesis.infer "hypothesis.infer")를 전달하면 `None`이나 해당 타입 중 하나가 생성될 수 있습니다.

[pydantic](https://pypi.org/project/pydantic/)을 사용하지 않는 한 이런 일은 일어나지 않을 것입니다([issue #2648](https://github.com/HypothesisWorks/hypothesis/issues/2648)).

### 5.38.0 - 2020-10-24

이 릴리스는 [`classmethod`](../python/builtins/functions.md#classmethod "(in Python v3.15)")나 [`staticmethod`](../python/builtins/functions.md#staticmethod "(in Python v3.15)")에 대한 [`@st.composite`](reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite")의 지원을 개선합니다([issue #2578](https://github.com/HypothesisWorks/hypothesis/issues/2578)).

### 5.37.5 - 2020-10-24

이 패치는 [`Iterable[T]`](../python/library/typing.md#typing.Iterable "(in Python v3.15)")에 대한 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")을 수정합니다([issue #2645](https://github.com/HypothesisWorks/hypothesis/issues/2645)).

### 5.37.4 - 2020-10-20

이 패치는 [`magic()`](reference/integrations.md#hypothesis.extra.ghostwriter.magic "hypothesis.extra.ghostwriter.magic") 고스트라이터가 [`rgb_to_hsv()`](../python/library/colorsys.md#colorsys.rgb_to_hsv "(in Python v3.15)")와 [`hsv_to_rgb()`](../python/library/colorsys.md#colorsys.hsv_to_rgb "(in Python v3.15)") 같은 함수 쌍이 [`roundtrip()`](reference/integrations.md#hypothesis.extra.ghostwriter.roundtrip "hypothesis.extra.ghostwriter.roundtrip")이어야 함을 인식하게 합니다.

### 5.37.3 - 2020-10-15

이 패치는 [버전 5.8.3](#v5-8-3)에서 추가된, 명시적으로 정의된 `__signature__` 어트리뷰트에 대한 [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")와 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")의 지원을 개선하여 [`typing`](../python/library/typing.md#module-typing "(in Python v3.15)") 모듈의 제네릭 타입을 지원합니다.

이 문제를 찾아내고 수정해 주신 Rónán Carrigan님께 감사드립니다!

### 5.37.2 - 2020-10-14

이 패치는 [lark-parser](https://pypi.org/project/lark-parser/) 패키지 0.10.1+ 버전에서의 [`from_lark()`](reference/strategies.md#hypothesis.extra.lark.from_lark "hypothesis.extra.lark.from_lark")를 수정합니다.

### 5.37.1 - 2020-10-07

이 패치는 [`lark`](reference/strategies.md#module-hypothesis.extra.lark "hypothesis.extra.lark") 확장 문서의 깨진 링크를 일부 수정합니다.

### 5.37.0 - 2020-10-03

이 릴리스는 새로운 [`RedisExampleDatabase`](reference/api.md#hypothesis.extra.redis.RedisExampleDatabase "hypothesis.extra.redis.RedisExampleDatabase")와 함께 [`ReadOnlyDatabase`](reference/api.md#hypothesis.database.ReadOnlyDatabase "hypothesis.database.ReadOnlyDatabase") 및 [`MultiplexedDatabase`](reference/api.md#hypothesis.database.MultiplexedDatabase "hypothesis.database.MultiplexedDatabase") 헬퍼를 추가합니다. 이를 통해 실패한 예제를 팀의 모든 구성원은 물론 CI 서버나 빌드봇과도 매끄럽게 공유하는 팀 워크플로를 지원합니다.

### 5.36.2 - 2020-10-02

이 패치는 [“hypothesis” 엔트리 포인트](extensions.md#entry-points)가 콜러블이면 임포트한 뒤 호출하도록 합니다. 모듈처럼 콜러블이 아닌 엔트리 포인트도 계속 사용할 수 있으며, 이 경우 임포트만 됩니다.

또한 [pkg_resources](https://setuptools.pypa.io/en/latest/pkg_resources.html)보다 [importlib.metadata](https://docs.python.org/3/library/importlib.metadata.html)나 [백포트](https://pypi.org/project/importlib-metadata/)를 우선하여, `import hypothesis`가 약 200밀리초 빨라집니다([issue #2571](https://github.com/HypothesisWorks/hypothesis/issues/2571)).

### 5.36.1 - 2020-09-25

이 패치는 [`@example()`](reference/api.md#hypothesis.example "hypothesis.example") 데코레이터([issue #2611](https://github.com/HypothesisWorks/hypothesis/issues/2611))나 [`one_of()`](reference/strategies.md#hypothesis.strategies.one_of "hypothesis.strategies.one_of") 전략의 사용법을 배우는 동안 볼 수 있는 오류 메시지에 도움이 되는 제안을 추가합니다.

### 5.36.0 - 2020-09-24

이 릴리스는 [`from_dtype()`](reference/strategies.md#hypothesis.extra.numpy.from_dtype "hypothesis.extra.numpy.from_dtype") 전략이 추론된 전략에 선택적 `**kwargs`를 전달하도록 업그레이드하고, [`arrays()`](reference/strategies.md#hypothesis.extra.numpy.arrays "hypothesis.extra.numpy.arrays") 전략이 [`from_dtype()`](reference/strategies.md#hypothesis.extra.numpy.from_dtype "hypothesis.extra.numpy.from_dtype")에 전달할 `elements=kwargs` 딕셔너리를 받도록 업그레이드합니다.

`arrays(floating_dtypes(), shape, elements={"min_value": -10, "max_value": 10})`은 특히 유용한 패턴입니다. 작은 타입에서 반올림 경고를 일으키거나 큰 타입에서 다양성을 희생하지 않으면서 모든 부동소수점 dtype을 허용하기 때문입니다([issue #2552](https://github.com/HypothesisWorks/hypothesis/issues/2552)).

### 5.35.4 - 2020-09-21

이 패치는 매직 후행 쉼표 지원을 활용하기 위해 최신 [black](https://pypi.org/project/black/)으로 코드 서식을 다시 지정합니다.

### 5.35.3 - 2020-09-15

이 릴리스는 Hypothesis의 내부 오토마타 학습 구현의 성능을 크게 개선합니다. 하지만 이 코드는 사용자가 접근할 수 있는 API의 일부로 실행되지 않으므로 사용자에게 보이는 영향은 없습니다.

### 5.35.2 - 2020-09-14

이 패치는 `generate` [`phases`](reference/api.md#hypothesis.settings.phases "hypothesis.settings.phases")가 비활성화되었을 때 데이터베이스에서 최대 [`max_examples`](reference/api.md#hypothesis.settings.max_examples "hypothesis.settings.max_examples")개의 예제를 재실행할 수 있도록 합니다. 이는 [퍼저와 함께 Hypothesis를 사용할 때](reference/api.md#fuzz-one-input) 매우 유용합니다.

[issue #2585](https://github.com/HypothesisWorks/hypothesis/issues/2585)를 수정해 주신 Afrida Tabassum님께 감사드립니다!

### 5.35.1 - 2020-09-14

이 패치는 [python -bb](https://docs.python.org/3/using/cmdline.html#cmdoption-b)를 실행할 때 [`BytesWarning`](../python/builtins/exceptions.md#BytesWarning "(in Python v3.15)")을 피하기 위해 일부 내부 [`struct.Struct.format`](../python/library/struct.md#struct.Struct.format "(in Python v3.15)") 문자열을 `bytes`에서 `str`로 변경합니다.

이 작업에 힘써 주신 [pytest-xdist 이슈 596](https://github.com/pytest-dev/pytest-xdist/issues/596), [bpo-16349](https://bugs.python.org/issue16349), [bpo-21071](https://bugs.python.org/issue21071), [bpo-41777](https://bugs.python.org/issue41777)에 참여한 모든 분께 감사드립니다. 놀라울 정도로 미묘한 이슈였습니다!

### 5.35.0 - 2020-09-11

[`target()`](reference/api.md#hypothesis.target "hypothesis.target") 함수는 이제 부동소수점 수뿐 아니라 정수도 받습니다.

### 5.34.1 - 2020-09-11

이 패치는 `--strict`나 `no_implicit_optional=True`로 [mypy](https://pypi.org/project/mypy/)를 실행하는 사용자를 더 잘 지원하기 위해 공개 API에 명시적인 [`Optional`](../python/library/typing.md#typing.Optional "(in Python v3.15)") 어노테이션을 추가합니다.

이 문제를 알려 주시고 패치를 작성해 주신 Krzysztof Przybyła님께 감사드립니다!

### 5.34.0 - 2020-09-11

이 릴리스는 2020-09-13에 [업스트림 지원이 종료된](https://devguide.python.org/#status-of-python-branches) Python 3.5에 대한 지원을 중단합니다.

### 5.33.2 - 2020-09-09

이 패치는 생성자가 있는 어노테이션된 클래스에 대해 유효한 데이터를 생성할 수 없던 [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")의 문제를 수정합니다.

[issue #2603](https://github.com/HypothesisWorks/hypothesis/issues/2603)을 수정해 주신 Nikita Sobolev님께 감사드립니다!

### 5.33.1 - 2020-09-07

이 패치는 ([ghostwriter](reference/integrations.md#ghostwriter)에 필요한) [black](https://pypi.org/project/black/)이 설치되어 있지 않을 때 **hypothesis write** 명령이 내는 오류 메시지를 개선합니다.

[issue #2604](https://github.com/HypothesisWorks/hypothesis/issues/2604)를 수정해 주신 Nikita Sobolev님께 감사드립니다!

### 5.33.0 - 2020-09-06

실패한 예제를 보고하거나 상세(verbose) 모드에서 시도한 예제를 보고할 때, Hypothesis는 이제 어떤 것이 [`@example(...)`](reference/api.md#hypothesis.example "hypothesis.example") 명시적 예제에서 온 것인지 식별해 줍니다.

### 5.32.1 - 2020-09-06

이 패치에는 일부 내부 리팩터링이 포함되어 있습니다. [issue #2516](https://github.com/HypothesisWorks/hypothesis/issues/2516)을 수정해 주신 Felix Sheldon님께 감사드립니다!

### 5.32.0 - 2020-09-04

[`arrays()`](reference/strategies.md#hypothesis.extra.numpy.arrays "hypothesis.extra.numpy.arrays")에서 추출한 배열은 자체 메모리를 소유합니다. 이전에는 이 전략이 반환하는 배열 대부분이 뷰였습니다.

### 5.31.0 - 2020-09-04

[`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")는 대상에 `__signature__` 어트리뷰트가 있으면 이를 사용하여 타입 힌트를 가져옵니다. 이전에는 기본적으로 [`typing.get_type_hints()`](../python/library/typing.md#typing.get_type_hints "(in Python v3.15)")를 사용했습니다. `__annotations__`와 `__signature__` 사이에 인수 이름이 다르면 해당 인수가 대상에 제공되지 않았습니다.

이는 특히 [별칭 생성기](https://docs.pydantic.dev/latest/api/config/#pydantic.alias_generators)를 사용하는 [pydantic](https://pypi.org/project/pydantic/) 모델에서 문제가 되었습니다.

### 5.30.1 - 2020-09-04

이 패치는 흔치 않은 모듈이 전달되었을 때 [ghostwriter](reference/integrations.md#ghostwriter)를 훨씬 더 견고하게 만듭니다.

- 해석할 수 없는 타입 어노테이션에 대한 지원 개선
- [`magic()`](reference/integrations.md#hypothesis.extra.ghostwriter.magic "hypothesis.extra.ghostwriter.magic")이 이제 [`equivalent()`](reference/integrations.md#hypothesis.extra.ghostwriter.equivalent "hypothesis.extra.ghostwriter.equivalent") 테스트를 작성할 수 있음
- `__all__`의 일부 이름이 정의되지 않은 모듈에서 [`magic()`](reference/integrations.md#hypothesis.extra.ghostwriter.magic "hypothesis.extra.ghostwriter.magic")을 실행하면 오류를 발생시키는 대신 해당 이름을 건너뜀
- [`magic()`](reference/integrations.md#hypothesis.extra.ghostwriter.magic "hypothesis.extra.ghostwriter.magic")이 이제 목(mock)을 건너뜀
- ghostwriter CLI가 발견한 임포트 시점 오류의 처리 개선

### 5.30.0 - 2020-08-30

[`register_type_strategy()`](reference/strategies.md#hypothesis.strategies.register_type_strategy "hypothesis.strategies.register_type_strategy")는 이제 이전에 하드코딩되어 있던 [`typing.TypeVar`](../python/library/typing.md#typing.TypeVar "(in Python v3.15)")를 지원하며, 제약이 없는 [`TypeVar`](../python/library/typing.md#typing.TypeVar "(in Python v3.15)")에 대해 [`text()`](reference/strategies.md#hypothesis.strategies.text "hypothesis.strategies.text")만이 아니라 다양한 타입을 생성할 수 있게 합니다.

고급 타입에 관한 모든 작업에 대해 Nikita Sobolev님께 다시 한번 감사드립니다!

### 5.29.4 - 2020-08-28

이 릴리스는 Hypothesis의 오토마타 학습 코드에서 재현하기 어려운 일부 버그를 수정합니다. 이 코드는 사용자 코드가 아니라 Hypothesis 빌드 과정의 일부로만 실행되므로, 이 릴리스는 사용자에게 보이는 영향이 없습니다.

### 5.29.3 - 2020-08-27

이 패치는 [hypothesis.database](reference/api.md#database) 모듈에 타입 어노테이션을 추가합니다. 런타임 변경은 없지만 타입 검사기가 알아차릴 수 있습니다.

### 5.29.2 - 2020-08-27

이 패치는 Hypothesis 내부에서 추가 정보를 일부 추적하며, 사용자에게 보이는 영향은 없습니다.

### 5.29.1 - 2020-08-27

이 릴리스는 오토마타 학습을 위한 Hypothesis 내부 지원 코드의 버그를 수정합니다. 이는 대부분 사용자에게 보이는 영향이 없지만, 학습된 축소 패스에 약간 영향을 주므로 축소가 미묘하게 달라질 수 있습니다.

### 5.29.0 - 2020-08-24

이 릴리스는 서드파티 Hypothesis 확장 및 외부 라이브러리와의 더 매끄러운 통합을 가능하게 하는 [진입점을 통한 Hypothesis 통합](extensions.md#entry-points) 지원을 추가합니다. Hypothesis 통합이 포함된 라이브러리를 배포하는 것이 아니라면 아마 간접적으로만 사용하게 될 것입니다!

### 5.28.0 - 2020-08-24

[`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")은 이제 `bound`가 [`ForwardRef`](../python/library/typing.md#typing.ForwardRef "(in Python v3.15)")인 [`TypeVar`](../python/library/typing.md#typing.TypeVar "(in Python v3.15)") 인스턴스를 해석할 수 있습니다. 단, 그 이름이 실제로 typevar와 같은 모듈에 정의되어 있어야 합니다(아쉽지만 `TYPE_CHECKING` 편법은 안 됩니다). 이 기능에는 Python 3.7 이상이 필요합니다.

이 기능을 제공해 주신 Zac Hatfield-Dodds님과 Nikita Sobolev님께 감사드립니다!

### 5.27.0 - 2020-08-20

이 패치는 [`operator.add()`](../python/library/operator.md#operator.add "(in Python v3.15)") 같은 [이항 연산](https://en.wikipedia.org/wiki/Binary_operation)과, Numpy [ufunc](https://numpy.org/doc/stable/reference/ufuncs.html) 및 [`np.matmul()`](https://numpy.org/doc/stable/reference/generated/numpy.matmul.html) 같은 [gufunc](https://numpy.org/doc/stable/reference/c-api/generalized-ufuncs.html)를 테스트하는 두 개의 새로운 [고스트라이터](reference/integrations.md#ghostwriter)를 추가합니다.

### 5.26.1 - 2020-08-19

이 릴리스는 Hypothesis의 내부 오토마타 라이브러리에 있는 일부 메서드의 성능을 개선합니다. 현재 사용자 코드에서는 가볍게만 사용되지만, 축소가 약간 빨라질 수 있습니다.

### 5.26.0 - 2020-08-17

[`register_type_strategy()`](reference/strategies.md#hypothesis.strategies.register_type_strategy "hypothesis.strategies.register_type_strategy")는 해석 로직이 상당히 심하게 깨져 있었기 때문에 더 이상 매개변수화된 사용자 정의 제네릭 타입을 받지 않습니다([issue #2537](https://github.com/HypothesisWorks/hypothesis/issues/2537)).

예를 들어 `MyCollection[int]`에 대한 전략을 등록하는 대신, `MyCollection`에 대한 *함수*를 등록하고 [그 함수 안에서 타입 매개변수를 검사](https://stackoverflow.com/q/48572831)해야 합니다.

버그 보고와 설계 지원, 그리고 이 기능을 구현한 풀 리퀘스트를 제공해 주신 Nikita Sobolev님께 감사드립니다!

### 5.25.0 - 2020-08-16

테스트 작성에 지치셨나요? 아니면 Hypothesis가 처음이라 어디서 시작해야 할지 모르시나요?

이 릴리스는 바로 여러분을 위한 것입니다! 새로운 [Ghostwriter 함수](reference/integrations.md#ghostwriter)와 **hypothesis write ...** [명령줄 인터페이스](reference/integrations.md#hypothesis-cli)를 사용하면 테스트 작성을 완전히 그만두거나… Hypothesis가 대신 작성해 주는 소스 코드를 출발점으로 삼을 수 있습니다.

이 작업은 [issue #2118](https://github.com/HypothesisWorks/hypothesis/issues/2118)부터 버전 [5.18.3](#v5-18-3), [5.23.5](#v5-23-5), [5.23.5](#v5-23-5)에 이르기까지 몇 달 동안 진행되어 왔습니다. 풀 리퀘스트를 리뷰하거나 데모에 의견을 주신 많은 분과, 영감을 준 [hypothesis-auto](https://pypi.org/project/hypothesis-auto/) 프로젝트의 Timothy Crosley님께 특별히 감사드립니다.

### 5.24.4 - 2020-08-14

이 패치는 [버전 5.18.3](#v5-18-3)과 [버전 5.23.6](#v5-23-6)처럼 작업 중인 새 기능을 지원하기 위한 내부 함수를 또 추가합니다. 기다릴 가치가 있을 것이라고 약속드립니다!

### 5.24.3 - 2020-08-13

이 릴리스는 Hypothesis의 내부 오토마타 라이브러리에 있던 작은 내부 버그를 수정합니다. 다행히 이 버그는 현재 사용자용 코드에서 발생할 수 없었으므로 사용자에게 보이는 영향은 없습니다.

### 5.24.2 - 2020-08-12

이 릴리스는 축소하기 어려운 테스트에 대해 Hypothesis가 새로운 축소 패스를 자동으로 학습할 수 있게 하여 축소 품질을 개선합니다.

자동 학습은 현재 사용자 코드에서 접근할 수 없습니다(준비가 되려면 아직 견고성과 성능 면에서 상당한 작업이 필요합니다). 하지만 이 릴리스에는 [`text()`](reference/strategies.md#hypothesis.strategies.text "hypothesis.strategies.text"), [`floats()`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats"), [`datetimes()`](reference/strategies.md#hypothesis.strategies.datetimes "hypothesis.strategies.datetimes"), [`emails()`](reference/strategies.md#hypothesis.strategies.emails "hypothesis.strategies.emails"), [`complex_numbers()`](reference/strategies.md#hypothesis.strategies.complex_numbers "hypothesis.strategies.complex_numbers") 전략 중 하나라도 사용하는 테스트의 축소 품질을 개선할 학습된 패스가 포함되어 있습니다.

### 5.24.1 - 2020-08-12

이 패치는 런타임 동작을 변경하지 않고 일부 독스트링을 업데이트합니다.

### 5.24.0 - 2020-08-10

[`functions()`](reference/strategies.md#hypothesis.strategies.functions "hypothesis.strategies.functions") 전략에 생성된 함수를 동일하게 호출하면 같은 반환값이 생성되도록 보장하는 새로운 인수 `pure=True`가 추가되었습니다([issue #2538](https://github.com/HypothesisWorks/hypothesis/issues/2538)).

이 기능을 제공해 주신 Zac Hatfield-Dodds님과 Nikita Sobolev님께 감사드립니다!

### 5.23.12 - 2020-08-10

이 릴리스는 Hypothesis의 내부 “축소 패스”(축소 중에 생성된 테스트 케이스에 적용하는 변환) 중 다른 변환과 중복되는 것으로 보이는 여러 개를 제거합니다.

이로 인한 영향을 크게 느끼지는 못할 것입니다. 영향이 있다면 축소 성능의 변화(아마도 더 느려지거나, 어쩌면 더 빨라짐)로 나타나거나, 축소 결과가 나빠지는 것으로 나타날 수 있습니다. 후자를 겪으신다면 알려 주세요.

### 5.23.11 - 2020-08-04

이 릴리스는 일부 Hypothesis 내부 지원 코드의 버그를 수정합니다. 사용자에게 보이는 영향은 없습니다.

### 5.23.10 - 2020-08-04

이 릴리스는 일부 특수한 경우에 축소된 테스트 케이스의 품질을 개선합니다. 구체적으로는 생성된 테스트 케이스의 두 부분을 동시에 변경해야 하는 일부 시나리오에서 축소가 막히지 않게 됩니다.

### 5.23.9 - 2020-08-03

이 릴리스는 일부 내부 지원 코드의 성능을 개선합니다. 이 코드는 현재 Hypothesis의 일반적인 동작 중에는 실행되지 않으므로 사용자에게 보이는 영향은 없습니다.

### 5.23.8 - 2020-07-31

이 릴리스는 시도할 수 있는 변환이 훨씬 더 많이 남아 있더라도 축소가 끝났음을 감지하는 휴리스틱을 추가합니다. 이는 더 작은 테스트 케이스가 많이 가능한데도 최소 실패 테스트 케이스가 매우 큰 테스트에 특히 유용하며, 이런 경우 축소 속도를 극적으로 높일 가능성이 큽니다.

일부 경우에는 이로 인해 축소된 테스트 케이스가 나빠질 가능성이 있습니다. 그런 경우에는 테스트를 다시 실행하면 추가로 축소됩니다.

### 5.23.7 - 2020-07-29

이 릴리스는 축소의 성능을 일부 개선합니다. 이는 현재 축소가 특히 느린 테스트에서만 눈에 띌 것입니다.

### 5.23.6 - 2020-07-29

이 패치는 [버전 5.18.3](#v5-18-3)처럼 작업 중인 새 기능을 지원하기 위한 내부 함수를 몇 가지 더 추가합니다. 사용자에게 보이는 변경은… 여전히 아직 없습니다.

### 5.23.5 - 2020-07-29

이 릴리스는 현재 프로덕션 Hypothesis에서 사용되지 않는 내부 지원 코드를 일부 변경합니다. 현재로서는 사용자에게 보이는 영향이 없습니다.

### 5.23.4 - 2020-07-29

이 릴리스는 일부 특수한 경우의 축소 품질을 개선합니다.

### 5.23.3 - 2020-07-27

이 릴리스는 [issue #2507](https://github.com/HypothesisWorks/hypothesis/issues/2507)을 수정합니다. 지연 평가 때문에 [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from") 전략에서 추출한 값이, 전략이 만들어진 뒤에 일어난 표본 시퀀스의 변경에 따라 달라질 수 있던 문제입니다.

### 5.23.2 - 2020-07-27

이 패치는 [`unittest.TestCase.subTest()`](../python/library/unittest.md#unittest.TestCase.subTest "(in Python v3.15)") 처리의 버그인 [issue #2462](https://github.com/HypothesisWorks/hypothesis/issues/2462)를 수정합니다. EuroPython 스프린트에서 이를 수정해 주신 Israel Fruchter님께 감사드립니다!

### 5.23.1 - 2020-07-26

이 릴리스는 가능한 경우 더 “평범한” ascii 문자를 선호하도록 어떤 문자를 가장 작은 것으로 간주할지를 변경하여, 축소할 때의 [`characters()`](reference/strategies.md#hypothesis.strategies.characters "hypothesis.strategies.characters") 전략 동작을 개선합니다.

### 5.23.0 - 2020-07-26

기본 `print_blob` 설정이 이제 더 똑똑해졌습니다. CI에서는 `True`, 로컬 개발에서는 `False`가 기본값입니다.

EuroPython 스프린트에서 이 기능을 구현해 주신 Hugo van Kemenade님께 감사드립니다!

### 5.22.0 - 2020-07-25

[`slices()`](reference/strategies.md#hypothesis.strategies.slices "hypothesis.strategies.slices") 전략은 이제 빈 시퀀스에 대한 슬라이스, (시퀀스의 끝에서부터 세는) 음수 시작 및 종료 인덱스를 가진 슬라이스, 그리고 `step=1` 대신 `step=None`을 생성할 수 있습니다.

EuroPython 스프린트에서 이 기능을 구현해 주신 Sangarshanan님께 감사드립니다!

### 5.21.0 - 2020-07-23

이 릴리스는 `RecursionError`를 발생시키는 테스트가 단지 서로 다른 초기 스택 깊이에서 실행된다는 이유만으로 불안정한 것(flaky)으로 보고되지 않도록 합니다([issue #2494](https://github.com/HypothesisWorks/hypothesis/issues/2494)).

### 5.20.4 - 2020-07-23

이 릴리스는 `use_true_random=False`일 때 [`randoms()`](reference/strategies.md#hypothesis.strategies.randoms "hypothesis.strategies.randoms")에서 얻은 객체의 `sample` 메서드 성능을 개선합니다. 이는 주로 표본 크기가 모집단 크기의 큰 비율을 차지할 때만 눈에 띄겠지만, 다른 일부 경우에 상태 검사 실패를 피하는 데에도 도움이 될 수 있습니다.

### 5.20.3 - 2020-07-21

이 릴리스는 테스트 목적으로 일부 내부를 변경하며, 사용자에게 보이는 영향은 없을 것입니다.

### 5.20.2 - 2020-07-18

이 릴리스는 일부 상황에서 의도한 것보다 덜 다양한 테스트 케이스가 생성되게 했을 수 있는 Hypothesis 내부의 작은 캐싱 버그를 수정합니다.

이 문제를 수정하는 과정에서 목표 지향 속성 기반 테스트(targeted property-based testing) 중에 발생할 수 있는 성능 문제가 일부 드러났으므로, 이 릴리스는 그 문제들도 수정합니다. 이제 일부 경우 목표 지향 속성 기반 테스트가 훨씬 빨라지겠지만, 그 대가로 효과가 줄어들 수 있습니다.

### 5.20.1 - 2020-07-17

이 패치는 코드 서식 지정에 [isort](https://pypi.org/project/isort/) 5를 사용하도록 업데이트합니다. 사용자에게 보이는 변경은 없습니다.

### 5.20.0 - 2020-07-17

[`basic_indices()`](reference/strategies.md#hypothesis.extra.numpy.basic_indices "hypothesis.extra.numpy.basic_indices") 전략은 이제 길이가 1인 튜플 대신 단독 인덱서를 생성할 수 있습니다. 이 패치를 제공해 주신 Andrea님께 감사드립니다!

### 5.19.3 - 2020-07-15

이 패치는 일부 사용자에게 나타나는 [이 setuptools 경고](https://github.com/pypa/setuptools/issues/2261)를 피하기 위해 `distutils`의 내부 사용을 제거합니다.

### 5.19.2 - 2020-07-13

이 패치에는 사용자에게 보이는 영향이 없는 작은 내부 리팩터링이 포함되어 있습니다.

[SciPy 2020 스프린트](https://www.scipy2020.scipy.org/sprints-schedule)에서 이를 작성해 주신 Andrea님께 감사드립니다!

### 5.19.1 - 2020-07-12

이 릴리스는 축소 동작을 약간 개선합니다. 주로 상태 기반 테스트에만 영향을 주겠지만, 컬렉션(리스트, 집합 등)의 축소에도 다소 긍정적인 영향이 있을 수 있습니다.

### 5.19.0 - 2020-06-30

이 릴리스는 난수 값이 “진정한” 난수가 아니라 Hypothesis가 생성한 값인 `Random` 인스턴스에 대한 지원을 추가하여 [`randoms()`](reference/strategies.md#hypothesis.strategies.randoms "hypothesis.strategies.randoms") 전략을 개선합니다.

### 5.18.3 - 2020-06-27

이 패치는 작업 중인 새 기능을 지원하기 위한 내부 함수를 일부 추가합니다. 사용자에게 보이는 변경은… 아직 없습니다.

### 5.18.2 - 2020-06-26

이 패치는 [`derandomize`](reference/api.md#hypothesis.settings.derandomize "hypothesis.settings.derandomize") 설정의 문서를 개선합니다.

### 5.18.1 - 2020-06-25

이 릴리스는 향후 작업에 대비한 축소기의 일부 내부 리팩터링으로 구성되어 있습니다. 사용자에게 보이는 영향은 없습니다.

### 5.18.0 - 2020-06-22

이 릴리스는 생성된 예제에 대해 이미 하고 있는 것처럼 Hypothesis가 [`@example`](reference/api.md#hypothesis.example "hypothesis.example")에 대해서도 [트레이스백을 줄이게](#v3-79-2) 하여, Hypothesis의 코드가 아니라 자신의 코드에 집중할 수 있게 합니다.

실패하는 명시적 예제가 여러 개이면 이제 모두 보고됩니다. 첫 번째 실패만 보고하려면 생성된 예제와 마찬가지로 [`report_multiple_bugs=False`](reference/api.md#hypothesis.settings.report_multiple_bugs "hypothesis.settings.report_multiple_bugs") 설정을 사용하면 됩니다.

### 5.17.0 - 2020-06-22

이 패치는 PyPI의 [typing-extensions](https://pypi.org/project/typing-extensions/) 백포트에 있는 `Literal`, `NewType`, `Type`, `DefaultDict`, `TypedDict` 타입에 대한 전략 추론을 추가합니다.

### 5.16.3 - 2020-06-21

이 패치는 [외부 퍼저 통합](reference/api.md#fuzz-one-input)의 설정 로직 일부를 미리 계산하고 퍼징 모드에서 [`deadline=None`](reference/api.md#hypothesis.settings.deadline "hypothesis.settings.deadline")을 설정하여, 반복마다 약 150us를 절약합니다.

이는 `@given(st.none())`을 사용한 빈 테스트를 퍼징하는 실행 시간의 약 3분의 2에 해당하며, 비중이 훨씬 작은 일반적인 테스트의 실행 시간에서도 있으면 좋은 개선입니다.

### 5.16.2 - 2020-06-19

이 패치는 매개변수화된 값에 `%` 문자가 포함된 매개변수화 테스트에서 함수 범위 픽스처의 사용을 경고할 때 발생하던 내부 오류를 수정합니다. 이 버그를 보고하고 수정해 주신 Bryant님께 감사드립니다!

### 5.16.1 - 2020-06-10

전략이 예상되는 곳에 [`list`](../python/builtins/stdtypes.md#list "(in Python v3.15)")나 [`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")을 전달하면, 이제 오류 메시지가 예시 전략으로 [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from")을 언급합니다.

이 힌트를 추가하자고 제안해 주신 [PyCon 멘토링 스프린트](https://us.pycon.org/2020/hatchery/mentoredsprints/)의 열정적인 참가자분들께 감사드립니다.

### 5.16.0 - 2020-05-27

[`functions()`](reference/strategies.md#hypothesis.strategies.functions "hypothesis.strategies.functions")는 이제 반환 타입 어노테이션이 있는 함수를 `like`로 전달하면 적절한 `returns` 전략을 추론할 수 있습니다. 이전에는 `returns` 인수를 생략하면 항상 None을 반환하는 함수를 생성했습니다.

### 5.15.1 - 2020-05-21

Python 3.9에서 제네릭 타입에 대한 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")을 수정합니다.

### 5.15.0 - 2020-05-19

이 패치는 여러 스레드가 새 전략을 만들 때 발생하는 오류를 수정합니다.

### 5.14.0 - 2020-05-13

[`complex_numbers()`](reference/strategies.md#hypothesis.strategies.complex_numbers "hypothesis.strategies.complex_numbers")에 `min_magnitude=None`을 전달하는 것은 이제 사용 중단되었습니다. `min_magnitude=0`을 명시적으로 전달하거나 인수를 완전히 생략하면 됩니다.

### 5.13.1 - 2020-05-13

이 패치는 Python 3.9에서 [`typing.NamedTuple`](../python/library/typing.md#typing.NamedTuple "(in Python v3.15)")에 대한 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")의 내부 오류를 수정합니다. [issue #2427](https://github.com/HypothesisWorks/hypothesis/issues/2427)을 보고하고 수정해 주신 Michel Salim님께 감사드립니다!

### 5.13.0 - 2020-05-12

이 릴리스는 [–hypothesis-show-statistics](reference/integrations.md#statistics) 옵션으로 볼 수 있는 테스트 통계를 업그레이드하여, 각 [`phases`](reference/api.md#hypothesis.settings.phases "hypothesis.settings.phases")에 대한 별도의 정보를 포함합니다([issue #1555](https://github.com/HypothesisWorks/hypothesis/issues/1555)).

### 5.12.2 - 2020-05-12

이 패치는 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type") 내부 구현이 일부 제네릭 집합과 매핑에 대해 조금 더 효율적인 전략을 반환하게 합니다.

### 5.12.1 - 2020-05-12

이 패치는 `...`의 타입을 작성하는 방법에 대해 [mypy](https://pypi.org/project/mypy/)와 의견이 다른 [flake8](https://pypi.org/project/flake8/) 3.8.0을 위해 `# noqa` 주석을 추가합니다.

### 5.12.0 - 2020-05-10

이 릴리스는 실패한 예제의 축소가 매우 느리게 진행될 때 Hypothesis가 멈춘 것처럼 보이지 않도록 축소 단계의 최대 지속 시간을 5분으로 제한합니다([issue #2340](https://github.com/HypothesisWorks/hypothesis/issues/2340)).

테스트 중 하나가 이 로직을 발동시킨다면, 어렵지만 현실적인 워크로드에 대한 축소기를 개선할 수 있도록 버그 보고를 해 주시면 정말 감사하겠습니다.

### 5.11.0 - 2020-05-07

이 릴리스는 [`assume()`](reference/api.md#hypothesis.assume "hypothesis.assume")과 [`@example()`](reference/api.md#hypothesis.example "hypothesis.example") 데코레이터의 상호작용을 개선하여, 다음 테스트가 더 이상 `UnsatisfiedAssumption`으로 실패하지 않습니다([issue #2125](https://github.com/HypothesisWorks/hypothesis/issues/2125)):

```python
@given(value=floats(0, 1))
@example(value=0.56789)  # used to make the test fail!
@pytest.mark.parametrize("threshold", [0.5, 1])
def test_foo(threshold, value):
    assume(value < threshold)
    ...
```

### 5.10.5 - 2020-05-04

[Django](https://pypi.org/project/Django/)가 설치되어 있지만 사용하지 않는 경우, 이 패치로 `import hypothesis`가 수백 밀리초 빨라집니다(예: 0.704s -> 0.271s).

이 문제를 드러내 준 [importtime-waterfall](https://pypi.org/project/importtime-waterfall/)과 해결책을 제시해 준 [Jake Vanderplas](https://twitter.com/jakevdp/status/1130983439862181888)님께 감사드립니다. 임포트하지 않은 모듈의 코드를 잘못 사용하는 것은 불가능하니까요!

### 5.10.4 - 2020-04-24

이 패치는 특정 dataclass의 재귀적 전방 참조를 처리하도록 [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds") 타입 추론의 내부 구현을 개선합니다. 이는 예를 들어 곧 나올 [hypothesmith](https://pypi.org/project/hypothesmith/)의 [LibCST](https://pypi.org/project/libcst/) 모드에 유용합니다.

### 5.10.3 - 2020-04-22

이 릴리스는 축소 중에 일부 연산을 시도하는 순서를 뒤집습니다. 일반적으로 성능이 약간 개선되겠지만, 대부분의 테스트에서는 큰 차이를 느끼지 못할 것입니다.

### 5.10.2 - 2020-04-22

이 패치는 [`datetimes()`](reference/strategies.md#hypothesis.strategies.datetimes "hypothesis.strategies.datetimes") 전략의 경계로 [`pandas:pandas.Timestamp`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.html) 객체를 사용하면 내부 오류가 발생하던 [issue #2406](https://github.com/HypothesisWorks/hypothesis/issues/2406)을 수정합니다. 이 버그는 [버전 5.8.1](#v5-8-2)에서 도입되었습니다.

### 5.10.1 - 2020-04-19

이 릴리스는 축소와 [목표 지향 속성 기반 테스트](reference/api.md#targeted)의 상호작용 방식에 대한 작은 내부 리팩터링으로, 사용자에게 보이는 영향은 없을 것입니다.

### 5.10.0 - 2020-04-18

이 릴리스는 DST 전환 전후의 datetime과 time에 대한 지원을 개선합니다.

[`times()`](reference/strategies.md#hypothesis.strategies.times "hypothesis.strategies.times")와 [`datetimes()`](reference/strategies.md#hypothesis.strategies.datetimes "hypothesis.strategies.datetimes")는 이제 가끔 `fold=1`로 생성됩니다. 이는 시계를 뒤로 돌릴 때 주어진 벽시계 시각이 두 번째로 나타난 것임을 의미합니다. 전환이 없을 때도 설정될 수 있으며, 이 경우 `fold` 값은 무시해야 합니다.

일관성을 위해, [pytz](https://pypi.org/project/pytz/) 패키지가 제공하는 시간대도 이제 가상의 시각(예: 시계가 일광 절약 시간으로 ‘한 시간 앞당겨질’ 때나 과거의 일부 시간대 전환 중에 건너뛴 시간)을 생성할 수 있습니다. 다른 모든 시간대는 항상 가상의 시각 생성을 지원해 왔습니다.

이전 동작을 선호한다면, 이제 [`datetimes()`](reference/strategies.md#hypothesis.strategies.datetimes "hypothesis.strategies.datetimes")가 받는 `allow_imaginary` 인수를 사용할 수 있습니다. 기본값은 `True`이지만 모든 시간대 전략에 대해 `False`로 설정할 수 있습니다.

### 5.9.1 - 2020-04-16

이 패치는 올바른 백틱 구문을 사용하여 [`binary()`](reference/strategies.md#hypothesis.strategies.binary "hypothesis.strategies.binary") 독스트링의 렌더링을 수정합니다.

### 5.9.0 - 2020-04-15

[`target()`](reference/api.md#hypothesis.target "hypothesis.target")을 사용하는 실패한 테스트는 이제 [테스트 통계를 명시적으로 표시하지](reference/integrations.md#statistics) 않더라도 실패 예제와 함께 각 목표에서 관측된 최고 점수를 보고합니다.

이는 예를 들어 `abs(a - b) < 0.5`처럼 전체 부정확도가 오차 예산 안에 있음을 단언하는 정확도 테스트의 디버깅 워크플로를 개선합니다. 이전에는 최소 실패 예제로 축소하면 오류가 실제보다 더 작거나 미묘해 보이는 경우가 많았습니다([임계값 문제](https://hypothesis.works/articles/threshold-problem/)와 [issue #2180](https://github.com/HypothesisWorks/hypothesis/issues/2180) 참고).

### 5.8.6 - 2020-04-15

이 패치는 [`binary()`](reference/strategies.md#hypothesis.strategies.binary "hypothesis.strategies.binary")의 독스트링, [`enum.Enum`](../python/library/enum.md#enum.Enum "(in Python v3.15)") 서브클래스에 대한 [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from")의 [`repr()`](../python/builtins/functions.md#repr "(in Python v3.15)"), 그리고 pytest 플러그인의 경고를 개선합니다. 런타임 동작에는 변경이 없습니다.

### 5.8.5 - 2020-04-15

이 릴리스는 실패 예제가 발견되면 관련 없는 테스트 케이스의 추가 최적화를 중단하여, 일부 드문 경우에 실패하는 테스트의 성능을 (어쩌면 매우 크게) 개선합니다. 이는 대부분 [목표 지향 속성 기반 테스트](reference/api.md#targeted)를 사용할 때만 해당됩니다.

### 5.8.4 - 2020-04-14

이 릴리스는 일부 상황에서 목표 지향 속성 기반 테스트로 인해 Hypothesis가 무한 루프에 빠질 수 있던 [issue #2395](https://github.com/HypothesisWorks/hypothesis/issues/2395)를 수정합니다.

### 5.8.3 - 2020-04-12

이 패치는 클래스에 `__signature__` 어트리뷰트가 설정되어 있으면 [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")와 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")이 이를 사용하게 하여, [pydantic](https://pypi.org/project/pydantic/) 모델에 대한 지원을 개선합니다([pydantic >= 1.5](https://github.com/pydantic/pydantic/pull/1034)).

### 5.8.2 - 2020-04-12

이 릴리스는 코어 엔진에서 의도적으로 중복 값을 생성하는 부분의 성능을 개선합니다.

### 5.8.1 - 2020-04-12

이 패치는 [`dates()`](reference/strategies.md#hypothesis.strategies.dates "hypothesis.strategies.dates")의 축소를 개선하여, 2000-01-01부터의 일수를 최소화하는 대신 [`datetimes()`](reference/strategies.md#hypothesis.strategies.datetimes "hypothesis.strategies.datetimes")처럼 연, 월, 일을 단순화합니다.

### 5.8.0 - 2020-03-24

이 릴리스는 [python-afl](https://github.com/jwilk/python-afl) 같은 외부 퍼저와의 손쉬운 통합을 위해 [`@given`](reference/api.md#hypothesis.given "hypothesis.given") 테스트에 [.hypothesis.fuzz_one_input](reference/api.md#fuzz-one-input) 어트리뷰트를 추가합니다([issue #171](https://github.com/HypothesisWorks/hypothesis/issues/171) 지원).

### 5.7.2 - 2020-03-24

이 패치는 [issue #2341](https://github.com/HypothesisWorks/hypothesis/issues/2341)을 수정하여, 상태 기반 테스트의 출력이 변수 이름을 정의하기 전에 사용할 수 없도록 합니다.

### 5.7.1 - 2020-03-23

이 패치는 [issue #2375](https://github.com/HypothesisWorks/hypothesis/issues/2375)를 수정하여, 함수 범위 픽스처가 더 높은 범위의 픽스처로 재정의되었을 때 잘못 실패하지 않도록 합니다.

### 5.7.0 - 2020-03-19

이 릴리스는 [`array_dtypes()`](reference/strategies.md#hypothesis.extra.numpy.array_dtypes "hypothesis.extra.numpy.array_dtypes") 전략이 [필드 이름에 더해 필드 제목도 있는](https://numpy.org/doc/stable/user/basics.rec.html#field-titles) Numpy dtype을 생성할 수 있게 합니다. 후자에는 제목이 포함될 수 있는데도 코드가 `set(dtype.names) == set(dtype.fields)`를 기대하는 곳의 잠재 버그가 드러날 것으로 예상합니다.

### 5.6.1 - 2020-03-18

문자 그대로 “model”이라는 이름의 필드가 있는 모델을 지원하기 위해, `model`을 [`from_model()`](reference/strategies.md#hypothesis.extra.django.from_model "hypothesis.extra.django.from_model")의 위치 전용 인수로 만듭니다([issue #2369](https://github.com/HypothesisWorks/hypothesis/issues/2369)).

### 5.6.0 - 2020-02-29

이 릴리스는 [`@given(...)`](reference/api.md#hypothesis.given "hypothesis.given")으로 데코레이트되어 있으면서 함수 범위 pytest 픽스처를 요청하는 테스트에 대한 명시적 경고를 추가합니다. 이런 픽스처는 *모든* Hypothesis 테스트 케이스에 대해 한 번만 실행되어 자주 문제를 일으키기 때문입니다([issue #377](https://github.com/HypothesisWorks/hypothesis/issues/377)).

이를 [pytest](https://pypi.org/project/pytest/) 쪽에서 고치기는 *매우* 어렵기 때문에, 2015년부터 “Hypothesis와 함께 함수 범위 픽스처를 쓰지 마세요”라고 조언해 왔습니다. 이제는 런타임에 이 문제를 감지하고 경고합니다!

### 5.5.5 - 2020-02-29

이 릴리스는 Hypothesis 5.0에서 레거시 API를 제거한 데 이어([issue #2218](https://github.com/HypothesisWorks/hypothesis/issues/2218)) [상태 기반 테스트](reference/api.md#stateful)의 내부 장치를 정리합니다. 사용자에게 보이는 변경은 없습니다.

### 5.5.4 - 2020-02-16

이 패치는 시간 단위가 서로 다른 `datetime64`나 `timedelta64` 값에 대해 전략을 추론하면 [`arrays()`](reference/strategies.md#hypothesis.extra.numpy.arrays "hypothesis.extra.numpy.arrays")가 혼란스러운 오류를 발생시키던 [issue #2351](https://github.com/HypothesisWorks/hypothesis/issues/2351)을 수정합니다.

이제 이런 배열에 대해 내부적으로 일관된 전략을 추론하며, 일관되지 않은 전략이 명시적으로 지정되면 더 도움이 되는 오류 메시지를 표시합니다.

### 5.5.3 - 2020-02-14

이 패치는 Python 3.8에서 `target`을 위치 전용 인수로 지정하여([**PEP 570**](https://peps.python.org/pep-0570/) 참고) [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")의 시그니처를 개선합니다. [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")의 의미는 전혀 바뀌지 않았으며, 문서를 명확하게 할 뿐입니다.

### 5.5.2 - 2020-02-13

이 릴리스는 입력에 중복 값이 포함된 테스트 케이스를 Hypothesis가 더 빠르게 생성하게 합니다.

### 5.5.1 - 2020-02-07

이 패치에는 내부 코드에 대한 아주 작은 정리가 몇 가지 포함되어 있으며, 사용자에게 보이는 변경은 없습니다.

### 5.5.0 - 2020-02-07

[스타일 가이드](https://github.com/HypothesisWorks/hypothesis/blob/master/guides/api-style.rst)는 위치 인수로 인한 혼란을 막기 위해 선택적 매개변수를 보통 키워드 전용 인수([**PEP 3102**](https://peps.python.org/pep-3102/) 참고)로 만들 것을 제안합니다. 예를 들어 [`hypothesis.strategies.floats()`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats")는 최대 *네* 개의 불리언 플래그를 받으며, 많은 Numpy 전략에는 `dims`와 `side` 경계가 모두 있습니다.

이 릴리스는 API의 선택적 매개변수 대부분을 키워드 전용 인수로 변환하고, 곳곳에서 오류 대신 경고가 나타나도록 호환성 심(shim)을 추가합니다([issue #2130](https://github.com/HypothesisWorks/hypothesis/issues/2130)).

### 5.4.2 - 2020-02-06

이 패치는 Python 3.5.2와의 호환성을 수정합니다([issue #2334](https://github.com/HypothesisWorks/hypothesis/issues/2334)). [각 마이너 버전의 최신 패치만 테스트하지만](compatibility.md), 이번 경우처럼 이전 패치 버전을 위한 풀 리퀘스트도 보통 받아들인다는 점을 참고하세요.

### 5.4.1 - 2020-02-01

이 패치는 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")의 repr을 개선하여, 대부분의 경우 `from_type(...)` 대신 해석된 결과 전략을 표시합니다. 잘못된 인수나 전방 참조가 포함된 재귀 타입 정의처럼 즉시 해석에 성공하지 못하는 경우에는 계속 후자의 형태가 사용됩니다.

### 5.4.0 - 2020-01-30

이 릴리스는 [`typing`](../python/library/typing.md#module-typing "(in Python v3.15)") 모듈이 상당히 미성숙했던(예: [`overload()`](../python/library/typing.md#typing.overload "(in Python v3.15)")와 [`Type`](../python/library/typing.md#typing.Type "(in Python v3.15)")이 없음) Python 3.5.0과 3.5.1에 대한 지원을 제거합니다.

Python 3.5는 2020년 9월에 지원이 종료되며, Hypothesis의 새 릴리스는 그보다 다소 일찍 지원을 중단할 수 있다는 점에 유의하세요.

참고

`pip install hypothesis`는 계속해서 호환되는 최신 버전을 설치할 것입니다. 어떤 이유로 호환되지 않는 버전이 설치되었다면 패키징 스택을 `pip >= 9.0`과 `setuptools >= 24.2`로 업데이트해야 합니다. [자세한 내용은 여기를 참고하세요](https://packaging.python.org/guides/distributing-packages-using-setuptools/#python-requires). 그런 다음 `pip uninstall hypothesis && pip install hypothesis`를 실행하면 호환되는 버전으로 돌아갑니다.

### 5.3.1 - 2020-01-26

이 패치는 사소한 내부 정리를 합니다. 사용자에게 보이는 변경은 없습니다.

### 5.3.0 - 2020-01-21

표준 라이브러리의 [`ipaddress`](../python/library/ipaddress.md#module-ipaddress "(in Python v3.15)") 모듈은 Python 3에서 새로 추가되었습니다. 이 릴리스는 [`IPv4Address`](../python/library/ipaddress.md#ipaddress.IPv4Address "(in Python v3.15)")와 [`IPv6Address`](../python/library/ipaddress.md#ipaddress.IPv6Address "(in Python v3.15)")중 하나 또는 둘 다를 (`v`와 `network` 인수에 따라) 생성하는 새로운 [`ip_addresses()`](reference/strategies.md#hypothesis.strategies.ip_addresses "hypothesis.strategies.ip_addresses") 전략을 추가합니다.

이들을 타입 어노테이션에 사용하는 경우, [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")에는 이제 [`ipaddress`](../python/library/ipaddress.md#module-ipaddress "(in Python v3.15)")의 주소, 네트워크, 인터페이스 타입에 대한 전략이 등록되어 있습니다.

따라서 IP 주소 문자열을 위한 잠정(provisional) 전략은 사용 중단되었습니다.

### 5.2.1 - 2020-01-21

이 패치는 [버전 5.2](#v5-2-0)를 되돌립니다. 문자열 배열을 인덱싱할 때 특정 서로게이트 문자가 포함된 항목을 반환하는 대신 오류가 발생할 수 있는 [이상한 이슈](https://github.com/numpy/numpy/issues/15363) 때문입니다.

### 5.2.0 - 2020-01-19

이 릴리스는 [`from_dtype()`](reference/strategies.md#hypothesis.extra.numpy.from_dtype "hypothesis.extra.numpy.from_dtype")이 UTF-8로는 인코딩할 수 없지만 (UTF-32를 사용하는) Numpy 배열에서는 유효한 유니코드 문자열을 생성할 수 있게 합니다.

### 5.1.6 - 2020-01-19

이 패치는 `Decimal("snan")`이 해시 가능한 타입이지만 해시할 때 오류를 발생시키기 때문에 `from_type(Set[Hashable])`이 내부 오류를 일으킬 수 있던 [issue #2320](https://github.com/HypothesisWorks/hypothesis/issues/2320)을 수정합니다. 이제 제네릭 타입의 집합 요소와 딕셔너리 키를 실제로 해시할 수 있도록 보장합니다.

### 5.1.5 - 2020-01-12

이 패치는 Windows의 [ipython](https://pypi.org/project/ipython/) repl이나 [jupyter](https://pypi.org/project/jupyter/) 노트북에서 실행할 때의 내부 오류([issue #2319](https://github.com/HypothesisWorks/hypothesis/issues/2319))와 Python 3.5.1의 내부 오류([issue #2318](https://github.com/HypothesisWorks/hypothesis/issues/2318))를 수정합니다.

### 5.1.4 - 2020-01-11

이 패치는 [hypothesis-trio](https://pypi.org/project/hypothesis-trio/)나 [hypothesis-jsonschema](https://pypi.org/project/hypothesis-jsonschema/) 같은 서드파티 확장의 오류가 Hypothesis 내부 오류로 잘못 간주되어 혼란스러운 오류 메시지로 이어질 수 있던 버그를 수정합니다.

이 버그를 보고하고 수정해 주신 Vincent Michel님께 감사드립니다!

### 5.1.3 - 2020-01-11

이 릴리스는 공개 API의 타입 힌트 주석을 [**PEP 484**](https://peps.python.org/pep-0484/) 타입 어노테이션으로 변환합니다.

[com2ann](https://pypi.org/project/com2ann/)을 만들어 주신 Ivan Levkivskyi님께 감사드립니다. [5.0.1](#v5-0-1)의 리팩터링 도구와 함께 이 과정을 놀라울 정도로 쉽게 만들어 주었습니다!

### 5.1.2 - 2020-01-09

이 패치는 [`multiple()`](reference/api.md#hypothesis.stateful.multiple "hypothesis.stateful.multiple")을 이터러블로 만들어, `a, b = state.some_rule()` 같은 출력이 실제로 실행 가능하고 실패한 예제를 재현하는 데 사용될 수 있게 합니다.

[issue #2311](https://github.com/HypothesisWorks/hypothesis/issues/2311)을 보고하고 수정해 주신 Vincent Michel님께 감사드립니다!

### 5.1.1 - 2020-01-06

이 패치에는 Python 2 호환 함수를 네이티브 Python 3 대응물로 바꾸는 작은 리팩터링이 많이 포함되어 있습니다. Hypothesis는 이제 Python 3 전용이므로 사용자에게 보이는 변경은 없습니다.

### 5.1.0 - 2020-01-03

이 릴리스는 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")이 [`datetime.timezone`](../python/library/datetime.md#datetime.timezone "(in Python v3.15)")을 생성할 수 있게 합니다. 그 결과 이제 [pytz](https://pypi.org/project/pytz/)를 설치하지 않고도 [`datetime.tzinfo`](../python/library/datetime.md#datetime.tzinfo "(in Python v3.15)") 객체를 생성할 수 있습니다.

테스트에 특별히 [pytz](https://pypi.org/project/pytz/) 시간대가 필요하다면 `st.from_type(tzinfo)` 대신 [`hypothesis.extra.pytz.timezones()`](reference/strategies.md#hypothesis.extra.pytz.timezones "hypothesis.extra.pytz.timezones")를 사용해야 합니다.

### 5.0.1 - 2020-01-01

이 패치에는 Python 2를 지원하는 데만 필요했던 코드를 제거하는, 대부분 자동화된 리팩터링이 포함되어 있습니다. Hypothesis는 이제 Python 3 전용이므로(만세!) 사용자에게 보이는 변경은 없습니다.

[autoflake](https://pypi.org/project/autoflake/), [black](https://pypi.org/project/black/), [isort](https://pypi.org/project/isort/), [pyupgrade](https://pypi.org/project/pyupgrade/)의 작성자분들께 진심으로 감사드립니다. 각각의 도구가, 그리고 함께 모여 이런 종류의 업데이트를 엄청나게 쉽게 만들어 주었습니다.

### 5.0.0 - 2020-01-01

Hypothesis의 다음 메이저 버전에 오신 것을 환영합니다!

새 기능은 마이너 버전에서 릴리스하므로 여기에는 새 기능이 없습니다. 대신 5.0은 사용 중단된 기능(상당수는 이미 아무 동작도 하지 않도록 바뀌었습니다)을 제거하고 여러 경고를 오류로 바꾸는 기회입니다.

Hypothesis 4.x의 마지막 버전을 *Hypothesis 사용 중단 경고 없이* 실행하고 있었다면 이번 업그레이드는 아주 지루할 것입니다. **사실 아무것도 바뀌지 않습니다.**

참고

이 릴리스는 [지원 종료일](https://devguide.python.org/#status-of-python-branches)이 지난 Python 2에 대한 지원을 중단합니다. [Python 3 Statement](https://python3statement.github.io)에 그 이유가 설명되어 있으며, 같은 결정을 내린 다른 많은 패키지도 나열되어 있습니다.

`pip install hypothesis`는 계속해서 호환되는 최신 버전을 설치할 것입니다. 어떤 이유로 Python 2에 Hypothesis 5.0이 설치되었다면 패키징 스택을 `pip >= 9.0`과 `setuptools >= 24.2`로 업데이트해야 합니다. [자세한 내용은 여기를 참고하세요](https://packaging.python.org/guides/distributing-packages-using-setuptools/#python-requires). 그런 다음 `pip uninstall hypothesis && pip install hypothesis`를 실행하면 호환되는 버전으로 돌아갑니다.

#### 전략

- [`integers()`](reference/strategies.md#hypothesis.strategies.integers "hypothesis.strategies.integers")의 경계는 정수와 같은 값이어야 하지만, 여전히 다른 타입일 수 있습니다.
- [`fractions()`](reference/strategies.md#hypothesis.strategies.fractions "hypothesis.strategies.fractions")에 `max_denominator`가 전달되면, 경계의 분모는 그 값을 넘지 않아야 합니다.
- [`floats()`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats")의 경계는 주어진 `width`의 부동소수점 수로 정확하게 표현할 수 있어야 합니다. 그렇지 않으면 오류 메시지에 가장 가까운 해당 수가 포함됩니다.
- [`sampled_from([])`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from")은 이제 오류입니다.
- [`hypothesis.extra.numpy.arrays()`](reference/strategies.md#hypothesis.extra.numpy.arrays "hypothesis.extra.numpy.arrays")의 `elements`와 `fill` 전략의 값은 주어진 dtype의 배열에서 손실 없이 표현할 수 있어야 합니다.
- 모든 컬렉션 전략의 `min_size`와 `max_size` 인수는 [`int`](../python/builtins/functions.md#int "(in Python v3.15)") 타입이어야 합니다(`max_size`는 `None`일 수도 있습니다).

#### 기타

- (대화형 탐색을 위한) 전략의 `.example()` 메서드는 더 이상 `random` 인수를 받지 않습니다.
- 이제 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")을 함께 적용하지 않고 [`@example`](reference/api.md#hypothesis.example "hypothesis.example"), [`@seed`](reference/api.md#hypothesis.seed "hypothesis.seed"), [`@reproduce_failure`](reference/api.md#hypothesis.reproduce_failure "hypothesis.reproduce_failure")를 적용하는 것은 오류입니다.
- 상태 기반 규칙에는 `target`이나 `targets` 인수 중 하나를 전달할 수 있지만, 둘 다 전달할 수는 없습니다.
- [`deadline`](reference/api.md#hypothesis.settings.deadline "hypothesis.settings.deadline")은 `None`(비활성화), [`timedelta`](../python/library/datetime.md#datetime.timedelta "(in Python v3.15)"), 또는 밀리초를 나타내는 정수나 부동소수점 수여야 합니다.
- [`derandomize`](reference/api.md#hypothesis.settings.derandomize "hypothesis.settings.derandomize")와 [`print_blob`](reference/api.md#hypothesis.settings.print_blob "hypothesis.settings.print_blob")은 모두 `True`나 `False`여야 합니다. 이전에는 다른 값도 받았습니다.
- [`stateful_step_count`](reference/api.md#hypothesis.settings.stateful_step_count "hypothesis.settings.stateful_step_count")는 1 이상이어야 합니다.
- [`max_examples`](reference/api.md#hypothesis.settings.max_examples "hypothesis.settings.max_examples")는 1 이상이어야 합니다. 예제 생성을 비활성화하려면 [`phases`](reference/api.md#hypothesis.settings.phases "hypothesis.settings.phases") 설정을 사용하세요.

#### 제거된 항목

- `hypothesis.stateful.GenericStateMachine`. [`hypothesis.stateful.RuleBasedStateMachine`](reference/api.md#hypothesis.stateful.RuleBasedStateMachine "hypothesis.stateful.RuleBasedStateMachine")으로 대체
- `hypothesis.extra.django.models.models`는 [`hypothesis.extra.django.from_model()`](reference/strategies.md#hypothesis.extra.django.from_model "hypothesis.extra.django.from_model")로, `hypothesis.extra.django.models.add_default_field_mapping`은 [`hypothesis.extra.django.register_field_strategy()`](reference/strategies.md#hypothesis.extra.django.register_field_strategy "hypothesis.extra.django.register_field_strategy")로 대체
- `hypothesis.HealthCheck.hung_test`. 대체 항목 없음
- `hypothesis.settings.buffer`. 대체 항목 없음
- `hypothesis.PrintSettings`. [`hypothesis.settings.print_blob`](reference/api.md#hypothesis.settings.print_blob "hypothesis.settings.print_blob")이 `True`나 `False`를 받기 때문
- `hypothesis.settings.timeout`. [`hypothesis.settings.deadline`](reference/api.md#hypothesis.settings.deadline "hypothesis.settings.deadline")으로 대체
- `hypothesis.unlimited`. 대체 항목 없음(`timeout`의 인수로만 유용했음)

## Hypothesis 4.x

### 4.57.1 - 2019-12-29

이 패치는 [django 확장](reference/api.md#hypothesis-django)의 타입 힌트와 문서를 개선합니다. 런타임 변경은 없습니다.

### 4.57.0 - 2019-12-28

이 릴리스는 [issue #2292](https://github.com/HypothesisWorks/hypothesis/issues/2292)에서 설명한 대로 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")을 사용할 때 [`typing`](../python/library/typing.md#module-typing "(in Python v3.15)") 모듈의 SupportsOp 프로토콜에 대한 지원을 개선합니다. 다음 타입은 이제 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")으로 호출할 때 훨씬 더 다양한 전략을 생성합니다:

- [`typing.SupportsAbs`](../python/library/typing.md#typing.SupportsAbs "(in Python v3.15)")
- [`typing.SupportsBytes`](../python/library/typing.md#typing.SupportsBytes "(in Python v3.15)")
- [`typing.SupportsComplex`](../python/library/typing.md#typing.SupportsComplex "(in Python v3.15)")
- [`typing.SupportsInt`](../python/library/typing.md#typing.SupportsInt "(in Python v3.15)")
- [`typing.SupportsFloat`](../python/library/typing.md#typing.SupportsFloat "(in Python v3.15)")
- [`typing.SupportsRound`](../python/library/typing.md#typing.SupportsRound "(in Python v3.15)")

위의 전략 중 하나로 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")을 사용한다고 해서 지정된 함수가 성공적으로 실행된다는 보장은 없다는 점에 유의하세요(즉 `from_type(typing.SupportsAbs)`가 반환하는 전략에는 NaN이나 [`abs()`](../python/builtins/functions.md#abs "(in Python v3.15)") 함수가 오류를 내게 하는 값이 포함될 수 있습니다).

이 패치를 제공해 주신 Lea Provenzano님께 감사드립니다.

### 4.56.3 - 2019-12-22

이 릴리스는 필요한 것보다 약간 더 많은 테스트를 수행하게 했을 수 있는 축소의 작은 내부 버그를 수정합니다. 큰 영향은 없겠지만 축소가 약간 빨라집니다.

### 4.56.2 - 2019-12-21

이 릴리스는 더 이상 큰 이점을 주지 못하는 내부 휴리스틱을 제거합니다. 사용자에게 보이는 영향은 없을 것입니다.

### 4.56.1 - 2019-12-19

이 릴리스는 [목표 지향 속성 기반 테스트](reference/api.md#targeted)의 최적화 알고리즘을 더욱 개선합니다.

### 4.56.0 - 2019-12-18

이 릴리스는 Hypothesis 5.0에 대비하여 [`verbosity`](reference/api.md#hypothesis.settings.verbosity "hypothesis.settings.verbosity") 설정이 `quiet`일 때도 사용 중단 경고를 활성화합니다([issue #2218](https://github.com/HypothesisWorks/hypothesis/issues/2218)).

경고는 여전히 표준 라이브러리의 [`warnings`](../python/library/warnings.md#module-warnings "(in Python v3.15)") 모듈이 제공하는 표준 메커니즘으로 필터링할 수 있습니다.

### 4.55.4 - 2019-12-18

이 릴리스는 Hypothesis가 실행 사이에 추적하는 테스트 케이스 집합의 관리를 개선합니다. [`target`](reference/api.md#hypothesis.Phase.target "hypothesis.Phase.target") 단계가 활성화되어 있고 예제 데이터베이스가 설정된 경우에만 효과가 있습니다. 그런 상황에서는 매 실행에서 시도하는 예제 집합이 더 철저하고 빨라질 것입니다.

### 4.55.3 - 2019-12-18

이 릴리스는 생성된 값이 테스트 케이스의 여러 부분에서 중복되는 테스트 케이스를 Hypothesis가 더 잘 생성하게 합니다. 정수나 부동소수점 수처럼 단순한 값에서는 이미 가능했으므로, 어느 정도 복잡한 값에서 특히 눈에 띌 것입니다.

### 4.55.2 - 2019-12-17

이 릴리스는 Hypothesis가 향후 실행을 위해 데이터베이스에 저장하는 테스트 케이스 집합을 확장하여, “구조적으로 다른” 대표적인 테스트 케이스 집합을 포함합니다. 예를 들어 주어진 리스트가 비어 있는 테스트 케이스와 비어 있지 않은 테스트 케이스를 저장하려고 할 수 있습니다.

현재로서는 테스트 스위트의 연속된 실행 사이에서 동작이 조금 더 일관되는 것 외에 사용자에게 보이는 영향은 크지 않을 것입니다. 이는 대부분 이 기능을 더 효과적으로 활용할 향후 개선을 위한 기반 작업입니다.

### 4.55.1 - 2019-12-16

이 패치는 `Sequence[set]` 같은 제네릭 [`typing.Sequence`](../python/library/typing.md#typing.Sequence "(in Python v3.15)")가 전달되면 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")이 바이트열을 잘못 생성할 수 있던 [issue #2257](https://github.com/HypothesisWorks/hypothesis/issues/2257)을 수정합니다.

### 4.55.0 - 2019-12-16

이 릴리스는 [목표 지향 속성 기반 테스트](reference/api.md#targeted)에 대한 데이터베이스 지원을 추가하여, 목표를 기준으로 가장 좋은 예제가 저장되고 실행 사이에 재사용됩니다. 이는 대부분 이 영역의 향후 기능을 위한 기반 작업이지만, 같은 테스트를 반복해서 실행하는 경우가 많은 개발 중에 목표 지향 속성 기반 테스트를 더 유용하게 만들기도 합니다.

[`max_examples`](reference/api.md#hypothesis.settings.max_examples "hypothesis.settings.max_examples")가 크면 일부 상황에서 메모리 사용량이 크게 늘어날 수 있지만, 이런 경우는 비교적 드물 것입니다.

이 릴리스는 또한 [sortedcontainers](https://pypi.org/project/sortedcontainers/) 패키지에 대한 의존성을 추가합니다.

### 4.54.2 - 2019-12-16

이 릴리스는 더 높은 품질의 결과를 더 안정적으로 찾도록 [목표 지향 속성 기반 테스트](reference/api.md#targeted)의 최적화 알고리즘을 개선합니다. 구체적으로, 이전에는 지역 최적점 근처까지만 갔던 경우에 이제는 지역 최적값에 도달하는 경향이 있습니다.

### 4.54.1 - 2019-12-16

이 릴리스는 대부분 코어 엔진을 더 잘 테스트하기 위한 내부 변경입니다. 일부 내부 휴리스틱이 조금 바뀌었지만, 큰 영향을 느끼지는 못할 것입니다.

### 4.54.0 - 2019-12-15

이 릴리스는 [목표 지향 속성 기반 테스트](reference/api.md#targeted)를 위한 전용 단계를 추가하고, 더 높은 품질의 결과를 더 안정적으로 찾도록 목표 지향 알고리즘을 (다소) 개선합니다. 대신 지역 최적점에 갇힐 가능성이 높아집니다.

### 4.53.3 - 2019-12-15

이 패치는 이전에 Python 3.7 이상에서 내부 오류로 실패하던, [`typing.Hashable`](../python/library/typing.md#typing.Hashable "(in Python v3.15)")과 [`typing.Sized`](../python/library/typing.md#typing.Sized "(in Python v3.15)")에 대한 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")을 수정합니다.

[issue #2272](https://github.com/HypothesisWorks/hypothesis/issues/2272)를 보고하고 패치까지 작성해 주신 Lea Provenzano님께 감사드립니다!

### 4.53.2 - 2019-12-11

이 릴리스는 여러 Hypothesis 내부 모듈을 패키지 구조로 재구성합니다. 공개 API에만 의존하고 있다면 영향이 없을 것입니다. 내부 API에 의존하고 있다면(그래서는 안 되며, 호환성도 보장하지 않습니다) 일부 임포트의 이름을 바꿔야 할 수 있습니다.

### 4.53.1 - 2019-12-09

이 릴리스는 상태 기반 테스트에서 실행되는 단계 수의 크기 분포를 변경합니다. 이제 거의 항상 허용된 최대 단계 수를 실행합니다.

### 4.53.0 - 2019-12-09

[테스트 통계](reference/integrations.md#statistics)는 이제 각 레이블에서 관측된 최고 점수를 포함합니다. 이는 최소 예제가 실패 임계값까지 축소될 때 [임계값 문제](https://hypothesis.works/articles/threshold-problem/)를 피하는 데 도움이 될 수 있습니다([issue #2180](https://github.com/HypothesisWorks/hypothesis/issues/2180)).

### 4.52.0 - 2019-12-09

이 릴리스는 `stateful_step_count` 설정이 `0`으로 설정되면 오류를 발생시키도록 변경합니다. `0` 값은 제대로 동작한 적이 없고 실행하려고 하면 내부 단언 오류가 발생했을 것이므로, 이는 하위 호환되는 변경입니다.

### 4.51.1 - 2019-12-09

이 릴리스는 테스트 케이스의 분포에 작은 내부 변경을 합니다. 사용자에게 보이는 영향은 크지 않을 것입니다.

### 4.51.0 - 2019-12-07

이 릴리스는 [`@given`](reference/api.md#hypothesis.given "hypothesis.given") 없이 [`@example`](reference/api.md#hypothesis.example "hypothesis.example"), [`@seed`](reference/api.md#hypothesis.seed "hypothesis.seed"), [`@reproduce_failure`](reference/api.md#hypothesis.reproduce_failure "hypothesis.reproduce_failure")를 사용하는 것을 사용 중단합니다.

패치를 제공해 주신 Nick Anyos님께 감사드립니다!

### 4.50.8 - 2019-12-05

이 패치는 상태 기반 테스트에서 번들의 특정 사용을 더 효율적으로 만듭니다([issue #2078](https://github.com/HypothesisWorks/hypothesis/issues/2078)).

### 4.50.7 - 2019-12-05

이 릴리스는 데이터 생성을 표현하는 Hypothesis의 내부 인터페이스 일부를 리팩터링합니다. 사용자에게 보이는 영향은 없을 것입니다.

### 4.50.6 - 2019-12-02

이 패치는 [issue #1963](https://github.com/HypothesisWorks/hypothesis/issues/1963)과 [issue #2245](https://github.com/HypothesisWorks/hypothesis/issues/2245) 이후로 필요하지 않게 된 Numpy 확장의 오래된 디버깅 헬퍼를 일부 제거합니다.

### 4.50.5 - 2019-12-01

이 패치는 생성 로직과 Numpy 할당 전략의 상호작용 때문에 크기가 지정되지 않은 문자열의 Numpy 배열이 항상 크기 1인 문자열만 갖던 [issue #2229](https://github.com/HypothesisWorks/hypothesis/issues/2229)를 수정합니다.

### 4.50.4 - 2019-12-01

이 패치는 고유하지 않은 짧은 시퀀스에서 추출한 고유 항목의 리스트를 위한 전략에서 드물게 발생하던 내부 오류를 수정합니다([issue #2247](https://github.com/HypothesisWorks/hypothesis/issues/2247)). 이 버그는 [hypothesis-jsonschema](https://pypi.org/project/hypothesis-jsonschema/)를 통해 발견되었습니다.

### 4.50.3 - 2019-12-01

이 릴리스는 [`@settings`](reference/api.md#hypothesis.settings "hypothesis.settings")가 `settings` 인스턴스가 아닌 `parent` 인수에서 설정을 상속하려고 할 때의 오류 메시지를 개선합니다.

### 4.50.2 - 2019-11-29

이 릴리스는 필요한 경우 출력을 여러 줄로 나누고 상태 기반 테스트 출력에서 관련 없는 정보를 제거하여 Hypothesis의 “Falsifying example” 출력을 개선합니다.

### 4.50.1 - 2019-11-29

이 패치는 린터 모음에 [flake8-comprehensions](https://pypi.org/project/flake8-comprehensions/)를 추가합니다. (아마도 이상한 마이크로벤치마크를 통한 것을 제외하면) 사용자에게 보이는 변경은 없지만, 코드의 특정 부분이 이제 명확하고 더 일관된 스타일을 갖추었습니다.

### 4.50.0 - 2019-11-28

이 릴리스는 이전에 일부 전략의 유효성 검사 로직을 실행하지 못했을 수 있는 경우를 수정합니다. 그 결과 이전에는 조용히 실제보다 훨씬 적은 범위만 테스트하고 있던 테스트가, 이제 이런 오류가 잡히면서 `InvalidArgument`를 발생시키기 시작할 수 있습니다.

### 4.49.0 - 2019-11-28

이 릴리스는 [스웜 테스트(Groce, Alex, et al. “Swarm testing.” Proceedings of the 2012 International Symposium on Software Testing and Analysis. ACM, 2012.)](https://agroce.github.io/issta12.pdf)라는 기법을 사용해 주어진 테스트 케이스에서 어떤 규칙을 실행할지 선택함으로써, [규칙 기반 상태 기반 테스트](reference/api.md#stateful)의 데이터 분포를 크게 개선합니다. 이로써 이전에는 놓쳤을 많은 문제를 찾을 수 있을 것입니다.

이 변경은 규칙 수가 많은 상태 기반 테스트에 특히 도움이 될 것입니다.

### 4.48.1 - 2019-11-28

이 릴리스는 초기에 생성되는 테스트 케이스가 비교적 작도록 하는 휴리스틱을 테스트 케이스 생성에 일부 추가합니다.

이는 일부 테스트에서 가끔 [`too_slow`](reference/api.md#hypothesis.HealthCheck.too_slow "hypothesis.HealthCheck.too_slow") 실패를 일으키던, [Hypothesis 4.42.0](#v4-42-0)에서 도입된 버그를 수정합니다.

### 4.48.0 - 2019-11-28

이 릴리스는 `find`의 사용 중단을 철회합니다. 이제 `@given`을 기반으로 다시 구축하여 유지 관리 부담이 최소화되었으므로 기꺼이 지원합니다.

### 4.47.5 - 2019-11-28

이 릴리스는 더 많은 코드를 공유하기 위해 `@given`을 기반으로 `find()`를 다시 구축합니다. 사용자에게 보이는 영향은 미미할 것입니다.

### 4.47.4 - 2019-11-27

이 패치는 더 이상 필요하지 않은 내부 호환성 심(shim)을 제거합니다.

### 4.47.3 - 2019-11-26

이 패치는 동작 변경 없이 독스트링과 주석의 여러 오타를 수정합니다. 이를 찾아내고 수정해 주신 Dmitry Dygalo님께 감사드립니다!

### 4.47.2 - 2019-11-25

이 릴리스는 Hypothesis가 의도한 최대 크기를 넘는 테스트 케이스를 가끔 생성하던 내부 문제를 수정합니다. 이는 드물게만 발생했을 것이며, 발생했더라도 큰 문제를 일으키지는 않았을 것입니다.

새로운 [목표 지향 속성 기반 테스트](reference/api.md#targeted)의 사용자는 작은 영향(아마도 약간 더 빠른 테스트와 약간 더 나쁜 목표 점수)을 느낄 수 있지만, 이 문제를 겪고 있었을 드문 경우에만 해당합니다. 다른 사용자는 아무런 영향도 느끼지 못할 것입니다.

### 4.47.1 - 2019-11-24

이 릴리스는 코어 엔진에서 사용되지 않는 코드를 일부 제거합니다. 사용자에게 보이는 변경은 없습니다.

### 4.47.0 - 2019-11-24

이 릴리스는 명시적 예제 실행과 일반 테스트 실행 사이의 일부 코드를 공통화합니다. 사용자에게 보이는 주요 영향은 이제 명시적 예제를 실행할 때 deadline이 적용된다는 것입니다.

### 4.46.1 - 2019-11-23

이 패치는 예제 생성 중에 받은 KeyboardInterrupt가 정체불명의 테스트 실패로 취급되지 않고 최상위로 전파되도록 하며, 중단된 생성을 conjecture 데이터 트리에 기록하지 않습니다. 이 문제를 찾아내고 수정해 주신 Anne Archibald님께 감사드립니다.

### 4.46.0 - 2019-11-22

이 릴리스는 부호 있는 0을 제외할 때의 [`floats()`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats") 동작을 변경합니다. `floats(max_value=0.0, exclude_max=True)`는 더 이상 `-0.0`을 생성할 수 없으며, 훨씬 드문 `floats(min_value=-0.0, exclude_min=True)`도 `+0.0`을 생성할 수 없습니다.

부호 있는 0과 배타적 끝점 사이의 올바른 상호작용이 불분명했습니다. 이제 [`floats()`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats")가 제외된 끝점과 같은 값을 절대 생성하지 않는다는 불변 조건을 적용합니다([issue #2201](https://github.com/HypothesisWorks/hypothesis/issues/2201)).

이전 동작을 선호한다면 `floats(max_value=-0.0)`이나 `floats(min_value=0.0)`을 전달할 수 있습니다. 이는 정확히 동일하며 변경되지 않았습니다. *두* 끝점이 모두 0이었다면, [`floats()`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats") 대신 [`just()`](reference/strategies.md#hypothesis.strategies.just "hypothesis.strategies.just")나 [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from")을 사용하여 테스트를 명확하게 할 것을 권장합니다.

### 4.45.1 - 2019-11-20

이 패치는 [`rule()`](reference/api.md#hypothesis.stateful.rule "hypothesis.stateful.rule")이나 [`invariant()`](reference/api.md#hypothesis.stateful.invariant "hypothesis.stateful.invariant")에 잘못된 인수가 전달되었을 때의 오류 메시지를 개선합니다([issue #2149](https://github.com/HypothesisWorks/hypothesis/issues/2149)).

이 버그를 수정해 주신 Benjamin Palmer님께 감사드립니다!

### 4.45.0 - 2019-11-20

이 릴리스는 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")에서 [`typing.Final`](../python/library/typing.md#typing.Final "(in Python v3.15)")과 [`typing.TypedDict`](../python/library/typing.md#typing.TypedDict "(in Python v3.15)")를 지원합니다.

### 4.44.5 - 2019-11-20

이 패치는 플러그인이 지원하는 가장 오래된 버전인 4.3보다 이전의 [pytest](https://pypi.org/project/pytest/)에서 실행할 때 [pytest](https://pypi.org/project/pytest/) 플러그인을 비활성화합니다. 작성 시점에 Pytest 개발자들은 4.6 이상만 지원한다는 점에 유의하세요!

[`@given()`](reference/api.md#hypothesis.given "hypothesis.given")을 사용하는 Hypothesis *테스트*는 어떤 테스트 러너에서도 동작하지만, `@pytest.mark.parametrize`와 함께 쓸 때 예제 데이터베이스 충돌을 피하는 것과 같은 통합 기능은 결국 오래된 버전에 대한 지원을 중단합니다.

### 4.44.4 - 2019-11-20

이 패치는 Hypothesis 구현에 내부 주석과 설명을 일부 추가합니다. 사용자에게 보이는 변경은 없습니다.

### 4.44.3 - 2019-11-20

이 패치는 단지 특별한 “테스트 건너뛰기” 예외 타입에 접근하기 위해 [pytest](https://pypi.org/project/pytest/), [unittest2](https://pypi.org/project/unittest2/), [nose](https://pypi.org/project/nose/) 같은 테스트 러너를 임포트하지 않도록 합니다. 모듈이 [`sys.modules`](../python/library/sys.md#sys.modules "(in Python v3.15)")에 없으면 어차피 그 예외가 발생할 수 없기 때문입니다.

이는 달리 사용되지 않는 모듈을 임포트하면 임포트 시점의 부작용(그리고 아마도 `-Werror`) 때문에 잘못된 오류가 발생할 수 있던 문제를 수정합니다.

### 4.44.2 - 2019-11-12

이 릴리스는 연결된 테스트 함수가 실제로 호출된 경우에만 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")이 누락된 키워드 전용 인수에 대해 오류를 내도록 수정합니다.

이는 `@given`이 내는 다른 `InvalidArgument` 오류의 동작과 일치합니다.

### 4.44.1 - 2019-11-11

이 패치는 [`zipapp`](../python/library/zipapp.md#module-zipapp "(in Python v3.15)")처럼 `__file__`을 지정하지 않는 환경에서 Hypothesis를 실행할 수 있게 합니다([issue #2196](https://github.com/HypothesisWorks/hypothesis/issues/2196)).

### 4.44.0 - 2019-11-11

이 릴리스는 [`mutually_broadcastable_shapes()`](reference/strategies.md#hypothesis.extra.numpy.mutually_broadcastable_shapes "hypothesis.extra.numpy.mutually_broadcastable_shapes")에 `signature` 인수를 추가합니다([issue #2174](https://github.com/HypothesisWorks/hypothesis/issues/2174)). 이를 통해 단순히 브로드캐스트 가능하지 않은 shape을 요구하는 [`np.matmul()`](https://numpy.org/doc/stable/reference/generated/numpy.matmul.html) 같은 함수에 유효한 shape을 생성할 수 있습니다.

지난 1년 동안 이 기능에 기여해 주신 모든 분께 감사드립니다. 특히 [`mutually_broadcastable_shapes()`](reference/strategies.md#hypothesis.extra.numpy.mutually_broadcastable_shapes "hypothesis.extra.numpy.mutually_broadcastable_shapes")에 기여한 Zac Hatfield-Dodds님과 Ryan Soklaski님, 그리고 하위 프로젝트 [hypothesis-gufunc](https://pypi.org/project/hypothesis-gufunc/)의 Ryan Turner님께 감사드립니다.

### 4.43.9 - 2019-11-11

이 패치는 신뢰할 수 없는 테스트 시간 측정 때문에 [`data()`](reference/strategies.md#hypothesis.strategies.data "hypothesis.strategies.data")를 사용하여 [`characters()`](reference/strategies.md#hypothesis.strategies.characters "hypothesis.strategies.characters")나 [`text()`](reference/strategies.md#hypothesis.strategies.text "hypothesis.strategies.text")에서 값을 추출하는 첫 번째 테스트가 불안정해지던 [issue #2108](https://github.com/HypothesisWorks/hypothesis/issues/2108)을 수정합니다.

전략의 지연 인스턴스화에 걸린 시간은 이제 테스트 함수의 deadline이 아니라 전략에서 값을 추출하는 시간에 포함됩니다.

### 4.43.8 - 2019-11-08

이 릴리스는 테스트 클래스 안의 테스트 메서드에 적용될 때 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")에 전달된 전략의 유효성을 올바르게 검사하도록 합니다.

이로써 그 전략 중 일부가 유효하지 않을 때 오류 메시지가 더 명확해질 것입니다.

### 4.43.7 - 2019-11-08

이 릴리스는 중복 데이터를 생성하는 경우에 Hypothesis가 탐색 공간을 관리하는 방식을 변경합니다. 이로써 (특히 짧은 정수 범위에서) 중복된 예제가 훨씬 적게 생성되고, 일부 경우(특히 필터링이 상당히 많은 경우)에는 더 유용한 예제가 만들어질 수 있습니다.

### 4.43.6 - 2019-11-07

이 패치는 [`floats()`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats")의 `width` 처리를 리팩터링합니다. 작은 성능 개선을 느낄 수도 있지만, 주된 목적은 [issue #1704](https://github.com/HypothesisWorks/hypothesis/issues/1704)(범위가 정해진 부동소수점 수의 축소 개선) 작업을 가능하게 하는 것입니다.

### 4.43.5 - 2019-11-06

이 패치는 사용되지 않는 내부 플래그를 제거합니다. 사용자에게 보이는 변경은 없습니다.

### 4.43.4 - 2019-11-05

이 패치는 [`data()`](reference/strategies.md#hypothesis.strategies.data "hypothesis.strategies.data")를 사용해 전략이 아닌 것에서 값을 추출하려고 할 때의 예외 타입과 오류 메시지를 바로잡습니다. 이는 원래 동작한 적이 없지만, 이제 오류가 더 도움이 됩니다.

### 4.43.3 - 2019-11-05

몇 가지 스타일 문제를 더 검사하기 위해 [flake8-bugbear](https://pypi.org/project/flake8-bugbear/)를 도입했으며, 이 패치는 그것이 제안한 사소한 내부 정리를 구현합니다. 사용자에게 보이는 변경은 없습니다.

### 4.43.2 - 2019-11-05

이 패치는 일부 문서의 서식을 수정하지만, 실행되는 코드에는 변경이 없습니다.

### 4.43.1 - 2019-11-04

Python 3.8의 새로운 [`typing.Literal`](../python/library/typing.md#typing.Literal "(in Python v3.15)") 타입(자세한 내용은 [**PEP 586**](https://peps.python.org/pep-0586/) 참고)이 이제 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")에서 지원됩니다.

### 4.43.0 - 2019-11-04

이 릴리스는 사용자가 선택적으로 지정한 기준 shape과 상호 브로드캐스트 호환되는 여러 배열 shape을 생성하는 [`mutually_broadcastable_shapes()`](reference/strategies.md#hypothesis.extra.numpy.mutually_broadcastable_shapes "hypothesis.extra.numpy.mutually_broadcastable_shapes") 전략을 추가합니다.

이는 [`broadcastable_shapes()`](reference/strategies.md#hypothesis.extra.numpy.broadcastable_shapes "hypothesis.extra.numpy.broadcastable_shapes")를 일반화한 것입니다. 예제를 생성하고 축소할 때 성능을 위해 비공개 내부 구현에 크게 의존합니다. 향후 버전에서는 ufunc 시그니처와 일치하는 shape 생성을 지원할 계획입니다([issue #2174](https://github.com/HypothesisWorks/hypothesis/issues/2174)).

이 새로운 기능에 기여해 주신 Ryan Soklaski, Zac Hatfield-Dodds, @rdturnermtl님께 감사드립니다.

### 4.42.10 - 2019-11-03

이 릴리스는 바운드나 제약이 있는 [`typing.TypeVar`](../python/library/typing.md#typing.TypeVar "(in Python v3.15)") 객체와 함께 사용할 때의 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")을 수정합니다([issue #2094](https://github.com/HypothesisWorks/hypothesis/issues/2094)).

이전에는 같은 제약을 가진 서로 다른 typevar가 모두 하나의 typevar로 취급되었고, typevar 바운드가 서브클래스의 유니언으로 해석되는 경우 그 typevar에 대해 혼합된 타입이 생성될 수 있었습니다.

### 4.42.9 - 2019-11-03

이 패치는 `min_dims=32`를 전달하더라도 [`broadcastable_shapes()`](reference/strategies.md#hypothesis.extra.numpy.broadcastable_shapes "hypothesis.extra.numpy.broadcastable_shapes")가 `max_dims`에 대해 선택하는 기본값이 항상 유효하도록(최대 32) 합니다.

### 4.42.8 - 2019-11-02

이 패치는 [내장 캐시 플러그인](https://docs.pytest.org/en/latest/how-to/cache.html)과 마찬가지로, pytest나 Hypothesis 중 하나를 상세(verbose) 모드로 실행할 때만 pytest 헤더에 프로파일 정보를 추가하도록 합니다([issue #2155](https://github.com/HypothesisWorks/hypothesis/issues/2155)).

### 4.42.7 - 2019-11-02

이 패치는 [`multiple()`](reference/api.md#hypothesis.stateful.multiple "hypothesis.stateful.multiple")을 반환할 때 상태 기반 단계 출력이 단계의 결과를 여러 변수로 펼치게 합니다([issue #2139](https://github.com/HypothesisWorks/hypothesis/issues/2139)). 이 버그를 보고하고 수정해 주신 Joseph Weston님께 감사드립니다!

### 4.42.6 - 2019-11-02

이 릴리스는 유니코드 문자 정보 캐시 파일이 생성되었지만 이후의 테스트 실행에서 전혀 사용되지 않아 테스트가 필요 이상으로 느리게 실행되던 버그([issue #2166](https://github.com/HypothesisWorks/hypothesis/issues/2166))를 수정합니다.

이 버그를 수정해 주신 Robert Knight님께 감사드립니다!

### 4.42.5 - 2019-11-01

이 패치는 일부 내부 문서를 바로잡습니다. 사용자에게 보이는 변경은 없습니다.

### 4.42.4 - 2019-11-01

이 릴리스는 [`@settings`](reference/api.md#hypothesis.settings "hypothesis.settings") 다음, [`@given`](reference/api.md#hypothesis.given "hypothesis.given") 이전에 적용된 데코레이터가 무시되던 버그([issue #2160](https://github.com/HypothesisWorks/hypothesis/issues/2160))를 수정합니다.

이 버그를 수정해 주신 Tom Milligan님께 감사드립니다!

### 4.42.3 - 2019-10-30

이 릴리스는 Hypothesis의 코드 서식을 [black](https://pypi.org/project/black/)의 새 버전에 맞게 업데이트하며, 사용자에게 보이는 영향은 전혀 없습니다.

### 4.42.2 - 2019-10-30

이 릴리스는 실제로 `max_leaves`가 지정한 값보다 낮은 것처럼 취급되던 [`recursive()`](reference/strategies.md#hypothesis.strategies.recursive "hypothesis.strategies.recursive")의 버그를 수정합니다. 구체적으로는 그 값보다 작은 가장 큰 2의 거듭제곱으로 제한되었습니다. 이제 올바르게 처리됩니다.

### 4.42.1 - 2019-10-30

Python 3.8의 새로운 [`typing.SupportsIndex`](../python/library/typing.md#typing.SupportsIndex "(in Python v3.15)") 타입(자세한 내용은 [**PEP 357**](https://peps.python.org/pep-0357/) 참고)이 이제 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")에서 지원됩니다.

패치를 제공해 주신 Grigorios Giannakopoulos님께 감사드립니다!

### 4.42.0 - 2019-10-27

이 릴리스는 가치가 의심스럽거나 입증되지 않은 여러 휴리스틱을 제거하여 Hypothesis의 내부 데이터 생성 로직을 크게 단순화합니다.

이 변경의 결과는 테스트마다 크게 다를 것입니다. 대부분의 테스트 스위트에서 데이터 생성이 훨씬 빨라지고 메모리 사용량이 줄어들 것입니다. 생성된 데이터의 “품질”은 각 테스트 스위트에 따라 높아지거나 낮아질 수 있습니다.

이 릴리스의 결과로 코드에서 버그를 찾는 Hypothesis의 능력에 큰 회귀가 보인다면 이슈를 등록하여 알려 주세요.

이 릴리스는 목표 지향 속성 기반 테스트의 탐색 알고리즘을 기존 방식보다 더 생산적일 가능성이 높은 것으로 변경하므로, 새로운 [목표 지향 속성 기반 테스트](reference/api.md#targeted) 기능의 사용자는 데이터 생성에서 *개선*을 볼 가능성이 꽤 높습니다.

### 4.41.3 - 2019-10-21

이 패치는 내부 구현을 [mypy](https://pypi.org/project/mypy/) 0.740이 계속 이해할 수 있도록 하기 위한 것입니다. 사용자에게 보이는 변경은 없습니다.

### 4.41.2 - 2019-10-17

이 패치는 FIPS-140의 적용을 받는 사용자를 더 잘 지원하기 위해 일부 내부 해시를 SHA384로 변경합니다. 사용자에게 보이는 API 변경은 없습니다.

이 기여를 해 주신 Paul Kehrer님께 감사드립니다!

### 4.41.1 - 2019-10-16

이 릴리스는 이벤트가 올바르게 집계되도록 repr을 단순화하여, [`RuleBasedStateMachine`](reference/api.md#hypothesis.stateful.RuleBasedStateMachine "hypothesis.stateful.RuleBasedStateMachine")을 사용하는 테스트에서 `--hypothesis-show-statistics`를 훨씬 더 유용하게 만듭니다.

### 4.41.0 - 2019-10-16

이 릴리스는 [`fixed_dictionaries()`](reference/strategies.md#hypothesis.strategies.fixed_dictionaries "hypothesis.strategies.fixed_dictionaries") 전략이 `optional` 키를 지원하도록 업그레이드합니다([issue #1913](https://github.com/HypothesisWorks/hypothesis/issues/1913)).

### 4.40.2 - 2019-10-16

이 릴리스는 Hypothesis 테스트 스위트의 개선을 지원하기 위해 사소한 내부 변경을 일부 합니다. 사용자에게 보이는 영향은 없을 것입니다.

### 4.40.1 - 2019-10-14

이 릴리스는 테스트 함수의 매개변수가 목(mock) 객체인지 Hypothesis가 확인하는 방식을 변경합니다. 눈에 띄는 영향은 없을 것이지만, 특히 목 객체가 첫 번째 인수로 전달되는 테스트 함수에서 성능이 약간 개선될 수 있습니다.

### 4.40.0 - 2019-10-09

이 릴리스는 예제 데이터베이스 로직이 `@pytest.mark.parametrize(...)`의 인수에 따라 실패 예제를 구분하지 않던 버그를 수정합니다. 이는 이론적으로 흔한 실패가 드문 실패를 덮어쓰면 데이터 손실을 일으킬 수 있었고, 실제로는 동시성이 매우 높은 워크로드(예: 16코어에서 300가지로 매개변수화한 경우)에서 가끔 파일 접근 충돌을 일으켰습니다.

내부적인 이유로, 이에 따라 지원하는 [pytest](https://pypi.org/project/pytest/)의 최소 버전도 4.3으로 올라갑니다.

Hacktoberfest 패치를 제공해 주신 Peter C Kroon님께 감사드립니다!

### 4.39.3 - 2019-10-09

이 패치는 [`emails()`](reference/strategies.md#hypothesis.strategies.emails "hypothesis.strategies.emails"), [`functions()`](reference/strategies.md#hypothesis.strategies.functions "hypothesis.strategies.functions"), [`integers()`](reference/strategies.md#hypothesis.strategies.integers "hypothesis.strategies.integers"), [`iterables()`](reference/strategies.md#hypothesis.strategies.iterables "hypothesis.strategies.iterables"), [`slices()`](reference/strategies.md#hypothesis.strategies.slices "hypothesis.strategies.slices") 전략과 `.filter()` 메서드의 타입 힌트를 개선합니다.

런타임 변경은 없지만, 테스트에 [mypy](https://pypi.org/project/mypy/)나 비슷한 타입 검사기를 사용한다면 결과가 조금 더 정밀해질 것입니다.

### 4.39.2 - 2019-10-09

이 패치는 [`just()`](reference/strategies.md#hypothesis.strategies.just "hypothesis.strategies.just")나 [`booleans()`](reference/strategies.md#hypothesis.strategies.booleans "hypothesis.strategies.booleans") 전략의 [`sets()`](reference/strategies.md#hypothesis.strategies.sets "hypothesis.strategies.sets") 같은 고유 컬렉션의 성능을 개선합니다. 다만 이미 꽤 좋았으므로 큰 차이를 느끼지는 못할 것입니다!

### 4.39.1 - 2019-10-09

[`fixed_dictionaries()`](reference/strategies.md#hypothesis.strategies.fixed_dictionaries "hypothesis.strategies.fixed_dictionaries")에 전달된 딕셔너리의 값이 전략이 아니면, Hypothesis는 이제 어떤 값인지 알려 줍니다.

### 4.39.0 - 2019-10-07

이 릴리스는 지정된 shape의 배열에 대한 [기본 인덱스](https://numpy.org/doc/stable/user/basics.indexing.html)를 생성하는 [`basic_indices()`](reference/strategies.md#hypothesis.extra.numpy.basic_indices "hypothesis.extra.numpy.basic_indices") 전략을 추가합니다([issue #1930](https://github.com/HypothesisWorks/hypothesis/issues/1930)).

이 전략은 정수, [`slice`](../python/builtins/functions.md#slice "(in Python v3.15)") 객체, `...`(Ellipsis), [`numpy:numpy.newaxis`](https://numpy.org/doc/stable/reference/generated/numpy.newaxis.html)가 섞인 튜플을 생성합니다. 이를 지정된 shape의 배열을 인덱싱하는 데 사용하면 스칼라나 배열의 메모리 공유 뷰가 만들어집니다. 인덱스 튜플은 배열 shape보다 길거나 짧을 수 있으며, 차원 수가 또 다른 뷰를 만들 수도 있다는 점에 유의하세요!

놀라울 정도로 미묘한 이 전략을 함께 만들어 주신 Lampros Mountrakis, Ryan Soklaski, Zac Hatfield-Dodds님께 감사드립니다!

### 4.38.3 - 2019-10-04

이 패치는 저장할 것이 생길 때까지 `.hypothesis` 디렉터리의 생성을 미룹니다. 즉 이 디렉터리는 Hypothesis를 단순히 설치했을 때가 아니라 사용할 때 나타납니다.

Hacktoberfest 패치를 제공해 주신 Peter C Kroon님께 감사드립니다!

### 4.38.2 - 2019-10-02

이 패치는 [attrs](https://pypi.org/project/attrs/)에 대한 의존성을 `>=19.2.0`으로 올립니다. 하지만 Hypothesis에 사용자에게 보이는 변경은 없습니다.

### 4.38.1 - 2019-10-01

이는 이전 Python을 지원하기 위해 사용하는 일부 내부 호환성 심(shim)을 무시하도록 [mypy](https://pypi.org/project/mypy/) 0.730에 알려 주는, 주석만 변경한 패치입니다.

### 4.38.0 - 2019-10-01

이 릴리스는 [목표 지향 속성 기반 테스트](reference/api.md#targeted)를 구현하는 [`hypothesis.target()`](reference/api.md#hypothesis.target "hypothesis.target") 함수를 추가합니다([issue #1779](https://github.com/HypothesisWorks/hypothesis/issues/1779)).

테스트 함수에서 [`target()`](reference/api.md#hypothesis.target "hypothesis.target")을 호출하면 Hypothesis가 언덕 오르기(hill-climbing) 방식으로 버그를 탐색할 수 있습니다. 부하율이나 큐의 길이 같은 적절한 지표를 계산할 수 있다면, 휴리스틱, 예제 다양성, 중복 제거 로직이 아무리 좋더라도 안내 없는 생성으로는 나오기 매우 어려운 입력의 버그를 찾는 데 도움이 될 수 있습니다. 게다가 이런 기능들은 목표 지향 PBT에서도 함께 동작합니다!

### 4.37.0 - 2019-09-28

이 릴리스는 비대화형 컨텍스트에서 전략의 `.example()` 메서드를 사용하면 경고를 내보냅니다.

성능, 최소 예제, 실패 재현, 또는 단순히 테스트할 입력의 다양성 중 무엇을 중시하든, 테스트를 작성할 때는 [`given()`](reference/api.md#hypothesis.given "hypothesis.given")이 훨씬 더 나은 선택입니다!

### 4.36.2 - 2019-09-20

이 패치는 호환되지 않는 내부 세부 사항이 있는 Python 3.5.0에서 [attrs](https://pypi.org/project/attrs/) 패키지에 대한 [`typing`](../python/library/typing.md#module-typing "(in Python v3.15)") 기반 추론의 일부를 비활성화합니다([issue #2095](https://github.com/HypothesisWorks/hypothesis/issues/2095)).

### 4.36.1 - 2019-09-17

이 패치는 `Union[int, str]`이나 `List[bool]` 같은 제네릭 타입의 어트리뷰트에 대해 Hypothesis가 전략을 추론하지 못하던 [attrs](https://pypi.org/project/attrs/) 클래스 전략 추론의 버그를 수정합니다([issue #2091](https://github.com/HypothesisWorks/hypothesis/issues/2091)).

버그 보고와 이 패치를 제공해 주신 Jonathan Gayvallet님께 감사드립니다!

### 4.36.0 - 2019-09-09

이 패치는 [`byte_string_dtypes()`](reference/strategies.md#hypothesis.extra.numpy.byte_string_dtypes "hypothesis.extra.numpy.byte_string_dtypes")와 [`unicode_string_dtypes()`](reference/strategies.md#hypothesis.extra.numpy.unicode_string_dtypes "hypothesis.extra.numpy.unicode_string_dtypes")에서 0인 `min_len`이나 `max_len`을 사용 중단합니다. 하한은 이제 1입니다.

Numpy는 이러한 dtype에서 길이 0을 배열 생성 시 데이터로부터 선택되는 미정 크기를 나타내는 데 사용합니다. 그러나 [`arrays()`](reference/strategies.md#hypothesis.extra.numpy.arrays "hypothesis.extra.numpy.arrays") 전략은 배열을 채우기 전에 생성하므로 문자열이 1바이트로 잘렸습니다.

### 4.35.1 - 2019-09-09

이 패치는 [`lists()`](reference/strategies.md#hypothesis.strategies.lists "hypothesis.strategies.lists") 같은 컬렉션 전략에 잘못된 크기 인수를 전달했을 때의 메시지를 개선합니다.

### 4.35.0 - 2019-09-04

이 릴리스는 인수 유효성 검사를 강화하고, 문자열이나 정규식 대신 `@declare`를 사용하는 터미널과 함께 쓸 수 있도록 `explicit` 인수를 추가하여 [`from_lark()`](reference/strategies.md#hypothesis.extra.lark.from_lark "hypothesis.extra.lark.from_lark") 전략을 개선합니다.

이 기능은 [hypothesmith](https://pypi.org/project/hypothesmith/) 패키지로 생성할 수 있는 Python 코드의 들여쓰기 및 내어쓰기 토큰 같은 요소를 처리하는 데 필요합니다.

### 4.34.0 - 2019-08-23

[`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type") 전략은 이제 직접 인스턴스화할 수 없는 추상 타입의 서브클래스를 찾아볼 수 있습니다.

이는 [hypothesmith](https://pypi.org/project/hypothesmith/)가 [libCST](https://pypi.org/project/libcst/)를 지원하는 데 매우 유용합니다.

### 4.33.1 - 2019-08-21

이 패치는 PyPy 5.10(Python 2.7)에 호환되지 않는 버전의 Numpy가 설치되어 있을 때 발생하는 비정상 종료를 우회합니다.

아직 Python 2를 사용하고 있다면 가능한 한 빨리 Python 3으로 업그레이드하세요. Python 2는 올해 말에 지원이 종료됩니다.

### 4.33.0 - 2019-08-20

이 릴리스는 [`domains()`](reference/strategies.md#hypothesis.provisional.domains "hypothesis.provisional.domains") 전략과, 이를 사용하는 [`urls()`](reference/strategies.md#hypothesis.provisional.urls "hypothesis.provisional.urls") 및 [`emails()`](reference/strategies.md#hypothesis.strategies.emails "hypothesis.strategies.emails") 전략을 개선합니다. 이 전략들은 이제 IANA의 전체 최상위 도메인 목록을 사용하며 [**RFC 1035**](https://datatracker.ietf.org/doc/html/rfc1035.html)에 맞게 올바릅니다.

이 전략들을 사용하면서 통과하던 테스트가 이제 실패할 수 있습니다.

이 개선을 제공해 주신 [TechDragon](https://github.com/techdragon)님께 감사드립니다.

### 4.32.3 - 2019-08-05

이 패치는 런타임과 문서에서 여러 `settings` 관련 객체의 repr을 정리하고, `phases=None`이 `phases=tuple(Phase)`처럼 취급되던 문서화되지 않은 경계 사례를 사용 중단합니다.

*또한* [lark 0.7.2](https://pypi.org/project/lark-parser/) 이상에서의 [`from_lark()`](reference/strategies.md#hypothesis.extra.lark.from_lark "hypothesis.extra.lark.from_lark")를 수정합니다.

### 4.32.2 - 2019-07-30

이 패치는 [mypy](https://pypi.org/project/mypy/) 0.720을 위해 일부 내부 주석을 업데이트합니다. 사용자에게 보이는 영향은 없습니다.

### 4.32.1 - 2019-07-29

이 릴리스는 축소기가 진행 상황을 내부적으로 표현하는 방식을 변경합니다. 크게 생성된 테스트 케이스에서는 메모리 사용량이 크게 줄고 축소가 빨라질 수도 있습니다. 작게 생성된 테스트 케이스는 축소가 약간 느려질 수 있지만 크게 눈에 띄지는 않을 것입니다.

### 4.32.0 - 2019-07-28

이 릴리스는 배열 요소로 정확하게 표현할 수 없는 `elements` 전략에 대해 [`arrays()`](reference/strategies.md#hypothesis.extra.numpy.arrays "hypothesis.extra.numpy.arrays")를 더 엄격하게 만듭니다.

실제로는 [`floats()`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats")에 각각 `width=16`이나 `width=32` 인수를 전달하지 않고 `float16`이나 `float32` dtype을 사용하고 있었다면 새로운 경고가 표시됩니다.

이전 동작은 조용한 값 잘림으로 이어질 수 있었고, 그 결과 일부 요소가 명시적으로 제외된 경계와 같아질 수 있었습니다([issue #1899](https://github.com/HypothesisWorks/hypothesis/issues/1899)).

### 4.31.1 - 2019-07-28

이 패치는 FIPS-140의 적용을 받는 사용자를 더 잘 지원하기 위해 내부의 MD5 사용을 SHA 해시로 변경합니다. 사용자에게 보이는 변경이나 API 변경은 없습니다.

이 패치를 제공해 주신 Alex Gaynor님께 감사드립니다.

### 4.31.0 - 2019-07-24

이 릴리스는 `PrintSettings.INFER`로 설정하는 옵션을 제거하여 [`print_blob`](reference/api.md#hypothesis.settings.print_blob "hypothesis.settings.print_blob") 설정의 로직을 단순화합니다. 그 결과 `print_blob` 설정은 이제 하나의 불리언 값을 받으며, `PrintSettings`의 사용은 사용 중단되었습니다.

### 4.28.2 - 2019-07-14

이 패치는 마크업을 명확하게 하고 상호 참조를 추가하여 여러 Hypothesis 전략의 독스트링을 개선합니다. 런타임 변경은 없습니다.

SciPy 2019 스프린트에서 기여해 주신 Elizabeth Williams님과 Serah Njambi Rono님께 감사드립니다!

### 4.28.1 - 2019-07-12

이 패치는 전략이 아닌 `alphabet`이 전달되었을 때의 [`text()`](reference/strategies.md#hypothesis.strategies.text "hypothesis.strategies.text") 전략 동작을 개선합니다. 이 값은 이제 [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from")의 시퀀스가 아니라 [`characters()`](reference/strategies.md#hypothesis.strategies.characters "hypothesis.strategies.characters")의 `include_characters`로 해석되며, 이로써 예제의 분포와 축소 동작이 표준화됩니다.

대신 `lists(sampled_from(alphabet)).map("".map)`을 사용하면 이전 동작을 얻을 수 있습니다.

### 4.28.0 - 2019-07-11

이 릴리스는 `find()`를 사용 중단합니다. 예제 *하나*를 원한다면 `.example()` 메서드가 더 나은 대안이며, 드물게 *최소* 예제를 원한다면 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")에서 얻을 수 있습니다.

[`@given`](reference/api.md#hypothesis.given "hypothesis.given")은 최근 몇 년 동안 기능과 성능 모두에서 `find()`를 꾸준히 앞질러 왔습니다. 둘 다 유지 관리하고 테스트할 자원이 없으므로 하나에만 집중하는 편이 낫다고 생각합니다.

### 4.27.0 - 2019-07-08

이 릴리스는 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")이 생성할 데이터를 더 정확하게 나타내도록 `.example()` 메서드의 구현을 리팩터링합니다.

그 결과 빈 전략 `s`(예: [`nothing()`](reference/strategies.md#hypothesis.strategies.nothing "hypothesis.strategies.nothing"))에 대해 `s.example()`을 호출하면 이제 기존의 `NoExamples` 예외 대신 `Unsatisfiable`이 발생합니다.

### 4.26.4 - 2019-07-07

이 패치는 Python 3.8이 최상위 [`collections`](../python/library/collections.md#module-collections "(in Python v3.15)") 네임스페이스에서 추상 기본 클래스를 제거하더라도 Pandas 확장이 계속 동작하도록 합니다. 이로써 Python 3.7의 관련 경고도 수정되지만, 그 밖의 동작 차이는 없으며 아무것도 할 필요가 없습니다.

### 4.26.3 - 2019-07-05

이 릴리스는 Hypothesis가 서로 다른 예제를 생성하려고 시도하는 방식을 더 효율적으로 변경하여 [issue #2027](https://github.com/HypothesisWorks/hypothesis/issues/2027)을 수정합니다.

이로 인해 데이터 분포가 약간 달라질 수 있고 생성 성능이 전반적으로 개선되겠지만, 그 외에 사용자에게 미치는 영향은 미미할 것입니다.

### 4.26.2 - 2019-07-04

이 릴리스는 [issue #1864](https://github.com/HypothesisWorks/hypothesis/issues/1864)를 수정합니다. 일부 단순한 테스트가 여러 번 실행되면서 실행할 때마다 점점 느려져 매우 느리게 수행되던 문제입니다. 이제 이 문제를 겪지 않고 더 합리적인 실행 횟수 후에 중단됩니다.

정확히 이 문제를 겪고 있는 것이 아니라면 이 릴리스의 영향은 없을 것입니다. 하지만 현재 매우 느린 특정 종류의 사용자 정의 생성기는 조금 빨라지거나 상태 검사 실패를 일으키기 시작할 수 있습니다.

### 4.26.1 - 2019-07-04

이 릴리스는 지정된 shape의 배열을 선택하기 위한 [고급 인덱싱](http://www.pythonlikeyoumeanit.com/Module3_IntroducingNumpy/AdvancedIndexing.html#Integer-Array-Indexing)에 사용할 수 있는 Numpy 배열의 튜플을 생성하는 [`integer_array_indices()`](reference/strategies.md#hypothesis.extra.numpy.integer_array_indices "hypothesis.extra.numpy.integer_array_indices") 전략을 추가합니다.

### 4.26.0 - 2019-07-04

이 릴리스는 [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from") 전략에서 요소를 추출하는 고유 컬렉션의 추출 성능을 크게 개선합니다.

부수 효과로, 이전에는 조용히 지나갔을 오류 조건을 감지합니다. 서로 다른 요소를 갖는 컬렉션의 `min_size` 인수가 표본으로 삼는 요소의 수보다 크면 이제 오류가 발생합니다.

### 4.25.1 - 2019-07-03

이 릴리스는 테스트에만 사용되던, 더 이상 쓰이지 않는 내부 기능을 일부 제거합니다. 사용자에게 보이는 영향은 없을 것입니다.

### 4.25.0 - 2019-07-03

이 릴리스는 처음부터 비공개 구현 세부 사항으로 취급했어야 할 `buffer_size` 설정을 사용 중단하고 비활성화합니다. 이 설정 인수를 그냥 삭제할 것을 권장합니다.

### 4.24.6 - 2019-06-26

이 패치는 짧은 달을 필터링이 아니라 구성 단계에서 올바르게 처리하여 [`datetimes()`](reference/strategies.md#hypothesis.strategies.datetimes "hypothesis.strategies.datetimes")를 더 효율적으로 만듭니다.

### 4.24.5 - 2019-06-23

이 패치는 예를 들어 전략의 `.map(...)` 메서드를 사용했는데 매핑된 함수가 예외를 발생시켰을 때 보이는 트레이스백을 단순화하여 개발 경험을 개선합니다.

새로운 예외가 발생할 수 없으며, 기존 예외도 트레이스백 외에는 아무것도 바뀌지 않습니다. 내부 구현의 특정 부분에서 제어 흐름에 예외 대신 if 문을 사용할 뿐입니다!

### 4.24.4 - 2019-06-21

이 패치는 PyPI의 [typing](https://pypi.org/project/typing/) 모듈 백포트 3.7.4 버전에서 호환성 계층이 깨지던 [issue #2014](https://github.com/HypothesisWorks/hypothesis/issues/2014)를 수정합니다.

이 이슈는 Python 2에만 영향을 줍니다. Hypothesis는 다른 많은 패키지와 마찬가지로 [2020-01-01에 Python 2 지원을 중단하며](https://python3statement.github.io), 이미 Python 3에서만 사용할 수 있는 기능이 여러 개 있음을 다시 한번 알려 드립니다.

### 4.24.3 - 2019-06-07

이 패치는 Python 3.8 beta1에서의 내부 래퍼 구현을 개선합니다(알파 버전에서는 깨지지만, 알파는 원래 안정적이라고 보장되지 않습니다). 다른 버전에서는 변경이 전혀 없습니다.

패치를 제공해 주신 Daniel Hahler님과, 이를 가능하게 한 [bpo-37032](https://bugs.python.org/issue37032) 작업을 해 주신 Victor Stinner님께 감사드립니다.

### 4.24.2 - 2019-06-06

`hypothesis.extra.django.models`에 있는 함수의 사용 중단 메시지는 이제 사용 위치를 더 쉽게 찾을 수 있도록 사용 중단된 함수의 이름을 명시합니다. 이 기여를 해 주신 Kristian Glass님께 감사드립니다!

### 4.24.1 - 2019-06-04

이 패치는 [`@st.composite`](reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite") 함수에 키워드 전용 인수가 전달되었을 때 잘못 발생하던 버그인 [issue #1999](https://github.com/HypothesisWorks/hypothesis/issues/1999)를 수정합니다.

훌륭한 버그 보고를 해 주신 Jim Nicholls님께 감사드립니다.

### 4.24.0 - 2019-05-29

이 릴리스는 `GenericStateMachine`을 사용 중단하고 [`RuleBasedStateMachine`](reference/api.md#hypothesis.stateful.RuleBasedStateMachine "hypothesis.stateful.RuleBasedStateMachine")으로 대체합니다. 규칙 기반 상태 기반 테스트는 특히 축소 중에 훨씬 더 빠릅니다.

사용 사례가 정말로 규칙 기반 상태 기반 테스트에 맞지 않는다면, [`data()`](reference/strategies.md#hypothesis.strategies.data "hypothesis.strategies.data")를 사용하여 특정한 제어 흐름을 구동하는 사용자 정의 테스트 함수를 작성할 것을 권장합니다.

### 4.23.9 - 2019-05-28

이 패치는 파일 권한과 관련된 매우 드문 예제 데이터베이스 문제를 수정합니다.

데이터베이스에 실패 예제가 있는 상태로 Windows에서 [pytest-xdist](https://pypi.org/project/pytest-xdist/)를 사용하여 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")과 `pytest.mark.parametrize`를 모두 사용하는 테스트를 실행하면, 파일을 읽으려는 두 시도가 겹칠 수 있었고 `FileNotFound`는 잡았지만 다른 `OSError`는 잡지 못했습니다.

### 4.23.8 - 2019-05-26

이 패치에는 내부 엔진의 사소한 정리가 포함되어 있습니다. 사용자에게 보이는 영향은 없습니다.

### 4.23.7 - 2019-05-26

이 패치는 테스트 함수 시그니처가 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")의 인수와 호환되지 않을 때, 특히 [`@settings()`](reference/api.md#hypothesis.settings "hypothesis.settings") 데코레이터도 함께 사용된 경우의 일부 오류 메시지를 명확하게 합니다([issue #1978](https://github.com/HypothesisWorks/hypothesis/issues/1978)).

### 4.23.6 - 2019-05-19

이 릴리스는 dict와 set의 리터럴 및 컴프리헨션을 일관되게 사용하기 위해 코드 스타일에 [pyupgrade](https://pypi.org/project/pyupgrade/) 수정 도구를 추가합니다.

### 4.23.5 - 2019-05-16

이 릴리스는 코어 엔진의 작은 부분을 약간 단순화합니다. 사용자에게 보이는 변경은 없습니다.

### 4.23.4 - 2019-05-09

[`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type") 독스트링의 사소한 서식 문제를 수정합니다.

### 4.23.3 - 2019-05-09

지정된 타입을 “제외한 모든 것”에 대한 값을 추출하는 방법을 설명하는 레시피를 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")의 독스트링에 추가합니다. 이 레시피는 입력 타입 유효성 검사를 수행하는 테스트를 작성할 때 특히 유용합니다.

### 4.23.2 - 2019-05-08

이 패치는 [autoflake](https://pypi.org/project/autoflake/)를 사용하여 무의미한 `pass` 문을 일부 제거합니다. 이는 워크플로를 개선하지만 사용자에게 보이는 영향은 없습니다.

### 4.23.1 - 2019-05-08

이 패치는 Python 2에서 [`from_type(xrange)`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")의 OverflowError를 수정합니다.

`start`와 `stop` 값뿐 아니라 `stop - start`도 C long에 들어가야 한다는 사실이 밝혀졌습니다. 이제 32비트 플랫폼에서도 이를 처리하지만, 별도의 자금 지원이 없다면 2019년 이후에는 Python2가 지원되지 않는다는 점을 다시 한번 알려 드립니다.

### 4.23.0 - 2019-05-08

이 릴리스는 길이가 `size`인 시퀀스의 슬라이스를 생성하는 [`slices()`](reference/strategies.md#hypothesis.strategies.slices "hypothesis.strategies.slices") 전략을 구현합니다.

PyCon 2019 스프린트에서 이 패치를 작성해 주신 Daniel J. West님께 감사드립니다!

### 4.22.3 - 2019-05-07

이 패치는 *오로지* 더 정밀한 타입 힌트를 지원하기 위해 [`DataObject`](reference/strategies.md#hypothesis.strategies.DataObject "hypothesis.strategies.DataObject")를 공개합니다. 이 타입의 객체는 [`data()`](reference/strategies.md#hypothesis.strategies.data "hypothesis.strategies.data")가 제공하며, 테스트 코드 중간중간에 전략에서 예제를 추출하는 데 사용할 수 있습니다.

### 4.22.2 - 2019-05-07

이 패치는 테스트에서 내부 오류를 일으키던, [`array_dtypes()`](reference/strategies.md#hypothesis.extra.numpy.array_dtypes "hypothesis.extra.numpy.array_dtypes")의 매우 드문 [issue #1798](https://github.com/HypothesisWorks/hypothesis/issues/1798)을 수정합니다.

### 4.22.1 - 2019-05-07

이 패치는 [`from_type(range)`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")의 드문 버그를 수정합니다.

PyCon 2019 스프린트에서 이 버그를 수정해 주신 Zebulun Arendsee님께 감사드립니다.

### 4.22.0 - 2019-05-07

[`lists`](reference/strategies.md#hypothesis.strategies.lists "hypothesis.strategies.lists")의 `unique_by` 인수는 이제 콜러블의 튜플을 받으며, 생성된 리스트의 모든 요소는 튜플의 각 콜러블에 대해 고유합니다([issue #1916](https://github.com/HypothesisWorks/hypothesis/issues/1916)).

PyCon 2019 스프린트에서 이 기능을 제공해 주신 Marco Sirabella님께 감사드립니다!

### 4.21.1 - 2019-05-06

이 패치는 [`one_of()`](reference/strategies.md#hypothesis.strategies.one_of "hypothesis.strategies.one_of")의 내부 구현을 정리합니다. 이 전략의 예제 분포가 약간 달라질 수 있지만 공개 API에는 변경이 없습니다.

PyCon 2019 스프린트에서 이 패치를 작성해 주신 Marco Sirabella님께 감사드립니다!

### 4.21.0 - 2019-05-05

[`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type") 전략은 이제 [`slice`](../python/builtins/functions.md#slice "(in Python v3.15)") 객체를 지원합니다.

[PyCon 2019 멘토링 스프린트](https://us.pycon.org/2019/hatchery/mentoredsprints/)에서 이 기능을 작성해 주신 Charlie El. Awbery님께 감사드립니다.

### 4.20.0 - 2019-05-05

이 릴리스는 `min_side`를 바탕으로 `max_side`의, `min_dims`를 바탕으로 `max_dims`의 적절한 기본값을 선택하도록 [`array_shapes()`](reference/strategies.md#hypothesis.extra.numpy.array_shapes "hypothesis.extra.numpy.array_shapes") 전략을 개선합니다. 다른 잘못된 인수 조합과 마찬가지로, Numpy가 지원하지 않는 32보다 큰 차원에 대해서는 명시적 오류가 발생합니다.

[PyCon 2019 멘토링 스프린트](https://us.pycon.org/2019/hatchery/mentoredsprints/)에서 이 기능을 작성해 주신 Jenny Rouleau님께 감사드립니다.

### 4.19.0 - 2019-05-05

[`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type") 전략은 이제 [`range`](../python/builtins/stdtypes.md#range "(in Python v3.15)") 객체(Python 2에서는 `xrange`)를 지원합니다.

[PyCon 2019 멘토링 스프린트](https://us.pycon.org/2019/hatchery/mentoredsprints/)에서 이 기능을 작성해 주신 Katrina Durance님께 감사드립니다.

### 4.18.3 - 2019-04-30

이 릴리스는 일부 특이한 테스트에서 내부 오류를 일으킬 수 있던, 테스트 케이스 변이기(mutator)의 매우 드문 경계 사례를 수정합니다.

### 4.18.2 - 2019-04-30

이 패치는 위치 전용 인수를 지원하기 위해 코드 객체의 표현을 변경한 Python 3.8 알파와 Hypothesis를 호환되게 합니다. 다만 Hypothesis는 그런 함수를 [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")의 인수나 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")의 입력 등으로 (아직) 지원하지 않는다는 점에 유의하세요.

이 버그를 찾아내고 수정해 주신 Paul Ganssle님께 감사드립니다.

### 4.18.1 - 2019-04-29

이 패치는 [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from") 전략에서 요소를 추출할 때 [`sets()`](reference/strategies.md#hypothesis.strategies.sets "hypothesis.strategies.sets") 같은 고유 컬렉션의 성능을 개선합니다([issue #1115](https://github.com/HypothesisWorks/hypothesis/issues/1115)).

### 4.18.0 - 2019-04-24

이 릴리스는 콜백에 사용할 ‘실제’ 함수를 흉내 내는 데 쓸 수 있는 [`functions()`](reference/strategies.md#hypothesis.strategies.functions "hypothesis.strategies.functions") 전략을 추가합니다.

### 4.17.2 - 2019-04-19

이 릴리스는 상태 기반 규칙 선택이 원래의 독립적인 구현 대신 [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from")과 새로운 장치를 공유하도록 리팩터링합니다.

### 4.17.1 - 2019-04-16

이 패치는 서로 다른 버그를 여러 개 보고할 수 있도록 Hypothesis가 첫 번째 버그를 발견한 뒤 예제를 몇 개 더 시도하게 합니다. [issue #847](https://github.com/HypothesisWorks/hypothesis/issues/847)에 설명된 휴리스틱은 각 버그를 가능한 한 빨리 드러내면서도 성과 없는 탐색에 시간을 낭비하지 않도록 합니다.

### 4.17.0 - 2019-04-16

이 릴리스는 제공된 shape과 [브로드캐스트 호환되는](https://www.pythonlikeyoumeanit.com/Module3_IntroducingNumpy/Broadcasting.html#Rules-of-Broadcasting) 배열 shape을 생성하는 [`broadcastable_shapes()`](reference/strategies.md#hypothesis.extra.numpy.broadcastable_shapes "hypothesis.extra.numpy.broadcastable_shapes") 전략을 추가합니다.

### 4.16.0 - 2019-04-12

이 릴리스는 [`register_type_strategy()`](reference/strategies.md#hypothesis.strategies.register_type_strategy "hypothesis.strategies.register_type_strategy")를 [`typing.NewType`](../python/library/typing.md#typing.NewType "(in Python v3.15)") 인스턴스와 함께 사용할 수 있게 합니다. 이는 예를 들어 `UserId = NewType('UserId', int)` 타입이 있을 때 [`from_type(UserId)`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")에 양의 정수만 제공하는 데 유용할 수 있습니다.

패치를 제안하고 작성해 주신 PJCampi님께 감사드립니다!

### 4.15.0 - 2019-04-09

이 릴리스는 [`deadline`](reference/api.md#hypothesis.settings.deadline "hypothesis.settings.deadline") 설정으로 [`timedelta`](../python/library/datetime.md#datetime.timedelta "(in Python v3.15)")를 전달하는 것을 지원하므로, 숫자의 단위가 밀리초라는 점을 더 이상 기억할 필요가 없습니다([issue #1900](https://github.com/HypothesisWorks/hypothesis/issues/1900)).

이 변경을 제공해 주신 Damon Francisco님께 감사드립니다!

### 4.14.7 - 2019-04-09

이 패치는 `hypothesis.extra.dateutil`의 타입 어노테이션을 [mypy](https://pypi.org/project/mypy/) 0.700과 호환되게 합니다.

### 4.14.6 - 2019-04-07

이 릴리스는 요소가 세 개 이하이고 모든 요소가 필터에 의해 거부될 때 [`sampled_from(...).filter(...)`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from")가 가끔 내부 단언 실패를 일으키던, [Hypothesis 4.14.3](#v4-14-3)에서 도입된 버그를 수정합니다.

### 4.14.5 - 2019-04-05

이 패치는 대부분의 요소를 거부하는 [`sampled_from(...).filter(...)`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from") 전략에 대한 이전의 효율성 개선을 일반화하여, `sampled_from(...).filter(...).filter(...)`와 더 긴 필터 연쇄에도 적용합니다.

### 4.14.4 - 2019-04-05

이 릴리스는 [`random_module()`](reference/strategies.md#hypothesis.strategies.random_module "hypothesis.strategies.random_module")이 `random` 모듈의 이전 상태를 올바르게 복원하지 못하던 버그를 수정합니다.

난수 상태가 대신 임시 결정적 상태로 복원되고 있었으며, 이 때문에 의도치 않게 이후의 테스트가 여러 테스트 실행에서 같은 난수 값을 보게 되었습니다.

### 4.14.3 - 2019-04-03

이 패치는 필터가 대부분의 요소를 거부할 때 [`sampled_from(...).filter(...)`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from")를 훨씬 더 효율적으로 만드는 내부 특수 처리를 추가합니다([issue #1885](https://github.com/HypothesisWorks/hypothesis/issues/1885)).

### 4.14.2 - 2019-03-31

이 패치는 [`s.flatmap(f)`](reference/strategies.md#hypothesis.strategies.SearchStrategy.flatmap "hypothesis.strategies.SearchStrategy.flatmap")의 함수 `f`가 전략을 반환하지 않을 때의 오류 메시지를 개선합니다.

이 변경을 제공해 주신 Kai Chen님께 감사드립니다!

### 4.14.1 - 2019-03-30

이 릴리스는 이전에 쓸모없었던 축소 종류의 우선순위를 다른 것들이 고정점에 도달할 때까지 낮추도록 하여, Hypothesis가 축소 중에 실행할 연산을 선택하는 방식을 수정합니다.

이는 축소기가 거의 끝나 가는 상황에서 막바지에 유용한 축소 하나마다 쓸모없는 축소를 많이 시도하느라 마지막 작은 변경을 끝내는 데 매우 오래 걸리는 특정 병적인 경우를 피하게 합니다. 또한 대부분의 테스트에서 축소 성능이 그보다는 작은 폭(아마도 약 30% 이하)으로 개선될 것입니다.

### 4.14.0 - 2019-03-19

이 릴리스는 [**2019-03-18에 지원이 종료된**](https://peps.python.org/pep-0429/) Python 3.4에서 Hypothesis를 설치하지 못하게 차단합니다.

이는 하위 유지 관리자 외에는 관심을 가질 만한 내용이 아닙니다. 영향을 받는다면 가능한 한 빨리 안전한 버전의 Python으로 옮기거나, 최소한 상용 지원을 알아보세요.

### 4.13.0 - 2019-03-19

이 릴리스는 [`floats(min_value=inf, exclude_min=True)`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats")나 [`floats(max_value=-inf, exclude_max=True)`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats")를 호출하는 것을 명시적 오류로 처리합니다. 생성할 수 있는 값이 없기 때문입니다([issue #1859](https://github.com/HypothesisWorks/hypothesis/issues/1859)).

[`floats(min_value=0.0, max_value=-0.0)`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats")는 이제 사용 중단되었습니다. `0. == -0.`이므로 값으로 비교하면 둘 중 어느 것이든 생성할 수 있지만, 부동소수점 수의 순서를 위반하는 것은 원하지도 필요하지도 않은 특수한 경우입니다.

### 4.12.1 - 2019-03-18

이 릴리스는 정보를 더 압축된 표현으로 저장하고 처음 필요할 때만 지연하여 풀어냄으로써, Hypothesis가 큰 테스트 케이스를 표현하는 데 사용하는 메모리의 양을 크게 줄일 것입니다.

### 4.12.0 - 2019-03-18

이 업데이트는 다중 버그 보고를 비활성화하고 최소 예제가 가장 작은 버그만 발생시키는 데 사용할 수 있는 [`report_multiple_bugs`](reference/api.md#hypothesis.settings.report_multiple_bugs "hypothesis.settings.report_multiple_bugs") 설정을 추가합니다. 이는 디버거나 인트로스펙션을 통해 트레이스백에 주석을 다는 도구를 사용할 때 가끔 유용합니다.

### 4.11.7 - 2019-03-18

이 변경은 코어 엔진의 내부 기록 관리를 아주 조금 개선합니다. 사용자에게 보이는 변경은 없습니다.

### 4.11.6 - 2019-03-15

이 릴리스는 메모리 사용량을 줄이고 바라건대 성능을 개선하기 위해 Hypothesis의 내부 축소 동작을 일부 변경합니다.

### 4.11.5 - 2019-03-13

이 릴리스는 Hypothesis가 디버그 보고를 내부적으로 처리하는 방식에 마이크로 최적화를 추가합니다. 축소하기 어려운 테스트에서는 성능이 약간 개선될 수 있지만, 대부분의 일반적인 시나리오에서는 눈에 띄지 않을 것입니다.

### 4.11.4 - 2019-03-13

이 릴리스는 더 이상 필요하지 않지만 여전히 핫 패스에서 상당한 양의 계산과 할당을 수행하던 중복 코드를 일부 제거합니다. 이로써 대부분의 테스트, 특히 테스트 케이스가 큰 테스트의 속도가 어느 정도 개선될 것입니다.

### 4.11.3 - 2019-03-13

이 릴리스는 Hypothesis가 테스트 케이스를 캐싱하는 방식에 마이크로 최적화를 추가합니다. 큰 테스트 케이스에서는 속도와 메모리 사용량이 약간 개선되겠지만, 대부분의 일반적인 시나리오에서는 눈에 띄지 않을 것입니다.

### 4.11.2 - 2019-03-13

이 릴리스는 더 이상 어디에서도 사용되지 않는 필드를 채우던 내부 코드를 일부 제거합니다. 성능과 속도가 어느 정도 개선될 것이며, 그 밖에 사용자에게 보이는 영향은 없을 것입니다.

### 4.11.1 - 2019-03-13

이는 [isort](https://pypi.org/project/isort/)의 새 버전으로 가능해진, 서식만 변경한 패치입니다.

### 4.11.0 - 2019-03-12

이 릴리스는 빈 시퀀스에 대한 [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from")을 사용 중단합니다. 이는 [`nothing()`](reference/strategies.md#hypothesis.strategies.nothing "hypothesis.strategies.nothing")을 반환하는데, 직접 사용하면 명확한 오류가 나지만… 다른 전략과 결합하면 그냥 사라져 버립니다.

예상보다 적게 생성하면서도 아무 말이 없는 테스트는 버그를 찾기 위해 테스트에 의존하는 모든 사람에게 심각한 문제이며, 이 경우에는 편의성보다 신뢰성이 더 중요하다고 생각합니다.

### 4.10.0 - 2019-03-11

이 릴리스는 실행 사이에 테스트의 동작이 바뀌는 것을 알아차려 불안정한(flaky) 테스트를 감지하는 Hypothesis의 능력을 개선합니다. 특히 데이터 생성이 외부 상태(예: 외부의 무작위성 소스)에 의존하는 많은 새로운 경우를 알아차리고, 이를 더 빨리 더 안정적으로 불안정한 것으로 표시합니다.

이 기능의 바탕은 Hypothesis가 테스트 케이스 이력을 저장하는 방식을 상당 부분 재설계한 것이므로, 이에 더해 메모리 사용량도 상당히 줄어들 것입니다.

### 4.9.0 - 2019-03-09

이 릴리스는 NumPy의 순차 함수(예: [`numpy:numpy.sum()`](https://numpy.org/doc/stable/reference/generated/numpy.sum.html))의 `axis` 인수에 전달할 수 있는 축 인덱스의 튜플을 생성하는 [`valid_tuple_axes()`](reference/strategies.md#hypothesis.extra.numpy.valid_tuple_axes "hypothesis.extra.numpy.valid_tuple_axes") 전략을 추가합니다.

이 전략을 제공해 주신 Ryan Soklaski님께 감사드립니다.

### 4.8.0 - 2019-03-06

이 릴리스는 [`hypothesis.settings`](reference/api.md#hypothesis.settings "hypothesis.settings")의 유효성 검사를 크게 강화합니다. [`max_examples`](reference/api.md#hypothesis.settings.max_examples "hypothesis.settings.max_examples"), `buffer_size`, [`stateful_step_count`](reference/api.md#hypothesis.settings.stateful_step_count "hypothesis.settings.stateful_step_count")는 양의 정수여야 하고, [`deadline`](reference/api.md#hypothesis.settings.deadline "hypothesis.settings.deadline")은 양수나 `None`이어야 하며, [`derandomize`](reference/api.md#hypothesis.settings.derandomize "hypothesis.settings.derandomize")는 `True`나 `False`여야 합니다.

늘 그렇듯이, 이는 기존 오류를 더 도움이 되는 오류로 바꾸고 새로운 유효성 검사는 사용 중단 경고로 시작합니다.

### 4.7.19 - 2019-03-04

이 릴리스는 축소기에서 수행하는 특정 계산에 마이크로 최적화를 일부 적용합니다. 이는 특히 축소기가 작은 변경을 많이 하는 큰 테스트 케이스의 속도를 높일 것입니다. 할당량도 줄어들지만, 대부분은 어차피 즉시 버려졌을 가비지이므로 그로 인한 효과를 따로 느끼기는 어려울 것입니다.

### 4.7.18 - 2019-03-03

이 패치는 shape과 dtype이 상수인 [`arrays()`](reference/strategies.md#hypothesis.extra.numpy.arrays "hypothesis.extra.numpy.arrays")에서 오버헤드를 일부 제거합니다. 그에 따른 성능 개선은 크지 않지만 작은 배열에서는 의미가 있습니다.

### 4.7.17 - 2019-03-01

이 릴리스는 Hypothesis의 내부 테스트 케이스 표현에 마이크로 최적화를 일부 적용합니다. 이로써 깊게 중첩된 테스트 케이스가 생성과 축소 중에 할당하는 양이 줄어들어 속도가 약간 빨라질 것입니다.

### 4.7.16 - 2019-02-28

이는 Hypothesis가 축소 중에 특정 연산을 실행하는 순서를 변경합니다. 이로써 메모리 사용량이 크게 줄고 큰 예제의 축소가 빨라질 것입니다.

### 4.7.15 - 2019-02-28

이 릴리스는 Hypothesis가 생성된 테스트 케이스의 여러 어트리뷰트를 지연하여 계산할 수 있게 합니다. 이로써 특히 큰 테스트 케이스에서 메모리 사용량이 크게 줄고 성능이 어느 정도 개선될 것입니다.

### 4.7.14 - 2019-02-28

이 릴리스는 테스트 케이스의 일부를 재정렬할 때 축소기가 시도하는 연산의 수를 줄입니다. 일부 상황에서 축소 속도가 크게 빨라질 것입니다. 최종 테스트 케이스가 달라질 *수도* 있고 그 경우 보통 조금 더 나쁜 것이 되겠지만, 제거된 연산은 대개 쓸모없는 것이었으므로 일반적으로 최종 결과에 큰 영향은 없을 것입니다.

### 4.7.13 - 2019-02-27

이 릴리스는 Hypothesis가 축소 중에 테스트 케이스 안의 예제를 재정렬하는 방식을 변경합니다. 이로써 축소가 상당히 빨라질 것입니다.

### 4.7.12 - 2019-02-27

이 릴리스는 테스트 케이스의 일부를 최소 버전으로 바꾸는 작업을 한 번에 하나씩이 아니라 일괄로 할 수 있게 하여, 축소기의 해당 능력을 약간 개선합니다. 이 방식이 효과적인 곳에서는 축소기 성능이 어느 정도 개선될 것입니다.

### 4.7.11 - 2019-02-25

이 릴리스는 축소 중에 수행하는 일반적인 연산에 마이크로 최적화를 일부 적용합니다. 이제 특히 테스트 함수가 비교적 빠른 큰 예제에서 축소가 약간 빨라질 것입니다.

### 4.7.10 - 2019-02-25

이 릴리스는 테스트 케이스를 표현하는 Hypothesis API에 대한 순수한 내부 리팩터링입니다. 사용자에게 보이는 영향은 없을 것입니다.

### 4.7.9 - 2019-02-24

이 릴리스는 특정 축소 패스가 진전을 이루지 못할 때 더 효율적으로 동작하도록 변경합니다.

### 4.7.8 - 2019-02-23

이 패치는 사용되지 않는 코드를 일부 제거하여 내부 구현을 조금 더 이해하기 쉽게 만듭니다. 사용자에게 보이는 영향은 없습니다.

### 4.7.7 - 2019-02-23

이 릴리스는 테스트 케이스의 일부를 재정렬할 때 축소기가 시도하는 연산의 수를 줄입니다. 일부 상황에서 축소 속도가 크게 빨라질 것입니다. 최종 테스트 케이스가 달라질 *수도* 있고 그 경우 보통 조금 더 나쁜 것이 되겠지만, 제거된 연산은 대개 쓸모없는 것이었으므로 일반적으로 최종 결과에 큰 영향은 없을 것입니다.

### 4.7.6 - 2019-02-23

이 패치는 축소기에서 사용되지 않는 코드를 일부 제거합니다. 사용자에게 보이는 변경은 없습니다.

### 4.7.5 - 2019-02-23

이 릴리스는 특정 축소 패스를 *적응형*으로 변경합니다. 즉 성공적으로 진전을 이루고 있는 경우 이제 훨씬 더 빠르게 진행할 수 있습니다.

### 4.7.4 - 2019-02-22

이는 문서만 변경한 패치로, [lark-parser](https://pypi.org/project/lark-parser/)가 0.x 버전으로 활발히 개발 중이므로 업스트림 패키지를 따라가기 위해 필요한 경우 `hypothesis[lark]` API가 마이너 릴리스에서 깨질 수 있다는 점을 알립니다.

### 4.7.3 - 2019-02-22

이는 Hypothesis가 더 이상 (설치되어 있더라도) 여러 테스트 프레임워크를 기본으로 임포트하지 않도록 변경하며, 이로써 최초의 `import hypothesis` 호출이 빨라집니다.

### 4.7.2 - 2019-02-22

이 릴리스는 비용이 큰 일부 구조 정보를 즉시가 아니라 필요할 때 계산하도록 Hypothesis의 내부 테스트 케이스 표현을 변경합니다. 이로써 메모리 사용량이 상당히 줄고 생성도 다소 빨라질 수 있습니다.

### 4.7.1 - 2019-02-21

이 릴리스는 이전에 실행한 테스트 케이스의 내부 표현을 리팩터링합니다. 그 결과로 눈에 띄는 주된 점은 Hypothesis가 메모리를 다소 덜 쓰게 된다는 것입니다.

### 4.7.0 - 2019-02-21

이 패치는 [`array_shapes()`](reference/strategies.md#hypothesis.extra.numpy.array_shapes "hypothesis.extra.numpy.array_shapes")가 변의 길이가 0이거나 심지어 차원이 0인 shape을 생성할 수 있게 하지만, 최솟값의 기본값은 여전히 1입니다. 이런 shape은 드물고 다소 이상하게 동작하지만, 바로 그 이유 때문에 테스트하는 것이 특히 중요합니다!

관련된 버그 수정으로, [`arrays()`](reference/strategies.md#hypothesis.extra.numpy.arrays "hypothesis.extra.numpy.arrays")는 이제 `dtype=object`와 이터러블 요소를 위한 전략으로 0차원 배열을 생성하는 것을 지원합니다. 이전에는 배열 요소가 생성된 이터러블의 첫 번째 항목으로 잘못 설정되었습니다.

Numpy 지원을 계속 개선해 주시는 Ryan Turner님께 감사드립니다.

### 4.6.1 - 2019-02-19

이 릴리스는 Hypothesis 내부의 사소한 마이크로 최적화로, 메모리 사용량이 크게 줄어들 것입니다.

### 4.6.0 - 2019-02-18

이 릴리스는 `shape=()`인 배열을 요청했을 때 Numpy 확장의 [`arrays()`](reference/strategies.md#hypothesis.extra.numpy.arrays "hypothesis.extra.numpy.arrays")가 보이던 일관되지 않은 동작을 일부 변경합니다. [`arrays()`](reference/strategies.md#hypothesis.extra.numpy.arrays "hypothesis.extra.numpy.arrays")는 이제 항상 Numpy [`ndarray`](https://numpy.org/doc/stable/reference/generated/numpy.ndarray.html)를 반환하며, 배열은 항상 요청한 dtype을 갖습니다.

이 변경을 제공해 주신 Ryan Turner님께 감사드립니다.

### 4.5.12 - 2019-02-18

이 릴리스는 내부 주석의 사소한 오타를 수정합니다. 사용자에게 보이는 변경은 없습니다.

### 4.5.11 - 2019-02-15

이 릴리스는 [`random_module()`](reference/strategies.md#hypothesis.strategies.random_module "hypothesis.strategies.random_module")이 더 이상 테스트 본문에 영향을 주지 못하게 하던, [3.59.1](#v3-59-1)에서 도입된 버그인 [issue #1813](https://github.com/HypothesisWorks/hypothesis/issues/1813)을 수정합니다. Hypothesis는 random 모듈에 시드를 설정한다고 했지만 실제로 테스트는 항상 시드 0으로 실행되었습니다.

### 4.5.10 - 2019-02-14

이 패치는 [`emails()`](reference/strategies.md#hypothesis.strategies.emails "hypothesis.strategies.emails")의 최대 길이에 있던 off-by-one 오류를 수정합니다. [pull request #1812](https://github.com/HypothesisWorks/hypothesis/pull/1812)를 제공해 주신 Krzysztof Jurewicz님께 감사드립니다.

### 4.5.9 - 2019-02-14

이 패치는 축소기에서 사용되지 않는 코드를 일부 제거합니다. 사용자에게 보이는 변경은 없습니다.

### 4.5.8 - 2019-02-12

이 릴리스는 축소 중에 가끔 발생할 수 있던 Hypothesis 내부의 `IndexError`를 수정합니다.

### 4.5.7 - 2019-02-11

이 릴리스는 축소기가 서로 다른 종류의 축소 연산을 번갈아 수행하도록 수정합니다. 예를 들어 삭제만 모두 시도한 다음 값 낮추기만 모두 시도하는 대신, 데이터 삭제와 스칼라 값 낮추기를 오가며 수행합니다.

이로 인해 일반적인 경우에는 다소 느려질 수 있지만, 이전에 축소하기 어려웠던 많은 예제가 훨씬 빨라진다는 큰 장점이 있습니다. 축소기가 축소 대상에 효과 없는 변경을 시도하다 멈추는 경향이 사라지고, 대신 이를 더 효과적인 다른 연산과 번갈아 수행하기 때문입니다.

### 4.5.6 - 2019-02-11

이 릴리스는 [`hypothesis.extra.lark.from_lark()`](reference/strategies.md#hypothesis.extra.lark.from_lark "hypothesis.extra.lark.from_lark")의 구현에 여러 내부 변경을 합니다. 주로 리팩터링을 의도한 것이지만, 큰 문자열을 생성할 때의 성능과 어쩌면 축소 품질이 조금 개선될 수 있습니다.

### 4.5.5 - 2019-02-10

이 패치는 [issue #1798](https://github.com/HypothesisWorks/hypothesis/issues/1798)이 발생했을 때 설명 메모를 출력합니다. Numpy의 오류 메시지가 너무 간결하여 문제의 위치를 찾기 어렵기 때문입니다.

### 4.5.4 - 2019-02-08

Python 2에서 `long` 정수는 [`arrays()`](reference/strategies.md#hypothesis.extra.numpy.arrays "hypothesis.extra.numpy.arrays")의 shape 인수에 허용되지 않습니다. 이를 수정해 주신 Ryan Turner님께 감사드립니다.

### 4.5.3 - 2019-02-08

이 릴리스는 적절한 시점에 Hypothesis가 테스트에 실행 중단을 지시하는 방식을 명확하게 하기 위해 작은 내부 리팩터링을 합니다. 사용자에게 보이는 변경은 없습니다.

### 4.5.2 - 2019-02-06

이 릴리스는 축소기의 모든 내부 연산이 무작위 순서로 실행되도록 표준화합니다.

이로 인해 느낄 수 있는 주된 효과는 축소기가 추가 진전을 이루기 전에 오랫동안 멈춰 있는 일이 훨씬 줄어드는 것입니다. 일부 경우에는 축소가 더 느려지겠지만, 평균적으로는 더 빨라질 것입니다.

### 4.5.1 - 2019-02-05

이 패치는 일부 독스트링을 업데이트하지만 런타임 변경은 없습니다.

### 4.5.0 - 2019-02-03

이 릴리스는 [`floats()`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats")에 `exclude_min`과 `exclude_max` 인수를 추가하여, [개구간이나 반개구간](https://en.wikipedia.org/wiki/Interval_(mathematics))에서 값을 쉽게 생성할 수 있게 합니다([issue #1622](https://github.com/HypothesisWorks/hypothesis/issues/1622)).

### 4.4.6 - 2019-02-03

이 패치는 [`re.IGNORECASE`](../python/library/re.md#re.IGNORECASE "(in Python v3.15)") 플래그를 사용하면 [`from_regex()`](reference/strategies.md#hypothesis.strategies.from_regex "hypothesis.strategies.from_regex")가 내부 오류를 낼 수 있던 버그를 수정합니다([issue #1786](https://github.com/HypothesisWorks/hypothesis/issues/1786)).

### 4.4.5 - 2019-02-02

이 릴리스는 Hypothesis가 과정의 후반부에 실행하던 두 개의 축소 패스를 제거합니다. 이들은 테스트 함수가 느릴 때 비용이 매우 컸고, 유용한 일을 전혀 하지 못하는 경우가 많았습니다.

대부분의 실패하는 테스트에서 축소가 빨라질 것입니다. 이 릴리스의 결과로 예제 품질의 회귀가 보인다면 알려 주세요.

### 4.4.4 - 2019-02-02

이 릴리스는 Hypothesis가 축소 중에 데이터를 삭제하는 방식을 수정합니다. 주로 매우 큰 예제에서 눈에 띌 것이며, 이런 예제는 이제 더 빠르게 축소됩니다.

축소기는 이제 이전에는 할 수 없던 삭제도 일부 수행할 수 있지만, 크게 눈에 띄지는 않을 것입니다.

### 4.4.3 - 2019-01-25

이 릴리스는 `ResourceWarning`을 일으키던 열린 파일 누수를 수정합니다.

### 4.4.2 - 2019-01-24

이 릴리스는 테스트 케이스의 실행 결과를 캐싱하는 Hypothesis의 내부 방식을 변경합니다. 그 결과 특히 큰 테스트 케이스를 축소할 때 메모리를 훨씬 덜 쓰게 될 것입니다.

새 캐싱 전략과 기존 캐싱 전략 중 어느 쪽이 더 잘 맞았는지에 따라 일부 테스트가 느려지거나 빨라질 수 있지만, 어느 방향이든 속도 변화는 미미할 것입니다.

### 4.4.1 - 2019-01-24

이 패치는 부동소수점 수의 축소를 다루는 일부 내부 휴리스틱을 더 엄격하게 하여, 이제 더 적은 상황에서 실행됩니다.

이로 인한 차이를 크게 느낄 가능성은 꽤 낮지만, 만약 느낀다면 축소가 약간 빨라지거나 약간 더 나쁜 결과가 나오는 것일 가능성이 높습니다.

### 4.4.0 - 2019-01-24

이 릴리스는 Django 폼에 대한 자동 테스트를 가능하게 하는 [`from_form()`](reference/strategies.md#hypothesis.extra.django.from_form "hypothesis.extra.django.from_form") 함수를 추가합니다. ([issue #35](https://github.com/HypothesisWorks/hypothesis/issues/35))

가장 오래된 미해결 이슈를 해결한 이 기능을 제공해 주신 Paul Stiverson님께 감사드립니다!

### 4.3.0 - 2019-01-24

이 릴리스는 `HealthCheck.hung_test`를 사용 중단하고, 5분 넘게 실행된 테스트에 대한 관련 런타임 검사를 비활성화합니다. 이제 독립적으로 조정할 수 있는 `deadline`과 `max_examples` 설정을 적용하므로 그런 검사는 불필요합니다.

### 4.2.0 - 2019-01-23

이 릴리스는 문맥 자유 문법과 일치하는 문자열을 생성하는 데 사용할 수 있는 새로운 모듈 `hypothesis.extra.lark`를 추가합니다.

이 초기 버전에서는 새로운 [`hypothesis.extra.lark.from_lark()`](reference/strategies.md#hypothesis.extra.lark.from_lark "hypothesis.extra.lark.from_lark") 함수를 통해 [lark-parser](https://pypi.org/project/lark-parser/) EBNF 문법만 지원합니다.

### 4.1.2 - 2019-01-23

이 패치는 인수가 유효한데도 [`complex_numbers()`](reference/strategies.md#hypothesis.strategies.complex_numbers "hypothesis.strategies.complex_numbers")에서 `InvalidArgument` 오류가 발생할 수 있던 매우 드문 오버플로 버그([issue #1748](https://github.com/HypothesisWorks/hypothesis/issues/1748))를 수정합니다.

### 4.1.1 - 2019-01-23

이 릴리스는 내부 코드 구성과 문서를 일부 개선하며 동작에는 영향을 주지 않습니다.

### 4.1.0 - 2019-01-22

이 릴리스는 [`register_random()`](reference/strategies.md#hypothesis.register_random "hypothesis.register_random")을 추가합니다. 이 함수는 테스트 케이스가 결정적이도록 `random.Random` 인스턴스나 호환되는 객체를 등록하여 Hypothesis가 시드를 설정하고 재설정하게 합니다.

가능하면 여전히 [`randoms()`](reference/strategies.md#hypothesis.strategies.randoms "hypothesis.strategies.randoms")에서 얻은 `random.Random` 인스턴스를 명시적으로 전달하는 것을 권장하지만, Hypothesis가 관리하도록 프레임워크 전역 상태를 등록하는 편이 불안정한 테스트보다는 낫습니다!

### 4.0.2 - 2019-01-22

이 패치는 범위가 매우 넓은 경계가 있는 [`integers()`](reference/strategies.md#hypothesis.strategies.integers "hypothesis.strategies.integers")가 거의 항상 매우 큰 수를 생성하던 [issue #1387](https://github.com/HypothesisWorks/hypothesis/issues/1387)을 수정합니다. 이제는 보통 경계가 없는 [`integers()`](reference/strategies.md#hypothesis.strategies.integers "hypothesis.strategies.integers")와 같은 조정된 분포를 사용합니다.

### 4.0.1 - 2019-01-16

이 릴리스는 축소기가 초기 정규화 연산 중 일부를 시도하는 순서를 무작위화합니다. 생성된 예제가 매우 크지 않다면 그 결과로 큰 차이를 느끼기는 어렵습니다. 예제가 매우 큰 경우에는 축소 성능이 다소 개선될 수 있습니다.

### 4.0.0 - 2019-01-14

Hypothesis의 다음 메이저 버전에 오신 것을 환영합니다!

새 기능은 마이너 버전에서 릴리스하므로 여기에는 새 기능이 없습니다. 대신 4.0은 사용 중단된 기능(다수는 이미 아무 동작도 하지 않도록 바뀐 상태)을 제거하고 여러 경고를 오류로 바꿀 기회입니다.

Hypothesis 3.x의 마지막 버전을 *Hypothesis 사용 중단 경고 없이* (또는 비공개 API를 사용하지 않고) 실행하고 있었다면 이번 업그레이드는 매우 지루할 것입니다. **사실 아무것도 바뀌지 않습니다.** [사용 중단 정책](compatibility.md#deprecation-policy)에 따라 최근 6개월 이내(2018-07-05 이후)에 추가된 경고는 오류로 전환하지 않았습니다.

#### 제거된 항목

- `hypothesis.extra.datetime`이 제거되었으며, 핵심 날짜 및 시간 전략으로 대체되었습니다.
- `hypothesis.extra.fakefactory`가 제거되었으며, Hypothesis 전략의 전반적인 확장과 서드파티 생태계로 대체되었습니다.
- SQLite 예제 데이터베이스 백엔드가 제거되었습니다.

#### 설정

- 이제 [`deadline`](reference/api.md#hypothesis.settings.deadline "hypothesis.settings.deadline")은 기본(테스트 케이스당 200밀리초) 데드라인을 초과했을 때 경고만 내보내는 대신 기본적으로 강제됩니다.
- `database_file` 설정이 제거되었습니다. [`database`](reference/api.md#hypothesis.settings.database "hypothesis.settings.database")를 사용하세요.
- `perform_health_check` 설정이 제거되었습니다. [`suppress_health_check`](reference/api.md#hypothesis.settings.suppress_health_check "hypothesis.settings.suppress_health_check")를 사용하세요.
- `max_shrinks` 설정이 제거되었습니다. 축소를 비활성화하려면 [`phases`](reference/api.md#hypothesis.settings.phases "hypothesis.settings.phases")를 사용하세요.
- `min_satisfying_examples`, `max_iterations`, `strict`, `timeout`, `use_coverage` 설정이 사용자가 구성할 수 있는 대체 수단 없이 제거되었습니다.

#### 전략

- 이제 컬렉션 전략에는 `elements` 인수가 필수입니다.
- `average_size` 인수는 아무 동작도 하지 않았으며, 제거되었습니다.
- 날짜 및 시간 전략은 이제 경계로 `min_value`와 `max_value`만 받습니다.
- [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")는 이제 빌드할 대상을 첫 번째 위치 인수로 전달해야 합니다.
- [`text()`](reference/strategies.md#hypothesis.strategies.text "hypothesis.strategies.text")의 알파벳 유효성 검사는 경고가 아니라 오류를 발생시키며, [`characters()`](reference/strategies.md#hypothesis.strategies.characters "hypothesis.strategies.characters")의 범주 유효성 검사도 마찬가지입니다.
- `choices()` 전략이 제거되었습니다. 대신 [`data()`](reference/strategies.md#hypothesis.strategies.data "hypothesis.strategies.data")를 [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from")과 함께 사용할 수 있으므로, `choice(elements)`는 `data.draw(sampled_from(elements))`가 됩니다.
- `streaming()` 전략이 제거되었습니다. 대신 [`data()`](reference/strategies.md#hypothesis.strategies.data "hypothesis.strategies.data")를 사용하고 스트림을 순회하는 부분을 `data.draw()` 호출로 바꿀 수 있습니다.
- [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from")과 [`permutations()`](reference/strategies.md#hypothesis.strategies.permutations "hypothesis.strategies.permutations")는 시퀀스가 아닌 컬렉션을 전달받으면 경고 대신 오류를 발생시킵니다.

#### 기타

- 테스트 함수에 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")을 여러 번 적용하는 것은 매우 비효율적이었으며, 이제는 오류이기도 합니다.
- 다른 전략이나 테스트 함수 안에서 전략의 `.example()` 메서드(대화형 탐색용)를 사용하는 것은 항상 데이터 생성을 약화시키고 축소를 망가뜨렸으며, 이제는 이것도 오류입니다.
- `database_file` 설정이 제거되었으므로 `HYPOTHESIS_DATABASE_FILE` 환경 변수는 더 이상 지원되지 않습니다.
- `HYPOTHESIS_VERBOSITY_LEVEL` 환경 변수는 더 이상 지원되지 않습니다. 대신 `--hypothesis-verbosity` pytest 인수를 사용하거나, 설정 프로필 시스템으로 직접 설정 코드를 작성하여 대체할 수 있습니다.
- 이제 [`@seed`](reference/api.md#hypothesis.seed "hypothesis.seed") 또는 [`derandomize=True`](reference/api.md#hypothesis.settings.derandomize "hypothesis.settings.derandomize")를 사용하면 결과가 실제로 재현 가능하도록 [`database=None`](reference/api.md#hypothesis.settings.database "hypothesis.settings.database")이 강제됩니다. [`database`](reference/api.md#hypothesis.settings.database "hypothesis.settings.database")가 `None`이 *아닌* 경우에는 `HypothesisWarning`도 내보냅니다.
- 사용되지 않는 예외 타입이 `hypothesis.errors`에서 제거되었습니다. 구체적으로는 `AbnormalExit`, `BadData`, `BadTemplateDraw`, `DefinitelyNoSuchExample`, `Timeout`, `WrongFormat`입니다.

## Hypothesis 3.x

### 3.88.3 - 2019-01-11

이 릴리스는 축소기가 과정 후반에 실행되는 “비상” 단계에서 특정 연산을 시도하는 순서를 변경합니다. 새로운 순서는 축소기가 진전을 이루지 못하는 긴 정체를 더 잘 피할 것이므로, 축소하기 어려운 테스트 케이스가 있다면 도움이 될 수 있습니다. 그러나 대다수의 사용 사례에서는 차이를 느끼지 못할 것입니다.

### 3.88.2 - 2019-01-11

핵심 Hypothesis 엔진에서 일부 로직을 별도의 클래스와 파일로 추출하는 순수 리팩터링 릴리스입니다. 사용자에게 보이는 영향은 없어야 합니다.

### 3.88.1 - 2019-01-11

이 패치는 문서의 일부 마크업을 수정합니다.

### 3.88.0 - 2019-01-10

규칙 기반 상태 머신의 규칙이 대상 Bundle에 여러 결과를 한 번에 보내거나 아무 결과도 보내지 않을 수 있게 하는 [`hypothesis.stateful.multiple()`](reference/api.md#hypothesis.stateful.multiple "hypothesis.stateful.multiple")을 도입합니다.

### 3.87.0 - 2019-01-10

이 릴리스에는 Hypothesis for Django 확장의 대규모 정리가 포함되어 있습니다:

- `hypothesis.extra.django.models.models()`는 사용 중단되었으며 [`hypothesis.extra.django.from_model()`](reference/strategies.md#hypothesis.extra.django.from_model "hypothesis.extra.django.from_model")로 대체됩니다.
- `hypothesis.extra.django.models.add_default_field_mapping()`은 사용 중단되었으며 [`hypothesis.extra.django.register_field_strategy()`](reference/strategies.md#hypothesis.extra.django.register_field_strategy "hypothesis.extra.django.register_field_strategy")로 대체됩니다.
- [`from_model()`](reference/strategies.md#hypothesis.extra.django.from_model "hypothesis.extra.django.from_model")은 [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")와 마찬가지로 `infer`를 전달하지 않는 한 null 허용 필드나 기본값이 있는 필드의 전략을 추론하지 않습니다. `models.models()`는 항상은 아니지만 대체로 추론했으며, 추론을 비활성화하려면 특별한 `default_value` 마커 객체가 필요했습니다.

### 3.86.9 - 2019-01-09

이 릴리스는 Hypothesis 내부 표현의 테스트 케이스가 언제 유효한 테스트 케이스로 이어질 수 있는지에 관한 일부 내부 로직을 개선합니다. 상황에 따라 축소 속도가 크게 빨라질 수 있습니다. 이제 특정 축소 패스가 일부 상황에서 테스트 케이스에 관한 정보를 더 적게 이용할 수 있어 최종 결과의 품질에 사소한 부정적 영향이 있을 수 있지만, 이것이 문제가 되는 경우는 드물 것입니다.

### 3.86.8 - 2019-01-09

이 릴리스에는 사용자에게 보이는 변경은 없지만 URL이 HTTPS를 사용하도록 업데이트합니다.

### 3.86.7 - 2019-01-08

URL을 위한 새로운 잠정 전략 덕분에 Hypothesis는 이제 [`URLField`](https://docs.djangoproject.com/en/stable/ref/models/fields/#django.db.models.URLField)가 있는 Django 모델의 값을 자동으로 생성할 수 있습니다([issue #1388](https://github.com/HypothesisWorks/hypothesis/issues/1388)).

### 3.86.6 - 2019-01-07

이 릴리스는 일부 내부 코드를 별도의 파일로 추출하는 순수 리팩터링입니다. 사용자에게 보이는 영향은 없어야 합니다.

### 3.86.5 - 2019-01-06

문서만 변경하는 패치로, 일부 오타를 수정하고 사용 중단된 기능의 하이퍼링크 몇 개를 제거합니다.

### 3.86.4 - 2019-01-04

이 릴리스는 축소기가 데이터 삭제를 시도하는 순서를 변경합니다. 크고 느린 테스트에서는 축소 성능이 크게 개선될 수 있습니다.

### 3.86.3 - 2019-01-04

이 릴리스는 Hypothesis가 생성 과정에서 내부적으로 사용하는 예외를 억제하는 사용자 예외가 발생했을 때, 축소 중 일부 지점에서 Hypothesis 내부 오류가 발생할 수 있던 버그를 수정합니다.

이 문제를 일으키는 것으로 알려진 두 가지 경로는 다음과 같습니다:

- 상태 기반 테스트의 teardown 함수에서 발생한 오류.
- `data.draw` 호출을 감싼 finally 블록에서 발생한 오류.

이제 이러한 경우가 올바르게 처리됩니다.

### 3.86.2 - 2019-01-04

이 패치는 깨진 하이퍼링크를 수정하는 문서 전용 변경입니다.

### 3.86.1 - 2019-01-04

이 패치는 Python 2에서 [`integers()`](reference/strategies.md#hypothesis.strategies.integers "hypothesis.strategies.integers")가 항상 `long` 값을 반환하던 [issue #1732](https://github.com/HypothesisWorks/hypothesis/issues/1732)를 수정합니다.

### 3.86.0 - 2019-01-03

이 릴리스는 `allow_infinity=False`인 [`floats()`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats")가 무한대를 절대 생성하지 않도록 보장합니다. 이전에는 한쪽 경계도 함께 제공된 일부 경우에 무한대가 생성될 수 있었습니다.

명백히 모순되는 `min_value=inf, allow_infinity=False`는 이제 InvalidArgumentError를 발생시키며, `max_value`를 사용한 반대의 경우도 마찬가지입니다. 다른 제약 조건을 위반하지 않고 `inf`를 생성하려면 여전히 [`just(inf)`](reference/strategies.md#hypothesis.strategies.just "hypothesis.strategies.just")를 사용할 수 있습니다.

### 3.85.3 - 2019-01-02

모두 새해 복 많이 받으세요! 이 릴리스에는 사용자에게 보이는 변경은 없지만 저작권 헤더에 2019년을 포함하도록 업데이트합니다.

### 3.85.2 - 2018-12-31

이 릴리스는 축소기의 동작 방식을 조금 변경합니다. 특히 크고 축소하기 어려운 예제에서 축소 속도가 다소 개선될 수 있지만, 대부분의 사용자는 큰 차이를 느끼지 못할 것입니다.

### 3.85.1 - 2018-12-30

이 패치는 람다 정의 앞에 유니코드 문자가 있는 줄이 내부 예외를 일으키던 [issue #1700](https://github.com/HypothesisWorks/hypothesis/issues/1700)을 수정합니다.

### 3.85.0 - 2018-12-29

[`hypothesis.stateful.consumes()`](reference/api.md#hypothesis.stateful.consumes "hypothesis.stateful.consumes") 함수를 도입합니다. 상태 기반 테스트에서 규칙을 정의할 때 이 함수를 사용하여, 값을 소비할 번들, 즉 규칙에서 사용한 후 값을 제거할 번들을 표시할 수 있습니다. 이 기능은 [issue #136](https://github.com/HypothesisWorks/hypothesis/issues/136)에서 제안되었습니다.

오래 기다려 온 이 기능에 대해 Jochen Müller님께 감사드립니다.

### 3.84.6 - 2018-12-28

이 패치는 Hypothesis 자체의 커버리지 테스트 문제([issue #1718](https://github.com/HypothesisWorks/hypothesis/issues/1718))를 수정하기 위해 내부를 조금 변경합니다.

사용자에게 보이는 변경은 없습니다.

### 3.84.5 - 2018-12-21

이 패치는 비공개 이름이 더 이상 탭 완성 목록에 나타나지 않도록 `hypothesis.strategies` 모듈을 리팩터링합니다. 이전에는 이를 위해 `__all__`에 의존했지만, 모든 편집기가 이를 존중하지는 않습니다.

### 3.84.4 - 2018-12-21

새로운 사용 중단에 대해 사용 중단 날짜가 자동으로 기록되도록 하는 후속 패치입니다. 사용자에게 보이는 영향은 없습니다.

### 3.84.3 - 2018-12-20

이 패치는 최근 사용 중단된 훅 인터페이스를 피하도록 Hypothesis pytest 플러그인을 업데이트합니다. 사용자에게 보이는 변경은 없습니다.

### 3.84.2 - 2018-12-19

이 패치는 한쪽 경계만 있는 [`integers()`](reference/strategies.md#hypothesis.strategies.integers "hypothesis.strategies.integers")의 내부를 수정합니다. 이 전략의 값은 이제 항상 경계가 아니라 0을 향해 축소되며, 훨씬 더 효율적으로 축소될 것입니다. Python 2에서는 경계를 제공하면 `long` 정수가 잘못 제외되었으나 이제 생성될 수 있습니다.

### 3.84.1 - 2018-12-18

이 패치는 기능이 언제 사용 중단되었는지에 관한 정보를 추가하지만, 내부적으로만 기록되며 사용자에게 보이는 영향은 없습니다.

### 3.84.0 - 2018-12-18

이 릴리스는 상태 기반 테스트의 백엔드를 `find()`에서 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")을 사용하도록 변경합니다([issue #1300](https://github.com/HypothesisWorks/hypothesis/issues/1300)). 상태 기반 테스트를 만드는 방법은 바뀌지 않지만, 다른 Hypothesis 테스트와 더 비슷하게 실행됩니다.

[`@reproduce_failure`](reference/api.md#hypothesis.reproduce_failure "hypothesis.reproduce_failure")와 [`@seed`](reference/api.md#hypothesis.seed "hypothesis.seed")가 이제 상태 기반 테스트에서 동작합니다.

상태 기반 테스트는 이제 [`deadline`](reference/api.md#hypothesis.settings.deadline "hypothesis.settings.deadline")과 [`suppress_health_check`](reference/api.md#hypothesis.settings.suppress_health_check "hypothesis.settings.suppress_health_check") 설정을 따르지만, 이들은 기본적으로 비활성화되어 있습니다. 원하는 인수와 함께 [`@settings(...)`](reference/api.md#hypothesis.settings "hypothesis.settings")를 클래스 데코레이터로 사용하여 활성화할 수 있습니다.

### 3.83.2 - 2018-12-17

Hypothesis가 코드 포매터로 [black](https://pypi.org/project/black/)을 채택했습니다([issue #1686](https://github.com/HypothesisWorks/hypothesis/issues/1686)). 소스에 기능상의 변경은 없지만 더 예뻐졌습니다!

### 3.83.1 - 2018-12-13

이 패치는 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")이 생성하는 예제의 다양성을 높입니다.

### 3.83.0 - 2018-12-12

이제 전략 함수가 테스트로 수집되면 pytest 플러그인이 경고합니다. 예를 들어 인라인 뽑기를 위해 `@given(st.data())`를 사용해야 하는데 [`@composite`](reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite") 데코레이터를 사용할 때 이런 일이 생길 수 있습니다. 전략이 지연 생성되어 함수 본문이 실제로는 전혀 실행되지 않으므로, 이러한 함수는 테스트로 취급하면 *항상* 통과합니다!

### 3.82.6 - 2018-12-11

Hypothesis는 이제 [pytest-xdist](https://pypi.org/project/pytest-xdist/)에서 실행할 때 [통계를 표시](reference/integrations.md#statistics)할 수 있습니다. 이전에는 모든 테스트가 단일 프로세스에서 실행될 때만 통계가 보고되었습니다([issue #700](https://github.com/HypothesisWorks/hypothesis/issues/700)).

### 3.82.5 - 2018-12-08

이 패치는 [`integers()`](reference/strategies.md#hypothesis.strategies.integers "hypothesis.strategies.integers")에 Numpy dtype `int64`인 경계를 전달하면 Python 3에서 내부 반올림 때문에 오류가 발생할 수 있던 [issue #1667](https://github.com/HypothesisWorks/hypothesis/issues/1667)을 수정합니다.

### 3.82.4 - 2018-12-08

Hypothesis는 이제 테스트가 재현 가능하도록 각 테스트 케이스마다 [`np.random`](https://numpy.org/doc/stable/reference/generated/numpy.random.html)의 전역 상태에 시드를 설정하고 재설정합니다.

이는 [`random`](../python/library/random.md#module-random "(in Python v3.15)") 모듈에 대한 기존 처리와 일치하며 이를 보완합니다. Numpy는 단지 성능상의 이유로 독립적인 PRNG를 유지할 뿐입니다.

### 3.82.3 - 2018-12-08

PyPI의 [hypothesis](https://pypi.org/project/hypothesis/)에 새로운 `Framework :: Hypothesis` [trove 분류자](https://pypi.org/classifiers/)를 추가하는 동작 변경 없는 릴리스입니다.

앞으로 몇 주에 걸쳐 확장 등 Hypothesis 관련 패키지가 이 태그를 추가하면 [필터로 사용](https://pypi.org/search/?c=Framework+%3A%3A+Hypothesis)하여 찾거나, 간단히 [엄선된 목록](reference/strategies.md)을 방문할 수 있습니다.

### 3.82.2 - 2018-12-08

[Hypothesis for Pandas 확장](reference/strategies.md#hypothesis-pandas)이 이제 `setup.py`에 등록되어 있으므로 `pip install hypothesis[pandas]`를 사용할 수 있습니다. 이 기여에 대해 jmshi님께 감사드립니다.

### 3.82.1 - 2018-10-29

이 패치는 Python 2에서 `cls.__init__ is object.__init__`인 클래스에 대한 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")을 수정합니다. [issue #1656](https://github.com/HypothesisWorks/hypothesis/issues/1656)을 보고해 주신 ccxcz님께 감사드립니다.

### 3.82.0 - 2018-10-29

[`text()`](reference/strategies.md#hypothesis.strategies.text "hypothesis.strategies.text")의 `alphabet` 인수는 이제 기본값인 `characters(exclude_categories=('Cs',))`를 직접 사용합니다. 이전에는 이를 `alphabet=None` 뒤에 숨기고 함수 안에서 바꾸었습니다. 따라서 `None`을 전달하는 것은 사용 중단되었습니다.

### 3.81.0 - 2018-10-27

`GenericStateMachine`과 [`RuleBasedStateMachine`](reference/api.md#hypothesis.stateful.RuleBasedStateMachine "hypothesis.stateful.RuleBasedStateMachine")은 이제 [`settings`](reference/api.md#hypothesis.settings "hypothesis.settings") 인스턴스가 클래스의 settings 어트리뷰트에 할당되면 명시적인 오류를 발생시킵니다. 이 할당은 아무 동작도 하지 않습니다([issue #1643](https://github.com/HypothesisWorks/hypothesis/issues/1643)). 대신 `SomeStateMachine.TestCase.settings`에 할당하거나, `@settings(...)`를 클래스 데코레이터로 사용하여 자동으로 처리하세요.

### 3.80.0 - 2018-10-25

[버전 3.68.0](#v3-68-0)부터 [`arrays()`](reference/strategies.md#hypothesis.extra.numpy.arrays "hypothesis.extra.numpy.arrays")는 `elements`와 `fill` 전략에서 뽑은 값을 배열의 dtype으로 안전하게 형변환할 수 있는지 검사하고, 그렇지 않으면 경고를 내보냅니다.

이 릴리스는 유한한 `complex64` 원소의 오버플로와, 너무 긴 원소나 끝에 붙은 null 문자로 인한 문자열 잘림까지 다루도록 검사를 확장합니다([issue #1591](https://github.com/HypothesisWorks/hypothesis/issues/1591)).

### 3.79.4 - 2018-10-25

[`@given`](reference/api.md#hypothesis.given "hypothesis.given")을 사용하는 테스트는 이제 [pytest](https://pypi.org/project/pytest/) 헬퍼 함수에서 발생한 오류를 처음 발견한 예제로 보고하는 대신 축소합니다.

이는 이전에 [버전 3.56.0](#v3-56-0)에서 수정되었지만 상태 기반 테스트에만 해당했습니다.

### 3.79.3 - 2018-10-23

Python 2.7.9 미만에서 임포트 시점에 [`SyntaxError`](../python/builtins/exceptions.md#SyntaxError "(in Python v3.15)")가 발생하는 것을 피하기 위해 이제 Python 2에서는 트레이스백 생략이 비활성화됩니다(Python: [bpo-21591](https://bugs.python.org/issue21591), [Hypothesis 3.79.2](#v3-79-2): [issue #1648](https://github.com/HypothesisWorks/hypothesis/issues/1648)).

모든 사용자에게 [2019년이 끝나기 전에 Python 3로 업그레이드](https://pythonclock.org/)할 것을 권장합니다.

### 3.79.2 - 2018-10-23

이 패치는 Hypothesis의 트레이스백을 줄여, 내부 구현에 관한 무관한 세부 사항을 건너뛰지 않고도 자신의 코드에서 정확히 무슨 일이 일어났는지 볼 수 있게 합니다([issue #848](https://github.com/HypothesisWorks/hypothesis/issues/848)).

예제 테스트([pull request #1582](https://github.com/HypothesisWorks/hypothesis/pull/1582) 참고)에서는 트레이스백이 프레임 9개에서 단 3개로 줄어들고, 여러 오류가 있는 테스트에서는 오류당 프레임 7개에서 단 1개로 줄어듭니다!

내부 세부 사항을 *정말로* 보고 싶다면 [`verbosity`](reference/api.md#hypothesis.settings.verbosity "hypothesis.settings.verbosity")를 `debug`로 설정하여 프레임 생략을 비활성화할 수 있습니다.

### 3.79.1 - 2018-10-22

추상 숫자 클래스인 [`Number`](../python/library/numbers.md#numbers.Number "(in Python v3.15)"), [`Complex`](../python/library/numbers.md#numbers.Complex "(in Python v3.15)"), [`Real`](../python/library/numbers.md#numbers.Real "(in Python v3.15)"), [`Rational`](../python/library/numbers.md#numbers.Rational "(in Python v3.15)"), [`Integral`](../python/library/numbers.md#numbers.Integral "(in Python v3.15)")이 이제 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type") 전략에서 지원됩니다. 이전에는 이들을 해석하려면 먼저 [`register_type_strategy()`](reference/strategies.md#hypothesis.strategies.register_type_strategy "hypothesis.strategies.register_type_strategy")를 사용해야 했습니다([issue #1636](https://github.com/HypothesisWorks/hypothesis/issues/1636))

### 3.79.0 - 2018-10-18

이 릴리스는 Hypothesis pytest 플러그인에 상세 출력 수준을 지정하는 CLI 플래그 `--hypothesis-verbosity`를 추가합니다. 이 플래그는 `--hypothesis-profile`로 지정한 프로필을 불러온 후 적용됩니다. 유효한 옵션은 verbosity 설정의 이름인 quiet, normal, verbose, debug입니다.

PyCon Australia 스프린트에서 이 패치를 작성해 주신 Bex Dunn님께 감사드립니다!

이제 `--hypothesis-profile`이 사용된 경우 pytest 헤더가 현재 프로필을 올바르게 보고합니다.

Canberra Python Hacktoberfest에서 기여해 주신 Mathieu Paturel님께 감사드립니다.

### 3.78.0 - 2018-10-16

이 릴리스는 상한 및/또는 하한의 변환이 100% 정확하지 않을 때, 예를 들어 정수에 정수가 아닌 경계가 전달될 때 정수, 부동소수점, 분수를 생성하는 것을 사용 중단합니다. ([issue #1625](https://github.com/HypothesisWorks/hypothesis/issues/1625))

Hacktoberfest 2018 기간에 이 패치를 제공해 주신 Felix Grünewald님께 감사드립니다.

### 3.77.0 - 2018-10-16

이 마이너 릴리스는 [`settings`](reference/api.md#hypothesis.settings "hypothesis.settings")를 [`RuleBasedStateMachine`](reference/api.md#hypothesis.stateful.RuleBasedStateMachine "hypothesis.stateful.RuleBasedStateMachine")과 `GenericStateMachine`의 데코레이터로 사용할 수 있게 하는 기능을 추가합니다.

#hacktoberfest에서 이 기능을 제공해 주신 Tyler Nickerson님께 감사드립니다!

### 3.76.1 - 2018-10-16

이 패치는 [pydocstyle](https://pypi.org/project/pydocstyle/)과 [mypy](https://pypi.org/project/mypy/)의 최근 릴리스에서 추가된 일부 경고를 수정합니다.

### 3.76.0 - 2018-10-11

이 릴리스는 `min_size`와 `max_size`에 부동소수점을 사용하는 것을 사용 중단합니다.

`average_size` 인수의 타입 힌트가 `Optional[int]`에서 None으로 변경되었습니다. None이 아닌 값은 항상 무시되며 사용 중단되었기 때문입니다.

### 3.75.4 - 2018-10-10

이 패치는 핵심 엔진의 시퀀스 길이 축소기에 내부 주석을 더 추가합니다. 사용자에게 보이는 변경은 없어야 합니다.

### 3.75.3 - 2018-10-09

이 패치는 핵심 엔진의 일부 내부 자료 구조에 주석을 추가합니다. 사용자에게 보이는 변경은 없습니다.

### 3.75.2 - 2018-10-09

이 패치는 사소한 경우를 캐싱하지 않도록 하여 [issue #493](https://github.com/HypothesisWorks/hypothesis/issues/493)을 수정합니다.

### 3.75.1 - 2018-10-09

이 패치는 독스트링의 깨진 링크를 수정합니다. 이 기여에 대해 Benjamin Lee님께 감사드립니다!

### 3.75.0 - 2018-10-08

이 릴리스는 `min_size=None`의 사용을 사용 중단하고 `min_size`의 기본값을 0으로 설정합니다([issue #1618](https://github.com/HypothesisWorks/hypothesis/issues/1618)).

### 3.74.3 - 2018-10-08

이 패치는 빌드의 새로운 린트 설정을 준수하기 위해 내부를 조금 변경합니다. 사용자에게 보이는 변경은 없어야 합니다.

### 3.74.2 - 2018-10-03

이 패치는 전략을 구체화하는 데 걸린 시간이 첫 번째 예제를 생성하는 시간에도 포함되던 [issue #1153](https://github.com/HypothesisWorks/hypothesis/issues/1153)을 수정합니다. 이제 타이머를 시작하기 전에 전략을 완전히 구성하고 유효성을 검사합니다.

### 3.74.1 - 2018-10-03

이 패치는 문서의 일부 깨진 서식과 링크를 수정합니다.

### 3.74.0 - 2018-10-01

이 릴리스는 [`print_blob`](reference/api.md#hypothesis.settings.print_blob "hypothesis.settings.print_blob") 설정의 값이 `PrintSettings` 인스턴스인지 검사합니다.

불리언 값을 지정할 수 있는 것은 의도한 바가 아니었으며, 이제 사용 중단되었습니다. 또한 `True`를 지정하면 이제 블롭이 억제되는 대신 항상 출력됩니다.

`PrintSettings`도 불리언도 아닌 값을 지정하는 것은 이제 오류입니다.

### 3.73.5 - 2018-10-01

`hypothesis.strategies.datetimes`, `hypothesis.strategies.dates`, `hypothesis.strategies.times`의 문서가 사용 중단된 이름 대신 새 매개변수 이름 `min_value`와 `max_value`를 사용하도록 변경합니다

### 3.73.4 - 2018-09-30

이 패치는 `-Werror` 모드로 실행하지 않을 때 Hypothesis 사용 중단 경고가 경고를 내보낸 코드를 표시하도록 보장합니다([issue #652](https://github.com/HypothesisWorks/hypothesis/issues/652)).

### 3.73.3 - 2018-09-27

[`@composite`](reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite")가 관련된 트레이스백이 일부 내부 리팩터링 덕분에 이제 약간 더 짧아졌습니다.

### 3.73.2 - 2018-09-26

이 패치는 축소기 패스 중 하나의 내부 주석에 있던 오류를 수정합니다. 사용자에게 보이는 변경은 없습니다.

### 3.73.1 - 2018-09-25

이 패치는 [`recursive()`](reference/strategies.md#hypothesis.strategies.recursive "hypothesis.strategies.recursive")로 생성되는 데이터의 분포를 크게 개선하고, 드문 내부 오류([issue #1502](https://github.com/HypothesisWorks/hypothesis/issues/1502))를 수정합니다.

### 3.73.0 - 2018-09-24

이 릴리스는 입력 유효성 검사에 [dpcontracts](https://pypi.org/project/dpcontracts/) 0.4 이상을 사용하는 코드를 테스트하도록 설계된 [`fulfill()`](reference/integrations.md#hypothesis.extra.dpcontracts.fulfill "hypothesis.extra.dpcontracts.fulfill") 함수를 추가합니다. 이 함수는 [`assume()`](reference/api.md#hypothesis.assume "hypothesis.assume") 사용에 대한 문법적 설탕을 제공하여, 사전 조건 검사를 실패하게 하는 호출을 자동으로 걸러내고 재시도합니다([issue #1474](https://github.com/HypothesisWorks/hypothesis/issues/1474)).

### 3.72.0 - 2018-09-24

이 릴리스는 [`hypothesis.settings`](reference/api.md#hypothesis.settings "hypothesis.settings") 클래스의 어트리뷰트를 설정하는 것을 명시적인 오류로 만듭니다. 이는 아무 효과도 없었지만, 이를 현재 설정 *인스턴스*인 `hypothesis.settings.default`(이 역시 불변)와 혼동한 사용자를 오도할 수 있었습니다. 전역 설정은 [`register_profile()`](reference/api.md#hypothesis.settings.register_profile "hypothesis.settings.register_profile")로 변경할 수 있습니다.

### 3.71.11 - 2018-09-24

이 패치는 축소기에서 데이터 블록 쌍을 순회하는 일부 공통 코드를 분리합니다. 사용자에게 보이는 변경은 없어야 합니다.

### 3.71.10 - 2018-09-18

이 패치는 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")이 빈 튜플 타입인 [`typing.Tuple[()]`](../python/library/typing.md#typing.Tuple "(in Python v3.15)")을 처리할 수 있게 합니다.

### 3.71.9 - 2018-09-17

이 패치는 [mypy](https://pypi.org/project/mypy/)를 위한 일부 내부 주석을 업데이트합니다. Mypy 사용자를 포함하여 사용자에게 보이는 영향은 없습니다.

### 3.71.8 - 2018-09-17

이 패치는 축소 개선이 기반 데이터를 예상치 못한 방식으로 변경했을 때 특정 축소기 패스가 IndexError를 발생시키던 드문 버그를 수정합니다.

### 3.71.7 - 2018-09-17

이 릴리스는 문서의 깨진 상호 참조를 수정하고, 새로 추가되지 않도록 CI 검사를 추가합니다.

### 3.71.6 - 2018-09-16

이 패치는 두 가지 버그([issue #944](https://github.com/HypothesisWorks/hypothesis/issues/944)와 [issue #1521](https://github.com/HypothesisWorks/hypothesis/issues/1521))를 수정합니다. [`@seed`](reference/api.md#hypothesis.seed "hypothesis.seed")에 관한 메시지가 현재 verbosity 설정을 확인하지 않던 버그와, [`@example`](reference/api.md#hypothesis.example "hypothesis.example")의 명시적 예제를 실행하는 동안 잘못된 설정이 활성화되던 버그입니다.

### 3.71.5 - 2018-09-15

이 패치는 Python 3.8에서 추가된 `DeprecationWarning`을 수정합니다([issue #1576](https://github.com/HypothesisWorks/hypothesis/issues/1576)).

이 기여에 대해 tirkarthi님께 감사드립니다!

### 3.71.4 - 2018-09-14

[Zenodo](https://zenodo.org/)를 통해 Hypothesis의 자동 DOI 발급과 코드 보관을 구현하는 동작 변경 없는 릴리스입니다. 이 서비스를 제공해 주신 CERN과 EU *Horizon 2020* 프로그램에 감사드립니다!

자세한 내용은 [CITATION.cff](https://github.com/HypothesisWorks/hypothesis/blob/master/CITATION.cff) 파일을 확인하거나 바로 [doi.org/10.5281/zenodo.1412597](https://doi.org/10.5281/zenodo.1412597)로 이동하세요

### 3.71.3 - 2018-09-10

이 릴리스는 디버깅이 쉬워지도록 일부 사용 중단 경고에 테스트 이름을 추가합니다.

이 패치에 대해 Sanyam Khurana님께 감사드립니다!

### 3.71.2 - 2018-09-10

이 릴리스는 Hypothesis가 보관하는 과거 예제의 수를 제한하여 예제가 많은 테스트의 메모리 사용량을 크게 줄입니다.

[`max_examples`](reference/api.md#hypothesis.settings.max_examples "hypothesis.settings.max_examples")를 `1000`보다 훨씬 크게 설정하고 테스트를 실행하지 않는 한 큰 차이를 느끼지 못할 것입니다. 하지만 그런 테스트가 있다면, 이전에는 시간에 따라 선형으로 증가했을 메모리 사용량이 대체로 일정 수준에 머무는 것을 볼 수 있을 것입니다.

### 3.71.1 - 2018-09-09

이 패치는 핵심 엔진의 일부 트리 순회에 내부 주석을 추가합니다. 사용자에게 보이는 변경은 없습니다.

### 3.71.0 - 2018-09-08

이 릴리스는 커버리지 유도 테스트 기능을 사용 중단합니다. 이 기능은 취약한 것으로 드러났고 실제로 제 몫을 하지 못하기 때문입니다.

앞으로 더 유용한 것으로 대체할 계획이지만, 현재 형태의 기능은 사용 비용을 들일 만한 가치가 없어 보이며, 이를 대체할 기능은 아마 매우 다른 모습일 것입니다.

### 3.70.4 - 2018-09-08

이 패치는 [`print_blob`](reference/api.md#hypothesis.settings.print_blob "hypothesis.settings.print_blob") 설정이 `ALWAYS`로 설정된 경우에만 quiet 모드에서 블롭이 출력되도록 [`reproduce_failure()`](reference/api.md#hypothesis.reproduce_failure "hypothesis.reproduce_failure")의 동작을 변경합니다.

PyCon Australia 스프린트에서 이 패치를 작성해 주신 Cameron McGill님께 감사드립니다!

### 3.70.3 - 2018-09-03

이 패치는 내부에서 불필요한 코드를 일부 제거합니다. 사용자에게 보이는 변경은 없습니다.

### 3.70.2 - 2018-09-03

이 패치는 [`@reproduce_failure`](reference/api.md#hypothesis.reproduce_failure "hypothesis.reproduce_failure")에 손상된 인수를 전달하면 잘못된 타입의 오류가 발생할 수 있던 내부 버그를 수정합니다. [conda-forge](https://conda-forge.org/)에서 Hypothesis를 관리하며 [issue #1558](https://github.com/HypothesisWorks/hypothesis/issues/1558)을 비롯해 꾸준히 훌륭한 버그 보고를 제공해 주시는 Paweł T. Jochym님께 다시 한번 감사드립니다.

### 3.70.1 - 2018-09-03

이 패치는 pytest로 실행할 때 hypothesis가 자신의 버전과 설정을 보고하도록 업데이트합니다. ([issue #1223](https://github.com/HypothesisWorks/hypothesis/issues/1223)).

이 기능에 대해 Jack Massey님께 감사드립니다.

### 3.70.0 - 2018-09-01

이 릴리스는 [`from_regex()`](reference/strategies.md#hypothesis.strategies.from_regex "hypothesis.strategies.from_regex")에 `fullmatch` 인수를 추가합니다. `fullmatch=True`이면 [`re.fullmatch()`](../python/library/re.md#re.fullmatch "(in Python v3.15)")처럼 예제 전체가 정규식 패턴과 일치합니다.

PyCon Australia 스프린트에서 이 패치를 작성해 주신 Jakub Nabaglo님께 감사드립니다!

### 3.69.12 - 2018-08-30

이 릴리스는 3.69.11의 로깅 처리 변경을 되돌립니다. 그 변경은 모든 로깅을 비활성화하여 내부적으로 [pytest](https://pypi.org/project/pytest/) `caplog` 픽스처를 사용하는 테스트를 망가뜨렸습니다([issue #1546](https://github.com/HypothesisWorks/hypothesis/issues/1546)).

### 3.69.11 - 2018-08-29

이 패치는 최종 최소 실패 테스트 케이스 이전의 테스트 케이스가 생성한 모든 로깅 메시지를 숨깁니다([issue #356](https://github.com/HypothesisWorks/hypothesis/issues/356)).

PyCon Australia 스프린트에서 이 패치를 작성해 주신 Gary Donovan님께 감사드립니다!

### 3.69.10 - 2018-08-29

이 패치는 coverage가 실행되지 않은 Python 파일을 보고하지 못하게 하던 버그를 수정합니다([issue #1085](https://github.com/HypothesisWorks/hypothesis/issues/1085)).

PyCon Australia 스프린트에서 이 패치를 작성해 주신 Gary Donovan님께 감사드립니다!

### 3.69.9 - 2018-08-28

이 패치는 sdist에 `LICENSE.txt`를 추가하고([issue #1311](https://github.com/HypothesisWorks/hypothesis/issues/1311)), [pytz](https://pypi.org/project/pytz/)와 [dateutil](https://pypi.org/project/python-dateutil/)의 최소 지원 버전을 명확히 하며([issue #1383](https://github.com/HypothesisWorks/hypothesis/issues/1383)), 메타데이터에 키워드를 추가하여([issue #1520](https://github.com/HypothesisWorks/hypothesis/issues/1520)) Python 패키지의 패키징을 개선합니다.

PyCon Australia 스프린트에서 이 패치를 작성해 주신 Graham Williamson님께 감사드립니다!

### 3.69.8 - 2018-08-28

발생할 수 있는 보안 문제를 방지하기 위해 pickle을 json으로 대체하는 내부 변경입니다.

PyCon Australia 스프린트에서 이 패치를 작성해 주신 Vidya Rani D G님께 감사드립니다!

### 3.69.7 - 2018-08-28

이 패치는 [`verbosity`](reference/api.md#hypothesis.settings.verbosity "hypothesis.settings.verbosity") 설정이 `Verbosity.verbose`일 때 [`note()`](reference/api.md#hypothesis.note "hypothesis.note")가 모든 테스트 케이스에 대해 노트를 출력하도록 보장합니다. normal 수준에서는 최종 테스트 케이스에서만 출력합니다.

PyCon Australia 스프린트에서 이 패치를 작성해 주신 Tom McDermott님께 감사드립니다!

### 3.69.6 - 2018-08-27

이 패치는 일부 내부 캐싱의 테스트를 개선합니다. 사용자에게 보이는 영향은 없어야 합니다.

### 3.69.5 - 2018-08-27

이 변경은 핵심 엔진에서 소규모 이름 변경과 리팩터링을 수행합니다. 사용자에게 보이는 변경은 없습니다.

### 3.69.4 - 2018-08-27

이 변경은 더 많은 경우에 이전에 시도한 입력의 캐시를 참조하여 핵심 엔진이 불필요한 작업을 피하는 능력을 개선합니다.

### 3.69.3 - 2018-08-27

이 패치는 빈 [`enum.Enum`](../python/library/enum.md#enum.Enum "(in Python v3.15)")이 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")에 전달되면 내부 [`AssertionError`](../python/builtins/exceptions.md#AssertionError "(in Python v3.15)")를 발생시키는 대신 [`nothing()`](reference/strategies.md#hypothesis.strategies.nothing "hypothesis.strategies.nothing")을 반환하여 처리합니다.

PyCon Australia 스프린트에서 이 패치를 작성해 주신 Paul Amazona님께 감사드립니다!

### 3.69.2 - 2018-08-23

이 패치는 내부 주석의 작은 실수를 수정합니다. 사용자에게 보이는 변경은 없습니다.

### 3.69.1 - 2018-08-21

이 변경은 핵심 엔진이 이전에 시도한 입력의 캐시를 참조하는 방식의 작은 버그를 수정합니다. 사용자에게 보이는 변경은 없을 것입니다.

### 3.69.0 - 2018-08-20

이 릴리스는 상태 기반 테스트의 인수 유효성 검사를 개선합니다.

- [`rule()`](reference/api.md#hypothesis.stateful.rule "hypothesis.stateful.rule")의 대상(target 또는 targets)이 유효하지 않으면 이제 내부 예외 대신 유용한 유효성 검사 오류를 발생시킵니다.
- `target`과 `targets` 인수를 모두 전달하는 것은 사용 중단되었습니다. 대신 `target` 번들을 번들의 `targets` 튜플에 추가하세요.
- Bundle 자체가 아니라 Bundle의 이름을 전달하는 것도 사용 중단되었습니다.

### 3.68.3 - 2018-08-20

일부 오타와 서식 문제를 수정하는 문서 전용 패치입니다.

### 3.68.2 - 2018-08-19

이 변경은 핵심 엔진이 이전에 시도한 입력의 결과를 캐싱하는 방식의 작은 버그를 수정합니다. 효과를 느끼기는 어렵겠지만, 일부 경우 불필요한 작업을 피할 수 있습니다.

### 3.68.1 - 2018-08-18

이 패치는 [`numpy:numpy.dtype`](https://numpy.org/doc/stable/reference/generated/numpy.dtype.html)의 전략을 추론하는 [`from_dtype()`](reference/strategies.md#hypothesis.extra.numpy.from_dtype "hypothesis.extra.numpy.from_dtype") 함수를 문서화합니다. 이 함수는 [`arrays()`](reference/strategies.md#hypothesis.extra.numpy.arrays "hypothesis.extra.numpy.arrays")에서 사용되지만, 예를 들어 Pandas 객체를 만들 때 직접 사용할 수도 있습니다.

### 3.68.0 - 2018-08-15

[`arrays()`](reference/strategies.md#hypothesis.extra.numpy.arrays "hypothesis.extra.numpy.arrays")는 이제 `elements`와 `fill` 전략에서 뽑은 정수와 부동소수점 값을 배열의 dtype으로 안전하게 형변환할 수 있는지 검사하고, 그렇지 않으면 경고를 내보냅니다([issue #1385](https://github.com/HypothesisWorks/hypothesis/issues/1385)).

이전에는 부동소수점 오버플로나 더 작은 타입에 맞추기 위한 정수 잘림 때문에 결과 배열의 원소가 elements 전략의 제약 조건을 위반할 수 있었습니다.

### 3.67.1 - 2018-08-14

이 릴리스에는 내부의 아주 작은 리팩터링이 포함되어 있습니다. 사용자에게 보이는 변경은 없습니다.

### 3.67.0 - 2018-08-10

이 릴리스는 예를 들어 Numpy 배열에 쓸 정밀도가 낮은 부동소수점 수를 생성할 수 있도록 [`floats()`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats")에 `width` 인수를 추가합니다.

생성되는 예제는 항상 64비트인 Python 네이티브 `float` 타입의 인스턴스이지만, `width=32`를 전달하면 모든 값을 32비트 부동소수점으로 정확히 표현할 수 있도록 보장합니다. 이는 오버플로(+/- 무한대로)를 피하고, 생성과 축소의 효율을 높이는 데 유용할 수 있습니다.

반정밀도 부동소수점(`width=16`)도 지원되지만, Python 3.5 이하를 실행하는 경우 Numpy가 필요합니다.

### 3.66.33 - 2018-08-10

이 릴리스는 [`floats()`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats")에서 `allow_infinity=False`와 함께 `min_value`와 `max_value` 중 정확히 하나만 설정하면 무한대 값이 생성될 수 있던 버그를 수정합니다.

### 3.66.32 - 2018-08-09

이 릴리스는 [`@example()`](reference/api.md#hypothesis.example "hypothesis.example")과 [`seed()`](reference/api.md#hypothesis.seed "hypothesis.seed") 데코레이터에 타입 힌트를 추가하고, [`register_type_strategy()`](reference/strategies.md#hypothesis.strategies.register_type_strategy "hypothesis.strategies.register_type_strategy")의 타입 힌트를 수정합니다. [`register_type_strategy()`](reference/strategies.md#hypothesis.strategies.register_type_strategy "hypothesis.strategies.register_type_strategy")의 두 번째 인수는 `SearchStrategy`이거나, `type`을 받아 `SearchStrategy`를 반환하는 콜러블이어야 합니다.

### 3.66.31 - 2018-08-08

큰 예제에 대한 축소 성능을 개선하기 위한 또 다른 변경 모음입니다. 특히 축소기는 이제 쓸모없는 축소를 실행하는 데 훨씬 적은 시간을 쓸 것입니다.

### 3.66.30 - 2018-08-06

“버그 수정 및 성능 개선”.

이 릴리스는 큰 예제, 특히 상태 기반 테스트와 관련된 동작을 개선하기 위한 축소기의 상당히 큰 개편입니다. 품질 저하는 거의 또는 전혀 없이(경우에 따라 품질이 오히려 개선될 수도 있습니다) 축소가 훨씬 빨라지는 것을 볼 수 있을 것입니다.

### 3.66.29 - 2018-08-05

이 릴리스는 핵심 엔진의 매우 사소한 버그 두 가지를 수정합니다:

- [3.66.28](#v3-66-28)에서 누락된 특수한 경우를 수정하며, 이에 따라 축소가 약간 더 잘 동작할 것입니다.
- 축소가 데이터베이스와 상호 작용하는 방식에 관한 일부 로직을 수정합니다. 이 로직 때문에 Hypothesis가 오래된 키를 충분히 적극적으로 정리하지 못했습니다.

### 3.66.28 - 2018-08-05

이 릴리스는 Hypothesis가 정수 표현의 크기를 줄이는 방식을 개선합니다. 생성된 값이 아니라 순전히 기반 표현에 관한 것이므로 이 변경은 대부분 보이지 않겠지만, 축소 성능이 다소 개선될 수 있습니다.

### 3.66.27 - 2018-08-05

이 릴리스는 Hypothesis가 테스트 케이스에서 축소할 부분을 선택하는 순서를 변경합니다. 일반적인 사용에서는 큰 예제에 대한 성능이 크게 개선될 것입니다. 예제 품질에 큰 영향을 미칠 가능성은 낮지만, 결과가 바뀌는 경우에는 대체로 개선일 것입니다.

### 3.66.26 - 2018-08-05

이 릴리스는 축소기가 수행하는 연산에 관해 내보내는 디버깅 정보를 개선하여, 어떤 패스가 테스트 실행으로 이어졌고 그것이 성공했는지에 관한 더 나은 요약 통계를 제공합니다.

### 3.66.25 - 2018-08-05

이 릴리스는 [3.66.24](#v3-66-24)에서 축소기에 도입되어 알려진 것보다 훨씬 나쁘게 동작하게 했을 여러 버그를 수정합니다. 운이 좋다면 이제 약속된 이점을 *실제로* 볼 수 있을 것입니다.

### 3.66.24 - 2018-08-03

이 릴리스는 많은 수의 연속된 시퀀스의 삭제를 더 잘 처리하기 위해 축소 시 Hypothesis가 데이터를 삭제하는 방식을 변경합니다. 대부분의 테스트에서는 변화가 거의 없겠지만, [상태 기반 테스트](reference/api.md#stateful)의 속도는 크게 빨라질 것으로 기대합니다.

### 3.66.23 - 2018-08-02

이 릴리스는 축소기를 더 개선할 수 있도록 내부를 일부 변경합니다. 최종 축소된 예제에 변화가 있을 수 있지만 큰 변화는 아닐 것입니다.

### 3.66.22 - 2018-08-01

이 릴리스는 축소기에 내부 캐싱을 더 추가합니다. 특히 상태 기반 테스트와 예제 크기가 큰 경우 축소 속도가 크게 빨라질 것입니다.

### 3.66.21 - 2018-08-01

이 패치는 다운스트림 패키저를 위한 것입니다. 이제 테스트가 [pytest](https://pypi.org/project/pytest/) 3.7.0(2018-07-30 릴리스)에서 통과합니다. Hypothesis 자체의 소스에는 변경이 없습니다.

### 3.66.20 - 2018-08-01

이 릴리스는 축소기에서 상당한 시간을 차지하면서도 그동안의 여러 품질 개선으로 더 이상 유용해 보이지 않는 일부 기능을 제거합니다.

그 결과 축소 품질이 다소 떨어질 수 있지만, 대체로 축소가 훨씬 빨라질 것입니다.

### 3.66.19 - 2018-08-01

이 릴리스는 축소 중에 내보내는 일부 디버깅 정보의 형식을 약간 변경하고, 이와 관련된 일부 내부 인터페이스를 리팩터링합니다.

### 3.66.18 - 2018-07-31

이 릴리스는 매우 작은 내부 리팩터링으로, 사용자에게 보이는 영향은 없어야 합니다.

### 3.66.17 - 2018-07-31

이 릴리스는 축소 중 Hypothesis 내부에서 `IndexError`가 발생할 수 있던 버그를 수정합니다. 실제로는 이 버그를 일으키는 것이 불가능했을 가능성이 높으며, 현재 릴리스되지 않은 작업 때문에 드러났을 뿐입니다.

### 3.66.16 - 2018-07-31

이 릴리스는 매우 작은 내부 리팩터링으로, 사용자에게 보이는 영향은 없어야 합니다.

### 3.66.15 - 2018-07-31

이 릴리스는 Hypothesis가 내부 표현에서 값을 최소화할 때 수행하던 일부 중복 작업을 제거하여 축소를 더 빠르게 합니다.

### 3.66.14 - 2018-07-30

이 릴리스는 [3.16.0](#v3-16-0)의 timeout 사용 중단을 확장하여 `find`나 [상태 기반 테스트](reference/api.md#stateful)에서도 사용 중단 경고를 내보냅니다.

### 3.66.13 - 2018-07-30

이 릴리스는 변환이 자명하지 않은 일부 경우에 예제의 크기를 줄일 수 있는 축소 패스를 추가합니다. 특히 [3.66.12](#v3-66-12)에서 나빠졌을 일부 예제의 품질이 개선될 것입니다.

### 3.66.12 - 2018-07-28

이 릴리스는 축소를 위해 데이터를 묶는 방식을 변경합니다. 특히 상태 기반 테스트에서 축소기 성능이 개선될 것입니다.

### 3.66.11 - 2018-07-28

이 패치는 [규칙 기반 상태 테스트](reference/api.md#stateful) 중에 실행할 규칙을 선택하는 방식을 수정합니다. 생성 시에는 성능이 약간 향상되고 축소 시에는 성능과 품질이 크게 개선될 것입니다.

이 변경의 결과로, 이전에는 `InvalidDefinition`을 발생시켰을 일부 상태 머신이 더 이상 유효하지 않은 것으로 감지되지 않습니다.

### 3.66.10 - 2018-07-28

이 릴리스는 이점은 크지 않으면서 동작을 추론하기 훨씬 어렵게 만들던 축소기의 일부 사소한 기능을 약화합니다.

사용자에게 보이는 영향은 크지 않겠지만, 일부 경우 축소가 약간 느려질 수 있습니다. 주된 목적은 축소기 작업을 더 쉽게 하고 앞으로의 작업을 위한 길을 닦는 것입니다.

### 3.66.9 - 2018-07-26

이 릴리스는 [`verbosity`](reference/api.md#hypothesis.settings.verbosity "hypothesis.settings.verbosity")가 debug로 설정된 경우 Hypothesis가 축소에 관해 내보내는 정보를 개선합니다.

### 3.66.8 - 2018-07-24

이 패치는 문서의 사소한 수정을 포함하며, [pytest](https://pypi.org/project/pytest/)의 최소 버전을 3.0(2016년 8월 릴리스)으로 업데이트합니다.

### 3.66.7 - 2018-07-24

이 릴리스는 축소하기 어려운 테스트가 때때로 축소기 내부에서 내부 단언 오류를 일으킬 수 있던 버그를 수정합니다.

### 3.66.6 - 2018-07-23

이 패치는 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")을 업그레이드하고([issue #1264](https://github.com/HypothesisWorks/hypothesis/issues/1264)) 테스트 스위트의 사소한 문제를 수정하여([issue #1148](https://github.com/HypothesisWorks/hypothesis/issues/1148)) Hypothesis가 Python 3.7을 완전히 지원하도록 보장합니다.

### 3.66.5 - 2018-07-22

이 패치는 다양한 확장의 의존성이 readthedocs.io에 설치되도록 하여 해당 확장의 온라인 문서를 수정합니다([issue #1326](https://github.com/HypothesisWorks/hypothesis/issues/1326)).

### 3.66.4 - 2018-07-20

이 릴리스는 축소기가 예제의 순서를 바꾸는 능력을 개선합니다.

예를 들어 다음 테스트를 생각해 보세요:

```python
import hypothesis.strategies as st
from hypothesis import given

@given(st.text(), st.text())
def test_non_equal(x, y):
    assert x != y
```

이전에는 `x="", y="0"` 또는 `x="0", y=""` 중 어느 쪽으로든 실패할 수 있었습니다. 이제는 항상 `x="", y="0"`으로 실패할 것입니다.

이를 통해 축소기는 더 일관된 결과를 만들 수 있으며, 특히 테스트 케이스에 실제 순서는 중요하지 않은 정렬된 컬렉션이 포함된 경우에 그렇습니다.

### 3.66.3 - 2018-07-20

이 패치는 `__init__` 메서드가 인트로스펙션에 유용하지 않은 [`typing.NamedTuple`](../python/library/typing.md#typing.NamedTuple "(in Python v3.15)")의 하위 타입에 대해 [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds") 전략의 추론을 수정합니다. 이제는 대신 필드 타입을 사용합니다. 이 버그를 찾아 주신 James Uther님께 감사드립니다.

### 3.66.2 - 2018-07-19

이 릴리스는 두 값 사이에 덧셈 제약이 있는 상황을 처리하는 축소기의 능력을 개선합니다.

예를 들어 다음 테스트를 생각해 보세요:

```python
import hypothesis.strategies as st
from hypothesis import given

@given(st.integers(), st.integers())
def test_does_not_exceed_100(m, n):
    assert m + n < 100
```

이전에는 `0 <= m <= n`이고 `m + n == 100`인 거의 모든 쌍 `(m, n)`으로 실패할 수 있었습니다. 이제는 거의 항상 `m=0, n=100`으로 실패할 것입니다.

이는 비교적 틈새에 해당하는 특수화이지만, 예를 들어 정수 오버플로로 버그가 발생하는 상황에서 유용할 수 있습니다.

### 3.66.1 - 2018-07-09

이 패치는 Python 2에서 테스트를 실행하는 동안 시스템 시계가 변경되면 테스트의 뽑기 시간 비율이 잘못 표시될 수 있던 드문 버그를 수정합니다(이러한 문제를 피하기 위해 사용 가능한 경우 [`time.monotonic()`](../python/library/time.md#time.monotonic "(in Python v3.15)")을 사용합니다). 또한 기반 C 라이브러리가 [`math.fsum()`](../python/library/math.md#math.fsum "(in Python v3.15)")에서 중간값을 이중 반올림하여 최하위 비트가 틀릴 때 발생할 수 있는 0으로 나누기 오류도 수정합니다.

### 3.66.0 - 2018-07-05

이 릴리스는 [`text()`](reference/strategies.md#hypothesis.strategies.text "hypothesis.strategies.text") 전략의 `alphabet` 인수에 대한 유효성 검사를 개선합니다. 다음과 같은 잘못된 사용은 이제 사용 중단되었으며 향후 버전에서 오류가 됩니다:

- 순서가 없는 컬렉션(예: `set('abc')`)을 전달하는 것. 축소와 재현성에 관한 불변 조건을 위반합니다
- 문자열이 아닌 원소가 있는 알파벳 시퀀스를 전달하는 것
- 길이가 1이 아닌 원소가 있는 알파벳 시퀀스를 전달하는 것. 적용될 수 있는 크기 제약 조건을 위반합니다

이 경고를 추가해 주신 Sushobhit님께 감사드립니다([issue #1329](https://github.com/HypothesisWorks/hypothesis/issues/1329)).

### 3.65.3 - 2018-07-04

이 릴리스는 내부 API를 특정 방식으로 사용하면 Hypothesis 내부에서 단언 오류가 발생할 수 있던, 대체로 이론적인 버그를 수정합니다. 공개 API를 통해서는 이 문제를 일으키는 것 자체가 불가능할 가능성이 높습니다.

### 3.65.2 - 2018-07-04

이 릴리스는 coverage의 의존성 정보를 수정합니다. 이전에는 Hypothesis가 [coverage](https://pypi.org/project/coverage/)의 모든 버전과 함께 설치되는 것을 허용했지만, coverage 4.0 이상에서만 동작합니다.

이제 `setup.py`에 올바른 메타데이터를 지정하므로, Hypothesis는 호환되는 coverage 버전으로만 설치할 수 있습니다.

### 3.65.1 - 2018-07-03

이 패치는 [pytest](https://pypi.org/project/pytest/) 헬퍼에서 오류를 발생시키는 [상태 기반 테스트](reference/api.md#stateful)가 그 지점에 이르기까지 수행한 단계의 순서를 여전히 출력하도록 보장합니다([issue #1372](https://github.com/HypothesisWorks/hypothesis/issues/1372)). 이 보고 기능은 이전에 망가져 있었습니다. 헬퍼가 [`BaseException`](../python/builtins/exceptions.md#BaseException "(in Python v3.15)")을 직접 상속하므로, 예를 들어 ctrl-C로 테스트를 종료하는 기능을 망가뜨리지 않고 잡으려면 특별한 처리가 필요하기 때문입니다.

### 3.65.0 - 2018-06-30

이 릴리스는 `max_shrinks` 설정을 사용 중단하고 내부 휴리스틱으로 대체합니다. 예제 축소를 피해야 한다면 대신 [`phases`](reference/api.md#hypothesis.settings.phases "hypothesis.settings.phases") 설정을 사용하세요. ([issue #1235](https://github.com/HypothesisWorks/hypothesis/issues/1235))

### 3.64.2 - 2018-06-27

이 릴리스는 실패하는 테스트를 축소하는 동안 때때로 내부 단언 오류가 발생할 수 있던 버그를 수정합니다.

### 3.64.1 - 2018-06-27

이 패치는 함께 포함해 배포하는 pretty-printer의 타입 검사 오류를 수정합니다. 이 오류는 자체 mypy 설정에서는 무시되었지만 다른 모든 사람에게는 보였습니다(이런). [issue #1359](https://github.com/HypothesisWorks/hypothesis/issues/1359)를 신속하게 보고해 주신 Pi Delport님께 감사드립니다.

### 3.64.0 - 2018-06-26

이 릴리스는 원래 테스트 함수와 [`@given`](reference/api.md#hypothesis.given "hypothesis.given") 사이에 래퍼를 끼워 넣는 데 사용할 수 있는 [인터페이스](reference/api.md#custom-function-execution)를 추가합니다([issue #1257](https://github.com/HypothesisWorks/hypothesis/issues/1257)). 이는 [pytest-trio](https://pypi.org/project/pytest-trio/) 같은 테스트 러너 확장에 특히 유용하지만, 그 밖의 Hypothesis 사용자가 직접 사용하는 것은 권장하지 않습니다.

### 3.63.0 - 2018-06-26

이 릴리스는 각 어트리뷰트의 타입, 변환기 또는 유효성 검사기를 기반으로, [attrs](https://pypi.org/project/attrs/)를 사용해 정의한 클래스의 전략을 추론하는 새로운 메커니즘을 추가합니다. 이 추론은 이제 [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")와 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")에 내장되어 있습니다.

Python 2에서 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")은 `long`을 전달받았을 때 더 이상 `int` 인스턴스를 생성하지 않으며, 그 반대도 마찬가지입니다.

### 3.62.0 - 2018-06-26

이 릴리스는 Python 2 호환성을 위해 주석 기반 문법을 사용하여 [**PEP 484**](https://peps.python.org/pep-0484/) 타입 힌트를 Hypothesis에 잠정적으로 추가합니다.

*또한* [**PEP 561**](https://peps.python.org/pep-0561/)에 명시된 `py.typed` 마커를 추가합니다. 따라서 `pip install hypothesis`를 실행한 후에는 [mypy](https://pypi.org/project/mypy/) 0.590 이상이 공개 인터페이스 사용을 타입 검사합니다!

### 3.61.0 - 2018-06-24

이 릴리스는 사용 방식이 다소 모호한 [`settings`](reference/api.md#hypothesis.settings "hypothesis.settings")의 컨텍스트 관리자 사용을 사용 중단합니다.

사용자는 전역 상태로 설정을 정의하거나 [`@settings(...)`](reference/api.md#hypothesis.settings "hypothesis.settings") 데코레이터로 정의해야 합니다.

### 3.60.1 - 2018-06-20

기본 키가 전략의 일부로 생성되는 경우 전략에서 Django 모델의 인스턴스를 생성할 때의 버그를 수정했습니다. [자세한 내용은 여기](reference/api.md#django-generating-primary-key)를 참고하세요.

이 기여에 대해 Tim Martin님께 감사드립니다.

### 3.60.0 - 2018-06-20

이 릴리스는 상태 기반 테스트를 위한 [`@initialize`](reference/api.md#hypothesis.stateful.initialize "hypothesis.stateful.initialize") 데코레이터를 추가합니다(원래 [issue #1216](https://github.com/HypothesisWorks/hypothesis/issues/1216)에서 논의됨). 모든 [`@initialize`](reference/api.md#hypothesis.stateful.initialize "hypothesis.stateful.initialize") 규칙은 일반 규칙이 호출되기 전에 임의의 순서로 각각 한 번씩 호출됩니다.

### 3.59.3 - 2018-06-19

릴리스 프로세스의 일부 변경을 반영하기 위한 동작 변경 없는 릴리스입니다. 사용자에게 보이는 영향은 없어야 합니다.

### 3.59.2 - 2018-06-18

완전히 정렬할 수 없는 예제를 부분적으로 정렬하는 지원을 추가합니다. 예를 들어 첫 번째 원소가 마지막 원소보다 커야 한다는 제약이 있는 [5, 4, 3, 2, 1, 0]은 [1, 2, 3, 4, 5, 0]이 됩니다.

기여해 주신 Luke님께 감사드립니다.

### 3.59.1 - 2018-06-16

이 패치는 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")이 결정적 테스트를 실행한 후 [`random.getstate()`](../python/library/random.md#random.getstate "(in Python v3.15)")와 [`random.setstate()`](../python/library/random.md#random.setstate "(in Python v3.15)")를 사용하여 PRNG 상태를 복원합니다. 상태를 복원하지 않으면 [issue #1266](https://github.com/HypothesisWorks/hypothesis/issues/1266)과 같은 문제를 겪었을 수 있습니다. 이 수정은 상태 기반 테스트에도 적용됩니다([issue #702](https://github.com/HypothesisWorks/hypothesis/issues/702)).

### 3.59.0 - 2018-06-14

이 릴리스는 이메일 주소를 나타내는 유니코드 문자열을 생성하는 [`emails()`](reference/strategies.md#hypothesis.strategies.emails "hypothesis.strategies.emails") 전략을 추가합니다.

이를 공개 API로 옮겨 주신 Sushobhit님께 감사드립니다([issue #162](https://github.com/HypothesisWorks/hypothesis/issues/162)).

### 3.58.1 - 2018-06-13

축소기를 개선합니다. 이제 예제의 순서를 바꿀 수 있습니다. 3 1 2는 1 2 3이 됩니다.

기여해 주신 Luke님께 감사드립니다.

### 3.58.0 - 2018-06-13

[dateutil 시간대](https://pypi.org/project/python-dateutil/)를 생성하는 새로운 확장 [`timezones()`](reference/strategies.md#hypothesis.extra.dateutil.timezones "hypothesis.extra.dateutil.timezones") 전략을 추가합니다.

기여해 주신 Conrad님께 감사드립니다.

### 3.57.0 - 2018-05-20

[`permutations()`](reference/strategies.md#hypothesis.strategies.permutations "hypothesis.strategies.permutations") 전략에 순서가 없는 컬렉션을 사용하는 것은 사용 중단되었습니다. 예를 들어 세트가 축소되는 순서는 임의적이기 때문입니다. 이로 인해 실행마다 결과가 달라질 수 있습니다.

### 3.56.10 - 2018-05-16

이 릴리스는 `hypothesis.settings.define_setting`을 비공개 메서드로 만들며, 그 결과 문서에서 숨겨집니다.

### 3.56.9 - 2018-05-11

Hypothesis의 새로운 릴리스 태그 체계로의 변경에 포함되는, 기능 변경 없는 또 하나의 릴리스입니다.

### 3.56.8 - 2018-05-10

Hypothesis를 새로운 릴리스 태그 체계로 옮기는, 기능 변경 없는 릴리스입니다.

### 3.56.7 - 2018-05-10

이 릴리스는 대부분의 테스트에서 성능을 개선하며, 특히 numpy를 설치하지 않은 [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from") 사용자는 상당한 성능 개선을 볼 것입니다.

### 3.56.6 - 2018-05-09

이 패치에는 Mypy 지원을 위한 추가 내부 작업이 포함되어 있습니다. 사용자에게 보이는 변경은 없습니다… 아직은요.

### 3.56.5 - 2018-04-22

이 패치에는 CI에서 [mypy](https://pypi.org/project/mypy/)를 실행하기 위한 일부 내부 리팩터링이 포함되어 있습니다. 사용자에게 보이는 변경은 없습니다.

### 3.56.4 - 2018-04-21

이 릴리스는 매우 사소한 내부 정리를 포함하며 사용자에게 보이는 영향은 전혀 없어야 합니다.

### 3.56.3 - 2018-04-20

이 릴리스는 (현재 문서화되지 않은 방법으로) hypothesis 홈 디렉터리를 설정해도 기본 데이터베이스 위치가 새 홈 디렉터리에 놓이지 않던, [3.56.0](#v3-56-0)에서 도입된 문제를 수정합니다.

### 3.56.2 - 2018-04-20

이 릴리스는 [`max_examples`](reference/api.md#hypothesis.settings.max_examples "hypothesis.settings.max_examples")를 `1`로 설정하면 테스트가 `Unsatisfiable`로 실패하던, [3.56.0](#v3-56-0)에서 도입된 문제를 수정합니다. 이 문제는 일으키기 더 어려운 다른 상황에서도 발생할 수 있었습니다(예: 낮은 값으로 설정하고, 충족하기 어려운 가정을 두고, 상태 검사를 비활성화한 경우).

### 3.56.1 - 2018-04-20

이 릴리스는 [3.56.0](#v3-56-0)에서 도입된 문제를 수정합니다. `HYPOTHESIS_VERBOSITY_LEVEL` 환경 변수의 사용이 사용 중단 경로에 필요한 여러 설정이 끝나기 전에 읽히는 바람에, 사용 중단된 것이 아니라 실제로 망가져 있었습니다. 이제 올바르게 동작합니다(그리고 사용 중단 경고를 내보냅니다).

### 3.56.0 - 2018-04-17

이 릴리스는 중복되거나 내부용인 여러 [`settings`](reference/api.md#hypothesis.settings "hypothesis.settings")를 사용 중단하여, 내부 구현에 대한 지식을 *요구하지 않으면서* 널리 유용한 서로 직교하는 구성 옵션 집합을 지향합니다([issue #535](https://github.com/HypothesisWorks/hypothesis/issues/535)).

- 더 이상 효과가 없는 사용 중단된 설정은 기본값이 아닌 값으로 설정하지 않는 한 `__repr__`에 표시되지 않습니다.
- `hypothesis.settings.perform_health_check`는 [`suppress_health_check`](reference/api.md#hypothesis.settings.suppress_health_check "hypothesis.settings.suppress_health_check")와 중복되므로 사용 중단되었습니다.
- `hypothesis.settings.max_iterations`는 사용 중단되고 비활성화되었습니다. 대개 사용자가 제어하는 설정보다 내부 휴리스틱에서 더 나은 동작을 얻을 수 있기 때문입니다.
- `hypothesis.settings.min_satisfying_examples`는 [`filter_too_much`](reference/api.md#hypothesis.HealthCheck.filter_too_much "hypothesis.HealthCheck.filter_too_much") 상태 검사와 겹치고 [`max_examples`](reference/api.md#hypothesis.settings.max_examples "hypothesis.settings.max_examples")와 잘 어울리지 않아 사용 중단되고 비활성화되었습니다.
- `HYPOTHESIS_VERBOSITY_LEVEL`은 이제 사용 중단되었습니다. 대신 프로필 시스템을 통해 [`verbosity`](reference/api.md#hypothesis.settings.verbosity "hypothesis.settings.verbosity")를 설정하세요.
- `find()`가 시도한 예제는 이제 `verbose` 수준뿐 아니라 `debug` 상세 출력 수준에서도 보고됩니다.

### 3.55.6 - 2018-04-14

이 릴리스는 실패하는 테스트가 정상적으로 실패하는 대신 때때로 Hypothesis 내부의 단언 오류를 일으킬 수 있던 다소 불분명한 조건([issue #1230](https://github.com/HypothesisWorks/hypothesis/issues/1230))을 수정합니다.

### 3.55.5 - 2018-04-14

이 패치는 [issue #966](https://github.com/HypothesisWorks/hypothesis/issues/966)의 가능한 원인 하나를 수정합니다. 해시 무작위화를 켠 Python 2에서 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)") 객체를 [`random.seed()`](../python/library/random.md#random.seed "(in Python v3.15)")에 전달하면 `version=1`이 사용되어 (시드가 무작위화된 해시에 의존하므로) [`derandomize`](reference/api.md#hypothesis.settings.derandomize "hypothesis.settings.derandomize")가 망가졌습니다. [`derandomize`](reference/api.md#hypothesis.settings.derandomize "hypothesis.settings.derandomize")가 *여전히* 비결정적이라면 이슈를 열어 주세요.

### 3.55.4 - 2018-04-13

이 패치는 문서를 여러모로 조금씩 개선하고, 유효하지 않은 입력에 대한 유효성 검사 메시지 몇 가지를 개선합니다.

### 3.55.3 - 2018-04-12

이 릴리스는 PyPI 패키지와 연결된 URL 메타데이터를 (다시) 업데이트합니다. 사용자에게 보이는 다른 영향은 없습니다.

### 3.55.2 - 2018-04-11

이 릴리스는 PyPI 패키지와 연결된 URL 메타데이터를 업데이트합니다. 사용자에게 보이는 다른 영향은 없습니다.

### 3.55.1 - 2018-04-06

이 패치는 다운스트림 패키저가 사용하는 일부 32비트 시스템에서 거의 정확한 값을 요구하는 테스트가 실패하던 문제를 수정하기 위해, 표준 라이브러리 함수 [`hypot()`](../python/library/math.md#math.hypot "(in Python v3.15)")과 내부 헬퍼 함수 `cathetus`가 반환할 것으로 기대하는 값에 대한 테스트의 제약을 완화합니다.

### 3.55.0 - 2018-04-05

이 릴리스에는 [`database`](reference/api.md#hypothesis.settings.database "hypothesis.settings.database") 설정 처리에 대한 여러 개선이 포함되어 있습니다.

- `database_file` 설정은 역사적 잔재였으며, [`database`](reference/api.md#hypothesis.settings.database "hypothesis.settings.database")를 직접 사용하면 됩니다.
- `HYPOTHESIS_DATABASE_FILE` 환경 변수는 사용 중단되었으며 [`load_profile()`](reference/api.md#hypothesis.settings.load_profile "hypothesis.settings.load_profile")과 [`database`](reference/api.md#hypothesis.settings.database "hypothesis.settings.database") 설정으로 대체됩니다.
- 예제 데이터베이스를 전혀 구성하지 않았고 (예를 들어 권한 문제로) 기본 위치를 사용할 수 없으면 Hypothesis는 인메모리 데이터베이스로 폴백합니다. 세션 간에 유지되지는 않지만, 읽기 전용 파일 시스템에서도 기본값이 동작함을 뜻합니다.

### 3.54.0 - 2018-04-04

이 릴리스는 [`complex_numbers()`](reference/strategies.md#hypothesis.strategies.complex_numbers "hypothesis.strategies.complex_numbers") 전략을 개선합니다. 이제 [`floats()`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats")처럼 `allow_nan`과 `allow_infinity`를 지원하며, `min_magnitude`와 `max_magnitude` 인수도 지원합니다.

이 기능에 대해 J.J. Green님께 감사드립니다.

### 3.53.0 - 2018-04-01

이 릴리스는 2018-04-01에 지원이 종료된 Django 1.8에 대한 지원을 제거합니다. Django의 릴리스 및 지원 일정은 [Django 프로젝트 웹사이트](https://www.djangoproject.com/download/#supported-versions)에서 볼 수 있습니다.

### 3.52.3 - 2018-04-01

이 패치는 예제 축소가 출력 값이 아니라 기반 바이트 스트림 수준에서 추적된다는 점을 설명하여 `min_satisfying_examples` 설정의 문서를 수정합니다.

상세 모드에서 `find()`의 출력도 조정되었습니다. 기반 표현이 축소되었더라도 예제의 repr이 그대로이면 줄이 중복되지 않습니다. [`Verbosity`](reference/api.md#hypothesis.Verbosity "hypothesis.Verbosity")의 예제 세션을 참고하세요.

### 3.52.2 - 2018-03-30

이 릴리스는 [규칙 기반 상태 테스트](reference/api.md#stateful)의 실패 출력을 두 가지 방식으로 개선합니다:

- 이제 출력이 대체로 유효한 Python 코드입니다.
- 같은 값이 서로 다른 두 번들에 속해 두 개의 다른 이름을 가질 때, 이제 그 값이 사용되는 규칙 인수에 맞는 번들과 연결된 이름으로 표시됩니다.

### 3.52.1 - 2018-03-29

이 릴리스는 [상태 기반 테스트](reference/api.md#stateful)의 동작을 두 가지 방식으로 개선합니다:

- 이전에는 일부 실행에서 아무 단계도 실행되지 않았습니다([issue #376](https://github.com/HypothesisWorks/hypothesis/issues/376)). 이제 더 이상 발생하지 않아야 합니다.
- 번들을 광범위하게 사용하는 RuleBasedStateMachine 테스트는 축소 결과가 형편없는 경우가 많았습니다. 아직 개선의 여지는 많겠지만 이제는 크게 개선되었을 것입니다.

이 릴리스에는 정수 범위를 처리하는 방식에 대한 저수준 변경도 포함되어 있어, 일부 경우 축소 품질이 추가로 개선될 수 있습니다.

### 3.52.0 - 2018-03-24

이 릴리스는 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")으로도 데코레이트되지 않은 함수나 메서드에 [`@settings(...)`](reference/api.md#hypothesis.settings "hypothesis.settings")를 데코레이터로 사용하는 것을 사용 중단합니다. 여전히 이 데코레이터들을 어떤 순서로든 적용할 수 있지만, 각각 한 번씩만 적용해야 합니다.

[`@given`](reference/api.md#hypothesis.given "hypothesis.given")을 두 번 적용하는 것은 이미 사용 중단되었으며, [`@settings(...)`](reference/api.md#hypothesis.settings "hypothesis.settings")를 두 번 적용하는 것은 이 릴리스에서 사용 중단되고 향후 버전에서 오류가 됩니다. 둘 다 두 번 사용해서 좋은 효과를 얻을 수 있던 적은 없습니다.

[`@settings(...)`](reference/api.md#hypothesis.settings "hypothesis.settings")를 테스트의 유일한 데코레이터로 사용하는 것은 완전히 무의미하므로, 이 흔한 사용 오류는 Hypothesis의 향후 버전에서 오류가 됩니다.

### 3.51.0 - 2018-03-24

이 릴리스는 [`lists()`](reference/strategies.md#hypothesis.strategies.lists "hypothesis.strategies.lists")와 다른 컬렉션 전략의 `average_size` 인수를 사용 중단합니다. 더 이상 아무 효과가 없으므로 테스트에서 사용한 곳을 모두 삭제하면 됩니다.

Hypothesis 초기 버전에서 `average_size` 인수는 전략이 만드는 예제의 분포에 관한 힌트로 취급되었습니다. 이후 개념 모델과 예제 생성 및 축소 엔진이 개선되면서, 유효한 예제가 무엇인지만 기술하고 분포는 내부에 맡기는 편이 더 효과적이게 되었습니다.

### 3.50.3 - 2018-03-24

이 패치에는 CI에서 경고를 오류로 취급하여 실행할 수 있도록 하는 일부 내부 리팩터링이 포함되어 있습니다.

### 3.50.2 - 2018-03-20

사용 중단 경고를 피하기 위해 독스트링 하나의 서식을 약간 변경한 것 외에는 사용자에게 보이는 변경이 없습니다.

### 3.50.1 - 2018-03-20

이 패치는 Django 테스트 러너에 대한 검사가 Django 구성의 임포트 시점 오류를 드러내던, [3.48.0](#v3-48-0)에서 도입된 내부 오류를 수정합니다([issue #1167](https://github.com/HypothesisWorks/hypothesis/issues/1167)).

### 3.50.0 - 2018-03-19

이 릴리스는 일부 전략의 숫자 경계에 대한 유효성 검사를 개선합니다.

- [`integers()`](reference/strategies.md#hypothesis.strategies.integers "hypothesis.strategies.integers")와 [`floats()`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats")는 이제 [`Real`](../python/library/numbers.md#numbers.Real "(in Python v3.15)")의 인스턴스가 아닌 `min_value`나 `max_value`를 전달받으면 다양한 내부 오류 대신 `InvalidArgument`를 발생시킵니다.
- [`floats()`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats")는 이제 경계 값을 단순히 float로 형변환하는 대신, 각각 최소 경계 이상이거나 최대 경계 이하인 가장 가까운 부동소수점으로 변환합니다. 이전 동작은 `float(min_value)`가 `min_value` 자체보다 작은 경우(예를 들어 분수에서 가능)에도 이를 생성할 수 있었다는 점에서 잘못되었습니다.
- [`floats()`](reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats")에 두 경계를 모두 제공했지만 `[(2**54)+1 .. (2**55)-1]`처럼 구간 안에 부동소수점이 없으면 InvalidArgument가 발생합니다.
- [`decimals()`](reference/strategies.md#hypothesis.strategies.decimals "hypothesis.strategies.decimals")는 이 오류가 트랩되지 않는 컨텍스트에서 [`Decimal`](../python/library/decimal.md#decimal.Decimal "(in Python v3.15)")로 변환할 수 없는 문자열을 전달받으면 더 유용한 오류 메시지를 제공합니다.

`min_value`와 `max_value` 사이에 부동소수점이 없었거나(부동소수점이 아닌 경계에서만 가능), 경계가 [`Real`](../python/library/numbers.md#numbers.Real "(in Python v3.15)") 숫자가 아니지만 [`math.isnan`](../python/library/math.md#math.isnan "(in Python v3.15)")에서는 허용되었다면(`__float__` 메서드가 있는 일부 사용자 정의 클래스), 이전에 동작하는 것처럼 **보였던** 코드가 명시적으로 깨질 수 있습니다.

### 3.49.1 - 2018-03-15

이 패치는 빅 엔디언 플랫폼에서 Numpy dtype 전략에 대한 테스트를 수정합니다. 전략은 올바르게 동작했지만 테스트가 네이티브 바이트 순서를 리틀 엔디언으로 가정했습니다.

빅 엔디언 플랫폼에서 Hypothesis의 테스트 스위트를 실행하지 않는 한 사용자에게 미치는 영향은 없습니다. [issue #1164](https://github.com/HypothesisWorks/hypothesis/issues/1164)를 보고해 주신 Graham Inggs님께 감사드립니다.

### 3.49.0 - 2018-03-12

이 릴리스는 [`lists()`](reference/strategies.md#hypothesis.strategies.lists "hypothesis.strategies.lists") 같은 컬렉션 전략에 `elements=None`을 전달하는 것을 사용 중단합니다.

`lists()` 대신 `lists(nothing())`이나 `builds(list)`를 요구하면 입력할 것이 조금 늘어나지만, API의 일관성과 발견 가능성이 개선됩니다. 또한 더 복잡한 상황에서도 여전히 동작하는 방식으로 전략을 합성하거나 구성하는 방법을 보여 줍니다.

elements 전략에 값이 하나도 없는 컬렉션 전략에 0이 아닌 max_size를 전달하는 것은 이제 사용 중단되었으며 향후 버전에서 오류가 됩니다. `elements=None`을 사용한 동등한 경우는 이미 오류입니다.

### 3.48.1 - 2018-03-05

이 패치는 이전 버전에서 최소가 아닌 상태로 나오던 예제를 최소화합니다. 이 패치에 대해 Kyle Reeve님께 감사드립니다.

### 3.48.0 - 2018-03-05

이 릴리스는 표준 라이브러리 [`unittest`](../python/library/unittest.md#module-unittest "(in Python v3.15)") 모듈과 함께 Hypothesis를 사용할 때의 일부 “비정상 경로”를 개선합니다:

- `setUp`처럼 [`unittest.TestCase`](../python/library/unittest.md#unittest.TestCase "(in Python v3.15)")에서 재정의한, 테스트가 아닌 메서드에 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")을 적용하면 [`새로운 상태 검사`](reference/api.md#hypothesis.HealthCheck.not_a_test_method "hypothesis.HealthCheck.not_a_test_method")가 발생합니다. ([issue #991](https://github.com/HypothesisWorks/hypothesis/issues/991))
- [`@given`](reference/api.md#hypothesis.given "hypothesis.given")으로 데코레이트된 테스트 안에서 [`subTest()`](../python/library/unittest.md#unittest.TestCase.subTest "(in Python v3.15)")를 사용하면, [`unittest`](../python/library/unittest.md#module-unittest "(in Python v3.15)") 테스트 러너로 테스트를 실행할 때 중간 결과가 새어 나왔습니다. 이제 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")을 사용하는 테스트 중에는 실패한 하위 테스트의 개별 보고가 비활성화됩니다. ([issue #1071](https://github.com/HypothesisWorks/hypothesis/issues/1071))
- [`@given`](reference/api.md#hypothesis.given "hypothesis.given")은 여전히 클래스 데코레이터가 아니지만, 클래스에 사용하려고 할 때의 오류 메시지가 개선되었습니다.

관련 개선으로, [`hypothesis.extra.django.TestCase`](reference/api.md#hypothesis.extra.django.TestCase "hypothesis.extra.django.TestCase") 대신 [`django:django.test.TestCase`](https://docs.djangoproject.com/en/stable/topics/testing/tools/#django.test.TestCase)를 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")과 함께 사용하면 모든 예제를 단일 데이터베이스 트랜잭션에서 실행하는 대신 명시적인 오류가 발생합니다.

### 3.47.0 - 2018-03-02

[`register_profile`](reference/api.md#hypothesis.settings.register_profile "hypothesis.settings.register_profile")은 이제 특정 설정을 위한 키워드 인수를 받으며, 부모 settings 객체는 이제 선택 사항입니다. 등록된 프로필에 문자열이 아닌 `name`을 사용하는 것은 권장된 적이 없지만, 이제는 사용 중단되기도 했으며 결국 오류가 됩니다.

### 3.46.2 - 2018-03-01

이 릴리스는 코드에서 불필요한 분기를 제거하며, 사용자에게 보이는 영향은 없습니다.

### 3.46.1 - 2018-03-01

독스트링의 서식만 변경하며 사용자에게 보이는 영향은 없어야 합니다.

### 3.46.0 - 2018-02-26

[`characters()`](reference/strategies.md#hypothesis.strategies.characters "hypothesis.strategies.characters")는 어떤 인수가 유효한지에 관한 문서가 개선되었고, (예를 들어 잘못된 인수를 조용히 무시하는 대신) 명확한 오류를 일찍 발생시키는 유효성 검사 로직이 추가되었습니다. 범주는 유니코드 ‘일반 범주’(예: `'Nd'`)나 ‘주 범주’(예: `['N', 'Lu']`는 `['Nd', 'Nl', 'No', 'Lu']`와 동등)로 지정할 수 있습니다.

이전 버전에서는 일반 범주가 지원되었고 다른 모든 입력은 조용히 무시되었습니다. 이제는 일반 범주에 더해 주 범주도 지원되며(이 때문에 일부 기존 코드의 동작이 바뀔 수 있습니다), 다른 모든 입력은 사용 중단되었습니다.

### 3.45.5 - 2018-02-26

이 패치는 필드 타입에 더해 일부 유효성 검사기도 고려하도록 `hypothesis.extra.django`의 전략 추론을 개선합니다. 이 분야의 진행 중인 작업은 [issue #1116](https://github.com/HypothesisWorks/hypothesis/issues/1116)을 참고하세요.

구체적으로, [`CharField`](https://docs.djangoproject.com/en/stable/ref/models/fields/#django.db.models.CharField)나 [`TextField`](https://docs.djangoproject.com/en/stable/ref/models/fields/#django.db.models.TextField)에 [`RegexValidator`](https://docs.djangoproject.com/en/stable/ref/validators/#django.core.validators.RegexValidator)가 붙어 있으면 이제 기반 전략으로 [`text()`](reference/strategies.md#hypothesis.strategies.text "hypothesis.strategies.text") 대신 [`from_regex()`](reference/strategies.md#hypothesis.strategies.from_regex "hypothesis.strategies.from_regex")를 사용합니다. 이에 따라 기본 [`User`](https://docs.djangoproject.com/en/stable/ref/models/fields/#django.contrib.auth.models.User) 모델의 예제를 생성할 수 있게 되어 [issue #1112](https://github.com/HypothesisWorks/hypothesis/issues/1112)가 해결됩니다.

### 3.45.4 - 2018-02-25

이 패치는 일부 내부 디버깅 정보를 개선하고, 유효성 검사 오류 메시지의 오타를 수정하며, 새 기여자를 위한 문서를 확장합니다.

### 3.45.3 - 2018-02-23

이 패치는 일부 전략에서 예제 축소를 약간 개선할 수 있습니다.

### 3.45.2 - 2018-02-18

이 릴리스는 [flake8-docstrings](https://pypi.org/project/flake8-docstrings/) 덕분에 독스트링 스타일을 더 일관되게 만듭니다. 사용자에게 보이는 변경은 없습니다.

### 3.45.1 - 2018-02-17

[`datetimes()`](reference/strategies.md#hypothesis.strategies.datetimes "hypothesis.strategies.datetimes"), [`dates()`](reference/strategies.md#hypothesis.strategies.dates "hypothesis.strategies.dates"), [`times()`](reference/strategies.md#hypothesis.strategies.times "hypothesis.strategies.times"), [`timedeltas()`](reference/strategies.md#hypothesis.strategies.timedeltas "hypothesis.strategies.timedeltas")의 독스트링에 있던 들여쓰기 문제를 수정합니다.

### 3.45.0 - 2018-02-13

이 릴리스는 `target`을 대상에 값을 전달하는 키워드 인수로 사용할 수 있도록 [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")를 수정합니다. 대상 자체도 여전히 키워드 인수로 지정할 수 있지만, 그 동작은 이제 사용 중단되었습니다. 대상은 첫 번째 위치 인수로 제공해야 합니다.

### 3.44.26 - 2018-02-06

이 릴리스는 Hypothesis 소스 코드의 일부 서식 문제를 수정합니다. 외부에서 보이는 영향은 없어야 합니다.

### 3.44.25 - 2018-02-05

이 릴리스는 Hypothesis가 예제의 크기를 축소하려는 방식을 변경합니다. 아마 큰 영향은 없겠지만 일부 경우 축소가 더 빨라질 수 있습니다. 결과 예제가 바뀔 가능성은 낮지만 불가능하지는 않습니다.

### 3.44.24 - 2018-01-27

이 릴리스는 바이너리 “휠(wheel)” 배포판에서 Hypothesis를 설치할 때의 의존성 정보를 수정합니다.

- [enum34](https://pypi.org/project/enum34/)의 `install_requires`는 (결과가 다를 수 있는) 빌드 시점이 아니라 설치 시점에 해석됩니다.
- Django가 버전 2.0.0 이후의 `python_requires`를 수정하여, 다운스트림 프로젝트의 Python2 호환 제약이 단순해졌습니다.

### 3.44.23 - 2018-01-24

이 릴리스는 실제로는 아마 절대 마주치지 않을 병적인 예제 부류에서 축소를 개선합니다. 실제로 마주치고 *있다면* 축소 속도가 크게 빨라질 것입니다. 그렇지 않다면 차이를 느낄 가능성은 매우 낮습니다. 약간 느려지거나 약간 더 나은 반증 예제를 볼 수도 있습니다.

### 3.44.22 - 2018-01-23

이 릴리스는 의존성 문제를 수정합니다. 이전에는 오래된 버전의 [attrs](https://pypi.org/project/attrs/)와 함께 Hypothesis를 설치할 수 있었고, 이 경우 hypothesis를 임포트하려는 즉시 `TypeError`가 발생했습니다. 구체적으로는 attrs 16.0.0 이상이 필요합니다.

Hypothesis는 이제 설치 시 올바른 버전의 attrs를 요구합니다.

### 3.44.21 - 2018-01-22

이 변경은 Hypothesis가 탐색을 안내하는 데 사용할 구조 정보를 추가합니다.

대체로 큰 차이는 보이지 않을 것입니다. 느낄 가능성이 가장 높은 두 가지 영향은 다음과 같습니다:

1. Hypothesis가 통과하는 테스트에 대해 데이터베이스에 예제를 약간 더 많이 저장합니다.
2. Hypothesis가 이전에 놓치던 새로운 버그를 *찾을 수도* 있지만, 아마 그렇지는 않을 것입니다(이는 향후 작업을 지원하기 위한 기능의 기본 구현입니다. 그 자체로도 유용하지만, 단독으로 *매우* 유용하지는 않습니다).

### 3.44.20 - 2018-01-21

Hypothesis가 내부 표현에서 예제의 경계에 관한 일부 정보를 추적하는 방식을 변경하는 작은 리팩터링 릴리스입니다.

동작에서 큰 차이를 보기는 어렵겠지만, 일반적인 테스트 실행 중에는 메모리 사용량과 실행 시간이 모두 약간 줄어들 수 있고, 실패할 때는 Hypothesis가 실패 예제를 조금 더 일찍 출력할 수 있습니다.

### 3.44.19 - 2018-01-21

모든 컬렉션 전략의 기본 `average_size`를 계산하는 방식을 변경합니다. 이전에는 `average_size`를 설정하지 않고 `max_size`를 설정하면 평균 크기가 기본값보다 커지므로, 데이터 생성이 오히려 *느려지는* 역설적으로 보이는 효과가 있었습니다. 이제 `max_size`를 설정하면 기본값이 그대로 유지되거나 기본값보다 낮아집니다.

현재 이 문제를 겪고 있다면 테스트가 상당히 빨라질 수 있습니다. 그렇지 않다면 아마 아무 영향이 없을 것입니다.

### 3.44.18 - 2018-01-20

데이터 생성 구조가 앞서 생성된 값에 의존하는 경우(예: [`.flatmap()`](reference/strategies.md#hypothesis.strategies.SearchStrategy.flatmap "hypothesis.strategies.SearchStrategy.flatmap")이나 [`composite()`](reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite")를 사용할 때)를 Hypothesis가 감지하는 방식을 변경하는 작은 리팩터링 릴리스입니다. 동작에 관찰할 수 있는 영향은 없어야 합니다.

### 3.44.17 - 2018-01-15

이 릴리스는 내부 문서의 오타를 수정하며, 사용자에게 보이는 영향은 없습니다.

### 3.44.16 - 2018-01-13

이 릴리스는 재귀 자료 구조에 대한 테스트 케이스 축소를 개선합니다. Hypothesis는 이제 전략이 자신을 재귀적으로 호출할 때마다(보통 [`deferred()`](reference/strategies.md#hypothesis.strategies.deferred "hypothesis.strategies.deferred")를 사용하기 때문에 발생합니다) 임의의 재귀 호출이 최상위 값을 대체할 수 있음을 보장합니다. 예를 들어 트리 구조가 주어지면 Hypothesis는 항상 이를 서브트리로 대체해 봅니다.

또한 일부 상황에서 테스트 케이스 축소 속도를 크게 높일 수 있는 새로운 휴리스틱을 도입합니다. Hypothesis는 다른 전략 안에서 뽑은 원소를 가능한 최솟값으로 즉시 대체하는 일을 더 잘할 것입니다.

### 3.44.15 - 2018-01-13

[`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")은 이제 이진 트리 같은 재귀 타입을 해석할 수 있습니다([issue #1004](https://github.com/HypothesisWorks/hypothesis/issues/1004)). 타입이 아닌 인수의 감지도 개선되어, [**전방 참조**](https://peps.python.org/pep-0484/#forward-references)가 관련된 많은 경우에 더 나은 오류 메시지가 제공됩니다.

### 3.44.14 - 2018-01-08

이 릴리스는 [3.44.6](#v3-44-6)의 최적화가 일부 경우에 동작하지 않게 하던 축소기의 버그를 수정합니다. 필터링된 예제가 중첩된 경우(예: 어떤 범위의 정수 세트) 올바르게 동작하지 않았을 것입니다.

이것이 정확성 문제로 이어지지는 않았겠지만, 축소가 필요 이상으로 느렸을 수 있습니다.

### 3.44.13 - 2018-01-08

이 릴리스는 [`integers()`](reference/strategies.md#hypothesis.strategies.integers "hypothesis.strategies.integers")에서 뽑은 값의 평균 비트 길이를 훨씬 작게 변경합니다. 또한 이제 부호보다 크기를 먼저 고려하도록 축소 순서를 변경합니다. 예를 들어 +10보다 -1이 선호됩니다.

정수를 위한 새로운 내부 형식이 잘 동작하려면 최소화기를 일부 변경해야 했으므로, 관련 없는 영역에서도 예제 품질이 다소 개선될 수 있습니다.

### 3.44.12 - 2018-01-07

Hypothesis의 가중 샘플링 내부 구현을 변경합니다. 예제의 분포와 품질에 영향을 주겠지만, 다른 영향은 보이지 않을 것입니다.

### 3.44.11 - 2018-01-06

Hypothesis가 중복 예제 생성을 피하고 탐색 공간의 새로운 영역을 찾는 방식에 관한 일부 내부 구현의 변경입니다.

그 결과로 큰 차이를 보기는 어렵겠지만, 내부 단언이 이론적으로 발생할 수 있던 버그를 수정하며, 예제 분포에 사소한 영향을 주므로 이전에 놓친 버그를 찾을 가능성도 있습니다.

### 3.44.10 - 2018-01-06

이 패치는 디버깅이 비활성화된 경우 디버그 문을 만들지 않습니다. 프로파일링에 따르면 성능이 5-10% 개선됩니다([issue #1040](https://github.com/HypothesisWorks/hypothesis/issues/1040)).

### 3.44.9 - 2018-01-06

이 패치는 [최근 업스트림에서 수정된](https://code.djangoproject.com/ticket/28201) 데이터베이스 문제 때문에, Django [`CharField`](https://docs.djangoproject.com/en/stable/ref/models/fields/#django.db.models.CharField)와 [`TextField`](https://docs.djangoproject.com/en/stable/ref/models/fields/#django.db.models.TextField)에 대해 자동으로 만들어지는 전략에서 null 문자(`'\x00'`)를 차단 목록에 넣습니다(Hypothesis [issue #1045](https://github.com/HypothesisWorks/hypothesis/issues/1045)).

### 3.44.8 - 2018-01-06

이 릴리스는 지역 최솟값을 피하기 위해 Hypothesis 축소기를 약간 덜 탐욕적으로 만듭니다. 막히면 이전에 최종 예제로 반환했을 예제 주변을 조금 탐색하여 축소를 이어 갈 새로운 출발점을 찾아봅니다. 이는 일부 경우, 특히 테스트 데이터의 부분 사이에 의존성이 있어 Hypothesis가 진행하기 어려운 경우 예제 품질을 개선할 것입니다.

### 3.44.7 - 2018-01-04

이 릴리스는 hypothesis-django 확장에 [Django 2](https://www.djangoproject.com/weblog/2017/dec/02/django-20-released/) 지원을 추가합니다.

이 릴리스는 Django 팀이 더 이상 지원하지 않는 Django 1.10에 대한 지원을 중단합니다.

### 3.44.6 - 2018-01-02

이 릴리스는 입력의 중복 부분을 버리는 데 사용할 수 있는 큰 축소를 더 잘 감지하여 많은 예제에서 테스트 케이스 축소 속도를 높입니다. 필터링을 사용하는 예제와 일부 정수 범위에서 특히 두드러질 것입니다.

### 3.44.5 - 2018-01-02

새해 복 많이 받으세요!

소스의 모든 저작권 헤더의 연도 범위에 2018년을 포함하도록 업데이트하는 동작 변경 없는 릴리스입니다.

### 3.44.4 - 2017-12-23

이 릴리스는 캐싱이 망가져 테스트가 최대 6% 느려지던 [issue #1041](https://github.com/HypothesisWorks/hypothesis/issues/1041)을 수정합니다.

### 3.44.3 - 2017-12-21

이 릴리스는 앞서 뽑은 예제가 나중에 뽑는 데이터의 양에 영향을 줄 수 있는 경우(예: composite에서 길이 매개변수를 뽑은 후 그만큼의 원소를 뽑는 경우)의 축소기를 개선합니다. 이런 경우에 발견되는 예제는 이제 최소에 훨씬 더 가까울 것입니다.

### 3.44.2 - 2017-12-20

Hypothesis가 내부적으로 예제 집합을 관리하는 방식을 변경하는 순수 리팩터링 릴리스입니다. 외부에서 보이는 영향은 없어야 합니다.

### 3.44.1 - 2017-12-18

이 릴리스는 [issue #997](https://github.com/HypothesisWorks/hypothesis/issues/997)을 수정합니다. 일부 상황에서 Hypothesis로 실행한 테스트의 본문이, 실제로 실행되었고 테스트 파일 밖에서 호출한 코드는 정상적으로 표시되는데도 coverage에서 표시되지 않던 문제입니다.

### 3.44.0 - 2017-12-17

이 릴리스는 새 기능인 [`@reproduce_failure`](reference/api.md#hypothesis.reproduce_failure "hypothesis.reproduce_failure") 데코레이터를 추가합니다. 이 데코레이터는 머신 간에 예제 데이터베이스를 공유하지 않고도 Hypothesis의 예제 바이너리 형식을 사용하여 문제를 로컬에서 쉽게 재현할 수 있도록 설계되었습니다.

시드가 출력되는 시점도 변경됩니다:

- 일반적인 반증 예제에 대해서는 더 이상 시드가 출력되지 않습니다. 이제 모든 경우에 이를 재현할 적절한 방법이 있으므로 시드는 잡음만 더하기 때문입니다.
- 데이터베이스의 예제를 재사용할 때는 다시 시드가 출력됩니다. 이 시나리오에서 상태 검사 실패가 이제 더 신뢰할 수 있게 되어 거의 항상 동작할 것이기 때문입니다.

이 작업은 [Smarkets](https://smarkets.com/)의 자금 지원을 받았습니다.

### 3.43.1 - 2017-12-17

이 릴리스는 Hypothesis의 데이터베이스 관리에 있던 버그를 수정합니다. 축소 과정에서 발견된 예제가 서로 다른 원인을 가진 것으로 표시되는 방식으로 저장되어, 다음 테스트를 시작할 때 모두 재시도되었습니다. 이제 구현된 의도한 동작은 이 예제들 중 제한된 부분 집합만 재시도하는 것입니다.

### 3.43.0 - 2017-12-17

[`HypothesisDeprecationWarning`](reference/api.md#hypothesis.errors.HypothesisDeprecationWarning "hypothesis.errors.HypothesisDeprecationWarning")은 이제 사용자를 대상으로 하는 경고에 대한 [**PEP 565**](https://peps.python.org/pep-0565/)의 권장 사항에 따라 [`DeprecationWarning`](../python/builtins/exceptions.md#DeprecationWarning "(in Python v3.15)") 대신 [`FutureWarning`](../python/builtins/exceptions.md#FutureWarning "(in Python v3.15)")을 상속합니다([issue #618](https://github.com/HypothesisWorks/hypothesis/issues/618)). 기본 경고 설정을 변경하지 않았다면, 이제 첫 번째 [`HypothesisDeprecationWarning`](reference/api.md#hypothesis.errors.HypothesisDeprecationWarning "hypothesis.errors.HypothesisDeprecationWarning")만이 아니라 서로 다른 경고를 각각 보게 됩니다.

### 3.42.2 - 2017-12-12

이 패치는 전략의 인수로 사용된 list나 tuple 하위 타입의 인스턴스가 tuple로 강제 변환되던 [issue #1017](https://github.com/HypothesisWorks/hypothesis/issues/1017)을 수정합니다.

### 3.42.1 - 2017-12-10

이 릴리스에는 코드를 읽기 더 쾌적하게 하고 큰 예제를 약간 더 빠르게 축소할 수 있는 내부 정리가 포함되어 있습니다.

### 3.42.0 - 2017-12-09

이 릴리스는 `faker-extra`를 사용 중단합니다. 이는 과도기용 전략으로 설계되었지만 예제 축소나 커버리지 유도 탐색을 지원하지 않습니다.

### 3.41.0 - 2017-12-06

[`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from")은 이제 1차원 numpy ndarray에서 샘플링할 수 있습니다. 다차원 ndarray에서 샘플링하면 여전히 사용 중단 경고가 발생합니다. 이 패치에 대해 Charlie Tanksley님께 감사드립니다.

### 3.40.1 - 2017-12-04

이 릴리스는 두 가지를 변경합니다:

- Hypothesis가 축소에 사용하는 일부 메타데이터를 지연 계산합니다. 더 이상 필요하지 않은 정보를 계산하지 않으므로 테스트 케이스 생성 성능이 조금 빨라질 것입니다.
- 특정 부류의 중첩된 예제에 대한 축소기를 개선합니다. 예를 들어 리스트의 리스트를 축소할 때, 축소기는 이제 인접한 두 리스트를 하나의 리스트로 이어 붙일 수 있습니다. 이 변경의 결과로, 발견된 최소 예제가 큰 경우 축소가 다소 느려질 수 있습니다.

### 3.40.0 - 2017-12-02

이 릴리스는 Hypothesis에 시드를 설정하는 다양한 방법이 예제 데이터베이스와 상호 작용하는 방식을 개선합니다:

- [`seed()`](reference/api.md#hypothesis.seed "hypothesis.seed")와 함께 예제 데이터베이스를 사용하는 것은 이제 사용 중단되었습니다. 그렇게 하고 있다면 `database=None`을 설정해야 합니다. 이 경고는 `@seed`를 사용하는 동안 실제로 데이터베이스에서 예제를 불러온 경우에만 발생합니다.
- [`derandomize`](reference/api.md#hypothesis.settings.derandomize "hypothesis.settings.derandomize")는 `@seed`와 같은 방식으로 동작합니다.
- `--hypothesis-seed`를 사용하면 데이터베이스 사용이 비활성화됩니다.
- 테스트가 데이터베이스의 예제를 사용했다면, 동작하지 않을 것이므로 시드를 사용한 재현을 제안하지 않습니다.

이 작업은 [Smarkets](https://smarkets.com/)의 자금 지원을 받았습니다.

### 3.39.0 - 2017-12-01

이 릴리스는 테스트 케이스에서 가능한 가장 작은 “자연스러운” 예제가 매우 큰지 확인하는 새로운 상태 검사를 추가합니다. 이런 경우 Hypothesis는 좋지 않은 예제를 생성하고 상당히 느려지는 경향이 있습니다.

이 작업은 [Smarkets](https://smarkets.com/)의 자금 지원을 받았습니다.

### 3.38.9 - 2017-11-29

Hypothesis 전략의 축소 동작에 관한 문서를 개선하는 문서 릴리스입니다.

### 3.38.8 - 2017-11-29

이 릴리스는 `exclude_characters`를 사용할 때 [`characters()`](reference/strategies.md#hypothesis.strategies.characters "hypothesis.strategies.characters")의 성능과, 부정 문자 클래스를 사용할 때 [`from_regex()`](reference/strategies.md#hypothesis.strategies.from_regex "hypothesis.strategies.from_regex")의 성능을 개선합니다.

여기에서 수정한 문제는 [Smarkets](https://smarkets.com/)의 자금 지원을 받은 작업 과정에서 발견되었습니다.

### 3.38.7 - 2017-11-29

[`re.VERBOSE`](../python/library/re.md#re.VERBOSE "(in Python v3.15)") 플래그 처리에 버그가 있던 [`from_regex()`](reference/strategies.md#hypothesis.strategies.from_regex "hypothesis.strategies.from_regex")의 패치 릴리스입니다([issue #992](https://github.com/HypothesisWorks/hypothesis/issues/992)). 이제 정규식을 파싱할 때 플래그가 올바르게 처리됩니다.

### 3.38.6 - 2017-11-28

이 패치는 [unify](https://pypi.org/project/unify/)의 업데이트에 따라 몇몇 바이트 문자열 리터럴을 큰따옴표에서 작은따옴표로 변경합니다. 사용자에게 보이는 변경은 없습니다.

### 3.38.5 - 2017-11-23

데코레이터 안에서 정의된 람다를 사용하는 전략의 repr이 람다 소스를 포함하도록 수정합니다.

이 문제는 주로 [통계](reference/integrations.md#statistics) 기능을 사용할 때 보였을 것입니다. 예를 들어 필터링에 사용한 람다의 본문이 `<unknown>`으로 표시되었을 것입니다. 여전히 발생할 수 있지만 이제는 덜 자주 발생할 것입니다.

### 3.38.4 - 2017-11-22

이 릴리스는 보고되는 [통계](reference/integrations.md#statistics)를 업데이트하여, 테스트 실행 시간 중 (테스트 실행이 아니라) 데이터 생성에 쓰인 시간의 대략적인 비율을 표시합니다.

이 작업은 [Smarkets](https://smarkets.com/)의 자금 지원을 받았습니다.

### 3.38.3 - 2017-11-21

CI에서 코드 예제를 doctest로 실행하여 최신 상태임을 보장하는 문서 릴리스입니다([issue #711](https://github.com/HypothesisWorks/hypothesis/issues/711)).

### 3.38.2 - 2017-11-21

이 릴리스는 [`data()`](reference/strategies.md#hypothesis.strategies.data "hypothesis.strategies.data")와 함께 사용할 때 [`deadline`](reference/api.md#hypothesis.settings.deadline "hypothesis.settings.deadline") 설정의 동작을 변경합니다. `data.draw` 호출 안에서 보낸 시간은 더 이상 데드라인 시간에 포함되지 않습니다.

이 작업에 필요한 일부 리팩터링의 부수 효과로, 불안정한 테스트를 처리하는 방식이 약간 변경되었습니다. 큰 차이를 보기는 어렵겠지만 일부 오류 메시지가 변경되었을 것입니다.

이 작업은 [Smarkets](https://smarkets.com/)의 자금 지원을 받았습니다.

### 3.38.1 - 2017-11-21

이 패치에는 사용자에게 보이지 않는 다양한 리팩터링이 포함되어 있으며, 간접 임포트부터 주석의 오타에 이르는 여러 사소한 흠을 제거합니다.

### 3.38.0 - 2017-11-18

이 릴리스는 [`HealthCheck`](reference/api.md#hypothesis.HealthCheck "hypothesis.HealthCheck") 시스템을 여러 작은 방식으로 개편합니다. 새 기능은 추가하지 않지만, 어떤 테스트가 상태 검사에 실패할 가능성이 있는지를 바꾸므로 마이너 릴리스입니다.

가장 눈에 띄는 영향은 이전에 상태 검사에 실패하던 일부 테스트가 이제 통과하고, 통과하던 일부 테스트가 실패한다는 것입니다. 이는 모두 정확도의 개선이어야 합니다. 구체적으로는 다음과 같습니다:

- 새로운 실패는 대개 이제 테스트 본문 안의 [`data()`](reference/strategies.md#hypothesis.strategies.data "hypothesis.strategies.data")와 [`assume()`](reference/api.md#hypothesis.assume "hypothesis.assume") 사용 같은 것을 고려하기 때문입니다.
- 새로운 실패는 일부 부류의 예제에서 데이터 생성 성능을 측정하던 방식이 실제 데이터 생성보다 인위적으로 빨랐기 *때문일 수도* 있습니다(성능 상태 검사에 걸리는 대부분의 예제에서는 그 반대일 것입니다).
- 상태 검사에 실패하던 테스트가 이제 통과하는 것은, 상태 검사 시스템이 Hypothesis의 주 데이터 생성과 미묘하게 다른 방식으로 실행되었고 큰 예제 지원 등 일부 지원이 부족했기 때문입니다.

데이터 생성이 특히 느리다면, 별도의 상태 검사 단계가 더 이상 없으므로 테스트가 다소 빨라질 수도 있습니다. 이는 실패한 테스트를 다시 실행할 때 특히 두드러질 것입니다.

이 작업은 [Smarkets](https://smarkets.com/)의 자금 지원을 받았습니다.

### 3.37.0 - 2017-11-12

일부 상태 검사 관련 기능에 대한 사용 중단 릴리스입니다.

다음은 이제 사용 중단되었습니다:

- [`suppress_health_check`](reference/api.md#hypothesis.settings.suppress_health_check "hypothesis.settings.suppress_health_check")에 `HealthCheck.exception_in_generation`을 전달하는 것. 전달하더라도 더 이상 아무 동작도 하지 않습니다. 데이터 생성 중에 발생하는 모든 오류는 이제 상태 검사 메커니즘을 거치지 않고 즉시 다시 발생합니다.
- [`suppress_health_check`](reference/api.md#hypothesis.settings.suppress_health_check "hypothesis.settings.suppress_health_check")에 `HealthCheck.random_module`을 전달하는 것. 오랫동안 아무 동작도 하지 않았지만 명시적으로 사용 중단된 적은 없습니다. Hypothesis는 [`@given`](reference/api.md#hypothesis.given "hypothesis.given") 테스트를 실행할 때 항상 random 모듈에 시드를 설정하므로, 이는 더 이상 오류가 아니며 억제해도 아무 일도 하지 않습니다.
- [`suppress_health_check`](reference/api.md#hypothesis.settings.suppress_health_check "hypothesis.settings.suppress_health_check")에 [`HealthCheck`](reference/api.md#hypothesis.HealthCheck "hypothesis.HealthCheck")가 아닌 값을 전달하는 것. 이전에는 허용되었지만 유용한 동작을 한 적은 없습니다.

또한 [`suppress_health_check`](reference/api.md#hypothesis.settings.suppress_health_check "hypothesis.settings.suppress_health_check")로 이터러블이 아닌 값을 전달하면 이제 즉시 오류가 발생합니다(올바르게 동작한 적은 없겠지만 이전에는 더 나중에 실패했을 것입니다). 일부 유효성 검사 오류 메시지도 업데이트되었습니다.

이 작업은 [Smarkets](https://smarkets.com/)의 자금 지원을 받았습니다.

### 3.36.1 - 2017-11-10

주로 Hypothesis 자체의 테스트와 관련된 야크 털 깎기(yak shaving) 릴리스입니다.

[`getfullargspec()`](../python/library/inspect.md#inspect.getfullargspec "(in Python v3.15)")은 Python 3.5에서 사용 중단된 것으로 문서화되었지만 실제로 경고를 내보낸 적은 없습니다. 따라서 이 (존재하지 않는) 경고를 억제하던 코드를 제거했습니다.

이제 `DeprecationWarning`을 오류로 취급하여 테스트를 실행하며, 그 결과 자체 테스트를 조금 변경했습니다. 이를 위해서는 [coverage](https://pypi.org/project/coverage/)와 [execnet](https://pypi.org/project/execnet/)([pytest-xdist](https://pypi.org/project/pytest-xdist/)를 통한 테스트 시점 의존성)에도 비슷한 업스트림 업데이트가 필요했습니다.

Hypothesis 자체에는 사용자에게 보이는 변경이 없지만, 자신의 테스트에서도 사용 중단을 오류로 취급하는 것을 고려해 보기를 권장합니다.

### 3.36.0 - 2017-11-06

이 릴리스는 공개 API에 설정 하나를 추가하고 내부를 일부 정리합니다:

- [`derandomize`](reference/api.md#hypothesis.settings.derandomize "hypothesis.settings.derandomize") 설정이 이제 문서화되었습니다([issue #890](https://github.com/HypothesisWorks/hypothesis/issues/890))
- Hypothesis의 모든 ‘예외 타입 없는 except’를 제거하고 금지했습니다([issue #953](https://github.com/HypothesisWorks/hypothesis/issues/953))
- `strict` 설정을 사용 중단된 것으로 문서화하고, 문서가 코드의 사용 중단과 항상 일치하도록 빌드를 업데이트했습니다.

### 3.35.0 - 2017-11-06

이 마이너 릴리스는 [`uuids()`](reference/strategies.md#hypothesis.strategies.uuids "hypothesis.strategies.uuids")가 특정 버전의 [`UUID`](../python/library/uuid.md#uuid.UUID "(in Python v3.15)")를 생성하도록 제한하는 것을 지원합니다([issue #721](https://github.com/HypothesisWorks/hypothesis/issues/721)).

이 기능에 대해 Dion Misic님께 감사드립니다.

### 3.34.1 - 2017-11-02

이 패치는 [`just(callable())`](reference/strategies.md#hypothesis.strategies.just "hypothesis.strategies.just") 대신 [`builds(callable)`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")를 제안하도록 문서를 업데이트합니다.

### 3.34.0 - 2017-11-02

Hypothesis는 이제 대상에 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")을 두 번 이상 적용하면 사용 중단 경고를 내보냅니다.

[`@given`](reference/api.md#hypothesis.given "hypothesis.given")을 반복해서 적용하면 대상이 여러 번 래핑됩니다. 각 래퍼는 가능한 매개변수 공간을 따로 탐색합니다. 이는 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")을 한 번만 호출하는 것과 동등하지만 훨씬 더 비효율적입니다.

예를 들어 `@given(booleans()) @given(integers())` 대신 `@given(booleans(), integers())`라고 쓸 수 있습니다

### 3.33.1 - 2017-11-02

버그 수정 릴리스입니다:

- [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")는 대상의 필수 위치 인수가 이미 [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")에 위치 인수로 주어졌더라도 타입 힌트에서 전략을 추론하려 했습니다([issue #946](https://github.com/HypothesisWorks/hypothesis/issues/946)). 이제는 누락된 필수 인수만 추론합니다.
- 내부 인트로스펙션 함수가 바운드 메서드에 대해 `self`를 필수 인수로 잘못 보고했으며, 이는 [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")에도 영향을 주었을 수 있습니다. 이제는 제대로 압니다.

### 3.33.0 - 2017-10-16

이 릴리스는 더 많은 Django 필드 타입에 대한 전략 추론을 지원합니다. 이제 Date, Time, Duration, Slug, IP Address, UUID 필드의 인수를 생략할 수 있습니다. ([issue #642](https://github.com/HypothesisWorks/hypothesis/issues/642))

그룹화된 선택지가 있는 필드의 전략 생성은 이제 그룹 이름에서 선택하는 대신 각 그룹의 선택지에서 선택합니다.

### 3.32.2 - 2017-10-15

이 패치는 Hypothesis 1.7.1에서 실험적으로 도입된 `mergedb` 도구를 제거합니다. 이 도구는 실제로 동작한 적이 없으며, 새로운 [Hypothesis 예제 데이터베이스](reference/api.md#database)는 그런 도구가 필요 없도록 설계되었습니다.

### 3.32.1 - 2017-10-13

이 패치에는 열거형 기반 전략에 대한 두 가지 개선이 있습니다.

- [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")은 이제 [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from")에 위임하여 열거형을 올바르게 처리합니다. 이전에는 `Enum.__init__`에 필수 인수가 없다는 점을 보고 [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")에 위임했으며, 이는 이후 실패했습니다.
- [`enum.Flag`](../python/library/enum.md#enum.Flag "(in Python v3.15)")에서 샘플링할 때 멤버의 조합도 생성합니다. 예를 들어 `Flag('Permissions', 'READ, WRITE, EXECUTE')`의 경우 이제 `Permissions.READ`, `Permissions.READ|WRITE` 등을 생성할 수 있습니다.

### 3.32.0 - 2017-10-09

pypy에서 실행할 때 `use_coverage` 설정의 기본값을 True로 변경합니다(CPython에서는 이미 True였습니다).

이전에는 너무 느릴 것으로 예상하여 False로 설정했지만, 최근 벤치마크에 따르면 실제로 pypy에서 이 기능의 성능은 꽤 받아들일 만합니다. CPython보다 느릴 때도 있고 빠를 때도 있지만, 어느 쪽이든 일반적으로 2배 이내입니다.

### 3.31.6 - 2017-10-08

이 패치는 Numpy dtype에서 추론한 전략의 품질을 개선합니다:

- 정수 dtype은 (부호가 아닌) 비트의 상위 절반이 0으로 설정된 예제를 생성했습니다. 추론된 전략은 이제 표현 가능한 모든 정수를 만들 수 있습니다.
- 고정 너비 유니코드 및 바이트 문자열 dtype은 이제 내부 예제 길이를 제한하며, 이에 따라 예제와 축소의 품질이 개선될 것입니다.
- Numpy 배열은 내부적으로 고정 크기 문자열만 저장할 수 있으며, 더 짧은 문자열은 오른쪽을 null 바이트로 채워 허용합니다. 이러한 값은 배열에서 결코 다시 가져올 수 없으므로 추론된 문자열 전략은 더 이상 이를 생성하지 않습니다. 쓸모없는 값을 건너뛰어 축소 성능이 개선됩니다.

이는 이미 Hypothesis에서 유용했습니다. Pandas 지원에서 오버플로 버그를 발견했으며, 그 결과 [`indexes()`](reference/strategies.md#hypothesis.extra.pandas.indexes "hypothesis.extra.pandas.indexes")와 [`range_indexes()`](reference/strategies.md#hypothesis.extra.pandas.range_indexes "hypothesis.extra.pandas.range_indexes")는 이제 `min_size`와 `max_size`가 0 이상인지 검사합니다.

### 3.31.5 - 2017-10-08

이 릴리스는 `use_coverage` 설정이 True인 테스트의 성능 문제를 수정합니다.

테스트는 커버하는 코드의 양에 비례하여 느려집니다. 이는 여전히 마찬가지지만, 이제 그 계수가 충분히 낮아 느낄 수 없을 것입니다. 이전에는 계수가 컸고 [3.30.4](#v3-30-4)에서 훨씬 더 커졌습니다.

### 3.31.4 - 2017-10-08

[`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")은 [`NewType`](../python/library/typing.md#typing.NewType "(in Python v3.15)")을 전달받으면 매우 혼란스러운 오류와 함께 실패했습니다([issue #901](https://github.com/HypothesisWorks/hypothesis/issues/901)). 이제 이러한 의사 타입이 올바르게 언래핑되며, 전략 추론이 예상대로 동작합니다.

### 3.31.3 - 2017-10-06

이 릴리스는 예제당 고정 오버헤드를 줄이도록 coverage 사용을 조금 최적화합니다. 이는 아마 테스트 자체가 상당히 빠른 예제에서만 느낄 수 있을 것입니다. 아무것도 테스트하지 않는 빈 테스트에서는 최대 4배까지 빨라질 수 있습니다(그래도 coverage를 사용하지 않을 때보다는 여전히 상당히 느립니다). 더 현실적인 테스트에서는 속도 향상이 그보다 작을 가능성이 높습니다.

### 3.31.2 - 2017-09-30

이 릴리스는 문서, 특히 docs/settings.rst 페이지와 여러 설정의 인라인 문서에 있는 일부 서식과 작은 오타 및 문법 문제를 수정합니다.

### 3.31.1 - 2017-09-30

이 릴리스는 축소 과정과 더 잘 어울리도록 데드라인 처리를 개선합니다. 이로써 [issue #892](https://github.com/HypothesisWorks/hypothesis/issues/892)가 수정됩니다.

여기에는 두 가지 변경이 포함됩니다:

1. 최초 생성과 축소 중에는 데드라인을 높이고, 최종 재실행에서는 설정된 값으로 낮춥니다. 이렇게 하면 데드라인을 더 큰 폭으로 초과하는 예제에만 주목하게 되어 예제의 신뢰성이 높아집니다.
2. 위의 조치에도 불구하고 재실행이 첫 실행보다 상당히 빨라 테스트가 여전히 불안정해지면, 이제 오류 메시지가 이 문제의 성격을 더 명시적으로 설명하고 최초 테스트 실행 시간과 새 테스트 실행 시간을 모두 포함합니다.

또한 이 릴리스는 deadline 설정이 적용되는 위치를 더 명시적으로 나타내도록 문서를 약간 명확하게 합니다.

이 작업은 [Smarkets](https://smarkets.com/)의 자금 지원을 받았습니다.

### 3.31.0 - 2017-09-29

이 릴리스는 [**2017-09-29에 지원이 종료된**](https://peps.python.org/pep-0398/) Python 3.3에 Hypothesis가 설치되는 것을 차단합니다.

이는 하위 유지 관리자 외에는 관심을 가질 만한 내용이 아닙니다. 영향을 받는다면 가능한 한 빨리 안전한 버전의 Python으로 옮기거나, 최소한 상용 지원을 알아보세요.

### 3.30.4 - 2017-09-27

이 릴리스는 여러 가지를 변경합니다:

1. 커버리지 정보를 사용하여 흥미로운 예제를 찾는 Hypothesis의 능력을 크게 개선합니다.
2. 기본 [`max_examples`](reference/api.md#hypothesis.settings.max_examples "hypothesis.settings.max_examples") 설정을 200에서 100으로 줄입니다. 개선된 알고리즘 덕분에 같은 수준의 테스트에 일반적으로 더 적은 예제가 필요하고 흥미로운 동작을 충분히 더 잘 커버한다는 점을 활용한 것이며, coverage에서 실행할 때의 성능 문제도 일부 상쇄합니다.
3. Hypothesis는 항상 거의 최소화된 예제로 테스트를 시작하려고 합니다.

1의 새로운 알고리즘은 coverage를 꺼도 적용되는 Hypothesis의 저수준 데이터 생성도 일부 변경합니다. 대체로 생성되는 데이터의 총량을 줄이므로 테스트 성능이 다소 개선될 것입니다. 이것과 3을 합치면 테스트 실행 시간이 눈에 띄게 줄어들 것입니다(얼마나 줄어드는지는 테스트와 예제 크기가 성능에 미치는 영향에 따라 다릅니다. 데이터 생성이 대부분을 차지하는 벤치마크에서는 최대 2배의 성능 개선을 확인했지만, 그 정도로 클 가능성은 낮습니다.

### 3.30.3 - 2017-09-25

이 릴리스는 문서, 특히 docs/details.rst 페이지와 거기에서 링크된 일부 인라인 문서에 있는 일부 서식과 작은 오타 및 문법 문제를 수정합니다.

### 3.30.2 - 2017-09-24

이 릴리스는 `hypothesis.strategies`의 함수에 대한 Hypothesis의 캐싱 방식을 변경합니다. 이전에는 매우 적극적으로 캐싱했고 캐시 항목이 제거되는 일이 없었습니다. 이제는 사용 빈도가 가장 낮고 가장 오래전에 사용된 키를 무효화하는 정책을 채택하며, 어떤 전략을 캐싱할지에 대해서도 다소 더 보수적입니다.

[`.flatmap()`](reference/strategies.md#hypothesis.strategies.SearchStrategy.flatmap "hypothesis.strategies.SearchStrategy.flatmap")이나 [`composite()`](reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite")를 사용하는 등 동적 값을 기반으로 전략을 만드는 작업은 메모리를 훨씬 적게 사용합니다.

### 3.30.1 - 2017-09-22

이 릴리스는 이미 실행 중인 coverage 인스턴스 안에서 `use_coverage=True` 설정으로 실행할 때, coveragerc가 제외한 파일을 Hypothesis가 바깥쪽 coverage의 보고서에 자주 포함하던 버그를 수정합니다.

### 3.30.0 - 2017-09-20

이 릴리스는 두 가지 새 기능을 도입합니다:

- 테스트가 상태 검사 실패나 반증 예제로 실패하면, 테스트가 이미 고정 시드로 실행 중이 아닌 한 Hypothesis가 그 실패로 이어진 시드를 출력합니다. 그러면 [`@seed`](reference/api.md#hypothesis.seed "hypothesis.seed") 데코레이터나 (pytest를 실행하는 경우) `--hypothesis-seed`를 사용하여 실패를 다시 만들 수 있습니다.
- [pytest](https://pypi.org/project/pytest/) 사용자는 `--hypothesis-seed` 명령줄 인수를 전달하여 [`@given`](reference/api.md#hypothesis.given "hypothesis.given") 기반 테스트에 사용할 시드를 지정할 수 있습니다.

이 작업은 [Smarkets](https://smarkets.com/)의 자금 지원을 받았습니다.

### 3.29.0 - 2017-09-19

이 릴리스에서 Hypothesis는 커버리지를 인식하게 됩니다. 이제 모든 테스트 본문을 coverage에서 실행하고, 이 정보를 사용하여 테스트를 안내합니다.

(성능 때문이든 추적 함수와의 상호 작용 때문이든) coverage 활성화에 민감한 코드를 테스트하려는 경우 `use_coverage` 설정을 사용하여 이 동작을 비활성화할 수 있습니다.

이 기능의 주요 이점은 다음과 같습니다:

- Hypothesis는 이제 발견한 예제가 특정 줄이나 분기를 커버하는 것을 관찰하고, 나중을 위해 이를 데이터베이스에 저장합니다.
- Hypothesis는 이 정보를 어느 정도 활용하여 탐색 공간의 탐색을 안내하고 찾아내는 예제를 개선합니다(현재는 매우 가볍게만 사용되며 향후 릴리스에서 크게 개선될 것입니다).

다음과 같은 부수 효과도 있습니다:

- Hypothesis는 이제 [coverage](https://pypi.org/project/coverage/) 패키지에 설치 시점 의존성을 갖습니다.
- 이미 coverage에서 Hypothesis를 실행하고 있는 테스트는 더 빨라질 가능성이 높습니다.
- coverage에서 실행하고 있지 않은 테스트는 이제 기본적으로 테스트 본문을 coverage에서 실행합니다.

이 기능은 pypy에서 부분적으로만 지원됩니다. CPython보다 상당히 느려 기본적으로 꺼져 있지만, 사용하고 싶다면 여전히 올바르게 동작할 것입니다.

### 3.28.3 - 2017-09-18

이 릴리스는 Hypothesis가 전략의 특정 속성을 계산하는 방식에 영향을 주는 내부 변경입니다.

주된 효과는 [`deferred()`](reference/strategies.md#hypothesis.strategies.deferred "hypothesis.strategies.deferred")를 사용하면 때때로 내부 단언 오류가 발생할 수 있던 버그를 수정하는 것입니다. 그러나 이 버그를 수정하는 데 Hypothesis가 특정 구성 요소를 처리하는 방식에 대한 다소 깊은 변경이 포함되었으므로, 추가적인 연쇄 효과를 느낄 수 있습니다.

특히 값을 전혀 생성할 수 없는 전략에서 데이터를 뽑는 방식이 이전보다 더 일찍 중단하도록 변경되었습니다. 이로 인해 특정 테스트가 빨라질 수 있지만, 이미 Unsatisfiable로 실패하고 있지 않던 테스트에서는 실제로 큰 차이를 만들 가능성이 낮습니다.

### 3.28.2 - 2017-09-18

[`hypothesis.extra.pandas`](reference/strategies.md#module-hypothesis.extra.pandas "hypothesis.extra.pandas") 문서가 [`columns()`](reference/strategies.md#hypothesis.extra.pandas.columns "hypothesis.extra.pandas.columns") 대신 [`column()`](reference/strategies.md#hypothesis.extra.pandas.column "hypothesis.extra.pandas.column")을 잘못 언급하던 버그를 수정하는 패치 릴리스입니다.

### 3.28.1 - 2017-09-16

리팩터링 릴리스입니다. 여러 내부 [`namedtuple()`](../python/library/collections.md#collections.namedtuple "(in Python v3.15)") 사용을 attrs 기반 클래스로 옮기고, 더 이상 사용하지 않는 내부 namedtuple 클래스 몇 개를 제거합니다.

사용자에게 보이는 영향은 없어야 합니다.

### 3.28.0 - 2017-09-15

이 릴리스는 [hypothesis.extra.pandas](reference/strategies.md#hypothesis-pandas) 모듈을 통해 [pandas](https://pypi.org/project/pandas/) 테스트 지원을 추가합니다.

또한 [attrs](https://pypi.org/project/attrs/)에 대한 의존성을 추가합니다.

이 작업은 [Stripe](https://stripe.com/)의 자금 지원을 받았습니다.

### 3.27.1 - 2017-09-14

이 릴리스는 문서의 일부 서식과 깨진 상호 참조를 수정합니다. 독스트링 편집이 포함되어 있으므로 패치 릴리스입니다.

### 3.27.0 - 2017-09-13

이 릴리스는 Hypothesis에 [`deadline`](reference/api.md#hypothesis.settings.deadline "hypothesis.settings.deadline") 설정을 도입합니다.

이를 설정하면 느린 테스트가 오류로 바뀝니다. 기본적으로는 설정되어 있지 않지만 200ms를 초과하면 경고하며, 이 값이 향후 릴리스에서 기본값이 됩니다.

이 작업은 [Smarkets](https://smarkets.com/)의 자금 지원을 받았습니다.

### 3.26.0 - 2017-09-12

Hypothesis는 이제 레거시 SQLite 예제 데이터베이스 형식이나 이를 병합하는 도구를 사용하면 사용 중단 경고를 내보냅니다. 이들은 이미 사용 중단된 것으로 문서화되어 있었으므로 사용 중단 상태는 바뀌지 않으며, 이제 경고한다는 점만 다릅니다.

### 3.25.1 - 2017-09-12

이 릴리스는 [numpy datetime 및 timedelta 타입](https://numpy.org/doc/stable/reference/arrays.datetime.html) 생성에 관한 버그를 수정합니다. dtype에서 전략을 추론할 때 1초 미만의 정밀도를 가진 datetime 및 timedelta dtype은 항상 1초 해상도의 예제를 만들었습니다. 이제 시간 dtype에서 전략을 추론하면 항상 같은 정밀도의 예제를 만듭니다.

### 3.25.0 - 2017-09-12

이 릴리스는 원래 발견한 버그를 축소하는 동안 새로운 버그를 만날 수 있다는 점을 고려하도록 Hypothesis가 예제를 축소하고 재실행하는 방식을 변경합니다. 이전에는 결국 원래 발견한 버그를 새 버그로 대체하고 그것만 보여 주었습니다. 이제는 두 버그가 서로 다른 경우를 (대개) 인식할 수 있으며, 둘 이상을 찾으면 모두 보여 줍니다.

### 3.24.2 - 2017-09-11

이 릴리스는 (순전히 내부용이며 더 이상 유용하지 않은) `strategy_test_suite` 함수와 해당 strategytests 모듈을 제거합니다.

### 3.24.1 - 2017-09-06

이 릴리스는 부동소수점 수가 포함된 예제의 축소를 개선하여 사람이 더 읽기 쉬운 예제를 만듭니다.

최소화기의 내부 동작 방식에 대한 범용적인 변경도 일부 포함되어 있어, 부동소수점 수와 무관한 경우에도 품질이 다소 개선되고 테스트 케이스 축소가 다소 느려질 수 있습니다.

### 3.24.0 - 2017-09-05

Hypothesis는 이제 테스트 함수나 전략 정의 안에서 `some_strategy.example()`을 사용하면 사용 중단 경고를 내보냅니다(이를 지원할 의도는 전혀 없었지만, 충분히 널리 퍼져 있어 사용 중단 경로를 둘 만합니다).

### 3.23.3 - 2017-09-05

`places` 인수를 사용하는 [`decimals()`](reference/strategies.md#hypothesis.strategies.decimals "hypothesis.strategies.decimals")의 버그 수정 릴리스입니다.

- 더 이상 (내부 필터링으로 인해) 상태 검사에 실패하지 않습니다([issue #725](https://github.com/HypothesisWorks/hypothesis/issues/725))
- `places` 자릿수를 가진 십진수가 사이에 하나도 없는 `min_value`와 `max_value`를 지정하면 더 유용한 오류 메시지를 제공합니다.
- 십진수 정밀도 컨텍스트와 관계없이 모든 유효한 인수에 대해 동작합니다.

### 3.23.2 - 2017-09-01

내부 API에서 이제 사용되지 않는 매개변수를 제거하는 작은 리팩터링 릴리스입니다. 사용자에게 보이는 영향은 없어야 합니다.

### 3.23.1 - 2017-09-01

Hypothesis는 더 이상 설정의 동적 범위를 전략 정의로 전파하지 않습니다.

이 릴리스는 공개 API의 일부였던 적이 없는 것에 대한 작은 변경이며, 의외의 일을 하고 있지 않은 한 거의 확실히 아무 영향도 느끼지 못할 것입니다. 하지만 예를 들어 다음 코드는 이제 일부 상황에서 다른 답을 냅니다:

```python
import hypothesis.strategies as st
from hypothesis import settings

CURRENT_SETTINGS = st.builds(lambda: settings.default)
```

(이런 코드를 작성하도록 실제로 권장하지는 않습니다)

이전에는 `CURRENT_SETTINGS`가 정의된 시점에 유효하던 설정을 생성했습니다. 이제는 현재 테스트에 사용되는 설정을 생성합니다.

눈에 띌 만큼 클 가능성은 매우 낮지만, 성능이 약간 개선된 것을 느낄 수도 있습니다.

### 3.23.0 - 2017-08-31

이 릴리스는 [`arrays()`](reference/strategies.md#hypothesis.extra.numpy.arrays "hypothesis.extra.numpy.arrays")에 `unique` 인수를 추가합니다. 이 인수는 [`lists()`](reference/strategies.md#hypothesis.strategies.lists "hypothesis.strategies.lists")의 해당 인수와 같은 방식으로 동작하며, 생성된 배열의 모든 원소가 서로 달라야 합니다.

### 3.22.2 - 2017-08-29

이 릴리스는 `PYTHONOPTIMIZE=2`로 실행할 때 datetime 관련 전략을 사용하면 Hypothesis가 `TypeError`를 발생시키던 문제를 수정합니다. 이 버그는 [3.20.0](#v3-20-0)에서 도입되었습니다. ([issue #822](https://github.com/HypothesisWorks/hypothesis/issues/822) 참고)

### 3.22.1 - 2017-08-28

Hypothesis는 이제 파일 잘림이나 읽기 전용 파일 시스템 등 내부 유니코드 캐시의 문제를 투명하게 처리합니다([issue #767](https://github.com/HypothesisWorks/hypothesis/issues/767)). 이 패치에 대해 Sam Hames님께 감사드립니다.

### 3.22.0 - 2017-08-26

이 릴리스는 [제공되는 numpy 지원](reference/strategies.md#hypothesis-numpy)을 사용하여 생성하는 numpy 배열의 성능을 상당히 개선하며, 이 동작을 제어하는 새로운 `fill_value` 인수를 [`arrays()`](reference/strategies.md#hypothesis.extra.numpy.arrays "hypothesis.extra.numpy.arrays")에 추가합니다.

이 작업은 [Stripe](https://stripe.com/)의 자금 지원을 받았습니다.

### 3.21.3 - 2017-08-26

이 릴리스는 [`deferred()`](reference/strategies.md#hypothesis.strategies.deferred "hypothesis.strategies.deferred") 사용자가 과도한 재귀로 인한 [`RuntimeError`](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)")를 볼 수 있던, 실제로는 아마 발생한 적이 없을 매우 특수한 상황 몇 가지를 수정합니다. 대개 어차피 유효한 예제를 생성할 수 없었던 경우입니다.

### 3.21.2 - 2017-08-25

이 릴리스는 인수 유효성 검사의 사소한 버그 몇 가지를 수정합니다:

> - [hypothesis.extra.numpy](reference/strategies.md#hypothesis-numpy) dtype 전략은 유효하지 않은 엔디언 지정을 전달받으면 InvalidArgument 예외 대신 내부 오류를 발생시켰습니다.
> - [`fractions()`](reference/strategies.md#hypothesis.strategies.fractions "hypothesis.strategies.fractions")는 경계 중 하나로 `float("nan")`을 전달받으면 InvalidArgument 대신 내부 오류를 발생시켰습니다.
> - 여러 전략에 경계로 `float("nan")`을 전달할 때의 오류 메시지가 개선되었습니다.
> - 이제 여러 경계 인수가, 이전에는 관련 변환 함수에서 내부 TypeError나 ValueError를 발생시켰을 경우에 InvalidArgument를 발생시킵니다.
> - `streaming()`은 유효하지 않은 인수로 호출되면 사용 중단 경고를 내보내지 않았습니다.

### 3.21.1 - 2017-08-24

이 릴리스는 [`@example`](reference/api.md#hypothesis.example "hypothesis.example")로 인한 테스트 실패가 예외를 다시 발생시키기 전에 추가 스택 트레이스를 출력하던 버그를 수정합니다.

### 3.21.0 - 2017-08-23

이 릴리스는 Hypothesis의 사용 중단 경고를 오류로 바꾸던 엄격 모드를 사용 중단합니다. [`simplefilter('error', HypothesisDeprecationWarning)`](../python/library/warnings.md#warnings.simplefilter "(in Python v3.15)")을 사용하여 비슷한 기능을 구현할 수 있습니다.

### 3.20.0 - 2017-08-22

이 릴리스는 모듈의 다른 전략과 일관되도록 [`datetimes()`](reference/strategies.md#hypothesis.strategies.datetimes "hypothesis.strategies.datetimes"), [`dates()`](reference/strategies.md#hypothesis.strategies.dates "hypothesis.strategies.dates"), [`times()`](reference/strategies.md#hypothesis.strategies.times "hypothesis.strategies.times"), [`timedeltas()`](reference/strategies.md#hypothesis.strategies.timedeltas "hypothesis.strategies.timedeltas") 전략의 관련 인수 이름을 `min_value`와 `max_value`로 변경합니다.

이전 인수 이름은 여전히 지원되지만, 키워드 인수로 명시적으로 사용하면 사용 중단 경고를 내보냅니다. 위치로 전달한 인수는 새 인수 이름으로 전달되며 사용 중단되지 않습니다.

### 3.19.3 - 2017-08-22

이 릴리스는 Hypothesis가 축소를 처리하는 내부 구현을 대대적으로 개편합니다.

이는 주로 뽑는 데이터가 이전 선택에 크게 의존하고 특히 크기 매개변수가 영향을 받는 상황에서 [`composite()`](reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite"), [`data()`](reference/strategies.md#hypothesis.strategies.data "hypothesis.strategies.data") 또는 [`.flatmap()`](reference/strategies.md#hypothesis.strategies.SearchStrategy.flatmap "hypothesis.strategies.SearchStrategy.flatmap")을 많이 사용하는 테스트의 예제가 더 좋아지는 것으로 드러날 것입니다. 이전에는 Hypothesis가 이런 경우 좋은 예제를 안정적으로 만들어 내는 데 어려움을 겪었습니다. 이제는 훨씬 더 잘할 것입니다. `min_size`가 0이 아닌 예제의 성능도 더 좋아질 것입니다.

관련된 내부 변경의 결과로 예제 생성이 약간 달라질 수 있지만(예: 예제 다양성 향상), 느낄 만큼 클 가능성은 낮습니다.

### 3.19.2 - 2017-08-21

이 릴리스는 [`hypothesis.extra.numpy`](reference/strategies.md#module-hypothesis.extra.numpy "hypothesis.extra.numpy")의 버그 두 가지를 수정합니다:

- [`unicode_string_dtypes()`](reference/strategies.md#hypothesis.extra.numpy.unicode_string_dtypes "hypothesis.extra.numpy.unicode_string_dtypes")가 잘못된 dtype 지정자 때문에 전혀 동작하지 않았습니다. 이제 동작합니다.
- 여러 불가능한 조건이 허용되었다가 예제를 만들지 못할 때 오류가 발생했습니다. 이제 명시적인 InvalidArgument 오류를 발생시킵니다.

### 3.19.1 - 2017-08-21

[issue #739](https://github.com/HypothesisWorks/hypothesis/issues/739)에 대한 버그 수정 릴리스입니다. [`fractions()`](reference/strategies.md#hypothesis.strategies.fractions "hypothesis.strategies.fractions")나 부동소수점 [`decimals()`](reference/strategies.md#hypothesis.strategies.decimals "hypothesis.strategies.decimals")의 경계가 정수 전략에 전달되기 전에 정수로 제대로 변환되지 않던 문제입니다. 이 때문에 가능해야 할 일부 값이 제외되었고, 경계가 인접한 정수 사이에 있으면 내부 오류가 발생할 수 있었습니다.

이제 임의로 가까운 두 분수로 [`fractions()`](reference/strategies.md#hypothesis.strategies.fractions "hypothesis.strategies.fractions")의 경계를 지정할 수 있습니다.

[`fractions()`](reference/strategies.md#hypothesis.strategies.fractions "hypothesis.strategies.fractions")에 min_value, max_value, max_denominator를 제공할 때, 분모가 max_denominator 이하인 분수가 값 경계 안에 없으면 이제 명시적인 오류입니다.

### 3.19.0 - 2017-08-20

이 릴리스는 정규 표현식과 일치하는 부분을 포함하는 문자열을 생성하는 [`from_regex()`](reference/strategies.md#hypothesis.strategies.from_regex "hypothesis.strategies.from_regex") 전략을 추가합니다.

[hypothesis-regex](https://github.com/maximkulkin/hypothesis-regex) 패키지를 만들고 업스트림에 반영하는 것을 도와주신 Maxim Kulkin님께 감사드립니다! ([issue #662](https://github.com/HypothesisWorks/hypothesis/issues/662))

### 3.18.5 - 2017-08-18

[`integers()`](reference/strategies.md#hypothesis.strategies.integers "hypothesis.strategies.integers")의 버그 수정 릴리스입니다. 이전에는 사이에 정수가 없는 정수 아닌 경계를 `min_value`와 `max_value`로 전달하면 전략이 내부 단언에 걸렸습니다. 이제 전략은 대신 InvalidArgument를 발생시킵니다.

### 3.18.4 - 2017-08-18

특정 조건에서 모의 객체가 테스트 러너로 사용될 수 있던 버그를 수정하는 릴리스입니다. 구체적으로, pytest 픽스처나 patch 데코레이터를 통해 모의 객체가 테스트에 주입되고 그 모의 객체가 목록의 첫 번째 인수이면, hypothesis는 그것이 self를 나타낸다고 생각하고 모의 객체를 테스트 러너로 만듭니다. 이런 일이 발생하면 테스트 본문 대신 모의 객체가 실행되므로 영향을 받은 테스트는 항상 통과합니다. 때로는 상태 검사에도 실패합니다.

[issue #491](https://github.com/HypothesisWorks/hypothesis/issues/491)과 [issue #198](https://github.com/HypothesisWorks/hypothesis/issues/198)의 일부를 수정합니다. 이 버그 수정에 대해 Ben Peterson님께 감사드립니다.

### 3.18.3 - 2017-08-17

이 릴리스는 [3.13.0](#v3-13-0) 릴리스의 결과로 느려진 일부 테스트의 성능을 개선할 것입니다.

이로부터 이점을 얻을 가능성이 가장 높은 테스트는 `min_size` 매개변수를 광범위하게 사용하는 테스트이지만, 다른 테스트도 다소 개선될 수 있습니다.

### 3.18.2 - 2017-08-16

이 릴리스는 [3.18.0](#v3-18-0)에서 도입된 버그를 수정합니다. [`characters()`](reference/strategies.md#hypothesis.strategies.characters "hypothesis.strategies.characters")의 `include_characters`와 `exclude_characters` 인수에 겹치는 원소가 있으면 `InvalidArgument` 예외가 발생했습니다.

이를 보고하고 수정해 주신 Zac Hatfield-Dodds님께 감사드립니다.

### 3.18.1 - 2017-08-14

[issue #780](https://github.com/HypothesisWorks/hypothesis/issues/780)을 수정하는 버그 수정 릴리스입니다. [`sets()`](reference/strategies.md#hypothesis.strategies.sets "hypothesis.strategies.sets")와 비슷한 전략의 원소 전략이 원소를 하나만 만들 수 있으면(예: [`just()`](reference/strategies.md#hypothesis.strategies.just "hypothesis.strategies.just")인 경우) 상태 검사 오류가 발생하던 문제입니다.

### 3.18.0 - 2017-08-13

기능 릴리스입니다:

- [`characters()`](reference/strategies.md#hypothesis.strategies.characters "hypothesis.strategies.characters")는 이제 생성하는 문자에 추가할 특정 문자인 `include_characters`를 받습니다. ([issue #668](https://github.com/HypothesisWorks/hypothesis/issues/668))
- 내부 함수 `_union_interval_lists()`의 버그를 수정하고 이름을 `_union_intervals()`로 변경했습니다. 이제 구간이 겹치는 모든 경우를 올바르게 처리하며, 결과를 항상 튜플의 튜플로 반환합니다.

이들에 대해 Alex Willmer님께 감사드립니다.

### 3.17.0 - 2017-08-07

이 릴리스는 이전에 문서화되지 않았던 [`Phase`](reference/api.md#hypothesis.Phase "hypothesis.Phase")의 단계 기능을 문서화하여 공개 API의 일부로 만듭니다. 예제 데이터베이스를 사용하는 방식도 업데이트합니다. 주요 내용은 다음과 같습니다:

- [`reuse`](reference/api.md#hypothesis.Phase.reuse "hypothesis.Phase.reuse") 단계가 이제 데이터베이스의 예제를 실행할지를 올바르게 제어합니다(이전에는 정확히 잘못된 일을 하여 예제를 *저장*할지를 제어했습니다).
- Hypothesis는 더 이상 이전에 실패한 *모든* 예제를 다시 실행하려 하지 않습니다. 대신 이전에 실패한 가장 작은 예제와, 발견될 다른 버그를 일으킬 가능성이 높은 예제 일부를 재실행합니다. 이로써 이전 실패가 테스트를 불필요하게 지배하는 것을 방지합니다.
- 앞선 변경의 결과로, Hypothesis는 더 이상 실패하지 않는 오래된 예제를 데이터베이스에서 더 느리게 정리합니다(실제로 실행한 예제만 정리할 수 있기 때문입니다).

### 3.16.1 - 2017-08-07

이 릴리스는 Hypothesis가 특정 내부 구성 요소를 처리하는 방식의 구현을 변경합니다.

주로 보게 될 효과는 컬렉션 타입, 특히 `min_size` 매개변수가 있는 타입의 동작과 성능 개선입니다. 이전에는 유효한 예제를 충분히 생성하지 못해 실패하던 많은 경우가 이제 성공하고, 다른 경우도 약간 더 빨리 실행될 것입니다.

### 3.16.0 - 2017-08-04

이 릴리스는 timeout 기능의 사용 중단을 도입합니다. 그 결과 다음과 같이 변경됩니다:

- 명시적인 timeout으로 settings 객체를 만들면 사용 중단 경고를 내보냅니다.
- 테스트가 타임아웃에 도달하여 (버그를 찾지 못한 채) 중단되면 사용 중단 경고를 내보냅니다.
- hypothesis에서 임포트할 수 있는 새로운 값 `unlimited`가 있습니다. `settings(timeout=unlimited)`는 사용 중단 경고를 일으키지 *않습니다*.
- 새로운 상태 검사 `hung_test`가 있습니다. 억제하지 않으면 테스트가 5분 동안 실행된 후 발생합니다.

### 3.15.0 - 2017-08-04

이 릴리스는 `choices()`와 `streaming()` 두 전략을 사용 중단합니다.

둘 다 사용하기 다소 혼란스럽고, 테스트에서 대화형으로 뽑기 위한 [`data()`](reference/strategies.md#hypothesis.strategies.data "hypothesis.strategies.data") 전략이 도입된 이후로는 완전히 중복되므로, 대신 [`data()`](reference/strategies.md#hypothesis.strategies.data "hypothesis.strategies.data")를 직접 사용하도록 바꿔야 합니다.

### 3.14.2 - 2017-08-03

[`typing`](../python/library/typing.md#module-typing "(in Python v3.15)") 모듈 [백포트](https://pypi.org/project/typing/)가 설치되어 있으면 Python 2.7에서 Hypothesis가 올바르게 동작하지 않던 버그를 수정합니다.

### 3.14.1 - 2017-08-02

Hypothesis가 데이터 생성을 중단하기 시작하는 최대 깊이를 우연히 도달하기 더 어려운, 더 합리적인 값으로 높입니다.

이는 이전에 동작하던 일부 예제가 타임아웃되기 시작하던 ([issue #751](https://github.com/HypothesisWorks/hypothesis/issues/751))을 해결하며, 복잡한 데이터 타입의 데이터 생성 품질도 개선할 가능성이 높습니다.

### 3.14.0 - 2017-07-23

Hypothesis는 이제 인라인 타입 어노테이션을 이해합니다([issue #293](https://github.com/HypothesisWorks/hypothesis/issues/293)):

- [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")의 대상에 타입 어노테이션이 있으면, 누락된 필수 인수의 기본 전략이 타입에 따라 선택됩니다. 타입 기반 전략 선택은 키워드 인수로 [`hypothesis.infer`](reference/api.md#hypothesis.infer "hypothesis.infer")를 전달한 경우에만 기본값을 재정의합니다.
- [`@given`](reference/api.md#hypothesis.given "hypothesis.given")이 타입 어노테이션이 있는 함수를 래핑하면, 키워드 인수로 [`infer`](reference/api.md#hypothesis.infer "hypothesis.infer")를 전달할 수 있으며 적절한 전략으로 치환됩니다.
- 새로운 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type") 함수로 어떤 타입에 대해 어떤 전략이 추론되는지 확인할 수 있습니다.
- [`register_type_strategy()`](reference/strategies.md#hypothesis.strategies.register_type_strategy "hypothesis.strategies.register_type_strategy")는 사용자 정의 타입이나 알 수 없는 타입에 대해 어떤 전략을 추론할지 Hypothesis에 알려 줍니다. 전략을 제공하거나, 더 복잡한 경우에는 타입을 받아 전략을 반환하는 함수를 제공할 수 있습니다.

### 3.13.1 - 2017-07-20

[issue #514](https://github.com/HypothesisWorks/hypothesis/issues/514)에 대한 버그 수정 릴리스입니다. Hypothesis는 [`SkipTest`](../python/library/unittest.md#unittest.SkipTest "(in Python v3.15)") 예외가 발생한 후에도 반증 예제 출력을 포함하여 계속 예제를 실행했습니다. 이제 표준 [`unittest`](../python/library/unittest.md#module-unittest "(in Python v3.15)") 모듈과 `pytest`, `nose`, `unittest2` 모듈의 건너뛰기 예외는 출력 없이 테스트를 즉시 중단합니다.

### 3.13.0 - 2017-07-16

이 릴리스에는 두 가지 주요 측면이 있습니다. 첫 번째는 재귀(상호 재귀 포함) 전략을 더 자연스럽게 정의할 수 있게 하는 [`deferred()`](reference/strategies.md#hypothesis.strategies.deferred "hypothesis.strategies.deferred")의 도입입니다.

두 번째는 이러한 종류의 전략을 더 잘 지원하도록 설계된 여러 엔진 변경입니다. 이는 현재 많은 데이터를 생성하거나 중첩이 심한 기존 전략의 일반적인 예제 크기를 줄여 성능까지 개선하는 연쇄 효과를 낼 것입니다.

### 3.12.0 - 2017-07-07

이 릴리스는 데이터 품질을 개선할 주요 엔진 변경에 앞서, Hypothesis가 내부적으로 데이터를 표현하는 방식을 크게 변경합니다. API 변경은 없지만 내부 변경이 충분히 커서 마이너 버전을 올릴 만하다고 판단했습니다.

사용자에게 미치는 영향은 비교적 가벼울 것이나 다음을 포함합니다:

- 데이터베이스의 기존 예제는 아마 모두 무효화될 것입니다. Hypothesis가 자동으로 처리하므로 아무것도 할 필요가 없지만, 예제가 모두 사라진 것을 보게 된다면 이것이 이유입니다.
- 거의 모든 데이터 분포가 크게 변경되었습니다. 더 나아졌을 수도 있고 더 나빠졌을 수도 있습니다. 새로운 버그를 찾게 될 수도 있지만, 이전에 찾던 버그를 Hypothesis가 찾지 못하게 될 수도 있습니다.
- 기존 병목이 draw_bytes에 있었다면(큰 예제에서는 흔한 경우입니다) 데이터 생성이 다소 빨라질 수 있습니다.
- 축소는 아마 느려질 것이며, 상당히 느려질 수도 있습니다.

중대한 회귀라고 생각되는 영향을 발견하면 이슈를 열어 주세요.

### 3.11.6 - 2017-06-19

이 릴리스에는 기능 변경이 없지만, sdist와 함께 휠(wheel)도 배포하는 첫 릴리스입니다.

### 3.11.5 - 2017-06-18

이 릴리스는 축소 성능을 개선합니다. 자명하지 않은 “경계” 값이 있는 경우(예: 어떤 값보다 큰 모든 값에서 버그가 발생하는 경우) 축소가 이제 상당히 빨라질 것입니다. 다른 종류의 버그도 개선될 가능성이 높습니다.

이로 인해 최종 예제의 품질도 다소 달라질 수 있습니다. 때로는 더 좋아질 수 있지만, 일부 특수한 경우에는 약간 나빠질 가능성이 더 높습니다. 실제로 이런 일이 생기는 예를 보면 보고해 주세요.

### 3.11.4 - 2017-06-17

버그 수정 릴리스입니다. Hypothesis는 이제 상세 모드로 실행할 때 명시적 예제를 출력합니다. ([issue #313](https://github.com/HypothesisWorks/hypothesis/issues/313))

### 3.11.3 - 2017-06-11

버그 수정 릴리스입니다. Hypothesis는 더 이상 [`collections.OrderedDict`](../python/library/collections.md#collections.OrderedDict "(in Python v3.15)")와 함께 [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from")을 사용하려고 할 때 경고를 내보내지 않습니다. ([issue #688](https://github.com/HypothesisWorks/hypothesis/issues/688))

### 3.11.2 - 2017-06-10

문서 릴리스입니다. 오래된 코드 조각 여러 개가 업데이트되거나 제거되었으며, 많은 상호 참조가 이제 하이퍼링크입니다.

### 3.11.1 - 2017-05-28

사용 편의성을 개선하는 마이너 릴리스입니다. pytest가 표시하는 트레이스백에는 더 이상 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")으로 데코레이트된 테스트 함수에 대한 Hypothesis 내부 구현이 포함되지 않습니다.

### 3.11.0 - 2017-05-23

핵심 전략에 datetime 관련 전략을 추가하는 기능 릴리스입니다.

[`timezones()`](reference/strategies.md#hypothesis.extra.pytz.timezones "hypothesis.extra.pytz.timezones")를 사용하면 Olsen 데이터베이스에서 pytz 시간대를 샘플링할 수 있습니다. 시간대를 인식하는 datetime을 만드는 레시피에 직접 사용하거나, [`none()`](reference/strategies.md#hypothesis.strategies.none "hypothesis.strategies.none")과 합성하여 aware 출력과 naive 출력을 섞을 수 있습니다.

새로운 [`dates()`](reference/strategies.md#hypothesis.strategies.dates "hypothesis.strategies.dates"), [`times()`](reference/strategies.md#hypothesis.strategies.times "hypothesis.strategies.times"), [`datetimes()`](reference/strategies.md#hypothesis.strategies.datetimes "hypothesis.strategies.datetimes"), [`timedeltas()`](reference/strategies.md#hypothesis.strategies.timedeltas "hypothesis.strategies.timedeltas") 전략은 모두 해당 타입의 객체로 제한됩니다. 즉, 하루로 경계를 둔 날짜(즉 단일 날짜)나 마이크로초 단위까지 제한된 datetime을 생성할 수 있습니다.

[`times()`](reference/strategies.md#hypothesis.strategies.times "hypothesis.strategies.times")와 [`datetimes()`](reference/strategies.md#hypothesis.strategies.datetimes "hypothesis.strategies.datetimes")는 선택적 `timezones=` 인수를 받으며, 기본값은 naive 시간을 위한 [`none()`](reference/strategies.md#hypothesis.strategies.none "hypothesis.strategies.none")입니다. pytz 기반 확장 전략을 사용하거나, dateutil 또는 표준 라이브러리로 직접 시간대 전략을 만들 수 있습니다.

`hypothesis.extra.datetimes`의 이전 `dates`, `times`, `datetimes` 전략은 사용 중단되었으며, 더 유연하고 의존성이 없는 새로운 핵심 전략으로 대체됩니다.

### 3.10.0 - 2017-05-22

Hypothesis는 이제 내부적으로 [`inspect.getfullargspec()`](../python/library/inspect.md#inspect.getfullargspec "(in Python v3.15)")을 사용합니다. Python 2에서는 눈에 보이는 변경이 없습니다.

Python 3에서 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")과 [`@composite`](reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite")는 이제 데코레이트된 함수의 [**PEP 3107**](https://peps.python.org/pep-3107/) 어노테이션을 보존합니다. 키워드 전용 인수는 이제 조용히 버려지거나 나중에 관련 없는 오류를 발생시키는 대신, 올바르게 처리되거나(예: [`@composite`](reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite")) 유효성 검사에서 잡힙니다(예: [`@given`](reference/api.md#hypothesis.given "hypothesis.given")).

### 3.9.1 - 2017-05-22

버그 수정 릴리스입니다. Django 확장에서 DateTimeField의 기본 필드 매핑이 이제 전략을 선택할 때 `USE_TZ` 설정을 따릅니다.

### 3.9.0 - 2017-05-19

[`decimals()`](reference/strategies.md#hypothesis.strategies.decimals "hypothesis.strategies.decimals") 전략의 기능을 확장하는 기능 릴리스입니다.

- 새로운 (선택적) `places` 인수를 사용하면 특정 자릿수를 가진 십진수(예: 센트, 1000분의 1, 사토시)를 생성할 수 있습니다.
- allow_infinity가 None이면 min_bound를 설정해도 더 이상 양의 무한대가 제외되지 않으며, max_value를 설정해도 더 이상 음의 무한대가 제외되지 않습니다.
- allow_nan이 True이거나, allow_nan이 None이고 min_value 또는 max_value가 None이면 이제 `NaN`, `-Nan`, `sNaN`, `-sNaN`을 모두 뽑을 수 있습니다.
- min_value와 max_value를 `"1.234"`처럼 십진수 문자열로 줄 수 있습니다.

### 3.8.5 - 2017-05-16

Hypothesis는 이제 모듈을 불러올 때가 아니라 SQLite 데이터베이스를 사용할 때 [`sqlite3`](../python/library/sqlite3.md#module-sqlite3 "(in Python v3.15)")를 임포트하여, SQLite 지원 없이 컴파일된 Python 구현(BSD나 Jython 등)과의 호환성을 개선합니다.

### 3.8.4 - 2017-05-16

호환성 버그 수정 릴리스입니다. 모든 열거형은 순회 순서가 신뢰할 수 있으므로, [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from")은 더 이상 [`enum.Enum`](../python/library/enum.md#enum.Enum "(in Python v3.15)")에서 샘플링할 때 사용 중단 경고를 발생시키지 않습니다.

### 3.8.3 - 2017-05-09

이 릴리스는 Hypothesis pytest 플러그인을 사용할 때 오래된 [pytest](https://pypi.org/project/pytest/) 버전에 대한 버전 검사를 제거합니다. pytest 플러그인은 이제 모든 버전의 pytest에서 무조건 실행됩니다. 이로써 (2년도 더 된) 2.7.0 이전 버전의 pytest와는 호환되지 않습니다.

이 변경의 주된 이유는 pytest가 버전 체계를 바꿀 때 버전 검사가 자주 고장의 원인이 되었기 때문입니다. pytest 자체를 개발하고 있거나 매우 오래된 버전을 실행하고 있지 않다면 이 릴리스는 아마 영향을 주지 않을 것입니다.

### 3.8.2 - 2017-04-26

일부 내부 테스트 헬퍼를 주 소스 트리 밖으로 옮겨, 앞으로 그 변경이 릴리스를 유발하지 않도록 하는 코드 재구성 릴리스입니다.

### 3.8.1 - 2017-04-26

문서 릴리스입니다. 이제 거의 모든 코드 예제가 CI에서 검사되는 doctest이므로 오래된 예제가 사라졌습니다.

### 3.8.0 - 2017-04-23

[`iterables()`](reference/strategies.md#hypothesis.strategies.iterables "hypothesis.strategies.iterables") 전략을 추가하는 기능 릴리스입니다. `lists(...).map(iter)`와 동등하지만 훨씬 더 유용한 repr을 갖습니다. 이 전략을 사용하여 코드가 인덱싱 지원이나 반복 순회 같은 시퀀스 속성에 실수로 의존하지 않는지 확인할 수 있습니다.

### 3.7.4 - 2017-04-22

이 패치는 같은 테스트에서 [`@example`](reference/api.md#hypothesis.example "hypothesis.example")과 pytest 픽스처를 사용하면 테스트가 인수를 채우지 못하고 TypeError를 발생시킬 수 있던 [3.7.3](#v3-7-3)의 버그를 수정합니다.

### 3.7.3 - 2017-04-21

이 릴리스에는 사용자에게 보이는 변경이 없어야 하며 순수한 리팩터링 릴리스입니다. 핵심 [`given()`](reference/api.md#hypothesis.given "hypothesis.given") 함수의 동작을 모듈화하여 더 작고 접근하기 쉬운 부분으로 나누지만, 실제 동작은 변하지 않아야 합니다.

### 3.7.2 - 2017-04-21

debian stable에서의 설치를 망가뜨린 [3.7.1](#v3-7-1)의 문서화되지 않은 변경을 되돌립니다. hypothesis[django] extra_requires의 지정자에 와일드카드가 도입되었는데, 이는 기본 pip 버전에서 지원되지 않았습니다.

### 3.7.1 - 2017-04-21

버그 수정 및 내부 개선 릴리스입니다.

- 특히 Hypothesis는 이제 이미 탐색한 곳의 트리를 추적합니다. 이를 통해 일부 부류의 중복 예제를 피할 수 있으며, 동작할 수 없다고 판단되는 일부 축소를 건너뛸 수 있어 실패하는 예제의 축소 성능이 크게 개선됩니다.
- Hypothesis는 [`random_module()`](reference/strategies.md#hypothesis.strategies.random_module "hypothesis.strategies.random_module")을 사용하여 요청하지 않는 한 더 이상 전역 random에 임의로 시드를 설정하지 않습니다
- 이전에는 Python 2의 일부 특수한 경우에 축소가 올바르게 동작하지 않아 최적이 아닌 예제가 나왔습니다.

### 3.7.0 - 2017-03-20

기능 릴리스입니다.

새 기능:

- 규칙 기반 상태 테스트에 이제 초기화 이후와 모든 단계 이후에 실행되는 메서드를 지정하는 [`@invariant`](reference/api.md#hypothesis.stateful.invariant "hypothesis.stateful.invariant") 데코레이터가 있어, 항상 참이어야 하는 속성을 표현할 수 있습니다. 이 기능에 대해 Tom Prince님께 감사드립니다.
- [`decimals()`](reference/strategies.md#hypothesis.strategies.decimals "hypothesis.strategies.decimals") 전략이 이제 `allow_nan`과 `allow_infinity` 플래그를 지원합니다.
- 임의의 데이터 타입 생성을 포함하여 [numpy에 사용할 수 있는 전략이 훨씬 많아졌습니다](reference/strategies.md#hypothesis-numpy). 이 기능에 대해 Zac Hatfield Dodds님께 감사드립니다.
- [`data()`](reference/strategies.md#hypothesis.strategies.data "hypothesis.strategies.data") 전략을 사용할 때 이제 `draw()`의 인수로 레이블을 추가할 수 있으며, 예제가 실패하면 값과 함께 출력됩니다. 이 기능에 대해 Peter Inglesby님께 감사드립니다.

버그 수정:

- 버그 수정: [`composite()`](reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite")가 이제 함수의 독스트링을 보존합니다.
- 이제 빌드가 재현 가능하며 빌드하는 경로에 의존하지 않습니다. 이 기능에 대해 Chris Lamb님께 감사드립니다.
- void 데이터 타입에 대한 numpy 전략이 올바르게 동작하지 않았습니다. 이 수정에 대해 Zac Hatfield Dodds님께 감사드립니다.

여러 성능 최적화도 있었습니다:

- [`permutations()`](reference/strategies.md#hypothesis.strategies.permutations "hypothesis.strategies.permutations") 전략을 이제 큰 리스트에 훨씬 더 빠르게 사용할 수 있습니다(기반 알고리즘이 O(n^2)에서 O(n)으로 바뀌었습니다).
- 이전에 오랫동안 어려움을 겪던 일부 상황에서 실패하는 테스트 케이스의 축소가 훨씬 빨라졌을 것입니다.
- 예제 생성에 이제 간접 호출이 줄어들어 일부 경우 속도가 약간 빨라집니다(병적인 경우가 아니면 실제로 느끼지 못할 만큼 작습니다).

### 3.6.1 - 2016-12-20

이 릴리스는 의존성 문제를 수정하고 눈에 띄지 않는 작은 개선을 일부 포함합니다.

- fake-factory 의존성의 이름이 faker로 변경되었습니다. 직접 버전을 고정하지 않고 hypothesis[django]나 hypothesis[fake-factory]를 통해 의존하고 있었다면 제대로 설치되지 않았을 것입니다. 이 릴리스는 hypothesis[fakefactory]가 이름이 바뀐 faker 패키지를 대신 설치하도록 변경합니다(이제 hypothesis[faker]로도 설치할 수 있습니다).
- 이 릴리스는 hypothesis[fakefactory]에 대한 hypothesis[django]의 의존성도 제거했습니다. 이메일에만 사용되고 있었기 때문입니다. 이메일은 이제 fakefactory에서 온 것이 아닌 사용자 정의 전략을 사용합니다. 그 결과 User 객체나 이메일 필드가 있는 다른 것을 생성하는 테스트의 성능이 개선되고, 이메일 주소의 축소도 더 좋아질 것입니다.
- [`one_of()`](reference/strategies.md#hypothesis.strategies.one_of "hypothesis.strategies.one_of")의 중첩 호출이나 전략을 결합하는 `|` 연산자를 사용하는 코드의 분포가 개선되었습니다. 이제 분기를 평탄화하여 더 균일한 분포를 제공합니다.
- [`composite()`](reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite")나 [`.flatmap()`](reference/strategies.md#hypothesis.strategies.SearchStrategy.flatmap "hypothesis.strategies.SearchStrategy.flatmap")을 사용하는 예제가 이제 더 잘 축소될 것입니다. 특히 먼저 길이를 생성한 후 그만큼의 항목을 생성하는 방식으로 동작하는 것들에 영향을 주는데, 이들은 지금까지 잘 축소되지 않았습니다.

### 3.6.0 - 2016-10-31

이 릴리스는 람다 함수의 보기 좋은 출력을, 바이트코드를 디컴파일하는 대신 소스 코드 추출을 시도하는 이전 방식으로 되돌립니다. 아쉽게도 일부 경우에는 약간 뒤떨어지며, 통계 보고서와 전략의 repr에서 때때로 `lambda x: <unknown>` 같은 것을 보게 될 수 있습니다.

이로써 uncompyle6, xdis, spark-parser에 대한 의존성이 제거됩니다.

그 이유는 새 기능이 uncompyle6를 기반으로 했는데, 이것이 숨겨진 GPL 의존성을 들여오는 것으로 드러났기 때문입니다. uncompyle6는 다시 xdis에 의존했는데, 이 라이브러리는 MIT 라이선스로 제공되었지만 GPL 라이선스 소스 코드를 일부 포함하고 있었으므로 GPL로 릴리스되었어야 했습니다.

제 해석으로는 Hypothesis 자체가 GPL을 위반한 적은 없습니다(적용된 라이선스인 Mozilla Public License v2는 GPL 라이선스 저작물에 포함되는 것과 완전히 호환되기 때문입니다). 하지만 이 문제에 대해 변호사와 상담하지는 않았습니다. 이 질문의 답과 관계없이, GPL 의존성을 추가하면 Hypothesis의 많은 사용자가 의도치 않게 GPL을 위반하게 될 가능성이 높습니다.

따라서 Hypothesis 3.5.x를 실행하고 있다면 정말로 즉시 이 릴리스로 업그레이드해야 합니다.

### 3.5.3 - 2016-10-05

버그 수정 릴리스입니다.

수정된 버그:

- 같은 테스트가 두 프로세스에서 동시에 실행되고 테스트 데이터베이스에 더 이상 실패하지 않는 예제가 이미 있으면, 읽으려던 예제가 읽히기 전에 삭제되어 Hypothesis가 때때로 FileNotFoundError(Python 2에서는 IOError)로 실패했습니다. ([issue #372](https://github.com/HypothesisWorks/hypothesis/issues/372)).
- min_value와 max_value가 모두 있는 [`integers()`](reference/strategies.md#hypothesis.strategies.integers "hypothesis.strategies.integers") 전략에서 값을 뽑으면 불필요하게 너무 많은 예제를 거부했습니다. 이제는 충족될 때까지 반복해서 다시 뽑습니다. ([pull request #366](https://github.com/HypothesisWorks/hypothesis/pull/366). 이 기여에 대해 Calen Pennington님께 감사드립니다).

### 3.5.2 - 2016-09-24

버그 수정 릴리스입니다.

- Hypothesis pytest 플러그인이 pytest의 doctest 지원을 망가뜨렸습니다. 이제는 그렇지 않습니다.

### 3.5.1 - 2016-09-23

버그 수정 릴리스입니다.

- Hypothesis는 이제 바이트와 유니코드를 섞지 않아 -B 및 -BB 모드에서 깔끔하게 실행됩니다.
- [`unittest.TestCase`](../python/library/unittest.md#unittest.TestCase "(in Python v3.15)") 테스트가 새로운 통계 모드에 표시되지 않았습니다. 이제 표시됩니다.
- 마찬가지로 상태 기반 테스트도 통계에 표시되지 않았으나 이제 표시됩니다.
- 통계가 이제 pytest 노드 ID(pytest 상세 모드에서 볼 수 있는 이름)와 함께 출력됩니다.

### 3.5.0 - 2016-09-22

기능 릴리스입니다.

- [`fractions()`](reference/strategies.md#hypothesis.strategies.fractions "hypothesis.strategies.fractions")와 [`decimals()`](reference/strategies.md#hypothesis.strategies.decimals "hypothesis.strategies.decimals") 전략이 이제 min_value와 max_value 매개변수를 지원합니다. 이 기능을 개발해 주신 Anne Mulhern님께 감사드립니다.
- Hypothesis pytest 플러그인은 이제 실행된 테스트에 관한 상세한 통계를 제공하는 `--hypothesis-show-statistics` 매개변수를 지원합니다. 이 기능의 개발에 자금을 지원해 주신 Jean-Louis Fuchs님과 Adfinis-SyGroup에 깊이 감사드립니다.
- 사용자 정의 통계를 추가하는 데 사용할 수 있는 새로운 [`event()`](reference/api.md#hypothesis.event "hypothesis.event") 함수가 있습니다.

또한 몇 가지 사소한 버그 수정이 있었습니다:

- 일부 경우 Hypothesis가 중복 예제를 더 적게 만들 것입니다(대체로 매개변수가 하나인 경우에만 영향을 줍니다).
- [pytest](https://pypi.org/project/pytest/) 명령줄 매개변수가 이제 Hypothesis용 옵션 그룹 아래에 있습니다(이를 수정해 주신 David Keijser님께 감사드립니다)
- 이전에는 Python 3.4에서 테스트에 [**PEP 3107**](https://peps.python.org/pep-3107/) 함수 어노테이션을 사용하면 Hypothesis가 오류를 냈습니다.
- 람다를 사용하는 많은 전략의 repr이 람다 본문을 포함하도록 개선되었습니다(이전에는 많은 경우에 지원되었지만 전부는 아니었습니다).

### 3.4.2 - 2016-07-13

설정 시스템의 여러 문제를 수정하는 버그 수정 릴리스입니다:

- [`@given`](reference/api.md#hypothesis.given "hypothesis.given")을 사용하여 정의한 테스트 함수를 이제 다른 스레드에서 호출할 수 있습니다([issue #337](https://github.com/HypothesisWorks/hypothesis/issues/337))
- 설정 프로퍼티를 삭제하려고 하면 이전에는 조용히 잘못된 일을 했습니다. 이제는 AttributeError를 발생시킵니다.
- 사용자 정의 database_file 매개변수로 settings 객체를 만들면 조용히 무시되고 기본값이 대신 사용되었습니다. 이제는 그렇지 않습니다.

### 3.4.1 - 2016-07-07

버그 하나에 대한 버그 수정 릴리스입니다:

- Windows에서 Hypothesis 프로세스 두 개를 병렬로 실행하면(예: [pytest-xdist](https://pypi.org/project/pytest-xdist/) 사용) 서로 경합하여 하나가 예외를 발생시킬 수 있었습니다. Windows에서는 파일 이름 변경이 원자적이지 않고 기존 파일 위에 덮어쓰도록 이름을 변경할 수 없기 때문입니다. 이제 수정되었습니다.

### 3.4.0 - 2016-05-27

이 릴리스는 전적으로 [Lucas Wiman](https://github.com/lucaswiman)님이 제공했습니다:

Django 확장이 구성하는 전략은 이제 별도 설정 없이도 Django의 유효성 검사를 훨씬 더 많이 따릅니다. 가능한 모든 경우에 [`full_clean()`](https://docs.djangoproject.com/en/stable/ref/models/fields/#django.db.models.Model.full_clean)이 성공할 것입니다.

구체적으로는 다음과 같습니다:

- 이제 max_length, blank, choices 키워드 인수를 따릅니다.
- DecimalField 지원을 추가합니다.
- 필드에 유효성 검사기가 포함되어 있으면 유효성 검사기 목록을 사용하여 필드 전략을 필터링합니다.

### 3.3.0 - 2016-05-27

이 릴리스는 잘못되었으며 기능적으로 [3.2.0](#v3-2-0)과 동등합니다. 무시하세요.

### 3.2.0 - 2016-05-19

단일 기능의 작은 릴리스입니다:

- [`@given`](reference/api.md#hypothesis.given "hypothesis.given")을 사용하는 모든 테스트는 이제 전역 난수 시드를 고정합니다. 이에 따라 그에 대한 상태 검사가 제거됩니다. 최종 반증 예제에 0이 아닌 시드가 필요하면 보고됩니다. 그렇지 않으면 Hypothesis는 무작위화가 테스트에 중요한 요인이 아니었다고 가정하고 이에 관해 아무것도 출력하지 않습니다. [`random_module()`](reference/strategies.md#hypothesis.strategies.random_module "hypothesis.strategies.random_module")을 사용하면 계속 동작하며 항상 시드를 표시합니다.

### 3.1.3 - 2016-05-01

단일 버그 수정 릴리스

- charmap 문제가 또 있었습니다. [3.1.2](#v3-1-2)에서 `/tmp`가 Hypothesis 저장 디렉터리(보통 홈에 있음)와 다른 파티션에 마운트된 시스템에서는 [`text()`](reference/strategies.md#hypothesis.strategies.text "hypothesis.strategies.text")와 [`characters()`](reference/strategies.md#hypothesis.strategies.characters "hypothesis.strategies.characters")가 망가졌습니다. 이를 수정합니다.

### 3.1.2 - 2016-04-30

단일 버그 수정 릴리스:

- [`text()`](reference/strategies.md#hypothesis.strategies.text "hypothesis.strategies.text")나 [`characters()`](reference/strategies.md#hypothesis.strategies.characters "hypothesis.strategies.characters") 전략을 사용하는 모든 것이 Windows에서 망가졌는데, 새 저장소 위치를 사용하도록 appveyor를 업데이트하지 않아서 알아채지 못했습니다. 이제 수정되었으며 Windows 지원이 올바르게 동작할 것입니다.

### 3.1.1 - 2016-04-29

사소한 버그 수정 릴리스입니다.

- 여러 프로세스에서 동시에 [`text()`](reference/strategies.md#hypothesis.strategies.text "hypothesis.strategies.text")를 사용하는 테스트를 실행할 때의 동시성 문제를 수정합니다([issue #302](https://github.com/HypothesisWorks/hypothesis/issues/302), Alex Chan님께 감사드립니다).
- max_size와 함께 [`lists()`](reference/strategies.md#hypothesis.strategies.lists "hypothesis.strategies.lists")를 사용하는 코드의 성능을 개선합니다(Cristi Cobzarenco님께 감사드립니다).
- 오래된 pip 버전을 사용하는 Python 2에서 [enum34](https://pypi.org/project/enum34/) 백포트를 설치하도록 설치 과정을 수정합니다(방법을 알려 주신 Donald Stufft님께 감사드립니다).
- hypothesis.strategies에서 중복된 __all__ 내보내기를 제거합니다(Piët Delport님께 감사드립니다).
- 새 저장소 위치를 가리키도록 헤더를 업데이트합니다.
- `find()`에서 사용할 수 없는 전략(예: `choices()`)을 상태 기반 테스트에서 사용할 수 있게 합니다.

### 3.1.0 - 2016-03-06

- 값을 결코 성공적으로 생성하지 않는 [`nothing()`](reference/strategies.md#hypothesis.strategies.nothing "hypothesis.strategies.nothing") 전략을 추가합니다.
- 이제 [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from")과 [`one_of()`](reference/strategies.md#hypothesis.strategies.one_of "hypothesis.strategies.one_of")를 모두 빈 인수 목록으로 호출할 수 있으며, 이 경우에도 값을 생성하지 않습니다.
- 이제 [`one_of()`](reference/strategies.md#hypothesis.strategies.one_of "hypothesis.strategies.one_of")를 가변 인수뿐 아니라 전략의 컬렉션인 단일 인수로도 호출할 수 있습니다.
- 현재 테스트 객체가 있으면 그 인스턴스를 반환하는 [`runner()`](reference/strategies.md#hypothesis.strategies.runner "hypothesis.strategies.runner") 전략을 추가합니다.
- RuleBasedStateMachine의 ‘Bundle’은 이제 (거의) 일반적인 전략이며 그렇게 사용할 수 있습니다.
- RuleBasedStateMachine을 사용하는 테스트가 이제 훨씬 더 잘 축소될 것입니다.
- Hypothesis는 이제 내부적으로 IPython의 보기 좋은 출력 프로토콜과 호환되는(실제로 같은 코드를 사용하는) 보기 좋은 출력 라이브러리를 사용합니다. 일부 경우 출력 품질이 개선될 수 있습니다.
- Hypothesis가 과정의 어느 부분을 실행할지 더 세밀하게 제어할 수 있는 ‘phases’ 설정을 추가합니다
- 특정 상태 검사를 세밀하게 끌 수 있는 suppress_health_check 설정을 추가합니다.
- 크기가 고정되지 않은 리스트가 항상 포함하는 것보다 원소를 하나 더 뽑던 버그를 수정합니다. 대체로 문제가 되지 않았지만, 빈 전략이나 부수 효과가 있는 전략에서는 문제를 일으켰습니다.
- 기본값을 명시적으로 요청할 수 있게 하는 메커니즘을 Django 모델 생성기에 추가합니다(Jeremy Thurgood님께 감사드립니다).

### 3.0.5 - 2016-02-25

- Hypothesis가 [pytest](https://pypi.org/project/pytest/) 개발 버전에서 오류를 내던 버그를 수정합니다.

### 3.0.4 - 2016-02-24

- Hypothesis가 [`bytearray`](../python/builtins/stdtypes.md#bytearray "(in Python v3.15)") 객체를 [`struct.unpack()`](../python/library/struct.md#struct.unpack "(in Python v3.15)")에 전달하려고 하여(2.7.4부터만 지원됨) Python 2.7.3 이하에서 실행할 때 오류를 내던 버그를 수정합니다.

### 3.0.3 - 2016-02-23

- pytest 릴리스 후보에서도 동작하도록 pytest 버전 파싱을 수정합니다
- 캐시 미스 때문에 실패할 수 있던 상태 검사 문제를 더 일반적으로 처리합니다. 이제 상태 검사 실행을 시작하기 전에 “무료” 예제 하나를 생성합니다.

### 3.0.2 - 2016-02-18

- 특정 상황에서 다른 전략 안에 묻혀 있는 [`text()`](reference/strategies.md#hypothesis.strategies.text "hypothesis.strategies.text")가 포함된 전략(예: `text().filter(...)` 또는 `recursive(text(), ...))`)은 테스트를 처음 실행할 때 상태 검사에 실패하게 했습니다. 이는 일부 관련 데이터를 계산하여 디스크에 캐싱해야 했기 때문입니다. travis나 `.hypothesis` 디렉터리가 다시 만들어지는 다른 곳에서는 매 실행마다 테스트가 상태 검사에 실패했을 것입니다. 이제 알려진 모든 경우가 수정되었지만, 숨어 있는 다른 경우가 있을 수 있습니다.

### 3.0.1 - 2016-02-18

- 불안정한 특정 상태 기반 테스트를 실행할 때 “Unreachable” 단언이 발생할 수 있던 경우를 수정합니다.
- 초기 단계를 삭제하기 어렵던 경우를 제거하여 큰 상태 기반 테스트의 축소를 개선합니다.
- 많은 내부 장치를 우회할 수 있는 고정 크기 블록용 사용자 정의 구현을 제공하여 [`binary(min_size=n, max_size=n)`](reference/strategies.md#hypothesis.strategies.binary "hypothesis.strategies.binary")를 뽑는 효율을 크게 개선합니다.
- 함수가 처음 호출되는 시점이 아니라 Hypothesis가 임포트되는 시점의 현재 작업 디렉터리를 기준으로 기본 홈 디렉터리를 설정합니다.

### 3.0.0 - 2016-02-17

코드명: 사실 이것은 2.1이었어야 했습니다.

겉으로는 매우 작은 릴리스로 보입니다. 아마 아무에게도 영향을 주지 않겠지만(실제로 올바르게 동작한 적이 없는 일부 동작이 이제 완전히 금지됩니다) 메이저 버전을 올려야 했던 작은 호환성 파괴 변경 하나와, 눈에 보이는 새 기능 하나가 있습니다.

내부적으로는 완전한 재작성입니다. 공개 API 외에는 거의 아무것도 같지 않습니다.

새 기능:

- 테스트 안에서 임의의 데이터를 대화형으로 뽑을 수 있게 하는 [`data()`](reference/strategies.md#hypothesis.strategies.data "hypothesis.strategies.data") 전략 추가.
- 병합을 지원하면서 예제 데이터베이스를 소스 저장소에 더 쉽게 체크인할 수 있게 하는 새로운 “분해된” 데이터베이스 형식.
- 예제가 데이터베이스에 저장되는 방식의 관리 개선.
- 상태 검사가 실패하면 이제 오류로 발생합니다. 경고가 완전히 묻히기 너무 쉬웠습니다.

새로운 제한 사항:

- `choices()`와 `streaming()` 전략은 더 이상 `find()`와 함께 사용할 수 없습니다. [`data()`](reference/strategies.md#hypothesis.strategies.data "hypothesis.strategies.data")도 마찬가지입니다(메이저 버전을 올려야 했던 변경입니다).

기능 제거:

- ForkingTestCase 실행기가 사라졌습니다. 나중에 더 잘 동작하는 형태로 돌아올 수도 있습니다.

성능 개선:

- flatmap, 복합 전략, 상태 기반 테스트의 성능을 *훨씬* 더 좋게 하는 새로운 모델. 신뢰성도 더 높아질 것입니다.
- 필터링이 일부 상황에서 크게 개선되었을 수 있습니다. 특히 lists(x.filter(…))처럼 개별 필터가 있는 값이 많은 경우에 도움이 됩니다.
- 비용이 큰 연산을 피하여 일반 테스트 러너의 성능을 약간 개선했습니다

일반적으로 테스트가 더 빨라졌을 것입니다. 오히려 상당히 느려졌다면 알려 주시기 바랍니다.

데이터 분포:

데이터 분포가 크게 변경되었을 것입니다. 이전 버전이 놓친 버그를 드러낼 수 있습니다. 이전 버전이 드러낼 수 있었던 버그를 놓칠 수도 있습니다. Hypothesis는 이제 이전보다 상관관계가 약한 데이터를 만들지만, 상관관계가 구조의 더 넓은 부분에 걸쳐 있습니다.

축소:

축소 품질이 개선되었을 것입니다. 특히 Hypothesis는 이제 단일 테스트 안의 서로 다른 예제를 동시에 축소할 수 있습니다(이전에는 단일 컬렉션의 원소에 대해서만 가능했습니다). 일부 경우에는 성능이 개선되고 일부 경우에는 나빠졌겠지만, 대체로 크게 나빠지지는 않았을 것입니다.

## 이전 버전

### 2.0.0 - 2016-01-10

코드명: 새로운 시작

이 릴리스는 Hypothesis 1.0을 거치며 쌓인 모든 레거시를 정리합니다. 대부분은 1.19.0에서 사용 중단 경고를 내보내던 것이지만, 추가적인 변경도 몇 가지 있습니다.

구체적으로는 다음과 같습니다:

- given이나 find에서 사용할 때 전략이 아닌 값이 더 이상 전략으로 변환되지 않습니다.
- FailedHealthCheck는 이제 경고가 아니라 오류입니다.
- Python 2에서 더 많은 곳에 원시 문자열을 사용하여 사용자 타입의 ASCII가 아닌 repr 처리를 단순화했습니다.
- given은 더 이상 위치 인수와 키워드 인수를 섞는 것을 허용하지 않습니다.
- given은 더 이상 기본값이 있는 함수에서 동작하지 않습니다.
- given은 더 이상 제공된 인수를 기본값으로 바꾸지 않습니다. 해당 인수는 argspec에 전혀 나타나지 않습니다.
- basic() 전략은 더 이상 존재하지 않습니다.
- n_ary_tree 전략은 더 이상 존재하지 않습니다.
- average_list_length 설정은 더 이상 존재하지 않습니다. 참고: recursive()를 사용하고 있다면 상당히 느려질 것입니다. 재귀 호출의 컬렉션에 명시적인 average_size 매개변수를 전달해야 합니다.
- @rule을 더 이상 같은 메서드에 두 번 적용할 수 없습니다.
- Python 2.6과 3.3은 더 이상 공식적으로 지원되지 않지만, 실제로는 여전히 잘 동작합니다.

사용 중단과 관련 없는 변경도 두 가지 포함되어 있습니다:

- given의 키워드 인수는 더 이상 가장 오른쪽 인수일 필요가 없으며 메서드 시그니처의 어디에나 올 수 있습니다.
- max_shrinks 설정이 때때로 지켜지지 않았습니다.

### 1.19.0 - 2016-01-09

코드명: 그것이 온다

이 릴리스는 새롭고 무시무시한 Hypothesis 2.0 시대의 시작을 알립니다.

주된 목적은 해당 릴리스에 앞선 마지막 사용 중단입니다. 목표는 이 릴리스에서 코드가 경고를 내보내지 않으면 아마 Hypothesis 2.0에서도 변경 없이 실행되도록 하는 것입니다(몇 가지 주의할 점이 있습니다. 2.0은 일부 Python 버전에 대한 지원을 중단하며, 내부 API를 사용하고 있다면 평소와 같이 경고 없이 망가질 수 있습니다).

두 가지 새 기능이 있습니다:

- 테스트에 수동으로 시드를 설정할 수 있는 새로운 @seed() 데코레이터. derandomize 설정과 함께 사용해도 문제가 없으며 이를 재정의합니다.
- 이제 settings 객체를 데코레이터로 사용하여 해당 설정을 특정 @given 테스트에 고정할 수 있습니다.

API 변경(이전 사용법은 여전히 동작하지만 사용 중단됨):

- 데코레이터 사용이 더 자연스럽도록 Settings의 이름이 settings(소문자)로 변경되었습니다.
- hypothesis.settings에 있던 저장 디렉터리용 함수가 이제 새로운 hypothesis.configuration 모듈에 있습니다.

추가 사용 중단:

- average_list_length 설정은 사용 중단되었으며, 대신 명시적으로 지정해야 합니다.
- basic() 전략은 사용 중단되었습니다. 2.x 시리즈의 어느 시점에 구현되기를 바라는 Conjecture 기반 모델에서는 이를 지원하는 것이 불가능하기 때문입니다.
- n_ary_tree 전략(실제로 공개 API의 일부였던 적은 없음)이 사용 중단되었습니다.
- given에 settings나 random을 키워드 인수로 전달하는 것은 사용 중단되었습니다(대신 새 기능을 사용하세요)

버그 수정:

- streaming() 값의 __iter__와 StopIteration에 대해 더 이상 PendingDeprecationWarning을 내보내지 않습니다.
- 엄격하지 않은 상태 검사 모드로 실행할 때, reify에서 발생한 예외에 대해 오류를 그렇게 많이 출력하지 않습니다.
- 테스트나 필터에서 세운 가정이 불안정하면, 테스트는 이제 UnsatisfiedAssumption 대신 Flaky를 발생시킵니다.

### 1.18.1 - 2015-12-22

눈에 띄지 않는 두 가지 변경:

- Hypothesis는 더 이상 생성된 코드를 파일 시스템에 쓰지 않습니다. 이로써 일부 시스템(예: 코드를 NFS에서 실행하는 [PythonAnywhere](https://www.pythonanywhere.com/)를 사용하는 경우)에서 성능이 개선되고, 자동 재시작 시스템과의 성가신 상호 작용 일부가 방지됩니다.
- Hypothesis는 일부 전략의 생성을 캐싱합니다. flatmap이나 composite를 사용하여 전략을 많이 인스턴스화해야 하는 코드의 성능이 크게 개선될 수 있습니다.

### 1.18.0 - 2015-12-21

새 기능:

- 테스트와 find는 이제 전역 random 모듈을 기반으로 명시적으로 시드가 설정됩니다. 즉, 하나를 다른 하나 안에 중첩하면 이제 상태 검사 오류가 발생합니다. 또한 random에 시드를 설정하여 전역 무작위화를 제어할 수 있습니다.
- 전역 random 모듈에 시드를 설정해 주고, 테스트 안에서 사용해도 상태 검사 경고가 발생하지 않도록 처리하는 새로운 random_module() 전략이 있습니다.
- floats()는 이제 새로운 두 인수 allow_nan과 allow_infinity를 받습니다. 기본값은 이전 동작이지만, False로 설정하면 이름이 뜻하는 대로 동작합니다.

버그 수정:

- Python 3.4 이상에서 text()를 사용하는 테스트가, 명시적으로 시드를 설정하거나 derandomize 모드를 사용해도 실제로는 결정적이지 않던 버그를 수정합니다. 생성이 해시 무작위화의 영향을 받는 딕셔너리 순회 순서에 의존했기 때문입니다.
- 복잡한 전략에서 최초 상태 검사의 소요 시간이 이후 테스트의 시드 설정에 영향을 줄 수 있던 버그를 수정합니다. 이 역시 일부 시나리오에서 결정적이어야 할 테스트를 비결정적으로 만들었습니다.
- 일부 상황에서 flatmap()은 생성할 수 있는 구조적으로 비슷한 두 값을 혼동하여, 처음에는 오류를 만들지만 두 번째에는 오류가 아닌 다른 값을 만드는 불안정한 테스트를 낳을 수 있었습니다. 같은 버그가 composite()에서도 가능했을 것으로 보입니다.
- flatmap()과 composite()의 최초 생성이 이제 어느 정도 빨라질 것입니다. lists(s.flatmap(f))와 같은 구성처럼 한 번의 실행에서 같은 전략으로 많은 값을 뽑을 때 특히 두드러질 것입니다. 축소 성능이 나빠졌을 *수도* 있지만, 테스트한 표준 시나리오 중 어느 것에서도 주목할 만큼 나쁜 결과가 나오지는 않았습니다.

### 1.17.1 - 2015-12-16

명시적 예제를 제공하기 위해 @example 데코레이터를 사용한 테스트에서 ‘note’ 함수를 사용할 수 없던 점을 수정하는 작은 버그 수정 릴리스입니다.

### 1.17.0 - 2015-12-15

실제로는 1.16.1과 같은 릴리스이지만, 1.16.1은 패치 릴리스에 넣을 의도가 없었던 다음 추가 변경을 포함하고 있어 철회되었습니다(완전히 안정적이지만 마이너 버전을 올렸어야 할 더 큰 변경입니다):

- Hypothesis는 이제 테스트 실행의 일부로 일련의 “상태 검사”를 수행합니다. 사람들이 자주 겪는 일반적인 오류 상태 중, 반드시 테스트를 실패하게 하지는 않지만 성능 저하나 혼란스러운 결과 등을 일으킬 수 있는 것을 감지하고 경고합니다.

### 1.16.1 - 2015-12-14

참고: 이 릴리스는 제거되었습니다.

2.7에서 Hypothesis의 bdist를 빌드할 수 있게 하는 작은 버그 수정 릴리스입니다. Python 3 문법이 있는 compat3.py 파일은 Python 2에서 로드되지 않아야 했지만, bdist를 빌드할 때는 로드되었습니다. 특히 이 때문에 setup.py test 실행이 망가졌습니다.

### 1.16.0 - 2015-12-08

이 릴리스에 공개 API 변경은 없지만, 패치 릴리스에 넣기에는 마음이 편치 않은 동작 변경이 포함되어 있습니다.

- hypothesis.strategies의 함수는 더 이상 잘못된 인수에 대해 InvalidArgument를 발생시키지 않습니다. 대신 그런 전략을 사용하는 테스트를 실행할 때 같은 오류가 발생합니다. 일부 경우 시작 시간이 개선될 수 있지만, 주된 이유는 전략의 오류가 로드 시의 오류를 일으키지 않게 하고 pytest.mark.skipif 같은 것과 올바르게 상호 작용할 수 있게 하는 것입니다.
- 레거시 API를 실수로 호출하여 발생하는 오류가 이제 훨씬 덜 혼란스럽습니다. 다만 여전히 NotImplementedError를 던집니다.
- hypothesis.extra.django는 1.9와 호환됩니다.
- max_shrinks=0으로 테스트를 실행하면 이제 실패 시 여전히 테스트를 다시 실행하며, 각 실행 전에 더 이상 “Trying example:”을 출력하지 않습니다. 또한 note()가 이제 max_shrinks=0과 함께 사용할 때 올바르게 동작합니다.

### 1.15.0 - 2015-11-24

두 가지 새 기능이 있는 릴리스입니다.

- 특정 문자 범위와 타입으로 텍스트를 더 유연하게 생성하기 위한 ‘characters’ 전략. [Alexander Shorin](https://github.com/kxepal)님이 친절하게 기여해 주셨습니다.
- 규칙 기반 상태 테스트에 사전 조건 지원을 추가합니다. [Christopher Armstrong](https://github.com/radix)님이 친절하게 기여해 주셨습니다

### 1.14.0 - 2015-11-01

새 기능:

- 최종 테스트 실행의 출력에 추가 정보를 포함할 수 있게 하는 ‘note’ 함수를 추가합니다.
- random.choice를 흉내 내는 선택 함수를 제공하는 ‘choices’ 전략을 추가합니다.
- UUID를 생성하는 ‘uuid’ 전략을 추가합니다
- 각 테스트 실행마다 공유되는 단일 값만 생성하는 전략을 만들 수 있게 하는 ‘shared’ 전략을 추가합니다

버그:

- find나 상태 기반 테스트에서 streaming(x.flatmap(f)) 형태의 전략을 사용하면, 결과 값을 사용할 때 InvalidArgument 오류가 발생했습니다(테스트 컨텍스트 안에서만 호출될 것으로 기대한 코드가 호출되었기 때문입니다).

### 1.13.0 - 2015-10-29

상당히 작은 릴리스이지만, 일부 공개 API 함수를 사용 중단하고 일부 내부 API 기능을 제거하므로 마이너 버전을 올립니다.

- ‘strategy’ 함수에 대한 모든 호출은 이제 사용 중단되었습니다. SearchStrategy 인스턴스만 전달하는 호출(여전히 아무 동작도 하지 않음)도 포함됩니다.
- 문서화된 적이 없는 hypothesis.extra entry_points 메커니즘이 이제 제거되었습니다(이전에 hypothesis.extra 패키지를 불러오던 방식이었으며, 한동안 사용 중단되고 쓰이지 않았습니다)
- hypothesis.extra.datetimes(또는 dates나 times)를 사용하는 실패 사례를 단순화할 때 이전에 OverflowError가 발생할 수 있던 일부 특수한 경우가 이제 수정되었습니다.
- 첫 임포트 시 Hypothesis 로드 시간이 크게 줄었습니다. (제 SSD 노트북에서) 약 250ms였으나 이제 약 100-150ms입니다. 거의 문제가 되지 않지만 콘솔에서 사용할 때 조금 성가셨습니다.
- hypothesis.strategies.randoms가 이전에 __all__에서 누락되어 있었습니다.

### 1.12.0 - 2015-10-18

- repr 계산을 필요할 때까지 미루어, hypothesis.strategies 모듈의 함수로 전략을 만드는 성능을 크게 개선했습니다. flatmap, composite, 상태 기반 테스트를 사용하지 않았다면 성능 문제였을 가능성은 낮지만, 일부 경우에는 상당히 큰 영향이 있을 수 있습니다.
- 람다로 만든 전략의 repr이 여러 경우에 개선되었습니다
- hypothesis.extra.datetimes에 dates()와 times() 전략을 추가합니다
- 설정 시스템에 새로운 ‘profiles’ 메커니즘을 추가합니다
- 최상위 Settings.default 프로퍼티와 개별 설정 모두에 대해 Settings의 가변성을 사용 중단합니다.
- 이제 부모 Settings에서 Settings 객체를 직접 초기화할 수 있습니다.
- 구조 분해 인수를 사용하는 함수에 @given을 사용하려고 하면 이제 더 나은 오류 메시지를 제공합니다(여전히 동작하지는 않지만 더 명확하게 오류를 냅니다),
- 오류 메시지의 철자 여러 개를 수정했습니다
- [pytest](https://pypi.org/project/pytest/)가 상세 모드로 실행할 때 Hypothesis가 생성하는 중간 모듈을 더 이상 표시하지 않을 것입니다
- python 3에서 stdout에 ASCII만 출력할 수 있는 로캘로 실행할 때, Hypothesis가 이제 ASCII가 아닌 repr을 가진 객체의 출력을 올바르게 처리할 것입니다.
- lists()에 unique=True 인수를 추가합니다. unique_by=lambda x: x와 동등하지만 더 편리한 문법을 제공합니다.

### 1.11.4 - 2015-09-27

- 관련 모듈을 임포트한 후 원래대로 되돌려, Hypothesis가 sys.path에 해야 하는 수정을 숨깁니다. cryptography가 windows에서 겪은 문제에 대한 우회 방법입니다.
- 선택지가 많은 큰 리스트에서 sampled_from으로 뽑는 성능을 약간 개선했습니다.
- one_of나 |를 사용하는 전략에서 뽑는 성능을 크게 개선했습니다(내부적으로 많은 전략이 포함됩니다. floats()와 integers()가 모두 이 범주에 속합니다). 1.10.0에서 이들에 영향을 주는 엄청난 성능 회귀가 도입된 것으로 드러났으며, 이 때문에 Hypothesis를 사용하는 테스트가 필요 이상으로 상당히 느려졌을 것입니다.

### 1.11.3 - 2015-09-23

- datetimes() 전략의 인수 유효성 검사를 개선했습니다. 이전에는 max_year < datetime.MIN_YEAR 또는 min_year > datetime.MAX_YEAR로 설정하면 InvalidArgument 오류가 발생하지 않고 혼란스럽게 동작했습니다.
- pytest < 2.7에서 실행할 때의 호환성(플러그인을 비활성화하여 달성).

### 1.11.2 - 2015-09-23

버그 수정:

- Settings(database=my_db)가 기본 설정으로 사용될 때 올바르게 상속되지 않아, 새로 만든 설정이 database_file 설정을 사용하고 SQLite 예제 데이터베이스를 만들었습니다.
- Settings.default.database = my_db가 이전에는 오류를 발생시켰으나 이제 동작합니다.
- 단순화 중에 버그를 일으키지 않는 예제를 많이 시도한 경우 때때로 타임아웃이 크게 초과될 수 있었습니다.
- basic() 전략을 사용하는 많이 단순화된 예제를 데이터베이스에서 불러올 때 Python이 재귀 오류를 일으킬 수 있었습니다.
- 경고를 내보내지 않도록 pytest 플러그인에서 사용 중단된 API 사용을 제거합니다

기타:

- hypothesis-pytest가 이제 hypothesis 핵심의 일부입니다. 외부에서 보이는 결과는 없어야 하지만, hypothesis-pytest를 제거하고 Hypothesis에만 의존하도록 의존성을 업데이트해야 합니다.
- hypothesis.extra.datetimes() 전략의 repr 개선.
- Backend의 추상 기본 클래스에 .close() 메서드를 추가합니다(주 구현에는 이미 있었습니다).

### 1.11.1 - 2015-09-16

버그 수정:

- Hypothesis 테스트를 병렬로 실행할 때(예: pytest-xdist 사용) 코드 생성으로 인한 경합 조건이 있었습니다.
- 여러 스레드에서 sqlite 연결을 사용하지 않도록 예제 데이터베이스가 이제 스레드별로 캐싱됩니다. 이로써 Hypothesis는 이제 완전히 스레드 안전할 것입니다.
- min_value나 max_value만 설정한 floats()의 분포가 매우 나빴습니다.
- 3.5에서 실행하면 inspect.getargspec 사용 때문에 Hypothesis가 사용 중단 경고를 내보냈습니다

### 1.11.0 - 2015-08-31

- 문자열이 아닌 alphabet을 사용하는 text()가 알파벳의 내용 대신 repr()을 사용했습니다. 이는 명백히 어리석은 동작입니다. 이제 유니코드 문자열로 변환할 수 있는 것의 모든 시퀀스에서 동작합니다.
- @given은 이제 정의에 명시적인 위치 인수가 없고 가변 인수만 있는 메서드에서 동작합니다([issue #118](https://github.com/HypothesisWorks/hypothesis/issues/118)). 이제 @given이 기본값을 추가하는 것 외에는 함수의 argspec을 변경하지 않음을 뜻하므로 연쇄 효과가 있을 수 있습니다.
- 이전에 flatmap을 사용했을 전략을 더 자연스럽게 정의하기 위한 새로운 @composite 기능 도입.

### 1.10.6 - 2015-08-26

Django 1.7의 픽스처 지원을 수정합니다.

### 1.10.4 - 2015-08-21

아주 작은 버그 수정 릴리스:

- database_file 설정이 None으로 설정되면 테스트를 실행할 때 오류가 발생했습니다. 이제는 database를 None으로 설정하는 것과 같은 동작을 합니다.

### 1.10.3 - 2015-08-19

또 하나의 작은 버그 수정 릴리스입니다.

- lists(elements, unique_by=some_function, min_size=n)은 n > Settings.default.average_list_length이면 ValidationError를 발생시켰습니다. 리스트의 최소 크기보다 짧은 평균 리스트 길이를 사용하려 했는데, 이는 불가능하기 때문입니다. 이제 이런 상황에서는 대신 최소 크기의 두 배를 기본값으로 사용합니다.
- basic() 전략은 테스트 실행마다 서로 다른 값을 최대 10개까지만 만들었습니다(예를 들어 리스트 안에 있으면 좋지 않습니다). 이는 명백히 어리석은 동작이었습니다. 이제는 중복된 데이터와 중복되지 않은 데이터 모두 훨씬 더 나은 분포로 만듭니다.

### 1.10.2 - 2015-08-19

작은 버그 수정 릴리스입니다:

- hypothesis에서의 별표 임포트가 이제 올바르게 동작할 것입니다.
- flatmap을 사용하는 예제의 품질이 더 좋아집니다. 이전 구현 방식은 Hypothesis가 일부 예제를 중복으로 잘못 표시하는 문제를 일으켰습니다.

### 1.10.0 - 2015-08-04

단순한 버그 수정 및 성능 릴리스이지만, 일부 준공개 API를 변경하므로 마이너 버전을 올립니다.

- 분기가 많은 one_of() 전략의 성능이 크게 개선되었습니다. 특히 recursive() 전략이 포함됩니다. 한 recursive() 전략을 다른 recursive() 전략의 기반 전략으로 사용하는 경우가 사용할 수 없을 만큼 느린 수준(생성된 예제당 수십 초)에서 적당히 빠른 수준으로 바뀔 것입니다.
- Python 2에서 ASCII가 아닌 유니코드를 반환하는 잘못된 __repr__ 구현을 가진 값에 대한 just()와 sampled_from()의 처리를 개선했습니다.
- 내부 morpher API를 훨씬 덜 범용적으로 변경하여 flatmap의 성능을 개선했습니다.
- 새로운 준공개 BuildContext/정리 API를 도입합니다. 이를 통해 전략은 예제가 완료되면 실행할 정리 작업을 등록할 수 있습니다. find와는 다소 이상하게 상호 작용한다는 점에 유의하세요.
- 스트리밍 전략의 단순화 동작 개선.
- Python 2에서 구조 분해 인수를 사용하는 람다에 대해 오류를 내지 않습니다.
- 좋은 repr이 없던 몇몇 전략에 더 나은 repr을 추가합니다.
- randoms()가 제공하는 Random 인스턴스를 이제 복사할 수 있습니다.
- debug 상세 출력 수준을 사용할 때 단순화에 관한 디버깅 정보가 약간 늘어났습니다.
- 가변 인수가 있는 함수에 given을 사용하는 것을 지원하지만, 위치 인수로 전달하는 것은 지원하지 않습니다.

### 1.9.0 - 2015-07-27

코드명: 위대한 통합.

이 릴리스에는 상당히 큰 변경 두 가지가 포함되어 있습니다.

첫 번째는 hypothesis-extra 메커니즘의 사용 중단입니다. 이제부터 hypothesis-pytest(성격이 다르며 계속 별도로 유지됨)를 제외하고 이전에 그 아래에 묶여 있던 모든 패키지가 해당됩니다. 기능은 그대로이며 정확히 같은 위치에서 여전히 임포트할 수 있습니다. 더 이상 별도의 패키지가 아닐 뿐입니다.

두 번째는 다른 전략으로부터 재귀적으로 전략을 구성할 수 있게 하는 새로운 전략 구성 방식을 도입하는 것입니다.

또한 전략 객체에서 .example()을 호출하면 실제로 얻게 될 데이터를 더 잘 대표하는 예제를 제공하는 사소한 변경도 포함되어 있습니다. 이전에는 예제를 인위적으로 단순하게 만드는 로직이 있었지만 좋지 않은 생각이었던 것으로 드러났습니다.

### 1.8.5 - 2015-07-24

기능 변경은 없지만, Windows에서의 설치를 망가뜨렸을 이전 패키지 빌드의 실수를 수정합니다.

### 1.8.4 - 2015-07-20

수정된 버그:

- floats() 호출의 양 끝점이 부동소수점이 아니라 단지 부동소수점으로 변환할 수 있는 값(예: 정수)이면, 이 값들이 생성된 데이터에 포함되어 부동소수점이 아닌 값이 생성되었습니다.
- flatmap, map, filter의 정의에 사용한 람다를 여러 줄로 나누면 repr이 망가지고, 이는 다시 사용을 망가뜨렸습니다.

### 1.8.3 - 2015-07-20

실패가 명시적 예제에서 발생했을 때 “Falsifying example”이 출력되지 않았습니다.

### 1.8.2 - 2015-07-18

또 하나의 작은 버그 수정 릴리스:

- ForkingTestCase를 사용할 때 프로세스가 비정상적으로 종료되면(예: os._exit 때문에) 대개 반증 예제가 출력되지 않았습니다.
- 기본 알파벳으로 text()를 사용할 때 문자 분포를 개선했습니다. 특히 알파벳에서 ASCII와 공백의 분포가 더 좋아집니다.

### 1.8.1 - 2015-07-17

Python 2.7에서 ASCII가 아닌 텍스트를 반환하는 잘못된 repr을 가진 사람들을 위한 우회 방법이 포함된 작은 릴리스입니다. 실제로 동작해야 하는 것이 아니므로 그 자체로 Hypothesis의 버그 수정은 아니지만, Hypothesis는 일반적인 경우보다 repr에 더 크게 의존하므로 우회 방법을 둘 가치가 있습니다.

### 1.8.0 - 2015-07-16

새 기능:

- 전략의 repr, 특히 hypothesis.strategies에서 온 전략의 repr이 훨씬 더 합리적입니다. 이제 같은 전략을 만드는 python 코드를 repr로 가질 것입니다.
- lists()는 unique_by 인수를 받습니다. 이 인수는 생성된 리스트가 어떤 키 함수(해시 가능한 값을 반환해야 함)에 따라 고유한 원소만 포함하도록 강제합니다.
- 디버깅에 도움이 되도록 불안정한 테스트의 오류 메시지를 개선했습니다.

대체로 보이지 않지만 코드에서 새로운 버그를 찾게 될 수 있는 구현 세부 사항:

- 세트와 딕셔너리 생성이 이제 더 나은 범위의 결과를 만들 것입니다.
- 경계가 있는 floats는 이제 ‘임계값’에 더 집중하여 특수한 경우의 값을 만들려고 합니다.
- flatmap은 이제 복잡한 경우의 단순화가 더 좋아지고, 전반적으로도 (바라건대) 더 신뢰할 수 있을 것입니다.

버그 수정:

- 이전에는 포크 실행기를 사용하면 assume()을 사용할 수 없었습니다.

### 1.7.2 - 2015-07-10

순수한 버그 수정 릴리스입니다:

- 데이터베이스에 오래된 데이터가 있는 상태에서 floats()를 사용하면, 테스트에서 때때로 min_value나 max_value를 지키지 않는 값을 받을 수 있었습니다.
- 신뢰할 수 없는 테스트에서 Flaky 오류를 받으면 원인이 된 예제가 잘못 표시되었습니다.
- 2.6의 backports 의존성이 잘못 지정되었습니다. 이는 Hypothesis에서 유니버설 휠(wheel)을 빌드하는 경우에만 문제를 일으켰는데, Hypothesis는 그런 방식으로 배포되지 않습니다. 따라서 의존성의 휠을 명시적으로 빌드하면서 Python 2.6과 그 이후 버전의 Python을 함께 지원하지 않는 한 아마 영향을 받지 않았을 것입니다.
- 오른쪽 전략이 왼쪽에 민감하게 의존하는 방식으로 flatmap을 사용하면, 버그를 최소화할 때 신뢰할 수 없는 예제가 만들어져 Flaky 오류를 가끔 보았을 수 있습니다. 솔직히 이 사용 사례는 여전히 다소 까다로울 수 있습니다. 이 코드는 1.8에서 크게 재설계될 예정이지만, 그동안 이 릴리스는 제가 아는 이 오류의 유일한 원인을 수정합니다.

### 1.7.1 - 2015-06-29

코드명: 1.7.0은 없다.

너무 이른 업로드로 인한 약간의 기술적 문제로 1.7.0 릴리스가 철회되었습니다. 이런.

이 릴리스의 주요 기능은 Python 2.6 지원입니다. 대부분의 작업을 해 주신 Jeff Meadows님께 감사드립니다.

기타 소규모 기능

- strategies에 이제 주어진 컬렉션 값의 순열을 내놓는 전략을 반환하는 permutations() 함수가 있습니다.
- 불안정한 테스트가 있으면 상세 보고를 켜지 않았더라도 Flaky로 실패하기 전에 마지막으로 본 예외를 출력합니다.
- 다소 실험적인 git 병합 스크립트를 “python -m hypothesis.tools.mergedbs”로 사용할 수 있습니다. 사용 방법은 해당 파일의 독스트링에 있습니다.

버그 수정:

- filter 사용의 성능을 개선했습니다. 특히 많이 필터링되는 전략을 다수 포함하는 테스트의 성능이 훨씬 좋아질 것입니다.
- 음수 min_value를 가진 floats()가 올바르게 동작하지 않았습니다(걱정스럽게도 조용히 아무 예제도 실행하지 못했습니다). 이제 수정되었습니다.
- sampled_from을 사용하는 테스트는 샘플링되는 원소의 수가 min_satisfying_examples보다 작으면 오류를 냈습니다.

### 1.6.2 - 2015-06-08

작은 버그 수정 몇 가지입니다:

- 데이터베이스에서 예제를 읽을 때 binary() 전략의 값에 대해 크기 경계의 유효성이 검사되지 않았습니다.
- sampled_from이 이제 hypothesis.strategies의 __all__에 있습니다
- floats는 더 이상 음의 정수를 정수가 아닌 양수보다 단순하다고 간주하지 않습니다
- 작은 부동소수점 구간이 이제 원소 수를 올바르게 셉니다. 따라서 값이 몇 개밖에 없을 만큼 좁은 부동소수점 구간이 있어도, Hypothesis에 남은 값이 없을 때 더 이상 오류가 발생하지 않습니다.

### 1.6.1 - 2015-05-21

1.6.0이 사용 중단된 API와 함께 flatmap을 사용하는 것을 망가뜨리고, 전달된 함수의 반환값을 전략으로 변환하는 대신 SearchStrategy 인스턴스를 반환한다고 가정하던 버그를 수정하는 작은 패치 릴리스입니다.

### 1.6.0 - 2015-05-21

여러 버그를 수정하고 일부 이상한 동작을 다듬기 위한 비교적 작은 릴리스입니다.

- flatmap이 이전 전략을 재사용하던 치명적인 버그를 수정합니다. flatmap 코드가 모두 순수했다면 괜찮습니다. 그렇지 않다면 동작하고 있다는 것 자체가 놀랍습니다. 특히 django 모델과 함께 flatmap을 사용하려면 반드시 이 버전으로 업그레이드해야 합니다.
- 이전에 작업을 다시 해야 했던 일부 경우에 flatmap의 단순화 성능이 이제 더 좋아질 것입니다.
- 단순화 중에 서로게이트가 있는 유효하지 않은 유니코드 데이터가 생성될 수 있던 버그를 수정합니다(실제 생성 중에는 이미 걸러졌습니다).
- Hypothesis 데이터베이스는 이제 데이터 타입 대신 테스트 이름을 키로 사용합니다. 새로운 전략 API에서는 이 편이 훨씬 합리적이며 일반적으로 더 견고합니다. 업그레이드하면 이전 예제를 잃게 됩니다.
- 데이터베이스는 이제 올바르게 역직렬화하지 못한 값을 삭제하지 않고 건너뛰기만 합니다. 이는 호환되지 않는 여러 전략이 같은 키를 공유하는 경우를 처리하기 위한 것입니다.
- find도 이제 탐색 대상 함수의 해시를 키로 하여 데이터베이스에 값을 저장하고 불러옵니다.
- 상태 기반 테스트는 이제 값을 직렬화하여 데이터베이스에 저장하고 불러옵니다. 사실 이전에도 그랬어야 했습니다. 이는 버그였습니다.
- 테스트에 다른 상세 출력 수준을 전달하면 완전히 올바르게 동작하지 않아 일부 메시지가 누락되었습니다. 이제 수정되었습니다.
- 함수 본문에 유니코드 문자가 있는 비무작위화 테스트가 Python 2.7에서 오류를 내던 버그를 수정합니다.

### 1.5.0 - 2015-05-14

코드명: 전략적 후퇴.

이 릴리스의 목적은 전략을 구성하는 API를 근본적으로 단순화하는 것입니다. @strategy.extend와 전략으로 변환되는 것들을 사용하던 이전 방식 대신, 이제 전략을 직접 구성하면 됩니다.

이는 호환성을 깨는 주요 변경이므로 이전의 전략 정의 방식은 Hypothesis 2.0까지 계속 동작하지만, 이제 사용 중단 경고를 내보냅니다.

전략을 정의하는 함수가 조절할 수 있는 다이얼을 많이 제공하므로 새 API는 훨씬 더 강력하기도 합니다. 자세한 내용은 [업데이트된 데이터 섹션](reference/strategies.md)을 참고하세요.

기타 변경:

> - @given 호출에서 키워드 인수와 위치 인수를 섞는 것도 사용 중단되었습니다.
> - ‘strict’라는 새로운 설정이 있습니다. True로 설정하면 Hypothesis는 경고를 단순히 출력하는 대신 발생시킵니다. Hypothesis 마이너 릴리스가 코드를 망가뜨릴 수 있게 되므로 기본적으로 켜 두는 것은 권장하지 않지만, 사용 중단된 API의 모든 사용을 확실히 잡아내는 데 유용할 수 있습니다.
> - 설정의 max_examples는 이제 가정을 충족하는 (대체로) 고유한 예제의 최대 개수를 의미하는 것으로 해석됩니다. 기본값이 더 큰 새로운 설정 max_iterations가 이전의 해석을 따릅니다.
> - 새롭고 더 빠른 매개변수 선택 알고리즘 덕분에 예제 생성이 훨씬 빨라질 것입니다. 이는 주로 단순한 데이터 타입에서 나타납니다. 복잡한 타입에서는 매개변수 선택이 차지하는 비중이 거의 확실히 작습니다.
> - 단순화에 새로운 휴리스틱이 몇 가지 생겨, 이전에 매우 오래 걸릴 수 있던 경우가 줄어드는 경향이 있을 것입니다.
> - 이전에는 중복 예제가 많은 경우 timeout이 지켜지지 않았습니다. max_examples가 중복을 세었으므로 문제가 될 만한 방식으로 마주치기는 매우 어려웠고, 아마 이전에 알아채지 못했을 것입니다.
> - SearchStrategy API를 내부적으로 여러 가지 단순화했습니다.
> - 이제 hypothesis.__version__으로 현재 Hypothesis 버전에 접근할 수 있습니다.
> - TestCase 인프라 없이 상태 기반 테스트를 실행하기 위한 최상위 함수가 제공됩니다.

### 1.4.0 - 2015-05-04

코드명: 이게 무슨 상태람.

이 릴리스의 *큰* 기능은 새롭고 다소 실험적인 상태 기반 테스트 API입니다. [해당 섹션](reference/api.md#stateful)에서 자세한 내용을 읽을 수 있습니다.

이를 개발하는 과정에서 나온 두 가지 소규모 기능:

- 이제 settings.max_shrinks를 설정하여 Hypothesis가 테스트 인수의 축소를 시도하는 횟수를 제한할 수 있습니다. 0 이하로 설정하면 Hypothesis는 테스트를 다시 실행하지 않고 실패를 직접 발생시킵니다. 기술적 한계로 인해 max_shrinks가 0 이하이면 Hypothesis는 실패한 예제만이 아니라 테스트를 호출하는 *모든* 예제를 출력한다는 점에 유의하세요. 또한 max_shrinks를 0으로 설정하는 것을 테스트를 실행하는 합리적인 방법으로 생각하지 않으며, 실제로는 디버그 기능으로 간주해야 합니다.
- verbose보다도 *더* 상세한 새로운 debug 상세 출력 수준이 있습니다. 아마 이를 원하지는 않을 것입니다.

준공개 SearchStrategy API의 호환성 파괴:

- 이제 u가 v로 단순화되면 strictly_simpler(u, v)가 성립하지 않아야 한다는 것이 SearchStrategy의 필수 불변 조건입니다. 즉, 단순화가 복잡도를 줄일 필요는 없지만 *늘려서는* 안 됩니다. 이 불변 조건을 강제하자 정수, 부동소수점, 세트의 단순화가 최적이 아니던 버그 몇 가지가 발견되었습니다.
- 기본 데이터의 정수는 이제 64비트에 들어맞아야 합니다. 그 결과 python 정수 타입은 이제 문자열로 직렬화되며, 일부 타입은 불필요하게 큰 난수 시드를 더 이상 사용하지 않습니다.

이어서 Hypothesis 상태 기반 테스트를 Hypothesis 자체에 적용했으며, 그 결과 Hypothesis 자체에서 놀라울 만큼 많은 사소한 버그가 발견되었습니다.

수정된 버그(전부는 아니지만 대부분 상태 기반 테스트의 결과)는 다음을 포함합니다:

- 스트리밍 예제의 직렬화가 아마 결코 알아채지 못할 방식으로 불안정했습니다. 템플릿을 생성하고, 단순화하고, 직렬화하고, 역직렬화하고, 다시 직렬화한 다음 역직렬화하면 단순화된 스트림이 아니라 원래 스트림을 얻게 됩니다.
- max_examples를 데이터베이스에 이미 저장된 예제 수보다 낮게 줄이면 ValueError가 발생했습니다. 또한 데이터베이스에 max_examples보다 많은 예제가 있으면 모두 고려되었습니다.
- @given은 더 이상 (함수를 호출한 적이 없는) 중복 예제를 max_examples에 포함하여 세지 않습니다. 이로 인해 테스트가 더 느리게 실행될 수 있지만, 아마 단지 더 많은 예제를 시도하기 때문일 것입니다.
- 더 나은 성능과 더 높은 품질의 예제로 이어질 예제 탐색의 전반적인 개선. 특히 쓸모없는 결과를 만든 이력이 있는 매개변수를 더 적극적으로 솎아 냅니다. 쓸모없는 예제가 나올 확률을 줄일 뿐 아니라, 선택할 가능성이 거의 없던 매개변수를 확인하지 않는 편이 훨씬 빠르기 때문에도 유용합니다!
- integers_from과 값이 하나뿐인 타입의 리스트(예: [None])는 이전에 중복률이 매우 높아 아마 예제를 몇 개밖에 얻지 못했을 것입니다. 이제 중복률이 훨씬 낮으며, 탐색의 개선으로 애초에 문제가 덜 됩니다.
- 때때로 단순화가 정의된 타임아웃보다 훨씬 오래 걸리는 것을 볼 수 있었습니다. 타임아웃을 *성공한* 단순화 이후에만 확인했기 때문에, Hypothesis가 성공하지 못하는 단순화에 많은 시간을 쓰고 있으면 제때 중단되지 않았습니다. 이제 타임아웃은 성공하지 못한 단순화에도 적용됩니다.
- Python 2.7에서 integers_from 전략의 시작점이 64비트 정수의 최대 크기이거나 그에 가까우면 단순화 중에 OverflowError로 실패했습니다.
- __name__ 어트리뷰트가 없는 함수로 flatmap과 map을 호출하면 실패했습니다.
- max_examples가 min_satisfying_examples보다 작으면 항상 오류가 발생했습니다. 이제 min_satisfying_examples의 상한은 max_examples입니다. 여기에 충족해야 할 가정이 있으면 여전히 오류가 발생한다는 점에 유의하세요.

몇 가지 사소한 품질 개선:

- 스트림의 리스트, flatmap된 전략, 기본 전략의 단순화가 이제 약간 더 좋아질 것입니다.

### 1.3.0 - 2015-05-22

새 기능:

- 중간 결과와 예외를 출력하기 위한 새로운 상세 출력 수준 API.
- 지정된 알파벳에서 생성되는 문자열을 위한 새로운 지정자.
- 예제가 충분하지 않아 실패하는 테스트의 오류 메시지 개선.

버그 수정:

- ForkingTestCase를 사용하면 때때로 열린 파일이 너무 많아지던 오류를 수정합니다.
- flatmap을 사용한 실패 예제를 저장할 때 오류가 발생할 수 있던 문제를 수정합니다.
- 이전에 전혀 지원하지 않았던 것으로 보이는 sampled_from의 단순화를 구현합니다. 이런.

전반적인 개선:

- one_of나 sampled_from을 사용할 때 예제의 범위 개선.
- 복잡한 값의 리스트를 단순화할 때의 병적인 성능 문제를 일부 수정합니다.
- 높은 코드 포인트의 유니코드 문자열이 필요한 예제를 단순화할 때의 병적인 성능 문제를 일부 수정합니다.
- Random이 이제 더 읽기 쉬운 예제로 단순화됩니다.

### 1.2.1 - 2015-04-16

새로운 실행기 기능의 버그에 대한 작은 패치 릴리스입니다. 실패하려면 결과에 무언가를 해야 하는 테스트가 대신 불안정한 것으로 보고되었습니다.

### 1.2.0 - 2015-04-15

코드명: 줍는 사람이 임자.

여러 가지 새 기능과 개선.

- 테스트가 실행되는 방식을 사용자 정의하는 메커니즘을 제공합니다.
- 각 예제를 실행하기 전에 포크하는 테스트 러너를 제공합니다. 이를 통해 세그폴트나 C 수준의 단언 실패를 일으킬 수 있는 네이티브 코드의 테스트를 더 잘 지원할 수 있습니다.
- 단지 테스트 러너로서가 아니라 예제를 직접 찾는 데 Hypothesis를 사용하는 것을 지원합니다.
- 지연 로딩되는 무한한 데이터 스트림을 생성할 수 있는 새로운 streaming 타입. 여러 예제가 필요하지만 몇 개인지 모를 때 안성맞춤입니다.
- 큰 정수 범위의 지원 개선. 이제 기본적으로 어떤 크기의 범위로도 integers_in_range를 사용할 수 있습니다. 이전에는 큰 범위가 메모리를 모두 차지하고 끝없이 오래 걸렸습니다.
- 정수가 이전보다 더 넓은 범위의 데이터를 만듭니다. 이전에는 머신 워드에 들어맞지 않는 정수를 드물게만 만들었습니다. 이제는 훨씬 더 흔합니다. 이는 정수를 기반으로 하는 다른 숫자 타입에도 전파됩니다.
- @given 인수의 유효성 검사 개선. 이전에 조용히 잘못 동작했을 일부 상황이 이제 오류를 발생시킵니다.
- Hypothesis가 특별히 시도하는 부동소수점 특수한 경우의 집합에 +/- sys.float_info.max를 포함합니다.
- 끝점 중 하나로 +/- sys.float_info.max가 주어질 때 발생하는 부동소수점 범위의 버그 몇 가지를 수정합니다… (실제로는 x, y는 유한하지만 y - x가 무한대일 만큼 충분히 멀리 떨어진 임의의 두 부동소수점). 이 경우 범위 안의 값 대신 무한대 값이 생성되었습니다.

### 1.1.1 - 2015-04-07

코드명: 여기 볼 것 없습니다

Django 통합 릴리스를 막을 일부 내부 버그를 수정하기 위해 내놓은 패치 릴리스일 뿐이며, 실제로 이전에 누군가 사용할 수 있었던 것에는 아무 영향도 없었습니다. 마침 제때 완성한 floats의 사소한 품질 수정도 포함되어 있습니다.

- 이전에 릴리스된 버전에서는 마주칠 수 없었지만 hypothesis-django를 망가뜨린, 객체 생명주기 관리에 관한 내부 버그 일부를 수정합니다.
- 부동소수점 수를 매우 작은 수 쪽으로 다소 덜 적극적으로 치우치게 합니다

### 1.1.0 - 2015-04-06

코드명: 아무도 M으로 시작하는 단어를 말하지 마세요.

- 유니코드 문자열이 ASCII 문자 쪽으로 더 강하게 치우칩니다. 이전에는 전체 공간에 걸쳐 생성되었습니다. 이는 주로 assume()으로 유니코드 문자열의 모양을 만들려는 사람들이 덜 고생하게 하기 위한 것입니다.
- 이전 버전의 Hypothesis 예제 데이터베이스를 새 버전과 함께 사용할 때 이론적으로 불가사의한 버그를 일으킬 수 있던 데이터 역직렬화 코드를 여러 가지 수정했습니다. 제가 아는 한 이 버그를 일으킬 수 있던 변경이 실제로 발견된 적은 없습니다. 이런 성격의 버그를 보고한 사람도 분명히 없었습니다.
- Decimal과 Fraction을 기본으로 지원합니다.
- 키가 가변적인 딕셔너리를 위한 새로운 딕셔너리 지정자.
- 훨씬 더 빠르고 품질이 높은 단순화. 특히 데이터 컬렉션에서 그렇습니다.
- 다른 전략으로부터 전략을 구성하는 더 나은 방법을 위한 Strategy의 새로운 filter() 및 flatmap() 메서드.
- 기존의 일치하는 전략이 필요 없고 SearchStrategy 인터페이스의 온전한 공포나 비공개적 성격에 노출되지 않고도, 처음부터 자신만의 전략을 정의할 수 있게 하는 새로운 BasicStrategy 클래스.

### 1.0.0 - 2015-03-27

코드명: 발사!

이 릴리스에는 코드 변경이 없습니다. 일부 문서가 업데이트된 0.9.2 릴리스와 정확히 같습니다.

### 0.9.2 - 2015-03-26

코드명: T-1일.

- floats_in_range는 범위가 우연히 (0, 1)이 아닌 한 실제로 floats_in_range를 만들지 않았습니다. 이를 수정합니다.

### 0.9.1 - 2015-03-25

코드명: T-2일.

- 람다에 map을 사용하여 전략을 정의하면 결과가 데이터베이스에 저장되지 않던 버그를 수정합니다.
- 리스트, 문자열 또는 경계가 있는 정수 범위를 사용하는 예제를 단순화할 때 성능이 크게 개선되었습니다.

### 0.9.0 - 2015-03-23

코드명: 최종 카운트다운

이 릴리스는 1.0-RC1이라고 부를 수도 있습니다.

아주아주 작은 버그 수정이 포함되어 있지만, 이 릴리스의 진짜 핵심은 기능 동결을 선언하는 것입니다. 무언가 정말로 크게 잘못되지 않는 한 0.9.0과 1.0 사이에 기능 변경은 전혀 없습니다. 새 기능은 추가되지 않고, 호환성을 깨는 API 변경도 발생하지 않습니다. Hypothesis가 안정적이고 사용할 준비가 되었다고 선언하고 축하 파티를 열기 전의 마지막 점검입니다.

지금부터 1.0까지 발견되는 모든 버그에 대한 버그 포상: 언젠가 같은 시기에 같은 도시에 있게 된다면 음료(알코올이든 카페인이든 그 밖의 것이든)를 사 드리고 악수하겠습니다.

유일한 작은 버그 수정:

- pypy에서 데이터베이스가 가비지 컬렉션될 때 올바르게 닫히지 않아, 데이터베이스를 반복해서 만들고 닫지 않으면 메모리 누수와 혼란스러운 오류 메시지가 발생했습니다. 이렇게 하고 있었을 가능성은 매우 낮으며, 이 버그를 알아챘을 확률도 매우 낮습니다.

### 0.7.2 - 2015-03-22

코드명: 위생적 매크로가 아니면 죽음을

- 이제 @given의 인수 이름을 ‘f’로 지정해도 망가지지 않습니다([issue #38](https://github.com/HypothesisWorks/hypothesis/issues/38))
- strategy_test_suite의 이름이 이제 실제로 strategy_test_suitee가 아니라 문서에 적힌 대로 strategy_test_suite입니다
- 이제 Settings 객체를 컨텍스트 관리자로 사용하여 해당 컨텍스트 안에서 기본값을 일시적으로 재정의할 수 있습니다.

### 0.7.1 - 2015-03-21

코드명: 포인트 릴리스는 더 빠르다

- 제한된 알파벳으로 매개변수화하여 문자열 생성을 개선했습니다
- 문자열 단순화가 더 빨라졌습니다. 이전에는 높은 범위의 유니코드 문자가 있는 문자열을 단순화할 때 그보다 작은 모든 유니코드 문자를 시도했습니다. 이는 상당히 무의미했습니다. 이제는 짧은 범위 이후 중단합니다(다른 단순화 연산 덕분에 재귀 호출을 통해 여전히 더 작은 문자에 도달할 수 있습니다).
- 먼저 가운데를 이진 분할해 보아 리스트 단순화가 더 빨라졌습니다
- 리스트의 동일한 원소를 동시에 단순화합니다. 따라서 중복이 있을 때만 버그가 발생하는데 예를 들어 [-17, -17]을 뽑았다면, 이제 [0, 0]으로 단순화됩니다.

### 0.7.0, - 2015-03-20

코드명: 수상할 만큼 진짜처럼 보이기 시작함

아마 1.0 이전의 마지막 마이너 릴리스일 것입니다. 안정성 개선, Hypothesis를 더 쉽게 시험해 볼 수 있도록 설계된 몇 가지 사용성 요소, 그리고 API의 마지막 거친 부분을 다듬는 작업으로 구성되어 있습니다.

- 속도와 메모리 사용량의 상당한 개선
- 전략이 생성하는 데이터의 예를 제공하는 example() 메서드를 전략 객체에 추가합니다.
- 전략의 .descriptor 어트리뷰트를 제거합니다
- descriptor_test_suite의 이름을 strategy_test_suite로 변경합니다
- 몇 군데 남아 있던 descriptor의 이름을 specifier로 변경합니다(descriptor는 Python에서 이미 정의된 의미가 있습니다)

### 0.6.0 - 2015-03-13

코드명: 죄송합니다, 그 API를 쓰고 계셨나요?

주로 “API의 이상한 부분을 모두 단순화하는” 릴리스입니다. 그 결과 호환성을 깨는 변경이 많습니다. 핵심 타입과 함께 @given만 사용한다면 아마 괜찮을 것입니다.

구체적으로는 다음과 같습니다:

- 상태 기반 테스트가 API에서 제거되었습니다
- 데이터베이스를 사용하는 방식이 덜 유용해졌습니다(죄송합니다). 다른 테스트에서 저장한 값을 재조립하는 기능이 현재 동작하지 않습니다. 아마 1.0 이후에 되살릴 것입니다.
- SpecificationMapper는 더 이상 존재하지 않습니다. 대신 strategy라는 ExtMethod가 있으며, 이를 확장하여 다른 타입을 전략으로 변환하는 방법을 지정합니다.
- 이제 설정을 확장할 수 있으므로 전략을 구성하기 위한 자신만의 설정을 추가할 수 있습니다
- MappedSearchStrategy에는 더 이상 unpack 메서드가 필요하지 않습니다
- 기본적으로 SearchStrategy의 모든 내부 구현이 대대적으로 변경되었습니다. MappedSearchStrategy를 사용하지 않고 SearchStrategy를 직접 구현했다면 수정 방법에 대해 저에게 문의하세요.
- 추가 패키지의 동작 방식 변경. 이제 패키지를 지정합니다. 이 패키지에는 load() 메서드가 있어야 합니다. 또한 패키지의 모든 모듈은 hypothesis.extra 아래로 로드됩니다

버그 수정:

- 본문에 ASCII가 아닌 문자가 있는 람다에 falsify를 호출하면 오류가 발생하던 버그를 수정합니다.

Hypothesis Extra:

**hypothesis-fakefactory: hypothesis에서 faker 데이터를 사용하기 위한 확장입니다. 의존 대상은**
  fake-factory입니다.

### 0.5.0 - 2015-02-10

코드명: 자세히 읽어 보세요.

핵심 hypothesis:

- pypy와 python 3.2 지원을 다시 추가합니다
- 이제 일부 인수를 명시적으로 제공하여 @given 함수를 호출할 수 있습니다. hypothesis가 제공했을 모든 인수를 전달하면 반증은 실행되지 않습니다.
- 위와 관련하여, 이제 pytest 픽스처와 mark.parametrize를 서로 간섭하지 않고 Hypothesis와 함께 사용할 수 있습니다.
- 호환성을 깨는 변경: @given은 더 이상 가변 인수가 있는 함수에서 동작하지 않습니다(가변 키워드 인수는 괜찮습니다). 나중에 다시 추가될 수도 있습니다.
- 이제 Windows가 완전히 지원됩니다. 커밋마다 제한된 버전의 테스트 스위트(확장 없이 테스트만)를 windows에서 실행하므로, 이제 Hypothesis 세계의 일등 시민입니다.
- repr이 다른 동일한 복소수의 퍼지 동등성에 관한 버그를 수정합니다(한 좌표가 0일 때 발생할 수 있습니다). 이 기능은 공개된 곳 어디에서도 사용되지 않으므로 사용자에게 영향을 주지 않을 것입니다.
- windows와 32비트 python 빌드에서 부동소수점 생성을 수정합니다. 특정 워드 크기에서만 동작하는 struct.pack 로직을 사용하고 있었습니다.
- 테스트가 타임아웃되고 충분한 예제를 만들지 못하면 이제 Unfalsifiable의 서브클래스인 Timeout을 발생시킵니다.
- 작은 탐색 공간을 더 잘 지원합니다. 이전에는 @given(bool, bool) 같은 것이 예제를 충분히 찾지 못해 실패했습니다. Hypothesis는 이제 이것이 작은 탐색 공간임을 인식하며 이 경우 오류를 내지 않습니다.
- 충족하기 어려운 assume이 있는 경우의 매개변수 탐색 개선. Hypothesis는 이제 유용한 것을 제공할 가능성이 낮은 매개변수를 탐색하는 데 시간을 덜 씁니다.
- “까다로운” 부동소수점이 생성될 확률을 높입니다
- 유니코드 문자열과 바이트 문자열을 섞은 sampled_from이 있으면 유니코드 경고가 발생하던 버그를 수정합니다.
- 직접 정의한 사용자 정의 전략이 올바르게 동작하는지 검증하는 데 사용할 수 있는 표준 테스트 스위트를 추가했습니다.

Hypothesis extra:

먼저, Hypothesis extra 패키지를 소개합니다!

이들은 하나 이상의 의존성이 있어 핵심 Hypothesis에서 분리된 패키지입니다. 모든 hypothesis-extra 패키지는 Hypothesis의 특정 포인트 릴리스에 고정되며, 의존성에 대한 버전 요구 사항이 있습니다. entry_points를 사용하므로 대개 명시적으로 임포트할 필요 없이 경로에 설치되어 있기만 하면 됩니다.

이 릴리스는 그중 두 가지를 도입합니다:

hypothesis-datetime:

이름 그대로입니다. Hypothesis용 datetime을 생성합니다. 패키지를 설치하기만 하면 datetime 지원이 동작하기 시작합니다.

시간대 지원을 위해 pytz에 의존합니다

hypothesis-pytest:

매우 기초적인 pytest 플러그인입니다. 지금은 반증 예제의 표시를 pytest 보고에 연결하는 일만 합니다.

pytest에 의존합니다.

### 0.4.3 - 2015-02-05

코드명: 좁은 Python 빌드라는 것이 있다는 걸 오늘 알았다

버그 하나만 수정합니다.

- “좁은 python 빌드”라는 것이 있는 모양이며, OS X는 python 2.7에 대해 기본적으로 이를 제공합니다. 유니코드가 2바이트 분량만 있는 빌드입니다. 그 결과 OS X에서 유니코드 생성이 완전히 망가져 있었습니다. 시스템이 지원하는 범위의 유니코드 코드 포인트만 생성하도록 하여 이를 수정합니다.

### 0.4.2 - 2015-02-04

코드명: O(이런)

순수한 버그 수정 릴리스입니다:

- 모든 핵심 타입에 합리적인 외부 해싱을 제공합니다. 말 그대로 모든 반증 실행에서 발생하는, 이미 본 예제를 추적하는 작업의 성능이 크게 개선됩니다. Hypothesis의 경우 이를 수정하여 테스트 스위트의 실행 시간이 40% 줄었습니다. 이 동작은 예제 수에 대해 이차적이므로 기본 구성을 실행하고 있다면 효과가 덜 극적이겠지만(Hypothesis의 테스트 스위트는 기본값보다 많은 예제로 실행됩니다), 그래도 상당한 개선을 볼 수 있을 것입니다.
- 문자열이 잘못 잘릴 수 있던 복소수 서식 지정의 버그를 수정합니다.

### 0.4.1 - 2015-02-03

코드명: 잔인하고 비정상적인 특수한 경우

이 릴리스는 주로 더 나은 테스트 케이스 생성에 관한 것입니다.

향상된 기능:

- 멋진 릴리스 이름이 있습니다
- text_type(python 3에서는 str, python 2에서는 unicode) 예제 생성이 이제 지루한 ASCII 문자열 대신 실제로 흥미로운 유니코드를 만듭니다.
- 부동소수점 수가 훨씬 더 넓은 범위에서 생성되며, nan, 무한대, 큰 값과 작은 값 등 까다로운 수를 생성하는 데 특히 주의를 기울입니다.
- 이전에 데이터베이스에 저장된 예제의 조각을 사용하여 예제를 생성할 수 있습니다. 이를 통해 이전에 발견된 흥미로운 동작이 다른 예제로 전파될 수 있습니다.
- 흥미로운 특수한 경우에 더 안정적으로 도달할 수 있게 하는 개선된 매개변수 탐색 알고리즘.
- 이제 0 이하의 값으로 설정하여 타임아웃을 완전히 비활성화할 수 있습니다.

버그 수정:

- 같지만 병합해서는 안 되는 descriptor가 있으면 OneOfStrategy의 descriptor가 잘못될 수 있었습니다. 예를 들어 one_of((frozenset({int}), {int}))에 대한 전략은 자신의 descriptor를 {int}로 보고했습니다. 이것이 문제를 일으켰을 가능성은 낮습니다
- NaN을 만들 수 있는 전략이 있으면(이전에 float는 만들 수 없었지만 예를 들어 Just(float(‘nan’))은 만들 수 있었습니다) hypothesis가 무한 루프에 빠져, 타임아웃에 도달했을 때만 종료되었습니다.
- 최소화하는 데 오래 걸릴 수 있는 원소가 주어지면, 부동소수점이나 튜플의 최소화가 그 값에 대해 이차적이거나 더 나쁠 수 있었습니다. 이제 품질을 다소 희생하지만 단순화 성능이 훨씬 더 좋아진 것을 볼 수 있을 것입니다.

기타:

- 내부의 많은 부분이 재작성되었습니다. 전혀 영향을 받지 않겠지만, hypothesis의 특이한 부분 일부를 사용자가 훨씬 더 확장할 수 있게 하는 길을 엽니다. 이것이 좋은 일인지는 논쟁의 여지가 있을 수 있습니다…

### 0.4.0 - 2015-01-21

대표 기능: Hypothesis는 이제 나중에 사용할 수 있도록 예제를 영속적으로 저장합니다. 로컬 SQLite 데이터베이스에 데이터를 저장하며 같은 타입의 모든 테스트에서 재사용합니다.

라이선스 변경: Hypothesis는 이제 Mozilla Public License 2.0으로 릴리스됩니다. 이는 추후 공지가 있을 때까지 0.4.0 이후의 모든 버전에 적용됩니다. 0.4.0 이전의 모든 코드에는 이전 라이선스가 계속 적용됩니다.

향상된 기능:

- 실패하는 예제의 출력. pytest 러너가 이를 잘 표시하지 못하고 있으며 Hypothesis 자체가 훨씬 더 잘할 수 있음을 알게 되었습니다.
- 버전 간 호환성을 위한 six 의존성을 제거합니다. 필요한 소수의 기능을 위한 심(shim)을 작성하는 것은 충분히 쉬웠고, 이를 통해 어느 정도 복잡한 의존성을 피할 수 있습니다.
- 작은(원소 3개 이하) 대상에서 선택할 때의 통계적 분포를 일부 개선했습니다
- 예제를 찾기 위한 매개변수 선택의 개선.

수정된 버그:

- 리스트, 딕셔너리 및 기타 컬렉션의 could_have_produced가 원소를 검사하지 않아, 서로 다른 타입의 리스트를 합집합으로 사용하면 Hypothesis가 혼동하여 잘못된 전략에 값을 전달할 수 있었습니다. 이로 인해 단순화 내부에서 예외가 발생할 가능성이 있었습니다.
- sampled_from이 원소가 하나인 리스트에서 올바르게 동작하지 않았습니다.
- descriptor에 사용된 값이 타입은 다르지만 동등하면 Hypothesis가 *매우* 혼동할 수 있었습니다. Hypothesis는 이제 descriptor와 추적에 사용하는 더 구체적인 자체 동등성을 갖습니다. 이는 항상 Python 동등성보다 더 세밀합니다. !=로 간주되는 것은 hypothesis에서도 같다고 간주되지 않지만, ==로 간주되는 것 중 일부는 구별됩니다. 테스트 스위트에서 frozenset 테스트와 set 테스트를 모두 사용하고 있다면 아마 이 버그의 영향을 받고 있을 것입니다.

### 0.3.2 - 2015-01-16

- floats_in_range를 정수 인수로 지정하면 Hypothesis가 예제 단순화에서 오류를 내던 버그를 수정합니다.
- floats_in_range 전략에서 얻는 부동소수점의 통계적 분포를 개선합니다. 실제로 사용자에게 영향을 줄지는 확실하지 않지만, 여러 조건에 대한 제 테스트가 불안정한 상태에서 매우 견고한 상태로 바뀌었으므로 적어도 제가 찾고 있는 인위적인 경우의 발견은 개선됩니다.
- 전략과 RandomWithSeed 인스턴스의 repr() 개선.
- hypothesis가 테스트를 망가뜨리는 예제를 찾았지만 최종 호출에서는 오류가 발생하지 않는 불안정한 테스트 케이스의 감지를 추가합니다. 이는 보통 과도한 재귀 오류에서 발생하지만 다른 상황에서도 발생할 수 있습니다.
- “비무작위화” 모드를 제공합니다. 이를 통해 실제 무작위화 없이 hypothesis를 실행하여 빌드를 깔끔하고 결정적으로 만들 수 있습니다. 테스트는 테스트 대상 함수에서 계산한 시드로 실행되므로 여전히 좋은 분포의 테스트 케이스를 얻을 것입니다.
- 어떤 컬렉션에서 단순히 샘플링하는 테스트를 더 편리하게 정의하는 메커니즘을 추가합니다.
- 전략 테이블 내부 깊은 곳에 있던 정말 미묘한 버그의 수정. 부모 클래스와 하나 이상의 서브클래스 모두에 대해 인스턴스 전략을 정의하면, 일부 상황에서 인스턴스의 잘못된 슈퍼클래스에 대한 전략을 얻게 되었습니다. 실제로 이를 마주친 사람이 있을 가능성은 매우 낮지만, hypothesis 내부에서 이런 전략 패턴을 보이는 namedtuple과 tuple을 상당히 광범위하게 섞어 사용하므로 생각해 볼 수는 있는 일입니다.

### 0.3.1 - 2015-01-13

- frozenset과 Random 값의 생성 지원
- 호출된 함수가 인수를 변경하는 경우의 올바른 처리. 여기에는 전략이 인수를 복사하는 방법을 안다는 개념의 도입이 포함되었습니다. 기본 메서드로 충분할 것이며, 최악의 경우에도 전략을 가변으로 표시하지 않으면 이전 동작을 계속 유지하는 것이므로 아무것도 망가뜨리지 않을 것입니다.
- 일부 전략이 could_have_produced를 올바르게 구현하지 않던 버그의 수정. 실제로 발견되었을 가능성은 매우 낮으며, 발견되었더라도 결과는 사소했을 것입니다.
- @given 데코레이터를 주 hypothesis 네임스페이스에서 다시 내보냅니다. 이전 위치에서도 여전히 사용할 수 있습니다.
- 긴 리스트를 단순화할 때의 사소한 성능 최적화.

### 0.3.0 - 2015-01-12

- 데이터 생성 시스템의 완전한 재설계. 이전에 자신만의 SearchStrategy 구현을 작성하던 모든 사람에게 호환성을 극도로 깨는 변경입니다. 이들은 더 이상 동작하지 않으므로 수정해야 합니다.
- Verifier 동작을 더 전역적이고 모듈식으로 제어할 수 있게 하는 새로운 설정 시스템.
- SearchStrategy를 StrategyTable에서 분리합니다. 이로써 합성하기 훨씬 쉽고 이해하기도 훨씬 쉬운 코드가 됩니다.
- 상당한 양의 내부 API 이름 변경과 이동. 이 역시 코드를 망가뜨릴 수 있습니다.
- 특정 범위의 정수나 부동소수점을 생성할 수 있도록 사용 가능한 descriptor를 확장했습니다.
- 훨씬 더 견고해졌습니다. 매우 많은 작은 버그 수정이 있으며, 그중 누군가 알아챘을 만한 것은 없습니다.
- pypy와 3.3 이전 python 3에 대한 지원의 사용 중단. 3.3과 3.4. 지원되는 버전은 2.7.x, 3.3.x, 3.4.x입니다. 이들 모두 매우 오랫동안 공식적으로 지원될 것으로 예상합니다. 나중에 pypy 지원을 다시 추가하더라도 놀랍지 않겠지만, 관심 있는 사람이 있다는 것을 알기 전에는 하지 않을 것입니다. 그동안에도 아마 여전히 동작할 것입니다.

### 0.2.2 - 2015-01-08

- 버전 관리에 서툴러서 발생한 설치 프로그램의 부끄러운 완전한 실패를 수정합니다

### 0.2.1 - 2015-01-07

- 새로운 상태 기반 테스트 기능에서 __init__을 @requires 메서드로 만들 수 있던 버그를 수정합니다. prune 메서드가 테스트를 성공적으로 축소할 수 있는 경우 단순화가 항상 동작하지는 않았습니다.

### 0.2.0 - 2015-01-07

- 살아 있다아아.
- six를 사용하여 python 3 지원을 개선합니다.
- 바이트 타입과 유니코드 타입을 구별합니다.
- FloatStrategy가 예외를 발생시킬 수 있던 문제를 수정합니다.
- 상태 기반 테스트가 생성자 인수를 요청할 수 있게 합니다.
- 테스트 어노테이션이 테스트가 시작된 시점이 아니라 모듈이 로드된 시점을 기준으로 타임아웃되던 문제의 수정

### 0.1.4 - 2013-12-14

- 구성 가능한 타임아웃으로 검증 실행 시간에 제한을 둡니다

### 0.1.3 - 2013-05-03

- 버그 수정: 상태 기반 테스트가 서브클래싱에서 잘못 동작했습니다.
- 복소수 지원
- 재귀 전략 지원
- 충족할 수 없는 가정이 있는 가설에 대한 별도의 오류

### 0.1.2 - 2013-03-24

- 버그 수정: 상태 기반 테스트가 올바르게 최소화되지 않았고 예외를 던질 수 있었습니다.
- 재귀 전략 지원 개선.
- 이름 있는 튜플 지원.
- 훨씬 더 빠른 정수 생성.

### 0.1.1 - 2013-03-24

- 2to3을 통한 Python 3.x 지원.
- 새 스타일 클래스를 사용합니다(이런).

### 0.1.0 - 2013-03-23

- 상태 기반 테스트를 도입합니다.
- 플래그와 전략을 추가하기 위한 내부의 대대적인 재작성.

### 0.0.5 - 2013-03-13

- 패키징 수정을 시도한 것 외에는 변경 없음

### 0.0.4 - 2013-03-13

- 0.0.3에 실패하는 테스트 케이스를 체크인하여 릴리스를 교체해야 했던 것 외에는 변경 없음. 이런

### 0.0.3 - 2013-03-13

- 내부 구현 몇 가지를 개선했습니다.
- 인스턴스에서 제너레이터를 만드는 것을 일반 API로 개방했습니다.
- 테스트 통합.

### 0.0.2 - 2013-03-12

- 내부를 다듬기 시작했습니다.
- 구성에 더 많은 유연성을 허용하도록 API를 변경합니다.
- 더 많은 테스트.

### 0.0.1 - 2013-03-10

- 최초 릴리스.
- 기본적으로 동작하는 프로토타입. 아이디어를 보여 주는 것이며, 아마 사용해서는 안 됩니다.
