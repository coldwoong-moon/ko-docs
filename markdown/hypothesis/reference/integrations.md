<!-- 원문: https://hypothesis.readthedocs.io/en/latest/reference/integrations.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# 통합 레퍼런스

인터페이스는 정의되어 있지만 코드 API가 없는 Hypothesis 기능의 레퍼런스입니다.

## Ghostwriter

Hypothesis로 테스트를 작성하면 테스트할 구체적인 입력을 정하고 일일이 적는 지루한 일에서 벗어날 수 있습니다. 이제 `hypothesis.extra.ghostwriter` 모듈이 테스트 함수까지 대신 작성해 줍니다!

이 모듈의 목적은 속성 기반 테스트를 **쉽게 시작하는 방법**과 더 복잡한 테스트 코드로 **매끄럽게 넘어가는 길**을 제공하는 것입니다. ghostwriter가 작성한 테스트는 여러분이 직접 작성했을 수도 있는 소스 코드이기 때문입니다.

그러니 테스트하고 싶은 함수를 골라 아래 함수 중 하나에 넣기만 하면 됩니다. 이 함수들은 임포트를 따라가고, 타입 어노테이션이 있으면 사용하지만 요구하지는 않으며, 대체로 유용한 테스트를 작성하도록 최선을 다합니다. [명령줄 인터페이스](#hypothesis-cli)를 사용할 수도 있습니다:

```python
$ hypothesis write --help
Usage: hypothesis write [OPTIONS] FUNC...

  `hypothesis write` writes property-based tests for you!

  Type annotations are helpful but not required for our advanced
  introspection and templating logic.  Try running the examples below to see
  how it works:

      hypothesis write gzip
      hypothesis write numpy.matmul
      hypothesis write pandas.from_dummies
      hypothesis write re.compile --except re.error
      hypothesis write --equivalent ast.literal_eval eval
      hypothesis write --roundtrip json.dumps json.loads
      hypothesis write --style=unittest --idempotent sorted
      hypothesis write --binary-op operator.add

Options:
  --roundtrip                 start by testing write/read or encode/decode!
  --equivalent                very useful when optimising or refactoring code
  --errors-equivalent         --equivalent, but also allows consistent errors
  --idempotent                check that f(x) == f(f(x))
  --binary-op                 associativity, commutativity, identity element
  --style [pytest|unittest]   pytest-style function, or unittest-style method?
  -e, --except OBJ_NAME       dotted name of exception(s) to ignore
  --annotate / --no-annotate  force ghostwritten tests to be type-annotated
                              (or not).  By default, match the code to test.
  -h, --help                  Show this message and exit.
```

팁

밝은 테마를 사용하시나요? Hypothesis는 [NO_COLOR](https://no-color.org/)와 `DJANGO_COLORS=light`를 존중합니다.

참고

ghostwriter에는 [black](https://pypi.org/project/black/)이 필요하지만, 생성된 코드에는 Hypothesis 자체만 필요합니다.

참고

법적인 질문이 있으신가요? ghostwriter의 코드 조각과 로직은 Hypothesis의 나머지 부분과 마찬가지로 MPL-2.0 라이선스를 따르지만, ghostwriter의 *출력*은 [Creative Commons Zero (CC0)](https://creativecommons.org/public-domain/cc0/) 퍼블릭 도메인 헌정으로 제공되므로 아무런 제한 없이 사용할 수 있습니다.

**hypothesis.extra.ghostwriter.magic(**

  **modules_or_functions*,

  *except_=()*,

  *style='pytest'*,

  *annotate=None*,

)
  모듈이나 함수 컬렉션에 어떤 ghostwriter를 사용할지 추측합니다.

  모든 ghostwriter와 마찬가지로 `except_` 인수는 [`Exception`](../../python/builtins/exceptions.md#Exception "(in Python v3.15)") 또는 예외의 튜플이어야 하며, `style`은 테스트 함수를 작성하는 `"pytest"` 또는 테스트 메서드와 [`TestCase`](../../python/library/unittest.md#unittest.TestCase "(in Python v3.15)")를 작성하는 `"unittest"`일 수 있습니다.

  `magic` ghostwriter는 모듈에 속한 공개 함수를 찾은 다음, [`roundtrip()`](#hypothesis.extra.ghostwriter.roundtrip "hypothesis.extra.ghostwriter.roundtrip")에 전달할 함수 쌍을 찾고, 이어서 [`binary_operation()`](#hypothesis.extra.ghostwriter.binary_operation "hypothesis.extra.ghostwriter.binary_operation") 함수와 [`ufunc()`](#hypothesis.extra.ghostwriter.ufunc "hypothesis.extra.ghostwriter.ufunc") 함수가 있는지 확인하며, 나머지는 모두 [`fuzz()`](#hypothesis.extra.ghostwriter.fuzz "hypothesis.extra.ghostwriter.fuzz")에 전달합니다.

  예를 들어 명령줄에서 **hypothesis write gzip**을 실행해 보세요!

**hypothesis.extra.ghostwriter.fuzz(*func*, *, *except_=()*, *style='pytest'*, *annotate=None*)**
  `func`의 속성 기반 테스트 소스 코드를 작성합니다.

  결과로 나오는 테스트는 유효한 입력이 예상된 예외만 일으키는지 확인합니다. 예를 들어 다음은

  ```python
  from re import compile, error

  from hypothesis.extra import ghostwriter

  ghostwriter.fuzz(compile, except_=error)
  ```

  다음 결과를 냅니다.

  ```python
  # This test code was written by the `hypothesis.extra.ghostwriter` module
  # and is provided under the Creative Commons Zero public domain dedication.
  import re

  from hypothesis import given, reject, strategies as st

  # TODO: replace st.nothing() with an appropriate strategy

  @given(pattern=st.nothing(), flags=st.just(0))
  def test_fuzz_compile(pattern, flags):
      try:
          re.compile(pattern=pattern, flags=flags)
      except re.error:
          reject()
  ```

  필요한 임포트가 모두 포함되어 있음을 볼 수 있습니다. `pattern` 매개변수에는 어노테이션도 기본 인수도 없으므로 [`text()`](strategies.md#hypothesis.strategies.text "hypothesis.strategies.text")나 [`binary()`](strategies.md#hypothesis.strategies.binary "hypothesis.strategies.binary") 같은 전략을 지정해야 합니다. 그러고 나면 테스트가 완성됩니다!

**hypothesis.extra.ghostwriter.idempotent(**

  *func*,

  ***,

  *except_=()*,

  *style='pytest'*,

  *annotate=None*,

)
  `func`의 속성 기반 테스트 소스 코드를 작성합니다.

  결과로 나오는 테스트는 `func`를 그 출력에 다시 호출했을 때 결과가 바뀌지 않는지 확인합니다. 예를 들면 다음과 같습니다.

  ```python
  from typing import Sequence

  from hypothesis.extra import ghostwriter

  def timsort(seq: Sequence[int]) -> Sequence[int]:
      return sorted(seq)

  ghostwriter.idempotent(timsort)
  ```

  다음 결과를 냅니다.

  ```python
  # This test code was written by the `hypothesis.extra.ghostwriter` module
  # and is provided under the Creative Commons Zero public domain dedication.

  from hypothesis import given, strategies as st

  @given(seq=st.one_of(st.binary(), st.binary().map(bytearray), st.lists(st.integers())))
  def test_idempotent_timsort(seq):
      result = timsort(seq=seq)
      repeat = timsort(seq=result)
      assert result == repeat, (result, repeat)
  ```

**hypothesis.extra.ghostwriter.roundtrip(funcs*, *except_=()*, *style='pytest'*, *annotate=None*)**
  `funcs`의 속성 기반 테스트 소스 코드를 작성합니다.

  결과로 나오는 테스트는 첫 번째 함수를 호출하고 그 결과를 두 번째 함수에 전달하는 식으로 이어 갔을 때 최종 결과가 첫 번째 입력 인수와 같은지 확인합니다.

  이는 테스트하기에 *매우* 강력한 속성이며, 왕복 변환할 객체와 함께 구성 옵션까지 다양하게 바꿀 때 특히 그렇습니다. 예를 들어 [`json.dumps()`](../../python/library/json.md#json.dumps "(in Python v3.15)")의 테스트를 ghostwriter로 작성해 보세요. 그 모든 것을 생각해 낼 수 있었을까요?

  ```shell
  hypothesis write --roundtrip json.dumps json.loads
  ```

**hypothesis.extra.ghostwriter.equivalent(**

  **funcs*,

  *allow_same_errors=False*,

  *except_=()*,

  *style='pytest'*,

  *annotate=None*,

)
  `funcs`의 속성 기반 테스트 소스 코드를 작성합니다.

  결과로 나오는 테스트는 각 함수를 호출하면 같은 값을 반환하는지 확인합니다. 빠른 정렬 알고리즘을 [`sorted()`](../../python/builtins/functions.md#sorted "(in Python v3.15)") 내장 함수와 비교해 테스트하는 것처럼 고전적인 ‘오라클’로 사용할 수도 있고, 비교하는 함수 중 어느 것도 완전히 신뢰할 수는 없지만 차이가 있으면 버그를 뜻하는 차등 테스트(예: 함수를 서로 다른 수의 스레드에서 실행하거나 단순히 여러 번 실행하기)에 사용할 수도 있습니다.

  공통 매개변수에만 같은 인수가 전달되므로 함수들의 시그니처는 어느 정도 비슷해야 합니다. 그 밖의 매개변수는 자유롭게 달라질 수 있습니다.

  allow_same_errors가 True이면, 각 함수를 호출했을 때 같은 값을 반환하는 경우 *또는* 첫 번째 함수가 예외를 발생시키고 나머지 함수도 각각 같은 타입의 예외를 발생시키는 경우에 테스트가 통과합니다. 이 완화된 모드는 코드 합성 프로젝트에 유용할 수 있습니다.

**hypothesis.extra.ghostwriter.binary_operation(**

  *func*,

  ***,

  *associative=True*,

  *commutative=True*,

  *identity=Ellipsis*,

  *distributes_over=None*,

  *except_=()*,

  *style='pytest'*,

  *annotate=None*,

)
  이항 연산 `func`의 속성 테스트를 작성합니다.

  [이항 연산](https://en.wikipedia.org/wiki/Binary_operation)은 특별히 흔하지는 않지만, 테스트하기에 아주 좋은 속성이 있어 ghostwriter로 보여 주지 않으면 아까울 정도입니다. 연산자 `f`에 대해 다음을 테스트합니다.

  - [associative](https://en.wikipedia.org/wiki/Associative_property)이면 `f(a, f(b, c)) == f(f(a, b), c)`
  - [commutative](https://en.wikipedia.org/wiki/Commutative_property)이면 `f(a, b) == f(b, a)`
  - [identity](https://en.wikipedia.org/wiki/Identity_element)가 None이 아니면 `f(a, identity) == a`
  - [distributes_over](https://en.wikipedia.org/wiki/Distributive_property)가 `+`이면 `f(a, b) + f(a, c) == f(a, b+c)`

  예를 들면 다음과 같습니다.

  ```python
  ghostwriter.binary_operation(
      operator.mul,
      identity=1,
      distributes_over=operator.add,
      style="unittest",
  )
  ```

**hypothesis.extra.ghostwriter.ufunc(*func*, *, *except_=()*, *style='pytest'*, *annotate=None*)**
  [배열 ufunc](https://numpy.org/doc/stable/reference/ufuncs.html) `func`의 속성 기반 테스트를 작성합니다.

  결과로 나오는 테스트는 ufunc 또는 [gufunc](https://numpy.org/doc/stable/reference/c-api/generalized-ufuncs.html)의 브로드캐스팅 동작과 dtype 변환 동작이 예상과 같은지 확인합니다. 아마 어서션을 더 추가하고 싶겠지만, 다른 ghostwriter와 마찬가지로 훌륭한 출발점이 됩니다.

  ```shell
  hypothesis write numpy.matmul
  ```

### 테스트 생성 연구자를 위한 참고 사항

ghostwriter가 작성한 테스트는 모범 사례를 보여 주고, 초보자가 빈 페이지 앞에서 막막해하지 않게 하며, 전문가의 시간을 아껴 주기 위한 *사람이 작성하기 위한 출발점*입니다. 바로 실행할 수 있는 상태*일 수도* 있고, 알 수 없는 타입의 전략을 채워 넣도록 자리표시자와 `# TODO:` 주석을 포함할 수도 있습니다. 어느 쪽이든 자신의 코드에 대한 테스트를 개선하는 일은, 범위가 잘 정해져 있고 즉시 보람을 느낄 수 있는 맥락에서 속성 기반 테스트를 탐색할 기회를 줍니다.

이와 달리 대부분의 테스트 생성 도구는 바로 실행할 수 있는 테스트 스위트를 만드는 것을 목표로 하며, 현재 동작이 원하는 동작이라고 암묵적으로 가정합니다. 하지만 코드에 버그가 있을 수 있고, 그렇다면 테스트가 실패하기를 바랍니다! 더 나쁜 점은, 이런 도구가 테스트 대상 코드가 완성되어 실행 가능할 것을 요구하므로 개발 과정의 일부로 테스트를 생성할 수 없다는 것입니다.

[Fraser 2013](https://doi.org/10.1145/2483760.2483774)은 커버리지가 높은 테스트 스위트를 진화시키는 것(예: [Randoop](https://homes.cs.washington.edu/~mernst/pubs/feedback-testgen-icse2007.pdf), [EvoSuite](https://www.evosuite.org/wp-content/papercite-data/pdf/esecfse11.pdf), [Pynguin](https://arxiv.org/abs/2007.14049))이 “코드 커버리지 같은 일반적으로 적용되는 품질 지표를 뚜렷하게 개선하지만 개발자가 실제로 찾은 버그의 수에는 측정 가능한 개선이 없으며”, “테스트 케이스 집합을 생성하는 것은 커버리지가 높은 테스트 케이스라 하더라도 소프트웨어를 테스트하는 능력을 반드시 향상시키지는 않는다”는 점을 밝혔습니다. 불변 조건 탐지(유명한 [Daikon](https://plse.cs.washington.edu/daikon/pubs/), PBT 분야에서는 [Alonso 2022](https://doi.org/10.1145/3540250.3559080), [QuickSpec](http://www.cse.chalmers.se/~nicsma/papers/quickspec2.pdf), [Speculate](https://matela.com.br/speculate.pdf) 등)는 코드 실행에 의존합니다. 프로그램 슬라이싱(예: [FUDGE](https://research.google/pubs/pub48314/), [FuzzGen](https://www.usenix.org/conference/usenixsecurity20/presentation/ispoglou), [WINNIE](https://www.ndss-symposium.org/wp-content/uploads/2021-334-paper.pdf))에는 테스트할 코드를 사용하는 하위 소비자가 필요합니다.

ghostwriter는 함수 이름, 인수의 이름과 타입, docstring을 검사합니다. 버그가 있거나 완성되지 않은 코드에도 사용할 수 있고, 몇 초 안에 실행되며, 함수 또는 함수 묶음마다 의미상 뜻이 있는 테스트를 하나씩 만들어 냅니다. 이 테스트들은 회귀를 감지하는 것이 아니라 [인코딩/디코딩 또는 저장/로드의 왕복 변환](https://hypothesis.works/demo/ghostwriter/?q=gzip.compress), [교환, 결합, 분배 연산](https://hypothesis.works/demo/ghostwriter/?q=operator.mul), [메서드 사이의 동등성](https://hypothesis.works/demo/ghostwriter/?q=operator.add+numpy.add), [배열 형상](https://hypothesis.works/demo/ghostwriter/?q=numpy.matmul), 멱등성 같은 의미상의 속성을 확인합니다. 감지된 속성이 없으면 단순히 ‘유효한 입력에서 오류 없음’을 확인하고 사용자가 불변 조건을 직접 제공할 수 있게 합니다.

[SBFT24](https://arxiv.org/abs/2401.15189) [competition](https://github.com/ThunderKey/python-tool-competition-2024) 같은 평가는 ghostwriter가 하려는 일이 아닌 작업의 성능을 측정합니다. 테스트 생성에 관해 [PBT in Practice](https://harrisongoldste.in/papers/icse24-pbt-in-practice.pdf) 같은 정성적 사용자 연구가 이루어져, ghostwriter가 무언가 의미 있는 것을 발견한 것인지 아니면 풍차를 향해 돌진하고 있는 것인지 확인할 수 있다면 정말 좋겠습니다. 비슷한 질문에 관심이 있다면 [drop me an email](mailto:zac%40zhd.dev?subject=Hypothesis%20Ghostwriter%20research)!

## 관측 가능성

참고

[Tyche](https://github.com/tyche-pbt/tyche-extension) VSCode 확장은 Hypothesis가 생성한 관측 결과를 편집기 안에서 볼 수 있는 UI를 제공합니다. 관측 결과를 프로그램으로 소비하거나 표시하려는 것이 아니라 *보고* 싶다면 Tyche를 사용할 것을 권장합니다.

### 동기

코드가 무엇을 하고 있는지, 예를 들어 테스트가 왜 실패했는지 이해하는 일은 흔히 계측이나 로깅(또는 `print()` 호출)을 더 추가하고 다시 실행하는 답답한 작업입니다. [관측 가능성](https://en.wikipedia.org/wiki/Observability_(software))의 발상은 미리 생각하지 못한 질문에 답할 수 있게 하는 것입니다. 구호로 표현하면 다음과 같습니다.

> *디버깅은 데이터 분석 문제여야 합니다.*

기본적으로 Hypothesis는 [최소 실패 테스트 케이스](../glossary.md#term-minimal-failing-test-case)만 보고합니다. 하지만 때로는 *모든* 테스트 케이스에 관해 무언가를 알고 싶을 수 있습니다. [`Verbosity`](api.md#hypothesis.Verbosity "hypothesis.Verbosity")를 높여 터미널에 출력하는 것도 좋지만 항상 충분하지는 않습니다. 이 기능은 [테스트 케이스](../glossary.md#term-test-case)마다 행이 하나씩 있고 인수부터 코드 커버리지, 통과/실패 상태에 이르는 유용한 열을 갖춘, 바로 분석할 수 있는 데이터프레임을 제공합니다.

이는 의도적으로 [OpenTelemetry](https://opentelemetry.io/) 등보다 훨씬 가볍고 특정 작업에 맞춘 시스템입니다. 또한 [rr](https://rr-project.org/)이나 [pytrace](https://pytrace.com/) 같은 시간 여행 디버거보다 덜 상세합니다. 이런 도구의 추적 여러 개를 비교할 좋은 방법이 없고 Python 지원도 비교적 미성숙하기 때문입니다.

### 구성

관측 가능성은 [`settings.observability`](api.md#hypothesis.settings.observability "hypothesis.settings.observability")로 구성합니다. 기본 구성에는 `observability=True`를, 무엇을 수집하고 관측 결과를 어디로 전달할지 세밀하게 제어하려면 [`ObservabilityConfig`](api.md#hypothesis.ObservabilityConfig "hypothesis.ObservabilityConfig")를 사용하세요. [`ObservabilityConfig`](api.md#hypothesis.ObservabilityConfig "hypothesis.ObservabilityConfig")는 아직 안정적이지 않으며 마이너 릴리스에서 바뀔 수 있다는 점에 유의하세요. 환경에 따라, 예를 들어 CI에서만 활성화하려면 원하는 환경 변수를 바탕으로 설정 프로필을 선택하거나 만드세요([`register_profile()`](api.md#hypothesis.settings.register_profile "hypothesis.settings.register_profile") 참고).

관측 가능성을 활성화하면 기본적으로 `.hypothesis/observed/` 디렉터리의 jsonlines 파일에 관측 결과가 기록됩니다. [`pd.read_json(".hypothesis/observed/*_testcases.jsonl", lines=True)`](https://pandas.pydata.org/docs/reference/api/pandas.read_json.html) 등으로 로드해 탐색하거나, [sqlite-utils](https://pypi.org/project/sqlite-utils/) 라이브러리와 [datasette](https://pypi.org/project/datasette/) 라이브러리를 사용할 수 있습니다:

```python
sqlite-utils insert testcases.db testcases .hypothesis/observed/*_testcases.jsonl --nl --flatten
datasette serve testcases.db
```

관측 결과를 디스크에 쓰는 대신 (또는 그와 더불어) 프로세스 안에서 소비하려면, 기본값인 [`deliver_to_file`](lowlevel.md#hypothesis.observability.deliver_to_file "hypothesis.observability.deliver_to_file")을 대체하거나 그와 나란히 자신의 콜백을 [`ObservabilityConfig`](api.md#hypothesis.ObservabilityConfig "hypothesis.ObservabilityConfig")에 전달하세요.

커버리지 수집 때문에 상당히 느려진다면 `ObservabilityConfig(coverage=False)`를 전달하세요. 커버리지 수집이 매우 빠른 Python 3.12 이전 버전에서 그럴 수 있습니다.

#### 더 많은 정보 수집하기

인수와 결과 외에 테스트 케이스에 관한 정보를 더 기록하고 싶다면, 예를 들어 `x`가 이진 트리였는지, 예상한 값과 실제 값의 차이가 무엇이었는지, 해를 찾는 데 쿼리가 몇 번 필요했는지 등을 기록하고 싶다면 Hypothesis로 쉽게 할 수 있습니다.

[`event()`](api.md#hypothesis.event "hypothesis.event")는 문자열 레이블과, 선택적으로 그에 연결된 문자열, 정수, 부동소수점 관측값을 받습니다. 모든 이벤트는 수집되어 [테스트 통계](#statistics)에 요약되고, 관측 결과에도 테스트 케이스별로 포함됩니다.

[`target()`](api.md#hypothesis.target "hypothesis.target")은 값이 숫자인 이벤트의 특수한 경우입니다. 관측 결과에 기록할 뿐 아니라 Hypothesis가 목표 값을 최대화하려고 시도합니다. 이를 알고 있으면 실패하는 입력을 찾는 탐색을 이끄는 데 사용할 수 있습니다.

[`note()`](api.md#hypothesis.note "hypothesis.note") 값도 터미널에 출력되었는지와 관계없이 각 테스트 케이스 관측 결과의 `metadata.notes` 키 아래에 순서대로 기록됩니다.

### 데이터 형식

관측 결과는 [JSON Lines 형식](https://jsonlines.org/)으로 덤프되며, 각 줄은 테스트 케이스 하나 또는 정보 메시지 하나를 기술합니다. 아래 표는 읽기 쉬우면서도 검증할 수 있는 명세를 제공하기 위해 [`기계가 읽을 수 있는 이 JSON 스키마`](../../../hypothesis/_downloads/6048e508a4f653f6c7e188c63a85e0e4/schema_observations.json)에서 만들었습니다.

[`json.dumps()`](../../python/library/json.md#json.dumps "(in Python v3.15)")를 사용하므로 무한대와 NaN을 포함하는 비표준 JSON이 출력될 수 있다는 점에 유의하세요. 이는 [JSON5](https://json5.org/)에서 유효하며, Java의 Gson, Ruby의 `JSON.parse()`, 그리고 물론 Python을 비롯한 [일부 JSON 파서](https://evanhahn.com/pythons-nonstandard-json-encoding/)가 지원합니다.

#### 정보 메시지

|  |  |  |
| --- | --- | --- |
| 정보, 알림, 오류 메시지는 테스트 케이스 그룹 또는 전체 실행에 해당하며, 기계 분석이 아니라 사람을 위한 것입니다. | | |
| properties | | |
| - **type** | 이 관측 결과가 사용자에게 보여 줄 일반 정보임을 나타내는 태그입니다. Hypothesis는 통계를 보고하는 데 정보(info) 메시지를 사용합니다. 알림(alert) 메시지나 오류(error) 메시지는 플러그인이 제공할 수 있습니다. | |
| enum | info, alert, error |
| - **title** | 이 메시지의 제목 | |
| type | *string* |
| - **content** | 메시지의 본문입니다. 문자열은 사람이 읽을 수 있는 markdown 형식의 메시지로 간주합니다. 딕셔너리는 (테스트 케이스 메타데이터처럼) 임의의 정보를 담을 수 있습니다. | |
| type | *string* / *object* |
| - **property** | 실행 중인 테스트 함수의 이름 또는 표현입니다. Hypothesis에서는 대개 Pytest nodeid입니다. | |
| type | *string* |
| - **run_start** | 이 테스트 함수를 실행하기 시작한 유닉스 타임스탬프입니다. 이후 분석에서 테스트 케이스를 실행별로 묶을 수 있게 합니다. | |
| type | *number* |

#### 테스트 케이스

|  |  |  |  |  |
| --- | --- | --- | --- | --- |
| 특정 입력으로 어떤 테스트 함수를 실행했을 때의 입력과 결과를 기술합니다. 테스트는 통과했거나, 실패했거나, ([`.filter()`](strategies.md#hypothesis.strategies.SearchStrategy.filter "hypothesis.strategies.SearchStrategy.filter") 조건을 만족하지 못하는 등의 이유로) 도중에 중단되었을 수 있습니다. | | | | |
| properties | | | | |
| - **type** | 이 관측 결과가 특정 테스트 케이스에 관한 데이터임을 나타내는 태그입니다. | | | |
| const | test_case | | |
| - **status** | 테스트가 통과했는지, 실패했는지, 또는 ([`.filter()`](strategies.md#hypothesis.strategies.SearchStrategy.filter "hypothesis.strategies.SearchStrategy.filter") 사용 등으로) 완료 전에 중단되었는지 여부입니다. 도중에 포기(gave_up)했다면 arguments나 features 같은 값이 불완전할 수 있다는 점에 유의하세요. | | | |
| enum | passed, failed, gave_up | | |
| - **status_reason** | 비어 있지 않으면 테스트가 실패했거나 중단된 이유입니다. Hypothesis에서는 대개 예외 타입과 위치입니다. | | | |
| type | *string* | | |
| - **representation** | 입력의 문자열 표현입니다. Hypothesis에서는 속성 이름과 인수(`test_a(a=1)` 등), [`data()`](strategies.md#hypothesis.strategies.data "hypothesis.strategies.data")에서 대화형으로 뽑은 값, 그리고 실패하는 테스트 케이스의 경우 [`Phase.explain`](api.md#hypothesis.Phase.explain "hypothesis.Phase.explain")의 주석 일부가 포함됩니다. | | | |
| type | *string* | | |
| - **arguments** | JSON으로 인코딩된 입력의 구조화된 표현입니다. Hypothesis는 [`data()`](strategies.md#hypothesis.strategies.data "hypothesis.strategies.data") 전략에서 대화형으로 뽑은 값을 포함해, 인수 이름에서 JSON으로 변환한 값으로의 딕셔너리를 제공합니다. ‘status’가 ‘gave_up’이면 없거나 불완전할 수 있습니다. 다른 라이브러리에서는 어떤 객체든 될 수 있습니다. | | | |
| type | *object* | | |
| - **how_generated** | 알려져 있다면, 입력이 생성된 방법입니다. Hypothesis에서는 명시적 예제이거나, 특정 단계에서 어떤 백엔드로 생성되었거나, 최소 실패 테스트 케이스를 재생한 것일 수 있습니다. | | | |
| type | *string* / *null* | | |
| - **features** | 이 테스트 케이스가 무엇을 했는지 설명하는 데 도움이 될 수 있는 런타임 관측값입니다. Hypothesis는 [`target()`](api.md#hypothesis.target "hypothesis.target") 점수, [`event()`](api.md#hypothesis.event "hypothesis.event")의 태그 등을 포함합니다. | | | |
| type | *object* | | |
| - **coverage** | 커버리지 정보가 있으면 파일 이름에서 커버된 줄 번호 리스트로의 매핑이고, 없으면 None입니다. Hypothesis는 표준 라이브러리 코드와 site-packages 코드를 의도적으로 생략합니다. | | | |
| type | *object* / *null* | | |
| additionalProperties | type | *array* | |
| items | type | *integer* |
| minimum | 1 |
| uniqueItems | true | |
| - **timing** | 이 테스트 케이스에서 서로 겹치지 않는 부분에 걸린 시간(초)입니다. Hypothesis는 `execute:test`, `overall:gc`, 그리고 각 인수에 대한 `generate:{argname}`을 보고합니다. | | | |
| type | *object* | | |
| additionalProperties | type | *number* | |
| minimum | 0 | |
| - **metadata** | 흥미로울 수 있지만 의미상 ‘features’에는 맞지 않는 임의의 메타데이터입니다. 예를 들어 Hypothesis는 실패한 테스트의 트레이스백을 여기에 포함합니다. | | | |
| type | *object* | | |
| - **property** | 실행 중인 테스트 함수의 이름 또는 표현입니다. | | | |
| type | *string* | | |
| - **run_start** | 이 테스트 함수를 실행하기 시작한 유닉스 타임스탬프입니다. 이후 분석에서 테스트 케이스를 실행별로 묶을 수 있게 합니다. | | | |
| type | *number* | | |

##### Hypothesis 메타데이터

관측 형식은 그것을 생성한 속성 기반 테스트 라이브러리와 무관하지만, Hypothesis는 테스트 케이스의 `metadata` 키에 특정한 값을 포함합니다. 관측 결과가 Hypothesis에 의해 생성된 경우에만, 그리고 그런 경우에는 항상 이 값들이 있다고 믿어도 됩니다.

|  |  |  |  |  |
| --- | --- | --- | --- | --- |
| properties | | | | |
| - **traceback** | 실패한 테스트의 트레이스백입니다. `status == "failed"`일 때만 있습니다. | | | |
| type | *string* / *null* | | |
| - **reproduction_decorator** | 실패한 테스트의 `@reproduce_failure` 데코레이터 문자열입니다. `status == "failed"`일 때만 있습니다. | | | |
| type | *string* / *null* | | |
| - **notes** | [`note()`](api.md#hypothesis.note "hypothesis.note") 호출로 기록된 값(순서대로)입니다. | | | |
| type | *array* | | |
| items | type | *string* | |
| - **predicates** | 각 [`assume()`](api.md#hypothesis.assume "hypothesis.assume") 술어와 [`@precondition`](api.md#hypothesis.stateful.precondition "hypothesis.stateful.precondition") 술어가 만족된(`True`) 횟수와 만족되지 않은(`False`) 횟수입니다. | | | |
| type | *object* | | |
| additionalProperties | type | *object* | |
| properties | | |
| - **satisfied** | 이 술어가 만족된(`True`) 횟수입니다. | |
| type | *integer* |
| minimum | 0 |
| - **unsatisfied** | 이 술어가 만족되지 않은(`False`) 횟수입니다. | |
| type | *integer* |
| minimum | 0 |
| additionalProperties | false | |
| - **backend** | [`observe_test_case()`](lowlevel.md#hypothesis.internal.conjecture.providers.PrimitiveProvider.observe_test_case "hypothesis.internal.conjecture.providers.PrimitiveProvider.observe_test_case")와 [`observe_information_messages()`](lowlevel.md#hypothesis.internal.conjecture.providers.PrimitiveProvider.observe_information_messages "hypothesis.internal.conjecture.providers.PrimitiveProvider.observe_information_messages")에서 온 백엔드별 관측 결과입니다. | | | |
| type | *object* | | |
| - **sys.argv** | `sys.argv`의 결과입니다. | | | |
| type | *array* | | |
| items | type | *string* | |
| - **os.getpid()** | `os.getpid()`의 결과입니다. | | | |
| type | *integer* | | |
| - **imported_at** | Hypothesis가 임포트된 유닉스 타임스탬프입니다. | | | |
| type | *number* | | |
| - phase | 이 테스트 케이스가 생성된 Hypothesis [`Phase`](api.md#hypothesis.Phase "hypothesis.Phase")입니다. | | | |
| type | *string* | | |
| - **data_status** | 이 테스트 케이스의 ConjectureData 내부 상태입니다. 값은 `Status.OVERRUN = 0`, `Status.INVALID = 1`, `Status.VALID = 2`, `Status.INTERESTING = 3`입니다. | | | |
| type | *number* | | |
| enum | 0, 1, 2, 3 | | |
| - **interesting_origin** | 실패한 테스트의 내부 `InterestingOrigin` 객체입니다. `status == "failed"`일 때만 있습니다. `traceback` 문자열 값은 이 객체에서 만들어집니다. | | | |
| type | *string* / *null* | | |
| - **status_reason_location** | 알려져 있다면, 이 테스트 케이스의 `status_reason`에 대한 `filename:lineno` 위치입니다. 예를 들어 실패한 [`assume()`](api.md#hypothesis.assume "hypothesis.assume") 호출의 위치, 마지막으로 뽑은 값을 술어가 거부한 [`.filter()`](strategies.md#hypothesis.strategies.SearchStrategy.filter "hypothesis.strategies.SearchStrategy.filter") 호출의 위치, 실패한 테스트의 예외 위치입니다. | | | |
| type | *string* / *null* | | |

##### 선택 메타데이터

이 추가 메타데이터 요소는 관측 가능성이 선택을 포함하도록 구성되어 있을 때만([`ObservabilityConfig`](api.md#hypothesis.ObservabilityConfig "hypothesis.ObservabilityConfig") 참고) (`metadata["choice_nodes"]`나 `metadata["choice_spans"]` 등으로) `metadata`에 포함됩니다.

|  |  |  |  |  |
| --- | --- | --- | --- | --- |
| properties | | | | |
| - **choice_nodes** | 경고  실험적이며 불안정합니다. 이 어트리뷰트는 경고 없이 형식이 바뀌거나 사라질 수 있습니다.  이 테스트 케이스에서 이루어진 선택의 시퀀스입니다. 선택 값과 함께 제약 조건과 강제 여부를 포함합니다.  관측 가능성이 선택을 포함하도록 구성되어 있을 때만 있습니다([`ObservabilityConfig`](api.md#hypothesis.ObservabilityConfig "hypothesis.ObservabilityConfig") 참고).  참고  선택 시퀀스는 Hypothesis의 비교적 저수준 구현 세부 사항이며, Hypothesis를 기반으로 도구나 연구를 만드는 사용자를 위해 관측 가능성에 노출됩니다. 선택 시퀀스에 관한 자세한 내용은 [`PrimitiveProvider`](lowlevel.md#hypothesis.internal.conjecture.providers.PrimitiveProvider "hypothesis.internal.conjecture.providers.PrimitiveProvider")를 참고하세요. | | | |
| type | *array* / *null* | | |
| items | type | *object* | |
| properties | | |
| - **type** | 이루어진 선택의 타입입니다. [`draw_integer()`](lowlevel.md#hypothesis.internal.conjecture.providers.PrimitiveProvider.draw_integer "hypothesis.internal.conjecture.providers.PrimitiveProvider.draw_integer"), [`draw_float()`](lowlevel.md#hypothesis.internal.conjecture.providers.PrimitiveProvider.draw_float "hypothesis.internal.conjecture.providers.PrimitiveProvider.draw_float"), [`draw_string()`](lowlevel.md#hypothesis.internal.conjecture.providers.PrimitiveProvider.draw_string "hypothesis.internal.conjecture.providers.PrimitiveProvider.draw_string"), [`draw_bytes()`](lowlevel.md#hypothesis.internal.conjecture.providers.PrimitiveProvider.draw_bytes "hypothesis.internal.conjecture.providers.PrimitiveProvider.draw_bytes"), [`draw_boolean()`](lowlevel.md#hypothesis.internal.conjecture.providers.PrimitiveProvider.draw_boolean "hypothesis.internal.conjecture.providers.PrimitiveProvider.draw_boolean") 가운데 하나의 호출에 해당합니다. | |
| type | *string* |
| enum | integer, float, string, bytes, boolean |
| - **value** | 선택의 값입니다. `PrimitiveProvider.draw_*` 메서드가 반환한 값에 해당합니다.  비표준 비트 패턴을 가진 `NaN` 부동소수점 수를 구분하기 위해, `NaN` 부동소수점 값은 `["float", <float64_int_value>]`로 반환됩니다. 정수 크기에 제한이 있는 도구와의 호환성을 위해, `abs(value) >= 2**63`인 정수는 `["integer", str(value)]`로 반환됩니다. 바이트열은 `["bytes", base64.b64encode(value)]`로 반환됩니다. | |
| - **constraints** | 이 선택의 제약 조건입니다. `PrimitiveProvider.draw_*` 메서드에 전달된 제약 조건에 해당합니다. 제약 조건의 `NaN` 부동소수점 값, `abs(value) >= 2**63`인 정수, 바이트열 값은 `value` 어트리뷰트와 같은 방식으로 변환됩니다. | |
| type | *object* |
| - **was_forced** | 이 선택이 강제되었는지 여부입니다. 구현 세부 사항으로서 Hypothesis는 가끔 일부 선택이 특정한 값을 갖도록 요구합니다. 예를 들어 성능을 위해 컬렉션 요소의 생성을 일찍 끝낼 때 그렇습니다. 이런 값을 “강제되었다”고 하며 `was_forced = True`입니다. | |
| type | *boolean* |
| additionalProperties | false | |
| - **choice_spans** | 경고  실험적이며 불안정합니다. 이 어트리뷰트는 경고 없이 형식이 바뀌거나 사라질 수 있습니다.  이 테스트 케이스의 선택 시퀀스에서 의미상 뜻이 있는 스팬입니다.  각 스팬의 형식은 `[label, start, end, discarded]`이며, 각 항목은 다음과 같습니다.   - `label`은 특정 전략에서 뽑은 모든 스팬이 공유하는 불투명한 정숫값 문자열입니다. - `start`와 `end`는 이 스팬의 선택 시퀀스 인덱스이며, `choices[start:end]`가 해당하는 선택들입니다. - `discarded`는 이 스팬이 버려졌는지 나타내는 불리언입니다([`span_end()`](lowlevel.md#hypothesis.internal.conjecture.providers.PrimitiveProvider.span_end "hypothesis.internal.conjecture.providers.PrimitiveProvider.span_end") 참고).   관측 가능성이 선택을 포함하도록 구성되어 있을 때만 있습니다([`ObservabilityConfig`](api.md#hypothesis.ObservabilityConfig "hypothesis.ObservabilityConfig") 참고).  참고  스팬은 Hypothesis의 비교적 저수준 구현 세부 사항이며, Hypothesis를 기반으로 도구나 연구를 만드는 사용자를 위해 관측 가능성에 노출됩니다. 스팬에 관한 자세한 내용은 [`PrimitiveProvider`](lowlevel.md#hypothesis.internal.conjecture.providers.PrimitiveProvider "hypothesis.internal.conjecture.providers.PrimitiveProvider")(특히 [`span_start()`](lowlevel.md#hypothesis.internal.conjecture.providers.PrimitiveProvider.span_start "hypothesis.internal.conjecture.providers.PrimitiveProvider.span_start")와 [`span_end()`](lowlevel.md#hypothesis.internal.conjecture.providers.PrimitiveProvider.span_end "hypothesis.internal.conjecture.providers.PrimitiveProvider.span_end"))를 참고하세요. | | | |
| type | *array* | | |
| items | type | *array* | |

## Hypothesis pytest 플러그인

Hypothesis에는 [pytest](https://pypi.org/project/pytest/)와의 통합을 개선하는 아주 작은 플러그인이 포함되어 있으며, 기본적으로 활성화됩니다(다른 테스트 러너에는 영향을 주지 않습니다). 추가 정보와 구성 옵션에 대한 편리한 접근을 제공해 Hypothesis와 Pytest의 통합을 개선하는 것이 목적입니다.

- `pytest --hypothesis-show-statistics`로 [테스트와 데이터 생성 통계를 표시](#statistics)할 수 있습니다.
- `pytest --hypothesis-profile=<profile name>`으로 ([`load_profile()`](api.md#hypothesis.settings.load_profile "hypothesis.settings.load_profile")처럼) 설정 프로필을 로드할 수 있습니다.
- `pytest --hypothesis-verbosity=<level name>`으로 현재 [`Verbosity`](api.md#hypothesis.Verbosity "hypothesis.Verbosity") 설정을 재정의할 수 있습니다.
- `pytest --hypothesis-seed=<an int>`로 ([`@seed`](api.md#hypothesis.seed "hypothesis.seed")처럼) 특정 시드의 실패를 재현할 수 있습니다.
- `pytest --hypothesis-explain`으로 [`Phase.explain`](api.md#hypothesis.Phase.explain "hypothesis.Phase.explain")을 일시적으로 활성화할 수 있습니다.

마지막으로, Hypothesis로 정의된 모든 테스트에는 `@pytest.mark.hypothesis`가 자동으로 적용됩니다. [마커를 다루는 방법은 여기](https://docs.pytest.org/en/stable/example/markers.html#mark-examples)를 참고하세요.

참고

Hypothesis가 설치되어 있으면 Pytest가 플러그인을 자동으로 로드합니다. 사용하기 위해 따로 할 일은 전혀 없습니다.

이 때문에 문제가 생긴다면 `-p no:hypothesispytest` 옵션으로 플러그인을 로드하지 않을 수 있습니다.

### 테스트 통계

참고

테스트 통계는 pytest에서만 사용할 수 있지만, [관측 가능성](#observability) 인터페이스를 사용하면 테스트에 관한 비슷한 정보를 볼 수 있습니다.

명령줄 인수 `--hypothesis-show-statistics`를 전달하면 실행된 테스트에 관한 여러 통계를 볼 수 있습니다. 여기에는 테스트에 관한 다음과 같은 일반 통계가 포함됩니다.

예를 들어 다음을 `--hypothesis-show-statistics`와 함께 실행하면

```python
from hypothesis import given, strategies as st

@given(st.integers())
def test_integers(i):
    pass
```

다음과 같은 결과를 볼 수 있습니다.

```text
- during generate phase (0.06 seconds):
    - Typical runtimes: < 1ms, ~ 47% in data generation
    - 100 passing, 0 failing, and 0 invalid test cases
- Stopped because settings.max_examples=100
```

마지막의 “Stopped because” 줄은 Hypothesis가 새로운 테스트 케이스 생성을 멈춘 이유를 알려 줍니다. 대개는 [`max_examples`](api.md#hypothesis.settings.max_examples "hypothesis.settings.max_examples")에 도달했기 때문이지만, 가끔은 탐색 공간을 다 소진했거나 축소에 아주 오래 걸렸기 때문입니다. 테스트의 동작을 이해하는 데 유용할 수 있습니다.

(필터링된 전략이나 재귀 전략 같은) 일부 경우에는 데이터 생성의 어떤 측면을 기술하는 이벤트가 표시됩니다.

```python
from hypothesis import given, strategies as st

@given(st.integers().filter(lambda x: x % 2 == 0))
def test_even_integers(i):
    pass
```

다음과 같은 결과를 볼 수 있습니다.

```text
test_even_integers:

  - during generate phase (0.08 seconds):
      - Typical runtimes: < 1ms, ~ 57% in data generation
      - 100 passing test cases, 0 failing test cases, 12 invalid test cases
      - Events:
        * 51.79%, Retried draw from integers().filter(lambda x: x % 2 == 0) to satisfy filter
        * 10.71%, Aborted test because unable to satisfy integers().filter(lambda x: x % 2 == 0)
  - Stopped because settings.max_examples=100
```

## hypothesis[cli]

참고

이 기능에는 `hypothesis[cli]` [추가 기능](../extras.md)이 필요하며, `pip install hypothesis[cli]`로 설치합니다.

```python
$ hypothesis --help
Usage: hypothesis [OPTIONS] COMMAND [ARGS]...

Options:
  --version   Show the version and exit.
  -h, --help  Show this message and exit.

Commands:
  codemod  `hypothesis codemod` refactors deprecated or inefficient code.
  fuzz     [hypofuzz] runs tests with an adaptive coverage-guided fuzzer.
  write    `hypothesis write` writes property-based tests for you!
```

이 모듈에는 [click](https://pypi.org/project/click/) 패키지가 필요하며, 터미널에서 [테스트를 ‘대필(ghostwriting)’](#ghostwriter)하는 등의 일을 할 수 있는 Hypothesis의 명령줄 인터페이스를 제공합니다. 또한 [HypoFuzz](../hypofuzz/index.md)용 **hypothesis fuzz** 명령도 제공합니다([자세한 내용은 여기를 참고하세요](../hypofuzz/quickstart.md)).

### `hypothesis fuzz`

참고

이 명령에는 `hypothesis[fuzz]` [추가 기능](../extras.md)이 필요하며, `pip install "hypothesis[fuzz]"`로 설치합니다.

`hypothesis fuzz` 명령은 [HypoFuzz](../hypofuzz/index.md)의 주 진입점입니다.

```text
$ hypothesis fuzz --help
Usage: hypothesis fuzz [OPTIONS] [-- PYTEST_ARGS]

  [hypofuzz] runs tests with an adaptive coverage-guided fuzzer.

  Unrecognised arguments are passed through to `pytest` to select the tests to
  run, with the additional constraint that only Hypothesis tests can be
  fuzzed.

  This process will run forever unless stopped with e.g. ctrl-C.

Options:
  -n, --numprocesses NUM        default: all available cores  [x>=1]
  --dashboard / --no-dashboard  serve / don't serve a live dashboard page
  -d, --dashboard-only          serve a live dashboard page without launching
                                associated fuzzing processes
  --host HOST                   Optional host for the dashboard
  --port PORT                   Optional port for the dashboard (if any). 0 to
                                request an arbitrary open port  [0<=x<=65535]
  -h, --help                    Show this message and exit.
```

예를 들면 다음과 같습니다.

- `hypothesis fuzz`는 사용 가능한 모든 코어로 대시보드와 퍼즈 워커를 시작합니다.
- `hypothesis fuzz -n 2`는 코어 2개로 대시보드와 퍼즈 워커를 시작합니다.
- `hypothesis fuzz --dashboard-only`는 대시보드만 시작합니다. 실행 중인 퍼즈 워커가 없어도 대시보드는 동작합니다.
- `hypothesis fuzz --no-dashboard -n 4`는 코어 4개로 퍼즈 워커만 시작합니다.
- `hypothesis fuzz -- -k parse`는 이름에 문자열 `parse`가 들어 있는 테스트에 대해서만 대시보드와 퍼즈 워커를 시작합니다.

HypoFuzz가 퍼징할 테스트를 선택하는 방법은 [테스트 수집](../hypofuzz/collection.md)을 참고하세요.

## hypothesis[codemods]

참고

이 기능에는 `hypothesis[codemods]` [추가 기능](../extras.md)이 필요하며, `pip install hypothesis[codemods]`로 설치합니다.

이 모듈은 [LibCST](https://pypi.org/project/LibCST/) 라이브러리에 기반한 코드모드(codemod)를 제공합니다. Hypothesis를 사용하는 코드의 문제를 감지할 뿐 아니라 *자동으로 고칠* 수 있으며, 사용 중단된 기능을 권장 스타일로 업그레이드하는 것도 포함됩니다.

CLI로 코드모드를 실행할 수 있습니다:

```python
$ hypothesis codemod --help
Usage: hypothesis codemod [OPTIONS] PATH...

  `hypothesis codemod` refactors deprecated or inefficient code.

  It adapts `python -m libcst.tool`, removing many features and config
  options which are rarely relevant for this purpose.  If you need more
  control, we encourage you to use the libcst CLI directly; if not this one
  is easier.

  PATH is the file(s) or directories of files to format in place, or "-" to
  read from stdin and write to stdout.

Options:
  -h, --help  Show this message and exit.
```

또는 `python -m libcst.tool`을 사용할 수 있습니다. 더 세밀하게 제어할 수 있지만 추가 구성(`.libcst.codemod.yaml`의 `modules` 목록에 `'hypothesis.extra'` 추가)이 필요하고 [Windows에서 몇 가지 문제](https://github.com/Instagram/LibCST/issues/435)가 있습니다.

**hypothesis.extra.codemods.refactor(*code*)**
  소스 코드 문자열을 사용 중단된 Hypothesis API에서 최신 API로 업데이트합니다.

  코드의 사용 중단 경고를 *모두* 고치지는 못할 수 있지만, 전부 손으로 하는 것보다는 쉬울 것이라고 확신합니다.

  CLI를 사용할 것을 권장하지만, Python 함수를 원한다면 이 함수를 사용하세요.

## hypothesis[dpcontracts]

참고

이 기능에는 `hypothesis[dpcontracts]` [추가 기능](../extras.md)이 필요하며, `pip install hypothesis[dpcontracts]`로 설치합니다.

팁

새 프로젝트에는 [dpcontracts](https://pypi.org/project/dpcontracts/)보다 [deal](https://pypi.org/project/deal/)이나, [icontract](https://pypi.org/project/icontract/)와 [icontract-hypothesis](https://pypi.org/project/icontract-hypothesis/)를 사용할 것을 권장합니다. 계약에 의한 설계 프로그래밍을 위한 전반적으로 더 강력한 도구이며, Hypothesis 통합도 훨씬 좋습니다!

이 모듈은 [dpcontracts](https://pypi.org/project/dpcontracts/) 라이브러리를 다루는 도구를 제공합니다. [계약과 속성 기반 테스트를 결합하면 정말 잘 동작](https://hillelwayne.com/talks/beyond-unit-tests/)하기 때문입니다.

`dpcontracts >= 0.4`가 필요합니다.

**hypothesis.extra.dpcontracts.fulfill(*contract_func*)**
  사전 조건을 위반하는 호출을 거부하고 다른 인수로 다시 시도하도록 `contract_func`를 데코레이트합니다.

  [dpcontracts](https://pypi.org/project/dpcontracts/)를 사용하는 내부 코드를 테스트하기 위한 편의 함수로, 계약 오류를 일으키기 전에 공개 인터페이스가 거부했을 인수를 자동으로 걸러 냅니다.

  `builds(fulfill(func), ...)`로 사용하거나, 테스트 본문에서 `assert fulfill(func)(*args)`처럼 사용할 수 있습니다.
