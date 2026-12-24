<!-- 원문: https://docs.python.org/3.15/library/pyexpat.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `xml.parsers.expat` — Expat을 사용한 빠른 XML 구문 분석

---

참고

신뢰할 수 없거나 인증되지 않은 데이터를 구문 분석해야 하면, [XML 보안](xml.md#xml-security)를 참조하세요.

`xml.parsers.expat` 모듈은 유효성을 검사하지 않는 Expat XML 구문 분석기에 대한 파이썬 인터페이스입니다. 이 모듈은 XML 구문 분석기의 현재 상태를 나타내는 단일 확장형 `xmlparser`를 제공합니다. `xmlparser` 객체를 만든 후, 객체의 여러 어트리뷰트를 처리기 함수로 설정할 수 있습니다. 그런 다음 XML 문서를 구문 분석기에 공급하면, XML 문서의 문자 데이터와 마크업에 대해 처리기 함수가 호출됩니다.

이 모듈은 `pyexpat` 모듈을 사용하여 Expat 구문 분석기에 대한 액세스를 제공합니다. `pyexpat` 모듈의 직접적인 사용은 폐지되었습니다.

이 모듈은 다음 예외, 형 객체 및 데이터 항목을 제공합니다:

**exception xml.parsers.expat.ExpatError**
  Expat이 에러를 보고할 때 발생하는 예외. Expat 에러 해석에 대한 자세한 정보는 섹션 [ExpatError 예외](#expaterror-objects)를 참조하십시오.

**exception xml.parsers.expat.error**
  [`ExpatError`](#xml.parsers.expat.ExpatError "xml.parsers.expat.ExpatError")의 별칭.

**xml.parsers.expat.XMLParserType**
  [`ParserCreate()`](#xml.parsers.expat.ParserCreate "xml.parsers.expat.ParserCreate") 함수의 반환 값의 형.

**xml.parsers.expat.EXPAT_VERSION**
  인터프리터가 로드한 Expat 라이브러리의 버전 문자열, 예를 들어 `'expat_2.8.4'`.

**xml.parsers.expat.version_info**
  인터프리터가 로드한 Expat 라이브러리의 버전으로, 주 버전, 부 버전 및 마이크로 버전의 세 정수로 구성된 튜플입니다.

**xml.parsers.expat.features**
  로드된 Expat 라이브러리가 컴파일될 때 사용된 기능의 리스트로, `(name, value)` 쌍으로 표현됩니다. 값은 `'XML_CONTEXT_BYTES'`나 기본 보호 한계인 `'XML_BLAP_ACT_THRES'`와 `'XML_AT_MAX_AMP'`처럼 값을 갖는 기능에 대해서만 의미가 있습니다. `'XML_DTD'`와 `'XML_NS'` 같은 다른 기능의 경우, 값은 `0`이고 이름의 존재만 중요합니다.

`xml.parsers.expat` 모듈에는 두 개의 함수가 있습니다:

**xml.parsers.expat.ErrorString(*errno*)**
  주어진 에러 번호 *errno*에 대한 설명 문자열을 반환합니다.

**xml.parsers.expat.ParserCreate(*encoding=None*, *namespace_separator=None*, *intern=None*)**
  새로운 `xmlparser` 객체를 만들고 반환합니다. 지정되면, *encoding*은 XML 데이터가 사용하는 인코딩의 이름을 지정하는 문자열이어야 합니다. Expat은 파이썬만큼 많은 인코딩을 지원하지 않으며, 인코딩 레퍼토리를 확장할 수 없습니다; UTF-8, UTF-16, ISO-8859-1 (Latin1) 및 ASCII를 지원합니다. *encoding* [[1]](#id3) 이 제공되면 문서의 묵시적이나 명시적 인코딩을 대체합니다.

  `ParserCreate()`를 통해 만든 구문 분석기는 연결된 부모 구문 분석기가 없다는 의미에서 “루트(root)” 구문 분석기라고 합니다. 루트가 아닌 구문 분석기는 [`parser.ExternalEntityParserCreate`](#xml.parsers.expat.xmlparser.ExternalEntityParserCreate "xml.parsers.expat.xmlparser.ExternalEntityParserCreate")로 만들어집니다.

  Expat은 XML 이름 공간 처리를 선택적으로 수행할 수 있는데, *namespace_separator*에 값을 제공하는 것으로 활성화됩니다. 값은 한 문자 문자열이어야 합니다; 문자열의 길이가 잘못되면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다 (`None`은 생략과 같은 것으로 간주합니다). 이름 공간 처리가 활성화되면, 이름 공간에 속하는 엘리먼트 형 이름과 어트리뷰트 이름이 확장됩니다. 엘리먼트 처리기 `StartElementHandler`와 `EndElementHandler` 에 전달된 엘리먼트 이름은 이름 공간 URI, 이름 공간 구분 문자 및 이름의 로컬 부분의 이어붙이기입니다. 이름 공간 구분자가 0바이트(`chr(0)`)이면 이름 공간 URI와 로컬 부분이 구분자 없이 연결됩니다.

  예를 들어, *namespace_separator*가 스페이스 문자(`' '`)로 설정되고 다음 문서가 구문 분석되면:

  ```xml
  <?xml version="1.0"?>
  <root xmlns    = "http://default-namespace.org/"
        xmlns:py = "http://www.python.org/ns/">
    <py:elem1 />
    <elem2 xmlns="" />
  </root>
  ```

  `StartElementHandler`는 각 엘리먼트에 대해 다음 문자열을 수신합니다:

  ```python
  http://default-namespace.org/ root
  http://www.python.org/ns/ elem1
  elem2
  ```

  *intern*이 주어지면, 딕셔너리여야 합니다. 이것은 요소와 어트리뷰트의 이름을 인턴(intern)하는 데 사용되며, [`intern`](#xml.parsers.expat.xmlparser.intern "xml.parsers.expat.xmlparser.intern") 어트리뷰트로 사용할 수 있습니다. 기본적으로 구문 분석기마다 새 빈 딕셔너리가 만들어집니다.

  `pyexpat`에서 사용하는 `Expat` 라이브러리의 제한으로 인해, 반환된 `xmlparser` 인스턴스는 단일 XML 문서를 구문 분석하는 데만 사용할 수 있습니다. 고유한 구문 분석기 인스턴스를 제공하려면 문서마다 `ParserCreate`를 호출하십시오.

더 보기

**[Expat XML 구문 분석기](http://www.libexpat.org/)**
  Expat 프로젝트의 홈페이지.

## XMLParser 객체

`xmlparser` 객체에는 다음과 같은 메서드가 있습니다:

**xmlparser.Parse(*data*[, *isfinal*])**
  *data*의 내용을 구문 분석하고, 적절한 처리기 함수를 호출하여 구문 분석된 데이터를 처리합니다. *data*는 [바이트열류 객체](../glossary.md#term-bytes-like-object)나 문자열일 수 있습니다. 문자열이면, XML 데이터의 인코딩 선언은 무시되고, 데이터는 이미 디코딩된 텍스트로 구문 분석됩니다. 이 메서드의 마지막 호출에서 *isfinal*이 참이어야 합니다. 이를 통해 여러 파일을 제출하는 것이 아니라 단일 파일을 조각으로 나누어 구문 분석할 수 있습니다. *data*는 언제든지 비어 있을 수 있습니다.

**xmlparser.ParseFile(*file*)**
  *file* 객체에서 읽어 XML 데이터를 구문 분석합니다. *file*은 바이트열을 반환하고 더는 데이터가 없으면 빈 바이트열 객체를 반환하는 `read(nbytes)` 메서드만 제공하면 됩니다. 텍스트 파일은 지원되지 않습니다. 이미 디코딩된 데이터에는 [`Parse()`](#xml.parsers.expat.xmlparser.Parse "xml.parsers.expat.xmlparser.Parse")를 사용하세요.

**xmlparser.SetBase(*base*)**
  선언에서 시스템 식별자에 있는 상대 URI를 결정하는 데 사용할 베이스를 설정합니다. 상대 식별자 결정은 응용 프로그램에 맡겨집니다: 이 값은 *base* 인자로 [`ExternalEntityRefHandler()`](#xml.parsers.expat.xmlparser.ExternalEntityRefHandler "xml.parsers.expat.xmlparser.ExternalEntityRefHandler"), [`NotationDeclHandler()`](#xml.parsers.expat.xmlparser.NotationDeclHandler "xml.parsers.expat.xmlparser.NotationDeclHandler") 및 [`UnparsedEntityDeclHandler()`](#xml.parsers.expat.xmlparser.UnparsedEntityDeclHandler "xml.parsers.expat.xmlparser.UnparsedEntityDeclHandler") 함수에 전달됩니다.

**xmlparser.GetBase()**
  [`SetBase()`](#xml.parsers.expat.xmlparser.SetBase "xml.parsers.expat.xmlparser.SetBase")에 대한 이전 호출에 의해 설정된 베이스를 포함하는 문자열을 반환하거나, `SetBase()`가 호출되지 않았으면 `None`을 반환합니다.

**xmlparser.GetInputContext()**
  현재 이벤트를 생성한 입력 데이터를 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체로 반환합니다. 데이터는 텍스트를 포함하는 엔티티의 인코딩으로 되어 있습니다. 데이터는 현재 버퍼링 된 입력의 끝까지 이어지므로, 뒤따르는 이벤트의 데이터도 포함할 수 있으며, 많은 양의 텍스트로 인해 이벤트가 생성된 경우 텍스트 전체를 사용할 수 있는 것은 아닐 수 있습니다. 이벤트 처리기가 활성 상태가 아닐 때 호출되면, 반환 값은 `None`입니다.

**xmlparser.ExternalEntityParserCreate(*context*[, *encoding*])**
  부모 구문 분석기가 구문 분석한 내용이 참조하는 외부 구문 분석된 엔티티를 구문 분석하는 데 사용할 수 있는 “자식” 구문 분석기를 만듭니다. *context* 매개 변수는 아래 설명된 [`ExternalEntityRefHandler()`](#xml.parsers.expat.xmlparser.ExternalEntityRefHandler "xml.parsers.expat.xmlparser.ExternalEntityRefHandler") 처리기 함수에 전달된 문자열이어야 합니다. 자식 구문 분석기는 [`ordered_attributes`](#xml.parsers.expat.xmlparser.ordered_attributes "xml.parsers.expat.xmlparser.ordered_attributes")와 [`specified_attributes`](#xml.parsers.expat.xmlparser.specified_attributes "xml.parsers.expat.xmlparser.specified_attributes")가 이 구문 분석기의 값으로 설정된 상태로 만들어집니다.

**xmlparser.SetParamEntityParsing(*flag*)**
  매개 변수 엔티티(외부 DTD 부분 집합을 포함합니다)의 구문 분석을 제어합니다. 가능한 *flag* 값은 `XML_PARAM_ENTITY_PARSING_NEVER`, `XML_PARAM_ENTITY_PARSING_UNLESS_STANDALONE` 및 `XML_PARAM_ENTITY_PARSING_ALWAYS`입니다. 플래그 설정에 성공하면 참을 반환합니다.

**xmlparser.UseForeignDTD([*flag*])**
  *flag*에 대해 참값(기본값)으로 이를 호출하면 Expat이 대체 DTD를 로드할 수 있도록 모든 인자를 [`None`](../builtins/constants.md#None "None")으로 [`ExternalEntityRefHandler`](#xml.parsers.expat.xmlparser.ExternalEntityRefHandler "xml.parsers.expat.xmlparser.ExternalEntityRefHandler")를 호출하도록 합니다. 문서에 문서 형 선언이 포함되어 있지 않으면, `ExternalEntityRefHandler`는 여전히 호출되지만, [`StartDoctypeDeclHandler`](#xml.parsers.expat.xmlparser.StartDoctypeDeclHandler "xml.parsers.expat.xmlparser.StartDoctypeDeclHandler")와 [`EndDoctypeDeclHandler`](#xml.parsers.expat.xmlparser.EndDoctypeDeclHandler "xml.parsers.expat.xmlparser.EndDoctypeDeclHandler")는 호출되지 않습니다.

  *flag*에 대해 거짓 값을 전달하면 참값을 전달한 이전 호출이 취소되지만, 그렇지 않으면 효과가 없습니다.

  이 메서드는 [`Parse()`](#xml.parsers.expat.xmlparser.Parse "xml.parsers.expat.xmlparser.Parse")나 [`ParseFile()`](#xml.parsers.expat.xmlparser.ParseFile "xml.parsers.expat.xmlparser.ParseFile") 메서드가 호출되기 전에만 호출 할 수 있습니다; 이들 중 어느 것이라도 호출된 후에 호출하면 [`code`](code.md#module-code "code: Facilities to implement read-eval-print loops.") 어트리뷰트가 `errors.codes[errors.XML_ERROR_CANT_CHANGE_FEATURE_ONCE_PARSING]`로 설정된 [`ExpatError`](#xml.parsers.expat.ExpatError "xml.parsers.expat.ExpatError")가 발생합니다.

**xmlparser.SetReparseDeferralEnabled(*enabled*)**
  경고

  `SetReparseDeferralEnabled(False)` 호출은 아래에 자세히 설명하는 것처럼 보안에 영향을 줍니다. `SetReparseDeferralEnabled` 메서드를 사용하기 전에 이러한 결과를 반드시 이해하세요.

  Expat 2.6.0은 “재구문 분석 유예(reparse deferral)”라는 보안 메커니즘을 도입했습니다. 이제 큰 토큰을 다시 구문 분석하는 데 걸리는 이차 실행 시간으로 인해 서비스 거부가 발생하는 대신, 완료되지 않은 토큰을 다시 구문 분석하는 것이 충분한 양의 입력에 도달할 때까지 기본적으로 지연됩니다. 이 지연으로 인해, Expat에 푸시된 입력 청크의 크기에 따라서는 등록된 처리기가 구문 분석기에 새 입력을 푸시한 직후에 더는 호출되지 않을 수 있습니다. 즉각적인 피드백을 원하면서 큰 토큰으로 인한 서비스 거부를 막는 책임도 떠맡으려는 경우에는, `SetReparseDeferralEnabled(False)`를 호출하면 현재 Expat 구문 분석기 인스턴스에 대해 일시적으로 또는 완전히 재구문 분석 유예를 비활성화합니다. `SetReparseDeferralEnabled(True)`를 호출하면 재구문 분석 유예를 다시 활성화할 수 있습니다.

  `SetReparseDeferralEnabled()`는 보안 수정으로 일부 이전 CPython 릴리스에 백포트 되었습니다. 다양한 파이썬 버전에서 실행되는 코드에서 사용한다면 [`hasattr()`](../builtins/functions.md#hasattr "hasattr")을 사용하여 사용 가능 여부를 확인하세요.

  버전 3.13에 추가.

**xmlparser.GetReparseDeferralEnabled()**
  주어진 Expat 구문 분석기 인스턴스에 대해 재구문 분석 유예가 현재 활성화되어 있는지를 반환합니다.

  버전 3.13에 추가.

`xmlparser` 객체에는 몇 가지 일반적인 XML 취약점에 대한 보호를 조정하는 다음 메서드가 있습니다.

**xmlparser.SetBillionLaughsAttackProtectionActivationThreshold(*threshold*, */*)**
  [billion laughs](https://en.wikipedia.org/wiki/Billion_laughs_attack) 공격에 대한 보호를 활성화하는 데 필요한 출력 바이트 수를 설정합니다.

  출력 바이트 수에는 엔티티 확장과 DTD 파일 읽기로 인한 증폭이 포함됩니다.

  구문 분석기 객체의 보호 활성화 임곗값은 보통 8 MiB이지만, 실제 기본값은 하부 Expat 라이브러리에 따라 다릅니다.

  이 메서드가 [non-root](#xmlparser-non-root) 구문 분석기에서 호출되면 [`ExpatError`](#xml.parsers.expat.ExpatError "xml.parsers.expat.ExpatError")가 발생합니다. 해당하는 [`lineno`](#xml.parsers.expat.ExpatError.lineno "xml.parsers.expat.ExpatError.lineno")와 [`offset`](#xml.parsers.expat.ExpatError.offset "xml.parsers.expat.ExpatError.offset")은 특별한 의미가 없을 수 있으므로 사용하지 않아야 합니다.

  `SetBillionLaughsAttackProtectionActivationThreshold()`는 보안 수정으로 일부 이전 CPython 릴리스에 백포트 되었습니다. 다양한 파이썬 버전에서 실행되는 코드에서 사용한다면 [`hasattr()`](../builtins/functions.md#hasattr "hasattr")을 사용하여 사용 가능 여부를 확인하세요.

  참고

  4 MiB 미만의 활성화 임곗값은 DITA 1.3 페이로드에 대한 지원을 망가뜨리는 것으로 알려져 있으므로 권장하지 않습니다.

  버전 3.15에 추가.

**xmlparser.SetBillionLaughsAttackProtectionMaximumAmplification(*max_factor*, */*)**
  [billion laughs](https://en.wikipedia.org/wiki/Billion_laughs_attack) 공격에 대한 보호를 위해 허용되는 최대 증폭 계수를 설정합니다.

  증폭 계수는 구문 분석하는 동안 `(direct + indirect) / direct`로 계산됩니다. 여기서 `direct`는 구문 분석에서 기본 문서로부터 읽은 바이트 수이고, `indirect`는 엔티티를 확장하고 외부 DTD 파일을 읽어서 추가된 바이트 수입니다.

  *max_factor* 값은 NaN이 아닌 1.0 이상의 [`float`](../builtins/functions.md#float "float") 값이어야 합니다. 실제로 작고 무해한 파일에서 전체 페이로드에 대해서는 15,000, 구문 분석 중간에는 30,000에 이르는 최대 증폭 계수가 관찰된 바 있습니다. 특히, 거짓 양성을 피하기 위해 활성화 임곗값을 신중하게 선택해야 합니다.

  구문 분석기 객체의 최대 증폭 계수는 보통 100이지만, 실제 기본값은 하부 Expat 라이브러리에 따라 다릅니다.

  이 메서드가 [non-root](#xmlparser-non-root) 구문 분석기에서 호출되거나 *max_factor*가 유효한 범위를 벗어나면 [`ExpatError`](#xml.parsers.expat.ExpatError "xml.parsers.expat.ExpatError")가 발생합니다. 해당하는 [`lineno`](#xml.parsers.expat.ExpatError.lineno "xml.parsers.expat.ExpatError.lineno")와 [`offset`](#xml.parsers.expat.ExpatError.offset "xml.parsers.expat.ExpatError.offset")은 특별한 의미가 없을 수 있으므로 사용하지 않아야 합니다.

  `SetBillionLaughsAttackProtectionMaximumAmplification()`은 보안 수정으로 일부 이전 CPython 릴리스에 백포트 되었습니다. 다양한 파이썬 버전에서 실행되는 코드에서 사용한다면 [`hasattr()`](../builtins/functions.md#hasattr "hasattr")을 사용하여 사용 가능 여부를 확인하세요.

  참고

  최대 증폭 계수는 [`SetBillionLaughsAttackProtectionActivationThreshold()`](#xml.parsers.expat.xmlparser.SetBillionLaughsAttackProtectionActivationThreshold "xml.parsers.expat.xmlparser.SetBillionLaughsAttackProtectionActivationThreshold")로 조정할 수 있는 임곗값을 초과한 경우에만 고려됩니다.

  버전 3.15에 추가.

**xmlparser.SetAllocTrackerActivationThreshold(*threshold*, */*)**
  불균형한 RAM 사용에 대한 보호를 활성화하는 데 필요한 동적 메모리의 할당된 바이트 수를 설정합니다.

  구문 분석기 객체의 할당 활성화 임곗값은 보통 64 MiB이지만, 실제 기본값은 하부 Expat 라이브러리에 따라 다릅니다.

  이 메서드가 [non-root](#xmlparser-non-root) 구문 분석기에서 호출되면 [`ExpatError`](#xml.parsers.expat.ExpatError "xml.parsers.expat.ExpatError")가 발생합니다. 해당하는 [`lineno`](#xml.parsers.expat.ExpatError.lineno "xml.parsers.expat.ExpatError.lineno")와 [`offset`](#xml.parsers.expat.ExpatError.offset "xml.parsers.expat.ExpatError.offset")은 특별한 의미가 없을 수 있으므로 사용하지 않아야 합니다.

  `SetAllocTrackerActivationThreshold()`는 보안 수정으로 일부 이전 CPython 릴리스에 백포트 되었습니다. 다양한 파이썬 버전에서 실행되는 코드에서 사용한다면 [`hasattr()`](../builtins/functions.md#hasattr "hasattr")을 사용하여 사용 가능 여부를 확인하세요.

  버전 3.15에 추가.

**xmlparser.SetAllocTrackerMaximumAmplification(*max_factor*, */*)**
  직접 입력과 할당된 동적 메모리 바이트 간의 최대 증폭 계수를 설정합니다.

  증폭 계수는 구문 분석하는 동안 `allocated / direct`로 계산됩니다. 여기서 `direct`는 구문 분석에서 기본 문서로부터 읽은 바이트 수이고, `allocated`는 구문 분석기 계층 구조에서 할당된 동적 메모리의 바이트 수입니다.

  *max_factor* 값은 NaN이 아닌 1.0 이상의 [`float`](../builtins/functions.md#float "float") 값이어야 합니다. 실제로 무해한 파일에서도 구문 분석이 시작되는 시점 근처에서는 100.0보다 큰 증폭 계수가 관찰될 수 있습니다. 특히, 거짓 양성을 피하기 위해 활성화 임곗값을 신중하게 선택해야 합니다.

  구문 분석기 객체의 최대 증폭 계수는 보통 100이지만, 실제 기본값은 하부 Expat 라이브러리에 따라 다릅니다.

  이 메서드가 [non-root](#xmlparser-non-root) 구문 분석기에서 호출되거나 *max_factor*가 유효한 범위를 벗어나면 [`ExpatError`](#xml.parsers.expat.ExpatError "xml.parsers.expat.ExpatError")가 발생합니다. 해당하는 [`lineno`](#xml.parsers.expat.ExpatError.lineno "xml.parsers.expat.ExpatError.lineno")와 [`offset`](#xml.parsers.expat.ExpatError.offset "xml.parsers.expat.ExpatError.offset")은 특별한 의미가 없을 수 있으므로 사용하지 않아야 합니다.

  `SetAllocTrackerMaximumAmplification()`은 보안 수정으로 일부 이전 CPython 릴리스에 백포트 되었습니다. 다양한 파이썬 버전에서 실행되는 코드에서 사용한다면 [`hasattr()`](../builtins/functions.md#hasattr "hasattr")을 사용하여 사용 가능 여부를 확인하세요.

  참고

  최대 증폭 계수는 [`SetAllocTrackerActivationThreshold()`](#xml.parsers.expat.xmlparser.SetAllocTrackerActivationThreshold "xml.parsers.expat.xmlparser.SetAllocTrackerActivationThreshold")로 조정할 수 있는 임곗값을 초과한 경우에만 고려됩니다.

  버전 3.15에 추가.

`xmlparser` 객체에는 다음과 같은 어트리뷰트가 있습니다:

**xmlparser.buffer_size**
  [`buffer_text`](#xml.parsers.expat.xmlparser.buffer_text "xml.parsers.expat.xmlparser.buffer_text")가 참일 때 사용되는 버퍼의 크기. 이 어트리뷰트에 새로운 정숫값을 대입하여 새로운 버퍼 크기를 설정할 수 있습니다. 크기가 변경되면 버퍼가 플러시 됩니다.

**xmlparser.buffer_text**
  이 값을 참으로 설정하면 `xmlparser` 객체가 Expat에서 반환한 텍스트 내용을 버퍼링하여 가능할 때마다 [`CharacterDataHandler()`](#xml.parsers.expat.xmlparser.CharacterDataHandler "xml.parsers.expat.xmlparser.CharacterDataHandler") 콜백을 여러 번 호출하지 않도록 합니다. Expat은 일반적으로 모든 줄 끝에서 문자 데이터를 덩어리로 나누기 때문에 성능을 크게 향상할 수 있습니다. 이 어트리뷰트는 기본적으로 거짓이며, 언제든지 변경될 수 있습니다. 거짓일 때, 줄 넘김이 없는 데이터도 덩어리노 나뉠 수 있음에 유의하십시오.

**xmlparser.buffer_used**
  [`buffer_text`](#xml.parsers.expat.xmlparser.buffer_text "xml.parsers.expat.xmlparser.buffer_text")가 활성화되면, 버퍼에 저장된 바이트 수. 이 바이트열은 UTF-8로 인코딩된 텍스트를 나타냅니다. `buffer_text`가 거짓이면 이 어트리뷰트는 의미가 없습니다.

**xmlparser.ordered_attributes**
  이 어트리뷰트를 0이 아닌 정수로 설정하면 어트리뷰트가 딕셔너리가 아닌 리스트로 보고됩니다. 어트리뷰트는 문서 텍스트에서 발견된 순서대로 표시됩니다. 각 어트리뷰트에 대해, 두 가지 리스트 항목이 표시됩니다: 어트리뷰트 이름과 어트리뷰트 값. (이 모듈의 이전 버전도 이 형식을 사용했습니다.) 기본적으로, 이 어트리뷰트는 거짓입니다; 언제든지 변경될 수 있습니다.

**xmlparser.specified_attributes**
  0이 아닌 정수로 설정되면, 구문 분석기는 문서 인스턴스에 지정된 어트리뷰트만 보고하고 어트리뷰트 선언에서 파생된 어트리뷰트는 보고하지 않습니다. 이를 설정한 응용 프로그램은 XML 프로세서의 동작에 대한 표준을 준수하기 위해 선언에서 사용 가능한 추가 정보를 사용할 때 특히 주의해야 합니다. 기본적으로, 이 어트리뷰트는 거짓입니다; 언제든지 변경될 수 있습니다.

**xmlparser.intern**
  요소와 어트리뷰트의 이름을 인턴(intern)하는 데 사용되는 딕셔너리. [`ParserCreate()`](#xml.parsers.expat.ParserCreate "xml.parsers.expat.ParserCreate")의 *intern* 인자로 전달된 딕셔너리이거나, 이 구문 분석기를 위해 만들어진 새 딕셔너리입니다.

**xmlparser.namespace_prefixes**
  참값으로 설정되고 이름 공간 처리가 활성화되어 있으면, 이름 공간 접두사가 확장된 이름의 세 번째 부분으로 보고되며, 이름 공간 구분자로 구분됩니다. 접두사가 없는 이름은 영향을 받지 않습니다. 기본적으로 이 어트리뷰트는 거짓입니다. 언제든지 변경할 수 있습니다.

다음 어트리뷰트는 `xmlparser` 객체가 만난 가장 최근 에러와 관련된 값을 포함하며, 일단 `Parse()`나 `ParseFile()`에 대한 호출이 [`xml.parsers.expat.ExpatError`](#xml.parsers.expat.ExpatError "xml.parsers.expat.ExpatError") 예외를 발생시켰을 때만 올바른 값을 갖습니다.

**xmlparser.ErrorByteIndex**
  에러가 발생한 바이트 인덱스.

**xmlparser.ErrorCode**
  문제를 지정하는 숫자 코드. 이 값은 [`ErrorString()`](#xml.parsers.expat.ErrorString "xml.parsers.expat.ErrorString") 함수에 전달되거나, `errors` 객체에 정의된 상수 중 하나와 비교될 수 있습니다.

**xmlparser.ErrorColumnNumber**
  에러가 발생한 열 번호.

**xmlparser.ErrorLineNumber**
  에러가 발생한 줄 번호.

다음 어트리뷰트는 `xmlparser` 객체의 현재 구문 분석 위치와 관련된 값을 포함합니다. 구문 분석 이벤트를 보고하는 콜백 중에, 이들은 이벤트를 생성한 첫 번째 문자 시퀀스의 위치를 나타냅니다. 콜백 외부에서 호출되면, 표시된 위치는 마지막 구문 분석 이벤트 바로 다음입니다 (관련 콜백이 있는지에 관계없이).

**xmlparser.CurrentByteIndex**
  구문 분석기 입력의 현재 바이트 인덱스.

**xmlparser.CurrentColumnNumber**
  구문 분석기 입력의 현재 열 번호.

**xmlparser.CurrentLineNumber**
  구문 분석기 입력의 현재 줄 번호.

설정할 수 있는 처리기 목록은 다음과 같습니다. `xmlparser` 객체 *o*에 처리기를 설정하려면, `o.handlername = func`를 사용하십시오. *handlername*은 다음 목록에서 취해야 하며, *func*는 올바른 수의 인자를 받아들이는 콜러블 객체여야 합니다. 달리 명시되지 않는 한, 인자는 모두 문자열입니다.

**xmlparser.XmlDeclHandler(*version*, *encoding*, *standalone*)**
  XML 선언이 구문 분석될 때 호출됩니다. XML 선언은 적용 가능한 XML 권고안 버전, 문서 텍스트의 인코딩, 그리고 선택적인 “standalone” 선언에 대한 (선택적인) 선언입니다. *version*과 *encoding*은 문자열이고, *standalone*은 문서가 독립적(standalone)이라고 선언되었으면 `1`, 독립적이지 않다고 선언되었으면 `0`, standalone 절이 생략되었으면 `-1`입니다.

**xmlparser.StartDoctypeDeclHandler(*doctypeName*, *systemId*, *publicId*, *has_internal_subset*)**
  Expat이 문서 유형 선언(`<!DOCTYPE ...`)의 구문 분석을 시작할 때 호출됩니다. *doctypeName*은 표시된 그대로 제공됩니다. *systemId*와 *publicId* 매개변수는 지정된 경우 시스템 식별자와 공개 식별자를 제공하고, 생략된 경우 `None`입니다. *has_internal_subset*은 문서에 내부 문서 선언 부분집합이 포함되어 있으면 참입니다.

**xmlparser.EndDoctypeDeclHandler()**
  Expat이 문서 유형 선언의 구문 분석을 마쳤을 때 호출됩니다.

**xmlparser.ElementDeclHandler(*name*, *model*)**
  각 엘리먼트 형 선언마다 한 번씩 호출됩니다. *name*은 엘리먼트 형의 이름이고, *model*은 콘텐츠 모델의 표현입니다.

**xmlparser.AttlistDeclHandler(*elname*, *attname*, *type*, *default*, *required*)**
  요소 유형에 대해 선언된 각 어트리뷰트마다 호출됩니다. 어트리뷰트 목록 선언이 세 개의 어트리뷰트를 선언하면, 이 처리기는 어트리뷰트마다 한 번씩 세 번 호출됩니다. *elname*은 선언이 적용되는 요소의 이름이고 *attname*은 선언된 어트리뷰트의 이름입니다. 어트리뷰트 유형은 *type*으로 전달되는 문자열입니다: `'CDATA'`, `'ID'`, `'IDREF'`, `'IDREFS'`, `'ENTITY'`, `'ENTITIES'`, `'NMTOKEN'` 또는 `'NMTOKENS'`, `'(x|y)'`와 같은 열거형, 또는 `'NOTATION(n1|n2)'`와 같은 표기법 목록. *default*는 문서 인스턴스에서 어트리뷰트를 지정하지 않았을 때 사용되는 어트리뷰트의 기본값을 제공하거나, 기본값이 없으면(`#IMPLIED` 값) `None`입니다. 문서 인스턴스에서 어트리뷰트를 반드시 제공해야 하면, *required*는 참입니다.

**xmlparser.StartElementHandler(*name*, *attributes*)**
  모든 엘리먼트의 시작에서 호출됩니다. *name*은 엘리먼트 이름을 포함하는 문자열이고, *attributes*는 엘리먼트 어트리뷰트입니다. [`ordered_attributes`](#xml.parsers.expat.xmlparser.ordered_attributes "xml.parsers.expat.xmlparser.ordered_attributes")가 참이면, 이것은 리스트입니다 (자세한 설명은 `ordered_attributes`를 참조하십시오). 그렇지 않으면 이름을 값으로 매핑하는 딕셔너리입니다.

**xmlparser.EndElementHandler(*name*)**
  모든 엘리먼트의 끝에서 호출됩니다.

**xmlparser.ProcessingInstructionHandler(*target*, *data*)**
  모든 처리 명령어(processing instruction)에서 호출됩니다.

**xmlparser.CharacterDataHandler(*data*)**
  문자 데이터에 대해 호출됩니다. 일반 문자 데이터, CDATA 표시 내용 및 무시할 수 있는 공백에 대해 호출됩니다. 이들을 구별해야 하는 응용 프로그램은 [`StartCdataSectionHandler`](#xml.parsers.expat.xmlparser.StartCdataSectionHandler "xml.parsers.expat.xmlparser.StartCdataSectionHandler"), [`EndCdataSectionHandler`](#xml.parsers.expat.xmlparser.EndCdataSectionHandler "xml.parsers.expat.xmlparser.EndCdataSectionHandler") 및 [`ElementDeclHandler`](#xml.parsers.expat.xmlparser.ElementDeclHandler "xml.parsers.expat.xmlparser.ElementDeclHandler") 콜백을 사용하여 필요한 정보를 수집할 수 있습니다. 문자 데이터는 짧더라도 덩어리로 묶일 수 있어서 [`CharacterDataHandler()`](#xml.parsers.expat.xmlparser.CharacterDataHandler "xml.parsers.expat.xmlparser.CharacterDataHandler")에 대한 호출을 여러 번 받을 수 있음에 유의하십시오. 이를 피하려면 [`buffer_text`](#xml.parsers.expat.xmlparser.buffer_text "xml.parsers.expat.xmlparser.buffer_text") 인스턴스 어프리뷰트를 `True`로 설정하십시오.

**xmlparser.UnparsedEntityDeclHandler(*entityName*, *base*, *systemId*, *publicId*, *notationName*)**
  구문 분석되지 않은 (NDATA) 엔티티 선언에 대해 호출됩니다. 이 처리기가 설정되지 않으면, 그러한 선언은 [`EntityDeclHandler`](#xml.parsers.expat.xmlparser.EntityDeclHandler "xml.parsers.expat.xmlparser.EntityDeclHandler")로 보고되며, 새 코드에서는 후자를 선호합니다. (Expat 라이브러리의 하부 함수는 더는 사용되지 않는다고 선언되었습니다.)

**xmlparser.EntityDeclHandler(*entityName*, *is_parameter_entity*, *value*, *base*, *systemId*, *publicId*, *notationName*)**
  모든 엔티티 선언에 대해 호출됩니다. 매개변수 엔티티와 내부 엔티티의 경우, *value*는 엔티티의 선언된 내용을 제공하는 문자열입니다. 외부 엔티티의 경우 `None`입니다. *notationName* 매개변수는 구문 분석된 엔티티의 경우 `None`이고, 구문 분석되지 않은 엔티티의 경우 표기법의 이름입니다. *is_parameter_entity*는 엔티티가 매개변수 엔티티이면 참이고, 일반 엔티티이면 거짓입니다 (대부분의 응용 프로그램은 일반 엔티티에만 신경 쓰면 됩니다).

**xmlparser.NotationDeclHandler(*notationName*, *base*, *systemId*, *publicId*)**
  표기법 선언에 대해 호출됩니다. *notationName*, *base*, *systemId* 및 *publicId*는 주어지면 문자열입니다. 공용 식별자를 생략하면, *publicId*는 `None`이 됩니다.

**xmlparser.StartNamespaceDeclHandler(*prefix*, *uri*)**
  엘리먼트에 이름 공간 선언이 포함되어 있으면 호출됩니다. 이름 공간 선언은 선언이 배치된 엘리먼트에 대한 [`StartElementHandler`](#xml.parsers.expat.xmlparser.StartElementHandler "xml.parsers.expat.xmlparser.StartElementHandler") 가 호출되기 전에 처리됩니다.

**xmlparser.EndNamespaceDeclHandler(*prefix*)**
  이름 공간 선언이 포함된 엘리먼트에 대해 닫기 태그에 도달하면 호출됩니다. 이는 각 이름 공간 선언 스코프의 시작을 나타내기 위해 [`StartNamespaceDeclHandler`](#xml.parsers.expat.xmlparser.StartNamespaceDeclHandler "xml.parsers.expat.xmlparser.StartNamespaceDeclHandler") 가 호출된 순서와 반대로 엘리먼트의 각 이름 공간 선언에 대해 한 번씩 호출됩니다. 이 처리기에 대한 호출은 엘리먼트의 끝을 위한 해당 [`EndElementHandler`](#xml.parsers.expat.xmlparser.EndElementHandler "xml.parsers.expat.xmlparser.EndElementHandler") 이후에 수행됩니다.

**xmlparser.CommentHandler(*data*)**
  주석에 대해 호출됩니다. *data*는 주석의 텍스트이며, 선행 `'<!-``-'`와 후행 `'-``->'`를 제외합니다.

**xmlparser.StartCdataSectionHandler()**
  CDATA 섹션의 시작에서 호출됩니다. CDATA 섹션의 구문적 시작과 종료를 식별할 수 있으려면 이것과 [`EndCdataSectionHandler`](#xml.parsers.expat.xmlparser.EndCdataSectionHandler "xml.parsers.expat.xmlparser.EndCdataSectionHandler") 가 필요합니다.

**xmlparser.EndCdataSectionHandler()**
  CDATA 섹션의 끝에서 호출됩니다.

**xmlparser.DefaultHandler(*data*)**
  적용 가능한 처리기가 지정되지 않은 XML 문서의 모든 문자에 대해 호출됩니다. 이것은 보고될 수 있지만, 처리기가 제공되지 않은 구성의 일부인 문자를 의미합니다.

**xmlparser.DefaultHandlerExpand(*data*)**
  이것은 [`DefaultHandler`](#xml.parsers.expat.xmlparser.DefaultHandler "xml.parsers.expat.xmlparser.DefaultHandler")와 같지만, 내부 엔티티의 확장을 막지 않습니다. 엔티티 참조는 기본 처리기로 전달되지 않습니다.

**xmlparser.NotStandaloneHandler()**
  XML 문서가 독립형 문서로 선언되지 않은 경우 호출됩니다. 외부 부분 집합이나 파라미터 엔티티에 대한 참조가 있지만, XML 선언에서 XML 선언이 standalone을 `yes`로 설정하지 않은 경우에 발생합니다. 이 처리기가 `0`을 반환하면, 구문 분석기는 `XML_ERROR_NOT_STANDALONE` 에러를 발생시킵니다. 이 처리기가 설정되지 않으면, 이 조건에 대해 구문 분석기가 예외를 발생시키지 않습니다.

**xmlparser.ExternalEntityRefHandler(*context*, *base*, *systemId*, *publicId*)**
  경고

  `xmlparser`를 사용자가 제공한 XML 콘텐츠와 함께 사용하는 경우, 로컬 파일 및/또는 네트워크에 액세스하는 처리기를 구현하면 [외부 엔티티 공격](https://en.wikipedia.org/wiki/XML_external_entity_attack)에 대한 취약점이 생길 수 있습니다. 이 처리기를 구현하기 전에 [위협 모델](https://en.wikipedia.org/wiki/Threat_model)을 숙고해 주세요.

  외부 엔티티에 대한 참조에 대해 호출됩니다. *base*는 [`SetBase()`](#xml.parsers.expat.xmlparser.SetBase "xml.parsers.expat.xmlparser.SetBase")에 대한 이전 호출에서 설정한 현재 베이스입니다. 공용과 시스템 식별자, *systemId* 및 *publicId*는 지정되면 문자열입니다; 공용 식별자가 제공되지 않으면 *publicId*는 `None`이 됩니다. *context* 값은 불투명하며 아래 설명된 대로만 사용해야 합니다.

  외부 엔티티를 구문 분석하려면, 이 처리기를 구현해야 합니다. `ExternalEntityParserCreate(context)`를 사용하여 서브 구문 분석기를 만들고, 적절한 콜백으로 초기화하고, 엔티티를 구문 분석해야 합니다. 이 처리기는 정수를 반환해야 합니다; `0`을 반환하면, 구문 분석기는 `XML_ERROR_EXTERNAL_ENTITY_HANDLING` 에러를 발생시키고, 그렇지 않으면 구문 분석이 계속됩니다.

  이 처리기가 제공되지 않으면, 외부 엔티티는 제공된다면 [`DefaultHandler`](#xml.parsers.expat.xmlparser.DefaultHandler "xml.parsers.expat.xmlparser.DefaultHandler") 콜백에 의해 보고됩니다.

**xmlparser.SkippedEntityHandler(*entityName*, *is_parameter_entity*)**
  구문 분석기가 엔티티의 선언을 읽지 않았기 때문에 확장되지 않은 엔티티 참조에 대해 호출됩니다. 이것은 외부 DTD 부분집합이나 외부 매개변수 엔티티가 구문 분석되지 않을 때 발생합니다. *is_parameter_entity*는 매개변수 엔티티의 경우 참이고 일반 엔티티의 경우 거짓입니다.

## ExpatError 예외

[`ExpatError`](#xml.parsers.expat.ExpatError "xml.parsers.expat.ExpatError") 예외에는 여러 가지 흥미로운 어트리뷰트가 있습니다:

**ExpatError.code**
  특정 에러에 대한 Expat의 내부 에러 번호. [`errors.messages`](#xml.parsers.expat.errors.messages "xml.parsers.expat.errors.messages") 딕셔너리는 이러한 에러 번호를 Expat의 에러 메시지에 매핑합니다. 예를 들면:

  ```python
  from xml.parsers.expat import ParserCreate, ExpatError, errors

  p = ParserCreate()
  try:
      p.Parse(some_xml_document)
  except ExpatError as err:
      print("Error:", errors.messages[err.code])
  ```

  [`errors`](#module-xml.parsers.expat.errors "xml.parsers.expat.errors") 모듈은 에러 메시지 상수와 이러한 메시지를 에러 코드로 역 매핑하는 딕셔너리 [`codes`](#xml.parsers.expat.errors.codes "xml.parsers.expat.errors.codes")도 제공합니다, 아래를 참조하십시오.

**ExpatError.lineno**
  에러가 감지된 줄 번호. 첫 번째 줄은 `1`로 번호가 매겨집니다.

**ExpatError.offset**
  에러가 발생한 줄에서의 문자 오프셋. 첫 번째 열의 번호는 `0`입니다.

## 예

다음 프로그램은 인자를 출력하기만 하는 세 개의 처리기를 정의합니다.

```python
import xml.parsers.expat

# 3개의 처리기 함수
def start_element(name, attrs):
    print('Start element:', name, attrs)
def end_element(name):
    print('End element:', name)
def char_data(data):
    print('Character data:', repr(data))

p = xml.parsers.expat.ParserCreate()

p.StartElementHandler = start_element
p.EndElementHandler = end_element
p.CharacterDataHandler = char_data

p.Parse("""<?xml version="1.0"?>
<parent id="top"><child1 name="paul">Text goes here</child1>
<child2 name="fred">More text</child2>
</parent>""", 1)
```

이 프로그램의 출력은 다음과 같습니다:

```python
Start element: parent {'id': 'top'}
Start element: child1 {'name': 'paul'}
Character data: 'Text goes here'
End element: child1
Character data: '\n'
Start element: child2 {'name': 'fred'}
Character data: 'More text'
End element: child2
Character data: '\n'
End element: parent
```

## 콘텐츠 모델 기술

콘텐츠 모델은 중첩된 튜플을 사용하여 기술됩니다. 각 튜플에는 네 가지 값이 있습니다: 형, 수량 지정자(quantifier), 이름 및 자식 튜플. 자식은 단순히 추가의 콘텐츠 모델 기술입니다.

처음 두 필드의 값은 `xml.parsers.expat.model` 모듈에 정의된 상수입니다. 이 상수는 모델 유형 그룹과 한정자 그룹의 두 그룹으로 모을 수 있습니다.

모델 형 그룹의 상수는 다음과 같습니다:

**xml.parsers.expat.model.XML_CTYPE_ANY**
  모델 이름으로 명명된 엘리먼트가 콘텐츠 모델 `ANY`를 갖도록 선언되었습니다.

**xml.parsers.expat.model.XML_CTYPE_CHOICE**
  명명된 엘리먼트가 여러 옵션 중에서 선택할 수 있도록 합니다; 이것은 `(A | B | C)`와 같은 콘텐츠 모델에 사용됩니다.

**xml.parsers.expat.model.XML_CTYPE_EMPTY**
  `EMPTY`로 선언된 엘리먼트는 이 모델 형을 갖습니다.

**xml.parsers.expat.model.XML_CTYPE_MIXED**
  이름이 지정된 요소는 문자 데이터를 허용하며, 선택적으로 이름이 지정된 자식이 사이사이에 섞일 수 있습니다. 이것은 `(#PCDATA)`와 `\ (#PCDATA | A | B)*`같은 콘텐츠 모델에 사용됩니다.

**xml.parsers.expat.model.XML_CTYPE_NAME**
  모델이 `A`의 경우처럼 단일 요소의 이름을 지정합니다.

**xml.parsers.expat.model.XML_CTYPE_SEQ**
  일련의 모델이 차례로 나타나는 모델은 이 모델 형으로 표시됩니다. `(A, B, C)`와 같은 모델에 사용됩니다.

수량 지정자 그룹의 상수는 다음과 같습니다:

**xml.parsers.expat.model.XML_CQUANT_NONE**
  수정자가 제공되지 않아서, `A`와 같이, 정확히 한 번만 나타날 수 있습니다.

**xml.parsers.expat.model.XML_CQUANT_OPT**
  모델은 선택적입니다: `A?` 와 같이, 한 번만 나타나거나 전혀 나타나지 않을 수 있습니다.

**xml.parsers.expat.model.XML_CQUANT_PLUS**
  모델은 한 번 이상 발생해야 합니다 (`A+`처럼).

**xml.parsers.expat.model.XML_CQUANT_REP**
  `A*`와 같이, 모델은 0번 이상 나타나야 합니다.

## Expat 에러 상수

다음 상수는 `xml.parsers.expat.errors` 모듈에서 제공됩니다. 이 상수들은 에러가 발생했을 때 발생하는 `ExpatError` 예외 객체의 일부 어트리뷰트를 해석하는 데 유용합니다. 하위 호환성을 이유로 상수의 값은 숫자 에러 *코드*가 아니라 에러 *메시지*이므로, 예외의 [`code`](code.md#module-code "code: Facilities to implement read-eval-print loops.") 어트리뷰트를 `errors.codes[errors.XML_ERROR_CONSTANT_NAME]`과 비교하여 해석합니다.

`errors` 모듈에는 다음과 같은 어트리뷰트가 있습니다:

**xml.parsers.expat.errors.codes**
  문자열 설명을 에러 코드에 매핑하는 딕셔너리.

  버전 3.2에 추가.

**xml.parsers.expat.errors.messages**
  숫자 에러 코드를 문자열 설명에 매핑하는 딕셔너리.

  버전 3.2에 추가.

**xml.parsers.expat.errors.XML_ERROR_ASYNC_ENTITY**

**xml.parsers.expat.errors.XML_ERROR_ATTRIBUTE_EXTERNAL_ENTITY_REF**
  어트리뷰트 값의 엔티티 참조가 내부 엔티티 대신 외부 엔티티를 참조합니다.

**xml.parsers.expat.errors.XML_ERROR_BAD_CHAR_REF**
  문자 참조가 XML에서 잘못된 문자를 가리킵니다 (예를 들어, 문자 `0` 또는 ‘`&#0;`’).

**xml.parsers.expat.errors.XML_ERROR_BINARY_ENTITY_REF**
  엔티티 참조가 표기법으로 선언된 엔티티를 참조해서, 구문 분석할 수 없습니다.

**xml.parsers.expat.errors.XML_ERROR_DUPLICATE_ATTRIBUTE**
  시작 태그에서 어트리뷰트가 두 번 이상 사용되었습니다.

**xml.parsers.expat.errors.XML_ERROR_INCORRECT_ENCODING**

**xml.parsers.expat.errors.XML_ERROR_INVALID_TOKEN**
  입력 바이트를 문자에 올바르게 대입할 수 없을 때 발생합니다; 예를 들어, UTF-8 입력 스트림의 NUL 바이트(값 `0`).

**xml.parsers.expat.errors.XML_ERROR_JUNK_AFTER_DOC_ELEMENT**
  문서 엘리먼트 다음에 공백 이외의 것이 나타났습니다.

**xml.parsers.expat.errors.XML_ERROR_MISPLACED_XML_PI**
  입력 데이터의 시작 이외의 곳에서 XML 선언이 발견되었습니다.

**xml.parsers.expat.errors.XML_ERROR_NO_ELEMENTS**
  문서에 요소가 없습니다 (XML은 모든 문서가 정확히 하나의 최상위 수준 요소를 포함할 것을 요구합니다).

**xml.parsers.expat.errors.XML_ERROR_NO_MEMORY**
  Expat이 내부적으로 메모리를 할당하지 못했습니다.

**xml.parsers.expat.errors.XML_ERROR_PARAM_ENTITY_REF**
  파라미터 엔티티 참조가 허용되지 않는 위치에서 발견되었습니다.

**xml.parsers.expat.errors.XML_ERROR_PARTIAL_CHAR**
  입력에서 불완전한 문자가 발견되었습니다.

**xml.parsers.expat.errors.XML_ERROR_RECURSIVE_ENTITY_REF**
  엔티티 참조가 같은 엔티티에 대한 다른 참조를 포함합니다; 어쩌면 다른 이름을 통해서, 그리고 어쩌면 간접적으로.

**xml.parsers.expat.errors.XML_ERROR_SYNTAX**
  지정되지 않은 구문 에러를 만났습니다.

**xml.parsers.expat.errors.XML_ERROR_TAG_MISMATCH**
  종료 태그가 가장 안쪽에 있는 시작 태그와 일치하지 않습니다.

**xml.parsers.expat.errors.XML_ERROR_UNCLOSED_TOKEN**
  어떤 토큰이 (가령 시작 태그) 스트림이 끝나기 전에 닫히지 않았거나 다음 토큰을 만났습니다.

**xml.parsers.expat.errors.XML_ERROR_UNDEFINED_ENTITY**
  정의되지 않은 엔티티를 참조했습니다.

**xml.parsers.expat.errors.XML_ERROR_UNKNOWN_ENCODING**
  문서 인코딩을 Expat에서 지원하지 않습니다.

**xml.parsers.expat.errors.XML_ERROR_UNCLOSED_CDATA_SECTION**
  CDATA 표시 섹션이 닫히지 않았습니다.

**xml.parsers.expat.errors.XML_ERROR_EXTERNAL_ENTITY_HANDLING**

**xml.parsers.expat.errors.XML_ERROR_NOT_STANDALONE**
  문서가 XML 선언에서 자신을 “독립형”으로 선언했지만 구문 분석기가 독립형이 아니라고 결정했으며 `NotStandaloneHandler` 가 설정되고 `0`을 반환했습니다.

**xml.parsers.expat.errors.XML_ERROR_UNEXPECTED_STATE**

**xml.parsers.expat.errors.XML_ERROR_ENTITY_DECLARED_IN_PE**

**xml.parsers.expat.errors.XML_ERROR_FEATURE_REQUIRES_XML_DTD**
  DTD 지원이 함께 컴파일되어야 하는 연산이 요청되었지만, Expat이 DTD 지원 없이 구성되었습니다. 이것은 `xml.parsers.expat` 모듈의 표준 빌드에서는 절대 보고되지 않아야 합니다.

**xml.parsers.expat.errors.XML_ERROR_CANT_CHANGE_FEATURE_ONCE_PARSING**
  구문 분석이 시작된 후에 구문 분석이 시작되기 전에만 변경할 수 있는 동작 변경이 요청되었습니다. 이것은 (현재) `UseForeignDTD()`에 의해서만 발생합니다.

**xml.parsers.expat.errors.XML_ERROR_UNBOUND_PREFIX**
  이름 공간 처리가 활성화되었을 때 선언되지 않은 접두사가 발견되었습니다.

**xml.parsers.expat.errors.XML_ERROR_UNDECLARING_PREFIX**
  문서가 접두사와 연관된 이름 공간 선언을 제거하려고 했습니다.

**xml.parsers.expat.errors.XML_ERROR_INCOMPLETE_PE**
  파라미터 엔티티에 불완전한 마크업이 포함되어 있습니다.

**xml.parsers.expat.errors.XML_ERROR_XML_DECL**
  XML 선언을 구문 분석하는 중에 에러가 발생했습니다.

**xml.parsers.expat.errors.XML_ERROR_TEXT_DECL**
  외부 엔티티에 있는 텍스트 선언을 구문 분석하는 중 에러가 발생했습니다.

**xml.parsers.expat.errors.XML_ERROR_PUBLICID**
  허용되지 않는 문자가 공용 id에서 발견되었습니다.

**xml.parsers.expat.errors.XML_ERROR_SUSPENDED**
  일시 중지된 구문 분석기에 작업이 요청되었지만, 허용되지 않습니다. 여기에는 추가 입력을 제공하거나 구문 분석기를 중지하려는 시도가 포함됩니다.

**xml.parsers.expat.errors.XML_ERROR_NOT_SUSPENDED**
  구문 분석기가 일시 중지되지 않았을 때 구문 분석기를 재개하려고 했습니다.

**xml.parsers.expat.errors.XML_ERROR_ABORTED**
  이것은 파이썬 응용 프로그램에 보고되어서는 안 됩니다.

**xml.parsers.expat.errors.XML_ERROR_FINISHED**
  입력을 구문 분석하는 것을 종료한 구문 분석기에 작업을 요청했지만, 허용되지 않습니다. 여기에는 추가 입력을 제공하거나 구문 분석기를 중지하려는 시도가 포함됩니다.

**xml.parsers.expat.errors.XML_ERROR_SUSPEND_PE**

**xml.parsers.expat.errors.XML_ERROR_RESERVED_PREFIX_XML**
  예약된 이름 공간 접두사 `xml`의 선언을 취소하거나 이를 다른 이름 공간 URI에 연결하려고 시도했습니다.

**xml.parsers.expat.errors.XML_ERROR_RESERVED_PREFIX_XMLNS**
  예약된 이름 공간 접두사 `xmlns`를 선언하거나 선언을 취소하려고 시도했습니다.

**xml.parsers.expat.errors.XML_ERROR_RESERVED_NAMESPACE_URI**
  예약된 이름 공간 접두사 `xml`과 `xmlns` 중 하나의 URI를 다른 이름 공간 접두사에 연결하려고 시도했습니다.

**xml.parsers.expat.errors.XML_ERROR_INVALID_ARGUMENT**
  이것은 파이썬 응용 프로그램에 보고되어서는 안 됩니다.

**xml.parsers.expat.errors.XML_ERROR_NO_BUFFER**
  이것은 파이썬 응용 프로그램에 보고되어서는 안 됩니다.

**xml.parsers.expat.errors.XML_ERROR_AMPLIFICATION_LIMIT_BREACH**
  (DTD와 엔티티로 인한) 입력 증폭 계수의 한계를 넘었습니다.

**xml.parsers.expat.errors.XML_ERROR_NOT_STARTED**
  구문 분석기가 시작되기 전에 중지하거나 일시 중단하려고 시도했습니다.

  버전 3.14에 추가.

각주

[[1](#id1)]

XML 출력에 포함된 인코딩 문자열은 적절한 표준을 준수해야 합니다. 예를 들어, “UTF-8”은 유효하지만, “UTF8”은 유효하지 않습니다. <https://www.w3.org/TR/2006/REC-xml11-20060816/#NT-EncodingDecl> 과 <https://www.iana.org/assignments/character-sets/character-sets.xhtml> 을 참조하십시오.
