<!-- 원문: https://hypothesis.readthedocs.io/en/latest/reference/strategies.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# 전략 레퍼런스

전략은 [`@given`](api.md#hypothesis.given "hypothesis.given")이 생성할 값을 Hypothesis가 기술하는 방법입니다. 예를 들어 [`@given`](api.md#hypothesis.given "hypothesis.given")에 `st.lists(st.integers(), min_size=1)` 전략을 전달하면 Hypothesis는 요소가 하나 이상인 정수 리스트를 생성합니다.

이 레퍼런스 페이지는 전략을 반환하는 Hypothesis의 모든 퍼스트파티 함수를 나열합니다. [서드파티 라이브러리](../extensions.md)가 제공하는 것도 많습니다. “전략을 반환하는 함수”를 뜻하면서 “전략”이라고 말하는 경우가 많다는 점에 유의하세요. 대개 어느 쪽을 뜻하는지는 문맥으로 분명히 알 수 있습니다.

전략은 다른 전략에 인수로 전달하거나, [결합 전략](#combinators)으로 결합하거나, [`.filter()`](#hypothesis.strategies.SearchStrategy.filter "hypothesis.strategies.SearchStrategy.filter"), [`.map()`](#hypothesis.strategies.SearchStrategy.map "hypothesis.strategies.SearchStrategy.map"), [`.flatmap()`](#hypothesis.strategies.SearchStrategy.flatmap "hypothesis.strategies.SearchStrategy.flatmap")으로 변형할 수 있습니다.

## 기본 타입

**hypothesis.strategies.none()**
  None만 생성하는 전략을 반환합니다.

  이 전략의 예제는 (하나뿐이므로) 축소되지 않습니다.

**hypothesis.strategies.nothing()**
  이 전략은 값을 성공적으로 뽑는 일이 없으며, 값을 뽑으려고 하면 항상 거부합니다.

  이 전략의 예제는 (하나도 없으므로) 축소되지 않습니다.

**hypothesis.strategies.just(*value*)**
  `value`만 생성하는 전략을 반환합니다.

  참고: `value`는 복사되지 않습니다. 가변 값을 사용할 때 주의하세요.

  `value`가 콜러블의 결과라면, `just(callable())` 대신 [`builds(callable)`](#hypothesis.strategies.builds "hypothesis.strategies.builds")를 사용해 매번 새로운 값을 얻을 수 있습니다.

  이 전략의 예제는 (하나뿐이므로) 축소되지 않습니다.

**hypothesis.strategies.booleans()**
  [`bool`](../../python/builtins/functions.md#bool "(in Python v3.15)")의 인스턴스를 생성하는 전략을 반환합니다.

  이 전략의 예제는 `False` 쪽으로 축소됩니다(즉 축소는 가능한 곳에서 `True`를 `False`로 바꿉니다).

## 숫자

더 보기

[Numpy 전략](#hypothesis-numpy), [Pandas 전략](#hypothesis-pandas), [Array API 전략](#array-api)에 관한 별도의 절도 참고하세요.

**hypothesis.strategies.integers(*min_value=None*, *max_value=None*)**
  정수를 생성하는 전략을 반환합니다.

  min_value가 None이 아니면 모든 값은 min_value 이상입니다. max_value가 None이 아니면 모든 값은 max_value 이하입니다

  이 전략의 예제는 0 쪽으로 축소되며, 음수 값은 양수 쪽으로도 축소됩니다(즉 -n이 +n으로 바뀔 수 있습니다).

**hypothesis.strategies.floats(**

  *min_value=None*,

  *max_value=None*,

  ***,

  *allow_nan=None*,

  *allow_infinity=None*,

  *allow_subnormal=None*,

  *width=64*,

  *exclude_min=False*,

  *exclude_max=False*,

)
  부동소수점 수를 생성하는 전략을 반환합니다.

  - min_value가 None이 아니면 모든 값은 `>= min_value`입니다(`exclude_min`이면 `> min_value`).
  - max_value가 None이 아니면 모든 값은 `<= max_value`입니다(`exclude_max`이면 `< max_value`).
  - min_value나 max_value가 None이 아니면 allow_nan을 활성화하는 것은 오류입니다.
  - min_value와 max_value가 모두 None이 아니면 allow_infinity를 활성화하는 것은 오류입니다.
  - 추론된 값의 범위에 비정규 값이 포함되지 않으면 allow_subnormal을 활성화하는 것은 오류입니다.

  범위로 명시적으로 배제하지 않는 한 [비정규 수](https://en.wikipedia.org/wiki/Subnormal_number), 무한대, NaN도 이 전략이 생성할 수 있는 값입니다.

  width 인수는 생성된 부동소수점 수를 표현하는 데 필요한 정밀도의 최대 비트 수를 지정합니다. 유효한 값은 16, 32, 64입니다. `width=32`를 전달해도 내장 64비트 [`float`](../../python/builtins/functions.md#float "(in Python v3.15)") 클래스를 사용하지만, 값은 항상 32비트 부동소수점 수로 정확히 표현할 수 있는 값입니다.

  exclude_min 인수와 exclude_max 인수를 사용하면 각각의 끝점을 제외하여 열린 구간이나 반열린 구간의 수를 생성할 수 있습니다. 부호 있는 0 중 어느 하나를 제외하면 다른 하나도 제외됩니다. None인 끝점을 제외하려고 하면 오류가 발생합니다. 유한한 부동소수점 수를 생성하려면 `allow_infinity=False`를 사용하세요. 하지만 `min_value=-math.inf, exclude_min=True`처럼 사용해 무한한 끝점 하나만 제외할 수는 있습니다.

  이 전략의 예제는 축소 동작이 복잡하고 설명하기 어렵지만, “사람이 읽기 쉬운 정도”를 높이려고 합니다. 유한한 수를 무한대보다 선호하고, 무한대를 NaN보다 선호합니다.

**hypothesis.strategies.complex_numbers(**

  ***,

  *min_magnitude=0*,

  *max_magnitude=None*,

  *allow_infinity=None*,

  *allow_nan=None*,

  *allow_subnormal=True*,

  *width=128*,

)
  [`complex`](../../python/builtins/functions.md#complex "(in Python v3.15)") 수를 생성하는 전략을 반환합니다.

  이 전략은 크기에 제약이 있는 복소수를 뽑습니다. `min_magnitude` 매개변수와 `max_magnitude` 매개변수는 음이 아닌 [`Real`](../../python/library/numbers.md#numbers.Real "(in Python v3.15)") 수여야 합니다. `None` 값은 무한한 상한에 해당합니다.

  `min_magnitude`가 0이 아니거나 `max_magnitude`가 유한하면 `allow_nan`을 활성화하는 것은 오류입니다. `max_magnitude`가 유한하면 `allow_infinity`를 활성화하는 것은 오류입니다.

  `allow_infinity`, `allow_nan`, `allow_subnormal`은 [`floats()`](#hypothesis.strategies.floats "hypothesis.strategies.floats")와 같이 복소수의 각 부분에 따로 적용됩니다.

  시스템의 `sqrt` 함수를 통해 구현되므로, 크기 제약은 (대략) 부동소수점 엡실론의 상대 오차 안에서 지켜집니다.

  `width` 인수는 생성된 복소수 전체를 표현하는 데 필요한 정밀도의 최대 비트 수를 지정합니다. 유효한 값은 32, 64, 128이며, 각각 실수부와 허수부의 너비가 16, 32, 64인 경우에 해당합니다. `width=64`를 전달해도 내장 128비트 [`complex`](../../python/builtins/functions.md#complex "(in Python v3.15)") 클래스를 사용하지만, 값은 항상 두 개의 32비트 부동소수점 수로 정확히 표현할 수 있는 값입니다.

  이 전략의 예제는 [`floats()`](#hypothesis.strategies.floats "hypothesis.strategies.floats")와 같이 실수부와 허수부를 축소하여 축소됩니다.

  특정한 실수부와 허수부를 가진 복소수나 두 부분 사이에 관계가 있는 복소수를 생성해야 한다면, 각각 [`builds(complex, ...)`](#hypothesis.strategies.builds "hypothesis.strategies.builds")나 [`@composite`](#hypothesis.strategies.composite "hypothesis.strategies.composite")를 사용하는 것을 고려하세요.

**hypothesis.strategies.decimals(**

  *min_value=None*,

  *max_value=None*,

  ***,

  *allow_nan=None*,

  *allow_infinity=None*,

  *places=None*,

)
  [`decimal.Decimal`](../../python/library/decimal.md#decimal.Decimal "(in Python v3.15)")의 인스턴스를 생성합니다. 다음 중 하나일 수 있습니다.

  - `min_value`와 `max_value` 사이의 유한한 유리수.
  - `allow_nan`이 True이면 Not a Number. None은 “`min_value`와 `max_value`가 None이 아닌 경우가 아니라면 NaN을 허용한다”는 뜻입니다.
  - 각각 `max_value`와 `min_value`가 None이고 `allow_infinity`가 False가 아니면 양의 무한대 또는 음의 무한대. None은 “최솟값과 최댓값으로 배제되지 않는 한 무한대를 허용한다”는 뜻입니다.

  부동소수점 수에는 `NaN` 값이 하나이지만 Decimal에는 네 개가 있다는 점에 유의하세요. 부호가 있고, *quiet* 또는 *signalling*입니다. 특수 값에 관한 자세한 내용은 [decimal 모듈 문서](https://docs.python.org/3/library/decimal.html#special-values)를 참고하세요.

  `places`가 None이 아니면 이 전략에서 뽑은 모든 유한한 값은 소수점 아래에 그 개수만큼의 자릿수를 가집니다.

  이 전략의 예제에는 잘 정의된 축소 순서가 없지만, 축소할 때 사람이 읽기 쉬운 정도를 최대화하려고 합니다.

**hypothesis.strategies.fractions(**

  *min_value=None*,

  *max_value=None*,

  ***,

  *max_denominator=None*,

)
  Fraction을 생성하는 전략을 반환합니다.

  `min_value`가 None이 아니면 생성되는 모든 값은 `min_value`보다 작지 않습니다. `max_value`가 None이 아니면 생성되는 모든 값은 `max_value`보다 크지 않습니다. `min_value`와 `max_value`는 [`Fraction`](../../python/library/fractions.md#fractions.Fraction "(in Python v3.15)") 생성자가 받는 것이면 무엇이든 됩니다.

  `max_denominator`가 None이 아니면 생성되는 값의 분모는 `max_denominator`보다 크지 않습니다. `max_denominator`는 None이거나 양의 정수여야 합니다.

  이 전략의 예제는 먼저 더 작은 분모 쪽으로, 그다음 0에 더 가깝게 축소됩니다.

## 문자열

참고

[`uuids()`](#hypothesis.strategies.uuids "hypothesis.strategies.uuids") 전략과 [`ip_addresses()`](#hypothesis.strategies.ip_addresses "hypothesis.strategies.ip_addresses") 전략은 각각 [`UUID`](../../python/library/uuid.md#module-uuid "(in Python v3.15)")와 [`IPAddress`](../../python/library/ipaddress.md#module-ipaddress "(in Python v3.15)")의 인스턴스를 생성합니다. `st.uuids().map(str)`처럼 [`.map()`](#hypothesis.strategies.SearchStrategy.map "hypothesis.strategies.SearchStrategy.map")을 사용해 해당하는 문자열 값을 생성할 수 있습니다.

**hypothesis.strategies.text(**

  *alphabet=characters(codec='utf-8')*,

  ***,

  *min_size=0*,

  *max_size=None*,

)
  `alphabet`에서 뽑은 문자로 문자열을 생성합니다. `alphabet`은 길이가 1인 문자열의 컬렉션이거나 그런 문자열을 생성하는 전략이어야 합니다.

  기본 alphabet 전략은 유니코드 전체 범위를 생성할 수 있지만, 서로게이트 문자는 UTF-8 인코딩에서 유효하지 않으므로 제외합니다. [bpo-34454](https://bugs.python.org/issue34454) 같은 서로게이트 관련 버그를 찾으려면 인수 없이 [`characters()`](#hypothesis.strategies.characters "hypothesis.strategies.characters")를 사용할 수 있습니다.

  `min_size`와 `max_size`는 통상적인 의미입니다. Python은 코드 포인트의 개수로 문자열 길이를 잰다는 점에 유의하세요. U+00C5 `Å`는 한 문자이지만, U+0041 U+030A `Å`는 `A`와 그 위의 결합 고리로 이루어진 두 문자입니다.

  이 전략의 예제는 더 짧은 문자열 쪽으로 축소되며, 텍스트의 문자는 alphabet 전략에 따라 축소됩니다. 이 전략은 예제에 [`normalize()`](../../python/library/unicodedata.md#unicodedata.normalize "(in Python v3.15)")를 적용하지 않으므로, 생성된 문자열은 어떤 ‘정규 형식’일 수도 있고 어떤 것도 아닐 수 있습니다.

**hypothesis.strategies.characters(**

  ***,

  *codec=None*,

  *min_codepoint=None*,

  *max_codepoint=None*,

  *categories=None*,

  *exclude_categories=None*,

  *exclude_characters=None*,

  *include_characters=None*,

)
  지정된 필터링 규칙에 따라 문자, 즉 길이가 1인 [`str`](../../python/builtins/stdtypes.md#str "(in Python v3.15)")을 생성합니다.

  - 필터링 규칙을 지정하지 않으면 어떤 문자든 만들어질 수 있습니다.
  - `min_codepoint`나 `max_codepoint`를 지정하면 코드 포인트가 그 범위에 있는 문자만 만들어집니다.
  - `categories`를 지정하면 그 유니코드 범주의 문자만 만들어집니다. 이는 추가 제한이므로 문자는 `min_codepoint`와 `max_codepoint`도 만족해야 합니다.
  - `exclude_categories`를 지정하면 그 범주의 문자는 만들어지지 않습니다. `categories`와 `exclude_categories`를 둘 다 전달해서는 안 됩니다. 이 인수들은 정확히 같은 것을 지정하는 서로 다른 방법입니다.
  - `include_characters`를 지정하면 그 목록에 있는 추가 문자도 만들어집니다.
  - `exclude_characters`를 지정하면 그 목록에 있는 문자는 만들어지지 않습니다. `include_characters`와 `exclude_characters`가 겹치면 예외가 발생합니다.
  - `codec`을 지정하면 지정한 [codec encodings](https://docs.python.org/3/library/codecs.html#encodings-and-unicode)의 문자만 만들어집니다.

  `_codepoint` 인수는 0 이상 [`sys.maxunicode`](../../python/library/sys.md#sys.maxunicode "(in Python v3.15)") 이하의 정수여야 합니다. `_characters` 인수는 유니코드 문자열처럼 길이가 1인 유니코드 문자열의 컬렉션이어야 합니다.

  `_categories` 인수에는 한 글자로 된 유니코드 대범주 또는 두 글자로 된 유니코드 [general category](https://en.wikipedia.org/wiki/Unicode_character_property)를 지정해야 합니다. 예를 들어 `('Nd', 'Lu')`는 “숫자, 십진 숫자”와 “글자, 대문자”를 나타냅니다. 한 글자(‘대범주’)를 지정하면 해당하는 모든 범주와 일치합니다. 예를 들어 `'P'`는 모든 구두점 범주의 문자를 뜻합니다.

  [`codecs`](../../python/library/codecs.md#module-codecs "(in Python v3.15)") 모듈의 코덱과 그 별칭, 사용 가능한 경우 플랫폼별 코덱과 사용자가 등록한 코덱, 그리고 [python-specific text encodings](https://docs.python.org/3/library/codecs.html#python-specific-encodings)를 허용합니다(단 텍스트 변환이나 바이너리 변환은 허용하지 않습니다). 이 코덱으로 인코딩할 수 없는 `include_characters`가 있으면 예외가 발생합니다. 인코딩할 수 없는 코드 포인트나 범주를 명시적으로 허용한 경우 `codec` 인수는 예외를 발생시키지 않고 이들을 제외합니다. 몇몇 레거시 코덱에는 인코딩에는 성공하지만 같은 문자로 다시 디코딩되지 않는 문자가 있습니다. 예를 들어 엔화 기호는 `shift_jis`에서 백슬래시가 됩니다. 이런 문자가 하나라도 생성될 수 있으면 [`NonRoundTrippableCharactersWarning`](api.md#hypothesis.errors.NonRoundTrippableCharactersWarning "hypothesis.errors.NonRoundTrippableCharactersWarning")을 내보냅니다. 경고 없이 이들을 생성하려면 각각 `include_characters`에, 왕복 변환되는 문자만 생성하려면 `exclude_characters`에 전달하세요.

  이 전략의 예제는 `'0'`의 코드 포인트 쪽으로, `'0'`이 제외되어 있으면 그다음으로 허용되는 첫 코드 포인트 쪽으로 축소됩니다.

**hypothesis.strategies.from_regex(*regex*, *, *fullmatch=False*, *alphabet=None*)**
  주어진 정규식과 일치하는 부분을 포함하는 문자열을 생성합니다(즉 [`re.search()`](../../python/library/re.md#re.search "(in Python v3.15)")가 None이 아닌 결과를 반환하는 문자열).

  `regex`는 패턴이거나 [`컴파일된 정규식`](../../python/library/re.md#re.compile "(in Python v3.15)")일 수 있습니다. 바이트 문자열과 유니코드 문자열을 모두 지원하며, 같은 타입의 예제를 생성합니다.

  [`re.IGNORECASE`](../../python/library/re.md#re.IGNORECASE "(in Python v3.15)")나 [`re.DOTALL`](../../python/library/re.md#re.DOTALL "(in Python v3.15)") 같은 정규식 플래그를 사용해 생성을 제어할 수 있습니다. 플래그는 컴파일된 정규식으로 전달하거나 패턴 안에 `(?iLmsux)` 그룹으로 전달할 수 있습니다.

  일부 정규식은 부분적으로만 지원됩니다. 내부 전략은 지역적인 일치를 확인하고, 문맥에 의존하는 표현식은 필터링에 의존해 해결합니다. 이런 구성을 너무 많이 사용하면 예제가 너무 많이 걸러져 헬스 체크 오류가 발생할 수 있습니다. 주로 (긍정 또는 부정) 전방 탐색 그룹과 후방 탐색 그룹이 여기에 해당합니다.

  생성된 문자열이 정규식 전체와 일치하게 하려면 경계 마커를 사용해야 합니다. 예를 들어 `r"\A.\Z"`는 한 문자로 된 문자열을 반환하지만, `"."`는 어떤 문자열이든 반환하고, `r"\A.$"`는 한 문자와 그 뒤에 선택적으로 `"\n"`이 오는 문자열을 반환합니다. 또는 `fullmatch=True`를 전달하면 `\A` 마커와 `\Z` 마커를 사용한 것처럼 문자열 전체가 일치함을 보장합니다.

  `alphabet=` 인수는 길이가 1인 문자열의 컬렉션이거나 그런 문자열을 생성하는 전략일 수 있습니다. `alphabet`은 [`text()`](#hypothesis.strategies.text "hypothesis.strategies.text")와 마찬가지로 생성된 문자열의 문자를 제약하며, 유니코드 문자열에서만 지원됩니다. `alphabet=`에 전략을 전달하면 고정된 문자 집합으로 해석될 수 있어야 합니다. 예를 들어 [`characters()`](#hypothesis.strategies.characters "hypothesis.strategies.characters"), [`sampled_from()`](#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from"), 또는 그런 전략들의 [`one_of()`](#hypothesis.strategies.one_of "hypothesis.strategies.one_of") 합집합이어야 합니다.

  이 전략의 예제는 더 짧은 문자열과 더 낮은 문자 값 쪽으로 축소되며, 정확한 동작은 패턴에 따라 달라질 수 있습니다.

**hypothesis.strategies.binary(*, *min_size=0*, *max_size=None*)**
  [`bytes`](../../python/builtins/stdtypes.md#bytes "(in Python v3.15)")를 생성합니다.

  생성된 [`bytes`](../../python/builtins/stdtypes.md#bytes "(in Python v3.15)")의 길이는 `min_size` 이상 `max_size` 이하입니다. `max_size`가 None이면 상한이 없습니다.

  이 전략의 예제는 더 작은 문자열과 더 낮은 바이트 값 쪽으로 축소됩니다.

**hypothesis.strategies.emails(*, *domains=domains()*)**
  이메일 주소를 유니코드 문자열로 생성하는 전략입니다. 주소 형식은 [**RFC 5322 Section 3.4.1**](https://datatracker.ietf.org/doc/html/rfc5322.html#section-3.4.1)에 명시되어 있습니다. 값은 더 짧은 로컬 부분과 호스트 도메인 쪽으로 축소됩니다.

  `domains`를 지정한다면 이메일의 도메인 이름을 생성하는 전략이어야 하며, 기본값은 [`domains()`](#hypothesis.provisional.domains "hypothesis.provisional.domains")입니다.

  이메일 주소를 잘못 처리하는 것은 버그의 흔한 원인이므로, 이 전략은 테스트용 “사용자 데이터”를 생성하는 데 유용합니다.

**hypothesis.provisional.domains(*, *max_length=255*, *max_element_length=63*)**
  [**RFC 1035**](https://datatracker.ietf.org/doc/html/rfc1035.html)를 준수하는 정규화된 전체 도메인 이름을 생성합니다.

경고

[`domains()`](#hypothesis.provisional.domains "hypothesis.provisional.domains") 전략은 잠정적입니다. [사용 중단 정책](../compatibility.md#deprecation-policy)을 따르지 않고 마이너 릴리스에서 인터페이스가 바뀔 수 있습니다. 그렇기는 하지만 비교적 안정적일 것으로 예상합니다.

**hypothesis.provisional.urls()**
  http/https URL을 생성하는 [**RFC 3986**](https://datatracker.ietf.org/doc/html/rfc3986.html) 전략입니다.

  생성된 URL은 적어도 이론적으로는 HTTP 클라이언트에 전달해 가져올 수 있습니다.

경고

[`urls()`](#hypothesis.provisional.urls "hypothesis.provisional.urls") 전략은 잠정적입니다. [사용 중단 정책](../compatibility.md#deprecation-policy)을 따르지 않고 마이너 릴리스에서 인터페이스가 바뀔 수 있습니다. 그렇기는 하지만 비교적 안정적일 것으로 예상합니다.

## 컬렉션

**hypothesis.strategies.lists(**

  *elements*,

  ***,

  *min_size=0*,

  *max_size=None*,

  *unique_by=None*,

  *unique=False*,

)
  elements에서 뽑은 값을 담은 리스트를 반환합니다. 길이는 [min_size, max_size] 구간에 있습니다(None이면 그 방향으로는 제한이 없습니다). max_size가 0이면 빈 리스트만 뽑힙니다.

  `unique`가 True이면(또는 True로 평가되는 것이면) unique_by가 `lambda x: x`인 것처럼 객체의 동등성을 직접 비교합니다. 이 비교는 해시 가능한 타입에서만 동작합니다.

  `unique_by`가 None이 아니면, elements에서 뽑은 값을 주었을 때 해시 가능한 타입을 반환하는 콜러블이거나 그런 콜러블의 튜플이어야 합니다. 결과 리스트는 `i` != `j`일 때 `unique_by(result[i])` != `unique_by(result[j])`라는 조건을 만족합니다.

  `unique_by`가 콜러블의 튜플이면 고유성은 각 콜러블에 대해 각각 적용됩니다.

  예를 들어 다음은 두 열이 각각 고유한 정수 열 두 개를 만들어 냅니다.

  ```pycon
  >>> twoints = st.tuples(st.integers(), st.integers())
  >>> st.lists(twoints, unique_by=(lambda x: x[0], lambda x: x[1]))
  ```

  이 전략의 예제는 리스트에서 요소를 제거하려고 시도하고 리스트의 각 개별 요소를 축소하여 축소됩니다.

**hypothesis.strategies.tuples(args*)**
  인덱스 i의 값을 args[i]에서 생성하여, args와 길이가 같은 튜플을 생성하는 전략을 반환합니다.

  예를 들어 tuples(integers(), integers())는 두 값이 모두 정수인 길이 2의 튜플을 생성합니다.

  이 전략의 예제는 구성 요소를 축소하여 축소됩니다.

**hypothesis.strategies.sets(*elements*, *, *min_size=0*, *max_size=None*)**
  lists와 동작이 같지만 대신 집합을 반환합니다.

  Hypothesis는 테스트를 실행하기 전까지 elements에서 뽑은 값이 해시 가능한지 알 수 없다는 점에 유의하세요. 따라서 해시할 수 없는 타입의 집합 전략을 정의할 수는 있지만 테스트 시점에 실패합니다.

  이 전략의 예제는 집합에서 요소를 제거하려고 시도하고 집합의 각 개별 요소를 축소하여 축소됩니다.

**hypothesis.strategies.frozensets(*elements*, *, *min_size=0*, *max_size=None*)**
  sets 함수와 똑같지만 대신 frozenset을 반환합니다.

**hypothesis.strategies.dictionaries(**

  *keys*,

  *values*,

  ***,

  *dict_class=<class 'dict'>*,

  *min_size=0*,

  *max_size=None*,

)
  `keys` 인수에서 뽑은 키와 `values` 인수에서 뽑은 값으로 `dict_class` 타입의 딕셔너리를 생성합니다.

  크기 매개변수의 의미는 [`lists()`](#hypothesis.strategies.lists "hypothesis.strategies.lists")와 같습니다.

  이 전략의 예제는 생성된 딕셔너리에서 키를 제거하려고 시도하고 생성된 각 키와 값을 축소하여 축소됩니다.

**hypothesis.strategies.fixed_dictionaries(*mapping*, *, *optional=None*)**
  전략으로 매핑되는 고정된 키 집합을 가진, mapping과 같은 타입의 딕셔너리를 생성합니다. `mapping`은 dict 서브클래스여야 합니다.

  생성된 값에는 mapping에 있는 모든 키가 반복 순서대로 있으며, 해당하는 값은 mapping[key]에서 뽑습니다.

  `optional`을 전달하면 생성된 값은 `optional`의 각 키와 해당 전략에서 뽑은 값을 포함할 *수도 있고 아닐 수도 있습니다*. 생성된 값에서 선택적 키의 순서는 임의일 수 있습니다.

  이 전략의 예제는 생성된 딕셔너리의 각 개별 값을 축소하고 선택적 키-값 쌍을 생략하여 축소됩니다.

**hypothesis.strategies.iterables(**

  *elements*,

  ***,

  *min_size=0*,

  *max_size=None*,

  *unique_by=None*,

  *unique=False*,

)
  lists와 동작이 같지만 대신 이터러블을 반환합니다.

  일부 이터러블은 인덱싱할 수 없고(예: 집합) 일부는 길이가 고정되어 있지 않습니다(예: 제너레이터). 이 전략은 인덱싱할 수 없고 길이가 고정되지 않은 이터레이터를 만듭니다. 이로써 실수로 시퀀스 동작에 의존하지 않게 합니다.

## 날짜와 시간

**hypothesis.strategies.dates(**

  *min_value=datetime.date.min*,

  *max_value=datetime.date.max*,

)
  `min_value`와 `max_value` 사이의 날짜를 위한 전략입니다.

  이 전략의 예제는 2000년 1월 1일 쪽으로 축소됩니다.

**hypothesis.strategies.times(**

  *min_value=datetime.time.min*,

  *max_value=datetime.time.max*,

  ***,

  *timezones=none()*,

)
  `min_value`와 `max_value` 사이의 시각을 위한 전략입니다.

  `timezones` 인수는 [`datetimes()`](#hypothesis.strategies.datetimes "hypothesis.strategies.datetimes")와 같은 방식으로 처리됩니다.

  이 전략의 예제는 자정 쪽으로 축소되며, 시간대 구성 요소는 그것을 제공한 전략에 따라 축소됩니다.

**hypothesis.strategies.datetimes(**

  *min_value=None*,

  *max_value=None*,

  ***,

  *timezones=None*,

  *allow_imaginary=True*,

)
  시간대를 인식할 수도 있는 datetime을 생성하는 전략입니다.

  `min_value`와 `max_value`가 naive datetime이거나 생략되면, 이 전략은 둘 사이(기본값은 각각 `datetime.min`과 `datetime.max`)에서 naive datetime을 뽑은 다음 `timezones`에서 뽑은 시간대를 붙이는 방식으로 동작합니다. `timezones`의 기본값은 [`none()`](#hypothesis.strategies.none "hypothesis.strategies.none")입니다.

  반대로 두 경계가 모두 시간대를 인식하면 시간상의 순간으로 취급하며, `timezones`의 기본값은 [`timezones()`](#hypothesis.strategies.timezones "hypothesis.strategies.timezones")입니다. 생성된 각 datetime은 시간대를 인식하고, 시간대는 (`None`을 생성하지 않아야 하는) `timezones`에서 뽑으며, 두 순간 사이에 놓입니다. 시간대를 인식하는 경계와 naive 경계를 하나씩 전달하는 것은 오류입니다.

  `timezones`는 naive datetime을 위한 `None` 또는 ‘aware’ datetime을 위한 [`tzinfo`](../../python/library/datetime.md#datetime.tzinfo "(in Python v3.15)") 객체를 생성하는 전략이어야 합니다. 직접 만들 수도 있지만 다음의 내장 전략 중 하나를 사용할 것을 권장합니다.

  - 표준 라이브러리: [`hypothesis.strategies.timezones()`](#hypothesis.strategies.timezones "hypothesis.strategies.timezones")
  - [dateutil](https://pypi.org/project/python-dateutil/): [`hypothesis.extra.dateutil.timezones()`](#hypothesis.extra.dateutil.timezones "hypothesis.extra.dateutil.timezones") 또는
  - [pytz](https://pypi.org/project/pytz/): [`hypothesis.extra.pytz.timezones()`](#hypothesis.extra.pytz.timezones "hypothesis.extra.pytz.timezones").

  `allow_imaginary=False`를 전달하면 일광 절약 시간, 윤초, 시간대 및 달력 조정 등으로 인해 존재하지 않았던(또는 존재하지 않을) “가상의” datetime을 걸러 낼 수 있습니다. 잘못된 형식의 타임스탬프는 버그의 흔한 원인이므로 가상의 datetime은 기본적으로 허용됩니다.

  UTC 오프셋이 바뀌는 때에 가까운 시각도 버그의 흔한 원인이므로, 이 전략은 뽑은 시간대의 일광 절약 시간 전환과 그 밖의 오프셋 전환 시점 또는 그 근처의 값을 의도적으로 생성합니다. 여기에는 가상의 벽시계 시각과, `fold`의 각 값에 해당하는 모호한 시각이 포함됩니다. 윤초에 인접한 시각과, 새 천 년의 시작이나 부호 있는 32비트 Unix epoch의 끝처럼 잘 알려진 전환 시점에 인접한 시각도 생성합니다.

  참고

  시간대를 인식하는 datetime의 산술 연산과 비교는 일광 절약 시간이 바뀌는 무렵에 매우 의외의 결과를 낼 수 있습니다. 자세한 내용과 논의는 [이 CPython 이슈](https://github.com/python/cpython/issues/116035)를 참고하세요.

  이 전략의 예제는 현지 시각 2000년 1월 1일 자정 쪽으로 축소됩니다.

**hypothesis.strategies.timezones(*, *no_cache=False*)**
  [`zoneinfo.ZoneInfo`](../../python/library/zoneinfo.md#zoneinfo.ZoneInfo "(in Python v3.15)") 객체를 위한 전략입니다.

  `no_cache=True`이면 생성되는 인스턴스는 일반 생성자 대신 [`ZoneInfo.no_cache`](../../python/library/zoneinfo.md#zoneinfo.ZoneInfo.no_cache "(in Python v3.15)")로 만들어집니다. 이는 datetime의 의미를 의외의 방식으로 바꿀 수 있으므로 필요하다는 것을 아는 경우에만 사용하세요!

  참고

  [Windows에서는 tzdata 패키지가 필요합니다](https://docs.python.org/3/library/zoneinfo.html#data-sources). `pip install hypothesis[zoneinfo]`는 필요한 경우에만 이를 설치합니다.

**hypothesis.strategies.timezone_keys(*, *allow_prefix=True*)**
  [IANA 시간대 이름](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones)을 위한 전략입니다.

  `"UTC"`, `"Australia/Sydney"`, `"America/New_York"` 같은 시간대 이름뿐 아니라 다음도 생성할 수 있습니다.

  - `"Pacific/Auckland"`로 연결되는 `"Antarctica/McMurdo"` 같은 별칭.
  - *역시* `"Pacific/Auckland"`로 연결되는 `"Antarctica/South_Pole"` 같은 사용 중단된 이름. 사용 중단된 시간대 이름의 전부는 아니지만 대부분은 별칭이기도 합니다.
  - `allow_prefix=False`가 아니면, `"posix/"` 또는 `"right/"` 접두사가 붙은 시간대 이름.

  비표준 이름에 접근하기 위한 우회책 없이 시간대 로직을 쉽게 테스트할 수 있도록, 이 문자열은 timezones() 전략의 ZoneInfo 인스턴스 같은 Tzinfo 객체와 별도로 제공됩니다.

  참고

  [Windows에서는 tzdata 패키지가 필요합니다](https://docs.python.org/3/library/zoneinfo.html#data-sources). `pip install hypothesis[zoneinfo]`는 필요한 경우에만 이를 설치합니다.

  Windows에서는 [tzdata](https://pypi.org/project/tzdata/) 패키지를 통해 IANA 시간대 데이터에 접근해야 할 수 있습니다. Windows 고유 이름이나 GNU TZ 문자열 같은 IANA가 아닌 시간대에는 [dateutil](https://pypi.org/project/python-dateutil/) 패키지와 함께 [`sampled_from()`](#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from")을 사용할 것을 권장합니다(예: [`dateutil:dateutil.tz.tzwin.list()`](https://dateutil.readthedocs.io/en/stable/tz.html#dateutil.tz.tzwin.list)).

**hypothesis.strategies.timedeltas(**

  *min_value=datetime.timedelta.min*,

  *max_value=datetime.timedelta.max*,

)
  `min_value`와 `max_value` 사이의 timedelta를 위한 전략입니다.

  이 전략의 예제는 0 쪽으로 축소됩니다.

## 재귀

**hypothesis.strategies.recursive(*base*, *extend*, *, *min_leaves=None*, *max_leaves=100*)**
  base: 시작점이 되는 전략입니다.

  extend: 전략을 받아 새로운 전략을 반환하는 함수입니다.

  min_leaves: 한 번의 실행에서 base에서 뽑을 요소의 최소 개수입니다.

  max_leaves: 한 번의 실행에서 base에서 뽑을 요소의 최대 개수입니다.

  이 함수는 `S = extend(base | S)`인 전략 `S`를 반환합니다. 즉 값은 base에서, 또는 |와 extend의 적용을 섞어 도달할 수 있는 어떤 전략에서든 뽑을 수 있습니다.

  예를 들어 보면 명확합니다. `recursive(booleans(), lists)`는 임의로 중첩되고 섞인 불리언 리스트를 반환할 수 있는 전략을 반환합니다. 따라서 `False`, `[True]`, `[False, []]`, `[[[[True]]]]`는 모두 그 전략에서 뽑을 수 있는 유효한 값입니다.

  이 전략의 예제는 재귀의 양을 줄이려고 시도하고, base와 extend 결과의 축소 동작에 따라 축소됩니다.

**hypothesis.strategies.deferred(*definition*)**
  지연된(deferred) 전략을 사용하면 아직 정의되지 않은 다른 전략을 참조하는 전략을 작성할 수 있습니다. 이로써 재귀 전략과 상호 재귀 전략을 쉽게 정의할 수 있습니다.

  definition 인수는 인수를 받지 않고 전략을 반환하는 함수여야 합니다. 이 함수는 전략이 예제를 만드는 데 처음 사용될 때 평가됩니다.

  사용 예:

  ```python
  >>> import hypothesis.strategies as st
  >>> x = st.deferred(lambda: st.booleans() | st.tuples(x, x))
  >>> x.example()
  (((False, (True, True)), (False, True)), (True, True))
  >>> x.example()
  True
  ```

  상호 재귀도 잘 동작합니다.

  ```python
  >>> a = st.deferred(lambda: st.booleans() | b)
  >>> b = st.deferred(lambda: st.tuples(a, a))
  >>> a.example()
  True
  >>> b.example()
  (False, (False, ((False, True), False)))
  ```

  이 전략의 예제는 definition이 반환한 전략에서 평소처럼 축소됩니다.

## 난수

**hypothesis.strategies.randoms(*, *note_method_calls=False*, *use_true_random=False*)**
  `random.Random`의 인스턴스를 생성합니다. 생성되는 Random 인스턴스는 특별한 HypothesisRandom 서브클래스입니다.

  - `note_method_calls`가 `True`로 설정되어 있으면 Hypothesis는 [최소 실패 테스트 케이스](../glossary.md#term-minimal-failing-test-case)에서 무작위로 뽑은 값을 출력합니다. 무작위 알고리즘의 동작을 디버깅하는 데 도움이 될 수 있습니다.
  - `use_true_random`이 `True`로 설정되어 있으면 값을 평소의 분포에서 뽑고, 그렇지 않으면 실제로는 Hypothesis가 생성한 값입니다(그리고 실패하는 테스트 케이스에서는 그에 맞게 축소됩니다). `use_true_random=False`로 설정하면 True일 때 매우 낮은 확률로 발생할 버그가 드러나는 경향이 있으며, 이 플래그는 코드의 정확성이 값의 분포에 의존할 때에만 True로 설정해야 합니다.

  전역 상태를 관리하려면 [`random_module()`](#hypothesis.strategies.random_module "hypothesis.strategies.random_module") 전략과 [`register_random()`](#hypothesis.register_random "hypothesis.register_random") 함수를 참고하세요.

**hypothesis.strategies.random_module()**
  Hypothesis는 테스트를 실행하기 전에 항상 전역 PRNG에 시드를 지정하고, 이후 이전 상태를 복원합니다.

  고정된 시드를 사용하면 테스트가 받아들일 수 없을 만큼 약해지고 [`randoms()`](#hypothesis.strategies.randoms "hypothesis.strategies.randoms")가 제공하는 `random.Random` 인스턴스도 사용할 수 없는 경우, 이 전략은 임의의 정수로 [`random.seed()`](../../python/library/random.md#random.seed "(in Python v3.15)")를 호출하고, 디버깅을 위해 repr에 시드 값을 표시하는 불투명한 객체를 전달합니다. `numpy.random`을 사용할 수 있으면 그 상태도 관리되며, [`hypothesis.register_random()`](#hypothesis.register_random "hypothesis.register_random")이 관리하는 것도 모두 마찬가지입니다.

  이 전략의 예제는 0에 더 가까운 시드로 축소됩니다.

**hypothesis.register_random(*r*)**
  주어진 Random과 비슷한 인스턴스(에 대한 약한 참조)를 Hypothesis가 관리하도록 등록합니다.

  `random.Random`의 구조적 서브타입의 인스턴스(즉 seed, getstate, setstate 메서드가 있는 객체)를 `register_random(r)`에 전달하면, `random` 모듈과 `numpy.random` 모듈의 전역 PRNG와 같은 방식으로 상태에 시드를 지정하고 복원합니다.

  불안정한 테스트를 막으려면 시뮬레이션 프레임워크나 스케줄링 프레임워크 등의 모든 전역 PRNG를 등록해야 합니다. Hypothesis는 모든 테스트 실행에서 PRNG 상태가 일관되도록 하며, 항상 시드를 0으로 지정하고 테스트 뒤에 이전 상태를 복원합니다. [`random_module()`](#hypothesis.strategies.random_module "hypothesis.strategies.random_module") 전략을 사용하기로 선택하면 상태를 재현 가능하게 바꿉니다.

  `register_random`은 `r`에 대한 [약한 참조](https://docs.python.org/3/library/weakref.html#module-weakref)만 만듭니다. 따라서 Hypothesis는 런타임에 다른 곳에 `r`의 활성 참조가 있는 동안에만 `r`을 관리합니다. 이 문제로부터 사용자를 보호하기 위해 `register_random(MyRandom())` 패턴은 `ReferenceError`를 발생시킵니다. PyPy 인터프리터에서는 이 검사를 하지 않습니다. 이 문제를 보여 주는 다음 예제를 참고하세요.

  ```python
  def my_BROKEN_hook():
      r = MyRandomLike()

      # `r` will be garbage collected after the hook resolved
      # and Hypothesis will 'forget' that it was registered
      register_random(r)  # Hypothesis will emit a warning

  rng = MyRandomLike()

  def my_WORKING_hook():
      register_random(rng)
  ```

## 결합 전략

**hypothesis.strategies.one_of(args*)**
  인수로 받은 전략 중 어느 것에서든 값을 생성하는 전략을 반환합니다.

  여러 전략 인수 대신 이터러블 인수 하나로 호출할 수도 있습니다. 이 경우 `one_of(x)`와 `one_of(*x)`는 동등합니다.

  이 전략의 예제는 일반적으로 목록의 앞쪽 전략에서 나온 예제로 축소된 다음, 그것을 만든 전략의 동작에 따라 축소됩니다. 좋은 축소 동작을 얻으려면 더 단순한 전략을 앞에 두세요. 예를 들어 `one_of(none(), text())`가 `one_of(text(), none())`보다 낫습니다.

  재귀 전략을 사용할 때 특히 중요합니다. 예를 들어 `x = st.deferred(lambda: st.none() | st.tuples(x, x))`는 잘 축소되지만, `x = st.deferred(lambda: st.tuples(x, x) | st.none())`은 매우 형편없이 축소됩니다.

**hypothesis.strategies.builds(*target*, */*, args*, *kwargs*)**
  `args`와 `kwargs`에서 값을 뽑아 (첫 번째 위치 인수로 제공된) 콜러블의 알맞은 인수 위치에 전달하여 값을 생성합니다.

  예를 들어 `builds(target, integers(), flag=booleans())`는 정수 `i`와 불리언 `b`를 뽑아 `target(i, flag=b)`를 호출합니다.

  콜러블에 타입 어노테이션이 있으면, builds에 전달되지 않은 필수 인수의 전략을 추론하는 데 사용됩니다. 콜러블의 선택적 인수에 전략을 지정하는 대신 `...`([`Ellipsis`](../../python/builtins/constants.md#Ellipsis "(in Python v3.15)"))를 키워드 인수로 builds에 전달하여, 그 인수의 전략을 추론하도록 할 수도 있습니다.

  콜러블이 [attrs](https://pypi.org/project/attrs/)로 정의된 클래스이면, [attrs 표준 검증기](https://www.attrs.org/en/stable/api.html#api-validators)를 확인하는 등의 방법으로 빠진 필수 인수를 어트리뷰트에서 최선을 다해 추론합니다. 데이터클래스는 타입 힌트 추론으로 기본 처리됩니다.

  이 전략의 예제는 콜러블에 전달되는 인수 값을 축소하여 축소됩니다.

**hypothesis.strategies.composite(*f*)**
  임의로 많은 다른 전략으로 만들어질 수 있는 전략을 정의합니다.

  @composite는 데코레이트된 함수의 첫 번째 매개변수로 콜러블 `draw`를 제공하며, 이를 사용해 어떤 전략에서든 동적으로 값을 뽑을 수 있습니다. 예를 들면 다음과 같습니다.

  ```python
  from hypothesis import strategies as st, given

  @st.composite
  def values(draw):
      n1 = draw(st.integers())
      n2 = draw(st.integers(min_value=n1))
      return (n1, n2)

  @given(values())
  def f(value):
      (n1, n2) = value
      assert n1 <= n2
  ```

  @composite에서는 테스트 코드와 생성 코드를 섞을 수 없습니다. 그래야 한다면 [`data()`](#hypothesis.strategies.data "hypothesis.strategies.data")를 사용하세요.

  [`@composite`](#hypothesis.strategies.composite "hypothesis.strategies.composite")로 메서드나 클래스 메서드를 데코레이트하면 `draw` 인수는 `self`나 `cls` 앞에 와야 합니다. 그래서 전략을 독립된 함수로 작성하고 [`register_type_strategy()`](#hypothesis.strategies.register_type_strategy "hypothesis.strategies.register_type_strategy")로 클래스와 연결할 것을 권장하지만, 메서드도 지원되며 `@composite` 데코레이터는 `@classmethod`나 `@staticmethod` 앞이나 뒤 어디에든 적용할 수 있습니다. 자세한 내용은 [issue #2578](https://github.com/HypothesisWorks/hypothesis/issues/2578)과 [pull request #2634](https://github.com/HypothesisWorks/hypothesis/pull/2634)를 참고하세요.

  이 전략의 예제는 각 draw 호출의 출력을 축소하여 축소됩니다.

**hypothesis.strategies.data()**
  `data.draw` 함수가 있는 객체 `data`를 제공합니다. 이 함수는 전략에서 값을 동적으로 뽑을 수 있다는 점에서 [`@composite`](#hypothesis.strategies.composite "hypothesis.strategies.composite")가 제공하는 `draw` 콜러블처럼 동작합니다. [`data()`](#hypothesis.strategies.data "hypothesis.strategies.data")는 생성 코드와 테스트 코드를 섞을 수 있으므로 [`@composite`](#hypothesis.strategies.composite "hypothesis.strategies.composite")보다 강력합니다.

  다음은 [`data()`](#hypothesis.strategies.data "hypothesis.strategies.data")를 사용해 값을 동적으로 생성하는 예제입니다.

  ```python
  from hypothesis import strategies as st, given

  @given(st.data())
  def test_values(data):
      n1 = data.draw(st.integers())
      n2 = data.draw(st.integers(min_value=n1))
      assert n1 + 1 <= n2
  ```

  테스트가 실패하면 뽑은 값이 각각 [최소 실패 테스트 케이스](../glossary.md#term-minimal-failing-test-case)와 함께 출력됩니다. 예를 들어 위 코드는 잘못되었으므로(경계 조건 오류가 있습니다) 다음과 같이 출력합니다.

  ```pycon
  Failing test case: test_values(data=data(...))
  Draw 1: 0
  Draw 2: 0
  ```

  선택적으로, 각 `data.draw()` 호출이 생성한 값을 식별하는 레이블을 제공할 수 있습니다. 이 레이블은 실패하는 테스트 케이스의 출력에서 값을 식별하는 데 사용할 수 있습니다.

  예를 들어 다음 코드는

  ```python
  @given(st.data())
  def test_draw_sequentially(data):
      x = data.draw(st.integers(), label="First number")
      y = data.draw(st.integers(min_value=x), label="Second number")
      assert x < y
  ```

  다음과 같은 출력을 냅니다.

  ```pycon
  Failing test case: test_draw_sequentially(data=data(...))
  Draw 1 (First number): 0
  Draw 2 (Second number): 0
  ```

  이 전략의 예제는 각 draw 호출의 출력을 축소하여 축소됩니다.

## 타이핑

**hypothesis.strategies.from_type(*thing*)**
  주어진 타입에 알맞은 탐색 전략을 찾습니다.

  [`from_type()`](#hypothesis.strategies.from_type "hypothesis.strategies.from_type")은 내부적으로 [`builds()`](#hypothesis.strategies.builds "hypothesis.strategies.builds")의 빠진 인수를 채우는 데 사용되며, 어떤 전략을 사용할 수 있는지 탐색하거나 타입 해석을 디버깅하기 위해 대화형으로 사용할 수도 있습니다.

  [`register_type_strategy()`](#hypothesis.strategies.register_type_strategy "hypothesis.strategies.register_type_strategy")를 사용해 사용자 정의 타입을 처리하거나 특정 전략을 전역으로 다시 정의할 수 있습니다. 예를 들어 부동소수점 수에서 NaN을 제외하거나, naive 시각 전략과 datetime 전략 대신 시간대를 인식하는 전략을 사용할 수 있습니다.

  [`from_type()`](#hypothesis.strategies.from_type "hypothesis.strategies.from_type")은 다음 순서로 전략을 찾습니다.

  1. `thing`이 기본 조회 매핑이나 사용자가 등록한 조회에 있으면 해당하는 전략을 반환합니다. 기본 조회는 가능한 경우 추가 기능까지 포함해 Hypothesis 전략이 있는 모든 타입을 다룹니다.
  2. `thing`이 [`typing`](../../python/library/typing.md#module-typing "(in Python v3.15)") 모듈의 것이면 해당하는 전략을 반환합니다(특수 로직).
  3. 병합된 조회에 `thing`의 서브타입이 하나 이상 있으면, 그 타입 가운데 조회에 있는 다른 요소의 서브타입이 아닌 것들의 전략을 합집합으로 반환합니다.
  4. 마지막으로, `thing`의 모든 필수 인수에 타입 어노테이션이 있고 추상 클래스가 아니면 [`builds()`](#hypothesis.strategies.builds "hypothesis.strategies.builds")로 해석합니다.
  5. [`추상 타입`](../../python/library/abc.md#module-abc "(in Python v3.15)")은 인스턴스화할 수 없으므로, 추상 타입은 구체적인 서브클래스의 합집합으로 취급합니다. 이 조회는 상속을 통해서는 동작하지만 [`register`](../../python/library/abc.md#abc.ABCMeta.register "(in Python v3.15)")를 통해서는 동작하지 않으므로, 여전히 [`register_type_strategy()`](#hypothesis.strategies.register_type_strategy "hypothesis.strategies.register_type_strategy")를 사용해야 할 수 있습니다.

  [`from_type()`](#hypothesis.strategies.from_type "hypothesis.strategies.from_type")을 활용해 지정한 타입에서 “~를 제외한 모든” 값을 생성하는 유용한 레시피가 있습니다. 즉 다음과 같습니다.

  ```python
  def everything_except(excluded_types):
      return (
          from_type(type)
          .flatmap(from_type)
          .filter(lambda x: not isinstance(x, excluded_types))
      )
  ```

  예를 들어 `everything_except(int)`는 [`from_type()`](#hypothesis.strategies.from_type "hypothesis.strategies.from_type")이 생성할 수 있는 것이면 무엇이든 생성하되 [`int`](../../python/builtins/functions.md#int "(in Python v3.15)")의 인스턴스를 제외하고, [`register_type_strategy()`](#hypothesis.strategies.register_type_strategy "hypothesis.strategies.register_type_strategy")로 추가된 타입의 인스턴스도 제외하는 전략을 반환합니다.

  이는 유효하지 않은 입력이 특정한 방식으로 거부되는지 확인하는 테스트를 작성할 때 유용합니다.

**hypothesis.strategies.register_type_strategy(*custom_type*, *strategy*)**
  타입에서 전략으로의 전역 조회에 항목을 추가합니다.

  이 조회는 [`builds()`](#hypothesis.strategies.builds "hypothesis.strategies.builds")와 [`@given`](api.md#hypothesis.given "hypothesis.given")에서 사용됩니다.

  `__init__`에 타입 어노테이션이 있는 클래스에는 [`builds()`](#hypothesis.strategies.builds "hypothesis.strategies.builds")가 자동으로 사용됩니다. 따라서 하나 이상의 인수를 타입에 기반한 기본값보다 더 엄격하게 정의해야 하거나 기본값이 있는 인수에 전략을 제공하고 싶은 경우에만 전략을 등록하면 됩니다.

  `strategy`는 탐색 전략이거나, 타입을 받아 전략을 반환하는 함수(제네릭 타입에 유용)일 수 있습니다. 함수는 조건에 따라 타입의 전략을 제공하지 않기 위해 [`NotImplemented`](../../python/builtins/constants.md#NotImplemented "(in Python v3.15)")를 반환할 수 있습니다(이때 타입은 가능하면 함수가 등록되지 않은 것처럼 다른 방법으로 해석됩니다).

  해석 로직이 이 경우를 올바르게 처리하지 못하므로, (`MyCollection[int]` 같은) 매개변수화된 제네릭 타입을 직접 등록할 수는 없다는 점에 유의하세요. 대신 `MyCollection`에 대한 *함수*를 등록하고 [그 함수 안에서 타입 매개변수를 검사](https://stackoverflow.com/q/48572831)할 수 있습니다.

## Hypothesis

**hypothesis.strategies.runner(*, *default=not_set*)**
  무엇이든 간에 “현재 테스트 러너”를 가져오는 전략입니다. 정확한 의미는 진입점에 따라 다르지만, 대개 그와 연관된 ‘self’ 값입니다.

  상태 기반 테스트의 규칙에서 사용하면, 이 전략은 규칙을 실행하고 있는 [`RuleBasedStateMachine`](api.md#hypothesis.stateful.RuleBasedStateMachine "hypothesis.stateful.RuleBasedStateMachine") 인스턴스를 반환합니다.

  현재 테스트 러너가 없고 기본값이 제공되면 그 기본값을 반환합니다. 기본값이 제공되지 않으면 InvalidArgument를 발생시킵니다.

  이 전략의 예제는 (하나뿐이므로) 축소되지 않습니다.

**hypothesis.strategies.shared(*base*, *, *key=None*)**
  base에서 뽑은 하나의 공유 값을 실행마다 뽑는 전략을 반환합니다. key가 같은 두 shared 인스턴스는 같은 값을 공유하며, key가 없으면 이 전략의 동일성(identity)이 사용됩니다. 즉 다음과 같습니다.

  ```python
  >>> s = integers()  # or any other strategy
  >>> x = shared(s)
  >>> y = shared(s)
  ```

  위에서 x와 y는 서로 다른 값을 (또는 우연히 같은 값을) 뽑을 수 있습니다. 다음에서는 항상 같은 값을 뽑습니다.

  ```python
  >>> x = shared(s, key="hi")
  >>> y = shared(s, key="hi")
  ```

  이 전략의 예제는 base 전략에 따라 축소됩니다.

## 기타

**hypothesis.strategies.functions(*, *like=lambda : ...*, *returns=...*, *pure=False*)**
  콜백에서 사용할 수 있는 함수를 위한 전략입니다.

  생성된 함수는 (클래스, 메서드, 함수를 포함한) 콜러블이어야 하는 `like`의 인터페이스를 흉내 냅니다. 함수의 반환값은 전략이어야 하는 `returns` 인수에서 뽑습니다. `returns`를 전달하지 않으면 반환 타입 어노테이션이 있는 경우 그로부터 전략을 추론하려고 시도하고, 없으면 [`none()`](#hypothesis.strategies.none "hypothesis.strategies.none")으로 대체합니다.

  `like`가 비동기 함수, 제너레이터 함수, 비동기 제너레이터 함수이면 생성된 함수도 같은 종류입니다. 생성된 비동기 함수를 await하면 `returns`에서 뽑은 값이 반환됩니다. 생성된 제너레이터 함수는 `returns`에서 값의 리스트를 미리 뽑은 다음 거기에서 값을 내보냅니다. 따라서 `Iterator[int]`나 `AsyncIterator[int]` 같은 반환 타입 어노테이션이 있으면 `returns=integers()`로 추론합니다. `pure=True`는 `like`가 일반 함수일 때만 지원됩니다.

  생성된 비동기 함수와 비동기 제너레이터는 Trio 방식의 체크포인트 의미 체계를 따릅니다. [anyio](https://pypi.org/project/anyio/)나 [sniffio](https://pypi.org/project/sniffio/)가 임포트되어 있으면 이를 사용해 올바른 체크포인트 방법을 찾고, 그렇지 않으면 [`asyncio`](../../python/library/asyncio.md#module-asyncio "(in Python v3.15)")로 대체합니다.

  `pure=True`이면 생성된 함수에 전달되는 모든 인수는 해시 가능해야 합니다. 동일한 인수를 전달하면 원래의 반환값이 다시 반환되며 *다시 생성되지 않으므로* 가변 값에 주의하세요.

  `pure=False`이면 생성된 함수는 인수를 검증하지 않으며, 같은 인수로 다시 호출하면 다른 값을 반환할 수 있습니다.

  생성된 함수는 그것을 만든 `@given`의 범위 안에서만 호출할 수 있습니다.

**hypothesis.strategies.slices(*size*)**
  주어진 크기까지의 인덱스를 선택하는 슬라이스를 생성합니다

  생성된 슬라이스의 시작 인덱스는 -size부터 size - 1까지, 끝 인덱스는 -size부터 size까지이며, 적절한 방향으로 이동합니다. 시작과 끝이 같을 때에만 빈 선택이 만들어집니다.

  이 전략의 예제는 0과 더 작은 값 쪽으로 축소됩니다

**hypothesis.strategies.uuids(*, *version=None*, *allow_nil=False*)**
  [`UUID`](../../python/library/uuid.md#uuid.UUID "(in Python v3.15)")를 생성하는 전략을 반환합니다.

  선택적인 version 인수를 지정하면 그 값이 [`UUID`](../../python/library/uuid.md#uuid.UUID "(in Python v3.15)")로 전달되어 그 버전의 UUID만 생성됩니다.

  `allow_nil`이 True이면 nil UUID를 훨씬 더 자주 생성합니다. 그렇지 않으면 이 전략이 반환하는 모든 값은 고유합니다. 따라서 예를 들어 `lists(uuids())`를 사용하면 결과 리스트에는 중복이 절대 포함되지 않습니다.

  이 전략의 예제에는 의미 있는 축소 순서가 없습니다.

**hypothesis.strategies.ip_addresses(*, *v=None*, *network=None*)**
  IP 주소를 생성합니다. [`IPv4Address`](../../python/library/ipaddress.md#ipaddress.IPv4Address "(in Python v3.15)")에는 `v=4`, [`IPv6Address`](../../python/library/ipaddress.md#ipaddress.IPv6Address "(in Python v3.15)")에는 `v=6`을 사용하고, 두 버전을 모두 허용하려면 지정하지 마세요.

  `network`는 [`IPv4Network`](../../python/library/ipaddress.md#ipaddress.IPv4Network "(in Python v3.15)") 또는 [`IPv6Network`](../../python/library/ipaddress.md#ipaddress.IPv6Network "(in Python v3.15)")이거나, `"127.0.0.0/24"`나 `"2001:db8::/32"`처럼 네트워크를 나타내는 문자열일 수 있습니다. 라우팅 가능한 특정 네트워크 안의 주소뿐 아니라, [IANA](https://www.iana.org/assignments/iana-ipv4-special-registry/) [레지스트리](https://www.iana.org/assignments/iana-ipv6-special-registry/)에 나열된 예약 범위의 주소를 생성하는 데에도 사용할 수 있습니다.

  `v`와 `network`를 모두 전달하면 둘은 같은 버전이어야 합니다.

**hypothesis.strategies.sampled_from(*elements*)**
  `elements`에 있는 어떤 값이든 생성하는 전략을 반환합니다.

  [`just()`](#hypothesis.strategies.just "hypothesis.strategies.just")와 마찬가지로 값이 복사되지 않으므로 가변 데이터를 사용할 때 주의해야 합니다.

  `sampled_from`은 순서 있는 컬렉션과 [`Enum`](../../python/library/enum.md#enum.Enum "(in Python v3.15)") 객체를 지원합니다. [`Flag`](../../python/library/enum.md#enum.Flag "(in Python v3.15)") 객체는 멤버의 어떤 조합이든 생성할 수 있습니다.

  이 전략의 예제는 목록의 더 앞쪽 값으로 교체하여 축소됩니다. 예를 들어 `sampled_from([10, 1])`은 1을 10으로 바꾸려고 시도하고, `sampled_from([1, 10])`은 10을 1로 바꾸려고 시도하여 축소됩니다.

  빈 시퀀스에서 표집하는 것은 오류입니다. [`nothing()`](#hypothesis.strategies.nothing "hypothesis.strategies.nothing")을 반환하면 복합 전략의 일부가 조용히 빠지기 너무 쉽기 때문입니다. 그 동작이 필요하면 `sampled_from(seq) if seq else nothing()`을 사용하세요.

**hypothesis.strategies.permutations(*values*)**
  순서 있는 컬렉션 `values`의 순열을 반환하는 전략을 반환합니다.

  이 전략의 예제는 값의 원래 순서에 더 가까워지려고 시도하여 축소됩니다.

## 관련 항목

**class hypothesis.strategies.DrawFn**
  이 타입은 [`@composite`](#hypothesis.strategies.composite "hypothesis.strategies.composite")로 데코레이트된 함수의 타입 힌트를 작성할 수 있게 하려고만 존재합니다.

  ```python
  def draw(strategy: SearchStrategy[Ex], label: object = None) -> Ex: ...

  @composite
  def list_and_index(draw: DrawFn) -> tuple[int, str]:
      i = draw(integers())  # type of `i` inferred as 'int'
      s = draw(text())  # type of `s` inferred as 'str'
      return i, s
  ```

**class hypothesis.strategies.DataObject**
  이 타입은 [`data()`](#hypothesis.strategies.data "hypothesis.strategies.data") 전략을 사용하는 테스트의 타입 힌트를 작성할 수 있게 하려고만 존재합니다. 직접 사용하지 마세요!

  **draw(*strategy*, *label=None*)**
    [`DrawFn`](#hypothesis.strategies.DrawFn "hypothesis.strategies.DrawFn")과 비슷합니다.

**class hypothesis.strategies.SearchStrategy**
  `SearchStrategy`는 Hypothesis에 해당 종류의 입력을 생성하는 방법을 알려 줍니다.

  이 클래스는 타입 어노테이션에서 사용하기 위해서만 공개 API에 포함됩니다. 예를 들어 `builds(Foo, ...)`를 반환하는 함수에 `-> SearchStrategy[Foo]`라고 작성할 수 있습니다. 이 클래스를 상속하거나 직접 인스턴스화하지 마세요.

  **example()**
    이 전략이 생성하는 종류의 값을 하나 예로 제공합니다.

    이 메서드는 REPL에서 사용하도록 설계되었으며, [`@given`](api.md#hypothesis.given "hypothesis.given")이나 전략 정의 안에서 호출하면 오류가 발생합니다. 본격적인 용도에는 [`@composite`](#hypothesis.strategies.composite "hypothesis.strategies.composite")나 [`data()`](#hypothesis.strategies.data "hypothesis.strategies.data")를 참고하세요.

  **filter(*condition*)**
    이 전략의 값 가운데 제공된 조건을 만족하는 값을 생성하는 새로운 전략을 반환합니다.

    조건이 만족하기 너무 어려우면 테스트가 Unsatisfiable 예외로 실패할 수 있다는 점에 유의하세요. 필터링 로직의 기본적인 형태는 다음과 비슷합니다.

    ```python
    @st.composite
    def filter_like(draw, strategy, condition):
        for _ in range(3):
            value = draw(strategy)
            if condition(value):
                return value
        assume(False)
    ```

  **map(*pack*)**
    이 전략에서 값을 생성한 다음 `pack(value)`를 반환하는 새로운 전략을 반환합니다. 예를 들어 `integers().map(str)`은 `str(5)` == `"5"`를 생성할 수 있습니다.

  **flatmap(*expand*)**
    [`@composite`](#hypothesis.strategies.composite "hypothesis.strategies.composite")의 특수한 경우를 위한 옛 문법입니다.

    ```python
    @st.composite
    def flatmap_like(draw, base_strategy, expand):
        value = draw(base_strategy)
        new_strategy = expand(value)
        return draw(new_strategy)
    ```

    대체로 [`@composite`](#hypothesis.strategies.composite "hypothesis.strategies.composite")의 더 나은 가독성이 장황함보다 이점이 크지만, 단순한 경우나 `from_type(type).flatmap(from_type)`(“타입을 고르고, 그 타입의 아무 인스턴스에 대한 전략을 얻은 다음, 그중 하나를 생성”) 같은 레시피에는 몇 가지 예외가 있습니다.

## NumPy

Hypothesis는 [NumPy](https://numpy.org/) 테스트를 위한 여러 전략을 제공하며, `hypothesis[numpy]` [추가 기능](../extras.md)으로 사용할 수 있습니다. 이 전략들은 `hypothesis.extra.numpy` 패키지에 있습니다.

그 중심은 [`arrays()`](#hypothesis.extra.numpy.arrays "hypothesis.extra.numpy.arrays") 전략입니다. 지정할 수 있거나 전략을 제공할 수 있는 어떤 dtype, 형상, 내용으로든 배열을 생성합니다. 이를 최대한 유용하게 하기 위해 배열 형상을 생성하는 전략과 모든 종류의 고정 크기 dtype 또는 복합 dtype을 생성하는 전략을 제공합니다.

**hypothesis.extra.numpy.array_dtypes(**

  *subtype_strategy=scalar_dtypes()*,

  ***,

  *min_size=1*,

  *max_size=5*,

  *allow_subarrays=False*,

)
  주어진 서브타입 전략에서 멤버를 뽑아 배열 (복합) dtype을 생성하는 전략을 반환합니다.

**hypothesis.extra.numpy.array_shapes(**

  ***,

  *min_dims=1*,

  *max_dims=None*,

  *min_side=1*,

  *max_side=None*,

)
  배열 형상(1 이상인 int의 튜플)을 위한 전략을 반환합니다.

  - `min_dims`는 생성된 형상이 가질 수 있는 가장 작은 길이입니다.
  - `max_dims`는 생성된 형상이 가질 수 있는 가장 큰 길이이며, 기본값은 `min_dims + 2`입니다.
  - `min_side`는 한 차원이 가질 수 있는 가장 작은 크기입니다.
  - `max_side`는 한 차원이 가질 수 있는 가장 큰 크기이며, 기본값은 `min_side + 5`입니다.

**hypothesis.extra.numpy.arrays(**

  *dtype*,

  *shape*,

  ***,

  *elements=None*,

  *fill=None*,

  *unique=False*,

)
  [`numpy:numpy.ndarray`](https://numpy.org/doc/stable/reference/generated/numpy.ndarray.html)를 생성하는 전략을 반환합니다.

  - `dtype`은 [`dtype`](https://numpy.org/doc/stable/reference/generated/numpy.dtype.html)의 유효한 입력([`dtype`](https://numpy.org/doc/stable/reference/generated/numpy.dtype.html) 객체 포함)이거나 그런 값을 생성하는 전략일 수 있습니다.
  - `shape`은 0 이상인 정수, 그런 정수의 튜플, 또는 그런 값을 생성하는 전략일 수 있습니다.
  - `elements`는 배열에 넣을 값을 생성하는 전략입니다. None이면 dtype에 따라 알맞은 값을 추론하며, 이때 (부동소수점의 NaN을 포함해) 어떤 합법적인 값이든 나올 수 있습니다. 매핑이면 `from_dtype()`에 `**kwargs`로 전달됩니다.
  - `fill`은 배열의 단일 배경값을 생성하는 데 사용할 수 있는 전략입니다. None이면 다른 인수에 따라 알맞은 기본값을 추론합니다. [`nothing()`](#hypothesis.strategies.nothing "hypothesis.strategies.nothing")으로 설정하면 채우기 동작이 완전히 비활성화되고 모든 요소가 독립적으로 생성됩니다.
  - `unique`는 배열의 요소가 모두 서로 달라야 하는지 지정합니다. 이 경우에도 여러 NaN 값은 허용될 수 있다는 점에 유의하세요. fill도 설정했다면 fill이 반환할 수 있는 유효한 값은 NaN 값([`numpy:numpy.isnan`](https://numpy.org/doc/stable/reference/generated/numpy.isnan.html)이 True를 반환하는 모든 것. 예를 들어 복소수에서는 `nan+1j`도 유효한 채우기 값입니다)뿐입니다. `unique`를 `True`로 설정하면 생성되는 값은 해시 가능해야 합니다.

  지정한 `dtype`과 `shape`의 배열은 예를 들어 다음과 같이 생성됩니다.

  ```pycon
  >>> import numpy as np
  >>> arrays(np.int8, (2, 3)).example()
  array([[-8,  6,  3],
         [-6,  4,  6]], dtype=int8)
  >>> arrays(np.float, 3, elements=st.floats(0, 1)).example()
  array([ 0.88974794,  0.77387938,  0.1977879 ])
  ```

  배열 값은 두 부분으로 생성됩니다.

  1. 배열 좌표의 일부는 elements 전략(또는 추론된 형태)에서 뽑은 값으로 채워집니다.
  2. 이전 단계에서 값이 할당되지 않은 좌표가 있으면, `fill` 전략에서 값 하나를 뽑아 남은 모든 자리에 할당합니다.

  [`fill=nothing()`](#hypothesis.strategies.nothing "hypothesis.strategies.nothing")으로 설정하면 이 동작을 비활성화하고 모든 요소의 값을 뽑을 수 있습니다.

  `fill=None`이면 올바른 동작을 자동으로 추론하려고 시도합니다. `unique`가 `True`이면 기본적으로 채우기가 일어나지 않습니다. 그렇지 않고 elements의 값을 여러 좌표에서 재사용해도 안전해 보이면(추론된 모든 전략과 대부분의 내장 전략은 그렇지만, 가변 값이나 flatmap, map, composite 등으로 만든 전략은 그렇지 않습니다) elements 전략을 fill로 사용합니다. 그 밖의 경우에는 기본적으로 fill이 없습니다.

  fill이 있으면 Hypothesis가 품질 좋은 예제를 만드는 데 도움이 되지만, 주로 중요한 때는 생성된 배열이 클 때입니다. Hypothesis는 기본적으로 작은 예제를 테스트하는 데 맞춰 설계되었습니다. 요소가 수백 개 이상인 배열이 있다면 테스트가 적당한 시간 안에 실행되도록 하는 데 채우기 값이 꼭 필요합니다.

**hypothesis.extra.numpy.basic_indices(**

  *shape*,

  ***,

  *min_dims=0*,

  *max_dims=None*,

  *allow_newaxis=False*,

  *allow_ellipsis=True*,

)
  크기가 0인 차원을 포함할 수 있는, 지정한 형상을 가진 배열의 [기본 인덱스](https://numpy.org/doc/stable/reference/routines.indexing.html)를 위한 전략을 반환합니다.

  정수, [`slice`](../../python/builtins/functions.md#slice "(in Python v3.15)") 객체, `...`(`Ellipsis`), `None`을 섞어 담은 튜플을 생성합니다. 길이가 1인 튜플을 생성할 때는 대신 첫 번째 축을 인덱싱하는 요소를 반환할 수 있습니다. 예를 들어 `(5,)` 대신 `5`를 반환합니다.

  - `shape`은 인덱싱할 배열의 형상으로, 양의 정수의 튜플입니다. 튜플이 유효한 인덱스가 되려면 적어도 2차원이어야 합니다. 1차원 배열에는 대신 [`slices()`](#hypothesis.strategies.slices "hypothesis.strategies.slices")를 사용하세요.
  - `min_dims`는 생성된 인덱스를 사용해 얻는 배열의 최소 차원 수입니다. `min_dims == 0`이면 스칼라와 0차원 배열이 모두 허용됩니다.
  - `max_dims`는 결과 배열의 최대 차원 수이며, 기본값은 `len(shape) if not allow_newaxis else max(len(shape), min_dims) + 2`입니다.
  - `allow_newaxis`는 인덱스에 `None`을 허용할지 지정합니다.
  - `allow_ellipsis`는 인덱스에 `...`를 허용할지 지정합니다.

**hypothesis.extra.numpy.boolean_dtypes()**
  불리언 dtype을 위한 전략을 반환합니다.

**hypothesis.extra.numpy.broadcastable_shapes(**

  *shape*,

  ***,

  *min_dims=0*,

  *max_dims=None*,

  *min_side=1*,

  *max_side=None*,

)
  제공된 형상과 브로드캐스팅 호환되는 형상을 위한 전략을 반환합니다.

  이 전략의 예제는 길이가 `min_dims`인 형상 쪽으로 축소됩니다. 정렬된 차원의 크기는 크기 `1` 쪽으로 축소됩니다. 정렬되지 않은 차원의 크기는 `min_side` 쪽으로 축소됩니다.

  - `shape`은 정수의 튜플입니다.
  - `min_dims`는 생성된 형상이 가질 수 있는 가장 작은 길이입니다.
  - `max_dims`는 생성된 형상이 가질 수 있는 가장 큰 길이이며, 기본값은 `max(len(shape), min_dims) + 2`입니다.
  - `min_side`는 정렬되지 않은 차원이 가질 수 있는 가장 작은 크기입니다.
  - `max_side`는 정렬되지 않은 차원이 가질 수 있는 가장 큰 크기이며, 기본값은 정렬된 차원 중 가장 큰 것의 크기에 2를 더한 값입니다.

  다음은 이 전략에서 뽑은 몇 가지 예제입니다.

  ```pycon
  >>> [broadcastable_shapes(shape=(2, 3)).example() for i in range(5)]
  [(1, 3), (), (2, 3), (2, 1), (4, 1, 3), (3, )]
  ```

**hypothesis.extra.numpy.byte_string_dtypes(*, *endianness='?'*, *min_len=1*, *max_len=16*)**
  다양한 길이와 바이트 순서의 바이트 문자열 dtype을 생성하는 전략을 반환합니다.

  Hypothesis의 문자열 전략은 빈 문자열을 생성할 수 있지만, 길이가 0인 문자열 dtype은 크기가 아직 정해지지 않았음을 나타내므로 문자열 dtype의 최소 길이는 1입니다.

**hypothesis.extra.numpy.complex_number_dtypes(*, *endianness='?'*, *sizes=(64, 128)*)**
  복소수 dtype을 위한 전략을 반환합니다.

  sizes는 부동소수점 수 두 개로 이루어진 복소수의 총 크기(비트)입니다. 복소 half(16비트 실수부)는 numpy가 지원하지 않으므로 이 전략은 생성하지 않습니다.

**hypothesis.extra.numpy.datetime64_dtypes(**

  ***,

  *max_period='Y'*,

  *min_period='ns'*,

  *endianness='?'*,

)
  연도부터 아토초까지 다양한 정밀도의 datetime64 dtype을 위한 전략을 반환합니다.

**hypothesis.extra.numpy.floating_dtypes(*, *endianness='?'*, *sizes=(16, 32, 64)*)**
  부동소수점 dtype을 위한 전략을 반환합니다.

  sizes는 부동소수점 수의 크기(비트)입니다. 일부 컴퓨터는 96비트나 128비트 부동소수점 수를 지원하지만 기본적으로는 생성하지 않습니다.

  더 큰 부동소수점 수(96비트와 128비트 실수부)는 모든 플랫폼에서 지원되는 것이 아니므로 기본적으로 비활성화되어 있습니다. 이 dtype을 생성하려면 sizes 인수에 이 값을 포함하세요.

**hypothesis.extra.numpy.from_dtype(**

  *dtype*,

  ***,

  *alphabet=None*,

  *min_size=0*,

  *max_size=None*,

  *min_value=None*,

  *max_value=None*,

  *allow_nan=None*,

  *allow_infinity=None*,

  *allow_subnormal=None*,

  *exclude_min=None*,

  *exclude_max=None*,

  *min_magnitude=0*,

  *max_magnitude=None*,

)
  주어진 dtype의 어떤 값이든 생성할 수 있는 전략을 만듭니다.

  호환되는 매개변수는 추론된 전략 함수로 전달되고, 해당하지 않는 매개변수는 무시됩니다. 예를 들어 최솟값과 최댓값을 지정하거나, 문자열의 길이나 내용을 제어하거나, 유한하지 않은 수를 제외할 수 있습니다. 이는 다양한 숫자 dtype을 허용하는 [`arrays()`](#hypothesis.extra.numpy.arrays "hypothesis.extra.numpy.arrays")에서 kwargs를 전달할 때 특히 유용합니다. `width`나 표현 가능한 범위를 매끄럽게 처리해 주기 때문입니다.

**hypothesis.extra.numpy.integer_array_indices(**

  *shape*,

  ***,

  *result_shape=array_shapes()*,

  *dtype=dtype('int64')*,

)
  형상이 `result_shape`에서 뽑힌 배열이 주어졌을 때, 형상이 `shape`인 배열을 인덱싱하는 데 사용할 정수 배열 튜플의 탐색 전략을 반환합니다.

  이 전략의 예제는 다음 인덱스 배열 튜플 쪽으로 축소됩니다:

  ```python
  len(shape) * (np.zeros(drawn_result_shape, dtype), )
  ```

  - `shape` 인덱스를 생성할 배열의 형상을 나타내는 정수의 튜플입니다.
  - `result_shape` 결과 인덱스 배열의 형상을 기술하는 정수 튜플을 생성하는 전략입니다. 기본값은 [`array_shapes()`](#hypothesis.extra.numpy.array_shapes "hypothesis.extra.numpy.array_shapes")입니다. 이 전략에서 뽑은 형상은, `integer_array_indices`의 해당 예제를 인덱스로 사용했을 때 만들어지는 배열의 형상을 결정합니다.
  - `dtype` 생성되는 인덱스 배열의 정수 데이터 타입입니다. 부호 있는 정수 타입을 지정하면 음의 정수 인덱스가 생성될 수 있습니다.

  정수 배열의 튜플로 배열을 인덱싱하면 멤버에 임의의 순서로 접근해 임의의 형상을 가진 배열을 만들 수 있다는 점을 떠올려 보세요. 예를 들면 다음과 같습니다.

  ```pycon
  >>> from numpy import array
  >>> x = array([-0, -1, -2, -3, -4])
  >>> ind = (array([[4, 0], [0, 1]]),)  # a tuple containing a 2D integer-array
  >>> x[ind]  # the resulting array is commensurate with the indexing array(s)
  array([[-4,  0],
         [0, -1]])
  ```

  이 전략은 NumPy 용어로 ‘고급 인덱싱’이라고 하는 것의 모든 변형을 다루지는 않는다는 점에 유의하세요. 기본 인덱스와 고급 인덱스의 조합은 너무 복잡해 표준 전략으로 유용하게 정의할 수 없으므로, 애플리케이션별 전략은 사용자에게 맡깁니다. 고급 불리언 인덱싱은 `arrays(shape=..., dtype=bool)`로 정의할 수 있으며, 마찬가지로 사용자에게 맡깁니다.

**hypothesis.extra.numpy.integer_dtypes(*, *endianness='?'*, *sizes=(8, 16, 32, 64)*)**
  부호 있는 정수 dtype을 위한 전략을 반환합니다.

  endianness와 sizes는 [`unsigned_integer_dtypes()`](#hypothesis.extra.numpy.unsigned_integer_dtypes "hypothesis.extra.numpy.unsigned_integer_dtypes")와 같은 방식으로 처리됩니다.

**hypothesis.extra.numpy.mutually_broadcastable_shapes(**

  ***,

  *num_shapes=not_set*,

  *signature=not_set*,

  *base_shape=()*,

  *min_dims=0*,

  *max_dims=None*,

  *min_side=1*,

  *max_side=None*,

)
  서로 간에도, 제공된 기준 형상과도 상호 브로드캐스팅할 수 있는 형상을 지정한 개수 N만큼 만드는 전략을 반환합니다.

  - `num_shapes`는 생성할, 상호 브로드캐스팅 호환되는 형상의 개수입니다.
  - `base_shape`은 생성된 모든 형상이 브로드캐스팅할 수 있는 기준 형상입니다. 기본 형상은 비어 있으며, 이는 스칼라에 해당하므로 브로드캐스팅을 전혀 제약하지 않습니다.
  - `min_dims`는 생성된 형상이 가질 수 있는 가장 작은 길이입니다.
  - `max_dims`는 생성된 형상이 가질 수 있는 가장 큰 길이이며, 기본값은 `max(len(shape), min_dims) + 2`입니다.
  - `min_side`는 정렬되지 않은 차원이 가질 수 있는 가장 작은 크기입니다.
  - `max_side`는 정렬되지 않은 차원이 가질 수 있는 가장 큰 크기이며, 기본값은 정렬된 차원 중 가장 큰 것의 크기에 2를 더한 값입니다.

  이 전략은 다음을 담은 [`typing.NamedTuple`](../../python/library/typing.md#typing.NamedTuple "(in Python v3.15)")을 생성합니다.

  - 생성된 N개 형상의 튜플인 `input_shapes`.
  - N개의 형상을 기준 형상과 브로드캐스팅하여 만들어진 결과 형상인 `result_shape`.

  다음은 이 전략에서 뽑은 몇 가지 예제입니다.

  ```pycon
  >>> # Draw three shapes where each shape is broadcast-compatible with (2, 3)
  ... strat = mutually_broadcastable_shapes(num_shapes=3, base_shape=(2, 3))
  >>> for _ in range(5):
  ...     print(strat.example())
  BroadcastableShapes(input_shapes=((4, 1, 3), (4, 2, 3), ()), result_shape=(4, 2, 3))
  BroadcastableShapes(input_shapes=((3,), (1, 3), (2, 3)), result_shape=(2, 3))
  BroadcastableShapes(input_shapes=((), (), ()), result_shape=())
  BroadcastableShapes(input_shapes=((3,), (), (3,)), result_shape=(3,))
  BroadcastableShapes(input_shapes=((1, 2, 3), (3,), ()), result_shape=(1, 2, 3))

  **Use with Generalised Universal Function signatures**

  A :doc:`universal function <numpy:reference/ufuncs>` (or ufunc for short) is a function
  that operates on ndarrays in an element-by-element fashion, supporting array
  broadcasting, type casting, and several other standard features.
  A :doc:`generalised ufunc <numpy:reference/c-api/generalized-ufuncs>` operates on
  sub-arrays rather than elements, based on the "signature" of the function.
  Compare e.g. :obj:`numpy.add() <numpy:numpy.add>` (ufunc) to
  :obj:`numpy.matmul() <numpy:numpy.matmul>` (gufunc).

  To generate shapes for a gufunc, you can pass the ``signature`` argument instead of
  ``num_shapes``.  This must be a gufunc signature string; which you can write by
  hand or access as e.g. ``np.matmul.signature`` on generalised ufuncs.

  In this case, the ``side`` arguments are applied to the 'core dimensions' as well,
  ignoring any frozen dimensions.  ``base_shape``  and the ``dims`` arguments are
  applied to the 'loop dimensions', and if necessary, the dimensionality of each
  shape is silently capped to respect the 32-dimension limit.

  The generated ``result_shape`` is the real result shape of applying the gufunc
  to arrays of the generated ``input_shapes``, even where this is different to
  broadcasting the loop dimensions.

  gufunc-compatible shapes shrink their loop dimensions as above, towards omitting
  optional core dimensions, and smaller-size core dimensions.

  .. code-block:: pycon

      >>> # np.matmul.signature == "(m?,n),(n,p?)->(m?,p?)"
      >>> for _ in range(3):
      ...     mutually_broadcastable_shapes(signature=np.matmul.signature).example()
      BroadcastableShapes(input_shapes=((2,), (2,)), result_shape=())
      BroadcastableShapes(input_shapes=((3, 4, 2), (1, 2)), result_shape=(3, 4))
      BroadcastableShapes(input_shapes=((4, 2), (1, 2, 3)), result_shape=(4, 3))
  ```

**hypothesis.extra.numpy.nested_dtypes(**

  *subtype_strategy=scalar_dtypes()*,

  ***,

  *max_leaves=10*,

  *max_itemsize=None*,

)
  가장 일반적인 dtype 전략을 반환합니다.

  이 전략에서 뽑은 요소는 (subtype_strategy에서 온) 단순한 것이거나, `allow_subarrays=True`인 [`array_dtypes()`](#hypothesis.extra.numpy.array_dtypes "hypothesis.extra.numpy.array_dtypes")에서 뽑은 여러 값일 수 있습니다. 배열 dtype의 서브 dtype은 max_leaves 인수의 제한 안에서 어떤 깊이로든 중첩될 수 있습니다.

**hypothesis.extra.numpy.scalar_dtypes()**
  가변 길이가 아닌 모든 스칼라 dtype을 반환할 수 있는 전략을 반환합니다.

**hypothesis.extra.numpy.timedelta64_dtypes(**

  ***,

  *max_period='Y'*,

  *min_period='ns'*,

  *endianness='?'*,

)
  연도부터 아토초까지 다양한 정밀도의 timedelta64 dtype을 위한 전략을 반환합니다.

**hypothesis.extra.numpy.unicode_string_dtypes(**

  ***,

  *endianness='?'*,

  *min_len=1*,

  *max_len=16*,

)
  다양한 길이와 바이트 순서의 유니코드 문자열 dtype을 생성하는 전략을 반환합니다.

  Hypothesis의 문자열 전략은 빈 문자열을 생성할 수 있지만, 길이가 0인 문자열 dtype은 크기가 아직 정해지지 않았음을 나타내므로 문자열 dtype의 최소 길이는 1입니다.

**hypothesis.extra.numpy.unsigned_integer_dtypes(**

  ***,

  *endianness='?'*,

  *sizes=(8, 16, 32, 64)*,

)
  부호 없는 정수 dtype을 위한 전략을 반환합니다.

  endianness는 리틀 엔디언이면 `<`, 빅 엔디언이면 `>`, 네이티브 바이트 순서이면 `=`, 어느 바이트 순서든 허용하려면 `?`일 수 있습니다. 이 인수는 1바이트보다 큰 dtype에만 적용됩니다.

  sizes는 비트 단위 정수 크기의 컬렉션이어야 합니다. 기본값 (8, 16, 32, 64)는 모든 크기 범위를 포함합니다.

**hypothesis.extra.numpy.valid_tuple_axes(*ndim*, *, *min_size=0*, *max_size=None*)**
  > 지정한 차원 수의 배열이 주어졌을 때, numpy 순차 함수(예: [`numpy:numpy.sum()`](https://numpy.org/doc/stable/reference/generated/numpy.sum.html))의 `axis` 인수로 허용되는 튜플 값을 생성하는 전략을 반환합니다.

  모든 튜플의 길이는 `min_size` 이상, `max_size` 이하입니다. `max_size`의 기본값은 `ndim`입니다.

  이 전략의 예제는 빈 튜플 쪽으로 축소되며, 빈 튜플은 대부분의 순차 함수를 아무 동작도 하지 않게 만듭니다.

  다음은 이 전략에서 뽑은 몇 가지 예제입니다.

  ```pycon
  >>> [valid_tuple_axes(3).example() for i in range(4)]
  [(-3, 1), (0, 1, -1), (0, 2), (0, -2, 2)]
  ```

  `valid_tuple_axes`를 다른 전략과 결합하면 모든 종류의 유효한 축 객체, 즉 정수, 튜플, `None`을 생성할 수 있습니다.

  ```python
  any_axis_strategy = none() | integers(-ndim, ndim - 1) | valid_tuple_axes(ndim)
  ```

## pandas

Hypothesis는 pandas의 핵심 데이터 타입 여러 가지, 즉 [`pandas.Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html), [`pandas.Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html), [`pandas.DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html)을 위한 전략을 제공합니다.

pandas 모듈이 취하는 일반적인 접근 방식은, 인덱스를 생성하는 전략이 여러 개 있고 그 밖의 모든 전략은 담을 항목의 개수를 인덱스 전략에서 가져오는 것입니다(적절한 기본값이 있습니다). 따라서 예를 들어 Series는 [`numpy.dtype`](https://numpy.org/doc/stable/reference/generated/numpy.dtype.html)을 지정하여 (그리고/또는 요소를 생성하는 전략을 지정하여) 지정합니다.

**class hypothesis.extra.pandas.column(**

  *name=None*,

  *elements=None*,

  *dtype=None*,

  *fill=None*,

  *unique=False*,

)
  DataFrame의 열을 기술하는 데이터 객체입니다.

  인수:

  - name: 열 이름이며, None이면 기본값으로 열의 위치를 사용합니다. 해시 가능해야 하지만, 그 외에는 pandas가 열 이름으로 지원하는 어떤 값이든 될 수 있습니다.
  - elements: 이 열의 값을 생성하는 전략이며, None이면 dtype에서 추론합니다.
  - dtype: 열의 dtype이며, None이면 요소 전략에서 추론합니다. dtype과 elements 중 적어도 하나는 제공해야 합니다.
  - fill: 열 요소의 기본값입니다. 전체 설명은 [`arrays()`](#hypothesis.extra.numpy.arrays "hypothesis.extra.numpy.arrays")를 참고하세요.
  - unique: 이 열의 모든 값이 서로 달라야 하는지 여부입니다.

**hypothesis.extra.pandas.columns(**

  *names_or_number*,

  ***,

  *dtype=None*,

  *elements=None*,

  *fill=None*,

  *unique=False*,

)
  전반적인 형태가 같은 [`column`](#hypothesis.extra.pandas.column "hypothesis.extra.pandas.column") 객체의 리스트를 만드는 편의 함수입니다.

  names_or_number 인수는 값의 시퀀스이거나 숫자입니다. 시퀀스이면 그 요소가 개별 열 객체의 이름으로 사용되고, 숫자이면 그 개수만큼 이름 없는 열이 만들어집니다. 그 밖의 모든 인수는 열을 만드는 데 그대로 전달됩니다.

**hypothesis.extra.pandas.data_frames(*columns=None*, *, *rows=None*, *index=None*)**
  [`pandas.DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html)을 생성하는 전략을 제공합니다.

  인수:

  - columns: 생성할 DataFrame의 형태를 기술하는 [`column`](#hypothesis.extra.pandas.column "hypothesis.extra.pandas.column") 객체의 이터러블입니다.
  - rows: 행 객체를 생성하는 전략입니다. 열 이름을 값에 매핑하는 딕셔너리나, 열 위치를 그 위치의 값에 매핑하는 시퀀스를 생성해야 합니다([`pandas.DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html) 생성자와 달리 여기서는 단일 값이 허용되지 않는다는 점에 유의하세요. 예를 들어 정수를 전달하면 열이 하나뿐이더라도 오류입니다).

    rows와 columns 중 적어도 하나는 제공해야 합니다. 둘 다 제공하면 생성된 행을 열에 대해 검증하고, 일치하지 않으면 오류를 발생시킵니다.

    rows를 사용할 때의 주의 사항:

    - 일반적으로 rows보다 columns를 선호해야 하며, columns 인터페이스가 필요한 것을 기술하기에 충분히 유연하지 않을 때만 rows를 사용해야 합니다. 그래야 성능과 예제 품질이 더 좋습니다.
    - columns 없이 rows를 제공하면 결과 DataFrame의 형태와 dtype이 달라질 수 있습니다. 예를 들어 행 항목에서 한 열의 값에 int와 float가 섞여 있으면, 그 열은 때로는 정수 dtype이고 때로는 부동소수점입니다.
  - index: None이 아니면 결과 DataFrame의 인덱스를 생성하는 전략입니다. [`pandas.Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html) 객체나 임의의 값 시퀀스(Index 생성자에 전달됩니다)를 생성할 수 있습니다.

    이 인수의 값을 만드는 데는 아마 [`indexes()`](#hypothesis.extra.pandas.indexes "hypothesis.extra.pandas.indexes")나 [`range_indexes()`](#hypothesis.extra.pandas.range_indexes "hypothesis.extra.pandas.range_indexes") 함수를 사용하는 것이 가장 편리할 것입니다.

  사용법:

  예상되는 사용 방식은 다음과 같이 [`column`](#hypothesis.extra.pandas.column "hypothesis.extra.pandas.column")과 [`columns()`](#hypothesis.extra.pandas.columns "hypothesis.extra.pandas.columns")를 사용해 원하는 DataFrame의 고정된 형태를 지정하는 것입니다. 예를 들어 다음은 열이 두 개인 데이터 프레임을 만듭니다.

  ```pycon
  >>> from hypothesis.extra.pandas import column, data_frames
  >>> data_frames([
  ... column('A', dtype=int), column('B', dtype=float)]).example()
              A              B
  0  2021915903  1.793898e+232
  1  1146643993            inf
  2 -2096165693   1.000000e+07
  ```

  서로 다른 열의 값이 어떤 방식으로든 상호작용하기를 원하면 rows 인수를 사용할 수 있습니다. 예를 들어 다음은 첫 번째 열의 값이 항상 두 번째 열의 값 이하인, 열이 두 개인 DataFrame을 만듭니다.

  ```pycon
  >>> from hypothesis.extra.pandas import column, data_frames
  >>> import hypothesis.strategies as st
  >>> data_frames(
  ...     rows=st.tuples(st.floats(allow_nan=False),
  ...                    st.floats(allow_nan=False)).map(sorted)
  ... ).example()
                 0             1
  0  -3.402823e+38  9.007199e+15
  1 -1.562796e-298  5.000000e-01
  ```

  둘을 결합할 수도 있습니다.

  ```pycon
  >>> from hypothesis.extra.pandas import columns, data_frames
  >>> import hypothesis.strategies as st
  >>> data_frames(
  ...     columns=columns(["lo", "hi"], dtype=float),
  ...     rows=st.tuples(st.floats(allow_nan=False),
  ...                    st.floats(allow_nan=False)).map(sorted)
  ... ).example()
           lo            hi
  0   9.314723e-49  4.353037e+45
  1  -9.999900e-01  1.000000e+07
  2 -2.152861e+134 -1.069317e-73
  ```

  (열의 dtype은 여전히 지정해야 하며 rows에서 추론되지 않는다는 점에 유의하세요. 이 제한은 앞으로 없어질 수 있습니다.)

  rows와 columns를 결합하면 다음과 같이 동작합니다.

  - 열 이름과 dtype이 사용됩니다.
  - 열이 고유해야 하면 이를 강제합니다.
  - 생성된 행에 빠진 값은 열의 fill을 사용해 제공됩니다.
  - 열 지정에 없는 값이 행에 있으면(딕셔너리를 전달하는 경우 해당하는 열 이름이 없는 키가 있을 때, 시퀀스를 전달하는 경우 항목이 너무 많을 때) InvalidArgument가 발생합니다.

**hypothesis.extra.pandas.indexes(**

  ***,

  *elements=None*,

  *dtype=None*,

  *min_size=0*,

  *max_size=None*,

  *unique=True*,

  *name=none()*,

)
  [`pandas.Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html)를 생성하는 전략을 제공합니다.

  인수:

  - elements는 인덱스의 개별 값을 생성하는 데 사용할 전략입니다. None이면 dtype에서 추론합니다. 참고: elements 전략이 튜플을 만들더라도, 생성되는 값은 MultiIndex가 아니라 요소가 튜플인 일반 인덱스입니다.
  - dtype은 결과 인덱스의 dtype입니다. None이면 elements 전략에서 추론합니다. dtype과 elements 중 적어도 하나는 제공해야 합니다.
  - min_size는 인덱스 요소의 최소 개수입니다.
  - max_size는 인덱스 요소의 최대 개수입니다. None이면 기본값으로 적당히 작은 크기를 사용합니다. 더 큰 인덱스를 원하면 max_size를 명시적으로 전달해야 합니다.
  - unique는 결과 인덱스의 모든 요소가 서로 달라야 하는지 지정합니다.
  - name은 문자열이나 `None`을 생성하는 전략으로, [`pandas.Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html) 생성자에 전달됩니다.

**hypothesis.extra.pandas.range_indexes(*min_size=0*, *max_size=None*, *name=none()*)**
  어떤 n에 대해 값이 0, 1, …, n인 [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html)를 생성하는 전략을 제공합니다.

  인수:

  - min_size는 인덱스가 가질 수 있는 가장 작은 요소 개수입니다.
  - max_size는 인덱스가 가질 수 있는 가장 큰 요소 개수입니다. None이면 min_size에 기반한 적당한 값을 기본값으로 사용합니다.
  - name은 인덱스의 이름입니다. st.none()이면 인덱스에 이름이 없습니다.

**hypothesis.extra.pandas.series(**

  ***,

  *elements=None*,

  *dtype=None*,

  *index=None*,

  *fill=None*,

  *unique=False*,

  *name=none()*,

)
  [`pandas.Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html)를 생성하는 전략을 제공합니다.

  인수:

  - elements: 시리즈의 개별 값을 생성하는 데 사용할 전략입니다. None이면 dtype에서 알맞은 기본값을 추론하려고 시도합니다.
  - dtype: 결과 시리즈의 dtype이며, [`numpy.dtype`](https://numpy.org/doc/stable/reference/generated/numpy.dtype.html)에 전달할 수 있는 어떤 값이든 될 수 있습니다. None이면 요소 값의 타입에서 dtype을 추론하는 pandas의 표준 동작을 사용합니다. elements 전략에서 나오는 값의 타입이 달라지면 결과 시리즈의 dtype도 달라진다는 점에 유의하세요.

    pandas >= 2.1에서는 시간대를 인식하는 [`DatetimeTZDtype`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeTZDtype.html)(예: `"datetime64[ns, UTC]"`)도 전달할 수 있으며, 이 경우 시리즈의 모든 값이 그 하나의 시간대를 공유합니다. UTC와 그 밖의 고정 오프셋 시간대에서는 생성되는 값이 dtype의 해상도로 표현할 수 있는 전체 범위를 포함하며(더 거친 단위에서는 `datetime64[ns]`보다 훨씬 넓습니다), UTC 오프셋이 시간에 따라 달라지는 시간대는 1~9999년으로 제한됩니다. `NaT`를 제외하는 elements 전략을 전달하지 않는 한 값에는 `NaT`가 포함됩니다.
  - index: None이 아니면 결과 Series의 인덱스를 생성하는 전략입니다. [`pandas.Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html) 객체나 임의의 값 시퀀스(Index 생성자에 전달됩니다)를 생성할 수 있습니다.

    이 인수의 값을 만드는 데는 아마 [`indexes()`](#hypothesis.extra.pandas.indexes "hypothesis.extra.pandas.indexes")나 [`range_indexes()`](#hypothesis.extra.pandas.range_indexes "hypothesis.extra.pandas.range_indexes") 함수를 사용하는 것이 가장 편리할 것입니다.
  - name: 문자열이나 `None`을 생성하는 전략으로, [`pandas.Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html) 생성자에 전달됩니다.

  사용법:

  ```pycon
  >>> series(dtype=int).example()
  0   -2001747478
  1    1153062837
  ```

### 지원 버전

pandas는 버전 간 차이가 꽤 큽니다. 최신 버전의 pandas만 지원을 약속하지만, 더 오래된 마이너 버전도 “최선의 노력” 수준으로 지원합니다. Hypothesis는 현재 1.5부터 2.2까지의 모든 Pandas 마이너 버전에서 테스트하고 동작을 확인하고 있습니다.

해당 마이너 버전의 최신 패치 릴리스가 아닌 릴리스는 테스트하지 않으며 공식적으로 지원하지 않지만, pandas 버그를 만나지 않는 한 아마 동작할 것입니다.

## Array API

참고

여러 배열 라이브러리에는 라이브러리에 더 특화된 전략이 있습니다. 예를 들어 [Xarray](https://pypi.org/project/xarray/)([업스트림 전략](https://docs.xarray.dev/en/stable/user-guide/testing.html#testing-hypothesis)을 통해)와 [NumPy](https://pypi.org/project/NumPy/)([Hypothesis 추가 기능](#hypothesis-numpy)을 통해)가 있습니다. 물론 Array API 네임스페이스의 전략도 다른 배열 라이브러리와 마찬가지로 Xarray나 NumPy를 테스트하는 데 사용할 수 있습니다.

Hypothesis는 [Array API](https://data-apis.org/)를 채택한 라이브러리를 위한 전략을 `hypothesis.extra.array_api` 패키지에서 제공합니다. 자세한 내용은 [issue #3037](https://github.com/HypothesisWorks/hypothesis/issues/3037)을 참고하세요. [CuPy](https://pypi.org/project/cupy/), [Dask](https://pypi.org/project/dask/), [JAX](https://pypi.org/project/jax/), [MXNet](https://pypi.org/project/maxnet/), [PyTorch](https://pypi.org/project/torch/), [TensorFlow](https://pypi.org/project/tensorflow/), [Xarray](https://pypi.org/project/xarray/), 또는 그냥 [NumPy](https://pypi.org/project/numpy/)로 테스트하고 싶다면 이것이 알맞은 확장입니다!

**hypothesis.extra.array_api.make_strategies_namespace(*xp*, *, *api_version=None*)**
  주어진 배열 모듈을 위한 전략 네임스페이스를 만듭니다.

  - `xp`는 네임스페이스의 메서드에 자동으로 전달할 Array API 라이브러리입니다.
  - `api_version`은 반환되는 전략 네임스페이스가 따라야 할 Array API의 버전입니다. `None`이면 `xp`가 지원하는 최신 API 버전을 `xp.__array_api_version__`에서 추론합니다. `YYYY.MM` 형식의 버전 문자열이면, 지원되는 경우 전략 네임스페이스가 그 버전을 따릅니다.

  이 모듈의 모든 전략 메서드를 담고 있지만 `xp` 인수가 필요 없는 [`types.SimpleNamespace`](../../python/library/types.md#types.SimpleNamespace "(in Python v3.15)")를 반환합니다. NumPy의 Array API 구현을 위한 전략 네임스페이스를 만들고 사용하는 방법은 다음과 같습니다.

  ```pycon
  >>> xp.__array_api_version__  # xp is your desired array library
  '2021.12'
  >>> xps = make_strategies_namespace(xp)
  >>> xps.api_version
  '2021.12'
  >>> x = xps.arrays(xp.int8, (2, 3)).example()
  >>> x
  Array([[-8,  6,  3],
         [-6,  4,  6]], dtype=int8)
  >>> x.__array_namespace__() is xp
  True
  ```

결과 네임스페이스에는 [`arrays()`](#xps.arrays "xps.arrays")와 [`from_dtype()`](#xps.from_dtype "xps.from_dtype") 같은 익숙한 전략이 모두 들어 있지만, Array API 표준의 의미 체계에 기반하며 `xp` 모듈의 객체를 반환합니다.

**xps.array_shapes(**

  ***,

  *min_dims=1*,

  *max_dims=None*,

  *min_side=1*,

  *max_side=None*,

)
  배열 형상(1 이상인 int의 튜플)을 위한 전략을 반환합니다.

  - `min_dims`는 생성된 형상이 가질 수 있는 가장 작은 길이입니다.
  - `max_dims`는 생성된 형상이 가질 수 있는 가장 큰 길이이며, 기본값은 `min_dims + 2`입니다.
  - `min_side`는 한 차원이 가질 수 있는 가장 작은 크기입니다.
  - `max_side`는 한 차원이 가질 수 있는 가장 큰 크기이며, 기본값은 `min_side + 5`입니다.

**xps.arrays(**

  *dtype*,

  *shape*,

  ***,

  *elements=None*,

  *fill=None*,

  *unique=False*,

)
  [배열](https://data-apis.org/array-api/latest/API_specification/array_object.html)을 위한 전략을 반환합니다.

  - `dtype`은 [유효한 dtype](https://data-apis.org/array-api/latest/API_specification/data_types.html) 객체나 이름, 또는 그런 값을 생성하는 전략일 수 있습니다.
  - `shape`은 0 이상인 정수, 그런 정수의 튜플, 또는 그런 값을 생성하는 전략일 수 있습니다.
  - `elements`는 배열에 넣을 값을 위한 전략입니다. `None`이면 dtype에 따라 알맞은 값을 추론하며, 이때 (부동소수점의 NaN을 포함해) 어떤 합법적인 값이든 나올 수 있습니다. 매핑이면 dtype에 따라 추론할 때 [`from_dtype()`](#xps.from_dtype "xps.from_dtype")에 `**kwargs`로 전달됩니다.
  - `fill`은 배열의 단일 배경값을 생성하는 데 사용할 수 있는 전략입니다. `None`이면 다른 인수에 따라 알맞은 기본값을 추론합니다. [`nothing()`](#hypothesis.strategies.nothing "hypothesis.strategies.nothing")으로 설정하면 채우기 동작이 완전히 비활성화되고 모든 요소가 독립적으로 생성됩니다.
  - `unique`는 배열의 요소가 모두 서로 달라야 하는지 지정합니다. fill도 설정했다면 fill이 반환할 수 있는 유효한 값은 NaN 값뿐입니다.

  지정한 `dtype`과 `shape`의 배열은 예를 들어 다음과 같이 생성됩니다.

  ```pycon
  >>> from numpy import array_api as xp
  >>> xps.arrays(xp, xp.int8, (2, 3)).example()
  Array([[-8,  6,  3],
         [-6,  4,  6]], dtype=int8)
  ```

  [`from_dtype()`](#xps.from_dtype "xps.from_dtype")에 전달할 kwargs의 [`dict`](../../python/builtins/stdtypes.md#dict "(in Python v3.15)")로 요소의 경계를 지정하면 `dtype` 경계를 확실히 지킬 수 있습니다.

  ```pycon
  >>> xps.arrays(xp, xp.int8, 3, elements={"min_value": 10}).example()
  Array([125, 13, 79], dtype=int8)
  ```

  ```pycon
  >>> xps.arrays(xp, xp.float32, 3, elements=floats(0, 1, width=32)).example()
  Array([ 0.88974794,  0.77387938,  0.1977879 ], dtype=float32)
  ```

  배열 값은 두 부분으로 생성됩니다.

  1. fill 전략에서 값 하나를 뽑아 채워진 배열을 만드는 데 사용합니다.
  2. 배열 좌표의 일부는 elements 전략(또는 추론된 형태)에서 뽑은 값으로 채워집니다.

  이 동작을 비활성화하고 모든 요소의 값을 뽑으려면 `fill`을 [`nothing()`](#hypothesis.strategies.nothing "hypothesis.strategies.nothing")으로 설정할 수 있습니다.

  기본적으로 `arrays`는 올바른 채우기 동작을 추론하려고 시도합니다. `unique`도 `True`이면 채우기가 일어나지 않습니다. 그렇지 않고 elements의 값을 여러 좌표에서 재사용해도 안전해 보이면(추론된 모든 전략과 대부분의 내장 전략은 그렇지만, 가변 값이나 flatmap, map, composite 등으로 만든 전략은 그렇지 않습니다) elements 전략을 fill로 사용하고, 그 밖의 경우에는 기본적으로 fill이 없습니다.

  fill이 있으면 Hypothesis가 품질 좋은 예제를 만드는 데 도움이 되지만, 주로 중요한 때는 생성된 배열이 클 때입니다. Hypothesis는 기본적으로 작은 예제를 테스트하는 데 맞춰 설계되었습니다. 요소가 수백 개 이상인 배열이 있다면 테스트가 적당한 시간 안에 실행되도록 하는 데 채우기 값이 꼭 필요합니다.

**xps.boolean_dtypes()**
  불리언 dtype 객체만을 위한 전략을 반환합니다.

**xps.broadcastable_shapes(**

  *shape*,

  ***,

  *min_dims=0*,

  *max_dims=None*,

  *min_side=1*,

  *max_side=None*,

)
  제공된 형상과 브로드캐스팅 호환되는 형상을 위한 전략을 반환합니다.

  이 전략의 예제는 길이가 `min_dims`인 형상 쪽으로 축소됩니다. 정렬된 차원의 크기는 크기 `1` 쪽으로 축소됩니다. 정렬되지 않은 차원의 크기는 `min_side` 쪽으로 축소됩니다.

  - `shape`은 정수의 튜플입니다.
  - `min_dims`는 생성된 형상이 가질 수 있는 가장 작은 길이입니다.
  - `max_dims`는 생성된 형상이 가질 수 있는 가장 큰 길이이며, 기본값은 `max(len(shape), min_dims) + 2`입니다.
  - `min_side`는 정렬되지 않은 차원이 가질 수 있는 가장 작은 크기입니다.
  - `max_side`는 정렬되지 않은 차원이 가질 수 있는 가장 큰 크기이며, 기본값은 정렬된 차원 중 가장 큰 것의 크기에 2를 더한 값입니다.

  다음은 이 전략에서 뽑은 몇 가지 예제입니다.

  ```pycon
  >>> [broadcastable_shapes(shape=(2, 3)).example() for i in range(5)]
  [(1, 3), (), (2, 3), (2, 1), (4, 1, 3), (3, )]
  ```

**xps.complex_dtypes(*, *sizes=(64, 128)*)**
  복소수 dtype 객체를 위한 전략을 반환합니다.

  `sizes`는 복소수의 크기(비트)를 담으며, 기본값은 유효한 모든 크기를 포함하는 `(64, 128)`입니다.

**xps.floating_dtypes(*, *sizes=(32, 64)*)**
  실수 값 부동소수점 dtype 객체를 위한 전략을 반환합니다.

  `sizes`는 부동소수점의 크기(비트)를 담으며, 기본값은 유효한 모든 크기를 포함하는 `(32, 64)`입니다.

**xps.from_dtype(**

  *dtype*,

  ***,

  *min_value=None*,

  *max_value=None*,

  *allow_nan=None*,

  *allow_infinity=None*,

  *allow_subnormal=None*,

  *exclude_min=None*,

  *exclude_max=None*,

)
  주어진 dtype의 모든 값을 위한 전략을 반환합니다.

  생성되는 값은 `dtype`으로 [승격할 수 있는](https://data-apis.org/array-api/latest/API_specification/type_promotion.html) Python 스칼라이며, 그 값은 dtype의 경계를 넘지 않습니다.

  - `dtype`은 dtype 객체이거나 [유효한 dtype](https://data-apis.org/array-api/latest/API_specification/data_types.html)의 문자열 이름일 수 있습니다.

  호환되는 `**kwargs`는 정수와 부동소수점을 위해 추론된 전략 함수로 전달됩니다. 이를 통해 최솟값과 최댓값을 지정하고 유한하지 않은 수를 제외할 수 있습니다. 이는 [`arrays()`](#xps.arrays "xps.arrays")에서 kwargs를 전달할 때 특히 유용합니다. `width`나 그 밖의 표현 가능한 경계를 매끄럽게 처리해 주기 때문입니다.

**xps.indices(**

  *shape*,

  ***,

  *min_dims=0*,

  *max_dims=None*,

  *allow_newaxis=False*,

  *allow_ellipsis=True*,

)
  크기가 0인 차원을 포함할 수 있는, 지정한 형상을 가진 배열의 [유효한 인덱스](https://data-apis.org/array-api/latest/API_specification/indexing.html)를 위한 전략을 반환합니다.

  정수, [`slice`](../../python/builtins/functions.md#slice "(in Python v3.15)") 객체, `...`(`Ellipsis`), `None`을 섞어 담은 튜플을 생성합니다. 길이가 1인 튜플을 생성할 때는 대신 첫 번째 축을 인덱싱하는 요소를 반환할 수 있습니다. 예를 들어 `(5,)` 대신 `5`를 반환합니다.

  - `shape`은 인덱싱할 배열의 형상으로, 0 이상인 정수의 튜플입니다. 튜플이 유효한 인덱스가 되려면 적어도 2차원이어야 합니다. 1차원 배열에는 대신 [`slices()`](#hypothesis.strategies.slices "hypothesis.strategies.slices")를 사용하세요.
  - `min_dims`는 생성된 인덱스를 사용해 얻는 결과 배열의 최소 차원 수입니다.
  - `max_dims`는 결과 배열의 최대 차원 수이며, 기본값은 `len(shape) if not allow_newaxis else max(len(shape), min_dims) + 2`입니다.
  - `allow_ellipsis`는 인덱스에 `None`을 허용할지 지정합니다.
  - `allow_ellipsis`는 인덱스에 `...`를 허용할지 지정합니다.

**xps.integer_dtypes(*, *sizes=(8, 16, 32, 64)*)**
  부호 있는 정수 dtype 객체를 위한 전략을 반환합니다.

  `sizes`는 부호 있는 정수의 크기(비트)를 담으며, 기본값은 유효한 모든 크기를 포함하는 `(8, 16, 32, 64)`입니다.

**xps.mutually_broadcastable_shapes(**

  *num_shapes*,

  ***,

  *base_shape=()*,

  *min_dims=0*,

  *max_dims=None*,

  *min_side=1*,

  *max_side=None*,

)
  서로 간에도, 제공된 기준 형상과도 상호 브로드캐스팅할 수 있는 형상을 지정한 개수 N만큼 만드는 전략을 반환합니다.

  - `num_shapes`는 생성할, 상호 브로드캐스팅 호환되는 형상의 개수입니다.
  - `base_shape`은 생성된 모든 형상이 브로드캐스팅할 수 있는 기준 형상입니다. 기본 형상은 비어 있으며, 이는 스칼라에 해당하므로 브로드캐스팅을 전혀 제약하지 않습니다.
  - `min_dims`는 생성된 형상이 가질 수 있는 가장 작은 길이입니다.
  - `max_dims`는 생성된 형상이 가질 수 있는 가장 큰 길이이며, 기본값은 `max(len(shape), min_dims) + 2`입니다.
  - `min_side`는 정렬되지 않은 차원이 가질 수 있는 가장 작은 크기입니다.
  - `max_side`는 정렬되지 않은 차원이 가질 수 있는 가장 큰 크기이며, 기본값은 정렬된 차원 중 가장 큰 것의 크기에 2를 더한 값입니다.

  이 전략은 다음을 담은 [`typing.NamedTuple`](../../python/library/typing.md#typing.NamedTuple "(in Python v3.15)")을 생성합니다.

  - 생성된 N개 형상의 튜플인 `input_shapes`.
  - N개의 형상을 기준 형상과 브로드캐스팅하여 만들어진 결과 형상인 `result_shape`.

  다음은 이 전략에서 뽑은 몇 가지 예제입니다.

  ```pycon
  >>> # Draw three shapes where each shape is broadcast-compatible with (2, 3)
  ... strat = mutually_broadcastable_shapes(num_shapes=3, base_shape=(2, 3))
  >>> for _ in range(5):
  ...     print(strat.example())
  BroadcastableShapes(input_shapes=((4, 1, 3), (4, 2, 3), ()), result_shape=(4, 2, 3))
  BroadcastableShapes(input_shapes=((3,), (1, 3), (2, 3)), result_shape=(2, 3))
  BroadcastableShapes(input_shapes=((), (), ()), result_shape=())
  BroadcastableShapes(input_shapes=((3,), (), (3,)), result_shape=(3,))
  BroadcastableShapes(input_shapes=((1, 2, 3), (3,), ()), result_shape=(1, 2, 3))
  ```

**xps.numeric_dtypes()**
  모든 숫자 dtype 객체를 위한 전략을 반환합니다.

**xps.real_dtypes()**
  모든 실수 값 dtype 객체를 위한 전략을 반환합니다.

**xps.scalar_dtypes()**
  모든 [유효한 dtype](https://data-apis.org/array-api/latest/API_specification/data_types.html) 객체를 위한 전략을 반환합니다.

**xps.unsigned_integer_dtypes(*, *sizes=(8, 16, 32, 64)*)**
  부호 없는 정수 dtype 객체를 위한 전략을 반환합니다.

  `sizes`는 부호 없는 정수의 크기(비트)를 담으며, 기본값은 유효한 모든 크기를 포함하는 `(8, 16, 32, 64)`입니다.

**xps.valid_tuple_axes(*ndim*, *, *min_size=0*, *max_size=None*)**
  > 지정한 차원 수가 주어졌을 때, Array API의 순차 메서드(예: `sum`)에서 `axis` 인수로 허용되는 튜플 값을 위한 전략을 반환합니다.

  모든 튜플의 길이는 `min_size` 이상, `max_size` 이하입니다. `max_size`의 기본값은 `ndim`입니다.

  이 전략의 예제는 빈 튜플 쪽으로 축소되며, 빈 튜플은 대부분의 순차 함수를 아무 동작도 하지 않게 만듭니다.

  다음은 이 전략에서 뽑은 몇 가지 예제입니다.

  ```pycon
  >>> [valid_tuple_axes(3).example() for i in range(4)]
  [(-3, 1), (0, 1, -1), (0, 2), (0, -2, 2)]
  ```

  `valid_tuple_axes`를 다른 전략과 결합하면 모든 종류의 유효한 축 객체, 즉 정수, 튜플, `None`을 생성할 수 있습니다.

  ```python
  any_axis_strategy = none() | integers(-ndim, ndim - 1) | valid_tuple_axes(ndim)
  ```

## Django

더 보기

Hypothesis로 Django를 테스트하는 방법에 관한 문서는 [Django API 레퍼런스](api.md#hypothesis-django)를 참고하세요.

**hypothesis.extra.django.from_model(*model*, */*, *field_strategies*)**
  `model`의 예제를 위한 전략을 반환합니다.

  경고

  Hypothesis는 저장된 모델을 만듭니다. 테스트 러너를 사용할 때는 테스트 트랜잭션 안에서 실행되지만, 개발 콘솔을 사용하면 데이터베이스에 찌꺼기가 남습니다.

  `model`은 [`Model`](https://docs.djangoproject.com/en/stable/ref/models/instances/#django.db.models.Model)의 서브클래스여야 합니다. 필드의 전략은 키워드 인수로 전달할 수 있습니다. 예를 들면 `is_staff=st.just(False)`입니다. “model”이라는 이름의 필드가 있는 모델을 지원하기 위해 이것은 위치 전용 매개변수입니다.

  Hypothesis는 많은 경우 필드 타입과 검증기에 기반해 전략을 추론할 수 있으며, 모든 필수 필드에 대해 그렇게 하려고 시도합니다. [`AutoField`](https://docs.djangoproject.com/en/stable/ref/models/fields/#django.db.models.AutoField), null을 허용하는 필드, 외래 키, `from_model()`에 키워드 인수가 전달된 필드에 대해서는 전략을 추론하지 않습니다. 예를 들어 Company에 대한 외래 키가 있는 Shop 타입은 다음과 같이 생성할 수 있습니다:

  ```python
  shop_strategy = from_model(Shop, company=from_model(Company))
  ```

  [`builds()`](#hypothesis.strategies.builds "hypothesis.strategies.builds")에서처럼, 기본값이 있는 필드에 기본값을 사용하는 대신 전략을 추론하도록 `...`([`Ellipsis`](../../python/builtins/constants.md#Ellipsis "(in Python v3.15)"))를 키워드 인수로 전달할 수 있습니다.

**hypothesis.extra.django.from_form(*form*, *form_kwargs=None*, *field_strategies*)**
  `form`의 예제를 위한 전략을 반환합니다.

  `form`은 [`Form`](https://docs.djangoproject.com/en/stable/ref/forms/api/#django.forms.Form)의 서브클래스여야 합니다. 필드의 전략은 키워드 인수로 전달할 수 있습니다. 예를 들면 `is_staff=st.just(False)`입니다.

  Hypothesis는 많은 경우 필드 타입과 검증기에 기반해 전략을 추론할 수 있으며, 모든 필수 필드에 대해 그렇게 하려고 시도합니다. 비활성화된 필드나 `from_form()`에 키워드 인수가 전달된 필드에 대해서는 전략을 추론하지 않습니다.

  이 함수는 바인딩되지 않은 `form` 인스턴스의 필드를 사용해 필드 전략을 결정합니다. 바인딩되지 않은 `form` 인스턴스를 만드는 데 필요한 키워드 인수는 키워드 `form_kwargs`에 딕셔너리로 담아 `from_form()`에 전달할 수 있습니다. 예:

  ```python
  shop_strategy = from_form(Shop, form_kwargs={"company_id": 5})
  ```

  [`builds()`](#hypothesis.strategies.builds "hypothesis.strategies.builds")에서처럼, 기본값이 있는 필드에 기본값을 사용하는 대신 전략을 추론하도록 `...`([`Ellipsis`](../../python/builtins/constants.md#Ellipsis "(in Python v3.15)"))를 키워드 인수로 전달할 수 있습니다.

**hypothesis.extra.django.from_field(*field*)**
  주어진 필드에 맞는 값을 위한 전략을 반환합니다.

  이 함수는 값이 필요한 필드나, 어노테이션에서 전략을 추론하도록 `...`([`Ellipsis`](../../python/builtins/constants.md#Ellipsis "(in Python v3.15)"))를 전달한 필드에 대해 [`from_form()`](#hypothesis.extra.django.from_form "hypothesis.extra.django.from_form")과 [`from_model()`](#hypothesis.extra.django.from_model "hypothesis.extra.django.from_model")이 사용합니다.

  핵심 함수인 [`from_type()`](#hypothesis.strategies.from_type "hypothesis.strategies.from_type")과 상당히 비슷하지만, 미묘하면서도 중요한 차이가 있습니다. `from_field`는 Field *서브타입*이 아니라 Field *인스턴스*를 받으므로, 문자열 길이나 검증기 같은 인스턴스 어트리뷰트에 접근할 수 있습니다.

**hypothesis.extra.django.register_field_strategy(*field_type*, *strategy*)**
  [`from_field()`](#hypothesis.extra.django.from_field "hypothesis.extra.django.from_field")가 사용하는 필드에서 전략으로의 전역 조회에 항목을 추가합니다.

  `field_type`은 [`django.db.models.Field`](https://docs.djangoproject.com/en/stable/ref/models/fields/#django.db.models.Field)나 [`django.forms.Field`](https://docs.djangoproject.com/en/stable/ref/forms/fields/#django.forms.Field)의 서브타입이어야 하며, 이미 등록되어 있으면 안 됩니다. `strategy`는 [`SearchStrategy`](#hypothesis.strategies.SearchStrategy "hypothesis.strategies.SearchStrategy")여야 합니다.

## hypothesis[lark]

참고

이 모듈의 전략에는 `hypothesis[lark]` [추가 기능](../extras.md)이 필요하며, `pip install hypothesis[lark]`로 설치합니다.

이 추가 기능은 [Lark 파서 라이브러리](https://github.com/lark-parser/lark)를 사용해, 임의의 문맥 자유 문법과 일치하는 문자열을 생성하는 데 사용할 수 있습니다.

현재는 Lark의 고유 EBNF 문법만 지원하지만, ANTLR이나 [**RFC 5234**](https://datatracker.ietf.org/doc/html/rfc5234.html) ABNF 같은 다른 일반적인 문법도 지원하도록 확장할 계획입니다. Lark는 이미 [nearley.js](https://nearley.js.org/)의 [문법 불러오기를 지원](https://lark-parser.readthedocs.io/en/stable/tools.html#importing-grammars-from-nearley-js)하므로, 문법을 직접 작성할 필요가 전혀 없을 수도 있습니다.

**hypothesis.extra.lark.from_lark(**

  *grammar*,

  ***,

  *start=None*,

  *explicit=None*,

  *alphabet=characters(codec='utf-8')*,

)
  주어진 문맥 자유 문법이 받아들이는 문자열을 위한 전략입니다.

  `grammar`는 EBNF 명세를 감싸는 `Lark` 객체여야 합니다. Lark EBNF 문법 레퍼런스는 [여기](https://lark-parser.readthedocs.io/en/latest/grammar.html)에서 찾을 수 있습니다.

  `from_lark`는 문법에서 비단말 `start` 기호와 일치하는 문자열을 자동으로 생성합니다. 이 기호는 Lark 클래스에 인수로 제공된 것입니다. 단말을 포함한 다른 기호와 일치하는 문자열을 생성하려면 `from_lark`에 `start` 인수를 전달해 이를 재정의할 수 있습니다. Lark는 문법을 컴파일할 때 도달할 수 없는 생성 규칙을 제거할 수 있으므로, 양쪽에 같은 `start` 값을 전달하는 것이 좋습니다.

  현재 `from_lark`는 사용자 정의 렉싱이 필요한 문법을 지원하지 않습니다. 렉서는 모두 무시되며, `%declare` 사용으로 생긴 정의되지 않은 단말은 생성 오류를 일으킵니다. 그런 단말의 전략을 정의하려면 단말의 이름을 해당하는 전략에 매핑하는 딕셔너리를 `explicit` 인수로 전달하세요.

  [hypothesmith](https://pypi.org/project/hypothesmith/) 프로젝트에는 문법과 세심한 후처리에 기반한 Python 소스용 전략이 포함되어 있습니다.

테스트의 유용한 출발점이 될 수 있는 예제 문법은 [Lark 저장소](https://github.com/lark-parser/lark/tree/master/examples)와 [이 서드파티 모음](https://github.com/ligurio/lark-grammars)에서 찾을 수 있습니다.

## hypothesis[pytz]

참고

이 모듈의 전략에는 `hypothesis[pytz]` [추가 기능](../extras.md)이 필요하며, `pip install hypothesis[pytz]`로 설치합니다.

이 모듈은 [pytz](https://pypi.org/project/pytz/) 시간대를 제공합니다.

예를 들어 [`hypothesis.strategies.timezones()`](#hypothesis.strategies.timezones "hypothesis.strategies.timezones") 전략을 통해 표준 라이브러리 [`zoneinfo`](../../python/library/zoneinfo.md#module-zoneinfo "(in Python v3.15)") 모듈을 사용할 수 없는 경우, 이 전략을 [`hypothesis.strategies.datetimes()`](#hypothesis.strategies.datetimes "hypothesis.strategies.datetimes")및 [`hypothesis.strategies.times()`](#hypothesis.strategies.times "hypothesis.strategies.times")와 함께 사용해 시간대를 인식하는 값을 만들 수 있습니다.

경고

[`zoneinfo`](../../python/library/zoneinfo.md#module-zoneinfo "(in Python v3.15)")가 Python 3.9에 추가되었으므로 이 추가 기능은 사용 중단되었습니다. Pandas와 Django 같은 라이브러리가 각자의 이전을 마친 뒤에 제거할 계획입니다.

**hypothesis.extra.pytz.timezones()**
  Olsen 데이터베이스에 있는 모든 시간대로, pytz tzinfo 객체입니다.

  이 전략은 UTC나 가능한 가장 작은 고정 오프셋으로 최소화되며, [`hypothesis.strategies.datetimes()`](#hypothesis.strategies.datetimes "hypothesis.strategies.datetimes")와 함께 사용하도록 설계되었습니다.

  팁

  표준 라이브러리 [`zoneinfo`](../../python/library/zoneinfo.md#module-zoneinfo "(in Python v3.15)") 모듈을 사용하고 [pytz의 많은 함정](https://blog.ganssle.io/articles/2018/03/pytz-fastest-footgun.html)을 피하는 [`hypothesis.strategies.timezones()`](#hypothesis.strategies.timezones "hypothesis.strategies.timezones") 전략을 선호하세요.

## hypothesis[dateutil]

참고

이 모듈의 전략에는 `hypothesis[dateutil]` [추가 기능](../extras.md)이 필요하며, `pip install hypothesis[dateutil]`로 설치합니다.

이 모듈은 [dateutil](https://pypi.org/project/python-dateutil/) 시간대를 제공합니다.

이 전략을 사용해 [`datetimes()`](#hypothesis.strategies.datetimes "hypothesis.strategies.datetimes")와 [`times()`](#hypothesis.strategies.times "hypothesis.strategies.times")가 시간대를 인식하는 값을 만들게 할 수 있습니다.

팁

[`st.timezones()`](#hypothesis.strategies.timezones "hypothesis.strategies.timezones")를 통해 표준 라이브러리 [`zoneinfo`](../../python/library/zoneinfo.md#module-zoneinfo "(in Python v3.15)") 모듈을 사용하는 것을 고려하세요.

**hypothesis.extra.dateutil.timezones()**
  [dateutil](https://pypi.org/project/python-dateutil/)의 모든 시간대입니다.

  이 전략은 UTC나 2000-01-01 기준으로 UTC와의 오프셋이 가장 작은 시간대로 최소화되며, [`datetimes()`](#hypothesis.strategies.datetimes "hypothesis.strategies.datetimes")와 함께 사용하도록 설계되었습니다.

  이 전략이 생성하는 시간대는 컴퓨터의 구성에 따라 다를 수 있다는 점에 유의하세요. 자세한 내용은 dateutil 문서를 참고하세요.
