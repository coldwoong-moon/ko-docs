<!-- 원문: https://docs.pydantic.dev/2.14/changelog/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

<!-- markdownlint-disable no-bare-urls -->
<!-- markdownlint-disable descriptive-link-text -->
<!-- markdownlint-disable-next-line first-line-heading -->

## v2.14.4 (2026-11-19)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.14.4)

### 변경 사항

#### 패키징

* jiter를 v0.19.0으로 업그레이드 ([@Viicos](https://github.com/Viicos), [#14247](https://github.com/pydantic/pydantic/pull/14247)). 이전 jiter 릴리스에서 생긴 메모리 문제를 해결합니다.

#### 변경

* `@deprecated` 클래스의 서브클래스를 JSON 스키마에서 사용 중단으로 표시하지 않음 ([@Viicos](https://github.com/Viicos), [#14325](https://github.com/pydantic/pydantic/pull/14325))

#### 성능

* UTC `TzInfo` 인스턴스 캐시 ([@Viicos](https://github.com/Viicos), [#14256](https://github.com/pydantic/pydantic/pull/14256))
* 스키마가 하나뿐인 대안(alternatives)의 스키마 중복 제거를 건너뜀 ([@fredheir](https://github.com/fredheir), [#14274](https://github.com/pydantic/pydantic/pull/14274))

#### 수정

* 직렬화 JSON 스키마에서 `InitVar` 필드 제외 ([@Alvi-Rahman](https://github.com/Alvi-Rahman), [#14223](https://github.com/pydantic/pydantic/pull/14223))
* `pydantic-core`의 GC 추적에 관한 문제 추가 수정 ([@Viicos](https://github.com/Viicos), [#14253](https://github.com/pydantic/pydantic/pull/14253))
* 유효성 검사 제약 조건이 `Decimal` JSON 스키마로 새어 나가던 문제 수정 ([@aidxhxr](https://github.com/aidxhxr), [#14254](https://github.com/pydantic/pydantic/pull/14254))
* 필드 별칭이 추가 kwargs에 쓰이는 이름과 같을 때의 모델 시그니처 수정 ([@aidxhxr](https://github.com/aidxhxr), [#14255](https://github.com/pydantic/pydantic/pull/14255))
* 타입 표현에서 `Callable` 매개변수의 표시 수정 ([@aidxhxr](https://github.com/aidxhxr), [#14261](https://github.com/pydantic/pydantic/pull/14261))
* `complex`에 대해 유효성 검사 시점의 `strict=True`를 존중 ([@Viicos](https://github.com/Viicos), [#14293](https://github.com/pydantic/pydantic/pull/14293))
* 누락된 타입 별칭 인수를 타입 매개변수 기본값으로 채움 ([@Viicos](https://github.com/Viicos), [#14324](https://github.com/pydantic/pydantic/pull/14324))

### 새로운 기여자

* [@Alvi-Rahman](https://github.com/Alvi-Rahman)님이 [#14223](https://github.com/pydantic/pydantic/pull/14223)에서 처음으로 기여했습니다
* [@aidxhxr](https://github.com/aidxhxr)님이 [#14254](https://github.com/pydantic/pydantic/pull/14254)에서 처음으로 기여했습니다
* [@fredheir](https://github.com/fredheir)님이 [#14274](https://github.com/pydantic/pydantic/pull/14274)에서 처음으로 기여했습니다

## v2.14.3 (2026-11-04)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.14.3)

### 변경 사항

#### 패키징

* GraalPy 3.13용 휠 빌드 ([@msimacek](https://github.com/msimacek), [#14136](https://github.com/pydantic/pydantic/pull/14136))

  이전 v2.14.2 릴리스는 GraalPy 3.11 휠을 배포했으나 PyO3 버전 업그레이드 때문에 작동하지 않았습니다. CI 워크플로 문제로 인해 배포 전에 휠이 테스트되지 않았습니다. 이제 이 문제는 수정되었습니다. v2.14.3부터는 GraalPy 3.11 휠을 더 이상 배포하지 않으며, 기존 3.12 휠과 함께 GraalPy 3.13 휠을 배포합니다.

#### 성능

* 고정 타입 핸들러의 스키마 생성 개선 ([@alexmojaki](https://github.com/alexmojaki), [#14130](https://github.com/pydantic/pydantic/pull/14130))
* 내장 스칼라에 대해 일반 스키마 디스패치를 건너뜀 ([@alexmojaki](https://github.com/alexmojaki), [#14141](https://github.com/pydantic/pydantic/pull/14141))
* 어노테이션이 비어 있을 때 어노테이션 핸들러 설정을 건너뜀 ([@alexmojaki](https://github.com/alexmojaki), [#14149](https://github.com/pydantic/pydantic/pull/14149))
* 시퀀스에 인덱스별 `include`/`exclude`를 사용할 때 직렬화 시간이 제곱으로 늘어나던 문제 수정 ([@Viicos](https://github.com/Viicos), [#14160](https://github.com/pydantic/pydantic/pull/14160))
* 직렬화 중 `None`을 확인할 때 타입 조회를 피함 ([@Viicos](https://github.com/Viicos), [#14167](https://github.com/pydantic/pydantic/pull/14167))
* 모델 직렬화 성능 개선 ([@Viicos](https://github.com/Viicos), [#14171](https://github.com/pydantic/pydantic/pull/14171))
* dict 직렬화 성능 개선 ([@Viicos](https://github.com/Viicos), [#14172](https://github.com/pydantic/pydantic/pull/14172))
* 직렬화 중 타입 추론 성능 개선 ([@Viicos](https://github.com/Viicos), [#14173](https://github.com/pydantic/pydantic/pull/14173))
* 유효성 검사 중 기본값을 사용할 때 필드 이름 복제를 피함 ([@Viicos](https://github.com/Viicos), [#14175](https://github.com/pydantic/pydantic/pull/14175))
* `model_config` 어노테이션을 평가하지 않음 ([@Viicos](https://github.com/Viicos), [#14195](https://github.com/pydantic/pydantic/pull/14195))
* `GroupedMetadata` 어노테이션을 펼칠 때 느린 런타임 `Protocol` 확인을 피함 ([@Viicos](https://github.com/Viicos), [#14196](https://github.com/pydantic/pydantic/pull/14196))
* 내부적으로 가벼운 `@contextmanager` 구현 사용 ([@Viicos](https://github.com/Viicos), [#14199](https://github.com/pydantic/pydantic/pull/14199))

#### 수정

* `pydantic-core`의 GC 추적에 관한 여러 문제 수정 ([@Viicos](https://github.com/Viicos), [#13819](https://github.com/pydantic/pydantic/pull/13819))
* `unless-none` 필드 직렬화기의 직렬화 JSON 스키마에 `null` 포함 ([@Kropiunig](https://github.com/Kropiunig), [#13848](https://github.com/pydantic/pydantic/pull/13848))
* `defer_build`를 사용하는 모델을 복사하거나 언피클할 때의 `RecursionError` 수정 ([@Viicos](https://github.com/Viicos), [#14115](https://github.com/pydantic/pydantic/pull/14115))
* 지원되지 않는 `Field()` 어트리뷰트에서 쓰이지 않는 `default_factory` 확인 제거 ([@owtaylor](https://github.com/owtaylor), [#14129](https://github.com/pydantic/pydantic/pull/14129))
* 유효성 검사 중 문자열이 아닌 추가 키를 허용하지 않음 ([@Viicos](https://github.com/Viicos), [#14135](https://github.com/pydantic/pydantic/pull/14135))
* 깊게 중첩된 데이터가 순환 참조로 보고되던 문제 수정 ([@Viicos](https://github.com/Viicos), [#14164](https://github.com/pydantic/pydantic/pull/14164))

### 새로운 기여자

* [@owtaylor](https://github.com/owtaylor)님이 [#14129](https://github.com/pydantic/pydantic/pull/14129)에서 처음으로 기여했습니다

## v2.14.2 (2026-10-29)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.14.2)

### 변경 사항

#### 패키징

* PyO3를 0.30.1로, jiter를 0.18.0으로 업그레이드하고 `PyFrozenDict` 사용 ([@Viicos](https://github.com/Viicos), [#14003](https://github.com/pydantic/pydantic/pull/14003))
* speedate를 v0.18.0으로 업그레이드 ([@Viicos](https://github.com/Viicos), [#14007](https://github.com/pydantic/pydantic/pull/14007))
* PyPy 8.0용 `pydantic-core` 휠 배포(`pp80` ABI) ([@Viicos](https://github.com/Viicos), [#14083](https://github.com/pydantic/pydantic/pull/14083))

#### 성능

* 모델 필드 유효성 검사 중 Python 튜플 할당을 피함 ([@Viicos](https://github.com/Viicos), [#13955](https://github.com/pydantic/pydantic/pull/13955))
* 중첩된 유니언 직렬화 중 값의 repr을 지연 호출 ([@Viicos](https://github.com/Viicos), [#14082](https://github.com/pydantic/pydantic/pull/14082))
* 필드 데코레이터가 없으면 데코레이터 필드 확인을 건너뜀 ([@alexmojaki](https://github.com/alexmojaki), [#14111](https://github.com/pydantic/pydantic/pull/14111))
* 작은 JSON 모델 필드 버퍼의 힙 할당을 피함 ([@alexmojaki](https://github.com/alexmojaki), [#14113](https://github.com/pydantic/pydantic/pull/14113))

#### 수정

* 이터레이션 방식의 JSON 유효성 검사를 Python 방식과 일관되게 함 ([@davidhewitt](https://github.com/davidhewitt), [#13275](https://github.com/pydantic/pydantic/pull/13275))

  JSON 유효성 검사는 이제 필드 조회와 추가 데이터를 Python 유효성 검사와 같은 방식으로 처리합니다. 특히 사용되지 않은 별칭이나 필드 이름에만 일치하는 키는 이제 조용히 버려지지 않고 추가 데이터로 취급됩니다:

    ```python
    from pydantic import BaseModel, ConfigDict
    from pydantic.alias_generators import to_camel


    class Page(BaseModel):
        model_config = ConfigDict(extra='forbid', alias_generator=to_camel)

        page_size: int = 10


    Page.model_validate_json('{"page_size": 50}')
    # Before: Page(page_size=10)
    # After: ValidationError (extra_forbidden)
    ```

  동작 변경의 전체 목록은 [풀 리퀘스트](https://github.com/pydantic/pydantic/pull/13275)를 참고하세요.

* 별도 모듈에 정의된 제네릭 클래스의 언피클 수정 ([@Viicos](https://github.com/Viicos), [#13994](https://github.com/pydantic/pydantic/pull/13994))
* 유효성 검사 JSON 스키마에서 명시적인 `by_alias`가 `validate_by_alias`를 재정의하도록 지원 ([@Viicos](https://github.com/Viicos), [#13997](https://github.com/pydantic/pydantic/pull/13997))
* 지연된 빈 모델에서 mypy 플러그인이 비정상 종료하던 문제 수정 ([@ilevkivskyi](https://github.com/ilevkivskyi), [#14027](https://github.com/pydantic/pydantic/pull/14027))
* `PydanticUseDefault`로 유효하지 않은 기본값을 검사할 때의 무한 재귀 수정 ([@Viicos](https://github.com/Viicos), [#14028](https://github.com/pydantic/pydantic/pull/14028))
* `validate_strings()`에 재귀 방지 구현 ([@Viicos](https://github.com/Viicos), [#14029](https://github.com/pydantic/pydantic/pull/14029))
* `Sequence` 직렬화에서 네임드 튜플 지원 ([@Viicos](https://github.com/Viicos), [#14033](https://github.com/pydantic/pydantic/pull/14033))
* URL 타입의 동등성 비교에서 `preserve_empty_path`를 고려 ([@Viicos](https://github.com/Viicos), [#14035](https://github.com/pydantic/pydantic/pull/14035))
* `PydanticCustomError`와 사용자 정의 오류를 담은 `ValidationError`의 피클링 수정 ([@Viicos](https://github.com/Viicos), [#14051](https://github.com/pydantic/pydantic/pull/14051))
* 중첩된 클래스와 함수에서 어트리뷰트 독스트링을 추출하지 않음 ([@Viicos](https://github.com/Viicos), [#14052](https://github.com/pydantic/pydantic/pull/14052))
* 매개변수화된 제네릭 모델을 다시 빌드할 때 전방 어노테이션 평가와 타입 변수 치환 수정 ([@Viicos](https://github.com/Viicos), [#14054](https://github.com/pydantic/pydantic/pull/14054))
* 매개변수화된 제네릭에서 `Self` 해석 수정 ([@Viicos](https://github.com/Viicos), [#14065](https://github.com/pydantic/pydantic/pull/14065))
* `extra=allow`인 `TypedDict`와 데이터클래스에서 필드 이름과 일치하는 추가 데이터를 무시 ([@Viicos](https://github.com/Viicos), [#14090](https://github.com/pydantic/pydantic/pull/14090))
* 유효성 검사 중 매핑의 `max_length` 제약 조건 확인 ([@Viicos](https://github.com/Viicos), [#14092](https://github.com/pydantic/pydantic/pull/14092))
* 자기 참조 모델의 깊은 복사 수정 ([@Viicos](https://github.com/Viicos), [#14116](https://github.com/pydantic/pydantic/pull/14116))

## v2.14.1 (2026-10-11)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.14.1)

### 변경 사항

#### 성능

* 모델 필드 유효성 검사 중 Python 튜플 할당을 피함 ([@Viicos](https://github.com/Viicos), [#13955](https://github.com/pydantic/pydantic/pull/13955))
* 모델 유효성 검사에서 불필요한 추가 dict 할당을 피함 ([@Viicos](https://github.com/Viicos), [#13956](https://github.com/pydantic/pydantic/pull/13956))

#### 수정

* 가변 키워드가 있는 `arguments-v3` 스키마 수정 ([@Viicos](https://github.com/Viicos), [#13954](https://github.com/pydantic/pydantic/pull/13954))
* Python 3.10.0에서 `ForwardRef`의 `TypeError` 수정 ([@Viicos](https://github.com/Viicos), [#13964](https://github.com/pydantic/pydantic/pull/13964))
* `TypedDict`에서 상속을 통한 `closed`와 `extra_items` 지원 ([@Viicos](https://github.com/Viicos), [#13967](https://github.com/pydantic/pydantic/pull/13967))
* Python `Decimal` 유효성 검사기에서 `max_digits`의 정수부 자릿수 제한 적용 ([@Viicos](https://github.com/Viicos), [#13972](https://github.com/pydantic/pydantic/pull/13972))
* `timedelta`에 대해 범위를 벗어난 int 입력 거부 ([@Viicos](https://github.com/Viicos), [#13973](https://github.com/pydantic/pydantic/pull/13973))
* `Sequence` 유효성 검사에서 네임드 튜플 지원 ([@Viicos](https://github.com/Viicos), [#13978](https://github.com/pydantic/pydantic/pull/13978))

## v2.14.0 (2026-10-08)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.14.0)

### 변경 사항

v2.14 릴리스의 주요 내용은 [블로그 게시물](https://pydantic.dev/articles/pydantic-v2-14-release)에서 볼 수 있습니다. 이 릴리스에는 여러 사소한 변경([버전 정책](https://pydantic.dev/docs/validation/2.14/get-started/version-policy/#pydantic-v2)에 따라 호환성을 깨지 않는 변경으로 간주되는 것)도 포함되어 있습니다. 업그레이드하기 전에 꼭 살펴보세요.

이 릴리스는 Python 3.9 지원을 중단하고 Python 3.15 지원을 추가합니다.

#### 새 기능

* `fraction`과 `timedelta` 코어 스키마에 `multiple_of` 제약 조건 지원 추가 ([@Viicos](https://github.com/Viicos), [#13873](https://github.com/pydantic/pydantic/pull/13873))
* `create_model()`에 `__namespace__` 매개변수 추가 ([@Viicos](https://github.com/Viicos), [#13895](https://github.com/pydantic/pydantic/pull/13895))

#### 변경

* `ordered-dict` 코어 스키마 추가 ([@Viicos](https://github.com/Viicos), [#13796](https://github.com/pydantic/pydantic/pull/13796))
* `counter` 코어 스키마 추가 ([@Viicos](https://github.com/Viicos), [#13824](https://github.com/pydantic/pydantic/pull/13824))
* `model_config` 어트리뷰트를 변경하지 않음 ([@Viicos](https://github.com/Viicos), [#13825](https://github.com/pydantic/pydantic/pull/13825))
* `NameEmail` 유효성 검사에서 줄바꿈 거부 ([@Viicos](https://github.com/Viicos), [#13897](https://github.com/pydantic/pydantic/pull/13897))

#### 수정

* 두 유효성 검사 모드 모두에서 enum 생성자 호출 ([@Viicos](https://github.com/Viicos), [#13792](https://github.com/pydantic/pydantic/pull/13792))
* 예외를 발생시키지 않던 문서 예제를 수정하고 사용되지 않는 `string_sub_type` 오류 코드 제거 ([@Viicos](https://github.com/Viicos), [#13821](https://github.com/pydantic/pydantic/pull/13821))
* `ByteSize` 유효성 검사 중 `OverflowError` 포착 ([@Viicos](https://github.com/Viicos), [#13850](https://github.com/pydantic/pydantic/pull/13850))
* `multiple_of` 제약 조건이 양수일 것을 요구 ([@Viicos](https://github.com/Viicos), [#13862](https://github.com/pydantic/pydantic/pull/13862))
* 스키마 생성 중 필드 이름과 모델 타입 스택을 항상 팝(pop)함 ([@saquibjawedbit](https://github.com/saquibjawedbit), [#13859](https://github.com/pydantic/pydantic/pull/13859))
* 독스트링 추출 중 `TypeError`를 매끄럽게 처리 ([@Viicos](https://github.com/Viicos), [#13874](https://github.com/pydantic/pydantic/pull/13874))
* JSON 스키마에서 표준 라이브러리 데이터클래스와 `TypedDict`의 구성 전파 수정 ([@Viicos](https://github.com/Viicos), [#13891](https://github.com/pydantic/pydantic/pull/13891))
* 직렬화 추론에서 `ser_json_timedelta`를 모든 datetime 타입에 적용하지 않음 ([@Viicos](https://github.com/Viicos), [#13892](https://github.com/pydantic/pydantic/pull/13892))
* JSON 스키마 기본값을 일관된 구성으로 인코딩 ([@Viicos](https://github.com/Viicos), [#13893](https://github.com/pydantic/pydantic/pull/13893))
* `Field()`의 `init`과 `kw_only=False`를 표준 라이브러리 데이터클래스 필드로 전파 ([@Viicos](https://github.com/Viicos), [#13898](https://github.com/pydantic/pydantic/pull/13898))
* 표준 라이브러리 데이터클래스의 JSON 스키마에서 전파된 extra 구성을 존중 ([@Viicos](https://github.com/Viicos), [#13899](https://github.com/pydantic/pydantic/pull/13899))
* `ZoneInfo` 유효성 검사 중 OS 오류 처리 ([@Viicos](https://github.com/Viicos), [#13912](https://github.com/pydantic/pydantic/pull/13912))
* `Decimal` 유효성 검사 중 예외 처리 ([@Viicos](https://github.com/Viicos), [#13940](https://github.com/pydantic/pydantic/pull/13940))
* 직렬화 추론 중 불완전한 타입을 다시 빌드 ([@Viicos](https://github.com/Viicos), [#13922](https://github.com/pydantic/pydantic/pull/13922))
* `Fraction` 유효성 검사에서 큰 지수 거부 ([@Viicos](https://github.com/Viicos), [#13944](https://github.com/pydantic/pydantic/pull/13944))
* 다중 호스트 URL에서 URL 접두사를 여러 번 검사하지 않도록 함 ([@Viicos](https://github.com/Viicos), [#13945](https://github.com/pydantic/pydantic/pull/13945))

### 새로운 기여자

* [@saquibjawedbit](https://github.com/saquibjawedbit)님이 [#13859](https://github.com/pydantic/pydantic/pull/13859)에서 처음으로 기여했습니다

## v2.14.0b2 (2026-09-09)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.14.0b2)

### 변경 사항

이 사전 릴리스는 [`frozendict`](https://docs.python.org/3.15/library/stdtypes.html#frozendict) 지원, [`TypeForm`](https://docs.python.org/3.15/library/typing.html#typing.TypeForm) 활용, [`MISSING` 센티널](https://pydantic.dev/docs/validation/latest/concepts/types/#missing-sentinel) 타입의 안정화 등 Python 3.15 고유 기능을 완전히 지원합니다.

#### 새 기능

* 모든 `CoreSchema`를 직렬화로 사용할 수 있도록 허용 ([@Viicos](https://github.com/Viicos), [#13680](https://github.com/pydantic/pydantic/pull/13680))
* [`frozendict`](https://docs.python.org/3.15/library/stdtypes.html#frozendict) 타입 지원 추가 ([@Viicos](https://github.com/Viicos), [#13634](https://github.com/pydantic/pydantic/pull/13634))
* `defaultdict`의 기본 팩토리로 `dict`, `frozendict`, `frozenset` 허용 ([@Viicos](https://github.com/Viicos), [#13623](https://github.com/pydantic/pydantic/pull/13623))
* [`TypeForm`](https://docs.python.org/3.15/library/typing.html#typing.TypeForm) 지원 추가 ([@Viicos](https://github.com/Viicos), [#13459](https://github.com/pydantic/pydantic/pull/13459))

  타입 폼이 기대되는 곳에서 정적 타입 검사를 지원합니다. 예를 들어 타입 어댑터는 다음과 같습니다:

    ```python
    from pydantic import TypeAdapter

    ta = TypeAdapter(int | str)
    assert_type(ta.validate_python(1), int | str)
    ```

* 지연 임포트 지원 추가 ([@Viicos](https://github.com/Viicos), [#13776](https://github.com/pydantic/pydantic/pull/13776))
* `MISSING` 센티널 안정화 ([@Viicos](https://github.com/Viicos), [#13782](https://github.com/pydantic/pydantic/pull/13782))

  [`MISSING` 센티널](https://pydantic.dev/docs/validation/dev/concepts/types/#missing-sentinel)은 더 이상 실험적 기능이 아니며, `from pydantic import MISSING`으로 임포트할 수 있습니다.

#### 변경

* JSON 스키마를 생성할 때 `ser_json_temporal`을 고려 ([@shashiKundur1](https://github.com/shashiKundur1), [#13665](https://github.com/pydantic/pydantic/pull/13665))
* `validate_by_alias`가 `False`일 때 `__signature__`에 필드 이름 사용 ([@jaideeppyne](https://github.com/jaideeppyne), [#13730](https://github.com/pydantic/pydantic/pull/13730))
* `deque` 코어 스키마 추가 ([@Viicos](https://github.com/Viicos), [#13757](https://github.com/pydantic/pydantic/pull/13757))
* 유효성 검사 오류에서 `MISSING`을 유효한 값으로 언급하지 않음 ([@Viicos](https://github.com/Viicos), [#13779](https://github.com/pydantic/pydantic/pull/13779))
* `Decimal` JSON 스키마의 `pattern` 제약 조건 리팩터링 ([@Viicos](https://github.com/Viicos), [#13672](https://github.com/pydantic/pydantic/pull/13672))

#### 성능

* 타입 참조 로직 리팩터링 ([@Viicos](https://github.com/Viicos), [#13643](https://github.com/pydantic/pydantic/pull/13643))
* `GenerateSchema.generate_schema()` 디스패치 성능 개선 ([@Viicos](https://github.com/Viicos), [#13614](https://github.com/pydantic/pydantic/pull/13614))
* 스키마 수집 로직을 `pydantic-core`로 이동 ([@Viicos](https://github.com/Viicos), [#13725](https://github.com/pydantic/pydantic/pull/13725))
* `FieldInfo` 생성 성능 개선 ([@Viicos](https://github.com/Viicos), [#13726](https://github.com/pydantic/pydantic/pull/13726))

#### 수정

* PEP 695 타입 별칭에서 콜러블 판별자 지원 수정 ([@Viicos](https://github.com/Viicos), [#13604](https://github.com/pydantic/pydantic/pull/13604))
* 실험적 파이프라인에서 컴파일된 패턴의 `re.Pattern` 인스턴스 보존 ([@soma0212](https://github.com/soma0212), [#13611](https://github.com/pydantic/pydantic/pull/13611))
* 일부 `pydantic-core` 구조체 필드에서 누락된 GC 순회 수정 ([@Viicos](https://github.com/Viicos), [#13624](https://github.com/pydantic/pydantic/pull/13624))
* `pydantic-core`의 `GeneralFieldsSerializer`에서 누락된 GC 순회 수정 ([@Viicos](https://github.com/Viicos), [#13629](https://github.com/pydantic/pydantic/pull/13629))
* `bool` 판별자의 JSON 스키마 판별자 매핑 키 수정 ([@remi-fongaufier](https://github.com/remi-fongaufier), [#13632](https://github.com/pydantic/pydantic/pull/13632))
* 파이프라인 API에서 다른 제약 조건의 적용 수정 ([@Viicos](https://github.com/Viicos), [#13659](https://github.com/pydantic/pydantic/pull/13659))
* 판별 유니언에서 단독 `None` 어노테이션 지원 ([@Viicos](https://github.com/Viicos), [#13667](https://github.com/pydantic/pydantic/pull/13667))
* wrap 유효성 검사기가 있을 때 런타임 별칭 유효성 검사 구성을 존중 ([@Viicos](https://github.com/Viicos), [#13668](https://github.com/pydantic/pydantic/pull/13668))
* `exclude_if`가 있는 계산된 필드를 JSON 스키마의 필수 필드에서 제외 ([@Bishwas-py](https://github.com/Bishwas-py), [#13563](https://github.com/pydantic/pydantic/pull/13563))
* JSON 스키마 생성에서 `TypeAdapter`의 구성 사용 ([@Viicos](https://github.com/Viicos), [#13676](https://github.com/pydantic/pydantic/pull/13676))
* `@validate_call`에서 `populate_by_name` 지원 ([@Viicos](https://github.com/Viicos), [#13691](https://github.com/pydantic/pydantic/pull/13691))
* 비밀(secret) 필드에 대해 `None` 직렬화 허용 ([@Viicos](https://github.com/Viicos), [#13699](https://github.com/pydantic/pydantic/pull/13699))
* 직렬화기가 호출되지 않은 경우 include/exclude를 버리지 않음 ([@Viicos](https://github.com/Viicos), [#13702](https://github.com/pydantic/pydantic/pull/13702))
* 직렬화용 시간 형식을 유효성 검사 JSON 스키마에 적용하지 않음 ([@MLuc24](https://github.com/MLuc24), [#13711](https://github.com/pydantic/pydantic/pull/13711))
* JSON 스키마에 `str_min_length`와 `str_max_length` 구성 반영 ([@MLuc24](https://github.com/MLuc24), [#13714](https://github.com/pydantic/pydantic/pull/13714))
* `extra='allow'`로 대입할 때 `None`으로 설정된 클래스 어트리뷰트를 존재하는 것으로 취급 ([@Kropiunig](https://github.com/Kropiunig), [#13718](https://github.com/pydantic/pydantic/pull/13718))
* `validate_by_alias`가 `False`일 때 유효성 검사 JSON 스키마에서 필드 이름 사용 ([@MLuc24](https://github.com/MLuc24), [#13717](https://github.com/pydantic/pydantic/pull/13717))
* decimal 유효성 검사에서 정규화에 의존하지 않음 ([@Viicos](https://github.com/Viicos), [#13742](https://github.com/pydantic/pydantic/pull/13742))
* JSON 스키마 기본값을 계산하려 할 때 발생하는 모든 예외 처리 ([@Viicos](https://github.com/Viicos), [#13741](https://github.com/pydantic/pydantic/pull/13741))
* 순환 임포트가 있을 때 Mypy 플러그인이 비정상 종료하던 문제 수정 ([@Viicos](https://github.com/Viicos), [#13767](https://github.com/pydantic/pydantic/pull/13767))
* `datetime` 모듈의 타입에 지원되는 제약 조건 수정 ([@Viicos](https://github.com/Viicos), [#13768](https://github.com/pydantic/pydantic/pull/13768))
* 제약 조건과 코어 스키마가 허용하는 값 사이의 불일치 수정 ([@Viicos](https://github.com/Viicos), [#13772](https://github.com/pydantic/pydantic/pull/13772))
* `@validate_call`에서 `self`를 매개변수로 사용할 수 있도록 허용 ([@Viicos](https://github.com/Viicos), [#13773](https://github.com/pydantic/pydantic/pull/13773))
* 프리 스레딩(freethreaded) 빌드의 경쟁 상태 수정 ([@Viicos](https://github.com/Viicos), [#13785](https://github.com/pydantic/pydantic/pull/13785))

### 새로운 기여자

* [@soma0212](https://github.com/soma0212)님이 [#13611](https://github.com/pydantic/pydantic/pull/13611)에서 처음으로 기여했습니다
* [@remi-fongaufier](https://github.com/remi-fongaufier)님이 [#13632](https://github.com/pydantic/pydantic/pull/13632)에서 처음으로 기여했습니다
* [@shashiKundur1](https://github.com/shashiKundur1)님이 [#13665](https://github.com/pydantic/pydantic/pull/13665)에서 처음으로 기여했습니다
* [@MLuc24](https://github.com/MLuc24)님이 [#13711](https://github.com/pydantic/pydantic/pull/13711)에서 처음으로 기여했습니다
* [@jaideeppyne](https://github.com/jaideeppyne)님이 [#13730](https://github.com/pydantic/pydantic/pull/13730)에서 처음으로 기여했습니다

## v2.14.0b1 (2026-08-06)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.14.0b1)

### 변경 사항

2.14 버전의 첫 베타 릴리스로, 몇 가지 새 기능과 모델 빌드 성능 개선을 제공합니다.

이 릴리스는 Python 3.15를 처음으로 초기 지원하지만, 3.15 고유 기능이 아직 모두 지원되지는 않습니다.

#### 패키징

* 에이전트 스킬 추가 ([@Viicos](https://github.com/Viicos), [#13193](https://github.com/pydantic/pydantic/pull/13193))

#### 새 기능

* `EllipsisType` 지원 추가 ([@Viicos](https://github.com/Viicos), [#13484](https://github.com/pydantic/pydantic/pull/13484))
* Python 3.15 초기 지원 추가 ([@Viicos](https://github.com/Viicos), [#13587](https://github.com/pydantic/pydantic/pull/13587))

#### 변경

* 매개변수화 중 제네릭 클래스에서 `__slots__`를 채움 ([@Viicos](https://github.com/Viicos), [#13243](https://github.com/pydantic/pydantic/pull/13243))
* Mypy 플러그인에서 명시적 `Any` 사용을 피함 ([@Viicos](https://github.com/Viicos), [#13196](https://github.com/pydantic/pydantic/pull/13196))
* `pydantic-core`에서 `Fraction` 타입 지원 ([@Viicos](https://github.com/Viicos), [#13339](https://github.com/pydantic/pydantic/pull/13339))
* `SecretStr`와 `SecretBytes` 타입에 상수 시간 비교 사용 ([@Viicos](https://github.com/Viicos), [#13518](https://github.com/pydantic/pydantic/pull/13518))
* 파이프라인 API에서 제약 조건 적용 수정 ([@Viicos](https://github.com/Viicos), [#13516](https://github.com/pydantic/pydantic/pull/13516))
* 코어 스키마 생성에서 타입 조회 로직 최적화 ([@Viicos](https://github.com/Viicos), [#13573](https://github.com/pydantic/pydantic/pull/13573))
* `named-tuple` 코어 스키마 추가 ([@Viicos](https://github.com/Viicos), [#13505](https://github.com/pydantic/pydantic/pull/13505))
* 유효하지 않은 `index_key` 직렬화 wrap 핸들러에 대해 명시적인 `TypeError` 발생 ([@Viicos](https://github.com/Viicos), [#13506](https://github.com/pydantic/pydantic/pull/13506))

#### 성능

* `ModelPrivateAttr.default_factory_takes_validated_data` 프로퍼티 캐시 ([@Viicos](https://github.com/Viicos), [#13390](https://github.com/pydantic/pydantic/pull/13390))
* 모델 클래스 빌드에 미세 최적화 도입 ([@dmontagu](https://github.com/dmontagu), [#13540](https://github.com/pydantic/pydantic/pull/13540))
* `ModelMetaclass`에서 어노테이션을 평가할 때 `FORWARDREF`보다 `Format.VALUE`를 먼저 시도 ([@Viicos](https://github.com/Viicos), [#13584](https://github.com/pydantic/pydantic/pull/13584))
* 코어 스키마 생성에서 타입 조회 로직 최적화 ([@Viicos](https://github.com/Viicos), [#13573](https://github.com/pydantic/pydantic/pull/13573))
* `gather_schemas_for_cleaning()`에서 코어 스키마의 지수적 순회를 피함 ([@dmontagu](https://github.com/dmontagu), [#13523](https://github.com/pydantic/pydantic/pull/13523))

#### 수정

* 거짓으로 평가되는 `AliasGenerator` 출력도 유효성 검사 ([@jiyujie2006](https://github.com/jiyujie2006), [#13248](https://github.com/pydantic/pydantic/pull/13248))
* 스키마 정리에서 재귀적인 `'definitions-ref'` 스키마를 해석하지 않음 ([@Viicos](https://github.com/Viicos), [#13276](https://github.com/pydantic/pydantic/pull/13276))
* 지연 이터레이션 유효성 검사에서 누락된 `max_length` 확인 수정 ([@davidhewitt](https://github.com/davidhewitt), [#13278](https://github.com/pydantic/pydantic/pull/13278))
* 검증된 데이터를 받는 기본 팩토리에서 누락(missing) 오류 처리 ([@Viicos](https://github.com/Viicos), [#13291](https://github.com/pydantic/pydantic/pull/13291))
* `WindowsPath`를 스키마 타입으로 인식 ([@davidhewitt](https://github.com/davidhewitt), [#13326](https://github.com/pydantic/pydantic/pull/13326))
* 파이프라인 API에서 중첩된 연산자의 적용 수정 ([@Viicos](https://github.com/Viicos), [#13363](https://github.com/pydantic/pydantic/pull/13363))
* `__pydantic_extra__`의 타입 변수 치환 수정 ([@Viicos](https://github.com/Viicos), [#13391](https://github.com/pydantic/pydantic/pull/13391))
* `Annotated`에서 `json_schema_extra` dict 뒤에 콜러블이 오면 dict가 버려지던 문제 수정 ([@Srivatsa03](https://github.com/Srivatsa03), [#13374](https://github.com/pydantic/pydantic/pull/13374))
* Mypy 플러그인에서 `RootModel.__init__()`를 건너뜀 ([@Viicos](https://github.com/Viicos), [#13441](https://github.com/pydantic/pydantic/pull/13441))
* Mypy 플러그인에서 플레이스홀더를 지연 처리 ([@Viicos](https://github.com/Viicos), [#13442](https://github.com/pydantic/pydantic/pull/13442))
* `'seconds'/'milliseconds'` `temporal_mode`를 사용할 때 시간대 오프셋을 무시하지 않음 ([@Viicos](https://github.com/Viicos), [#13436](https://github.com/pydantic/pydantic/pull/13436))
* 모델 재빌드 로직을 스레드 안전하게 만듦 ([@Viicos](https://github.com/Viicos), [#13438](https://github.com/pydantic/pydantic/pull/13438))
* 파이프라인 API에서 `Interval`의 0 경계가 조용히 버려지던 문제 수정 ([@pctablet505](https://github.com/pctablet505), [#13452](https://github.com/pydantic/pydantic/pull/13452))
* `RootModel.model_dump()` 시그니처를 부모와 동기화 ([@Viicos](https://github.com/Viicos), [#13456](https://github.com/pydantic/pydantic/pull/13456))
* 다른 타입과 URL의 순서를 비교할 때 `NotImplemented` 반환 ([@chinesepowered](https://github.com/chinesepowered), [#13495](https://github.com/pydantic/pydantic/pull/13495))
* 제네릭 Pydantic 모델에서 해시할 수 없는 제네릭 인수에 대해 오류를 내지 않음 ([@Viicos](https://github.com/Viicos), [#13515](https://github.com/pydantic/pydantic/pull/13515))
* `SerializationInfo.exclude_computed_fields`가 채워지는 방식 수정 ([@Viicos](https://github.com/Viicos), [#13560](https://github.com/pydantic/pydantic/pull/13560))
* `ValidateAs`의 직렬화 수정 ([@Viicos](https://github.com/Viicos), [#13487](https://github.com/pydantic/pydantic/pull/13487))
* 플러그인이 설정된 경우 유효성 검사기 재사용 허용 ([@Viicos](https://github.com/Viicos), [#13535](https://github.com/pydantic/pydantic/pull/13535))
* 모델 직렬화기에서 다형성 트램펄린이 이중으로 감싸지는 것을 피함 ([@davidhewitt](https://github.com/davidhewitt), [#13552](https://github.com/pydantic/pydantic/pull/13552))
* 필드 메타데이터 수집에 `AllowInfNan` 타입 추가 ([@mberdyshev](https://github.com/mberdyshev), [#13586](https://github.com/pydantic/pydantic/pull/13586))

### 새로운 기여자

* [@jiyujie2006](https://github.com/jiyujie2006)님이 [#13248](https://github.com/pydantic/pydantic/pull/13248)에서 처음으로 기여했습니다
* [@pctablet505](https://github.com/pctablet505)님이 [#13452](https://github.com/pydantic/pydantic/pull/13452)에서 처음으로 기여했습니다
* [@LuShadowX](https://github.com/LuShadowX)님이 [#13503](https://github.com/pydantic/pydantic/pull/13503)에서 처음으로 기여했습니다
* [@mberdyshev](https://github.com/mberdyshev)님이 [#13586](https://github.com/pydantic/pydantic/pull/13586)에서 처음으로 기여했습니다

## v2.14.0a1 (2026-05-22)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.14.0a1)

### 변경 사항

#### 패키징

* PyEmscripten 플랫폼 태그 지원 추가 ([@Viicos](https://github.com/Viicos), [@greateggsgreg](https://github.com/greateggsgreg), [@sinaatalay](https://github.com/sinaatalay), [#13199](https://github.com/pydantic/pydantic/pull/13199)): `pydantic-core`는 이제 [`pyemscripten_2026_0` 플랫폼 태그](https://pyodide.org/en/latest/development/abi/314.html)로 배포되는 3.14 휠을 제공합니다. 이 휠은 아직 개발 중인 [Pyodide 314.0](https://github.com/pyodide/pyodide/issues/6233) 이상에서만 사용할 수 있습니다. 최종 314.0 릴리스가 나오고 Pydantic이 이후 2.14 릴리스에서 새 휠을 배포할 때까지 기다리는 것을 권장합니다.

#### 변경

* `MultiHostUrl.build()`의 `hosts` 매개변수에 `None` 허용 ([@Viicos](https://github.com/Viicos), [#13068](https://github.com/pydantic/pydantic/pull/13068))
* Python 3.9 지원 중단 ([@Viicos](https://github.com/Viicos), [#13070](https://github.com/pydantic/pydantic/pull/13070))
* `eval_type_backport()` 지원 제거 ([@Viicos](https://github.com/Viicos), [#13133](https://github.com/pydantic/pydantic/pull/13133))
* `model_copy()`에서 업데이트되지 않은 필드만 깊은 복사 ([@connorcarpenter15](https://github.com/connorcarpenter15), [#13087](https://github.com/pydantic/pydantic/pull/13087))

#### 수정

* 함수 안에서 정의된 동적 모델을 위한 Mypy 플러그인 우회책 추가 ([@ilevkivskyi](https://github.com/ilevkivskyi), [#13177](https://github.com/pydantic/pydantic/pull/13177))
* Mypy 플러그인에서 `__base__`가 타입 변수로 설정된 경우 `create_model()` 오버로드 정의로 폴백 ([@cyphercodes](https://github.com/cyphercodes), [#13146](https://github.com/pydantic/pydantic/pull/13146))

### 새로운 기여자

* [@ilevkivskyi](https://github.com/ilevkivskyi)님이 [#13177](https://github.com/pydantic/pydantic/pull/13177)에서 처음으로 기여했습니다
* [@cyphercodes](https://github.com/cyphercodes)님이 [#13146](https://github.com/pydantic/pydantic/pull/13146)에서 처음으로 기여했습니다
* [@connorcarpenter15](https://github.com/connorcarpenter15)님이 [#13087](https://github.com/pydantic/pydantic/pull/13087)에서 처음으로 기여했습니다

## v2.13.4 (2026-05-06)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.13.4)

### 변경 사항

#### 패키징

* libc를 0.2.155에서 0.2.185로 업그레이드 ([@Viicos](https://github.com/Viicos), [#13109](https://github.com/pydantic/pydantic/pull/13109))
* macOS에서 `pydantic-core` 링커 플래그 조정 ([@washingtoneg](https://github.com/washingtoneg), [@Viicos](https://github.com/Viicos), [#13147](https://github.com/pydantic/pydantic/pull/13147))

#### 수정

* `RootModel` 코어 메타데이터 보존 ([@Viicos](https://github.com/Viicos), [#13129](https://github.com/pydantic/pydantic/pull/13129))

## v2.13.3 (2026-04-20)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.13.3)

### 변경 사항

#### 수정

* `from_attributes`에서 `AttributeError` 서브클래스 처리 ([@Viicos](https://github.com/Viicos), [#13096](https://github.com/pydantic/pydantic/pull/13096))

## v2.13.2 (2026-04-17)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.13.2)

### 변경 사항

#### 수정

* `model_validate_json()`에서 `ValidationInfo.field_name`이 누락되던 문제 수정 ([@Viicos](https://github.com/Viicos), [#13084](https://github.com/pydantic/pydantic/pull/13084))

## v2.13.1 (2026-04-15)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.13.1)

### 변경 사항

#### 수정

* `model_validate_json()`에서 `ValidationInfo.data`가 누락되던 문제 수정 ([@davidhewitt](https://github.com/davidhewitt), [#13079](https://github.com/pydantic/pydantic/pull/13079))

## v2.13.0 (2026-04-13)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.13.0)

v2.13 릴리스의 주요 내용은 [블로그 게시물](https://pydantic.dev/articles/pydantic-v2-13-release)에서 볼 수 있습니다. 이 릴리스에는 여러 사소한 변경([버전 정책](https://pydantic.dev/docs/validation/2.13/get-started/version-policy/#pydantic-v2)에 따라 호환성을 깨지 않는 변경으로 간주되는 것)도 포함되어 있습니다. 업그레이드하기 전에 꼭 살펴보세요.

이 릴리스에는 Python 3.14 지원을 포함하는 버전 1.10.26에 맞춰 업데이트된 `pydantic.v1` 네임스페이스가 들어 있습니다.

### 변경 사항

2.12 이후의 모든 변경 사항은 베타 릴리스를 참고하세요.

#### 새 기능

* 비공개 어트리뷰트의 기본 팩토리가 검증된 모델 데이터를 받을 수 있도록 허용 ([@Viicos](https://github.com/Viicos), [#13013](https://github.com/pydantic/pydantic/pull/13013))

#### 변경

* 항목이 너무 적은 고정 길이 튜플을 직렬화할 때 경고 ([@arvindsaripalli](https://github.com/arvindsaripalli), [#13016](https://github.com/pydantic/pydantic/pull/13016))

#### 수정

* mypy 플러그인에서 `BaseSettings.__init__()` 시그니처의 `_build_sources`를 합성할 때 `Any`의 타입 변경 ([@Viicos](https://github.com/Viicos), [#13049](https://github.com/pydantic/pydantic/pull/13049))
* 런타임 `extra` 구성을 사용할 때의 모델 동등성 비교 수정 ([@Viicos](https://github.com/Viicos), [#13062](https://github.com/pydantic/pydantic/pull/13062))

#### 패키징

* GitHub Actions 워크플로 린팅을 위한 zizmor 추가 ([@Viicos](https://github.com/Viicos), [#13039](https://github.com/pydantic/pydantic/pull/13039))
* musl Linux의 세그멘테이션 폴트를 수정하기 위해 jiter를 v0.14.0으로 업데이트 ([@Viicos](https://github.com/Viicos), [#13064](https://github.com/pydantic/pydantic/pull/13064))

### 새로운 기여자

* [@arvindsaripalli](https://github.com/arvindsaripalli)님이 [#13016](https://github.com/pydantic/pydantic/pull/13016)에서 처음으로 기여했습니다

## v2.13.0b3 (2026-03-31)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.13.0b3)

### 변경 사항

#### 새 기능

* `StringConstraints`에 `ascii_only` 옵션 추가 ([@ai-man-codes](https://github.com/ai-man-codes), [#12907](https://github.com/pydantic/pydantic/pull/12907))
* 계산된 필드에서 `exclude_if` 지원 ([@andresliszt](https://github.com/andresliszt), [#12748](https://github.com/pydantic/pydantic/pull/12748))
* `MISSING` 센티널이 포함된 유니언에서 제약 조건을 하위로 전달 ([@Viicos](https://github.com/Viicos), [#12908](https://github.com/pydantic/pydantic/pull/12908))

#### 변경

* 초기화 이후에 설정된 추가 필드를 `model_fields_set`에서 추적 ([@navalprakhar](https://github.com/navalprakhar), [#12817](https://github.com/pydantic/pydantic/pull/12817))
* 네임드 튜플 필드에 속하지 않는 어노테이션을 포함하지 않음 ([@galuszkak](https://github.com/galuszkak), [#12951](https://github.com/pydantic/pydantic/pull/12951))
* 판별자가 선택한 변형의 직렬화가 실패했을 때 더 이상 모든 유니언 멤버를 시도하는 방식으로 폴백하지 않음 ([@navalprakhar](https://github.com/navalprakhar), [#12825](https://github.com/pydantic/pydantic/pull/12825))

#### 수정

* 유니언 타입 별칭 바깥의 판별자 메타데이터 지원 ([@Viicos](https://github.com/Viicos), [#12785](https://github.com/pydantic/pydantic/pull/12785))
* 타입이 지정된 딕셔너리의 JSON 스키마 생성에서 구성에 `extra_fields_behavior`만 설정된 경우 `extras_schema`를 존중 ([@Viicos](https://github.com/Viicos), [#12810](https://github.com/pydantic/pydantic/pull/12810))
* 사용자가 정의한 `model_post_init()`이 있는 `model_construct()`에서 `__pydantic_private__`가 설정되도록 보장 ([@nightcityblade](https://github.com/nightcityblade), [#12816](https://github.com/pydantic/pydantic/pull/12816))
* `InstanceOf`에서 모든 스키마 생성 오류 처리 ([@Viicos](https://github.com/Viicos), [#12705](https://github.com/pydantic/pydantic/pull/12705))
* Mypy 플러그인에서 `create_model()`로 만든 동적 모델을 어노테이션으로 사용할 수 있도록 허용 ([@Br1an67](https://github.com/Br1an67), [#12879](https://github.com/pydantic/pydantic/pull/12879))
* Mypy 플러그인에서 `PlaceholderNode` 확인 ([@Viicos](https://github.com/Viicos), [#12929](https://github.com/pydantic/pydantic/pull/12929))
* 생략(omit) 오류가 발생하면 스마트 유니언의 다른 분기를 시도 ([@mikeedjones](https://github.com/mikeedjones), [#12758](https://github.com/pydantic/pydantic/pull/12758))
* `exclude_unset`으로 모델을 직렬화할 때 설정되지 않은 어트리뷰트를 `MISSING`으로 패치 ([@davidhewitt](https://github.com/davidhewitt), [#12905](https://github.com/pydantic/pydantic/pull/12905))
* `model_validate_strings()`를 사용할 때 사용자 정의 `__init__()`이 호출되도록 보장 ([@siewcapital](https://github.com/siewcapital), [#12897](https://github.com/pydantic/pydantic/pull/12897))

#### 패키징

* manylinux용 riscv64 빌드 타깃 추가 ([@boosterl](https://github.com/boosterl), [#12723](https://github.com/pydantic/pydantic/pull/12723))

### 새로운 기여자

* [@kelsonbrito50](https://github.com/kelsonbrito50)님이 [#12860](https://github.com/pydantic/pydantic/pull/12860)에서 처음으로 기여했습니다
* [@boosterl](https://github.com/boosterl)님이 [#12723](https://github.com/pydantic/pydantic/pull/12723)에서 처음으로 기여했습니다
* [@adityagiri3600](https://github.com/adityagiri3600)님이 [#12868](https://github.com/pydantic/pydantic/pull/12868)에서 처음으로 기여했습니다
* [@navalprakhar](https://github.com/navalprakhar)님이 [#12817](https://github.com/pydantic/pydantic/pull/12817)에서 처음으로 기여했습니다
* [@Br1an67](https://github.com/Br1an67)님이 [#12879](https://github.com/pydantic/pydantic/pull/12879)에서 처음으로 기여했습니다
* [@rmorshea](https://github.com/rmorshea)님이 [#12910](https://github.com/pydantic/pydantic/pull/12910)에서 처음으로 기여했습니다
* [@N3XT3R1337](https://github.com/N3XT3R1337)님이 [#12922](https://github.com/pydantic/pydantic/pull/12922)에서 처음으로 기여했습니다
* [@ai-man-codes](https://github.com/ai-man-codes)님이 [#12907](https://github.com/pydantic/pydantic/pull/12907)에서 처음으로 기여했습니다
* [@Yume05-dev](https://github.com/Yume05-dev)님이 [#12953](https://github.com/pydantic/pydantic/pull/12953)에서 처음으로 기여했습니다
* [@galuszkak](https://github.com/galuszkak)님이 [#12951](https://github.com/pydantic/pydantic/pull/12951)에서 처음으로 기여했습니다
* [@siewcapital](https://github.com/siewcapital)님이 [#12897](https://github.com/pydantic/pydantic/pull/12897)에서 처음으로 기여했습니다

## v2.13.0b2 (2026-02-24)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.13.0b2)

### 변경 사항

#### 수정

* 백포트된 V1 네임스페이스 수정 ([@Viicos](https://github.com/Viicos), [#12855](https://github.com/pydantic/pydantic/pull/12855))
* `validate_as()`에서 모든 타입 폼을 사용할 수 있도록 허용 ([@bledden](https://github.com/bledden), [#12846](https://github.com/pydantic/pydantic/pull/12846))
* `UrlConstraints.__get_pydantic_core_schema__()`의 바다코끼리(walrus) 연산자 우선순위 수정 ([@bysiber](https://github.com/bysiber), [#12826](https://github.com/pydantic/pydantic/pull/12826))

### 새로운 기여자

* [@bledden](https://github.com/bledden)님이 [#12846](https://github.com/pydantic/pydantic/pull/12846)에서 처음으로 기여했습니다
* [@bysiber](https://github.com/bysiber)님이 [#12827](https://github.com/pydantic/pydantic/pull/12827)에서 처음으로 기여했습니다

## v2.13.0b1 (2026-02-23)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.13.0b1)

2.13 버전의 첫 베타 릴리스로, 주로 버그 수정과 유효성 검사 및 직렬화의 성능 개선을 제공합니다.

주목할 만한 변경 사항은 다음과 같습니다:

* 2.12에서 도입된 `serialize_as_any`의 문제를 해결하는 새 `polymorphic_serialization` 옵션을 추가합니다.
* `pydantic.v1` 네임스페이스 아래에 최신 V1.10.26 릴리스를 제공합니다. 이 버전은 Python 3.14 지원을 포함합니다.
* [`pydantic-core`](https://github.com/pydantic/pydantic-core/) 저장소가 메인 `pydantic` 저장소에 병합되었습니다.

### 변경 사항

#### 새 기능

* `polymorphic_serialization` 옵션 추가 ([@davidhewitt](https://github.com/davidhewitt), [#12518](https://github.com/pydantic/pydantic/pull/12518))
* `Literal` 루트 타입을 가진 루트 모델을 판별자 필드 타입으로 지원 ([@YassinNouh21](https://github.com/YassinNouh21), [#12680](https://github.com/pydantic/pydantic/pull/12680))

#### 변경

* `pydantic-core` CI 마이그레이션 ([@Viicos](https://github.com/Viicos), [#12752](https://github.com/pydantic/pydantic/pull/12752))
* `pydantic-core`를 pydantic으로 가져옴 ([@davidhewitt](https://github.com/davidhewitt), [#12481](https://github.com/pydantic/pydantic/pull/12481))
* v1.10.26까지의 V1 변경 사항 백포트 ([@Viicos](https://github.com/Viicos), [#12663](https://github.com/pydantic/pydantic/pull/12663))
* `complex` Python 데이터를 유효성 검사할 때 `complex()` 생성자를 무조건 사용 ([@tanmaymunjal](https://github.com/tanmaymunjal), [#12498](https://github.com/pydantic/pydantic/pull/12498))
* `Decimal`에 요소 세 개짜리 튜플 입력 지원 추가 ([@tanmaymunjal](https://github.com/tanmaymunjal), [#12500](https://github.com/pydantic/pydantic/pull/12500))
* `@field_serializer` 로직을 `@field_validator`와 맞춤 ([@Viicos](https://github.com/Viicos), [#12577](https://github.com/pydantic/pydantic/pull/12577))
* `PydanticUserError`를 `TypeError` 대신 `RuntimeError`로 만듦 ([@poliakovva](https://github.com/poliakovva), [#12579](https://github.com/pydantic/pydantic/pull/12579))
* 중첩된 유니언에서 불필요한 직렬화 시도 제거 ([@davidhewitt](https://github.com/davidhewitt), [#12604](https://github.com/pydantic/pydantic/pull/12604))
* 루트 모델의 얕은 복사를 만들 때 `root` 값을 복사 ([@YassinNouh21](https://github.com/YassinNouh21), [#12679](https://github.com/pydantic/pydantic/pull/12679))
* 집합을 정렬하여 JSON 스키마 기본값이 결정적이 되도록 보장 ([@drshvik](https://github.com/drshvik), [#12760](https://github.com/pydantic/pydantic/pull/12760))

#### 성능

* `DecoratorInfos.build()` 구현 리팩터링 ([@Viicos](https://github.com/Viicos), [#12536](https://github.com/pydantic/pydantic/pull/12536))
* `pydantic-core`에서 컴파일된 정규식 캐시 ([@Viicos](https://github.com/Viicos), [#12549](https://github.com/pydantic/pydantic/pull/12549))
* `Literal` 유효성 검사기 생성 최적화 ([@davidhewitt](https://github.com/davidhewitt), [#12569](https://github.com/pydantic/pydantic/pull/12569))
* `LookupKey` 구현 최적화 ([@davidhewitt](https://github.com/davidhewitt), [#12571](https://github.com/pydantic/pydantic/pull/12571))
* 필드 이름에 python 문자열 사용 ([@davidhewitt](https://github.com/davidhewitt), [#12631](https://github.com/pydantic/pydantic/pull/12631))
* datetime 포매팅 코드 최적화 ([@davidhewitt](https://github.com/davidhewitt), [#12626](https://github.com/pydantic/pydantic/pull/12626))
* JSON 모델 데이터를 이터레이션으로 유효성 검사 ([@davidhewitt](https://github.com/davidhewitt), [#12550](https://github.com/pydantic/pydantic/pull/12550))
* Pydantic 모델의 어노테이션 평가 최적화 ([@Viicos](https://github.com/Viicos), [#12681](https://github.com/pydantic/pydantic/pull/12681))
* `FieldInfo._copy()` 최적화 ([@Viicos](https://github.com/Viicos), [#12727](https://github.com/pydantic/pydantic/pull/12727))

#### 수정

* `Annotated` 타입으로 제네릭 모델을 매개변수화할 때 `FieldInfo` 재빌드 수정 ([@Viicos](https://github.com/Viicos), [#12463](https://github.com/pydantic/pydantic/pull/12463))
* JSON 스키마 생성에서 중첩된 모델 스키마의 중복 제거 수정 ([@marwan-alloreview](https://github.com/marwan-alloreview), [#12494](https://github.com/pydantic/pydantic/pull/12494))
* `pydantic.Field()` 함수와 함께 사용할 때 `InitVar`가 무시되던 문제 수정 ([@Viicos](https://github.com/Viicos), [#12495](https://github.com/pydantic/pydantic/pull/12495))
* `NamedTuple`을 값으로 갖는 enum 지원 수정 ([@Viicos](https://github.com/Viicos), [#12506](https://github.com/pydantic/pydantic/pull/12506))
* `rebuild_dataclass()`에서 모의(mock) 유효성 검사기/직렬화기를 삭제하지 않음 ([@Viicos](https://github.com/Viicos), [#12513](https://github.com/pydantic/pydantic/pull/12513))
* 프리 스레딩에서 테스트 모음 통과를 필수로 하고, 전역 제네릭 타입 캐시로 되돌림 ([@davidhewitt](https://github.com/davidhewitt), [#12537](https://github.com/pydantic/pydantic/pull/12537))
* `__pydantic_extra__` 어노테이션 처리 리팩터링 ([@Viicos](https://github.com/Viicos), [#12563](https://github.com/pydantic/pydantic/pull/12563))
* UUID의 "안전성" 제공에 관한 주장을 추가하지 않음 ([@davidhewitt](https://github.com/davidhewitt), [#12567](https://github.com/pydantic/pydantic/pull/12567))
* 태그된 유니언 직렬화기의 조회에 Python 해시 사용 ([@davidhewitt](https://github.com/davidhewitt), [#12594](https://github.com/pydantic/pydantic/pull/12594))
* 중첩된 모델에 `MISSING` 센티널이 있을 때 직렬화 경고를 내지 않음 ([@Viicos](https://github.com/Viicos), [#12635](https://github.com/pydantic/pydantic/pull/12635))
* 시그니처 로직에서 어노테이션을 즉시 평가하지 않음 ([@Viicos](https://github.com/Viicos), [#12660](https://github.com/pydantic/pydantic/pull/12660))
* `exclude_none`이 설정된 경우 타입 지정 딕셔너리 유니언의 직렬화 수정 ([@davidhewitt](https://github.com/davidhewitt), [#12677](https://github.com/pydantic/pydantic/pull/12677))
* 재빌드 시 미리 빌드된 직렬화기/유효성 검사기를 재사용하지 않음 ([@lmmx](https://github.com/lmmx), [#12689](https://github.com/pydantic/pydantic/pull/12689))
* `create_model()`에서 `field_definitions`의 타입 어노테이션 수정 ([@lehmann-hqs](https://github.com/lehmann-hqs), [#12734](https://github.com/pydantic/pydantic/pull/12734))
* `Field()`로 클래스의 `kw_only`를 재정의할 때 데이터클래스 생성자 시그니처가 잘못되던 문제 수정 ([@jfadia](https://github.com/jfadia), [#12741](https://github.com/pydantic/pydantic/pull/12741))
* Python 3.14에서 타입을 치환할 때 `typing.Union` 사용 ([@Viicos](https://github.com/Viicos), [#12733](https://github.com/pydantic/pydantic/pull/12733))
* 내부 임포트가 실패할 때의 ImportString 오류 개선 ([@tsembp](https://github.com/tsembp), [#12740](https://github.com/pydantic/pydantic/pull/12740))
* 허수부가 음의 0인 복소수의 직렬화 수정 ([@lhnwrk](https://github.com/lhnwrk), [#12770](https://github.com/pydantic/pydantic/pull/12770))
* JSON 스키마에서 표준 라이브러리 데이터클래스의 사용자 정의 독스트링 보존 ([@nightcityblade](https://github.com/nightcityblade), [#12815](https://github.com/pydantic/pydantic/pull/12815))

#### 패키징

* `pydantic-core`의 Rust url 의존성을 2.5.4에서 2.5.7로 업그레이드 ([@dependabot](https://github.com/dependabot)[bot]) ([#12508](https://github.com/pydantic/pydantic/pull/12508))
* Rust 최소 버전을 1.88로 올리고 2024 에디션 사용 ([@davidhewitt](https://github.com/davidhewitt), [@Viicos](https://github.com/Viicos), [#12551](https://github.com/pydantic/pydantic/pull/12551), [#12752](https://github.com/pydantic/pydantic/pull/12752))
* PyO3를 0.28로, jiter를 0.13으로 업그레이드 ([@davidhewitt](https://github.com/davidhewitt), [#12767](https://github.com/pydantic/pydantic/pull/12767))

### 새로운 기여자

* [@marwan-alloreview](https://github.com/marwan-alloreview)님이 [#12494](https://github.com/pydantic/pydantic/pull/12494)에서 처음으로 기여했습니다
* [@tanmaymunjal](https://github.com/tanmaymunjal)님이 [#12498](https://github.com/pydantic/pydantic/pull/12498)에서 처음으로 기여했습니다
* [@poliakovva](https://github.com/poliakovva)님이 [#12579](https://github.com/pydantic/pydantic/pull/12579)에서 처음으로 기여했습니다
* [@lehmann-hqs](https://github.com/lehmann-hqs)님이 [#12734](https://github.com/pydantic/pydantic/pull/12734)에서 처음으로 기여했습니다
* [@jfadia](https://github.com/jfadia)님이 [#12741](https://github.com/pydantic/pydantic/pull/12741)에서 처음으로 기여했습니다
* [@tsembp](https://github.com/tsembp)님이 [#12740](https://github.com/pydantic/pydantic/pull/12740)에서 처음으로 기여했습니다
* [@drshvik](https://github.com/drshvik)님이 [#12760](https://github.com/pydantic/pydantic/pull/12760)에서 처음으로 기여했습니다
* [@lhnwrk](https://github.com/lhnwrk)님이 [#12770](https://github.com/pydantic/pydantic/pull/12770)에서 처음으로 기여했습니다
* [@nightcityblade](https://github.com/nightcityblade)님이 [#12815](https://github.com/pydantic/pydantic/pull/12811)에서 처음으로 기여했습니다

## v2.12.5 (2025-11-26)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.12.5)

2.12의 다섯 번째 패치 릴리스로, `MISSING` 센티널의 문제를 해결하고 여러 문서 개선을 제공합니다.

다음 2.13 마이너 릴리스는 몇 주 안에 공개될 예정이며, *serialize as any* 동작에 남아 있는 예기치 않은 변경을 해결하는 새로운 *다형적 직렬화(polymorphic serialization)* 기능을 포함할 것입니다.

* `MISSING`을 기본값으로 갖는 모델에서 `model_construct()`를 사용할 때의 피클 오류 수정 ([@ornariece](https://github.com/ornariece), [#12522](https://github.com/pydantic/pydantic/pull/12522))
* 문서에 대한 여러 업데이트 ([@Viicos](https://github.com/Viicos))

## v2.12.4 (2025-11-05)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.12.4)

2.12의 네 번째 패치 릴리스로, 더 많은 회귀를 수정하고 [`AnyUrl`과 Dsn 타입](https://pydantic.dev/docs/validation/latest/api/pydantic/networks/)의 `build()` 메서드 변경을 되돌립니다.

이 패치 릴리스는 `serialize_as_any`를 사용할 때 IP 주소 타입의 직렬화 문제도 수정합니다. 다음 패치 릴리스에서는 새로운 *다형적 직렬화(polymorphic serialization)* 기능을 도입하여 *serialize as any* 동작에 남은 문제를 해결하려고 합니다. 대부분의 경우 *serialize as any* 대신 이 기능을 사용해야 합니다.

* 부모 `TypedDict` 클래스의 전방 참조 문제 수정 ([@Viicos](https://github.com/Viicos), [#12427](https://github.com/pydantic/pydantic/pull/12427))

    이 문제는 Python 3.14 이상에서만 해당합니다.

* `exclude_if`가 있는 필드를 JSON 스키마의 필수 필드에서 제외 ([@Viicos](https://github.com/Viicos), [#12430](https://github.com/pydantic/pydantic/pull/12430))
* [`AnyUrl`과 Dsn 타입](https://pydantic.dev/docs/validation/latest/api/pydantic/networks/)의 `build()` 메서드에서 자격 증명의 URL 퍼센트 인코딩을 되돌림 ([@davidhewitt](https://github.com/davidhewitt), [pydantic-core#1833](https://github.com/pydantic/pydantic-core/pull/1833))

    처음에는 버그 수정으로 간주했으나 회귀를 일으켜 완전히 되돌렸습니다. 다음 릴리스에는 URL 구성 요소를 퍼센트 인코딩하는 선택적 옵션이 포함될 것입니다.

* IP 주소 타입의 타입 추론 추가 ([@davidhewitt](https://github.com/davidhewitt), [pydantic-core#1868](https://github.com/pydantic/pydantic-core/pull/1868))

    2.12에서 `serialize_as_any` 동작이 변경되면서 IP 주소 타입이 JSON으로 제대로 직렬화되지 못했습니다.

* defaultdict에서 기본값을 가져오지 않도록 함 ([@davidhewitt](https://github.com/davidhewitt), [pydantic-core#1853](https://github.com/pydantic/pydantic-core/pull/1853))

    [`collections.defaultdict`](https://docs.python.org/3/library/collections.html#collections.defaultdict) 타입의 유효성 검사 동작에서 생긴 미묘한 회귀를 수정합니다.

* 중첩된 타입 지정 딕셔너리에서 필드 직렬화기의 문제 수정 ([@davidhewitt](https://github.com/davidhewitt), [pydantic-core#1879](https://github.com/pydantic/pydantic-core/pull/1879))
* Python 3.14의 프리 스레딩 버전을 위한 `pydantic-core` 빌드 추가 ([@davidhewitt](https://github.com/davidhewitt), [pydantic-core#1864](https://github.com/pydantic/pydantic-core/pull/1864))

## v2.12.3 (2025-10-17)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.12.3)

### 변경 사항

2.12의 세 번째 패치 릴리스로, `FieldInfo` 클래스와 관련된 문제를 수정하고 지원되는 [*after* 모델 유효성 검사기](https://pydantic.dev/docs/validation/latest/concepts/validators/#model-validators) 함수 시그니처의 변경을 되돌립니다.

* 유효하지 않은 after 모델 유효성 검사기 함수 시그니처가 발생하면 경고 발생 ([@Viicos](https://github.com/Viicos), [#12414](https://github.com/pydantic/pydantic/pull/12414)). 2.12.0부터 *after* 모델 유효성 검사기에 클래스 메서드를 사용하면 오류가 발생했지만, 일관되게 발생하지는 않았습니다. 대신 사용 중단 경고를 내기로 했습니다.
* [`FieldInfo.asdict()`](https://pydantic.dev/docs/validation/latest/api/pydantic/fields/#pydantic.fields.FieldInfo.asdict) 메서드 추가, `FieldInfo` 관련 문서 개선 ([@Viicos](https://github.com/Viicos), [#12411](https://github.com/pydantic/pydantic/pull/12411)). `Annotated` 메타데이터로 재사용되는 `FieldInfo` 클래스의 변경에 대한 지원도 다시 추가합니다. **그러나** 이는 여전히 지원되는 패턴이 *아닙니다*. 대신 문서에 [추가된 예제](https://pydantic.dev/docs/validation/latest/examples/dynamic_models/)를 참고하세요.

`serialize_as_any`와 관련된 변경을 설명하도록 [블로그 게시물](https://pydantic.dev/articles/pydantic-v2-12-release#changes)의 변경 사항 절도 업데이트되었습니다.

## v2.12.2 (2025-10-14)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.12.2)

### 변경 사항

#### 수정

* 손상된 CPython 3.10 `manylinux2014_aarch64` 휠이 업로드되어 새 `pydantic-core` 버전 릴리스 ([pydantic-core#1843](https://github.com/pydantic/pydantic-core/pull/1843))
* 부모 모델 클래스가 있는 재귀적 제네릭 모델의 문제 수정 ([@Viicos](https://github.com/Viicos), [#12398](https://github.com/pydantic/pydantic/pull/12398))

## v2.12.1 (2025-10-13)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.12.1)

### 변경 사항

2.12의 첫 번째 패치 릴리스로, 최초 2.12.0 릴리스에서 생긴 회귀의 대부분(아직 전부는 아님)을 해결합니다.

#### 수정

* 유효성 검사기와 직렬화기를 검사(inspect)할 때 어노테이션을 평가하지 않음 ([@Viicos](https://github.com/Viicos), [#12355](https://github.com/pydantic/pydantic/pull/12355))
* Python 3.14에서 `None`이 `NoneType`으로 변환되도록 보장 ([@Viicos](https://github.com/Viicos), [#12370](https://github.com/pydantic/pydantic/pull/12370))
* Python 3.14를 사용할 때의 V1 런타임 경고 백포트 ([@Viicos](https://github.com/Viicos), [#12367](https://github.com/pydantic/pydantic/pull/12367))
* 유효하지 않은 유효성 검사기 시그니처의 오류 메시지 수정 ([@Viicos](https://github.com/Viicos), [#12366](https://github.com/pydantic/pydantic/pull/12366))
* 기본값의 유효성 검사를 위해 `ValidationInfo`에 필드 이름을 채움 ([@Viicos](https://github.com/Viicos), [pydantic-core#1826](https://github.com/pydantic/pydantic-core/pull/1826))
* `MultiHostUrl` 빌더에서 자격 증명 인코딩 ([@willswire](https://github.com/willswire), [pydantic-core#1829](https://github.com/pydantic/pydantic-core/pull/1829))
* `serialize_as_any` 직렬화 플래그를 사용할 때 필드 직렬화기를 존중 ([@davidhewitt](https://github.com/davidhewitt), [pydantic-core#1829](https://github.com/pydantic/pydantic-core/pull/1829))
* 여러 `RootModel` 직렬화 문제 수정 ([@davidhewitt](https://github.com/davidhewitt), [pydantic-core#1836](https://github.com/pydantic/pydantic-core/pull/1836))

### 새로운 기여자

* [@willswire](https://github.com/willswire)님이 [pydantic-core#1829](https://github.com/pydantic/pydantic-core/pull/1829)에서 처음으로 기여했습니다

## v2.12.0 (2025-10-07)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.12.0)

2.12의 최종 릴리스입니다. 외부 기여자 20명의 작업이 담겨 있으며, 유용한 새 기능과 Python 3.14 초기 지원을 제공합니다. 이 릴리스에는 여러 사소한 변경([버전 정책](https://pydantic.dev/docs/validation/2.12/get-started/version-policy/#pydantic-v2)에 따라 호환성을 깨지 않는 변경으로 간주되는 것)도 포함되어 있습니다. 업그레이드하기 전에 꼭 살펴보세요.

**Pydantic V1은 Python 3.14 이상과 호환되지 않습니다**.

### 변경 사항

2.11 이후의 모든 변경 사항은 베타 릴리스를 참고하세요.

#### 새 기능

* 유효성 검사 함수에 `extra` 매개변수 추가 ([@anvilpete](https://github.com/anvilpete), [#12233](https://github.com/pydantic/pydantic/pull/12233))
* `exclude_computed_fields` 직렬화 옵션 추가 ([@Viicos](https://github.com/Viicos), [#12334](https://github.com/pydantic/pydantic/pull/12334))
* `preverse_empty_path` URL 옵션 추가 ([@Viicos](https://github.com/Viicos), [#12336](https://github.com/pydantic/pydantic/pull/12336))
* JSON 스키마 생성에 `union_format` 매개변수 추가 ([@Viicos](https://github.com/Viicos), [#12147](https://github.com/pydantic/pydantic/pull/12147))
* `create_model`에 `__qualname__` 매개변수 추가 ([@Atry](https://github.com/Atry), [#12001](https://github.com/pydantic/pydantic/pull/12001))

#### 수정

* 파이프라인 API에서 람다 정의로부터 이름을 추론하려 하지 않음 ([@Viicos](https://github.com/Viicos), [#12289](https://github.com/pydantic/pydantic/pull/12289))
* `TypeAdapter`에서 함수에 올바른 네임스페이스 사용 ([@Viicos](https://github.com/Viicos), [#12324](https://github.com/pydantic/pydantic/pull/12324))
* `TypeAdapter`에서 컨텍스트 타입 어노테이션에 `Any` 사용 ([@inducer](https://github.com/inducer), [#12279](https://github.com/pydantic/pydantic/pull/12279))
* `pydantic.fields.__all__`에 `FieldInfo` 노출 ([@Viicos](https://github.com/Viicos), [#12339](https://github.com/pydantic/pydantic/pull/12339))
* `@validate_call`에서 `validation_alias`를 존중 ([@Viicos](https://github.com/Viicos), [#12340](https://github.com/pydantic/pydantic/pull/12340))
* 플러그인 API에서 컨텍스트 어노테이션으로 `Any` 사용 ([@Viicos](https://github.com/Viicos), [#12341](https://github.com/pydantic/pydantic/pull/12341))
* 가능한 경우 경고에 올바른 `stacklevel` 사용 ([@Viicos](https://github.com/Viicos), [#12342](https://github.com/pydantic/pydantic/pull/12342))

#### 패키징

* V1 사본을 v1.10.24로 업데이트 ([@Viicos](https://github.com/Viicos), [#12338](https://github.com/pydantic/pydantic/pull/12338))

### 새로운 기여자

* [@anvilpete](https://github.com/anvilpete)님이 [#12233](https://github.com/pydantic/pydantic/pull/12233)에서 처음으로 기여했습니다
* [@JonathanWindell](https://github.com/JonathanWindell)님이 [#12327](https://github.com/pydantic/pydantic/pull/12327)에서 처음으로 기여했습니다
* [@inducer](https://github.com/inducer)님이 [#12279](https://github.com/pydantic/pydantic/pull/12279)에서 처음으로 기여했습니다
* [@Atry](https://github.com/Atry)님이 [#12001](https://github.com/pydantic/pydantic/pull/12001)에서 처음으로 기여했습니다

## v2.12.0b1 (2025-10-03)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.12.0b1)

곧 나올 2.12 릴리스의 첫 베타 릴리스입니다.

### 변경 사항

#### 새 기능

* 필드 수준에서 `exclude_if` 지원 추가 ([@andresliszt](https://github.com/andresliszt), [#12141](https://github.com/pydantic/pydantic/pull/12141))
* `ValidateAs` 어노테이션 헬퍼 추가 ([@Viicos](https://github.com/Viicos), [#11942](https://github.com/pydantic/pydantic/pull/11942))
* 시간 관련 타입의 유효성 검사와 JSON 직렬화를 위한 구성 옵션 추가 ([@ollz272](https://github.com/ollz272), [#12068](https://github.com/pydantic/pydantic/pull/12068))
* PEP 728 지원 추가 ([@Viicos](https://github.com/Viicos), [#12179](https://github.com/pydantic/pydantic/pull/12179))
* 직렬화 오류에 필드 이름 추가 ([@NicolasPllr1](https://github.com/NicolasPllr1), [pydantic-core#1799](https://github.com/pydantic/pydantic-core/pull/1799))
* 빈 URL 경로를 보존하는 옵션 추가 ([@davidhewitt](https://github.com/davidhewitt), [pydantic-core#1789](https://github.com/pydantic/pydantic-core/pull/1789))

#### 변경

* 호환되지 않는 `pydantic-core` 버전이 설치된 경우 오류 발생 ([@Viicos](https://github.com/Viicos), [#12196](https://github.com/pydantic/pydantic/pull/12196))
* 실험적 기능에 대한 런타임 경고 제거 ([@Viicos](https://github.com/Viicos), [#12265](https://github.com/pydantic/pydantic/pull/12265))
* Pydantic 모델에 가상 서브클래스를 등록하면 경고 ([@Viicos](https://github.com/Viicos), [#11669](https://github.com/pydantic/pydantic/pull/11669))

#### 수정

* 프로퍼티가 `AttributeError`를 발생시키고 추가 값이 있을 때 Pydantic 모델의 `__getattr__()` 동작 수정 ([@raspuchin](https://github.com/raspuchin), [#12106](https://github.com/pydantic/pydantic/pull/12106))
* 어노테이션 메타데이터로 사용된 Pydantic 모델의 회귀를 막는 테스트 추가 ([@Viicos](https://github.com/Viicos), [#12133](https://github.com/pydantic/pydantic/pull/12133))
* `validate_assignment`가 설정된 Pydantic 데이터클래스에서 프로퍼티 세터 사용 허용 ([@Viicos](https://github.com/Viicos), [#12173](https://github.com/pydantic/pydantic/pull/12173))
* 곧 나올 mypy 릴리스를 위해 mypy v2 플러그인 수정 ([@cdce8p](https://github.com/cdce8p), [#12209](https://github.com/pydantic/pydantic/pull/12209))
* 함수의 JSON 스키마에서 사용자 정의 제목을 존중 ([@Viicos](https://github.com/Viicos), [#11892](https://github.com/pydantic/pydantic/pull/11892))
* `name` 어트리뷰트가 있는 객체의 `ImportString` JSON 직렬화 수정 ([@chr1sj0nes](https://github.com/chr1sj0nes), [#12219](https://github.com/pydantic/pydantic/pull/12219))
* mypy 플러그인에서 메서드로 재정의된 필드에 대해 오류를 내지 않음 ([@Viicos](https://github.com/Viicos), [#12290](https://github.com/pydantic/pydantic/pull/12290))

#### 패키징

* `pydantic-core`를 v2.40.1로 업그레이드 ([@Viicos](https://github.com/Viicos), [#12314](https://github.com/pydantic/pydantic/pull/12314))

### 새로운 기여자

* [@raspuchin](https://github.com/raspuchin)님이 [#12106](https://github.com/pydantic/pydantic/pull/12106)에서 처음으로 기여했습니다
* [@chr1sj0nes](https://github.com/chr1sj0nes)님이 [#12219](https://github.com/pydantic/pydantic/pull/12219)에서 처음으로 기여했습니다

## v2.12.0a1 (2025-07-26)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.12.0a1)

곧 나올 2.12 릴리스의 첫 알파 릴리스로, Python 3.14 초기 지원을 추가합니다.

### 변경 사항

#### 새 기능

* 모델이 완전히 사용할 준비가 되면 호출되는 `__pydantic_on_complete__()` 훅 추가 ([@DouweM](https://github.com/DouweM), [#11762](https://github.com/pydantic/pydantic/pull/11762))
* Python 3.14 초기 지원 추가 ([@Viicos](https://github.com/Viicos), [#11991](https://github.com/pydantic/pydantic/pull/11991))
* `Decimal` 타입의 JSON 스키마에 정규식 패턴 추가 ([@Dima-Bulavenko](https://github.com/Dima-Bulavenko), [#11987](https://github.com/pydantic/pydantic/pull/11987))
* 데이터클래스 필드에서 `doc` 어트리뷰트 지원 추가 ([@Viicos](https://github.com/Viicos), [#12077](https://github.com/pydantic/pydantic/pull/12077))
* 실험적 `MISSING` 센티널 추가 ([@Viicos](https://github.com/Viicos), [#11883](https://github.com/pydantic/pydantic/pull/11883))

#### 변경

* `create_model()`에서 구성과 기반 클래스를 함께 지정할 수 있도록 허용 ([@Viicos](https://github.com/Viicos), [#11714](https://github.com/pydantic/pydantic/pull/11714))
* 일부 필드 로직을 `GenerateSchema` 클래스 밖으로 이동 ([@Viicos](https://github.com/Viicos), [#11733](https://github.com/pydantic/pydantic/pull/11733))
* Python 3.13 이상에서 독스트링 추출에 항상 `inspect.getsourcelines()` 사용 ([@Viicos](https://github.com/Viicos), [#11829](https://github.com/pydantic/pydantic/pull/11829))
* 최신 Mypy 버전만 지원 ([@Viicos](https://github.com/Viicos), [#11832](https://github.com/pydantic/pydantic/pull/11832))
* after 모델 유효성 검사기를 클래스 메서드로 암묵적으로 변환하지 않음 ([@Viicos](https://github.com/Viicos), [#11957](https://github.com/pydantic/pydantic/pull/11957))
* `FieldInfo` 생성 구현 리팩터링 ([@Viicos](https://github.com/Viicos), [#11898](https://github.com/pydantic/pydantic/pull/11898))
* `Secret`을 공변(covariant)으로 만듦 ([@bluenote10](https://github.com/bluenote10), [#12008](https://github.com/pydantic/pydantic/pull/12008))
* 필드 전용 메타데이터가 유효하지 않은 컨텍스트에서 사용되면 경고 ([@Viicos](https://github.com/Viicos), [#12028](https://github.com/pydantic/pydantic/pull/12028))

#### 수정

* JSON 스키마에서 기본값을 직렬화할 때 plain 직렬화기 함수를 올바르게 가져옴 ([@Viicos](https://github.com/Viicos), [#11721](https://github.com/pydantic/pydantic/pull/11721))
* 제네릭 캐시 우회책 제거 ([@Viicos](https://github.com/Viicos), [#11755](https://github.com/pydantic/pydantic/pull/11755))
* decimal 제약 조건의 강제 변환 제거 ([@Viicos](https://github.com/Viicos), [#11772](https://github.com/pydantic/pydantic/pull/11772))
* mypy 플러그인에서 루트 타입을 펼칠 때의 비정상 종료 수정 ([@Viicos](https://github.com/Viicos), [#11735](https://github.com/pydantic/pydantic/pull/11735))
* 모든 필드가 완성된 후에만 모델을 완성된 것으로 표시 ([@DouweM](https://github.com/DouweM), [#11759](https://github.com/pydantic/pydantic/pull/11759))
* 유효성 검사기 코어 스키마에 `field_name`을 제공하지 않음 ([@DouweM](https://github.com/DouweM), [#11761](https://github.com/pydantic/pydantic/pull/11761))
* 재귀적 제네릭 모델의 문제 수정 ([@Viicos](https://github.com/Viicos), [#11775](https://github.com/pydantic/pydantic/pull/11775))
* 네임스페이스 검사 중 비공개 어트리뷰트의 정규화된 이름 비교 수정 ([@karta9821](https://github.com/karta9821), [#11803](https://github.com/pydantic/pydantic/pull/11803))
* slots와 `validate_assignment`를 사용하는 Pydantic 데이터클래스를 언피클할 수 있도록 보장 ([@Viicos](https://github.com/Viicos), [#11769](https://github.com/pydantic/pydantic/pull/11769))
* 스키마 수집 중 `function-before` 스키마 순회 ([@Viicos](https://github.com/Viicos), [#11801](https://github.com/pydantic/pydantic/pull/11801))
* 표준 라이브러리 데이터클래스 확인 수정 ([@Viicos](https://github.com/Viicos), [#11822](https://github.com/pydantic/pydantic/pull/11822))
* 타입 변수 맵을 적용한 후 `FieldInfo`가 완성되었는지 확인 ([@Viicos](https://github.com/Viicos), [#11855](https://github.com/pydantic/pydantic/pull/11855))
* `model_rebuild()`에서 모의(mock) 유효성 검사기/직렬화기를 삭제하지 않음 ([@Viicos](https://github.com/Viicos), [#11890](https://github.com/pydantic/pydantic/pull/11890))
* 스키마 생성 전에 데이터클래스 필드를 다시 빌드 ([@Viicos](https://github.com/Viicos), [#11949](https://github.com/pydantic/pydantic/pull/11949))
* 원래의 필드 대입을 항상 `FieldInfo`에 저장 ([@Viicos](https://github.com/Viicos), [#11946](https://github.com/pydantic/pydantic/pull/11946))
* 사용 중단된 메서드를 필드 기본값으로 사용하지 않음 ([@Viicos](https://github.com/Viicos), [#11914](https://github.com/pydantic/pydantic/pull/11914))
* PEP 695 타입 별칭에 콜러블 판별자를 적용할 수 있도록 허용 ([@Viicos](https://github.com/Viicos), [#11941](https://github.com/pydantic/pydantic/pull/11941))
* `SkipValidation`을 사용할 때 코어 스키마 생성 경고를 억제 ([@ygsh0816](https://github.com/ygsh0816), [#12002](https://github.com/pydantic/pydantic/pull/12002))
* `validate_default`가 `True`로 설정된 경우 유효하지 않은 `Field()` 기본값에 대해 타입 검사 오류를 내지 않음 ([@Viicos](https://github.com/Viicos), [#11988](https://github.com/pydantic/pydantic/pull/11988))
* 데이터클래스에서 Pydantic의 `Field()` 함수를 지원하는 로직 리팩터링 ([@Viicos](https://github.com/Viicos), [#12051](https://github.com/pydantic/pydantic/pull/12051))

#### 패키징

* PEP 639를 사용하도록 프로젝트 메타데이터 업데이트 ([@Viicos](https://github.com/Viicos), [#11694](https://github.com/pydantic/pydantic/pull/11694))
* `mkdocs-llmstxt`를 v0.2.0으로 업그레이드 ([@Viicos](https://github.com/Viicos), [#11725](https://github.com/pydantic/pydantic/pull/11725))
* `pydantic-core`를 v2.35.1로 업그레이드 ([@Viicos](https://github.com/Viicos), [#11963](https://github.com/pydantic/pydantic/pull/11963))
* dawidd6/action-download-artifact를 10에서 11로 업그레이드 ([@dependabot](https://github.com/dependabot)[bot]) ([#12033](https://github.com/pydantic/pydantic/pull/12033))
* astral-sh/setup-uv를 5에서 6으로 업그레이드 ([@dependabot](https://github.com/dependabot)[bot]) ([#11826](https://github.com/pydantic/pydantic/pull/11826))
* mypy를 1.17.0으로 업데이트 ([@Viicos](https://github.com/Viicos), [#12076](https://github.com/pydantic/pydantic/pull/12076))

### 새로운 기여자

* [@parth-paradkar](https://github.com/parth-paradkar)님이 [#11695](https://github.com/pydantic/pydantic/pull/11695)에서 처음으로 기여했습니다
* [@dqkqd](https://github.com/dqkqd)님이 [#11739](https://github.com/pydantic/pydantic/pull/11739)에서 처음으로 기여했습니다
* [@fhightower](https://github.com/fhightower)님이 [#11722](https://github.com/pydantic/pydantic/pull/11722)에서 처음으로 기여했습니다
* [@gbaian10](https://github.com/gbaian10)님이 [#11766](https://github.com/pydantic/pydantic/pull/11766)에서 처음으로 기여했습니다
* [@DouweM](https://github.com/DouweM)님이 [#11759](https://github.com/pydantic/pydantic/pull/11759)에서 처음으로 기여했습니다
* [@bowenliang123](https://github.com/bowenliang123)님이 [#11719](https://github.com/pydantic/pydantic/pull/11719)에서 처음으로 기여했습니다
* [@rawwar](https://github.com/rawwar)님이 [#11799](https://github.com/pydantic/pydantic/pull/11799)에서 처음으로 기여했습니다
* [@karta9821](https://github.com/karta9821)님이 [#11803](https://github.com/pydantic/pydantic/pull/11803)에서 처음으로 기여했습니다
* [@jinnovation](https://github.com/jinnovation)님이 [#11834](https://github.com/pydantic/pydantic/pull/11834)에서 처음으로 기여했습니다
* [@zmievsa](https://github.com/zmievsa)님이 [#11861](https://github.com/pydantic/pydantic/pull/11861)에서 처음으로 기여했습니다
* [@Otto-AA](https://github.com/Otto-AA)님이 [#11860](https://github.com/pydantic/pydantic/pull/11860)에서 처음으로 기여했습니다
* [@ygsh0816](https://github.com/ygsh0816)님이 [#12002](https://github.com/pydantic/pydantic/pull/12002)에서 처음으로 기여했습니다
* [@lukland](https://github.com/lukland)님이 [#12015](https://github.com/pydantic/pydantic/pull/12015)에서 처음으로 기여했습니다
* [@Dima-Bulavenko](https://github.com/Dima-Bulavenko)님이 [#11987](https://github.com/pydantic/pydantic/pull/11987)에서 처음으로 기여했습니다
* [@GSemikozov](https://github.com/GSemikozov)님이 [#12050](https://github.com/pydantic/pydantic/pull/12050)에서 처음으로 기여했습니다
* [@hannah-heywa](https://github.com/hannah-heywa)님이 [#12082](https://github.com/pydantic/pydantic/pull/12082)에서 처음으로 기여했습니다

## v2.11.10 (2025-10-04)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.11.10)

### 변경 사항

#### 수정

* v1.10.24 변경 사항 백포트 ([@Viicos](https://github.com/Viicos))

## v2.11.9 (2025-09-13)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.11.9)

### 변경 사항

#### 수정

* v1.10.23 변경 사항 백포트 ([@Viicos](https://github.com/Viicos))

## v2.11.8 (2025-09-13)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.11.8)

### 변경 사항

#### 수정

* mypy 1.18을 위한 mypy 플러그인 수정 ([@cdce8p](https://github.com/cdce8p), [#12209](https://github.com/pydantic/pydantic/pull/12209))

## v2.11.7 (2025-06-14)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.11.7)

### 변경 사항

#### 수정

* `FieldInfo` 빌드 중 필요하면 `FieldInfo` 인스턴스 복사 ([@Viicos](https://github.com/Viicos), [#11898](https://github.com/pydantic/pydantic/pull/11898))

## v2.11.6 (2025-06-13)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.11.6)

### 변경 사항

#### 수정

* 스키마 생성 전에 데이터클래스 필드를 다시 빌드 ([@Viicos](https://github.com/Viicos), [#11949](https://github.com/pydantic/pydantic/pull/11949))
* 원래의 필드 대입을 항상 `FieldInfo`에 저장 ([@Viicos](https://github.com/Viicos), [#11946](https://github.com/pydantic/pydantic/pull/11946))

## v2.11.5 (2025-05-22)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.11.5)

### 변경 사항

#### 수정

* 타입 변수 맵을 적용한 후 `FieldInfo`가 완성되었는지 확인 ([@Viicos](https://github.com/Viicos), [#11855](https://github.com/pydantic/pydantic/pull/11855))
* `model_rebuild()`에서 모의(mock) 유효성 검사기/직렬화기를 삭제하지 않음 ([@Viicos](https://github.com/Viicos), [#11890](https://github.com/pydantic/pydantic/pull/11890))
* 모델 재빌드 시 메타데이터를 중복시키지 않음 ([@Viicos](https://github.com/Viicos), [#11902](https://github.com/pydantic/pydantic/pull/11902))

## v2.11.4 (2025-04-29)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.11.4)

### 변경 사항

#### 변경

* `create_model()`에서 구성과 기반 클래스를 함께 지정할 수 있도록 허용 ([@Viicos](https://github.com/Viicos), [#11714](https://github.com/pydantic/pydantic/pull/11714)). 이전에는 (지원할 의도는 아니었지만) `model_config`를 필드로 제공할 수 있어 구성과 기반 클래스를 모두 제공하는 것이 가능했기 때문에 이 변경을 백포트했습니다.

#### 수정

* 제네릭 캐시 우회책 제거 ([@Viicos](https://github.com/Viicos), [#11755](https://github.com/pydantic/pydantic/pull/11755))
* decimal 제약 조건의 강제 변환 제거 ([@Viicos](https://github.com/Viicos), [#11772](https://github.com/pydantic/pydantic/pull/11772))
* mypy 플러그인에서 루트 타입을 펼칠 때의 비정상 종료 수정 ([@Viicos](https://github.com/Viicos), [#11735](https://github.com/pydantic/pydantic/pull/11735))
* 재귀적 제네릭 모델의 문제 수정 ([@Viicos](https://github.com/Viicos), [#11775](https://github.com/pydantic/pydantic/pull/11775))
* 스키마 수집 중 `function-before` 스키마 순회 ([@Viicos](https://github.com/Viicos), [#11801](https://github.com/pydantic/pydantic/pull/11801))

#### 패키징

* `mkdocs-llmstxt`를 v0.2.0으로 업그레이드 ([@Viicos](https://github.com/Viicos), [#11725](https://github.com/pydantic/pydantic/pull/11725))

## v2.11.3 (2025-04-08)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.11.3)

### 변경 사항

#### 수정

* 모델 필드를 다시 빌드할 때 필드 설명 보존 ([@Viicos](https://github.com/Viicos), [#11698](https://github.com/pydantic/pydantic/pull/11698))

#### 패키징

* V1 사본을 v1.10.21로 업데이트 ([@Viicos](https://github.com/Viicos), [#11706](https://github.com/pydantic/pydantic/pull/11706))

## v2.11.2 (2025-04-03)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.11.2)

### 변경 사항

#### 수정

* `pydantic-core`를 v2.33.1로 업그레이드 ([@Viicos](https://github.com/Viicos), [#11678](https://github.com/pydantic/pydantic/pull/11678))
* 비공개 어트리뷰트를 설정하기 전에 `__pydantic_private__`가 존재하는지 보장 ([@Viicos](https://github.com/Viicos), [#11666](https://github.com/pydantic/pydantic/pull/11666))
* 부모 클래스의 필드를 사용할 때 `FieldInfo._complete`를 재정의하지 않음 ([@Viicos](https://github.com/Viicos), [#11668](https://github.com/pydantic/pydantic/pull/11668))
* 판별 유니언을 적용할 때 사용 가능한 정의를 제공 ([@Viicos](https://github.com/Viicos), [#11670](https://github.com/pydantic/pydantic/pull/11670))
* mypy 플러그인에서 변수의 루트 타입을 펼치지 않음 ([@Viicos](https://github.com/Viicos), [#11676](https://github.com/pydantic/pydantic/pull/11676))
* 모델 필드 사용 중단 메시지에 어트리뷰트 이름을 언급 ([@Viicos](https://github.com/Viicos), [#11674](https://github.com/pydantic/pydantic/pull/11674))
* 매개변수화된 매핑을 올바르게 유효성 검사 ([@Viicos](https://github.com/Viicos), [#11658](https://github.com/pydantic/pydantic/pull/11658))

## v2.11.1 (2025-03-28)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.11.1)

### 변경 사항

#### 수정

* 직렬화 스키마나 메타데이터를 담은 `'definitions-ref'` 스키마를 재정의하지 않음 ([@Viicos](https://github.com/Viicos), [#11644](https://github.com/pydantic/pydantic/pull/11644))

## v2.11.0 (2025-03-27)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.11.0)

### 변경 사항

Pydantic v2.11은 Pydantic 모델의 빌드 시간 성능(그리고 코어 스키마 생성 전반)에 크게 집중한 버전입니다. 자세한 내용은 [블로그 게시물](https://pydantic.dev/articles/pydantic-v2-11-release)을 참고하세요.

#### 새 기능

* URL 타입에 `encoded_string()` 메서드 추가 ([@YassinNouh21](https://github.com/YassinNouh21), [#11580](https://github.com/pydantic/pydantic/pull/11580))
* `@validate_call` 데코레이터에 `defer_build` 지원 추가 ([@Viicos](https://github.com/Viicos), [#11584](https://github.com/pydantic/pydantic/pull/11584))
* `@with_config` 데코레이터를 키워드 인수와 함께 사용할 수 있도록 허용 ([@Viicos](https://github.com/Viicos), [#11608](https://github.com/pydantic/pydantic/pull/11608))
* JSON 스키마 생성에서 기본값 포함 여부의 사용자 정의를 단순화 ([@Viicos](https://github.com/Viicos), [#11634](https://github.com/pydantic/pydantic/pull/11634))
* `generate_arguments_schema()` 함수 추가 ([@Viicos](https://github.com/Viicos), [#11572](https://github.com/pydantic/pydantic/pull/11572))

#### 수정

* 언패킹된 가변 키워드 매개변수에 제네릭 타입 지정 딕셔너리를 사용할 수 있도록 허용 ([@Viicos](https://github.com/Viicos), [#11571](https://github.com/pydantic/pydantic/pull/11571))
* 캐시된 프로퍼티와 자기 참조 모델이 포함된 모델의 문자열 표현을 계산할 때의 런타임 오류 수정 ([@Viicos](https://github.com/Viicos), [#11579](https://github.com/pydantic/pydantic/pull/11579))
* 파이프라인 API에서 줄임표(ellipsis)를 사용할 때 다른 단계를 보존 ([@Viicos](https://github.com/Viicos), [#11626](https://github.com/pydantic/pydantic/pull/11626))
* 지연된 판별자 적용 로직 수정 ([@Viicos](https://github.com/Viicos), [#11591](https://github.com/pydantic/pydantic/pull/11591))

#### 패키징

* `pydantic-core`를 v2.33.0으로 업그레이드 ([@Viicos](https://github.com/Viicos), [#11631](https://github.com/pydantic/pydantic/pull/11631))

### 새로운 기여자

* [@cmenon12](https://github.com/cmenon12)님이 [#11562](https://github.com/pydantic/pydantic/pull/11562)에서 처음으로 기여했습니다
* [@Jeukoh](https://github.com/Jeukoh)님이 [#11611](https://github.com/pydantic/pydantic/pull/11611)에서 처음으로 기여했습니다

## v2.11.0b2 (2025-03-17)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.11.0b2)

### 변경 사항

#### 새 기능

* 프리 스레딩에 대한 실험적 지원 추가 ([@Viicos](https://github.com/Viicos), [#11516](https://github.com/pydantic/pydantic/pull/11516))

#### 수정

* 문자열화된 어노테이션에서 `NotRequired` 한정자가 고려되지 않던 문제 수정 ([@Viicos](https://github.com/Viicos), [#11559](https://github.com/pydantic/pydantic/pull/11559))

#### 패키징

* `pydantic-core`를 v2.32.0으로 업그레이드 ([@Viicos](https://github.com/Viicos), [#11567](https://github.com/pydantic/pydantic/pull/11567))

### 새로운 기여자

* [@joren485](https://github.com/joren485)님이 [#11547](https://github.com/pydantic/pydantic/pull/11547)에서 처음으로 기여했습니다

## v2.11.0b1 (2025-03-06)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.11.0b1)

### 변경 사항

#### 새 기능

* 기본값과 함께 경계 또는 제약 조건을 모두 갖는 치환되지 않은 타입 변수 지원 - [@FyZzyss](https://github.com/FyZzyss) 님, https://github.com/pydantic/pydantic/pull/10789
* `FieldInfo`에 `default_factory_takes_validated_data` 프로퍼티 추가 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11034
* `type[]` 안에서 제네릭 별칭이 사용될 때 더 나은 오류 발생 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11088
* PEP 695 제네릭 구문을 제대로 지원 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11189
* 타입 변수 기본값을 제대로 지원 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11332
* v6, v7, v8 UUID의 유효성 검사 지원 추가 - [@astei](https://github.com/astei) 님, https://github.com/pydantic/pydantic/pull/11436
* 별칭 구성 API 개선 - [@sydney-runkle](https://github.com/sydney-runkle) 님, https://github.com/pydantic/pydantic/pull/11468

#### 변경

* `create_model`의 필드 정의 형식 재작업 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11032
* 기본값이 있는 필드가 final로 어노테이션되면 사용 중단 경고 발생 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11168
* 인스턴스에서 `model_fields`와 `model_computed_fields`에 접근하는 것을 사용 중단 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11169
* **호환성을 깨는 변경:** 경로 타입의 코어 스키마 생성 로직을 `GenerateSchema` 클래스 안으로 이동 - [@sydney-runkle](https://github.com/sydney-runkle) 님, https://github.com/pydantic/pydantic/pull/10846
* Python 3.8 지원 제거 - [@sydney-runkle](https://github.com/sydney-runkle) 님, https://github.com/pydantic/pydantic/pull/11258
* `get_type_ref` 호출 최적화 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/10863
* `pydantic-core`의 코어 스키마 유효성 검사 비활성화 - [@sydney-runkle](https://github.com/sydney-runkle) 님, https://github.com/pydantic/pydantic/pull/11271

#### 성능

* 스키마 빌드 중 필요한 경우에만 `FieldInfo` 어노테이션 평가 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/10769
* 세터 함수를 캐시하여 Pydantic 모델의 `__setattr__` 성능 개선 - [@MarkusSintonen](https://github.com/MarkusSintonen) 님, https://github.com/pydantic/pydantic/pull/10868
* 어노테이션 적용 성능 개선 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11186
* `_typing_extra` 모듈의 성능 개선 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11255
* 스키마 정리 로직 리팩터링 및 최적화 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11244
* `CoreConfig` 인스턴스를 만들 때 딕셔너리를 하나만 생성 - [@sydney-runkle](https://github.com/sydney-runkle) 님, https://github.com/pydantic/pydantic/pull/11384
* `pydantic-core`를 업그레이드하여 `SchemaValidator`와 `SchemaSerializer` 캐싱 사용 - [@sydney-runkle](https://github.com/sydney-runkle) 님, https://github.com/pydantic/pydantic/pull/11402
* 매개변수화된 제네릭 Pydantic 모델에 캐시된 코어 스키마 재사용 - [@MarkusSintonen](https://github.com/MarkusSintonen) 님, https://github.com/pydantic/pydantic/pull/11434

#### 수정

* `TypeAdapter` 인스턴스의 repr 개선 - [@sydney-runkle](https://github.com/sydney-runkle) 님, https://github.com/pydantic/pydantic/pull/10872
* 매개변수화된 `TypeAdapter`를 인스턴스화할 때 올바른 프레임 사용 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/10893
* mypy 플러그인에서 기본값이 있는 final 필드를 클래스 변수로 추론 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11121
* PEP 695 타입 별칭을 사용하는 경우 `Literal` 값을 재귀적으로 언패킹 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11114
* 메모리 누수와 성능 문제를 피하기 위해 `ModelMetaclass`에서 `__subclasscheck__` 재정의 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11116
* 사용되지 않는 `_extract_get_pydantic_json_schema()` 매개변수 제거 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11155
* 유효하지 않은 유니언 변형에 대한 판별 유니언 오류 메시지 개선 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11161
* `Annotated` 형태를 사용하는 경우 PEP 695 타입 별칭 언패킹 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11109
* `deprecated_instance_property` 경고에 누락된 stacklevel 추가 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11200
* 변경된 데이터의 공유를 피하기 위해 `WithJsonSchema` 스키마 복사 - [@thejcannon](https://github.com/thejcannon) 님, https://github.com/pydantic/pydantic/pull/11014
* 다른 모델을 매개변수화하는 중에는 매개변수화된 모델을 캐시하지 않음 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/10704
* `CoreMetadata` 정의에 판별 유니언 관련 메타데이터 항목 추가 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11216
* 스키마 정의 로직을 `_Definitions` 클래스로 통합 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11208
* mypy 플러그인에서 루트 모델 필드를 `root` 타입의 값으로 초기화하는 것을 지원 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11212
* 데이터클래스와 `use_attribute_docstrings`에 관한 여러 문제 수정 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11246
* `decimal_places_validator`에서 필요한 경우에만 정규화된 소수 자릿수 계산 - [@misrasaurabh1](https://github.com/misrasaurabh1) 님, https://github.com/pydantic/pydantic/pull/11281
* mypy 플러그인에 `validation_alias` 지원 추가 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11295
* `"examples"` 키가 있을 때의 JSON 스키마 참조 수집 수정 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11305
* mypy 플러그인에서 모델 직렬화기 함수를 클래스 메서드로 변환하지 않음 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11298
* `GenerateJsonSchema.literal_schema()` 구현 단순화 - [@misrasaurabh1](https://github.com/misrasaurabh1) 님, https://github.com/pydantic/pydantic/pull/11321
* `ClickHouseDsn`에 허용되는 스킴 추가 - [@Maze21127](https://github.com/Maze21127) 님, https://github.com/pydantic/pydantic/pull/11319
* decimal 제약 조건을 `Decimal` 인스턴스로 강제 변환 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11350
* 함수 스키마를 처리할 때 올바른 JSON 스키마 모드 사용 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11367
* 타입 평가 중 재귀 오류를 만났을 때의 예외 메시지 개선 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11356
* 임의의 딕셔너리 스키마에 항상 `additionalProperties: True` 포함 - [@austinyu](https://github.com/austinyu) 님, https://github.com/pydantic/pydantic/pull/11392
* 직렬화 메서드에 `fallback` 매개변수 노출 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11398
* 경로 직렬화 동작 수정 - [@sydney-runkle](https://github.com/sydney-runkle) 님, https://github.com/pydantic/pydantic/pull/11416
* 모델 재빌드 중 유효성 검사기와 직렬화기를 재사용하지 않음 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11429
* 모델을 다시 빌드할 때 모델 필드 수집 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11388
* 동결된(frozen) 모델에서 캐시된 프로퍼티를 변경할 수 있도록 허용 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11432
* `Sequence` 타입의 튜플 직렬화 수정 - [@sydney-runkle](https://github.com/sydney-runkle) 님, https://github.com/pydantic/pydantic/pull/11435
* 수정: `__get_pydantic_core_schema__`도 정의된 클래스에서는 `__get_validators__`를 확인하지 않음 - [@tlambert03](https://github.com/tlambert03) 님, https://github.com/pydantic/pydantic/pull/11444
* 콜러블 인스턴스를 직렬화기로 사용할 수 있도록 허용 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11451
* 필드를 프로퍼티로 재정의할 때 발생하는 오류 개선 - [@sydney-runkle](https://github.com/sydney-runkle) 님, https://github.com/pydantic/pydantic/pull/11459
* JSON 메타데이터를 가진 참조 가능한 코어 스키마의 JSON 스키마 생성 수정 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11475
* 유니언 멤버 타입에 strict 지정 지원 - [@sydney-runkle](https://github.com/sydney-runkle) 님, https://github.com/pydantic/pydantic/pull/11481
* `validate_by_alias`가 `False`이면 `validate_by_name`을 암묵적으로 `True`로 설정 - [@sydney-runkle](https://github.com/sydney-runkle) 님, https://github.com/pydantic/pydantic/pull/11503
* mypy 플러그인에서 `BaseSettings.__init__` 시그니처를 합성할 때 `Any`의 타입 변경 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11497
* 다른 타입 변수를 참조하는 타입 변수 기본값 지원 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11520
* 0년에서 발생하던 `ValueError` 수정 - [@davidhewitt](https://github.com/davidhewitt) 님, https://github.com/pydantic/pydantic-core/pull/1583
* `dataclass`의 `InitVar`는 직렬화에서 필수가 아니어야 함 - [@sydney-runkle](https://github.com/sydney-runkle) 님, https://github.com/pydantic/pydantic-core/pull/1602

#### 패키징

* `check_pydantic_core_version()` 함수 추가 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11324
* `greenlet` 개발 의존성 제거 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11351
* `typing-inspection` 라이브러리 사용 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11479
* `pydantic-core`를 `v2.31.1`로 업그레이드 - [@sydney-runkle](https://github.com/sydney-runkle) 님, https://github.com/pydantic/pydantic/pull/11526

## 새로운 기여자

* [@FyZzyss](https://github.com/FyZzyss)님이 https://github.com/pydantic/pydantic/pull/10789 에서 처음으로 기여했습니다
* [@tamird](https://github.com/tamird)님이 https://github.com/pydantic/pydantic/pull/10948 에서 처음으로 기여했습니다
* [@felixxm](https://github.com/felixxm)님이 https://github.com/pydantic/pydantic/pull/11077 에서 처음으로 기여했습니다
* [@alexprabhat99](https://github.com/alexprabhat99)님이 https://github.com/pydantic/pydantic/pull/11082 에서 처음으로 기여했습니다
* [@Kharianne](https://github.com/Kharianne)님이 https://github.com/pydantic/pydantic/pull/11111 에서 처음으로 기여했습니다
* [@mdaffad](https://github.com/mdaffad)님이 https://github.com/pydantic/pydantic/pull/11177 에서 처음으로 기여했습니다
* [@thejcannon](https://github.com/thejcannon)님이 https://github.com/pydantic/pydantic/pull/11014 에서 처음으로 기여했습니다
* [@thomasfrimannkoren](https://github.com/thomasfrimannkoren)님이 https://github.com/pydantic/pydantic/pull/11251 에서 처음으로 기여했습니다
* [@usernameMAI](https://github.com/usernameMAI)님이 https://github.com/pydantic/pydantic/pull/11275 에서 처음으로 기여했습니다
* [@ananiavito](https://github.com/ananiavito)님이 https://github.com/pydantic/pydantic/pull/11302 에서 처음으로 기여했습니다
* [@pawamoy](https://github.com/pawamoy)님이 https://github.com/pydantic/pydantic/pull/11311 에서 처음으로 기여했습니다
* [@Maze21127](https://github.com/Maze21127)님이 https://github.com/pydantic/pydantic/pull/11319 에서 처음으로 기여했습니다
* [@kauabh](https://github.com/kauabh)님이 https://github.com/pydantic/pydantic/pull/11369 에서 처음으로 기여했습니다
* [@jaceklaskowski](https://github.com/jaceklaskowski)님이 https://github.com/pydantic/pydantic/pull/11353 에서 처음으로 기여했습니다
* [@tmpbeing](https://github.com/tmpbeing)님이 https://github.com/pydantic/pydantic/pull/11375 에서 처음으로 기여했습니다
* [@petyosi](https://github.com/petyosi)님이 https://github.com/pydantic/pydantic/pull/11405 에서 처음으로 기여했습니다
* [@austinyu](https://github.com/austinyu)님이 https://github.com/pydantic/pydantic/pull/11392 에서 처음으로 기여했습니다
* [@mikeedjones](https://github.com/mikeedjones)님이 https://github.com/pydantic/pydantic/pull/11402 에서 처음으로 기여했습니다
* [@astei](https://github.com/astei)님이 https://github.com/pydantic/pydantic/pull/11436 에서 처음으로 기여했습니다
* [@dsayling](https://github.com/dsayling)님이 https://github.com/pydantic/pydantic/pull/11522 에서 처음으로 기여했습니다
* [@sobolevn](https://github.com/sobolevn)님이 https://github.com/pydantic/pydantic-core/pull/1645 에서 처음으로 기여했습니다

## v2.11.0a2 (2025-02-10)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.11.0a2)

### 변경 사항

Pydantic v2.11은 Pydantic 모델의 빌드 시간 성능(그리고 코어 스키마 생성 전반)에 크게 집중한 버전입니다. 이번 릴리스는 또 하나의 초기 알파 릴리스로, 코어 스키마 빌드에 문제를 겪는 사용자로부터 초기 피드백을 모으기 위한 것입니다.

#### 성능

* `CoreConfig` 인스턴스를 만들 때 딕셔너리를 하나만 생성 ([@sydney-runkle](https://github.com/sydney-runkle), [#11384](https://github.com/pydantic/pydantic/pull/11384))

#### 수정

* 함수 스키마를 처리할 때 올바른 JSON 스키마 모드 사용 ([@Viicos](https://github.com/Viicos), [#11367](https://github.com/pydantic/pydantic/pull/11367))
* `examples` 키가 있을 때의 JSON 스키마 참조 로직 수정 ([@Viicos](https://github.com/Viicos), [#11366](https://github.com/pydantic/pydantic/pull/11366))
* 타입 평가 중 재귀 오류를 만났을 때의 예외 메시지 개선 ([@Viicos](https://github.com/Viicos), [#11356](https://github.com/pydantic/pydantic/pull/11356))
* 임의의 딕셔너리 스키마에 항상 `additionalProperties: True` 포함 ([@austinyu](https://github.com/austinyu), [#11392](https://github.com/pydantic/pydantic/pull/11392))
* 직렬화 메서드에 `fallback` 매개변수 노출 ([@Viicos](https://github.com/Viicos), [#11398](https://github.com/pydantic/pydantic/pull/11398))
* 경로 직렬화 동작 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#11416](https://github.com/pydantic/pydantic/pull/11416))

#### 패키징

* `ruff`를 0.9.2에서 0.9.5로 업그레이드 ([@Viicos](https://github.com/Viicos), [#11407](https://github.com/pydantic/pydantic/pull/11407))
* `pydantic-core`를 v2.29.0으로 업그레이드 ([@mikeedjones](https://github.com/mikeedjones), [#11402](https://github.com/pydantic/pydantic/pull/11402))
* 심벌과 pgo를 포함해 로컬에서 빌드한 rust 사용 ([@davidhewitt](https://github.com/davidhewitt), [#11403](https://github.com/pydantic/pydantic/pull/11403))

### 새로운 기여자

* [@kauabh](https://github.com/kauabh)님이 [#11369](https://github.com/pydantic/pydantic/pull/11369)에서 처음으로 기여했습니다
* [@jaceklaskowski](https://github.com/jaceklaskowski)님이 [#11353](https://github.com/pydantic/pydantic/pull/11353)에서 처음으로 기여했습니다
* [@tmpbeing](https://github.com/tmpbeing)님이 [#11375](https://github.com/pydantic/pydantic/pull/11375)에서 처음으로 기여했습니다
* [@petyosi](https://github.com/petyosi)님이 [#11405](https://github.com/pydantic/pydantic/pull/11405)에서 처음으로 기여했습니다
* [@austinyu](https://github.com/austinyu)님이 [#11392](https://github.com/pydantic/pydantic/pull/11392)에서 처음으로 기여했습니다
* [@mikeedjones](https://github.com/mikeedjones)님이 [#11402](https://github.com/pydantic/pydantic/pull/11402)에서 처음으로 기여했습니다

## v2.11.0a1 (2025-01-30)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.11.0a1)

### 변경 사항

Pydantic v2.11은 Pydantic 모델의 빌드 시간 성능(그리고 코어 스키마 생성 전반)에 크게 집중한 버전입니다. 이번 릴리스는 초기 알파 릴리스로, 코어 스키마 빌드에 문제를 겪는 사용자로부터 초기 피드백을 모으기 위한 것입니다.

#### 새 기능

* 기본값과 함께 경계 또는 제약 조건을 모두 갖는 치환되지 않은 타입 변수 지원 ([@FyZzyss](https://github.com/FyZzyss), [#10789](https://github.com/pydantic/pydantic/pull/10789))
* `FieldInfo`에 `default_factory_takes_validated_data` 프로퍼티 추가 ([@Viicos](https://github.com/Viicos), [#11034](https://github.com/pydantic/pydantic/pull/11034))
* `type[]` 안에서 제네릭 별칭이 사용될 때 더 나은 오류 발생 ([@Viicos](https://github.com/Viicos), [#11088](https://github.com/pydantic/pydantic/pull/11088))
* PEP 695 제네릭 구문을 제대로 지원 ([@Viicos](https://github.com/Viicos), [#11189](https://github.com/pydantic/pydantic/pull/11189))
* 타입 변수 기본값을 제대로 지원 ([@Viicos](https://github.com/Viicos), [#11332](https://github.com/pydantic/pydantic/pull/11332))

#### 변경

* `create_model`의 필드 정의 형식 재작업 ([@Viicos](https://github.com/Viicos), [#11032](https://github.com/pydantic/pydantic/pull/11032))
* 기본값이 있는 필드가 final로 어노테이션되면 사용 중단 경고 발생 ([@Viicos](https://github.com/Viicos), [#11168](https://github.com/pydantic/pydantic/pull/11168))
* 인스턴스에서 `model_fields`와 `model_computed_fields`에 접근하는 것을 사용 중단 ([@Viicos](https://github.com/Viicos), [#11169](https://github.com/pydantic/pydantic/pull/11169))
* 경로 타입의 코어 스키마 생성 로직을 `GenerateSchema` 클래스 안으로 이동 ([@sydney-runkle](https://github.com/sydney-runkle), [#10846](https://github.com/pydantic/pydantic/pull/10846))
* `deque` 스키마 생성을 `GenerateSchema` 클래스로 이동 ([@sydney-runkle](https://github.com/sydney-runkle), [#11239](https://github.com/pydantic/pydantic/pull/11239))
* `Mapping` 스키마 생성을 `GenerateSchema`로 이동하여 `prepare_annotations_for_known_type` 우회책 제거를 완료 ([@sydney-runkle](https://github.com/sydney-runkle), [#11247](https://github.com/pydantic/pydantic/pull/11247))
* Python 3.8 지원 제거 ([@sydney-runkle](https://github.com/sydney-runkle), [#11258](https://github.com/pydantic/pydantic/pull/11258))
* `pydantic-core`의 코어 스키마 유효성 검사 비활성화 ([@sydney-runkle](https://github.com/sydney-runkle), [#11271](https://github.com/pydantic/pydantic/pull/11271))

#### 성능

* 스키마 빌드 중 필요한 경우에만 `FieldInfo` 어노테이션 평가 ([@Viicos](https://github.com/Viicos), [#10769](https://github.com/pydantic/pydantic/pull/10769))
* `get_type_ref` 호출 최적화 ([@Viicos](https://github.com/Viicos), [#10863](https://github.com/pydantic/pydantic/pull/10863))
* 세터 함수를 캐시하여 Pydantic 모델의 `__setattr__` 성능 개선 ([@MarkusSintonen](https://github.com/MarkusSintonen), [#10868](https://github.com/pydantic/pydantic/pull/10868))
* 어노테이션 적용 성능 개선 ([@Viicos](https://github.com/Viicos), [#11186](https://github.com/pydantic/pydantic/pull/11186))
* `_typing_extra` 모듈의 성능 개선 ([@Viicos](https://github.com/Viicos), [#11255](https://github.com/pydantic/pydantic/pull/11255))
* 스키마 정리 로직 리팩터링 및 최적화 ([@Viicos](https://github.com/Viicos), [@MarkusSintonen](https://github.com/MarkusSintonen), [#11244](https://github.com/pydantic/pydantic/pull/11244))

#### 수정

* `_internal/_validators.py`에 대한 유효성 검사 테스트 추가 ([@tkasuz](https://github.com/tkasuz), [#10763](https://github.com/pydantic/pydantic/pull/10763))
* `TypeAdapter` 인스턴스의 repr 개선 ([@sydney-runkle](https://github.com/sydney-runkle), [#10872](https://github.com/pydantic/pydantic/pull/10872))
* "ci: 디버그 심벌을 포함해 로컬에서 빌드한 pydantic-core 사용" 되돌림 ([@sydney-runkle](https://github.com/sydney-runkle), [#10942](https://github.com/pydantic/pydantic/pull/10942))
* 모든 FastAPI 테스트 다시 활성화 ([@tamird](https://github.com/tamird), [#10948](https://github.com/pydantic/pydantic/pull/10948))
* HISTORY.md의 오타 수정 ([@felixxm](https://github.com/felixxm), [#11077](https://github.com/pydantic/pydantic/pull/11077))
* mypy 플러그인에서 기본값이 있는 final 필드를 클래스 변수로 추론 ([@Viicos](https://github.com/Viicos), [#11121](https://github.com/pydantic/pydantic/pull/11121))
* PEP 695 타입 별칭을 사용하는 경우 `Literal` 값을 재귀적으로 언패킹 ([@Viicos](https://github.com/Viicos), [#11114](https://github.com/pydantic/pydantic/pull/11114))
* 메모리 누수와 성능 문제를 피하기 위해 `ModelMetaclass`에서 `__subclasscheck__` 재정의 ([@Viicos](https://github.com/Viicos), [#11116](https://github.com/pydantic/pydantic/pull/11116))
* 사용되지 않는 `_extract_get_pydantic_json_schema()` 매개변수 제거 ([@Viicos](https://github.com/Viicos), [#11155](https://github.com/pydantic/pydantic/pull/11155))
* 서드파티 테스트에 FastAPI와 SQLModel 추가 ([@sydney-runkle](https://github.com/sydney-runkle), [#11044](https://github.com/pydantic/pydantic/pull/11044))
* 서드파티 테스트의 조건식 구문 수정 ([@Viicos](https://github.com/Viicos), [#11162](https://github.com/pydantic/pydantic/pull/11162))
* FastAPI 테스트를 서드파티 워크플로로 이동 ([@Viicos](https://github.com/Viicos), [#11164](https://github.com/pydantic/pydantic/pull/11164))
* 유효하지 않은 유니언 변형에 대한 판별 유니언 오류 메시지 개선 ([@Viicos](https://github.com/Viicos), [#11161](https://github.com/pydantic/pydantic/pull/11161))
* `Annotated` 형태를 사용하는 경우 PEP 695 타입 별칭 언패킹 ([@Viicos](https://github.com/Viicos), [#11109](https://github.com/pydantic/pydantic/pull/11109))
* 서드파티 실패에 대한 이슈 생성에 `openapi-python-client` 확인을 포함하고 `main` 브랜치 사용 ([@sydney-runkle](https://github.com/sydney-runkle), [#11182](https://github.com/pydantic/pydantic/pull/11182))
* pandera 서드파티 테스트 추가 ([@Viicos](https://github.com/Viicos), [#11193](https://github.com/pydantic/pydantic/pull/11193))
* ODMantic 서드파티 테스트 추가 ([@sydney-runkle](https://github.com/sydney-runkle), [#11197](https://github.com/pydantic/pydantic/pull/11197))
* `deprecated_instance_property` 경고에 누락된 stacklevel 추가 ([@Viicos](https://github.com/Viicos), [#11200](https://github.com/pydantic/pydantic/pull/11200))
* 변경된 데이터의 공유를 피하기 위해 `WithJsonSchema` 스키마 복사 ([@thejcannon](https://github.com/thejcannon), [#11014](https://github.com/pydantic/pydantic/pull/11014))
* 다른 모델을 매개변수화하는 중에는 매개변수화된 모델을 캐시하지 않음 ([@Viicos](https://github.com/Viicos), [#10704](https://github.com/pydantic/pydantic/pull/10704))
* Beanie 서드파티 테스트 다시 활성화 ([@Viicos](https://github.com/Viicos), [#11214](https://github.com/pydantic/pydantic/pull/11214))
* `CoreMetadata` 정의에 판별 유니언 관련 메타데이터 항목 추가 ([@Viicos](https://github.com/Viicos), [#11216](https://github.com/pydantic/pydantic/pull/11216))
* 스키마 정의 로직을 `_Definitions` 클래스로 통합 ([@Viicos](https://github.com/Viicos), [#11208](https://github.com/pydantic/pydantic/pull/11208))
* mypy 플러그인에서 루트 모델 필드를 `root` 타입의 값으로 초기화하는 것을 지원 ([@Viicos](https://github.com/Viicos), [#11212](https://github.com/pydantic/pydantic/pull/11212))
* 데이터클래스와 `use_attribute_docstrings`에 관한 여러 문제 수정 ([@Viicos](https://github.com/Viicos), [#11246](https://github.com/pydantic/pydantic/pull/11246))
* `decimal_places_validator`에서 필요한 경우에만 정규화된 소수 자릿수 계산 ([@misrasaurabh1](https://github.com/misrasaurabh1), [#11281](https://github.com/pydantic/pydantic/pull/11281))
* 유효성 검사 오류 문서에서 잘못 놓인 두 문장 수정 ([@ananiavito](https://github.com/ananiavito), [#11302](https://github.com/pydantic/pydantic/pull/11302))
* 문서의 mkdocstrings 인벤토리 예제 수정 ([@pawamoy](https://github.com/pawamoy), [#11311](https://github.com/pydantic/pydantic/pull/11311))
* mypy 플러그인에 `validation_alias` 지원 추가 ([@Viicos](https://github.com/Viicos), [#11295](https://github.com/pydantic/pydantic/pull/11295))
* mypy 플러그인에서 모델 직렬화기 함수를 클래스 메서드로 변환하지 않음 ([@Viicos](https://github.com/Viicos), [#11298](https://github.com/pydantic/pydantic/pull/11298))
* `GenerateJsonSchema.literal_schema()` 구현 단순화 ([@misrasaurabh1](https://github.com/misrasaurabh1), [#11321](https://github.com/pydantic/pydantic/pull/11321))
* `ClickHouseDsn`에 허용되는 스킴 추가 ([@Maze21127](https://github.com/Maze21127), [#11319](https://github.com/pydantic/pydantic/pull/11319))
* decimal 제약 조건을 `Decimal` 인스턴스로 강제 변환 ([@Viicos](https://github.com/Viicos), [#11350](https://github.com/pydantic/pydantic/pull/11350))
* 0년에서 발생하던 `ValueError` 수정 ([@davidhewitt](https://github.com/davidhewitt), [pydantic-core#1583](https://github.com/pydantic/pydantic-core/pull/1583))

#### 패키징

* dawidd6/action-download-artifact를 6에서 7로 업그레이드 ([@dependabot](https://github.com/dependabot), [#11018](https://github.com/pydantic/pydantic/pull/11018))
* Python 3.12 이상에서 memray 관련 테스트 다시 활성화 ([@Viicos](https://github.com/Viicos), [#11191](https://github.com/pydantic/pydantic/pull/11191))
* astral-sh/setup-uv를 5로 업그레이드 ([@dependabot](https://github.com/dependabot), [#11205](https://github.com/pydantic/pydantic/pull/11205))
* `ruff`를 v0.9.0으로 업그레이드 ([@sydney-runkle](https://github.com/sydney-runkle), [#11254](https://github.com/pydantic/pydantic/pull/11254))
* 정기적인 `uv.lock` 의존성 업데이트 ([@sydney-runkle](https://github.com/sydney-runkle), [#11333](https://github.com/pydantic/pydantic/pull/11333))
* `check_pydantic_core_version()` 함수 추가 ([@Viicos](https://github.com/Viicos), [#11324](https://github.com/pydantic/pydantic/pull/11324))
* `greenlet` 개발 의존성 제거 ([@Viicos](https://github.com/Viicos), [#11351](https://github.com/pydantic/pydantic/pull/11351))
* `pydantic-core`를 v2.28.0으로 업그레이드 ([@Viicos](https://github.com/Viicos), [#11364](https://github.com/pydantic/pydantic/pull/11364))

### 새로운 기여자

* [@FyZzyss](https://github.com/FyZzyss)님이 [#10789](https://github.com/pydantic/pydantic/pull/10789)에서 처음으로 기여했습니다
* [@tamird](https://github.com/tamird)님이 [#10948](https://github.com/pydantic/pydantic/pull/10948)에서 처음으로 기여했습니다
* [@felixxm](https://github.com/felixxm)님이 [#11077](https://github.com/pydantic/pydantic/pull/11077)에서 처음으로 기여했습니다
* [@alexprabhat99](https://github.com/alexprabhat99)님이 [#11082](https://github.com/pydantic/pydantic/pull/11082)에서 처음으로 기여했습니다
* [@Kharianne](https://github.com/Kharianne)님이 [#11111](https://github.com/pydantic/pydantic/pull/11111)에서 처음으로 기여했습니다
* [@mdaffad](https://github.com/mdaffad)님이 [#11177](https://github.com/pydantic/pydantic/pull/11177)에서 처음으로 기여했습니다
* [@thejcannon](https://github.com/thejcannon)님이 [#11014](https://github.com/pydantic/pydantic/pull/11014)에서 처음으로 기여했습니다
* [@thomasfrimannkoren](https://github.com/thomasfrimannkoren)님이 [#11251](https://github.com/pydantic/pydantic/pull/11251)에서 처음으로 기여했습니다
* [@usernameMAI](https://github.com/usernameMAI)님이 [#11275](https://github.com/pydantic/pydantic/pull/11275)에서 처음으로 기여했습니다
* [@ananiavito](https://github.com/ananiavito)님이 [#11302](https://github.com/pydantic/pydantic/pull/11302)에서 처음으로 기여했습니다
* [@pawamoy](https://github.com/pawamoy)님이 [#11311](https://github.com/pydantic/pydantic/pull/11311)에서 처음으로 기여했습니다
* [@Maze21127](https://github.com/Maze21127)님이 [#11319](https://github.com/pydantic/pydantic/pull/11319)에서 처음으로 기여했습니다

## v2.10.6 (2025-01-23)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.10.6)

### 변경 사항

#### 수정

* `'examples'` 키가 있을 때의 JSON 스키마 참조 수집 수정 ([@Viicos](https://github.com/Viicos), [#11325](https://github.com/pydantic/pydantic/pull/11325))
* url의 python 직렬화 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#11331](https://github.com/pydantic/pydantic/pull/11331))

## v2.10.5 (2025-01-08)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.10.5)

### 변경 사항

#### 수정

* Pydantic 모델의 자체 MRO 구현 제거 ([@Viicos](https://github.com/Viicos), [#11184](https://github.com/pydantic/pydantic/pull/11184))
* 유니언의 URL 직렬화 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#11233](https://github.com/pydantic/pydantic/pull/11233))

## v2.10.4 (2024-12-18)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.10.4)

### 변경 사항

#### 수정

* `AnyUrl` 객체의 비교 수정 ([@alexprabhat99](https://github.com/alexprabhat99), [#11082](https://github.com/pydantic/pydantic/pull/11082))
* 함수의 PEP 695 타입 매개변수를 제대로 가져오고, 시그니처에서 어노테이션을 가져오지 않음 ([@Viicos](https://github.com/Viicos), [#11093](https://github.com/pydantic/pydantic/pull/11093))
* 함수 스키마에 JSON 스키마 입력 코어 스키마 포함 ([@Viicos](https://github.com/Viicos), [#11085](https://github.com/pydantic/pydantic/pull/11085))
* TypeError를 피하기 위해 `_BaseUrl`에 `len` 추가 ([@Kharianne](https://github.com/Kharianne), [#11111](https://github.com/pydantic/pydantic/pull/11111))
* 이미 본 참조 목록에서 타입 참조가 제거되도록 보장 ([@Viicos](https://github.com/Viicos), [#11143](https://github.com/pydantic/pydantic/pull/11143))

### 새로운 기여자

* [@FyZzyss](https://github.com/FyZzyss)님이 [#10789](https://github.com/pydantic/pydantic/pull/10789)에서 처음으로 기여했습니다
* [@tamird](https://github.com/tamird)님이 [#10948](https://github.com/pydantic/pydantic/pull/10948)에서 처음으로 기여했습니다
* [@felixxm](https://github.com/felixxm)님이 [#11077](https://github.com/pydantic/pydantic/pull/11077)에서 처음으로 기여했습니다
* [@alexprabhat99](https://github.com/alexprabhat99)님이 [#11082](https://github.com/pydantic/pydantic/pull/11082)에서 처음으로 기여했습니다
* [@Kharianne](https://github.com/Kharianne)님이 [#11111](https://github.com/pydantic/pydantic/pull/11111)에서 처음으로 기여했습니다

#### 패키징

* `pydantic-core`를 v2.27.2로 업그레이드 ([@davidhewitt](https://github.com/davidhewitt), [#11138](https://github.com/pydantic/pydantic/pull/11138))

## v2.10.3 (2024-12-03)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.10.3)

### 변경 사항

#### 수정

* Pydantic 데이터클래스에 `defer_build`가 설정된 경우 필드를 설정 ([@Viicos](https://github.com/Viicos), [#10984](https://github.com/pydantic/pydantic/pull/10984))
* `dict` 코어 스키마 키의 JSON 스키마 참조를 해석하지 않음 ([@Viicos](https://github.com/Viicos), [#10989](https://github.com/pydantic/pydantic/pull/10989))
* `PlainSerializer`와 `WrapSerializer` 함수의 반환 타입을 평가할 때 함수의 globals 사용 ([@Viicos](https://github.com/Viicos), [#11008](https://github.com/pydantic/pydantic/pull/11008))
* v2.9 동작과 호환되도록 url의 호스트 필수 강제 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#11027](https://github.com/pydantic/pydantic/pull/11027))
* `FieldInfo`에 `default_factory_takes_validated_data` 프로퍼티 추가 ([@Viicos](https://github.com/Viicos), [#11034](https://github.com/pydantic/pydantic/pull/11034))
* `serialization` 모드의 url json 스키마 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#11035](https://github.com/pydantic/pydantic/pull/11035))

## v2.10.2 (2024-11-25)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.10.2)

### 변경 사항

#### 수정

* 스키마 빌드 중 필요한 경우에만 FieldInfo 어노테이션 평가 ([@Viicos](https://github.com/Viicos), [#10769](https://github.com/pydantic/pydantic/pull/10769))
* 비공개 필드의 어노테이션을 평가하지 않음 ([@Viicos](https://github.com/Viicos), [#10962](https://github.com/pydantic/pydantic/pull/10962))
* `Secret` 타입과 `Url` 타입에 serialize as any 지원 ([@sydney-runkle](https://github.com/sydney-runkle), [#10947](https://github.com/pydantic/pydantic/pull/10947))
* Python 3.8 및 3.9와 호환되도록 `Field.default`의 타입 힌트 수정 ([@Viicos](https://github.com/Viicos), [#10972](https://github.com/pydantic/pydantic/pull/10972))
* URL 타입에 해시 지원 추가 ([@sydney-runkle](https://github.com/sydney-runkle), [#10975](https://github.com/pydantic/pydantic/pull/10975))
* 타입 검사기에서 `BaseModel.__replace__` 정의를 숨김 ([@Viicos](https://github.com/Viicos), [#10979](https://github.com/pydantic/pydantic/pull/10979))

## v2.10.1 (2024-11-21)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.10.1)

### 변경 사항

#### 수정

* 매개변수화된 `TypeAdapter`를 인스턴스화할 때 올바른 프레임 사용 ([@Viicos](https://github.com/Viicos), [#10893](https://github.com/pydantic/pydantic/pull/10893))
* `default_factory` 유틸리티에서 검증된 데이터에 대한 확인 완화 ([@sydney-runkle](https://github.com/sydney-runkle), [#10909](https://github.com/pydantic/pydantic/pull/10909))
* `model_fields`와 `model_computed_fields`의 타입 검사 문제 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#10911](https://github.com/pydantic/pydantic/pull/10911))
* 표준 라이브러리 `dataclass`의 스키마 생성 중 부모 구성 사용 ([@sydney-runkle](https://github.com/sydney-runkle), [#10928](https://github.com/pydantic/pydantic/pull/10928))
* 직렬화기와 `computed_field`의 반환 타입을 평가할 때 함수의 `globals` 사용 ([@Viicos](https://github.com/Viicos), [#10929](https://github.com/pydantic/pydantic/pull/10929))
* URL 제약 조건 적용 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#10922](https://github.com/pydantic/pydantic/pull/10922))
* 유효성 검사 메서드가 다를 때의 URL 동등성 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#10934](https://github.com/pydantic/pydantic/pull/10934))
* `''`로 지정된 경우의 JSON 스키마 제목 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#10936](https://github.com/pydantic/pydantic/pull/10936))
* `complex` 추론에 대한 `python` 모드 직렬화 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [pydantic-core#1549](https://github.com/pydantic/pydantic-core/pull/1549))

#### 패키징

* `pydantic-core` 버전을 `v2.27.1`로 업그레이드 ([@sydney-runkle](https://github.com/sydney-runkle), [#10938](https://github.com/pydantic/pydantic/pull/10938))

### 새로운 기여자

## v2.10.0 (2024-11-20)

v2.10.0에서 릴리스된 코드는 v2.10.0b2의 코드와 사실상 동일합니다.

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.10.0)

주요 내용은 [v2.10 릴리스 블로그 게시물](https://pydantic.dev/articles/pydantic-v2-10-release)을 참고하세요!

### 변경 사항

#### 새 기능

* `fractions.Fraction` 지원 ([@sydney-runkle](https://github.com/sydney-runkle), [#10318](https://github.com/pydantic/pydantic/pull/10318))
* json 유효성 검사에서 `Hashable` 지원 ([@sydney-runkle](https://github.com/sydney-runkle), [#10324](https://github.com/pydantic/pydantic/pull/10324))
* `linux` 시스템용 `SocketPath` 타입 추가 ([@theunkn0wn1](https://github.com/theunkn0wn1), [#10378](https://github.com/pydantic/pydantic/pull/10378))
* JSON 스키마 `examples`에 임의의 참조 허용 ([@sydney-runkle](https://github.com/sydney-runkle), [#10417](https://github.com/pydantic/pydantic/pull/10417))
* Pydantic 데이터클래스에서 `defer_build` 지원 ([@Viicos](https://github.com/Viicos), [#10313](https://github.com/pydantic/pydantic/pull/10313))
* 중첩된 v1 모델에 대한 v1 / v2 비호환 경고 추가 ([@sydney-runkle](https://github.com/sydney-runkle), [#10431](https://github.com/pydantic/pydantic/pull/10431))
* `@validate_call`에서 가변 키워드 인수의 타입 힌트로 언패킹된 `TypedDict` 지원 추가 ([@Viicos](https://github.com/Viicos), [#10416](https://github.com/pydantic/pydantic/pull/10416))
* `protected_namespaces`에서 컴파일된 패턴 지원 ([@sydney-runkle](https://github.com/sydney-runkle), [#10522](https://github.com/pydantic/pydantic/pull/10522))
* JSON 스키마에서 `propertyNames` 지원 추가 ([@FlorianSW](https://github.com/FlorianSW), [#10478](https://github.com/pydantic/pydantic/pull/10478))
* Python 3.13 이상 지원을 위한 `__replace__` 프로토콜 추가 ([@sydney-runkle](https://github.com/sydney-runkle), [#10596](https://github.com/pydantic/pydantic/pull/10596))
* JSON 스키마 생성을 위한 공개 `sort` 메서드 노출 ([@sydney-runkle](https://github.com/sydney-runkle), [#10595](https://github.com/pydantic/pydantic/pull/10595))
* `@validate_call`의 콜러블 인수에 대한 런타임 유효성 검사 추가 ([@kc0506](https://github.com/kc0506), [#10627](https://github.com/pydantic/pydantic/pull/10627))
* `experimental_allow_partial` 지원 추가 ([@samuelcolvin](https://github.com/samuelcolvin), [#10748](https://github.com/pydantic/pydantic/pull/10748))
* 검증된 데이터를 인수로 받는 기본 팩토리 지원 ([@Viicos](https://github.com/Viicos), [#10678](https://github.com/pydantic/pydantic/pull/10678))
* `ValidationError`와 `PydanticCustomError`의 서브클래스화 허용 ([@Youssefares](https://github.com/Youssefares), [pydantic/pydantic-core#1413](https://github.com/pydantic/pydantic-core/pull/1413))
* `experimental_allow_partial`에 `trailing-strings` 지원 추가 ([@sydney-runkle](https://github.com/sydney-runkle), [#10825](https://github.com/pydantic/pydantic/pull/10825))
* `TypeAdapter`에 `rebuild()` 메서드를 추가하고 `defer_build` 패턴 단순화 ([@sydney-runkle](https://github.com/sydney-runkle), [#10537](https://github.com/pydantic/pydantic/pull/10537))
* `TypeAdapter` 인스턴스의 repr 개선 ([@sydney-runkle](https://github.com/sydney-runkle), [#10872](https://github.com/pydantic/pydantic/pull/10872))

#### 변경

* 인터페이스가 더 안정될 때까지 `SchemaGenerator`의 사용자 정의를 허용하지 않음 ([@sydney-runkle](https://github.com/sydney-runkle), [#10303](https://github.com/pydantic/pydantic/pull/10303))
* 실험적 플래그를 제거하고 `TypeAdapters`에서 깔끔하게 `defer_build` 수행 ([@sydney-runkle](https://github.com/sydney-runkle), [#10329](https://github.com/pydantic/pydantic/pull/10329))
* 제네릭 서브클래스의 `mro` 수정 ([@kc0506](https://github.com/kc0506), [#10100](https://github.com/pydantic/pydantic/pull/10100))
* JSON 스키마 제목 생성 시 공백 제거 ([@sydney-runkle](https://github.com/sydney-runkle), [#10404](https://github.com/pydantic/pydantic/pull/10404))
* `Base64Bytes` 타입에 `b64decode`와 `b64encode` 사용 ([@sydney-runkle](https://github.com/sydney-runkle), [#10486](https://github.com/pydantic/pydantic/pull/10486))
* 보호된 네임스페이스 구성의 기본값 완화 ([@sydney-runkle](https://github.com/sydney-runkle), [#10441](https://github.com/pydantic/pydantic/pull/10441))
* 인스턴스의 원본(origin)이 원래 클래스의 서브클래스이면 매개변수화된 제네릭을 다시 유효성 검사 ([@sydney-runkle](https://github.com/sydney-runkle), [#10666](https://github.com/pydantic/pydantic/pull/10666))
* 구성이 `@dataclass` 데코레이터와 `__pydantic_config__` 어트리뷰트 양쪽에 지정되면 경고 ([@sydney-runkle](https://github.com/sydney-runkle), [#10406](https://github.com/pydantic/pydantic/pull/10406))
* `Field`에 `Ellipsis`(...)를 사용하지 않도록 권장 ([@Viicos](https://github.com/Viicos), [#10661](https://github.com/pydantic/pydantic/pull/10661))
* pydantic url 타입을 어노테이션 방식 대신 서브클래스화 방식으로 마이그레이션 ([@sydney-runkle](https://github.com/sydney-runkle), [#10662](https://github.com/pydantic/pydantic/pull/10662))
* `Literal`과 `Enums`의 JSON 스키마 생성 변경 ([@Viicos](https://github.com/Viicos), [#10692](https://github.com/pydantic/pydantic/pull/10692))
* 타입 변수를 치환할 때 `Any`나 `Never`가 포함된 유니언 단순화 ([@Viicos](https://github.com/Viicos), [#10338](https://github.com/pydantic/pydantic/pull/10338))
* `base64` 바이트를 디코딩할 때 패딩을 요구하지 않음 ([@bschoenmaeckers](https://github.com/bschoenmaeckers), [pydantic/pydantic-core#1448](https://github.com/pydantic/pydantic-core/pull/1448))
* 기원전 1년까지의 날짜 지원 ([@changhc](https://github.com/changhc), [pydantic/speedate#77](https://github.com/pydantic/speedate/pull/77))

#### 성능

* 스키마 정리: 스키마 순회 중 불필요한 복사를 건너뜀 ([@Viicos](https://github.com/Viicos), [#10286](https://github.com/pydantic/pydantic/pull/10286))
* 어노테이션 평가를 위한 네임스페이스 로직 리팩터링 ([@Viicos](https://github.com/Viicos), [#10530](https://github.com/pydantic/pydantic/pull/10530))
* 경계 사례에서 이메일 정규식 개선 ([@AlekseyLobanov](https://github.com/AlekseyLobanov), [#10601](https://github.com/pydantic/pydantic/pull/10601))
* 문서화, 스키마 빌드 시간 성능, 복잡도 감소에 중점을 둔 `CoreMetadata` 리팩터링 ([@sydney-runkle](https://github.com/sydney-runkle), [#10675](https://github.com/pydantic/pydantic/pull/10675))

#### 패키징

* `pydantic-core`를 `v2.27.0`으로 업그레이드 ([@sydney-runkle](https://github.com/sydney-runkle), [#10825](https://github.com/pydantic/pydantic/pull/10825))
* pdm을 uv로 교체 ([@frfahim](https://github.com/frfahim), [#10727](https://github.com/pydantic/pydantic/pull/10727))

#### 수정

* `field_serializer`를 사용하는 `computed_field`에 대한 방어 확인 제거 ([@nix010](https://github.com/nix010), [#10390](https://github.com/pydantic/pydantic/pull/10390))
* `v2.9.0`의 `Predicate` 문제 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#10321](https://github.com/pydantic/pydantic/pull/10321))
* `annotated-types` 하한 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#10327](https://github.com/pydantic/pydantic/pull/10327))
* `tzdata` 설치 요구 사항을 선택적 `timezone` 의존성으로 변경 ([@jakob-keller](https://github.com/jakob-keller), [#10331](https://github.com/pydantic/pydantic/pull/10331))
* `namedtuple` 코어 스키마를 빌드할 때 올바른 타입 네임스페이스 사용 ([@Viicos](https://github.com/Viicos), [#10337](https://github.com/pydantic/pydantic/pull/10337))
* 네임스페이스 검사 중 문자열화된 어노테이션의 평가 수정 ([@Viicos](https://github.com/Viicos), [#10347](https://github.com/pydantic/pydantic/pull/10347))
* `IncEx` 타입 별칭 정의 수정 ([@Viicos](https://github.com/Viicos), [#10339](https://github.com/pydantic/pydantic/pull/10339))
* 비공개 어트리뷰트의 어노테이션을 평가하려 할 때 오류를 내지 않음 ([@Viicos](https://github.com/Viicos), [#10358](https://github.com/pydantic/pydantic/pull/10358))
* 중첩된 type 문 수정 ([@kc0506](https://github.com/kc0506), [#10369](https://github.com/pydantic/pydantic/pull/10369))
* `ModelMetaclass.mro`의 타이핑 개선 ([@Viicos](https://github.com/Viicos), [#10372](https://github.com/pydantic/pydantic/pull/10372))
* 사용 중단된 `computed_field`의 클래스 접근 수정 ([@Viicos](https://github.com/Viicos), [#10391](https://github.com/pydantic/pydantic/pull/10391))
* `@validate_call`로 데코레이트된 코루틴에서 `inspect.iscoroutinefunction`이 작동하도록 보장 ([@MovisLi](https://github.com/MovisLi), [#10374](https://github.com/pydantic/pydantic/pull/10374))
* PEP 695를 사용하는 클래스에서 `validate_call`을 사용할 때의 `NameError` 수정 ([@kc0506](https://github.com/kc0506), [#10380](https://github.com/pydantic/pydantic/pull/10380))
* 여러 유효하지 않은 타입에 대한 `ZoneInfo` 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#10408](https://github.com/pydantic/pydantic/pull/10408))
* 어노테이션이 있는 빈 `model_config`에서 발생하던 `PydanticUserError` 수정 ([@cdwilson](https://github.com/cdwilson), [#10412](https://github.com/pydantic/pydantic/pull/10412))
* `_IncEx` 타입 별칭의 변성(variance) 문제를 수정하고 `True`만 허용 ([@Viicos](https://github.com/Viicos), [#10414](https://github.com/pydantic/pydantic/pull/10414))
* `PlainValidator`를 사용할 때의 직렬화 스키마 생성 수정 ([@Viicos](https://github.com/Viicos), [#10427](https://github.com/pydantic/pydantic/pull/10427))
* 직렬화 스키마가 참조를 담고 있을 때의 스키마 생성 오류 수정 ([@Viicos](https://github.com/Viicos), [#10444](https://github.com/pydantic/pydantic/pull/10444))
* `json_schema_input_type`의 스키마를 생성할 때 가능하면 참조를 인라인화 ([@Viicos](https://github.com/Viicos), [#10439](https://github.com/pydantic/pydantic/pull/10439))
* `Representation`의 재귀적 인수 수정 ([@Viicos](https://github.com/Viicos), [#10480](https://github.com/pydantic/pydantic/pull/10480))
* 내장 함수 타입의 표현 수정 ([@kschwab](https://github.com/kschwab), [#10479](https://github.com/pydantic/pydantic/pull/10479))
* decimal 제약 조건(`max_digits`와 `decimal_places`)을 위한 python 유효성 검사기 추가 ([@sydney-runkle](https://github.com/sydney-runkle), [#10506](https://github.com/pydantic/pydantic/pull/10506))
* 스키마 생성 중 현재 클래스에서만 `__pydantic_core_schema__`를 가져옴 ([@Viicos](https://github.com/Viicos), [#10518](https://github.com/pydantic/pydantic/pull/10518))
* `BaseModel`의 사용 중단 경고에서 `stacklevel` 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#10520](https://github.com/pydantic/pydantic/pull/10520))
* `BaseModel.__init__`의 경고 `stacklevel` 수정 ([@Viicos](https://github.com/Viicos), [#10526](https://github.com/pydantic/pydantic/pull/10526))
* 판별자 적용 시 평가할 수 없는 참조에 대한 오류 처리 개선 ([@sydney-runkle](https://github.com/sydney-runkle), [#10440](https://github.com/pydantic/pydantic/pull/10440))
* 제목을 직접 받도록 `ConfigWrapper.core_config`의 시그니처 변경 ([@Viicos](https://github.com/Viicos), [#10562](https://github.com/pydantic/pydantic/pull/10562))
* 구성이 없는 데이터클래스에 스택의 이전 구성을 사용하지 않음 ([@Viicos](https://github.com/Viicos), [#10576](https://github.com/pydantic/pydantic/pull/10576))
* `mode='python'`에서 IP 타입의 직렬화 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#10594](https://github.com/pydantic/pydantic/pull/10594))
* `Base64Etc` 타입에 제약 조건 적용 지원 ([@sydney-runkle](https://github.com/sydney-runkle), [#10584](https://github.com/pydantic/pydantic/pull/10584))
* `Annotated` 안의 `Field`를 무시하던 `validate_call` 수정 ([@kc0506](https://github.com/kc0506), [#10610](https://github.com/pydantic/pydantic/pull/10610))
* `Self`가 유효하지 않으면 오류 발생 ([@kc0506](https://github.com/kc0506), [#10609](https://github.com/pydantic/pydantic/pull/10609))
* 메타데이터 주입 + 확인 대신 `core_schema.InvalidSchema` 사용 ([@sydney-runkle](https://github.com/sydney-runkle), [#10523](https://github.com/pydantic/pydantic/pull/10523))
* 타입 별칭 로직 조정 ([@kc0506](https://github.com/kc0506), [#10643](https://github.com/pydantic/pydantic/pull/10643))
* `typing.Self` 및 타입 별칭과 함께 `type` 사용 지원 ([@kc0506](https://github.com/kc0506), [#10621](https://github.com/pydantic/pydantic/pull/10621))
* `Field`와 `PrivateAttr` 함수에 오버로드 사용 ([@Viicos](https://github.com/Viicos), [#10651](https://github.com/pydantic/pydantic/pull/10651))
* `mypy` 플러그인 구현 정리 ([@Viicos](https://github.com/Viicos), [#10669](https://github.com/pydantic/pydantic/pull/10669))
* `TypeAliasType`의 `typing_extensions` 변형을 제대로 확인 ([@Daraan](https://github.com/Daraan), [#10713](https://github.com/pydantic/pydantic/pull/10713))
* `BaseModel.model_copy()`에서 모든 매핑 허용 ([@Viicos](https://github.com/Viicos), [#10751](https://github.com/pydantic/pydantic/pull/10751))
* url의 `isinstance` 동작 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#10766](https://github.com/pydantic/pydantic/pull/10766))
* Pydantic 모델에 `cached_property`를 설정할 수 있도록 보장 ([@Viicos](https://github.com/Viicos), [#10774](https://github.com/pydantic/pydantic/pull/10774))
* 리터럴 안의 원시 값에 대한 동등성 확인 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [pydantic/pydantic-core#1459](https://github.com/pydantic/pydantic-core/pull/1459))
* URL에 `host_required`를 제대로 강제 ([@Viicos](https://github.com/Viicos), [pydantic/pydantic-core#1488](https://github.com/pydantic/pydantic-core/pull/1488))
* `coerce_numbers_to_str`이 활성화되고 문자열에 유효하지 않은 유니코드 문자가 있을 때의 문제 수정 ([@andrey-berenda](https://github.com/andrey-berenda), [pydantic/pydantic-core#1515](https://github.com/pydantic/pydantic-core/pull/1515))
* `Enum`에 있는 `complex` 값의 직렬화 수정 ([@changhc](https://github.com/changhc), [pydantic/pydantic-core#1524](https://github.com/pydantic/pydantic-core/pull/1524))
* `_typing_extra` 모듈 리팩터링 ([@Viicos](https://github.com/Viicos), [#10725](https://github.com/pydantic/pydantic/pull/10725))
* url의 직관적인 동등성 비교 지원 ([@sydney-runkle](https://github.com/sydney-runkle), [#10798](https://github.com/pydantic/pydantic/pull/10798))
* `TypeAdapter.validate_json` 시그니처에 `bytearray` 추가 ([@samuelcolvin](https://github.com/samuelcolvin), [#10802](https://github.com/pydantic/pydantic/pull/10802))
* `Field`에서 기본값으로 사용될 때 메서드 디스크립터의 클래스 접근이 수행되도록 보장 ([@Viicos](https://github.com/Viicos), [#10816](https://github.com/pydantic/pydantic/pull/10816))
* `validate_call`의 순환 임포트 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#10807](https://github.com/pydantic/pydantic/pull/10807))
* 다른 타입 별칭을 참조하는 타입 별칭을 사용할 때의 오류 수정 ([@Viicos](https://github.com/Viicos), [#10809](https://github.com/pydantic/pydantic/pull/10809))
* mypy와 호환되도록 `IncEx` 타입 별칭 수정 ([@Viicos](https://github.com/Viicos), [#10813](https://github.com/pydantic/pydantic/pull/10813))
* `__signature__`를 지연 프로퍼티로 만들고 기본값을 깊은 복사하지 않음 ([@Viicos](https://github.com/Viicos), [#10818](https://github.com/pydantic/pydantic/pull/10818))
* 데이터클래스의 `__signature__`도 지연 처리 ([@sydney-runkle](https://github.com/sydney-runkle), [#10832](https://github.com/pydantic/pydantic/pull/10832))
* v2.9의 동작을 보존하기 위해 모든 단일 호스트 url 클래스를 `AnyUrl`의 서브클래스로 만듦 ([@sydney-runkle](https://github.com/sydney-runkle), [#10856](https://github.com/pydantic/pydantic/pull/10856))

### 새로운 기여자

* [@jakob-keller](https://github.com/jakob-keller)님이 [#10331](https://github.com/pydantic/pydantic/pull/10331)에서 처음으로 기여했습니다
* [@MovisLi](https://github.com/MovisLi)님이 [#10374](https://github.com/pydantic/pydantic/pull/10374)에서 처음으로 기여했습니다
* [@joaopalmeiro](https://github.com/joaopalmeiro)님이 [#10405](https://github.com/pydantic/pydantic/pull/10405)에서 처음으로 기여했습니다
* [@theunkn0wn1](https://github.com/theunkn0wn1)님이 [#10378](https://github.com/pydantic/pydantic/pull/10378)에서 처음으로 기여했습니다
* [@cdwilson](https://github.com/cdwilson)님이 [#10412](https://github.com/pydantic/pydantic/pull/10412)에서 처음으로 기여했습니다
* [@dlax](https://github.com/dlax)님이 [#10421](https://github.com/pydantic/pydantic/pull/10421)에서 처음으로 기여했습니다
* [@kschwab](https://github.com/kschwab)님이 [#10479](https://github.com/pydantic/pydantic/pull/10479)에서 처음으로 기여했습니다
* [@santibreo](https://github.com/santibreo)님이 [#10453](https://github.com/pydantic/pydantic/pull/10453)에서 처음으로 기여했습니다
* [@FlorianSW](https://github.com/FlorianSW)님이 [#10478](https://github.com/pydantic/pydantic/pull/10478)에서 처음으로 기여했습니다
* [@tkasuz](https://github.com/tkasuz)님이 [#10555](https://github.com/pydantic/pydantic/pull/10555)에서 처음으로 기여했습니다
* [@AlekseyLobanov](https://github.com/AlekseyLobanov)님이 [#10601](https://github.com/pydantic/pydantic/pull/10601)에서 처음으로 기여했습니다
* [@NiclasvanEyk](https://github.com/NiclasvanEyk)님이 [#10667](https://github.com/pydantic/pydantic/pull/10667)에서 처음으로 기여했습니다
* [@mschoettle](https://github.com/mschoettle)님이 [#10677](https://github.com/pydantic/pydantic/pull/10677)에서 처음으로 기여했습니다
* [@Daraan](https://github.com/Daraan)님이 [#10713](https://github.com/pydantic/pydantic/pull/10713)에서 처음으로 기여했습니다
* [@k4nar](https://github.com/k4nar)님이 [#10736](https://github.com/pydantic/pydantic/pull/10736)에서 처음으로 기여했습니다
* [@UriyaHarpeness](https://github.com/UriyaHarpeness)님이 [#10740](https://github.com/pydantic/pydantic/pull/10740)에서 처음으로 기여했습니다
* [@frfahim](https://github.com/frfahim)님이 [#10727](https://github.com/pydantic/pydantic/pull/10727)에서 처음으로 기여했습니다

## v2.10.0b2 (2024-11-13)

사전 릴리스입니다. 자세한 내용은 [GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.10.0b2)를 참고하세요.

## v2.10.0b1 (2024-11-06)

사전 릴리스입니다. 자세한 내용은 [GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.10.0b1)를 참고하세요.

<!-- package description limit -->

## v2.9.2 (2024-09-17)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.9.2)

### 변경 사항

#### 수정

* 비공개 어트리뷰트의 어노테이션을 평가하려 할 때 오류를 내지 않음 ([@Viicos](https://github.com/Viicos), [#10358](https://github.com/pydantic/pydantic/pull/10358))
* 건전한 `Callable` 판별자를 설계하는 방법에 관한 설명 추가 ([@sydney-runkle](https://github.com/sydney-runkle), [#10400](https://github.com/pydantic/pydantic/pull/10400))
* `PlainValidator`를 사용할 때의 직렬화 스키마 생성 수정 ([@Viicos](https://github.com/Viicos), [#10427](https://github.com/pydantic/pydantic/pull/10427))
* `Union` 직렬화 경고 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [pydantic/pydantic-core#1449](https://github.com/pydantic/pydantic-core/pull/1449))
* `_IncEx` 타입 별칭의 변성(variance) 문제를 수정하고 `True`만 허용 ([@Viicos](https://github.com/Viicos), [#10414](https://github.com/pydantic/pydantic/pull/10414))
* 여러 유효하지 않은 타입에 대한 `ZoneInfo` 유효성 검사 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#10408](https://github.com/pydantic/pydantic/pull/10408))

## v2.9.1 (2024-09-09)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.9.1)

### 변경 사항

#### 수정

* v2.9.0의 Predicate 문제 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#10321](https://github.com/pydantic/pydantic/pull/10321))
* `annotated-types`의 하한을 `>=0.6.0`으로 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#10327](https://github.com/pydantic/pydantic/pull/10327))
* `tzdata` 설치 요구 사항을 선택적 `timezone` 의존성으로 변경 ([@jakob-keller](https://github.com/jakob-keller), [#10331](https://github.com/pydantic/pydantic/pull/10331))
* `IncExc` 타입 별칭 정의 수정 ([@Viicos](https://github.com/Viicos), [#10339](https://github.com/pydantic/pydantic/pull/10339))
* namedtuple 코어 스키마를 빌드할 때 올바른 타입 네임스페이스 사용 ([@Viicos](https://github.com/Viicos), [#10337](https://github.com/pydantic/pydantic/pull/10337))
* 네임스페이스 검사 중 문자열화된 어노테이션의 평가 수정 ([@Viicos](https://github.com/Viicos), [#10347](https://github.com/pydantic/pydantic/pull/10347))
* 별칭 생성기가 있는 태그된 유니언의 직렬화 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [pydantic/pydantic-core#1442](https://github.com/pydantic/pydantic-core/pull/1442))

## v2.9.0 (2024-09-05)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.9.0)

v2.9.0에서 릴리스된 코드는 v2.9.0b2의 코드와 사실상 동일합니다.

### 변경 사항

#### 새 기능

* `ZoneInfo` 지원 추가 ([@Youssefares](https://github.com/Youssefares), [#9896](https://github.com/pydantic/pydantic/pull/9896))
* `Config.val_json_bytes` 추가 ([@josh-newman](https://github.com/josh-newman), [#9770](https://github.com/pydantic/pydantic/pull/9770))
* Snowflake용 DSN 추가 ([@aditkumar72](https://github.com/aditkumar72), [#10128](https://github.com/pydantic/pydantic/pull/10128))
* `complex` 숫자 지원 ([@changhc](https://github.com/changhc), [#9654](https://github.com/pydantic/pydantic/pull/9654))
* `annotated_types.Not` 지원 추가 ([@aditkumar72](https://github.com/aditkumar72), [#10210](https://github.com/pydantic/pydantic/pull/10210))
* `WithJsonSchema`가 `http` 또는 `https` 링크로 된 `$ref`를 주입할 수 있도록 허용 ([@dAIsySHEng1](https://github.com/dAIsySHEng1), [#9863](https://github.com/pydantic/pydantic/pull/9863))
* 유효성 검사기가 유효성 검사 JSON 스키마를 사용자 정의할 수 있도록 허용 ([@Viicos](https://github.com/Viicos), [#10094](https://github.com/pydantic/pydantic/pull/10094))
* 매개변수화된 `PathLike` 타입 지원 ([@nix010](https://github.com/nix010), [#9764](https://github.com/pydantic/pydantic/pull/9764))
* 올바른 직렬화기를 선택하기 위해 `str` 또는 `callable` 판별자를 사용하려 시도하는 태그된 유니언 직렬화기 추가 ([@sydney-runkle](https://github.com/sydney-runkle), [pydantic/pydantic-core#1397](https://github.com/pydantic/pydantic-core/pull/1397))

#### 변경

* 호환성을 깨는 변경: `dict` 타입의 `json_schema_extra` 병합 ([@sydney-runkle](https://github.com/sydney-runkle), [#9792](https://github.com/pydantic/pydantic/pull/9792))
    * 이 변경에 대한 자세한 내용(이전 동작을 재현하는 방법)은 [여기](https://pydantic.dev/docs/validation/dev/concepts/json_schema/#merging-json_schema_extra)를 참고하세요
* 알려진(대개 제네릭인) 타입의 어노테이션 주입 리팩터링 ([@sydney-runkle](https://github.com/sydney-runkle), [#9979](https://github.com/pydantic/pydantic/pull/9979))
* 어노테이션 호환성 오류를 유효성 검사 단계로 이동 ([@sydney-runkle](https://github.com/sydney-runkle), [#9999](https://github.com/pydantic/pydantic/pull/9999))
* 호환되지 않는 타입에 `pattern` 같은 문자열 제약 조건을 사용할 때의 런타임 오류 개선 ([@sydney-runkle](https://github.com/sydney-runkle), [#10158](https://github.com/pydantic/pydantic/pull/10158))
* `'allOf'` JSON 스키마 우회책 제거 ([@dpeachey](https://github.com/dpeachey), [#10029](https://github.com/pydantic/pydantic/pull/10029))
* `CoreMetadata`에서 `typed_dict_cls` 데이터 제거 ([@sydney-runkle](https://github.com/sydney-runkle), [#10180](https://github.com/pydantic/pydantic/pull/10180))
* `Examples` 클래스에 dict를 전달하는 것을 사용 중단 ([@Viicos](https://github.com/Viicos), [#10181](https://github.com/pydantic/pydantic/pull/10181))
* 내부 메타데이터 구성에서 `initial_metadata` 제거 ([@sydney-runkle](https://github.com/sydney-runkle), [#10194](https://github.com/pydantic/pydantic/pull/10194))
* `rust` 동작과의 일관성을 위해 `re.Pattern.match` 대신 `re.Pattern.search` 사용 ([@tinez](https://github.com/tinez), [pydantic/pydantic-core#1368](https://github.com/pydantic/pydantic-core/pull/1368))
* `pydantic-core` 직렬화 경고에 타입이 잘못된 데이터의 값 표시 ([@BoxyUwU](https://github.com/BoxyUwU), [pydantic/pydantic-core#1377](https://github.com/pydantic/pydantic-core/pull/1377))
* 호환성을 깨는 변경: `pydantic-core`에서 코어 스키마의 `metadata` 타입 힌트를 `Any` -> `Dict[str, Any] | None`으로 변경 ([@sydney-runkle](https://github.com/sydney-runkle), [pydantic/pydantic-core#1411](https://github.com/pydantic/pydantic-core/pull/1411))
* 모델 유효성 검사기에서 `self`를 반환하지 않으면 도움이 되는 경고 발생 ([@sydney-runkle](https://github.com/sydney-runkle), [#10255](https://github.com/pydantic/pydantic/pull/10255))

#### 성능

* 주로 캐싱을 사용하여 모듈의 임포트 시간을 개선하는 첫 작업 ([@sydney-runkle](https://github.com/sydney-runkle), [#10009](https://github.com/pydantic/pydantic/pull/10009))
* `BaseModel`에 캐시된 내부 임포트 사용 ([@sydney-runkle](https://github.com/sydney-runkle), [#10013](https://github.com/pydantic/pydantic/pull/10013))
* 내부 제네릭 로직 단순화 - 제너레이터 오버헤드 제거 ([@sydney-runkle](https://github.com/sydney-runkle), [#10059](https://github.com/pydantic/pydantic/pull/10059))
* 타입 네임스페이스에서 기본 모듈 전역 변수 제거 ([@sydney-runkle](https://github.com/sydney-runkle), [#10123](https://github.com/pydantic/pydantic/pull/10123))
* 성능 향상: 대부분의 경우 부모 네임스페이스 캐싱을 건너뜀 ([@sydney-runkle](https://github.com/sydney-runkle), [#10113](https://github.com/pydantic/pydantic/pull/10113))
* 이미 복사된 ns로 ns 스택 업데이트 ([@sydney-runkle](https://github.com/sydney-runkle), [#10267](https://github.com/pydantic/pydantic/pull/10267))

##### 사소한 내부 개선

* ⚡️ `pydantic/_internal/_validators.py`의 `multiple_of_validator()` 속도를 31% 향상 ([@misrasaurabh1](https://github.com/misrasaurabh1), [#9839](https://github.com/pydantic/pydantic/pull/9839))
* ⚡️ `pydantic/fields.py`의 `ModelPrivateAttr.__set_name__()` 속도를 18% 향상 ([@misrasaurabh1](https://github.com/misrasaurabh1), [#9841](https://github.com/pydantic/pydantic/pull/9841))
* ⚡️ `pydantic/dataclasses.py`의 `dataclass()` 속도를 7% 향상 ([@misrasaurabh1](https://github.com/misrasaurabh1), [#9843](https://github.com/pydantic/pydantic/pull/9843))
* ⚡️ `pydantic/_internal/_signature.py`의 `_field_name_for_signature` 함수 속도를 37% 향상 ([@misrasaurabh1](https://github.com/misrasaurabh1), [#9951](https://github.com/pydantic/pydantic/pull/9951))
* ⚡️ `pydantic/_internal/_generate_schema.py`의 `GenerateSchema._unpack_refs_defs` 메서드 속도를 26% 향상 ([@misrasaurabh1](https://github.com/misrasaurabh1), [#9949](https://github.com/pydantic/pydantic/pull/9949))
* ⚡️ `pydantic/_internal/_generate_schema.py`의 `apply_each_item_validators` 함수 속도를 100% 향상 ([@misrasaurabh1](https://github.com/misrasaurabh1), [#9950](https://github.com/pydantic/pydantic/pull/9950))
* ⚡️ `pydantic/_internal/_config.py`의 `ConfigWrapper.core_config` 메서드 속도를 28% 향상 ([@misrasaurabh1](https://github.com/misrasaurabh1), [#9953](https://github.com/pydantic/pydantic/pull/9953))

#### 수정

* `Literal` 타입에서 `use_enum_values`를 존중 ([@kwint](https://github.com/kwint), [#9787](https://github.com/pydantic/pydantic/pull/9787))
* 특이한 `BaseModel/RootModel` 상속에서 타입 오류 방지 ([@dmontagu](https://github.com/dmontagu), [#9913](https://github.com/pydantic/pydantic/pull/9913))
* field_validator로 데코레이트된 메서드의 타이핑 문제 수정 ([@dmontagu](https://github.com/dmontagu), [#9914](https://github.com/pydantic/pydantic/pull/9914))
* 유효성 검사기 문서의 유효성 검사기 팩토리에서 `str` 타입 어노테이션을 `Any`로 교체 ([@maximilianfellhuber](https://github.com/maximilianfellhuber), [#9885](https://github.com/pydantic/pydantic/pull/9885))
* 프로퍼티 세터가 할당될 때의 `ComputedFieldInfo.wrapped_property` 포인터 수정 ([@tlambert03](https://github.com/tlambert03), [#9892](https://github.com/pydantic/pydantic/pull/9892))
* `main.IncEnx`의 재귀적 타이핑 수정 ([@tlambert03](https://github.com/tlambert03), [#9924](https://github.com/pydantic/pydantic/pull/9924))
* `type[Annotated[...]]` 사용 허용 ([@Viicos](https://github.com/Viicos), [#9932](https://github.com/pydantic/pydantic/pull/9932))
* `mypy` 플러그인: 동결된 필드를 필드별로 처리 ([@dmontagu](https://github.com/dmontagu), [#9935](https://github.com/pydantic/pydantic/pull/9935))
* `invalid-annotated-type` 오류 코드의 오타 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#9948](https://github.com/pydantic/pydantic/pull/9948))
* `uuid`, `url`, `ip` 타입의 스키마 생성 단순화 ([@sydney-runkle](https://github.com/sydney-runkle), [#9975](https://github.com/pydantic/pydantic/pull/9975))
* `date` 스키마를 `_generate_schema.py`로 이동 ([@sydney-runkle](https://github.com/sydney-runkle), [#9976](https://github.com/pydantic/pydantic/pull/9976))
* `decimal.Decimal` 유효성 검사를 `_generate_schema.py`로 이동 ([@sydney-runkle](https://github.com/sydney-runkle), [#9977](https://github.com/pydantic/pydantic/pull/9977))
* `_std_types_schema.py`의 IP 주소 스키마 단순화 ([@sydney-runkle](https://github.com/sydney-runkle), [#9959](https://github.com/pydantic/pydantic/pull/9959))
* 제네릭일 수 있는 일부 `GenerateSchema.match_type` 옵션의 타입 어노테이션 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#9961](https://github.com/pydantic/pydantic/pull/9961))
* "has conflict" 경고에 클래스 이름 추가 ([@msabramo](https://github.com/msabramo), [#9964](https://github.com/pydantic/pydantic/pull/9964))
* Annotated에 전달된 `default_factory`를 무시하던 `dataclass` 수정 ([@kc0506](https://github.com/kc0506), [#9971](https://github.com/pydantic/pydantic/pull/9971))
* `discriminator`를 무시하던 `Sequence` 수정 ([@kc0506](https://github.com/kc0506), [#9980](https://github.com/pydantic/pydantic/pull/9980))
* `IPvAnyAddress`와 `IPvAnyInterface`의 타이핑 수정 ([@haoyun](https://github.com/haoyun), [#9990](https://github.com/pydantic/pydantic/pull/9990))
* from_attributes=True 구성을 요구하는 `from_orm` 확인에서 `mypy` 플러그인이 v1 모델에 내던 거짓 양성 수정 ([@radekwlsk](https://github.com/radekwlsk), [#9938](https://github.com/pydantic/pydantic/pull/9938))
* `mypy` 플러그인에서 `__init__`에 `strict=True` 적용 ([@kc0506](https://github.com/kc0506), [#9998](https://github.com/pydantic/pydantic/pull/9998))
* `deque` 어노테이션 적용 리팩터링 ([@sydney-runkle](https://github.com/sydney-runkle), [#10018](https://github.com/pydantic/pydantic/pull/10018))
* 전방 참조 평가에 실패할 때 더 나은 사용자 오류 발생 ([@Viicos](https://github.com/Viicos), [#10030](https://github.com/pydantic/pydantic/pull/10030))
* 특정 상황에서 `__pydantic_extra__` 어노테이션의 평가 수정 ([@Viicos](https://github.com/Viicos), [#10070](https://github.com/pydantic/pydantic/pull/10070))
* `dataclasses`의 `frozen` 강제 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#10066](https://github.com/pydantic/pydantic/pull/10066))
* 사용되지 않는 `__get_pydantic_core_schema__` 시그니처를 처리하는 로직 제거 ([@Viicos](https://github.com/Viicos), [#10075](https://github.com/pydantic/pydantic/pull/10075))
* `is_annotated`를 일관되게 사용 ([@Viicos](https://github.com/Viicos), [#10095](https://github.com/pydantic/pydantic/pull/10095))
* `PydanticDeprecatedSince26` 오타 수정 ([@kc0506](https://github.com/kc0506), [#10101](https://github.com/pydantic/pydantic/pull/10101))
* `pyright` 테스트 개선, 모델 데코레이터 시그니처 리팩터링 ([@Viicos](https://github.com/Viicos), [#10092](https://github.com/pydantic/pydantic/pull/10092))
* `ip` 직렬화 로직 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#10112](https://github.com/pydantic/pydantic/pull/10112))
* `dataclasses`에서 frozen이 두 번 정의되면 경고 ([@mochi22](https://github.com/mochi22), [#10082](https://github.com/pydantic/pydantic/pull/10082))
* `when_used`가 `'json-unless-none'`으로 설정된 plain 직렬화기가 사용되고 기본값이 `None`이면 JSON 스키마 기본값을 계산하지 않음 ([@Viicos](https://github.com/Viicos), [#10121](https://github.com/pydantic/pydantic/pull/10121))
* `ImportString`의 특수한 경우 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#10137](https://github.com/pydantic/pydantic/pull/10137))
* `__` 접두사가 붙은 어노테이션이 있는 특이한 사용자 코드를 지원하기 위해 기본 전역 변수를 차단 목록에 추가 ([@sydney-runkle](https://github.com/sydney-runkle), [#10136](https://github.com/pydantic/pydantic/pull/10136))
* JSON 스키마 생성 중 `serialization` 스키마가 있는 `nullable` 스키마 처리 ([@Viicos](https://github.com/Viicos), [#10132](https://github.com/pydantic/pydantic/pull/10132))
* `BaseModel` 어노테이션 재구성 ([@kc0506](https://github.com/kc0506), [#10110](https://github.com/pydantic/pydantic/pull/10110))
* 특정 상황에서 직렬화 스키마가 관련될 때의 코어 스키마 단순화 수정 ([@Viicos](https://github.com/Viicos), [#10155](https://github.com/pydantic/pydantic/pull/10155))
* `PrivateAttr`를 `Annotated`와 함께 사용할 때 문자열화된 어노테이션 지원 추가 ([@Viicos](https://github.com/Viicos), [#10157](https://github.com/pydantic/pydantic/pull/10157))
* 리터럴 및 enum 스키마의 JSON 스키마 `number` 타입 수정 ([@Viicos](https://github.com/Viicos), [#10172](https://github.com/pydantic/pydantic/pull/10172))
* 직렬화 모드에서 plain 유효성 검사기가 있는 필드의 JSON 스키마 생성 수정 ([@Viicos](https://github.com/Viicos), [#10167](https://github.com/pydantic/pydantic/pull/10167))
* 특정 상황에서 함수에 대해 유효하지 않은 JSON 스키마가 생성되던 문제 수정 ([@Viicos](https://github.com/Viicos), [#10188](https://github.com/pydantic/pydantic/pull/10188))
* 테스트에서 생성된 JSON 스키마가 유효한지 보장 ([@Viicos](https://github.com/Viicos), [#10182](https://github.com/pydantic/pydantic/pull/10182))
* 사용자 정의 직렬화기의 키 오류 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#10200](https://github.com/pydantic/pydantic/pull/10200))
* NatsDsn의 허용 스킴에 'wss' 추가 ([@swelborn](https://github.com/swelborn), [#10224](https://github.com/pydantic/pydantic/pull/10224))
* `Mapping`과 `MutableMapping` 어노테이션이 dict 스키마 대신 매핑 스키마를 사용하도록 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#10020](https://github.com/pydantic/pydantic/pull/10020))
* 제약 조건이 있는 날짜의 JSON 스키마 생성 수정 ([@Viicos](https://github.com/Viicos), [#10185](https://github.com/pydantic/pydantic/pull/10185))
* enum을 사용할 때의 판별 유니언 버그 회귀 수정 ([@kfreezen](https://github.com/kfreezen), [pydantic/pydantic-core#1286](https://github.com/pydantic/pydantic-core/pull/1286))
* `*`를 사용할 때 계산된 필드의 `field_serializer` 수정 ([@nix010](https://github.com/nix010), [pydantic/pydantic-core#1349](https://github.com/pydantic/pydantic-core/pull/1349))
* 추론 전에 `Union` 직렬화기의 각 선택지를 시도 ([@sydney-runkle](https://github.com/sydney-runkle), [pydantic/pydantic-core#1398](https://github.com/pydantic/pydantic-core/pull/1398))
* `strict` 모드에서 `float` 직렬화 동작 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [pydantic/pydantic-core#1400](https://github.com/pydantic/pydantic-core/pull/1400))
* 유니언 유효성 검사 동작을 개선하기 위해 Decimal 유효성 검사 로직에 `exactness` 도입 ([@sydney-runkle](https://github.com/sydney-runkle), [pydantic/pydantic-core#1405](https://github.com/pydantic/pydantic-core/pull/1405))
* 새 경고 단언문이 `pytest.warns()`를 사용하도록 수정 ([@mgorny](https://github.com/mgorny), [#10241](https://github.com/pydantic/pydantic/pull/10241))
* `ModelMetaclass`에서 네임스페이스를 정리할 때의 비정상 종료 수정 ([@Viicos](https://github.com/Viicos), [#10242](https://github.com/pydantic/pydantic/pull/10242))
* 모델 재빌드에서 부모 네임스페이스 문제 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#10257](https://github.com/pydantic/pydantic/pull/10257))
* 네임스페이스의 기본값 필터 제거 ([@sydney-runkle](https://github.com/sydney-runkle), [#10261](https://github.com/pydantic/pydantic/pull/10261))
* `__init__`에서 모델을 유효성 검사한 후 동등성 대신 동일성 사용 ([@Viicos](https://github.com/Viicos), [#10264](https://github.com/pydantic/pydantic/pull/10264))
* `int` 서브클래스의 `BigInt` 직렬화 지원 ([@kxx317](https://github.com/kxx317), [pydantic/pydantic-core#1417](https://github.com/pydantic/pydantic-core/pull/1417))
* `info`가 없는 wrap 유효성 검사기 시그니처 지원 ([@sydney-runkle](https://github.com/sydney-runkle), [#10277](https://github.com/pydantic/pydantic/pull/10277))
* `dataclasses`를 다시 빌드할 때 `__pydantic_complete__`가 설정되도록 보장 ([@Viicos](https://github.com/Viicos), [#10291](https://github.com/pydantic/pydantic/pull/10291))
* `TypeAdapter`에서 `schema_generator` 구성 값을 존중 ([@sydney-runkle](https://github.com/sydney-runkle), [#10300](https://github.com/pydantic/pydantic/pull/10300))

#### 패키징

* `ruff`를 `v0.5.0`으로, `pyright`를 `v1.1.369`로 업그레이드 ([@sydney-runkle](https://github.com/sydney-runkle), [#9801](https://github.com/pydantic/pydantic/pull/9801))
* `pydantic-extra-types`를 `v2.9.0`으로 업그레이드 ([@sydney-runkle](https://github.com/sydney-runkle), [#9832](https://github.com/pydantic/pydantic/pull/9832))
* `pdm v2.18.1`과의 호환성 지원 ([@Viicos](https://github.com/Viicos), [#10138](https://github.com/pydantic/pydantic/pull/10138))
* `v1` 버전 스텁을 `v1.10.18`로 업그레이드 ([@sydney-runkle](https://github.com/sydney-runkle), [#10214](https://github.com/pydantic/pydantic/pull/10214))
* `pydantic-core`를 `v2.23.2`로 업그레이드 ([@sydney-runkle](https://github.com/sydney-runkle), [#10311](https://github.com/pydantic/pydantic/pull/10311))

### 새로운 기여자

#### `pydantic`

* [@kwint](https://github.com/kwint)님이 [#9787](https://github.com/pydantic/pydantic/pull/9787)에서 처음으로 기여했습니다
* [@seekinginfiniteloop](https://github.com/seekinginfiniteloop)님이 [#9822](https://github.com/pydantic/pydantic/pull/9822)에서 처음으로 기여했습니다
* [@a-alexander](https://github.com/a-alexander)님이 [#9848](https://github.com/pydantic/pydantic/pull/9848)에서 처음으로 기여했습니다
* [@maximilianfellhuber](https://github.com/maximilianfellhuber)님이 [#9885](https://github.com/pydantic/pydantic/pull/9885)에서 처음으로 기여했습니다
* [@karmaBonfire](https://github.com/karmaBonfire)님이 [#9945](https://github.com/pydantic/pydantic/pull/9945)에서 처음으로 기여했습니다
* [@s-rigaud](https://github.com/s-rigaud)님이 [#9958](https://github.com/pydantic/pydantic/pull/9958)에서 처음으로 기여했습니다
* [@msabramo](https://github.com/msabramo)님이 [#9964](https://github.com/pydantic/pydantic/pull/9964)에서 처음으로 기여했습니다
* [@DimaCybr](https://github.com/DimaCybr)님이 [#9972](https://github.com/pydantic/pydantic/pull/9972)에서 처음으로 기여했습니다
* [@kc0506](https://github.com/kc0506)님이 [#9971](https://github.com/pydantic/pydantic/pull/9971)에서 처음으로 기여했습니다
* [@haoyun](https://github.com/haoyun)님이 [#9990](https://github.com/pydantic/pydantic/pull/9990)에서 처음으로 기여했습니다
* [@radekwlsk](https://github.com/radekwlsk)님이 [#9938](https://github.com/pydantic/pydantic/pull/9938)에서 처음으로 기여했습니다
* [@dpeachey](https://github.com/dpeachey)님이 [#10029](https://github.com/pydantic/pydantic/pull/10029)에서 처음으로 기여했습니다
* [@BoxyUwU](https://github.com/BoxyUwU)님이 [#10085](https://github.com/pydantic/pydantic/pull/10085)에서 처음으로 기여했습니다
* [@mochi22](https://github.com/mochi22)님이 [#10082](https://github.com/pydantic/pydantic/pull/10082)에서 처음으로 기여했습니다
* [@aditkumar72](https://github.com/aditkumar72)님이 [#10128](https://github.com/pydantic/pydantic/pull/10128)에서 처음으로 기여했습니다
* [@changhc](https://github.com/changhc)님이 [#9654](https://github.com/pydantic/pydantic/pull/9654)에서 처음으로 기여했습니다
* [@insumanth](https://github.com/insumanth)님이 [#10229](https://github.com/pydantic/pydantic/pull/10229)에서 처음으로 기여했습니다
* [@AdolfoVillalobos](https://github.com/AdolfoVillalobos)님이 [#10240](https://github.com/pydantic/pydantic/pull/10240)에서 처음으로 기여했습니다
* [@bllchmbrs](https://github.com/bllchmbrs)님이 [#10270](https://github.com/pydantic/pydantic/pull/10270)에서 처음으로 기여했습니다

#### `pydantic-core`

* [@kfreezen](https://github.com/kfreezen)님이 [pydantic/pydantic-core#1286](https://github.com/pydantic/pydantic-core/pull/1286)에서 처음으로 기여했습니다
* [@tinez](https://github.com/tinez)님이 [pydantic/pydantic-core#1368](https://github.com/pydantic/pydantic-core/pull/1368)에서 처음으로 기여했습니다
* [@fft001](https://github.com/fft001)님이 [pydantic/pydantic-core#1362](https://github.com/pydantic/pydantic-core/pull/1362)에서 처음으로 기여했습니다
* [@nix010](https://github.com/nix010)님이 [pydantic/pydantic-core#1349](https://github.com/pydantic/pydantic-core/pull/1349)에서 처음으로 기여했습니다
* [@BoxyUwU](https://github.com/BoxyUwU)님이 [pydantic/pydantic-core#1379](https://github.com/pydantic/pydantic-core/pull/1379)에서 처음으로 기여했습니다
* [@candleindark](https://github.com/candleindark)님이 [pydantic/pydantic-core#1404](https://github.com/pydantic/pydantic-core/pull/1404)에서 처음으로 기여했습니다
* [@changhc](https://github.com/changhc)님이 [pydantic/pydantic-core#1331](https://github.com/pydantic/pydantic-core/pull/1331)에서 처음으로 기여했습니다

## v2.9.0b2 (2024-08-30)

사전 릴리스입니다. 자세한 내용은 [GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.9.0b2)를 참고하세요.

## v2.9.0b1 (2024-08-26)

사전 릴리스입니다. 자세한 내용은 [GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.9.0b1)를 참고하세요.

## v2.8.2 (2024-07-03)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.8.2)

### 변경 사항

#### 수정

* 플러그 가능한 스키마 유효성 검사기로 인한 단언 문제 수정 ([@dmontagu](https://github.com/dmontagu), [#9838](https://github.com/pydantic/pydantic/pull/9838))

## v2.8.1 (2024-07-03)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.8.1)

### 변경 사항

#### 패키징

* `ruff`를 `v0.5.0`으로, `pyright`를 `v1.1.369`로 업그레이드 ([@sydney-runkle](https://github.com/sydney-runkle), [#9801](https://github.com/pydantic/pydantic/pull/9801))
* `pydantic-core`를 `v2.20.1`로, `pydantic-extra-types`를 `v2.9.0`으로 업그레이드 ([@sydney-runkle](https://github.com/sydney-runkle), [#9832](https://github.com/pydantic/pydantic/pull/9832))

#### 수정

* v2.7 -> v2.8에서 `to_snake`의 호환성이 깨진 변경 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#9812](https://github.com/pydantic/pydantic/pull/9812))
* 리스트 제약 조건의 json 스키마 적용 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#9818](https://github.com/pydantic/pydantic/pull/9818))
* 23을 넘는 시간 길이 지원 ([@nix010](https://github.com/nix010), [pydantic/speedate#64](https://github.com/pydantic/speedate/pull/64))
* 밀리초 소수부가 잘못된 스케일로 처리되던 문제 수정 ([@davidhewitt](https://github.com/davidhewitt), [pydantic/speedate#65](https://github.com/pydantic/speedate/pull/65))
* 음수인 소수 기간을 올바르게 처리 ([@sydney-runkle](https://github.com/sydney-runkle), [pydantic/speedate#71](https://github.com/pydantic/speedate/pull/71))

## v2.8.0 (2024-07-01)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.8.0)

v2.8.0에서 릴리스된 코드는 v2.8.0b1의 코드와 기능적으로 동일합니다.

### 변경 사항

#### 패키징

* 새 릴리스가 나올 때 인용(citation) 버전을 자동으로 업데이트 ([@sydney-runkle](https://github.com/sydney-runkle), [#9673](https://github.com/pydantic/pydantic/pull/9673))
* pyright를 `v1.1.367`로 업그레이드하고 파이프라인 API의 타입 검사 테스트 추가 ([@adriangb](https://github.com/adriangb), [#9674](https://github.com/pydantic/pydantic/pull/9674))
* `pydantic.v1` 스텁을 `v1.10.17`로 업데이트 ([@sydney-runkle](https://github.com/sydney-runkle), [#9707](https://github.com/pydantic/pydantic/pull/9707))
* `v2.8.0b1` 준비를 위한 전반적인 패키지 업데이트 ([@sydney-runkle](https://github.com/sydney-runkle), [#9741](https://github.com/pydantic/pydantic/pull/9741))
* `pydantic-core`를 `v2.20.0`으로 업그레이드 ([@sydney-runkle](https://github.com/sydney-runkle), [#9745](https://github.com/pydantic/pydantic/pull/9745))
* Python 3.13 지원 추가 ([@sydney-runkle](https://github.com/sydney-runkle), [#9743](https://github.com/pydantic/pydantic/pull/9743))
* `pdm.lock`에 사용하는 `pdm` 버전을 v2.16.1로 업데이트 ([@sydney-runkle](https://github.com/sydney-runkle), [#9761](https://github.com/pydantic/pydantic/pull/9761))
* `ruff` `v0.4.8`로 업데이트 ([@Viicos](https://github.com/Viicos), [#9585](https://github.com/pydantic/pydantic/pull/9585))

#### 새 기능

* 실험적: `TypeAdapter`에서 `defer_build` 지원 ([@MarkusSintonen](https://github.com/MarkusSintonen), [#8939](https://github.com/pydantic/pydantic/pull/8939))
* json 스키마에 `deprecated` 필드 구현 ([@NeevCohen](https://github.com/NeevCohen), [#9298](https://github.com/pydantic/pydantic/pull/9298))
* 실험적: 파이프라인 API 추가 ([@adriangb](https://github.com/adriangb), [#9459](https://github.com/pydantic/pydantic/pull/9459))
* 프로그래밍 방식의 제목 생성 지원 추가 ([@NeevCohen](https://github.com/NeevCohen), [#9183](https://github.com/pydantic/pydantic/pull/9183))
* `fail_fast` 기능 구현 ([@uriyyo](https://github.com/uriyyo), [#9708](https://github.com/pydantic/pydantic/pull/9708))
* 유효한 JSON을 생성하는 `ser_json_inf_nan='strings'` 모드 추가 ([@josh-newman](https://github.com/josh-newman), [pydantic/pydantic-core#1307](https://github.com/pydantic/pydantic-core/pull/1307))

#### 변경

* 무시되는 `Annotated` 필드에 "alias"가 설정되면 경고 추가 ([@nix010](https://github.com/nix010), [#9170](https://github.com/pydantic/pydantic/pull/9170))
* JSON 스키마에서 직렬화 가능한 일부 기본값의 직렬화 지원 ([@sydney-runkle](https://github.com/sydney-runkle), [#9624](https://github.com/pydantic/pydantic/pull/9624))
* `create_model`의 `__validators__` 값에 대한 타입 지정 완화 ([@sydney-runkle](https://github.com/sydney-runkle), [#9697](https://github.com/pydantic/pydantic/pull/9697))
* **호환성을 깨는 변경:** `smart` 유니언 매칭 로직 개선 ([@sydney-runkle](https://github.com/sydney-runkle), [pydantic/pydantic-core#1322](https://github.com/pydantic/pydantic-core/pull/1322)). `smart` 유니언 매칭 로직에 대한 자세한 내용은 [여기](https://pydantic.dev/docs/validation/dev/concepts/unions/#smart-mode)에서 읽을 수 있습니다. 경우에 따라 이전 동작을 원한다면 `left-to-right` 모드로 전환하고 `Union` 멤버의 순서를 바꿀 수 있습니다.

#### 성능

##### 내부 개선

* ⚡️ `pydantic/v1/error_wrappers.py`의 `_display_error_loc()` 속도를 25% 향상 ([@misrasaurabh1](https://github.com/misrasaurabh1), [#9653](https://github.com/pydantic/pydantic/pull/9653))
* ⚡️ `pydantic/json_schema.py`의 `_get_all_json_refs()` 속도를 34% 향상 ([@misrasaurabh1](https://github.com/misrasaurabh1), [#9650](https://github.com/pydantic/pydantic/pull/9650))
* ⚡️ `pydantic/dataclasses.py`의 `is_pydantic_dataclass()` 속도를 41% 향상 ([@misrasaurabh1](https://github.com/misrasaurabh1), [#9652](https://github.com/pydantic/pydantic/pull/9652))
* ⚡️ `pydantic/alias_generators.py`의 `to_snake()` 속도를 27% 향상 ([@misrasaurabh1](https://github.com/misrasaurabh1), [#9747](https://github.com/pydantic/pydantic/pull/9747))
* ⚡️ `pydantic/_internal/_decorators.py`의 `unwrap_wrapped_function()` 속도를 93% 향상 ([@misrasaurabh1](https://github.com/misrasaurabh1), [#9727](https://github.com/pydantic/pydantic/pull/9727))

#### 수정

* `__spec__.parent`를 `__package__`로 교체 ([@hramezani](https://github.com/hramezani), [#9331](https://github.com/pydantic/pydantic/pull/9331))
* `Sequence` 타입에 대해 출력되는 모델 JSON 스키마 수정 ([@anesmemisevic](https://github.com/anesmemisevic), [#9303](https://github.com/pydantic/pydantic/pull/9303))
* `_frame_depth`의 타이핑 수정 ([@Viicos](https://github.com/Viicos), [#9353](https://github.com/pydantic/pydantic/pull/9353))
* `ImportString`을 json 스키마와 호환되게 만듦 ([@amitschang](https://github.com/amitschang), [#9344](https://github.com/pydantic/pydantic/pull/9344))
* 타입 검사기의 `__init__` 시그니처에서 비공개 어트리뷰트(`PrivateAttr`)를 숨김 ([@idan22moral](https://github.com/idan22moral), [#9293](https://github.com/pydantic/pydantic/pull/9293))
* CPython의 `PEP-696` 구현에 대해 `TypeVar` 기본값 감지를 견고하게 만듦 ([@AlexWaygood](https://github.com/AlexWaygood), [#9426](https://github.com/pydantic/pydantic/pull/9426))
* 내장 타입에서 `PlainSerializer` 사용 수정 ([@Viicos](https://github.com/Viicos), [#9450](https://github.com/pydantic/pydantic/pull/9450))
* 더 견고한 사용자 정의 유효성 검사 예제 추가 ([@ChrisPappalardo](https://github.com/ChrisPappalardo), [#9468](https://github.com/pydantic/pydantic/pull/9468))
* 무시되던 `StringConstraint(strict=False)`의 `strict` 지정 수정 ([@vbmendes](https://github.com/vbmendes), [#9476](https://github.com/pydantic/pydantic/pull/9476))
* **호환성을 깨는 변경:** PEP 570 구문 사용 ([@Viicos](https://github.com/Viicos), [#9479](https://github.com/pydantic/pydantic/pull/9479))
* 가능한 곳에 `Self` 사용 ([@Viicos](https://github.com/Viicos), [#9479](https://github.com/pydantic/pydantic/pull/9479))
* `mypy` 플러그인에서 `RootModel.model_construct` 시그니처를 변경하지 않음 ([@Viicos](https://github.com/Viicos), [#9480](https://github.com/pydantic/pydantic/pull/9480))
* `validation_context`의 타입 힌트 수정 ([@OhioDschungel6](https://github.com/OhioDschungel6), [#9508](https://github.com/pydantic/pydantic/pull/9508))
* TypeAdapter의 `dump_json`/`dump_python`에 컨텍스트 전달 지원 ([@alexcouper](https://github.com/alexcouper), [#9495](https://github.com/pydantic/pydantic/pull/9495))
* `Field()` 생성자의 타입 시그니처 업데이트 ([@bjmc](https://github.com/bjmc), [#9484](https://github.com/pydantic/pydantic/pull/9484))
* 내장 별칭 생성기 개선 ([@sydney-runkle](https://github.com/sydney-runkle), [#9561](https://github.com/pydantic/pydantic/pull/9561))
* `TypeAdapter`의 타이핑 수정 ([@Viicos](https://github.com/Viicos), [#9570](https://github.com/pydantic/pydantic/pull/9570))
* BaseModel의 `__setstate__`에 비공개 필드를 위한 폴백 기본값 추가 ([@anhpham1509](https://github.com/anhpham1509), [#9584](https://github.com/pydantic/pydantic/pull/9584))
* `PEP 746` 지원 ([@adriangb](https://github.com/adriangb), [#9587](https://github.com/pydantic/pydantic/pull/9587))
* 유효성 검사기 및 직렬화기 함수가 기본값을 가질 수 있도록 허용 ([@Viicos](https://github.com/Viicos), [#9478](https://github.com/pydantic/pydantic/pull/9478))
* 공변 `TypeVar` 필드에 대한 mypy 플러그인의 처리 버그 수정 ([@dmontagu](https://github.com/dmontagu), [#9606](https://github.com/pydantic/pydantic/pull/9606))
* 여러 어노테이션 / 제약 조건을 적용하는 로직 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#9623](https://github.com/pydantic/pydantic/pull/9623))
* 유효성 검사와 json 스키마에서 `regex` 플래그를 존중 ([@sydney-runkle](https://github.com/sydney-runkle), [#9591](https://github.com/pydantic/pydantic/pull/9591))
* `IpvAnyAddress`의 타입 힌트 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#9640](https://github.com/pydantic/pydantic/pull/9640))
* `__pydantic_extra__`에 필드 지정자 허용 ([@dmontagu](https://github.com/dmontagu), [#9659](https://github.com/pydantic/pydantic/pull/9659))
* 파일 경로 비교에 정규화된 대소문자 사용 ([@sydney-runkle](https://github.com/sydney-runkle), [#9737](https://github.com/pydantic/pydantic/pull/9737))
* `Optional[Decimal]`에 필드 제약 조건을 허용하도록 제약 조건 적용 로직 수정 ([@lazyhope](https://github.com/lazyhope), [#9754](https://github.com/pydantic/pydantic/pull/9754))
* `validate_call`의 타입 매개변수 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#9760](https://github.com/pydantic/pydantic/pull/9760))
* pytest.warns()가 반환하는 모든 경고 확인 ([@s-t-e-v-e-n-k](https://github.com/s-t-e-v-e-n-k), [#9702](https://github.com/pydantic/pydantic/pull/9702))
* 정규식 플래그를 허용하도록 정규식 패턴에서 `re.Pattern` 객체 재사용 ([@sydney-runkle](https://github.com/sydney-runkle), [pydantic/pydantic-core#1318](https://github.com/pydantic/pydantic-core/pull/1318))

### 새로운 기여자

* [@idan22moral](https://github.com/idan22moral)님이 [#9294](https://github.com/pydantic/pydantic/pull/9294)에서 처음으로 기여했습니다
* [@anesmemisevic](https://github.com/anesmemisevic)님이 [#9303](https://github.com/pydantic/pydantic/pull/9303)에서 처음으로 기여했습니다
* [@max-muoto](https://github.com/max-muoto)님이 [#9338](https://github.com/pydantic/pydantic/pull/9338)에서 처음으로 기여했습니다
* [@amitschang](https://github.com/amitschang)님이 [#9344](https://github.com/pydantic/pydantic/pull/9344)에서 처음으로 기여했습니다
* [@paulmartin91](https://github.com/paulmartin91)님이 [#9410](https://github.com/pydantic/pydantic/pull/9410)에서 처음으로 기여했습니다
* [@OhioDschungel6](https://github.com/OhioDschungel6)님이 [#9405](https://github.com/pydantic/pydantic/pull/9405)에서 처음으로 기여했습니다
* [@AlexWaygood](https://github.com/AlexWaygood)님이 [#9426](https://github.com/pydantic/pydantic/pull/9426)에서 처음으로 기여했습니다
* [@kinuax](https://github.com/kinuax)님이 [#9433](https://github.com/pydantic/pydantic/pull/9433)에서 처음으로 기여했습니다
* [@antoni-jamiolkowski](https://github.com/antoni-jamiolkowski)님이 [#9431](https://github.com/pydantic/pydantic/pull/9431)에서 처음으로 기여했습니다
* [@candleindark](https://github.com/candleindark)님이 [#9448](https://github.com/pydantic/pydantic/pull/9448)에서 처음으로 기여했습니다
* [@nix010](https://github.com/nix010)님이 [#9170](https://github.com/pydantic/pydantic/pull/9170)에서 처음으로 기여했습니다
* [@tomy0000000](https://github.com/tomy0000000)님이 [#9457](https://github.com/pydantic/pydantic/pull/9457)에서 처음으로 기여했습니다
* [@vbmendes](https://github.com/vbmendes)님이 [#9470](https://github.com/pydantic/pydantic/pull/9470)에서 처음으로 기여했습니다
* [@micheleAlberto](https://github.com/micheleAlberto)님이 [#9471](https://github.com/pydantic/pydantic/pull/9471)에서 처음으로 기여했습니다
* [@ChrisPappalardo](https://github.com/ChrisPappalardo)님이 [#9468](https://github.com/pydantic/pydantic/pull/9468)에서 처음으로 기여했습니다
* [@blueTurtz](https://github.com/blueTurtz)님이 [#9475](https://github.com/pydantic/pydantic/pull/9475)에서 처음으로 기여했습니다
* [@WinterBlue16](https://github.com/WinterBlue16)님이 [#9477](https://github.com/pydantic/pydantic/pull/9477)에서 처음으로 기여했습니다
* [@bittner](https://github.com/bittner)님이 [#9500](https://github.com/pydantic/pydantic/pull/9500)에서 처음으로 기여했습니다
* [@alexcouper](https://github.com/alexcouper)님이 [#9495](https://github.com/pydantic/pydantic/pull/9495)에서 처음으로 기여했습니다
* [@bjmc](https://github.com/bjmc)님이 [#9484](https://github.com/pydantic/pydantic/pull/9484)에서 처음으로 기여했습니다
* [@pjvv](https://github.com/pjvv)님이 [#9529](https://github.com/pydantic/pydantic/pull/9529)에서 처음으로 기여했습니다
* [@nedbat](https://github.com/nedbat)님이 [#9530](https://github.com/pydantic/pydantic/pull/9530)에서 처음으로 기여했습니다
* [@gunnellEvan](https://github.com/gunnellEvan)님이 [#9469](https://github.com/pydantic/pydantic/pull/9469)에서 처음으로 기여했습니다
* [@jaymbans](https://github.com/jaymbans)님이 [#9531](https://github.com/pydantic/pydantic/pull/9531)에서 처음으로 기여했습니다
* [@MarcBresson](https://github.com/MarcBresson)님이 [#9534](https://github.com/pydantic/pydantic/pull/9534)에서 처음으로 기여했습니다
* [@anhpham1509](https://github.com/anhpham1509)님이 [#9584](https://github.com/pydantic/pydantic/pull/9584)에서 처음으로 기여했습니다
* [@K-dash](https://github.com/K-dash)님이 [#9595](https://github.com/pydantic/pydantic/pull/9595)에서 처음으로 기여했습니다
* [@s-t-e-v-e-n-k](https://github.com/s-t-e-v-e-n-k)님이 [#9527](https://github.com/pydantic/pydantic/pull/9527)에서 처음으로 기여했습니다
* [@airwoodix](https://github.com/airwoodix)님이 [#9506](https://github.com/pydantic/pydantic/pull/9506)에서 처음으로 기여했습니다
* [@misrasaurabh1](https://github.com/misrasaurabh1)님이 [#9653](https://github.com/pydantic/pydantic/pull/9653)에서 처음으로 기여했습니다
* [@AlessandroMiola](https://github.com/AlessandroMiola)님이 [#9740](https://github.com/pydantic/pydantic/pull/9740)에서 처음으로 기여했습니다
* [@mylapallilavanyaa](https://github.com/mylapallilavanyaa)님이 [#9746](https://github.com/pydantic/pydantic/pull/9746)에서 처음으로 기여했습니다
* [@lazyhope](https://github.com/lazyhope)님이 [#9754](https://github.com/pydantic/pydantic/pull/9754)에서 처음으로 기여했습니다
* [@YassinNouh21](https://github.com/YassinNouh21)님이 [#9759](https://github.com/pydantic/pydantic/pull/9759)에서 처음으로 기여했습니다

## v2.8.0b1 (2024-06-27)

사전 릴리스입니다. 자세한 내용은 [GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.8.0b1)를 참고하세요.

## v2.7.4 (2024-06-12)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.7.4)

### 변경 사항

#### 패키징

* `pydantic.v1`을 `v1.10.16` 참조로 업그레이드 ([@sydney-runkle](https://github.com/sydney-runkle), [#9639](https://github.com/pydantic/pydantic/pull/9639))

#### 수정

* `FutureRef._evaluate`에서 `recursive_guard`를 kwarg로 지정 ([@vfazio](https://github.com/vfazio), [#9612](https://github.com/pydantic/pydantic/pull/9612))

## v2.7.3 (2024-06-03)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.7.3)

### 변경 사항

#### 패키징

* `pydantic-core`를 `v2.18.4`로 업그레이드 ([@sydney-runkle](https://github.com/sydney-runkle), [#9550](https://github.com/pydantic/pydantic/pull/9550))

#### 수정

* python에서 u 스타일 유니코드 문자열 수정 ([@samuelcolvin](https://github.com/samuelcolvin), [pydantic/jiter#110](https://github.com/pydantic/jiter/pull/110))

## v2.7.2 (2024-05-28)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.7.2)

### 변경 사항

#### 패키징

* `pydantic-core`를 `v2.18.3`으로 업그레이드 ([@sydney-runkle](https://github.com/sydney-runkle), [#9515](https://github.com/pydantic/pydantic/pull/9515))

#### 수정

* `__spec__.parent`를 `__package__`로 교체 ([@hramezani](https://github.com/hramezani), [#9331](https://github.com/pydantic/pydantic/pull/9331))
* 단항 마이너스가 앞에 붙은 `int`의 유효성 검사 수정 ([@RajatRajdeep](https://github.com/RajatRajdeep), [pydantic/pydantic-core#1291](https://github.com/pydantic/pydantic-core/pull/1291))
* enum에 대한 `str` 서브클래스 유효성 검사 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [pydantic/pydantic-core#1273](https://github.com/pydantic/pydantic-core/pull/1273))
* `Literal`과 `Enum`에서 `BigInt` 지원 ([@samuelcolvin](https://github.com/samuelcolvin), [pydantic/pydantic-core#1297](https://github.com/pydantic/pydantic-core/pull/1297))
* 수정: uuid - 입력으로 `str` 서브클래스 허용 ([@davidhewitt](https://github.com/davidhewitt), [pydantic/pydantic-core#1296](https://github.com/pydantic/pydantic-core/pull/1296))

## v2.7.1 (2024-04-23)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.7.1)

### 변경 사항

#### 패키징

* `pydantic-core`를 `v2.18.2`로 업그레이드 ([@sydney-runkle](https://github.com/sydney-runkle), [#9307](https://github.com/pydantic/pydantic/pull/9307))

#### 새 기능

* Ftp 및 웹소켓 연결 문자열 지원 ([@CherrySuryp](https://github.com/CherrySuryp), [#9205](https://github.com/pydantic/pydantic/pull/9205))

#### 변경

* `…`가 있을 때 RootModel 스키마 설명에 필드 설명 사용 ([@LouisGobert](https://github.com/LouisGobert), [#9214](https://github.com/pydantic/pydantic/pull/9214))

#### 수정

* `AliasChoices`와 `AliasPath`에 대해 `model_construct`를 사용할 때의 `validation_alias` 동작 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#9223](https://github.com/pydantic/pydantic/pull/9223))
* `typing.Literal`을 되돌리고 TYPE_CHECKING 블록 밖에서 임포트 ([@frost-nzcr4](https://github.com/frost-nzcr4), [#9232](https://github.com/pydantic/pydantic/pull/9232))
* 유니언에 적용되는 `Secret` 직렬화 스키마 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#9240](https://github.com/pydantic/pydantic/pull/9240))
* `use_enum_values`가 있는 `function-after`에 `strict` 적용 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#9279](https://github.com/pydantic/pydantic/pull/9279))
* `model_post_init`을 정의한 클래스에서 `model_construct`가 `AttributeError`로 실패하는 경우 처리 ([@babygrimes](https://github.com/babygrimes), [#9168](https://github.com/pydantic/pydantic/pull/9168))
* 구성 타입이 있는 `model_json_schema` 수정 ([@NeevCohen](https://github.com/NeevCohen), [#9287](https://github.com/pydantic/pydantic/pull/9287))
* 여러 개의 0을 `int`로 지원 ([@samuelcolvin](https://github.com/samuelcolvin), [pydantic/pydantic-core#1269](https://github.com/pydantic/pydantic-core/pull/1269))
* 단항 플러스가 앞에 붙은 `int`의 유효성 검사 수정 ([@cknv](https://github.com/cknv), [pydantic/pydantic-core#1272](https://github.com/pydantic/pydantic-core/pull/1272))
* `extra != 'ignore'`와 `from_attributes=True` 사이의 상호 작용 수정 ([@davidhewitt](https://github.com/davidhewitt), [pydantic/pydantic-core#1276](https://github.com/pydantic/pydantic-core/pull/1276))
* `Enum`의 `missing` 함수에서 발생한 오류를 `ValidationError`로 처리 ([@sydney-runkle](https://github.com/sydney-runkle), [pydantic/pydantic-core#1274](https://github.com/pydantic/pydantic-core/pull/1754))
* `Iterable` 유효성 검사의 메모리 누수 수정 ([@davidhewitt](https://github.com/davidhewitt), [pydantic/pydantic-core#1271](https://github.com/pydantic/pydantic-core/pull/1751))

### 새로운 기여자

* [@zzstoatzz](https://github.com/zzstoatzz)님이 [#9219](https://github.com/pydantic/pydantic/pull/9219)에서 처음으로 기여했습니다
* [@frost-nzcr4](https://github.com/frost-nzcr4)님이 [#9232](https://github.com/pydantic/pydantic/pull/9232)에서 처음으로 기여했습니다
* [@CherrySuryp](https://github.com/CherrySuryp)님이 [#9205](https://github.com/pydantic/pydantic/pull/9205)에서 처음으로 기여했습니다
* [@vagenas](https://github.com/vagenas)님이 [#9268](https://github.com/pydantic/pydantic/pull/9268)에서 처음으로 기여했습니다
* [@ollz272](https://github.com/ollz272)님이 [#9262](https://github.com/pydantic/pydantic/pull/9262)에서 처음으로 기여했습니다
* [@babygrimes](https://github.com/babygrimes)님이 [#9168](https://github.com/pydantic/pydantic/pull/9168)에서 처음으로 기여했습니다
* [@swelborn](https://github.com/swelborn)님이 [#9296](https://github.com/pydantic/pydantic/pull/9296)에서 처음으로 기여했습니다
* [@kf-novi](https://github.com/kf-novi)님이 [#9236](https://github.com/pydantic/pydantic/pull/9236)에서 처음으로 기여했습니다
* [@lgeiger](https://github.com/lgeiger)님이 [#9288](https://github.com/pydantic/pydantic/pull/9288)에서 처음으로 기여했습니다

## v2.7.0 (2024-04-11)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.7.0)

v2.7.0에서 릴리스된 코드는 v2.7.0b1의 코드와 사실상 동일합니다.

### 변경 사항

#### 패키징

* `pyproject.toml` 섹션 재구성 ([@Viicos](https://github.com/Viicos), [#8899](https://github.com/pydantic/pydantic/pull/8899))
* `pydantic-core`를 `v2.18.1`로 업그레이드 ([@sydney-runkle](https://github.com/sydney-runkle), [#9211](https://github.com/pydantic/pydantic/pull/9211))
* `jiter` `v0.2.0` 채택 ([@samuelcolvin](https://github.com/samuelcolvin), [pydantic/pydantic-core#1250](https://github.com/pydantic/pydantic-core/pull/1250))

#### 새 기능

* `FieldInfo.description`에서 어트리뷰트 독스트링 추출 ([@Viicos](https://github.com/Viicos), [#6563](https://github.com/pydantic/pydantic/pull/6563))
* 타이핑 사양을 준수하기 위해 `with_config` 데코레이터 추가 ([@Viicos](https://github.com/Viicos), [#8611](https://github.com/pydantic/pydantic/pull/8611))
* `ByteSize.human_readable` 결과의 값과 단위를 나누는 선택적 구분자 허용 ([@jks15satoshi](https://github.com/jks15satoshi), [#8706](https://github.com/pydantic/pydantic/pull/8706))
* 제네릭 `Secret` 기본 타입 추가 ([@conradogarciaberrotaran](https://github.com/conradogarciaberrotaran), [#8519](https://github.com/pydantic/pydantic/pull/8519))
* 문서의 상호 참조에 `Sphinx` 인벤토리 활용 ([@Viicos](https://github.com/Viicos), [#8682](https://github.com/pydantic/pydantic/pull/8682))
* 플러그인을 비활성화하는 환경 변수 추가 ([@geospackle](https://github.com/geospackle), [#8767](https://github.com/pydantic/pydantic/pull/8767))
* `deprecated` 필드 지원 추가 ([@Viicos](https://github.com/Viicos), [#8237](https://github.com/pydantic/pydantic/pull/8237))
* `field_serializer('*')` 허용 ([@ornariece](https://github.com/ornariece), [#9001](https://github.com/pydantic/pydantic/pull/9001))
* `model_config`가 모델 프로퍼티로 정의된 경우 처리 ([@alexeyt101](https://github.com/alexeyt101), [#9004](https://github.com/pydantic/pydantic/pull/9004))
* `typing.Annotated`를 입력으로 지원하도록 `create_model()` 업데이트 ([@wannieman98](https://github.com/wannieman98), [#8947](https://github.com/pydantic/pydantic/pull/8947))
* `ClickhouseDsn` 지원 추가 ([@solidguy7](https://github.com/solidguy7), [#9062](https://github.com/pydantic/pydantic/pull/9062))
* `pattern` 필드에 `re.Pattern[str]` 지원 추가 ([@jag-k](https://github.com/jag-k), [#9053](https://github.com/pydantic/pydantic/pull/9053))
* `serialize_as_any` 런타임 설정 지원 ([@sydney-runkle](https://github.com/sydney-runkle), [#8830](https://github.com/pydantic/pydantic/pull/8830))
* `typing.Self` 지원 추가 ([@Youssefares](https://github.com/Youssefares), [#9023](https://github.com/pydantic/pydantic/pull/9023))
* 직렬화에 `context`를 전달하는 기능 ([@ornariece](https://github.com/ornariece), [#8965](https://github.com/pydantic/pydantic/pull/8965))
* flarelytics 통합으로 문서에 피드백 위젯 추가 ([@sydney-runkle](https://github.com/sydney-runkle), [#9129](https://github.com/pydantic/pydantic/pull/9129))
* Python에서 부분 JSON 문자열 파싱 지원 ([@samuelcolvin](https://github.com/samuelcolvin), [pydantic/jiter#66](https://github.com/pydantic/jiter/pull/66))

**v2.7.0b1이 아니라 v2.7.0에서 확정된 항목:**

* 필드 수준에서 숫자를 str로 강제 변환하는 옵션 지원 추가 ([@NeevCohen](https://github.com/NeevCohen), [#9137](https://github.com/pydantic/pydantic/pull/9137))
* 경고를 예외로 발생시킬 수 있도록 직렬화 유틸리티의 `warnings` 매개변수 업데이트 ([@Lance-Drane](https://github.com/Lance-Drane), [#9166](https://github.com/pydantic/pydantic/pull/9166))

#### 변경

* `extra`가 있을 때 `model_construct` 동작의 문서와 로직 바로잡음 ([@sydney-runkle](https://github.com/sydney-runkle), [#8807](https://github.com/pydantic/pydantic/pull/8807))
* 잘못된 `RootModel` 서브클래스의 오류 메시지 개선 ([@sydney-runkle](https://github.com/sydney-runkle), [#8857](https://github.com/pydantic/pydantic/pull/8857))
* **호환성을 깨는 변경:** `PEP570` 구문 사용 ([@Viicos](https://github.com/Viicos), [#8940](https://github.com/pydantic/pydantic/pull/8940))
* 단일 항목 리터럴의 JSON 스키마에 `enum`과 `type` 추가 ([@dmontagu](https://github.com/dmontagu), [#8944](https://github.com/pydantic/pydantic/pull/8944))
* 내부 함수 `update_json_schema` 사용 중단 ([@sydney-runkle](https://github.com/sydney-runkle), [#9125](https://github.com/pydantic/pydantic/pull/9125))
* 기간을 초로만 표시하지 않고 시, 분, 초로 직렬화 ([@kakilangit](https://github.com/kakilangit), [pydantic/speedate#50](https://github.com/pydantic/speedate/pull/50))
* int와 float로 파싱하기 전에 str의 공백 제거 ([@hungtsetse](https://github.com/hungtsetse), [pydantic/pydantic-core#1203](https://github.com/pydantic/pydantic-core/pull/1203))

#### 성능

* `enum` 유효성 검사기 개선 ([@samuelcolvin](https://github.com/samuelcolvin), [#9045](https://github.com/pydantic/pydantic/pull/9045))
* `enum` 유효성 검사와 직렬화를 Rust로 이동 ([@samuelcolvin](https://github.com/samuelcolvin), [#9064](https://github.com/pydantic/pydantic/pull/9064))
* 중첩된 데이터클래스의 스키마 생성 개선 ([@sydney-runkle](https://github.com/sydney-runkle), [#9114](https://github.com/pydantic/pydantic/pull/9114))
* JSON에서 ASCII python 문자열을 생성하는 빠른 경로 ([@samuelcolvin](https://github.com/samuelcolvin), [pydantic/jiter#72](https://github.com/pydantic/jiter/pull/72))
* `aarch64`에서 SIMD 정수 및 문자열 JSON 파싱(**참고:** x86의 SIMD는 향후 릴리스에서 구현될 예정) ([@samuelcolvin](https://github.com/samuelcolvin), [pydantic/jiter#65](https://github.com/pydantic/jiter/pull/65))
* `jiter`의 JSON `Cow<str>` 지원 ([@davidhewitt](https://github.com/davidhewitt), [pydantic/pydantic-core#1231](https://github.com/pydantic/pydantic-core/pull/1231))
* 주요 성능 개선: PyO3 0.21 최종판으로 업데이트 ([@davidhewitt](https://github.com/davidhewitt), [pydantic/pydantic-core#1248](https://github.com/pydantic/pydantic-core/pull/1248))
* Python 문자열 캐시 ([@samuelcolvin](https://github.com/samuelcolvin), [pydantic/pydantic-core#1240](https://github.com/pydantic/pydantic-core/pull/1240))

#### 수정

* 일부 `Sequence`의 엄격한 파싱 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#8614](https://github.com/pydantic/pydantic/pull/8614))
* `__qualname__` 존재 여부 확인 추가 ([@anci3ntr0ck](https://github.com/anci3ntr0ck), [#8642](https://github.com/pydantic/pydantic/pull/8642))
* 문자열이거나 상속된 `__pydantic_extra__` 어노테이션 처리 ([@alexmojaki](https://github.com/alexmojaki), [#8659](https://github.com/pydantic/pydantic/pull/8659))
* `NameEmail`의 json 유효성 검사 수정 ([@Holi0317](https://github.com/Holi0317), [#8650](https://github.com/pydantic/pydantic/pull/8650))
* `BaseModel`에서 어트리뷰트 접근의 타입 안전성 수정 ([@bluenote10](https://github.com/bluenote10), [#8651](https://github.com/pydantic/pydantic/pull/8651))
* `mypy` 플러그인과 `no_strict_optional = True`의 버그 수정 ([@dmontagu](https://github.com/dmontagu), [#8666](https://github.com/pydantic/pydantic/pull/8666))
* `ByteSize` 오류의 `type` 변경 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#8681](https://github.com/pydantic/pydantic/pull/8681))
* 데이터클래스의 어노테이션 상속 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#8679](https://github.com/pydantic/pydantic/pull/8679))
* 간접 정의 참조에 대한 코어 스키마 생성의 회귀 수정 ([@dmontagu](https://github.com/dmontagu), [#8702](https://github.com/pydantic/pydantic/pull/8702))
* plain 유효성 검사기의 지원되지 않는 타입 버그 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#8710](https://github.com/pydantic/pydantic/pull/8710))
* 2.6 릴리스의 문제 있는 수정을 되돌려 스키마 빌드 버그 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#8718](https://github.com/pydantic/pydantic/pull/8718))
* TypeDict에서 `__pydantic_config__`가 무시되던 문제 수정 ([@13sin](https://github.com/13sin), [#8734](https://github.com/pydantic/pydantic/pull/8734))
* `pytest.warns()`가 `pytest.raises()` 안에서 작동하기 시작하면서 `pytest v8.0.0`에서 테스트가 실패하던 문제 수정 ([@mgorny](https://github.com/mgorny), [#8678](https://github.com/pydantic/pydantic/pull/8678))
* `mypy` 플러그인에 1.x의 `is_valid_field` 사용 ([@DanielNoord](https://github.com/DanielNoord), [#8738](https://github.com/pydantic/pydantic/pull/8738))
* `mypy` 엄격한 동등성 플래그를 더 잘 지원 ([@dmontagu](https://github.com/dmontagu), [#8799](https://github.com/pydantic/pydantic/pull/8799))
* Annotated 타입을 사용한 model_json_schema 내보내기에서 'required' 매개변수가 누락됨 ([@LouisGobert](https://github.com/LouisGobert), [#8793](https://github.com/pydantic/pydantic/pull/8793))
* `FieldInfo.__repr_args__`의 기본값 포함 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#8801](https://github.com/pydantic/pydantic/pull/8801))
* 서브클래스의 모듈 네임스페이스에 없는, 데이터클래스 기반 클래스의 전방 참조 해석 수정 ([@matsjoyce-refeyn](https://github.com/matsjoyce-refeyn), [#8751](https://github.com/pydantic/pydantic/pull/8751))
* `typing.get_type_hints`로 해석할 수 있도록 `BaseModel` 타입 어노테이션 수정 ([@devmonkey22](https://github.com/devmonkey22), [#7680](https://github.com/pydantic/pydantic/pull/7680))
* 수정: `AliasGenerator`에서 빈 문자열 별칭 허용 ([@sydney-runkle](https://github.com/sydney-runkle), [#8810](https://github.com/pydantic/pydantic/pull/8810))
* `date` -> `datetime` 시간대 가정 수정과 함께 테스트 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#8823](https://github.com/pydantic/pydantic/pull/8823))
* `ast.Str` 사용으로 인한 사용 중단 경고 수정 ([@Viicos](https://github.com/Viicos), [#8837](https://github.com/pydantic/pydantic/pull/8837))
* 누락된 `deprecated` 데코레이터 추가 ([@Viicos](https://github.com/Viicos), [#8877](https://github.com/pydantic/pydantic/pull/8877))
* 이름에 이메일 주소가 포함된 경우의 `NameEmail` 직렬화 수정 ([@NeevCohen](https://github.com/NeevCohen), [#8860](https://github.com/pydantic/pydantic/pull/8860))
* 스키마 생성 오류 메시지에 클래스 정보 추가 ([@Czaki](https://github.com/Czaki), [#8917](https://github.com/pydantic/pydantic/pull/8917))
* `TypeAdapter`의 타이핑을 특수 형식(special form)과 호환되게 만듦 ([@adriangb](https://github.com/adriangb), [#8923](https://github.com/pydantic/pydantic/pull/8923))
* 구성 동작이 `enum`의 참조 스키마에 고정되던 문제 수정 ([@dmontagu](https://github.com/dmontagu), [#8920](https://github.com/pydantic/pydantic/pull/8920))
* 잘못된 `model_json_schema` 사용에 대해 더 도움이 되는 오류 ([@sydney-runkle](https://github.com/sydney-runkle), [#8928](https://github.com/pydantic/pydantic/pull/8928))
* 중첩된 판별 유니언의 스키마 생성 수정, 2부 ([@sydney-runkle](https://github.com/sydney-runkle), [#8932](https://github.com/pydantic/pydantic/pull/8932))
* 판별자가 있는 중첩된 데이터클래스 / TypedDict의 스키마 빌드 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#8950](https://github.com/pydantic/pydantic/pull/8950))
* 판별 유니언의 정의 스키마 생성에서 불필요한 로직 제거 ([@sydney-runkle](https://github.com/sydney-runkle), [#8951](https://github.com/pydantic/pydantic/pull/8951))
* `mypy` 플러그인의 옵셔널 처리 수정 ([@dmontagu](https://github.com/dmontagu), [#9008](https://github.com/pydantic/pydantic/pull/9008))
* 표준 타입 생성자와 함께 `PlainSerializer`를 사용하는 경우 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#9031](https://github.com/pydantic/pydantic/pull/9031))
* 플러그인에서 구성에 대한 불필요한 경고 제거 ([@dmontagu](https://github.com/dmontagu), [#9039](https://github.com/pydantic/pydantic/pull/9039))
* 기본값 직렬화 수정 ([@NeevCohen](https://github.com/NeevCohen), [#9066](https://github.com/pydantic/pydantic/pull/9066))
* `Model.__getattr__()`의 추가 필드 확인 수정 ([@NeevCohen](https://github.com/NeevCohen), [#9082](https://github.com/pydantic/pydantic/pull/9082))
* 부모 클래스에서 상속된 `ClassVar` 전방 참조 수정 ([@alexmojaki](https://github.com/alexmojaki), [#9097](https://github.com/pydantic/pydantic/pull/9097))
* strict가 `True`인 시퀀스 유사 유효성 검사기 수정 ([@andresliszt](https://github.com/andresliszt), [#8977](https://github.com/pydantic/pydantic/pull/8977))
* 필드 이름이 부모 모델의 필드를 가릴 때의 경고 메시지 개선 ([@chan-vince](https://github.com/chan-vince), [#9105](https://github.com/pydantic/pydantic/pull/9105))
* 자식 클래스에서 다시 정의되지 않은 필드는 가려진 필드로 경고하지 않음 ([@chan-vince](https://github.com/chan-vince), [#9111](https://github.com/pydantic/pydantic/pull/9111))
* 치환되지 않은 타입 변수가 있는 판별 유니언 버그 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#9124](https://github.com/pydantic/pydantic/pull/9124))
* `Sequence[blah blah blah]`에 전달된 `deque`의 직렬화 지원 ([@sydney-runkle](https://github.com/sydney-runkle), [#9128](https://github.com/pydantic/pydantic/pull/9128))
* `model_post_init`에서 상위 타입의 비공개 어트리뷰트 초기화 ([@Viicos](https://github.com/Viicos), [#9134](https://github.com/pydantic/pydantic/pull/9134))
* `validation_alias`가 있는 `model_construct` 수정 ([@ornariece](https://github.com/ornariece), [#9144](https://github.com/pydantic/pydantic/pull/9144))
* json-schema 생성기가 `Literal` `null` 타입을 처리하도록 보장 ([@bruno-f-cruz](https://github.com/bruno-f-cruz), [#9135](https://github.com/pydantic/pydantic/pull/9135))
* **v2.7.0에서 수정됨**: extra를 허용하는 제네릭 수정 ([@dmontagu](https://github.com/dmontagu), [#9193](https://github.com/pydantic/pydantic/pull/9193))

### 새로운 기여자

* [@hungtsetse](https://github.com/hungtsetse)님이 [#8546](https://github.com/pydantic/pydantic/pull/8546)에서 처음으로 기여했습니다
* [@StrawHatDrag0n](https://github.com/StrawHatDrag0n)님이 [#8583](https://github.com/pydantic/pydantic/pull/8583)에서 처음으로 기여했습니다
* [@anci3ntr0ck](https://github.com/anci3ntr0ck)님이 [#8642](https://github.com/pydantic/pydantic/pull/8642)에서 처음으로 기여했습니다
* [@Holi0317](https://github.com/Holi0317)님이 [#8650](https://github.com/pydantic/pydantic/pull/8650)에서 처음으로 기여했습니다
* [@bluenote10](https://github.com/bluenote10)님이 [#8651](https://github.com/pydantic/pydantic/pull/8651)에서 처음으로 기여했습니다
* [@ADSteele916](https://github.com/ADSteele916)님이 [#8703](https://github.com/pydantic/pydantic/pull/8703)에서 처음으로 기여했습니다
* [@musicinmybrain](https://github.com/musicinmybrain)님이 [#8731](https://github.com/pydantic/pydantic/pull/8731)에서 처음으로 기여했습니다
* [@jks15satoshi](https://github.com/jks15satoshi)님이 [#8706](https://github.com/pydantic/pydantic/pull/8706)에서 처음으로 기여했습니다
* [@13sin](https://github.com/13sin)님이 [#8734](https://github.com/pydantic/pydantic/pull/8734)에서 처음으로 기여했습니다
* [@DanielNoord](https://github.com/DanielNoord)님이 [#8738](https://github.com/pydantic/pydantic/pull/8738)에서 처음으로 기여했습니다
* [@conradogarciaberrotaran](https://github.com/conradogarciaberrotaran)님이 [#8519](https://github.com/pydantic/pydantic/pull/8519)에서 처음으로 기여했습니다
* [@chris-griffin](https://github.com/chris-griffin)님이 [#8775](https://github.com/pydantic/pydantic/pull/8775)에서 처음으로 기여했습니다
* [@LouisGobert](https://github.com/LouisGobert)님이 [#8793](https://github.com/pydantic/pydantic/pull/8793)에서 처음으로 기여했습니다
* [@matsjoyce-refeyn](https://github.com/matsjoyce-refeyn)님이 [#8751](https://github.com/pydantic/pydantic/pull/8751)에서 처음으로 기여했습니다
* [@devmonkey22](https://github.com/devmonkey22)님이 [#7680](https://github.com/pydantic/pydantic/pull/7680)에서 처음으로 기여했습니다
* [@adamency](https://github.com/adamency)님이 [#8847](https://github.com/pydantic/pydantic/pull/8847)에서 처음으로 기여했습니다
* [@MamfTheKramf](https://github.com/MamfTheKramf)님이 [#8851](https://github.com/pydantic/pydantic/pull/8851)에서 처음으로 기여했습니다
* [@ornariece](https://github.com/ornariece)님이 [#9001](https://github.com/pydantic/pydantic/pull/9001)에서 처음으로 기여했습니다
* [@alexeyt101](https://github.com/alexeyt101)님이 [#9004](https://github.com/pydantic/pydantic/pull/9004)에서 처음으로 기여했습니다
* [@wannieman98](https://github.com/wannieman98)님이 [#8947](https://github.com/pydantic/pydantic/pull/8947)에서 처음으로 기여했습니다
* [@solidguy7](https://github.com/solidguy7)님이 [#9062](https://github.com/pydantic/pydantic/pull/9062)에서 처음으로 기여했습니다
* [@kloczek](https://github.com/kloczek)님이 [#9047](https://github.com/pydantic/pydantic/pull/9047)에서 처음으로 기여했습니다
* [@jag-k](https://github.com/jag-k)님이 [#9053](https://github.com/pydantic/pydantic/pull/9053)에서 처음으로 기여했습니다
* [@priya-gitTest](https://github.com/priya-gitTest)님이 [#9088](https://github.com/pydantic/pydantic/pull/9088)에서 처음으로 기여했습니다
* [@Youssefares](https://github.com/Youssefares)님이 [#9023](https://github.com/pydantic/pydantic/pull/9023)에서 처음으로 기여했습니다
* [@chan-vince](https://github.com/chan-vince)님이 [#9105](https://github.com/pydantic/pydantic/pull/9105)에서 처음으로 기여했습니다
* [@bruno-f-cruz](https://github.com/bruno-f-cruz)님이 [#9135](https://github.com/pydantic/pydantic/pull/9135)에서 처음으로 기여했습니다
* [@Lance-Drane](https://github.com/Lance-Drane)님이 [#9166](https://github.com/pydantic/pydantic/pull/9166)에서 처음으로 기여했습니다

## v2.7.0b1 (2024-04-03)

사전 릴리스입니다. 자세한 내용은 [GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.7.0b1)를 참고하세요.

## v2.6.4 (2024-03-12)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.6.4)

### 변경 사항

#### 수정

* `computed_field` 데코레이터와 함께 `AliasGenerator`를 사용하는 경우 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#8806](https://github.com/pydantic/pydantic/pull/8806))
* 중첩된 판별 유니언의 스키마 생성 수정, 2부 ([@sydney-runkle](https://github.com/sydney-runkle), [#8932](https://github.com/pydantic/pydantic/pull/8932))
* API 지연으로 인해 no_strict_optional=True에서 생기던 버그 수정 ([@dmontagu](https://github.com/dmontagu), [#8826](https://github.com/pydantic/pydantic/pull/8826))

## v2.6.3 (2024-02-27)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.6.3)

### 변경 사항

#### 패키징

* 문서의 `pydantic-settings` 버전 업데이트 ([@hramezani](https://github.com/hramezani), [#8906](https://github.com/pydantic/pydantic/pull/8906))

#### 수정

* 판별 유니언의 스키마 생성 버그 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#8904](https://github.com/pydantic/pydantic/pull/8904))

## v2.6.2 (2024-02-23)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.6.2)

### 변경 사항

#### 패키징

* `pydantic-core` 2.16.3으로 업그레이드 ([@sydney-runkle](https://github.com/sydney-runkle), [#8879](https://github.com/pydantic/pydantic/pull/8879))

#### 수정

* datetime으로 강제 변환된 'YYYY-MM-DD' 날짜 문자열에서 시간대를 추론하지 않아야 함 ([@sydney-runkle](https://github.com/sydney-runkle), [pydantic/pydantic-core#1193](https://github.com/pydantic/pydantic-core/pull/1193))

## v2.6.1 (2024-02-05)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.6.1)

### 변경 사항

#### 패키징

* `pydantic-core` 2.16.2로 업그레이드 ([@sydney-runkle](https://github.com/sydney-runkle), [#8717](https://github.com/pydantic/pydantic/pull/8717))

#### 수정

* `mypy` 플러그인과 `no_strict_optional = True`의 버그 수정 ([@dmontagu](https://github.com/dmontagu), [#8666](https://github.com/pydantic/pydantic/pull/8666))
* `ByteSize` 오류의 `type` 변경 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#8681](https://github.com/pydantic/pydantic/pull/8681))
* 데이터클래스에서 `Field` 어노테이션 상속 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#8679](https://github.com/pydantic/pydantic/pull/8679))
* 간접 정의 참조에 대한 코어 스키마 생성의 회귀 수정 ([@dmontagu](https://github.com/dmontagu), [#8702](https://github.com/pydantic/pydantic/pull/8702))
* `PlainValidator`의 지원되지 않는 타입 버그 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#8710](https://github.com/pydantic/pydantic/pull/8710))
* 2.6 릴리스의 문제 있는 수정을 되돌려 스키마 빌드 버그 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#8718](https://github.com/pydantic/pydantic/pull/8718))
* `Union`에서 크기가 잘못된 튜플에 대한 경고 수정 ([@davidhewitt](https://github.com/davidhewitt), [pydantic/pydantic-core#1174](https://github.com/pydantic/pydantic-core/pull/1174))
* `computed_field` JSON 직렬화기의 `exclude_none` 동작 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [pydantic/pydantic-core#1187](https://github.com/pydantic/pydantic-core/pull/1187))

## v2.6.0 (2024-01-23)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.6.0)

v2.6.0에서 릴리스된 코드는 v2.6.0b1의 코드와 사실상 동일합니다.

### 변경 사항

#### 패키징

* `email-validator` 버전이 2.0 이상인지 확인 ([@commonism](https://github.com/commonism), [#6033](https://github.com/pydantic/pydantic/pull/6033))
* `ruff`` 대상 버전을 Python 3.8로 업그레이드 ([@Elkiwa](https://github.com/Elkiwa), [#8341](https://github.com/pydantic/pydantic/pull/8341))
* `pydantic-extra-types==2.4.1`로 업데이트 ([@yezz123](https://github.com/yezz123), [#8478](https://github.com/pydantic/pydantic/pull/8478))
* `pyright==1.1.345`로 업데이트 ([@Viicos](https://github.com/Viicos), [#8453](https://github.com/pydantic/pydantic/pull/8453))
* pydantic-core를 2.14.6에서 2.16.1로 업데이트. 이 업데이트에 따른 중요한 변경 사항은 아래에 설명되어 있으며, 전체 변경 이력은 [여기](https://github.com/pydantic/pydantic-core/compare/v2.14.6...v2.16.1)에서 볼 수 있습니다

#### 새 기능

* `NatsDsn` 추가 ([@ekeew](https://github.com/ekeew), [#6874](https://github.com/pydantic/pydantic/pull/6874))
* `ConfigDict.ser_json_inf_nan` 추가 ([@davidhewitt](https://github.com/davidhewitt), [#8159](https://github.com/pydantic/pydantic/pull/8159))
* `types.OnErrorOmit` 추가 ([@adriangb](https://github.com/adriangb), [#8222](https://github.com/pydantic/pydantic/pull/8222))
* `AliasGenerator` 사용 지원 ([@sydney-runkle](https://github.com/sydney-runkle), [#8282](https://github.com/pydantic/pydantic/pull/8282))
* 문서에 Pydantic People 페이지 추가 ([@sydney-runkle](https://github.com/sydney-runkle), [#8345](https://github.com/pydantic/pydantic/pull/8345))
* `yyyy-MM-DD` datetime 파싱 지원 ([@sydney-runkle](https://github.com/sydney-runkle), [#8404](https://github.com/pydantic/pydantic/pull/8404))
* `ByteSize` 클래스에 비트 변환 추가 #8415 ([@luca-matei](https://github.com/luca-matei), [#8507](https://github.com/pydantic/pydantic/pull/8507))
* `ByteSize` 타입의 json 스키마 생성 활성화 ([@geospackle](https://github.com/geospackle), [#8537](https://github.com/pydantic/pydantic/pull/8537))
* 구버전 Python에서 유니언 연산자와 내장 제네릭 첨자 표기를 처리하기 위해 `eval_type_backport` 추가 ([@alexmojaki](https://github.com/alexmojaki), [#8209](https://github.com/pydantic/pydantic/pull/8209))
* `dataclass` 필드의 `init` 지원 추가 ([@dmontagu](https://github.com/dmontagu), [#8552](https://github.com/pydantic/pydantic/pull/8552))
* `ValidationError`의 피클링 구현 ([@davidhewitt](https://github.com/davidhewitt), [pydantic/pydantic-core#1119](https://github.com/pydantic/pydantic-core/pull/1119))
* PEP-646을 통해 "가변 길이" 튜플을 처리할 수 있는 통합 튜플 유효성 검사기 추가 ([@dmontagu](https://github.com/dmontagu), [pydantic/pydantic-core#865](https://github.com/pydantic/pydantic-core/pull/865))

#### 변경

* Python3.7 지원 중단 ([@hramezani](https://github.com/hramezani), [#7188](https://github.com/pydantic/pydantic/pull/7188))
* Python 3.7과 PyPy 3.7 및 3.8 지원 중단 ([@davidhewitt](https://github.com/davidhewitt), [pydantic/pydantic-core#1129](https://github.com/pydantic/pydantic-core/pull/1129))
* 어떤 필드 이름도 충돌하지 않도록 `BaseModel` 생성자에서 위치 전용 `self` 사용 ([@ariebovenberg](https://github.com/ariebovenberg), [#8072](https://github.com/pydantic/pydantic/pull/8072))
* `@validate_call`이 사용자 정의 디스크립터 대신 함수를 반환하도록 함 - 상속 시 바인딩 문제를 수정하고 유효성 검사 오류에 `self/cls` 인수를 추가 ([@alexmojaki](https://github.com/alexmojaki), [#8268](https://github.com/pydantic/pydantic/pull/8268))
* JSON 스키마 설명에서 `BaseModel` 독스트링 제외 ([@sydney-runkle](https://github.com/sydney-runkle), [#8352](https://github.com/pydantic/pydantic/pull/8352))
* `model_computed_fields`를 위한 `classproperty` 데코레이터 도입 ([@Jocelyn-Gas](https://github.com/Jocelyn-Gas), [#8437](https://github.com/pydantic/pydantic/pull/8437))
* 필드 이름이 타입과 충돌하면 명시적으로 오류 발생 ([@Viicos](https://github.com/Viicos), [#8243](https://github.com/pydantic/pydantic/pull/8243))
* 단순한 타입의 유니언에 더 엄격한 직렬화기 사용 ([@alexdrydew](https://github.com/alexdrydew), [pydantic/pydantic-core#1132](https://github.com/pydantic/pydantic-core/pull/1132))

#### 성능

* Codspeed 프로파일링 Actions 워크플로 추가 ([@lambertsbennett](https://github.com/lambertsbennett), [#8054](https://github.com/pydantic/pydantic/pull/8054))
* `int` 추출 개선 ([@samuelcolvin](https://github.com/samuelcolvin), [pydantic/pydantic-core#1155](https://github.com/pydantic/pydantic-core/pull/1155))
* 재귀 방지의 성능 개선 ([@samuelcolvin](https://github.com/samuelcolvin), [pydantic/pydantic-core#1156](https://github.com/pydantic/pydantic-core/pull/1156))
* `dataclass` 직렬화 속도 향상 ([@samuelcolvin](https://github.com/samuelcolvin), [pydantic/pydantic-core#1162](https://github.com/pydantic/pydantic-core/pull/1162))
* 작은 JSON 객체를 조회할 때 `LazyIndexMaps`에서 `HashMap` 생성을 피함 ([@samuelcolvin](https://github.com/samuelcolvin), [pydantic/jiter#55](https://github.com/pydantic/jiter/pull/55))
* python 문자열 캐싱 속도를 높이기 위해 hashbrown 사용 ([@davidhewitt](https://github.com/davidhewitt), [pydantic/jiter#51](https://github.com/pydantic/jiter/pull/51))
* `Peak`를 더 효율적인 `Peek`로 교체 ([@davidhewitt](https://github.com/davidhewitt), [pydantic/jiter#48](https://github.com/pydantic/jiter/pull/48))

#### 수정

* 사용 중단된 `BaseConfig`에서 `getattr` 경고 이동 ([@tlambert03](https://github.com/tlambert03), [#7183](https://github.com/pydantic/pydantic/pull/7183))
* `__dict__` 전체가 아니라 `model_fields`만 해시 ([@alexmojaki](https://github.com/alexmojaki), [#7786](https://github.com/pydantic/pydantic/pull/7786))
* `mypy` 플러그인에서 타입을 동결할 때 유니언을 잘못 처리하던 문제 수정 ([@dmontagu](https://github.com/dmontagu), [#7411](https://github.com/pydantic/pydantic/pull/7411))
* 타입이 지정되지 않은 `ClassVar`의 `mypy` 오류 수정 ([@vincent-hachin-wmx](https://github.com/vincent-hachin-wmx), [#8138](https://github.com/pydantic/pydantic/pull/8138))
* `BaseModel.__eq__`에서 `__dict__` 전체 대신 pydantic 필드만 비교 ([@QuentinSoubeyranAqemia](https://github.com/QuentinSoubeyranAqemia), [#7825](https://github.com/pydantic/pydantic/pull/7825))
* `model_validate` 메서드의 `strict` 독스트링 업데이트 ([@LukeTonin](https://github.com/LukeTonin), [#8223](https://github.com/pydantic/pydantic/pull/8223))
* `computed_field`의 오버로드 위치 수정 ([@Viicos](https://github.com/Viicos), [#8227](https://github.com/pydantic/pydantic/pull/8227))
* 여러 어트리뷰트에 사용되는 사용자 정의 타입의 타입 캐스팅 수정 ([@ianhfc](https://github.com/ianhfc), [#8066](https://github.com/pydantic/pydantic/pull/8066))
* `validate_call` 데코레이터를 클래스 메서드에 동적으로 할당할 수 없던 문제 수정 ([@jusexton](https://github.com/jusexton), [#8249](https://github.com/pydantic/pydantic/pull/8249))
* `unittest.mock` 사용 중단 경고 문제 수정 ([@ibleedicare](https://github.com/ibleedicare), [#8262](https://github.com/pydantic/pydantic/pull/8262))
* `JsonValue`가 서브클래스화된 원시 값을 담는 경우의 테스트 추가 ([@jusexton](https://github.com/jusexton), [#8286](https://github.com/pydantic/pydantic/pull/8286))
* 자유 before 유효성 검사기(classmethod)의 `mypy` 오류 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#8285](https://github.com/pydantic/pydantic/pull/8285))
* `to_snake` 변환 수정 ([@jevins09](https://github.com/jevins09), [#8316](https://github.com/pydantic/pydantic/pull/8316))
* `ModelMetaclass.__prepare__`의 타입 어노테이션 수정 ([@slanzmich](https://github.com/slanzmich), [#8305](https://github.com/pydantic/pydantic/pull/8305))
* 어노테이션된 타입에 이미 구성이 있으면 `TypeAdapter`를 초기화할 때 `config` 지정을 허용하지 않음 ([@sydney-runkle](https://github.com/sydney-runkle), [#8365](https://github.com/pydantic/pydantic/pull/8365))
* 재귀적 타입 별칭으로 매개변수화된 제네릭의 JSON 스키마 이름 문제 수정 ([@dmontagu](https://github.com/dmontagu), [#8389](https://github.com/pydantic/pydantic/pull/8389))
* pydantic people 스크립트의 타입 어노테이션 수정 ([@shenxiangzhuang](https://github.com/shenxiangzhuang), [#8402](https://github.com/pydantic/pydantic/pull/8402))
* `dataclass` 시그니처에 필드 `alias` 지원 추가 ([@NeevCohen](https://github.com/NeevCohen), [#8387](https://github.com/pydantic/pydantic/pull/8387))
* 전방 참조에 `Field(...)`가 있을 때의 스키마 생성 버그 수정 ([@dmontagu](https://github.com/dmontagu), [#8494](https://github.com/pydantic/pydantic/pull/8494))
* `model_construct` 호출 시 `__dict__`의 키 순서 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#8500](https://github.com/pydantic/pydantic/pull/8500))
* globals에 `__name__`이 없을 때의 모듈 `path_type` 생성 수정 ([@hramezani](https://github.com/hramezani), [#8470](https://github.com/pydantic/pydantic/pull/8470))
* `from __future__ import annotations`를 사용하는 데이터클래스의 네임스페이스 문제 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#8513](https://github.com/pydantic/pydantic/pull/8513))
* 수정: 함수 유효성 검사기 타입을 위치 전용으로 만듦 ([@pmmmwh](https://github.com/pmmmwh), [#8479](https://github.com/pydantic/pydantic/pull/8479))
* `@deprecated` 사용 수정 ([@Viicos](https://github.com/Viicos), [#8294](https://github.com/pydantic/pydantic/pull/8294))
* `model_construct` 호출에서 비공개 어트리뷰트 지원 확대 ([@sydney-runkle](https://github.com/sydney-runkle), [#8525](https://github.com/pydantic/pydantic/pull/8525))
* 타입 네임스페이스에 스택 사용 ([@dmontagu](https://github.com/dmontagu), [#8378](https://github.com/pydantic/pydantic/pull/8378))
* 참조가 있는 타입의 `TypeAliasType`에서 스키마 빌드 버그 수정 ([@dmontagu](https://github.com/dmontagu), [#8526](https://github.com/pydantic/pydantic/pull/8526))
* 데이터클래스에서 `pydantic.Field(repr=False)` 지원 ([@tigeryy2](https://github.com/tigeryy2), [#8511](https://github.com/pydantic/pydantic/pull/8511))
* `RootModel`의 `dataclass_transform` 동작 재정의 ([@Viicos](https://github.com/Viicos), [#8163](https://github.com/pydantic/pydantic/pull/8163))
* 단순화를 위해 시그니처 생성 리팩터링 ([@sydney-runkle](https://github.com/sydney-runkle), [#8572](https://github.com/pydantic/pydantic/pull/8572))
* PlainValidator 어노테이션의 순서 버그 수정 ([@Anvil](https://github.com/Anvil), [#8567](https://github.com/pydantic/pydantic/pull/8567))
* `computed_field`의 json 직렬화에서 `exclude_none` 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [pydantic/pydantic-core#1098](https://github.com/pydantic/pydantic-core/pull/1098))
* datetime에 yyyy-MM-DD 문자열 지원 ([@sydney-runkle](https://github.com/sydney-runkle), [pydantic/pydantic-core#1124](https://github.com/pydantic/pydantic-core/pull/1124))
* 생성된 스키마에서 정의의 순서 조정 ([@StrawHatDrag0n](https://github.com/StrawHatDrag0n), [#8583](https://github.com/pydantic/pydantic/pull/8583))

### 새로운 기여자

#### `pydantic`

* [@ekeew](https://github.com/ekeew)님이 [#6874](https://github.com/pydantic/pydantic/pull/6874)에서 처음으로 기여했습니다
* [@lambertsbennett](https://github.com/lambertsbennett)님이 [#8054](https://github.com/pydantic/pydantic/pull/8054)에서 처음으로 기여했습니다
* [@vincent-hachin-wmx](https://github.com/vincent-hachin-wmx)님이 [#8138](https://github.com/pydantic/pydantic/pull/8138)에서 처음으로 기여했습니다
* [@QuentinSoubeyranAqemia](https://github.com/QuentinSoubeyranAqemia)님이 [#7825](https://github.com/pydantic/pydantic/pull/7825)에서 처음으로 기여했습니다
* [@ariebovenberg](https://github.com/ariebovenberg)님이 [#8072](https://github.com/pydantic/pydantic/pull/8072)에서 처음으로 기여했습니다
* [@LukeTonin](https://github.com/LukeTonin)님이 [#8223](https://github.com/pydantic/pydantic/pull/8223)에서 처음으로 기여했습니다
* [@denisart](https://github.com/denisart)님이 [#8231](https://github.com/pydantic/pydantic/pull/8231)에서 처음으로 기여했습니다
* [@ianhfc](https://github.com/ianhfc)님이 [#8066](https://github.com/pydantic/pydantic/pull/8066)에서 처음으로 기여했습니다
* [@eonu](https://github.com/eonu)님이 [#8255](https://github.com/pydantic/pydantic/pull/8255)에서 처음으로 기여했습니다
* [@amandahla](https://github.com/amandahla)님이 [#8263](https://github.com/pydantic/pydantic/pull/8263)에서 처음으로 기여했습니다
* [@ibleedicare](https://github.com/ibleedicare)님이 [#8262](https://github.com/pydantic/pydantic/pull/8262)에서 처음으로 기여했습니다
* [@jevins09](https://github.com/jevins09)님이 [#8316](https://github.com/pydantic/pydantic/pull/8316)에서 처음으로 기여했습니다
* [@cuu508](https://github.com/cuu508)님이 [#8322](https://github.com/pydantic/pydantic/pull/8322)에서 처음으로 기여했습니다
* [@slanzmich](https://github.com/slanzmich)님이 [#8305](https://github.com/pydantic/pydantic/pull/8305)에서 처음으로 기여했습니다
* [@jensenbox](https://github.com/jensenbox)님이 [#8331](https://github.com/pydantic/pydantic/pull/8331)에서 처음으로 기여했습니다
* [@szepeviktor](https://github.com/szepeviktor)님이 [#8356](https://github.com/pydantic/pydantic/pull/8356)에서 처음으로 기여했습니다
* [@Elkiwa](https://github.com/Elkiwa)님이 [#8341](https://github.com/pydantic/pydantic/pull/8341)에서 처음으로 기여했습니다
* [@parhamfh](https://github.com/parhamfh)님이 [#8395](https://github.com/pydantic/pydantic/pull/8395)에서 처음으로 기여했습니다
* [@shenxiangzhuang](https://github.com/shenxiangzhuang)님이 [#8402](https://github.com/pydantic/pydantic/pull/8402)에서 처음으로 기여했습니다
* [@NeevCohen](https://github.com/NeevCohen)님이 [#8387](https://github.com/pydantic/pydantic/pull/8387)에서 처음으로 기여했습니다
* [@zby](https://github.com/zby)님이 [#8497](https://github.com/pydantic/pydantic/pull/8497)에서 처음으로 기여했습니다
* [@patelnets](https://github.com/patelnets)님이 [#8491](https://github.com/pydantic/pydantic/pull/8491)에서 처음으로 기여했습니다
* [@edwardwli](https://github.com/edwardwli)님이 [#8503](https://github.com/pydantic/pydantic/pull/8503)에서 처음으로 기여했습니다
* [@luca-matei](https://github.com/luca-matei)님이 [#8507](https://github.com/pydantic/pydantic/pull/8507)에서 처음으로 기여했습니다
* [@Jocelyn-Gas](https://github.com/Jocelyn-Gas)님이 [#8437](https://github.com/pydantic/pydantic/pull/8437)에서 처음으로 기여했습니다
* [@bL34cHig0](https://github.com/bL34cHig0)님이 [#8501](https://github.com/pydantic/pydantic/pull/8501)에서 처음으로 기여했습니다
* [@tigeryy2](https://github.com/tigeryy2)님이 [#8511](https://github.com/pydantic/pydantic/pull/8511)에서 처음으로 기여했습니다
* [@geospackle](https://github.com/geospackle)님이 [#8537](https://github.com/pydantic/pydantic/pull/8537)에서 처음으로 기여했습니다
* [@Anvil](https://github.com/Anvil)님이 [#8567](https://github.com/pydantic/pydantic/pull/8567)에서 처음으로 기여했습니다
* [@hungtsetse](https://github.com/hungtsetse)님이 [#8546](https://github.com/pydantic/pydantic/pull/8546)에서 처음으로 기여했습니다
* [@StrawHatDrag0n](https://github.com/StrawHatDrag0n)님이 [#8583](https://github.com/pydantic/pydantic/pull/8583)에서 처음으로 기여했습니다

#### `pydantic-core`

* [@mariuswinger](https://github.com/mariuswinger)님이 [pydantic/pydantic-core#1087](https://github.com/pydantic/pydantic-core/pull/1087)에서 처음으로 기여했습니다
* [@adamchainz](https://github.com/adamchainz)님이 [pydantic/pydantic-core#1090](https://github.com/pydantic/pydantic-core/pull/1090)에서 처음으로 기여했습니다
* [@akx](https://github.com/akx)님이 [pydantic/pydantic-core#1123](https://github.com/pydantic/pydantic-core/pull/1123)에서 처음으로 기여했습니다

## v2.6.0b1 (2024-01-19)

사전 릴리스입니다. 자세한 내용은 [GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.6.0b1)를 참고하세요.

## v2.5.3 (2023-12-22)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.5.3)

### 변경 사항

#### 패키징

* `pydantic-core`를 2.14.6으로 올림

#### 수정

* 순환 참조를 만드는 재귀적 정의의 메모리 누수 수정 ([@davidhewitt](https://github.com/davidhewitt), [pydantic/pydantic-core#1125](https://github.com/pydantic/pydantic-core/pull/1125))

## v2.5.2 (2023-11-22)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.5.2)

### 변경 사항

#### 패키징

* `pydantic-core`를 2.14.5로 올림

#### 새 기능

* `ConfigDict.ser_json_inf_nan` 추가 ([@davidhewitt](https://github.com/davidhewitt), [#8159](https://github.com/pydantic/pydantic/pull/8159))

#### 수정

* `dict` 키로 사용될 때 JSON 키에서 `Literal`의 유효성 검사 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [pydantic/pydantic-core#1075](https://github.com/pydantic/pydantic-core/pull/1075))
* `Union` 멤버의 `custom_init` 관련 버그 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [pydantic/pydantic-core#1076](https://github.com/pydantic/pydantic-core/pull/1076))
* `JsonValue`의 `bool` 직렬화 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#8190](https://github.com/pydantic/pydantic/pull/8159))
* `Union`에서 `Literal`에 해시할 수 없는 입력이 올 때의 처리 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [pydantic/pydantic-core#1089](https://github.com/pydantic/pydantic-core/pull/1089))

## v2.5.1 (2023-11-15)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.5.1)

### 변경 사항

#### 패키징

* pydantic-core를 2.14.3으로 올림 ([@samuelcolvin](https://github.com/samuelcolvin), [#8120](https://github.com/pydantic/pydantic/pull/8120))

#### 수정

* 패키지 설명 길이 제한 수정 ([@dmontagu](https://github.com/dmontagu), [#8097](https://github.com/pydantic/pydantic/pull/8097))
* [@validate_call](https://github.com/validate_call)로 감싼 필드 어노테이션이 있는 모델을 만들 때의 `ValidateCallWrapper` 오류 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#8110](https://github.com/pydantic/pydantic/pull/8110))

## v2.5.0 (2023-11-13)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.5.0)

v2.5.0에서 릴리스된 코드는 v2.5.0b1의 코드와 기능적으로 동일합니다.

### 변경 사항

#### 패키징

* pydantic-core를 2.10.1에서 2.14.1로 업데이트. 이 업데이트에 따른 중요한 변경 사항은 아래에 설명되어 있으며, 전체 변경 이력은 [여기](https://github.com/pydantic/pydantic-core/compare/v2.10.1...v2.14.1)에서 볼 수 있습니다
* `pyright==1.1.335`로 업데이트 ([@Viicos](https://github.com/Viicos), [#8075](https://github.com/pydantic/pydantic/pull/8075))

#### 새 기능

* 플러그인이 `ValidationError`가 아닌 오류를 포착할 수 있도록 허용 ([@adriangb](https://github.com/adriangb), [#7806](https://github.com/pydantic/pydantic/pull/7806))
* `create_model()`에서 `__doc__` 인수 지원 ([@chris-spann](https://github.com/chris-spann), [#7863](https://github.com/pydantic/pydantic/pull/7863))
* `regex_engine` 플래그 노출 - 제약 조건에서 Rust 또는 Python 정규식 라이브러리를 사용할 수 있음 ([@utkini](https://github.com/utkini), [#7768](https://github.com/pydantic/pydantic/pull/7768))
* 타입 어노테이션에서 생성된 반환 타입을 `ComputedFieldInfo`에 저장 ([@alexmojaki](https://github.com/alexmojaki), [#7889](https://github.com/pydantic/pydantic/pull/7889))
* `ruff` 포매터 채택 ([@Luca-Blight](https://github.com/Luca-Blight), [#7930](https://github.com/pydantic/pydantic/pull/7930))
* 구성에 `validation_error_cause` 추가 ([@zakstucke](https://github.com/zakstucke), [#7626](https://github.com/pydantic/pydantic/pull/7626))
* 플러그인에서 유효성 검사할 항목의 경로를 사용할 수 있게 함 ([@hramezani](https://github.com/hramezani), [#7861](https://github.com/pydantic/pydantic/pull/7861))
* `CallableDiscriminator`와 `Tag` 추가 ([@dmontagu](https://github.com/dmontagu), [#7983](https://github.com/pydantic/pydantic/pull/7983))
    * `CallableDiscriminator`의 이름을 `Discriminator`로 변경 ([@dmontagu](https://github.com/dmontagu), [#8047](https://github.com/pydantic/pydantic/pull/8047))
* 유니언 케이스 태그가 유니언 오류 메시지에 영향을 주도록 함 ([@dmontagu](https://github.com/dmontagu), [#8001](https://github.com/pydantic/pydantic/pull/8001))
* `@computed_field`에 `examples`와 `json_schema_extra` 추가 ([@alexmojaki](https://github.com/alexmojaki), [#8013](https://github.com/pydantic/pydantic/pull/8013))
* `JsonValue` 타입 추가 ([@dmontagu](https://github.com/dmontagu), [#7998](https://github.com/pydantic/pydantic/pull/7998))
* `Discriminator`의 인수로 `str` 허용 ([@dmontagu](https://github.com/dmontagu), [#8047](https://github.com/pydantic/pydantic/pull/8047))
* 피클 직렬화가 가능하도록 `SchemaSerializer.__reduce__` 메서드 추가 ([@edoakes](https://github.com/edoakes), [pydantic/pydantic-core#1006](https://github.com/pydantic/pydantic-core/pull/1006))

#### 변경

* **중요한 변경:** `ultra_strict`를 새 스마트 유니언 구현으로 교체. 성능과 정확성을 개선하기 위해 유니언의 유효성 검사 방식이 크게 바뀌었습니다. 동작이 바뀐 경우의 수를 최소한으로 줄이기 위해 많은 노력을 기울였습니다. 자세한 내용은 PR을 참고하세요 ([@davidhewitt](https://github.com/davidhewitt), [pydantic/pydantic-core#867](https://github.com/pydantic/pydantic-core/pull/867))
* `extra='allow'`일 때 인스턴스 메서드 재할당 지원 추가 ([@sydney-runkle](https://github.com/sydney-runkle), [#7683](https://github.com/pydantic/pydantic/pull/7683))
* 케이스가 없는 `Enum` 타입의 JSON 스키마 생성 지원 ([@sydney-runkle](https://github.com/sydney-runkle), [#7927](https://github.com/pydantic/pydantic/pull/7927))
* 클래스가 `BaseModel`보다 `Generic`을 먼저 상속하면 경고 ([@alexmojaki](https://github.com/alexmojaki), [#7891](https://github.com/pydantic/pydantic/pull/7891))

#### 성능

* 새 자체 JSON 파서 `jiter` ([@samuelcolvin](https://github.com/samuelcolvin), [pydantic/pydantic-core#974](https://github.com/pydantic/pydantic-core/pull/974))
* MacOS M1용 PGO 빌드 ([@samuelcolvin](https://github.com/samuelcolvin), [pydantic/pydantic-core#1063](https://github.com/pydantic/pydantic-core/pull/1063))
* 모든 패키지 임포트에 `__getattr__`을 사용하여 임포트 시간 개선 ([@samuelcolvin](https://github.com/samuelcolvin), [#7947](https://github.com/pydantic/pydantic/pull/7947))

#### 수정

* `RootModel` 서브클래스의 `mypy` 문제 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#7677](https://github.com/pydantic/pydantic/pull/7677))
* 전방 참조가 평가될 때 `FieldInfo`를 제대로 다시 빌드 ([@dmontagu](https://github.com/dmontagu), [#7698](https://github.com/pydantic/pydantic/pull/7698))
* JSON에서 `SecretStr`를 로드하지 못하던 문제 수정(v2.4의 회귀) ([@sydney-runkle](https://github.com/sydney-runkle), [#7729](https://github.com/pydantic/pydantic/pull/7729))
* `TypeAdapter`에서 `defer_build` 동작 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#7736](https://github.com/pydantic/pydantic/pull/7736))
* 구버전 `mypy`와의 호환성 개선 ([@dmontagu](https://github.com/dmontagu), [#7742](https://github.com/pydantic/pydantic/pull/7742))
* 수정: 기본값이 설정되지 않았을 때의 `TypeVar` 처리 업데이트 ([@pmmmwh](https://github.com/pmmmwh), [#7719](https://github.com/pydantic/pydantic/pull/7719))
* `Enum` 타입 필드에 `strict` 지정 지원 ([@sydney-runkle](https://github.com/sydney-runkle), [#7761](https://github.com/pydantic/pydantic/pull/7761))
* `cloudpickle` 직렬화를 수정하기 위해 서브클래스화하는 대신 `weakref.ref`를 감쌈 ([@edoakes](https://github.com/edoakes), [#7780](https://github.com/pydantic/pydantic/pull/7780))
* `model_post_init` 안에서 설정된 비공개 어트리뷰트 값을 서브클래스에서 유지 ([@alexmojaki](https://github.com/alexmojaki), [#7775](https://github.com/pydantic/pydantic/pull/7775))
* 콜러블이 아닌 `json_schema_extra`에 더 구체적인 타입 추가 ([@alexmojaki](https://github.com/alexmojaki), [#7803](https://github.com/pydantic/pydantic/pull/7803))
* 동결된(모델) 필드를 삭제할 때 오류 발생 ([@alexmojaki](https://github.com/alexmojaki), [#7800](https://github.com/pydantic/pydantic/pull/7800))
* 기본값이 있을 때의 스키마 정렬 버그 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#7817](https://github.com/pydantic/pydantic/pull/7817))
* 달리 지정되지 않은 별칭에 생성된 별칭 사용 ([@alexmojaki](https://github.com/alexmojaki), [#7802](https://github.com/pydantic/pydantic/pull/7802))
* `UUID` 타입에 `strict` 지정 지원 ([@sydney-runkle](https://github.com/sydney-runkle), [#7865](https://github.com/pydantic/pydantic/pull/7865))
* JSON 스키마: 추가 매개변수 처리 수정 ([@me-and](https://github.com/me-and), [#7810](https://github.com/pydantic/pydantic/pull/7810))
* 수정: 상속된 데이터클래스에서 `pydantic.Field(kw_only=True)` 지원 ([@PrettyWood](https://github.com/PrettyWood), [#7827](https://github.com/pydantic/pydantic/pull/7827))
* `__slots__`가 있는 클래스의 메서드에 `validate_call` 데코레이터 지원 ([@sydney-runkle](https://github.com/sydney-runkle), [#7883](https://github.com/pydantic/pydantic/pull/7883))
* `dataclasses.field` 기본값이 있는 pydantic 데이터클래스 문제 수정 ([@hramezani](https://github.com/hramezani), [#7898](https://github.com/pydantic/pydantic/pull/7898))
* 유니언 타입 경계가 있는 제네릭의 스키마 생성 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#7899](https://github.com/pydantic/pydantic/pull/7899))
* python 3.7에서 `importlib_metadata`의 버전 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#7904](https://github.com/pydantic/pydantic/pull/7904))
* PydanticRecursiveRef에서 `|` 연산자(Union) 지원 ([@alexmojaki](https://github.com/alexmojaki), [#7892](https://github.com/pydantic/pydantic/pull/7892))
* python 3.12에서 `TypeAliasType`의 `display_as_type` 수정 ([@dmontagu](https://github.com/dmontagu), [#7929](https://github.com/pydantic/pydantic/pull/7929))
* `TypedDict`에서 `NotRequired` 제네릭 지원 추가 ([@sydney-runkle](https://github.com/sydney-runkle), [#7932](https://github.com/pydantic/pydantic/pull/7932))
* 제네릭 `TypeAliasType` 지정이 서로 다른 스키마 정의를 만들도록 함 ([@alexdrydew](https://github.com/alexdrydew), [#7893](https://github.com/pydantic/pydantic/pull/7893))
* 상속된 데이터클래스의 시그니처 수정 추가 ([@howsunjow](https://github.com/howsunjow), [#7925](https://github.com/pydantic/pydantic/pull/7925))
* JSON 스키마에서 모델 이름 생성을 더 견고하게 만듦 ([@joakimnordling](https://github.com/joakimnordling), [#7881](https://github.com/pydantic/pydantic/pull/7881))
* 유효성 검사 오류 메시지의 복수형 수정(테스트) ([@Iipin](https://github.com/Iipin), [#7972](https://github.com/pydantic/pydantic/pull/7972))
* `PrivateAttr`가 `Annotated`의 기본값 위치에서 전달됨 ([@tabassco](https://github.com/tabassco), [#8004](https://github.com/pydantic/pydantic/pull/8004))
* SecretBytes를 표시할 때 바이트(UTF8이 아닐 수 있음)를 디코딩하지 않음 ([@alexmojaki](https://github.com/alexmojaki), [#8012](https://github.com/pydantic/pydantic/pull/8012))
* `classmethod[Any, Any, Any]` 대신 `classmethod` 사용 ([@Mr-Pepe](https://github.com/Mr-Pepe), [#7979](https://github.com/pydantic/pydantic/pull/7979))
* 유효하지 않은 플러그인에 대한 더 명확한 오류 ([@samuelcolvin](https://github.com/samuelcolvin), [#8023](https://github.com/pydantic/pydantic/pull/8023))
* pydantic 데이터클래스 임포트 바로잡음 ([@samuelcolvin](https://github.com/samuelcolvin), [#8027](https://github.com/pydantic/pydantic/pull/8027))
* 재정의된 타입 별칭을 참조하는 모델의 오동작 수정 ([@dmontagu](https://github.com/dmontagu), [#8050](https://github.com/pydantic/pydantic/pull/8050))
* `validate_default`가 있는 `Optional` 필드가 필드 유효성 검사를 한 번만 수행하던 문제 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [pydantic/pydantic-core#1002](https://github.com/pydantic/pydantic-core/pull/1002))
* `Dict` 키에서 `definition-ref` 버그 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [pydantic/pydantic-core#1014](https://github.com/pydantic/pydantic-core/pull/1014))
* `coerce_numbers_to_str=True`에서 `bool` 타입의 유효성 검사를 허용하던 버그 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [pydantic/pydantic-core#1017](https://github.com/pydantic/pydantic-core/pull/1017))
* float 및 decimal 제약 조건에서 `NaN`을 허용하지 않음 ([@davidhewitt](https://github.com/davidhewitt), [pydantic/pydantic-core#1037](https://github.com/pydantic/pydantic-core/pull/1037))
* str/int를 상속하지 않은 enum 값에 `lax_str`와 `lax_int` 지원 추가 ([@michaelhly](https://github.com/michaelhly), [pydantic/pydantic-core#1015](https://github.com/pydantic/pydantic-core/pull/1015))
* `List` 타입의 `Union`에서 리스트의 서브클래스 지원 ([@sydney-runkle](https://github.com/sydney-runkle), [pydantic/pydantic-core#1039](https://github.com/pydantic/pydantic-core/pull/1039))
* 정규화된 입력이나 정규화되지 않은 입력 중 하나가 유효하면 `max_digits`와 `decimals`에 대한 유효성 검사를 통과하도록 허용 ([@sydney-runkle](https://github.com/sydney-runkle), [pydantic/pydantic-core#1049](https://github.com/pydantic/pydantic-core/pull/1049))
* 수정: `ValidationError` 메시지의 올바른 복수형 처리 ([@Iipin](https://github.com/Iipin), [pydantic/pydantic-core#1050](https://github.com/pydantic/pydantic-core/pull/1050))
* `datetime` 입력으로 문자열 `'-'`를 허용하지 않음 ([@davidhewitt](https://github.com/davidhewitt), [pydantic/speedate#52](https://github.com/pydantic/speedate/pull/52), [pydantic/pydantic-core#1060](https://github.com/pydantic/pydantic-core/pull/1060))
* 수정: NaN 및 Inf float 직렬화 ([@davidhewitt](https://github.com/davidhewitt), [pydantic/pydantic-core#1062](https://github.com/pydantic/pydantic-core/pull/1062))
* manylinux 호환 PGO 빌드 복원 ([@davidhewitt](https://github.com/davidhewitt), [pydantic/pydantic-core#1068](https://github.com/pydantic/pydantic-core/pull/1068))

### 새로운 기여자

#### `pydantic`

* [@schneebuzz](https://github.com/schneebuzz)님이 [#7699](https://github.com/pydantic/pydantic/pull/7699)에서 처음으로 기여했습니다
* [@edoakes](https://github.com/edoakes)님이 [#7780](https://github.com/pydantic/pydantic/pull/7780)에서 처음으로 기여했습니다
* [@alexmojaki](https://github.com/alexmojaki)님이 [#7775](https://github.com/pydantic/pydantic/pull/7775)에서 처음으로 기여했습니다
* [@NickG123](https://github.com/NickG123)님이 [#7751](https://github.com/pydantic/pydantic/pull/7751)에서 처음으로 기여했습니다
* [@gowthamgts](https://github.com/gowthamgts)님이 [#7830](https://github.com/pydantic/pydantic/pull/7830)에서 처음으로 기여했습니다
* [@jamesbraza](https://github.com/jamesbraza)님이 [#7848](https://github.com/pydantic/pydantic/pull/7848)에서 처음으로 기여했습니다
* [@laundmo](https://github.com/laundmo)님이 [#7850](https://github.com/pydantic/pydantic/pull/7850)에서 처음으로 기여했습니다
* [@rahmatnazali](https://github.com/rahmatnazali)님이 [#7870](https://github.com/pydantic/pydantic/pull/7870)에서 처음으로 기여했습니다
* [@waterfountain1996](https://github.com/waterfountain1996)님이 [#7878](https://github.com/pydantic/pydantic/pull/7878)에서 처음으로 기여했습니다
* [@chris-spann](https://github.com/chris-spann)님이 [#7863](https://github.com/pydantic/pydantic/pull/7863)에서 처음으로 기여했습니다
* [@me-and](https://github.com/me-and)님이 [#7810](https://github.com/pydantic/pydantic/pull/7810)에서 처음으로 기여했습니다
* [@utkini](https://github.com/utkini)님이 [#7768](https://github.com/pydantic/pydantic/pull/7768)에서 처음으로 기여했습니다
* [@bn-l](https://github.com/bn-l)님이 [#7744](https://github.com/pydantic/pydantic/pull/7744)에서 처음으로 기여했습니다
* [@alexdrydew](https://github.com/alexdrydew)님이 [#7893](https://github.com/pydantic/pydantic/pull/7893)에서 처음으로 기여했습니다
* [@Luca-Blight](https://github.com/Luca-Blight)님이 [#7930](https://github.com/pydantic/pydantic/pull/7930)에서 처음으로 기여했습니다
* [@howsunjow](https://github.com/howsunjow)님이 [#7925](https://github.com/pydantic/pydantic/pull/7925)에서 처음으로 기여했습니다
* [@joakimnordling](https://github.com/joakimnordling)님이 [#7881](https://github.com/pydantic/pydantic/pull/7881)에서 처음으로 기여했습니다
* [@icfly2](https://github.com/icfly2)님이 [#7976](https://github.com/pydantic/pydantic/pull/7976)에서 처음으로 기여했습니다
* [@Yummy-Yums](https://github.com/Yummy-Yums)님이 [#8003](https://github.com/pydantic/pydantic/pull/8003)에서 처음으로 기여했습니다
* [@Iipin](https://github.com/Iipin)님이 [#7972](https://github.com/pydantic/pydantic/pull/7972)에서 처음으로 기여했습니다
* [@tabassco](https://github.com/tabassco)님이 [#8004](https://github.com/pydantic/pydantic/pull/8004)에서 처음으로 기여했습니다
* [@Mr-Pepe](https://github.com/Mr-Pepe)님이 [#7979](https://github.com/pydantic/pydantic/pull/7979)에서 처음으로 기여했습니다
* [@0x00cl](https://github.com/0x00cl)님이 [#8010](https://github.com/pydantic/pydantic/pull/8010)에서 처음으로 기여했습니다
* [@barraponto](https://github.com/barraponto)님이 [#8032](https://github.com/pydantic/pydantic/pull/8032)에서 처음으로 기여했습니다

#### `pydantic-core`

* [@sisp](https://github.com/sisp)님이 [pydantic/pydantic-core#995](https://github.com/pydantic/pydantic-core/pull/995)에서 처음으로 기여했습니다
* [@michaelhly](https://github.com/michaelhly)님이 [pydantic/pydantic-core#1015](https://github.com/pydantic/pydantic-core/pull/1015)에서 처음으로 기여했습니다

## v2.5.0b1 (2023-11-09)

사전 릴리스입니다. 자세한 내용은 [GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.5.0b1)를 참고하세요.

## v2.4.2 (2023-09-27)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.4.2)

### 변경 사항

#### 수정

* 판별 유니언 시퀀스의 JSON 스키마 버그 수정 ([@dmontagu](https://github.com/dmontagu), [#7647](https://github.com/pydantic/pydantic/pull/7647))
* 판별 유니언의 스키마 참조 수정 ([@adriangb](https://github.com/adriangb), [#7646](https://github.com/pydantic/pydantic/pull/7646))
* 재귀적 모델의 json 스키마 생성 수정 ([@adriangb](https://github.com/adriangb), [#7653](https://github.com/pydantic/pydantic/pull/7653))
* 제네릭 모델의 `models_json_schema` 수정 ([@adriangb](https://github.com/adriangb), [#7654](https://github.com/pydantic/pydantic/pull/7654))
* 제네릭 모델 시그니처에 대한 xfail 테스트 수정 ([@adriangb](https://github.com/adriangb), [#7658](https://github.com/pydantic/pydantic/pull/7658))

### 새로운 기여자

* [@austinorr](https://github.com/austinorr)님이 [#7657](https://github.com/pydantic/pydantic/pull/7657)에서 처음으로 기여했습니다
* [@peterHoburg](https://github.com/peterHoburg)님이 [#7670](https://github.com/pydantic/pydantic/pull/7670)에서 처음으로 기여했습니다

## v2.4.1 (2023-09-26)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.4.1)

### 변경 사항

#### 패키징

* pydantic-core를 2.10.1로 업데이트 ([@davidhewitt](https://github.com/davidhewitt), [#7633](https://github.com/pydantic/pydantic/pull/7633))

#### 수정

* 치환되지 않은 타입 변수를 `Any`로 직렬화 ([@adriangb](https://github.com/adriangb), [#7606](https://github.com/pydantic/pydantic/pull/7606))
* 스키마 빌드 캐시 제거 ([@adriangb](https://github.com/adriangb), [#7624](https://github.com/pydantic/pydantic/pull/7624))
* JSON 스키마 extras가 JSON으로 인코딩되지 않던 문제 수정 ([@dmontagu](https://github.com/dmontagu), [#7625](https://github.com/pydantic/pydantic/pull/7625))

## v2.4.0 (2023-09-22)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.4.0)

### 변경 사항

#### 패키징

* pydantic-core를 2.10.0으로 업데이트 ([@samuelcolvin](https://github.com/samuelcolvin), [#7542](https://github.com/pydantic/pydantic/pull/7542))

#### 새 기능

* `Base64Url` 타입 추가 ([@dmontagu](https://github.com/dmontagu), [#7286](https://github.com/pydantic/pydantic/pull/7286))
* 선택적인 `number`에서 `str`로의 강제 변환 구현 ([@lig](https://github.com/lig), [#7508](https://github.com/pydantic/pydantic/pull/7508))
* 데이터와 필드 이름이 있으면 모든 유효성 검사기에서 `field_name`과 `data`에 접근할 수 있도록 허용 ([@samuelcolvin](https://github.com/samuelcolvin), [#7542](https://github.com/pydantic/pydantic/pull/7542))
* `BaseModel.model_validate_strings`와 `TypeAdapter.validate_strings` 추가 ([@hramezani](https://github.com/hramezani), [#7552](https://github.com/pydantic/pydantic/pull/7552))
* Pydantic `plugins`의 실험적 구현 추가 ([@lig](https://github.com/lig), [@samuelcolvin](https://github.com/samuelcolvin), [@Kludex](https://github.com/Kludex), [#6820](https://github.com/pydantic/pydantic/pull/6820))

#### 변경

* 비공개 어트리뷰트가 있는 서브클래스에서 `model_post_init`을 재정의하지 않음 ([@Viicos](https://github.com/Viicos), [#7302](https://github.com/pydantic/pydantic/pull/7302))
* 직렬화 스키마에서 기본값이 있는 필드를 기본적으로 필수가 아니게 함 ([@dmontagu](https://github.com/dmontagu), [#7275](https://github.com/pydantic/pydantic/pull/7275))
* `Extra`를 사용 중단으로 표시 ([@disrupted](https://github.com/disrupted), [#7299](https://github.com/pydantic/pydantic/pull/7299))
* `EncodedStr`를 데이터클래스로 만듦 ([@Kludex](https://github.com/Kludex), [#7396](https://github.com/pydantic/pydantic/pull/7396))
* `annotated_handlers`를 공개로 이동 ([@samuelcolvin](https://github.com/samuelcolvin), [#7569](https://github.com/pydantic/pydantic/pull/7569))

#### 성능

* `CoreSchema`의 평탄화와 인라인화 단순화 ([@adriangb](https://github.com/adriangb), [#7523](https://github.com/pydantic/pydantic/pull/7523))
* `CoreSchema` 순회에서 사용되지 않는 복사 제거 ([@adriangb](https://github.com/adriangb), [#7528](https://github.com/pydantic/pydantic/pull/7528))
* CoreSchema에서 정의와 유효하지 않은 스키마를 수집하기 위한 캐시 추가 ([@adriangb](https://github.com/adriangb), [#7527](https://github.com/pydantic/pydantic/pull/7527))
* 판별 유니언을 즉시 해석하고, 해석할 수 없는 경우를 캐시 ([@adriangb](https://github.com/adriangb), [#7529](https://github.com/pydantic/pydantic/pull/7529))
* `CoreSchema` 빌드의 핫 패스에서 `dict.get`과 `dict.setdefault`를 더 풀어 쓴 버전으로 교체 ([@adriangb](https://github.com/adriangb), [#7536](https://github.com/pydantic/pydantic/pull/7536))
* 유효하지 않은 `CoreSchema`의 탐색 결과 캐시 ([@adriangb](https://github.com/adriangb), [#7535](https://github.com/pydantic/pydantic/pull/7535))
* 시작 시간을 줄이기 위해 `CoreSchema` 유효성 검사를 비활성화할 수 있도록 허용 ([@adriangb](https://github.com/adriangb), [#7565](https://github.com/pydantic/pydantic/pull/7565))

#### 수정

* 조부모 클래스에서 온 `TypedDict`의 구성 감지 수정 ([@dmontagu](https://github.com/dmontagu), [#7272](https://github.com/pydantic/pydantic/pull/7272))
* MRO가 특이한 동결 모델의 해시 함수 생성 수정 ([@dmontagu](https://github.com/dmontagu), [#7274](https://github.com/pydantic/pydantic/pull/7274))
* Path의 필드에서 `strict` 구성을 재정의할 수 있게 함 ([@hramezani](https://github.com/hramezani), [#7281](https://github.com/pydantic/pydantic/pull/7281))
* `GenerateJsonSchema`에서 기본값에 `ser_json_<timedelta|bytes>` 사용 ([@Kludex](https://github.com/Kludex), [#7269](https://github.com/pydantic/pydantic/pull/7269))
* 별칭이 Python 식별자로서 유효한지 확인하는 검사 추가 ([@andree0](https://github.com/andree0), [#7319](https://github.com/pydantic/pydantic/pull/7319))
* 계산된 필드가 필드를 재정의하면 오류 발생 ([@sydney-runkle](https://github.com/sydney-runkle), [#7346](https://github.com/pydantic/pydantic/pull/7346))
* 참조된 스키마에 `SkipValidation` 적용 수정 ([@adriangb](https://github.com/adriangb), [#7381](https://github.com/pydantic/pydantic/pull/7381))
* 이중 밑줄로 시작하는 비공개 어트리뷰트의 동작 강제 ([@lig](https://github.com/lig), [#7265](https://github.com/pydantic/pydantic/pull/7265))
* `__get_pydantic_core_schema__` 시그니처 표준화 ([@hramezani](https://github.com/hramezani), [#7415](https://github.com/pydantic/pydantic/pull/7415))
* (`TypeAdapter` 사용 시) 제네릭 데이터클래스 필드가 변경되던 버그 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#7435](https://github.com/pydantic/pydantic/pull/7435))
* `wrap` 모드의 `model_validator`에서 발생하던 `TypeError` 수정 ([@pmmmwh](https://github.com/pmmmwh), [#7496](https://github.com/pydantic/pydantic/pull/7496))
* enum 오류 메시지 개선 ([@hramezani](https://github.com/hramezani), [#7506](https://github.com/pydantic/pydantic/pull/7506))
* `ValidationError`를 처리할 때 초기화에 실패한 인스턴스에서도 `repr`이 작동하도록 함 ([@dmontagu](https://github.com/dmontagu), [#7439](https://github.com/pydantic/pydantic/pull/7439))
* 공백을 제한하여 정규식 서비스 거부 문제 수정 ([@prodigysml](https://github.com/prodigysml), [#7360](https://github.com/pydantic/pydantic/pull/7360))
* `UUID.version=None`인 `UUID` 값의 처리 수정 ([@lig](https://github.com/lig), [#7566](https://github.com/pydantic/pydantic/pull/7566))
* `__iter__`가 비공개 `cached_property` 정보를 반환하던 문제 수정 ([@sydney-runkle](https://github.com/sydney-runkle), [#7570](https://github.com/pydantic/pydantic/pull/7570))
* 버전 정보 메시지 개선 ([@samuelcolvin](https://github.com/samuelcolvin), [#7594](https://github.com/pydantic/pydantic/pull/7594))

### 새로운 기여자

* [@15498th](https://github.com/15498th)님이 [#7238](https://github.com/pydantic/pydantic/pull/7238)에서 처음으로 기여했습니다
* [@GabrielCappelli](https://github.com/GabrielCappelli)님이 [#7213](https://github.com/pydantic/pydantic/pull/7213)에서 처음으로 기여했습니다
* [@tobni](https://github.com/tobni)님이 [#7184](https://github.com/pydantic/pydantic/pull/7184)에서 처음으로 기여했습니다
* [@redruin1](https://github.com/redruin1)님이 [#7282](https://github.com/pydantic/pydantic/pull/7282)에서 처음으로 기여했습니다
* [@FacerAin](https://github.com/FacerAin)님이 [#7288](https://github.com/pydantic/pydantic/pull/7288)에서 처음으로 기여했습니다
* [@acdha](https://github.com/acdha)님이 [#7297](https://github.com/pydantic/pydantic/pull/7297)에서 처음으로 기여했습니다
* [@andree0](https://github.com/andree0)님이 [#7319](https://github.com/pydantic/pydantic/pull/7319)에서 처음으로 기여했습니다
* [@gordonhart](https://github.com/gordonhart)님이 [#7375](https://github.com/pydantic/pydantic/pull/7375)에서 처음으로 기여했습니다
* [@pmmmwh](https://github.com/pmmmwh)님이 [#7496](https://github.com/pydantic/pydantic/pull/7496)에서 처음으로 기여했습니다
* [@disrupted](https://github.com/disrupted)님이 [#7299](https://github.com/pydantic/pydantic/pull/7299)에서 처음으로 기여했습니다
* [@prodigysml](https://github.com/prodigysml)님이 [#7360](https://github.com/pydantic/pydantic/pull/7360)에서 처음으로 기여했습니다

## v2.3.0 (2023-08-23)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.3.0)

* 🔥 저장소에서 고아가 된 changes 파일 제거 ([@lig](https://github.com/lig), [#7168](https://github.com/pydantic/pydantic/pull/7168))
* 문서에 복사 버튼 추가 ([@Kludex](https://github.com/Kludex), [#7190](https://github.com/pydantic/pydantic/pull/7190))
* JSON 타입 문서 수정 ([@Kludex](https://github.com/Kludex), [#7189](https://github.com/pydantic/pydantic/pull/7189))
* CI에서 mypy 1.5.0을 1.5.1로 업데이트 ([@hramezani](https://github.com/hramezani), [#7191](https://github.com/pydantic/pydantic/pull/7191))
* 다운로드 링크 배지 수정 ([@samuelcolvin](https://github.com/samuelcolvin), [#7200](https://github.com/pydantic/pydantic/pull/7200))
* 변경 이력에 2.2.1 추가 ([@samuelcolvin](https://github.com/samuelcolvin), [#7212](https://github.com/pydantic/pydantic/pull/7212))
* ModelWrapValidator 프로토콜을 제네릭으로 만듦 ([@dmontagu](https://github.com/dmontagu), [#7154](https://github.com/pydantic/pydantic/pull/7154))
* `Field(..., exclude: bool)` 문서 바로잡음 ([@samuelcolvin](https://github.com/samuelcolvin), [#7214](https://github.com/pydantic/pydantic/pull/7214))
* 어트리뷰트를 가리는 경우 오류 대신 경고로 처리 ([@adriangb](https://github.com/adriangb), [#7193](https://github.com/pydantic/pydantic/pull/7193))
* `Base64Str`와 `Base64Bytes` 문서화 ([@Kludex](https://github.com/Kludex), [#7192](https://github.com/pydantic/pydantic/pull/7192))
* 직렬화가 먼저인 경우의 `config.defer_build` 수정 ([@samuelcolvin](https://github.com/samuelcolvin), [#7024](https://github.com/pydantic/pydantic/pull/7024))
* JSON 스키마에서 모델 독스트링 정리 ([@samuelcolvin](https://github.com/samuelcolvin), [#7210](https://github.com/pydantic/pydantic/pull/7210))
* [#7228](https://github.com/pydantic/pydantic/pull/7228) 수정(오타): `validators.md` 문서의 `validate_default` kwarg 바로잡음 ([@lmmx](https://github.com/lmmx), [#7229](https://github.com/pydantic/pydantic/pull/7229))
* ✅ `pydantic-core`의 `TzInfo`에 `tzinfo.fromutc` 메서드 구현 ([@lig](https://github.com/lig), [#7019](https://github.com/pydantic/pydantic/pull/7019))
* `__get_validators__` 지원 ([@hramezani](https://github.com/hramezani), [#7197](https://github.com/pydantic/pydantic/pull/7197))

## v2.2.1 (2023-08-18)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.2.1)

* 루트 모델 extra에 대한 `xfail` 테스트가 더 이상 `xfail`하지 않게 함 ([@dmontagu](https://github.com/dmontagu), [#6937](https://github.com/pydantic/pydantic/pull/6937))
* 같은 객체를 두 번째 방문할 때 멈추도록 하여 재귀 감지 최적화 ([@mciucu](https://github.com/mciucu), [#7160](https://github.com/pydantic/pydantic/pull/7160))
* 문서의 링크 수정 ([@tlambert03](https://github.com/tlambert03), [#7166](https://github.com/pydantic/pydantic/pull/7166))
* MiMalloc을 기본 할당자로 교체 ([@adriangb](https://github.com/adriangb), [pydantic/pydantic-core#900](https://github.com/pydantic/pydantic-core/pull/900))
* pydantic-core를 2.6.1로 업그레이드하고 2.2.1 릴리스 준비 ([@adriangb](https://github.com/adriangb), [#7176](https://github.com/pydantic/pydantic/pull/7176))

## v2.2.0 (2023-08-17)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.2.0)

* 문서 사이트의 "pipx install" 설정 명령을 두 개의 명령으로 분리 ([@nomadmtb](https://github.com/nomadmtb), [#6869](https://github.com/pydantic/pydantic/pull/6869))
* `Field.include` 사용 중단 ([@hramezani](https://github.com/hramezani), [#6852](https://github.com/pydantic/pydantic/pull/6852))
* 기본 팩토리 오류 메시지의 오타 수정 ([@hramezani](https://github.com/hramezani), [#6880](https://github.com/pydantic/pydantic/pull/6880))
* GenerateSchema에서 typing.Annotated 처리 단순화 ([@dmontagu](https://github.com/dmontagu), [#6887](https://github.com/pydantic/pydantic/pull/6887))
* CI에서 fastapi 테스트 다시 활성화 ([@dmontagu](https://github.com/dmontagu), [#6883](https://github.com/pydantic/pydantic/pull/6883))
* json 스키마 defref의 충돌이 더 일어나기 어렵게 함 ([@dmontagu](https://github.com/dmontagu), [#6566](https://github.com/pydantic/pydantic/pull/6566))
* `Path` 필드의 유효하지 않은 입력에 대한 더 깔끔한 오류 ([@samuelcolvin](https://github.com/samuelcolvin), [#6903](https://github.com/pydantic/pydantic/pull/6903))
* :memo: Coordinate 타입 지원 ([@yezz123](https://github.com/yezz123), [#6906](https://github.com/pydantic/pydantic/pull/6906))
* py 3.10.0을 위한 `ForwardRef` 래퍼 수정(bpo-45166까지의 임시 심) ([@randomir](https://github.com/randomir), [#6919](https://github.com/pydantic/pydantic/pull/6919))
* RootModel 복사와 관련된 오동작 수정 ([@dmontagu](https://github.com/dmontagu), [#6918](https://github.com/pydantic/pydantic/pull/6918))
* ParamSpec으로 인한 재귀 오류 문제 수정 ([@dmontagu](https://github.com/dmontagu), [#6923](https://github.com/pydantic/pydantic/pull/6923))
* 마이그레이션 가이드에 제약 조건이 있는(Constrained) 클래스에 관한 절 추가 ([@Kludex](https://github.com/Kludex), [#6924](https://github.com/pydantic/pydantic/pull/6924))
* 배지 링크에 `main` 브랜치 사용 ([@Viicos](https://github.com/Viicos), [#6925](https://github.com/pydantic/pydantic/pull/6925))
* v1/v2 Annotated 불일치에 대한 테스트 추가 ([@carlbordum](https://github.com/carlbordum), [#6926](https://github.com/pydantic/pydantic/pull/6926))
* v1 mypy 플러그인이 v1과 v2 모두에서 작동하도록 함 ([@dmontagu](https://github.com/dmontagu), [#6921](https://github.com/pydantic/pydantic/pull/6921))
* 제네릭 모델을 BaseModel로 매개변수화할 수 없던 문제 수정 ([@dmontagu](https://github.com/dmontagu), [#6933](https://github.com/pydantic/pydantic/pull/6933))
* 별칭이 있는 판별 유니언의 xfail 제거 ([@dmontagu](https://github.com/dmontagu), [#6938](https://github.com/pydantic/pydantic/pull/6938))
* computed_field에 field_serializer 추가 ([@andresliszt](https://github.com/andresliszt), [#6965](https://github.com/pydantic/pydantic/pull/6965))
* Type[Union[...]]에 union_schema 사용 ([@JeanArhancet](https://github.com/JeanArhancet), [#6952](https://github.com/pydantic/pydantic/pull/6952))
* 상속된 typeddict의 어트리뷰트 / 구성 수정 ([@adriangb](https://github.com/adriangb), [#6981](https://github.com/pydantic/pydantic/pull/6981))
* 어노테이션된 데이터클래스의 before 유효성 검사기가 두 번 호출되던 문제 수정 ([@davidhewitt](https://github.com/davidhewitt), [#6998](https://github.com/pydantic/pydantic/pull/6998))
* test-fastapi에서 선택 해제한 테스트 업데이트 ([@hramezani](https://github.com/hramezani), [#7014](https://github.com/pydantic/pydantic/pull/7014))
* 유효성 검사기 문서 형식 수정 ([@hramezani](https://github.com/hramezani), [#7015](https://github.com/pydantic/pydantic/pull/7015))
* model_json_schema 독스트링의 오타 수정 ([@AdamVinch-Federated](https://github.com/AdamVinch-Federated), [#7032](https://github.com/pydantic/pydantic/pull/7032))
* pyright로 사용되지 않는 "type ignores" 제거 ([@samuelcolvin](https://github.com/samuelcolvin), [#7026](https://github.com/pydantic/pydantic/pull/7026))
* FastAPI 시작 시간을 나타내는 벤치마크 추가 ([@adriangb](https://github.com/adriangb), [#7030](https://github.com/pydantic/pydantic/pull/7030))
* Enum 서브클래스의 json_encoders 수정 ([@adriangb](https://github.com/adriangb), [#7029](https://github.com/pydantic/pydantic/pull/7029))
* base64 인코딩에 관한 `ser_json_bytes`의 독스트링 업데이트 ([@Viicos](https://github.com/Viicos), [#7052](https://github.com/pydantic/pydantic/pull/7052))
* 비동기 메서드에서 `@validate_call`이 작동하도록 허용 ([@adriangb](https://github.com/adriangb), [#7046](https://github.com/pydantic/pydantic/pull/7046))
* 수정: `Settings`와 `SettingsConfigDict`의 mypy 오류 ([@JeanArhancet](https://github.com/JeanArhancet), [#7002](https://github.com/pydantic/pydantic/pull/7002))
* 몇 가지 오타 수정(반복된 단어와 it's/its) ([@eumiro](https://github.com/eumiro), [#7063](https://github.com/pydantic/pydantic/pull/7063))
* 독스트링의 오타 수정 ([@harunyasar](https://github.com/harunyasar), [#7062](https://github.com/pydantic/pydantic/pull/7062))
* 문서: pydantic-settings 패키지 권장 부분의 깨진 URL 수정 ([@swetjen](https://github.com/swetjen), [#6995](https://github.com/pydantic/pydantic/pull/6995))
* 제약 조건을 받지 않는 스키마에 제약 조건이 적용되는 경우 처리 ([@adriangb](https://github.com/adriangb), [#6951](https://github.com/pydantic/pydantic/pull/6951))
* almost_equal_floats를 math.isclose로 교체 ([@eumiro](https://github.com/eumiro), [#7082](https://github.com/pydantic/pydantic/pull/7082))
* pydantic-core를 2.5.0으로 업그레이드 ([@davidhewitt](https://github.com/davidhewitt), [#7077](https://github.com/pydantic/pydantic/pull/7077))
* `short_version`을 추가하고 링크에 사용 ([@hramezani](https://github.com/hramezani), [#7115](https://github.com/pydantic/pydantic/pull/7115))
* 📝 `RootModel`에 사용법 링크 추가 ([@Kludex](https://github.com/Kludex), [#7113](https://github.com/pydantic/pydantic/pull/7113))
* "mongosrv DSN의 기본 포트 수정(#6827)" 되돌림 ([@Kludex](https://github.com/Kludex), [#7116](https://github.com/pydantic/pydantic/pull/7116))
<!-- markdownlint-disable-next-line no-space-in-emphasis -->
* 사용법 문서와 마이그레이션 가이드에서 validate_default와 _Unset 처리를 명확히 함 ([@benbenbang](https://github.com/benbenbang), [#6950](https://github.com/pydantic/pydantic/pull/6950))
* `Field.exclude` 문서 조정 ([@Viicos](https://github.com/Viicos), [#7086](https://github.com/pydantic/pydantic/pull/7086))
* `Field.frozen`을 사용하는 데 `validate_assignment`를 요구하지 않음 ([@Viicos](https://github.com/Viicos), [#7103](https://github.com/pydantic/pydantic/pull/7103))
* `_core_utils` 조정 ([@samuelcolvin](https://github.com/samuelcolvin), [#7040](https://github.com/pydantic/pydantic/pull/7040))
* DefaultDict가 set과 함께 작동하도록 함 ([@hramezani](https://github.com/hramezani), [#7126](https://github.com/pydantic/pydantic/pull/7126))
* 부분적으로 매개변수화된 모델의 기반 클래스로 typing.Generic을 항상 요구하지는 않음 ([@dmontagu](https://github.com/dmontagu), [#7119](https://github.com/pydantic/pydantic/pull/7119))
* JSON 스키마가 부모 클래스의 코어 스키마를 잘못 사용하던 문제 수정 ([@dmontagu](https://github.com/dmontagu), [#7020](https://github.com/pydantic/pydantic/pull/7020))
* TypedDict와 alias_generator에 관련된 xfail 테스트 수정 ([@dmontagu](https://github.com/dmontagu), [#6940](https://github.com/pydantic/pydantic/pull/6940))
* NameEmail의 오류 메시지 개선 ([@dmontagu](https://github.com/dmontagu), [#6939](https://github.com/pydantic/pydantic/pull/6939))
* 제네릭 계산된 필드 수정 ([@dmontagu](https://github.com/dmontagu), [#6988](https://github.com/pydantic/pydantic/pull/6988))
* 유효성 검사 중 namedtuple 기본값 반영 ([@dmontagu](https://github.com/dmontagu), [#7144](https://github.com/pydantic/pydantic/pull/7144))
* 의존성 업데이트, pydantic-core 사용 수정, CI 문제 수정 ([@dmontagu](https://github.com/dmontagu), [#7150](https://github.com/pydantic/pydantic/pull/7150))
* mypy 1.5.0 추가 ([@hramezani](https://github.com/hramezani), [#7118](https://github.com/pydantic/pydantic/pull/7118))
* json 네이티브가 아닌 enum 값 처리 ([@adriangb](https://github.com/adriangb), [#7056](https://github.com/pydantic/pydantic/pull/7056))
* Json 타입 문서에 `round_trip` 설명 추가 ([@jc-louis](https://github.com/jc-louis), [#7137](https://github.com/pydantic/pydantic/pull/7137))
* 내장 함수와 C 확장 함수를 유효성 검사기로 더 잘 지원하도록 시그니처 확인 완화 ([@adriangb](https://github.com/adriangb), [#7101](https://github.com/pydantic/pydantic/pull/7101))
* union_mode='left_to_right' 추가 ([@davidhewitt](https://github.com/davidhewitt), [#7151](https://github.com/pydantic/pydantic/pull/7151))
* 상속된 순서에 대한 오류 메시지 힌트 포함 ([@yvalencia91](https://github.com/yvalencia91), [#7124](https://github.com/pydantic/pydantic/pull/7124))
* 문서 링크 하나를 수정하고 다른 두 개의 경고 일부 해결 ([@dmontagu](https://github.com/dmontagu), [#7153](https://github.com/pydantic/pydantic/pull/7153))
* 경고에 Field의 추가 키 이름 포함 ([@hramezani](https://github.com/hramezani), [#7136](https://github.com/pydantic/pydantic/pull/7136))

## v2.1.1 (2023-07-25)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.1.1)

* 불필요할 때 FieldInfo 병합을 건너뜀 ([@dmontagu](https://github.com/dmontagu), [#6862](https://github.com/pydantic/pydantic/pull/6862))

## v2.1.0 (2023-07-25)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.1.0)

* Annotated 메타데이터로 사용할 `StringConstraints` 추가 ([@adriangb](https://github.com/adriangb), [#6605](https://github.com/pydantic/pydantic/pull/6605))
* 간헐적으로 실패하는 CI 수정 시도 ([@adriangb](https://github.com/adriangb), [#6683](https://github.com/pydantic/pydantic/pull/6683))
* 옵셔널과 기본값을 비교하는 중복 예제 제거 ([@ehiggs-deliverect](https://github.com/ehiggs-deliverect), [#6676](https://github.com/pydantic/pydantic/pull/6676))
* 문서 업데이트 ([@samuelcolvin](https://github.com/samuelcolvin), [#6692](https://github.com/pydantic/pydantic/pull/6692))
* 유효성 검사기 문서에서 Validate always 절 제거 ([@adriangb](https://github.com/adriangb), [#6679](https://github.com/pydantic/pydantic/pull/6679))
* json 스키마 생성의 재귀 오류 수정 ([@adriangb](https://github.com/adriangb), [#6720](https://github.com/pydantic/pydantic/pull/6720))
* secretstr의 잘못된 서브클래스 확인 수정 ([@AlexVndnblcke](https://github.com/AlexVndnblcke), [#6730](https://github.com/pydantic/pydantic/pull/6730))
* pdm / pdm 잠금 파일을 2.8.0으로 업데이트 ([@davidhewitt](https://github.com/davidhewitt), [#6714](https://github.com/pydantic/pydantic/pull/6714))
* 더 많은 CI 작업에서 pdm 고정 해제 ([@davidhewitt](https://github.com/davidhewitt), [#6755](https://github.com/pydantic/pydantic/pull/6755))
* 문서에서 보조 패키지의 소스 위치 개선 ([@davidhewitt](https://github.com/davidhewitt), [#6749](https://github.com/pydantic/pydantic/pull/6749))
* 내장 함수는 info 인수를 받지 않는다고 가정 ([@adriangb](https://github.com/adriangb), [#6754](https://github.com/pydantic/pydantic/pull/6754))
* `help(BaseModelSubclass)`를 호출하면 오류가 발생하던 버그 수정 ([@hramezani](https://github.com/hramezani), [#6758](https://github.com/pydantic/pydantic/pull/6758))
* mypy 플러그인의 `@model_validator(mode="after")` 처리 수정 ([@ljodal](https://github.com/ljodal), [#6753](https://github.com/pydantic/pydantic/pull/6753))
* pydantic-core를 2.3.1로 업데이트 ([@davidhewitt](https://github.com/davidhewitt), [#6756](https://github.com/pydantic/pydantic/pull/6756))
* settings용 Mypy 플러그인 ([@hramezani](https://github.com/hramezani), [#6760](https://github.com/pydantic/pydantic/pull/6760))
* JSON 스키마에 `contentSchema` 키워드 사용 ([@dmontagu](https://github.com/dmontagu), [#6715](https://github.com/pydantic/pydantic/pull/6715))
* 유한한 decimal을 확인하는 빠른 경로 ([@davidhewitt](https://github.com/davidhewitt), [#6769](https://github.com/pydantic/pydantic/pull/6769))
* 문서 업데이트 ([@samuelcolvin](https://github.com/samuelcolvin), [#6771](https://github.com/pydantic/pydantic/pull/6771))
* json 스키마 문서 개선 ([@hramezani](https://github.com/hramezani), [#6772](https://github.com/pydantic/pydantic/pull/6772))
* 유효성 검사기 문서 업데이트 ([@adriangb](https://github.com/adriangb), [#6695](https://github.com/pydantic/pydantic/pull/6695))
* wrap 유효성 검사기의 타입 힌트 수정 ([@dmontagu](https://github.com/dmontagu), [#6788](https://github.com/pydantic/pydantic/pull/6788))
* 🐛 Literal과 다른 타입의 유니언에 대한 유효성 검사 경고 수정 ([@lig](https://github.com/lig), [#6628](https://github.com/pydantic/pydantic/pull/6628))
* V2의 제네릭 지원에 관한 문서 업데이트 ([@tpdorsey](https://github.com/tpdorsey), [#6685](https://github.com/pydantic/pydantic/pull/6685))
* `version_info()`에 pydantic-core 빌드 정보 추가 ([@samuelcolvin](https://github.com/samuelcolvin), [#6785](https://github.com/pydantic/pydantic/pull/6785))
* 기본값과 함께 slots를 사용하는 pydantic 데이터클래스 수정 ([@dmontagu](https://github.com/dmontagu), [#6796](https://github.com/pydantic/pydantic/pull/6796))
* 동결 모델의 해시 함수 상속 수정 ([@dmontagu](https://github.com/dmontagu), [#6789](https://github.com/pydantic/pydantic/pull/6789))
* ✨ `SkipJsonSchema` 어노테이션 추가 ([@Kludex](https://github.com/Kludex), [#6653](https://github.com/pydantic/pydantic/pull/6653))
* Field에 유효하지 않은 필드 이름이 사용되면 오류 ([@dmontagu](https://github.com/dmontagu), [#6797](https://github.com/pydantic/pydantic/pull/6797))
* `MOVED_IN_V2`에 `GenericModel` 추가 ([@adriangb](https://github.com/adriangb), [#6776](https://github.com/pydantic/pydantic/pull/6776))
* `docs/usage/types/custom.md`에서 사용되지 않는 코드 제거 ([@hramezani](https://github.com/hramezani), [#6803](https://github.com/pydantic/pydantic/pull/6803))
* `float` -> `Decimal` 강제 변환의 정밀도 손실 수정 ([@adriangb](https://github.com/adriangb), [#6810](https://github.com/pydantic/pydantic/pull/6810))
* north star 벤치마크에서 이메일 유효성 검사 제거 ([@davidhewitt](https://github.com/davidhewitt), [#6816](https://github.com/pydantic/pydantic/pull/6816))
* mypy 링크 수정 ([@progsmile](https://github.com/progsmile), [#6824](https://github.com/pydantic/pydantic/pull/6824))
* 초기화 훅 예제 개선 ([@hramezani](https://github.com/hramezani), [#6822](https://github.com/pydantic/pydantic/pull/6822))
* mongosrv DSN의 기본 포트 수정 ([@dmontagu](https://github.com/dmontagu), [#6827](https://github.com/pydantic/pydantic/pull/6827))
* API 문서 개선, 특히 사용법 문서와 API 문서 사이의 링크 추가 ([@samuelcolvin](https://github.com/samuelcolvin), [#6780](https://github.com/pydantic/pydantic/pull/6780))
* pydantic-core를 2.4.0으로 업데이트 ([@davidhewitt](https://github.com/davidhewitt), [#6831](https://github.com/pydantic/pydantic/pull/6831))
* 사용자 정의 시퀀스 타입의 `annotated_types.MaxLen` 유효성 검사기 수정 ([@ImogenBits](https://github.com/ImogenBits), [#6809](https://github.com/pydantic/pydantic/pull/6809))
* V1 업데이트 ([@hramezani](https://github.com/hramezani), [#6833](https://github.com/pydantic/pydantic/pull/6833))
* 콜러블 JSON 스키마 extra가 작동하도록 함 ([@dmontagu](https://github.com/dmontagu), [#6798](https://github.com/pydantic/pydantic/pull/6798))
* `InstanceOf`의 직렬화 문제 수정 ([@dmontagu](https://github.com/dmontagu), [#6829](https://github.com/pydantic/pydantic/pull/6829))
* `json_encoders` 지원을 다시 추가 ([@adriangb](https://github.com/adriangb), [#6811](https://github.com/pydantic/pydantic/pull/6811))
* 스키마를 빌드할 때 필드 어노테이션 업데이트 ([@dmontagu](https://github.com/dmontagu), [#6838](https://github.com/pydantic/pydantic/pull/6838))
* 제네릭 메모리 누수를 수정하기 위해 `WeakValueDictionary` 사용 ([@dmontagu](https://github.com/dmontagu), [#6681](https://github.com/pydantic/pydantic/pull/6681))
* 모델 빌드를 선택적으로 지연시키는 `config.defer_build` 추가 ([@samuelcolvin](https://github.com/samuelcolvin), [#6823](https://github.com/pydantic/pydantic/pull/6823))
* `UUID` 직렬화를 pydantic-core에 위임 ([@davidhewitt](https://github.com/davidhewitt), [#6850](https://github.com/pydantic/pydantic/pull/6850))
* `json_encoders` 문서 업데이트 ([@adriangb](https://github.com/adriangb), [#6848](https://github.com/pydantic/pydantic/pull/6848))
* validate_call에서 `staticmethod`/`classmethod` 순서에 대한 오류 메시지 수정 ([@dmontagu](https://github.com/dmontagu), [#6686](https://github.com/pydantic/pydantic/pull/6686))
* `Config` 문서 개선 ([@samuelcolvin](https://github.com/samuelcolvin), [#6847](https://github.com/pydantic/pydantic/pull/6847))
* `Field.exclude`가 호출 시점의 `include/exclude`보다 우선함을 언급하도록 직렬화 문서 업데이트 ([@hramezani](https://github.com/hramezani), [#6851](https://github.com/pydantic/pydantic/pull/6851))
* `GenerateSchema`를 공개하여 코어 스키마 생성을 사용자 정의할 수 있도록 허용 ([@adriangb](https://github.com/adriangb), [#6737](https://github.com/pydantic/pydantic/pull/6737))

## v2.0.3 (2023-07-05)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.0.3)

* 마이그레이션 문서에 PyObject(v1)가 ImportString(v2)으로 옮겨졌음을 언급 ([@slafs](https://github.com/slafs), [#6456](https://github.com/pydantic/pydantic/pull/6456))
* release-tweet CI 수정 ([@Kludex](https://github.com/Kludex), [#6461](https://github.com/pydantic/pydantic/pull/6461))
* 필수 / 선택 / null 허용 필드에 관한 절 개정 ([@ybressler](https://github.com/ybressler), [#6468](https://github.com/pydantic/pydantic/pull/6468))
* 타입 힌트가 실제로 타입이 아니면 경고 ([@adriangb](https://github.com/adriangb), [#6479](https://github.com/pydantic/pydantic/pull/6479))
* TransformSchema를 GetPydanticSchema로 교체 ([@dmontagu](https://github.com/dmontagu), [#6484](https://github.com/pydantic/pydantic/pull/6484))
* 제네릭 컨테이너 캐싱에 사용하기 위해 여러 어노테이션 타입을 해시할 수 없던 문제 수정 ([@dmontagu](https://github.com/dmontagu), [#6480](https://github.com/pydantic/pydantic/pull/6480))
* PYD-164: 사용자 정의 타입 문서 재작업 ([@adriangb](https://github.com/adriangb), [#6490](https://github.com/pydantic/pydantic/pull/6490))
* ci 수정 ([@adriangb](https://github.com/adriangb), [#6507](https://github.com/pydantic/pydantic/pull/6507))
* 제네릭의 전방 참조 수정 ([@adriangb](https://github.com/adriangb), [#6511](https://github.com/pydantic/pydantic/pull/6511))
* core_schema.ChainSchema의 직렬화 JSON 스키마 생성 수정 ([@dmontagu](https://github.com/dmontagu), [#6515](https://github.com/pydantic/pydantic/pull/6515))
* Pydantic V2에서 `Field.alias` 동작의 변경 문서화 ([@hramezani](https://github.com/hramezani), [#6508](https://github.com/pydantic/pydantic/pull/6508))
* 정의되지 않은 필드가 있는 모델의 json 스키마를 계산하려 할 때 더 나은 오류 메시지 제공 ([@dmontagu](https://github.com/dmontagu), [#6519](https://github.com/pydantic/pydantic/pull/6519))
* `alias_priority` 문서화 ([@tpdorsey](https://github.com/tpdorsey), [#6520](https://github.com/pydantic/pydantic/pull/6520))
* 타입 문서에 리디렉션 추가 ([@tpdorsey](https://github.com/tpdorsey), [#6513](https://github.com/pydantic/pydantic/pull/6513))
* 릴리스 없이 문서를 업데이트할 수 있도록 허용 ([@samuelcolvin](https://github.com/samuelcolvin), [#6551](https://github.com/pydantic/pydantic/pull/6551))
* 문서 테스트가 항상 올바른 폴더에서 실행되도록 보장 ([@dmontagu](https://github.com/dmontagu), [#6487](https://github.com/pydantic/pydantic/pull/6487))
* 직렬화기 함수의 반환 타입 힌트 평가를 지연 ([@dmontagu](https://github.com/dmontagu), [#6516](https://github.com/pydantic/pydantic/pull/6516))
* Ruff의 E501을 비활성화하고 Black에만 의존 ([@adriangb](https://github.com/adriangb), [#6552](https://github.com/pydantic/pydantic/pull/6552))
* V2에 맞춰 JSON 스키마 문서 업데이트 ([@tpdorsey](https://github.com/tpdorsey), [#6492](https://github.com/pydantic/pydantic/pull/6492))
* 순환 참조 처리에 관한 문서 추가 ([@dmontagu](https://github.com/dmontagu), [#6493](https://github.com/pydantic/pydantic/pull/6493))
* change 파일의 필요성 제거 ([@samuelcolvin](https://github.com/samuelcolvin), [#6556](https://github.com/pydantic/pydantic/pull/6556))
* "north star" 벤치마크 추가 ([@davidhewitt](https://github.com/davidhewitt), [#6547](https://github.com/pydantic/pydantic/pull/6547))
* 데이터클래스 문서 업데이트 ([@tpdorsey](https://github.com/tpdorsey), [#6470](https://github.com/pydantic/pydantic/pull/6470))
* ♻️ v1 리디렉션에 다른 오류 메시지 사용 ([@Kludex](https://github.com/Kludex), [#6595](https://github.com/pydantic/pydantic/pull/6595))
* ⬆ `pydantic-core`를 v2.2.0으로 업그레이드 ([@lig](https://github.com/lig), [#6589](https://github.com/pydantic/pydantic/pull/6589))
* IPvAny의 직렬화 수정 ([@dmontagu](https://github.com/dmontagu), [#6572](https://github.com/pydantic/pydantic/pull/6572))
* typing-extensions 설치에 pip 대신 PDM을 사용하여 CI 개선 ([@adriangb](https://github.com/adriangb), [#6602](https://github.com/pydantic/pydantic/pull/6602))
* `enum` 오류 타입 문서 추가 ([@lig](https://github.com/lig), [#6603](https://github.com/pydantic/pydantic/pull/6603))
* 🐛 유니코드 문자열의 `max_length` 수정 ([@lig](https://github.com/lig), [#6559](https://github.com/pydantic/pydantic/pull/6559))
* `pydantic.v1`을 통해 기능에 접근하는 방법에 관한 문서 추가 ([@tpdorsey](https://github.com/tpdorsey), [#6604](https://github.com/pydantic/pydantic/pull/6604))
* 모델을 이터레이션할 때 extra 포함 ([@adriangb](https://github.com/adriangb), [#6562](https://github.com/pydantic/pydantic/pull/6562))
* model_validator의 타이핑 수정 ([@adriangb](https://github.com/adriangb), [#6514](https://github.com/pydantic/pydantic/pull/6514))
* Decimal 유효성 검사기 손질 ([@adriangb](https://github.com/adriangb), [#6327](https://github.com/pydantic/pydantic/pull/6327))
* 수정된 pytest-examples를 사용하여 여러 독스트링 수정 ([@dmontagu](https://github.com/dmontagu), [#6607](https://github.com/pydantic/pydantic/pull/6607))
* 판별 유니언에서 함수 유효성 검사기 처리 ([@dmontagu](https://github.com/dmontagu), [#6570](https://github.com/pydantic/pydantic/pull/6570))
* json_schema.md 검토 ([@tpdorsey](https://github.com/tpdorsey), [#6608](https://github.com/pydantic/pydantic/pull/6608))
* validate_call이 basemodel 메서드에서 작동하도록 함 ([@dmontagu](https://github.com/dmontagu), [#6569](https://github.com/pydantic/pydantic/pull/6569))
* 큰 int의 json 직렬화/역직렬화 테스트 추가 ([@davidhewitt](https://github.com/davidhewitt), [#6614](https://github.com/pydantic/pydantic/pull/6614))
* dataclasses.field default_factory가 있는 pydantic 데이터클래스 문제 수정 ([@hramezani](https://github.com/hramezani), [#6616](https://github.com/pydantic/pydantic/pull/6616))
* TypeAdapter의 mypy 타입 추론 수정 ([@zakstucke](https://github.com/zakstucke), [#6617](https://github.com/pydantic/pydantic/pull/6617))
* 제네릭 매개변수로 None을 사용할 수 있게 함 ([@dmontagu](https://github.com/dmontagu), [#6609](https://github.com/pydantic/pydantic/pull/6609))
* 별칭으로 `$ref`를 사용할 수 있게 함 ([@dmontagu](https://github.com/dmontagu), [#6568](https://github.com/pydantic/pydantic/pull/6568))
* 마이그레이션 가이드에 `AnyUrl` 등의 변경에 관한 설명 추가 ([@davidhewitt](https://github.com/davidhewitt), [#6618](https://github.com/pydantic/pydantic/pull/6618))
* 🐛 `Field`를 사용하여 `RootModel`에 `json_schema_extra`를 정의하는 것을 지원 ([@lig](https://github.com/lig), [#6622](https://github.com/pydantic/pydantic/pull/6622))
* 실수로 main 브랜치에 커밋하는 것을 막도록 pre-commit 업데이트 ([@dmontagu](https://github.com/dmontagu), [#6636](https://github.com/pydantic/pydantic/pull/6636))
* MacOS/windows의 python 3.7에 대한 PDM CI 수정 ([@dmontagu](https://github.com/dmontagu), [#6627](https://github.com/pydantic/pydantic/pull/6627))
* pydantic 데이터클래스에 대해 더 정확한 시그니처 생성 ([@dmontagu](https://github.com/dmontagu), [#6633](https://github.com/pydantic/pydantic/pull/6633))
* Pydantic V2의 Url 타입 업데이트 ([@tpdorsey](https://github.com/tpdorsey), [#6638](https://github.com/pydantic/pydantic/pull/6638))
* `transform` 독스트링의 목록 마크다운 수정 ([@StefanBRas](https://github.com/StefanBRas), [#6649](https://github.com/pydantic/pydantic/pull/6649))
* mypy를 만족시키도록 slots_dataclass 생성 단순화 ([@davidhewitt](https://github.com/davidhewitt), [#6639](https://github.com/pydantic/pydantic/pull/6639))
* TypedDict 스키마 생성 독스트링 업데이트 ([@adriangb](https://github.com/adriangb), [#6651](https://github.com/pydantic/pydantic/pull/6651))
* print를 감지하여 린트 오류로 처리 ([@dmontagu](https://github.com/dmontagu), [#6655](https://github.com/pydantic/pydantic/pull/6655))
* pydantic-core PR 766에 대한 xfail 테스트 추가 ([@dmontagu](https://github.com/dmontagu), [#6641](https://github.com/pydantic/pydantic/pull/6641))
* 데이터클래스 메타데이터의 인식되지 않는 필드 무시 ([@dmontagu](https://github.com/dmontagu), [#6634](https://github.com/pydantic/pydantic/pull/6634))
* 존재하지 않는 클래스 getattr을 mypy 오류로 만듦 ([@dmontagu](https://github.com/dmontagu), [#6658](https://github.com/pydantic/pydantic/pull/6658))
* pydantic-core를 2.3.0으로 업데이트 ([@hramezani](https://github.com/hramezani), [#6648](https://github.com/pydantic/pydantic/pull/6648))
* typing_extensions의 OrderedDict 사용 ([@dmontagu](https://github.com/dmontagu), [#6664](https://github.com/pydantic/pydantic/pull/6664))
* JSON 스키마 extra 콜러블의 타입 힌트 수정 ([@dmontagu](https://github.com/dmontagu), [#6659](https://github.com/pydantic/pydantic/pull/6659))

## v2.0.2 (2023-07-05)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.0.2)

* `RootModel`을 피클링했다가 언피클하면 `__dict__` 값이 바뀌던 버그 수정 ([#6457](https://github.com/pydantic/pydantic/pull/6457), [@dmontagu](https://github.com/dmontagu))
* 단일 항목 판별 유니언 허용 ([#6405](https://github.com/pydantic/pydantic/pull/6405), [@dmontagu](https://github.com/dmontagu))
* 유니언의 enum 파싱 문제 수정 ([#6440](https://github.com/pydantic/pydantic/pull/6440), [@dmontagu](https://github.com/dmontagu))
* 문서: `constr` 문서를 수정하고 기존 `regex`를 새 `pattern`으로 이름 변경 ([#6452](https://github.com/pydantic/pydantic/pull/6452), [@miili](https://github.com/miili))
* `GenerateJsonSchema.generate_definitions` 시그니처 변경 ([#6436](https://github.com/pydantic/pydantic/pull/6436), [@dmontagu](https://github.com/dmontagu))

전체 변경 이력은 [여기](https://github.com/pydantic/pydantic/releases/tag/v2.0.2)를 참고하세요

## v2.0.1 (2023-07-04)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.0.1)

Pydantic V2의 첫 패치 릴리스

* `model_config`가 `extra='allowed'`이면 `setattr`로 추가한 추가 필드(예: `m.some_extra_field = 'extra_value'`)가 `.model_extra`에 추가됩니다. 수정됨 ([#6333](https://github.com/pydantic/pydantic/pull/6333), [#6365](https://github.com/pydantic/pydantic/pull/6365), [@aaraney](https://github.com/aaraney))
* 사용자 정의 타입의 JSON 스키마 '$ref'를 자동으로 언패킹 ([#6343](https://github.com/pydantic/pydantic/pull/6343), [@adriangb](https://github.com/adriangb))
* 서브모델에서 태그된 유니언이 여러 번 처리되던 문제 수정 ([#6340](https://github.com/pydantic/pydantic/pull/6340), [@suharnikov](https://github.com/suharnikov))

전체 변경 이력은 [여기](https://github.com/pydantic/pydantic/releases/tag/v2.0.1)를 참고하세요

## v2.0 (2023-06-30)

[GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v2.0)

Pydantic V2가 나왔습니다! :tada:

자세한 내용은 [이 게시물](https://pydantic.dev/articles/pydantic-v2-final)을 참고하세요.

## v2.0b3 (2023-06-16)

Pydantic V2의 세 번째 베타 사전 릴리스

전체 변경 이력은 [여기](https://github.com/pydantic/pydantic/releases/tag/v2.0b3)를 참고하세요

## v2.0b2 (2023-06-03)

`TypeAdapter.validate_python`과 `BaseModel.model_validate`에 런타임 플래그 `from_attributes` 추가.

전체 변경 이력은 [여기](https://github.com/pydantic/pydantic/releases/tag/v2.0b2)를 참고하세요

## v2.0b1 (2023-06-01)

Pydantic V2의 첫 베타 사전 릴리스

전체 변경 이력은 [여기](https://github.com/pydantic/pydantic/releases/tag/v2.0b1)를 참고하세요

## v2.0a4 (2023-05-05)

Pydantic V2의 네 번째 사전 릴리스

전체 변경 이력은 [여기](https://github.com/pydantic/pydantic/releases/tag/v2.0a4)를 참고하세요

## v2.0a3 (2023-04-20)

Pydantic V2의 세 번째 사전 릴리스

전체 변경 이력은 [여기](https://github.com/pydantic/pydantic/releases/tag/v2.0a3)를 참고하세요

## v2.0a2 (2023-04-12)

Pydantic V2의 두 번째 사전 릴리스

전체 변경 이력은 [여기](https://github.com/pydantic/pydantic/releases/tag/v2.0a2)를 참고하세요

## v2.0a1 (2023-04-03)

Pydantic V2의 첫 번째 사전 릴리스!

자세한 내용은 [이 게시물](https://pydantic.dev/articles/pydantic-v2-alpha)을 참고하세요.

## v1.10.24 (2025-09-25)

* Python 3.14를 사용할 때 사용자 경고 추가 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/12263 Pydantic V1은 Python 3.14 이상에서 작동하지 *않습니다*. 사용할 때 실제 오류가 나타나지는 않지만 런타임에 핵심 동작이 조용히 깨지므로, 이제 경고가 발생합니다.
* mypy v1.18의 mypy 플러그인 문제 수정 - [@cdce8p](https://github.com/cdce8p) 님, https://github.com/pydantic/pydantic/pull/12254 이전 v1.10.23 릴리스 이후에 발견된 또 다른 mypy 문제를 수정합니다.

## v1.10.23 (2025-09-13)

* mypy 1.18을 위한 mypy 플러그인 수정 - [@cdce8p](https://github.com/cdce8p) 님, https://github.com/pydantic/pydantic/pull/12207

## v1.10.22 (2025-04-17)

* `typing-extensions`와의 호환성 수정 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/11764

## v1.10.21 (2025-01-10)

* ForwardRef._evaluate 및 Python < 3.12.4와의 호환성 수정 - [@griels](https://github.com/griels) 님, https://github.com/pydantic/pydantic/pull/11232

## v1.10.20 (2025-01-07)

이 릴리스는 Python 3.13을 제대로 지원하며, 이 버전용 (Cython화된) 휠을 배포합니다. 그 결과 Cython이 `0.29.x`에서 `3.0.x`로 업데이트되었습니다.

* CI와 빌드 생태계의 전반적인 유지 관리 - [@Viicos](https://github.com/Viicos) 님, https://github.com/pydantic/pydantic/pull/10847
    * Cython을 `3.0.x`로 업데이트.
    * Python 3.13의 사용 중단 경고를 제대로 처리.
    * 패키징을 `pyproject.toml`로 마이그레이션하고 PEP 517 빌드 옵션 활용.
    * `setup.py`를 직접 호출하는 대신 [`build`](https://pypi.org/project/build/) 사용.
    * 여러 Github Actions 버전 업데이트.
* 문서의 오래된 stpmex 링크 교체 - [@jaredenorris](https://github.com/jaredenorris) 님, https://github.com/pydantic/pydantic/pull/10997

## v1.10.19 (2024-11-06)

* v2 모델이 v1 모델에 중첩되면 경고 추가 - [@sydney-runkle](https://github.com/sydney-runkle) 님, https://github.com/pydantic/pydantic/pull/10432
* V1 `isinstance` 확인의 사용 중단 경고 수정 - [@alicederyn](https://github.com/alicederyn) 님, https://github.com/pydantic/pydantic/pull/10645

## v1.10.18 (2024-08-22)

* V1의 eval type 수정 - [@sydney-runkle](https://github.com/sydney-runkle) 님, https://github.com/pydantic/pydantic/pull/9751
* `utils.py`의 `__all__`에 `to_lower_camel` 추가 ([@sydney-runkle](https://github.com/sydney-runkle)) (직접 커밋)
* mypy 1.11 릴리스를 위한 `mypy` v1 플러그인 수정 - [@flaeppe](https://github.com/flaeppe) 님, https://github.com/pydantic/pydantic/pull/10139
* 판별자에 별칭이 있고 `.schema(by_alias=False)`일 때 사용되는 판별자 키 수정 - [@exs-dwoodward](https://github.com/exs-dwoodward) 님, https://github.com/pydantic/pydantic/pull/10146

## v1.10.17 (2024-06-20)

* 1.10.x에서 Python 3.12 지원을 알림! 2부 - [@vfazio](https://github.com/vfazio) 님, https://github.com/pydantic/pydantic/pull/9644
* python>3.11에서 타이핑과 객체 해석을 수정하기 위해 `v1` 네임스페이스에 모듈을 미러링 - [@exs-dwoodward](https://github.com/exs-dwoodward) 님, https://github.com/pydantic/pydantic/pull/9660
* setup: python_requires의 상한 제거 - [@vfazio](https://github.com/vfazio) 님, https://github.com/pydantic/pydantic/pull/9685

## v1.10.16 (2024-06-11)

* FutureRef._evaluate에서 recursive_guard를 kwarg로 지정 - [@vfazio](https://github.com/vfazio) 님, https://github.com/pydantic/pydantic/pull/9612
* 곧 나올 mypy 릴리스를 위한 mypy v1 플러그인 수정 - @ cdce8p 님, https://github.com/pydantic/pydantic/pull/9586
* v1 네임스페이스에서 모듈/객체를 직접 임포트 - [@exs-dwoodward](https://github.com/exs-dwoodward) 님, https://github.com/pydantic/pydantic/pull/9162

## v1.10.15 (2024-04-03)

* Pydantic v1에 pydantic.v1 네임스페이스 추가 - [@exs-dmiketa](https://github.com/exs-dmiketa) 님, https://github.com/pydantic/pydantic/pull/9042
* V1에서 typing-extensions 버전 완화 - [@SonOfLilit](https://github.com/SonOfLilit) 님, https://github.com/pydantic/pydantic/pull/8819
* mypy를 위한 패치 수정 - [@sydney-runkle](https://github.com/sydney-runkle) 님, https://github.com/pydantic/pydantic/pull/8765

## v1.10.14 (2024-01-19)

* install.md 업데이트 ([@dmontagu](https://github.com/dmontagu), #7690)
* 릴리스 시에만 문서를 배포하도록 ci 수정 ([@sydney-runkle](https://github.com/sydney-runkle), #7740)
* V1의 Ubuntu 관련 수정 ([@sydney-runkle](https://github.com/sydney-runkle), #8540, #8587)
* 복사된 데이터클래스에서 cached_property 처리 수정 ([@rdbisme](https://github.com/rdbisme), #8407)

## v1.10.13 (2023-09-27)

* 수정: `pydantic.validate_email`에 최대 길이 확인 추가, #7673 ([@hramezani](https://github.com/hramezani))
* 문서: v1을 설치하는 pip 명령 수정, #6930 ([@chbndrhnns](https://github.com/chbndrhnns))

## v1.10.12 (2023-07-24)

* `deque` 유효성 검사에서 `maxlen` 프로퍼티가 사라지던 문제 수정. deque 항목에 타입이 지정된 경우에만 발생했습니다. `_validate_sequence_like` 함수를 변경합니다 ([#6581](https://github.com/pydantic/pydantic/pull/6581), [@maciekglowka](https://github.com/maciekglowka))

## v1.10.11 (2023-07-04)

* tools.py에서 create_model을 절대 경로 대신 상대 경로로 임포트 - V2 브랜치로 복사했을 때 V2 코드를 임포트하지 않도록 함 ([#6361](https://github.com/pydantic/pydantic/pull/6361), [@SharathHuddar](https://github.com/SharathHuddar))

## v1.10.10 (2023-06-30)

* 설정 관리에 Pydantic `Json` 필드 지원 추가 ([#6250](https://github.com/pydantic/pydantic/pull/6250), [@hramezani](https://github.com/hramezani))
* 해시할 수 없는 값에 대한 리터럴 유효성 검사기 오류 수정 ([#6188](https://github.com/pydantic/pydantic/pull/6188), [@markus1978](https://github.com/markus1978))
* 제네릭이 전방 참조를 받을 때의 버그 수정 ([#6130](https://github.com/pydantic/pydantic/pull/6130), [@mark-todd](https://github.com/mark-todd))
* CI의 내부 테스트를 위한 FastAPI 설치 방법 업데이트 ([#6117](https://github.com/pydantic/pydantic/pull/6117), [@Kludex](https://github.com/Kludex))

## v1.10.9 (2023-06-07)

* Decimal 유효성 검사에서 끝자리 0이 무시되지 않던 문제 수정 ([#5968](https://github.com/pydantic/pydantic/pull/5968), [@hramezani](https://github.com/hramezani))
* v1.4.0을 위한 mypy 플러그인 수정 ([#5928](https://github.com/pydantic/pydantic/pull/5928), [@cdce8p](https://github.com/cdce8p))
* 미래 및 과거 날짜의 hypothesis 전략 추가 ([#5850](https://github.com/pydantic/pydantic/pull/5850), [@bschoenmaeckers](https://github.com/bschoenmaeckers))
* Pydantic 1.x에서 Cython 3 사용을 권장하지 않음 ([#5845](https://github.com/pydantic/pydantic/pull/5845), [@lig](https://github.com/lig))

## v1.10.8 (2023-05-23)

* `typing-extension==4.6.0`에서 `Literal` 사용의 버그 수정 ([#5826](https://github.com/pydantic/pydantic/pull/5826), [@hramezani](https://github.com/hramezani))
* 판별 유니언을 사용하는 별칭 필드가 데이터에 별칭이 아닌 필드 이름이 있을 때 유효성 검사에 실패하던 (닫힌) 이슈 [#3849](https://github.com/pydantic/pydantic/pull/3849)를 해결 ([#5736](https://github.com/pydantic/pydantic/pull/5736), [@benwah](https://github.com/benwah))
* email-validator 의존성을 >=2.0.0post2로 업데이트 ([#5627](https://github.com/pydantic/pydantic/pull/5627), [@adriangb](https://github.com/adriangb))
* 변경에 맞춰 `AnyClassMethod` 업데이트 ([python/typeshed#9771](https://github.com/python/typeshed/issues/9771), [#5505](https://github.com/pydantic/pydantic/pull/5505), [@ITProKyle](https://github.com/ITProKyle))

## v1.10.7 (2023-03-22)

* `regex`가 있는 `ConstrainedStr`를 dict 키로 사용하는 모델에서 스키마를 만드는 문제 수정 ([#5223](https://github.com/pydantic/pydantic/pull/5223), [@matejetz](https://github.com/matejetz))
* explicit_package_bases=True로 인한 mypy 플러그인 버그 해결 ([#5191](https://github.com/pydantic/pydantic/pull/5191), [@dmontagu](https://github.com/dmontagu))
* 기본값 인수가 없는 Field에 대해 mypy 플러그인에 암묵적 기본값 추가 ([#5190](https://github.com/pydantic/pydantic/pull/5190), [@dmontagu](https://github.com/dmontagu))
* 판별 유니언에서 Literal로 사용된 Enum 값에 대해 생성되는 스키마 수정 ([#5188](https://github.com/pydantic/pydantic/pull/5188), [@javibookline](https://github.com/javibookline))
* 사용자가 자신의 클래스에 `from_orm`을 정의할 때 pydantic mypy 플러그인으로 인한 mypy 실패 수정 ([#5187](https://github.com/pydantic/pydantic/pull/5187), [@dmontagu](https://github.com/dmontagu))
* pydantic 데이터클래스, mypy 버전 `1.1.1`, 자체 mypy 플러그인을 함께 사용할 때의 `InitVar` 사용 수정 ([#5162](https://github.com/pydantic/pydantic/pull/5162), [@cdce8p](https://github.com/cdce8p))

## v1.10.6 (2023-03-08)

* 기본값을 사용하여 식별하고, 시그니처를 확인할 때 `functools.partial`과 `functools.partialmethod`를 풀어내는 방식으로 비표준 콜러블에서 유효성 검사기를 만들 수 있도록 지원하는 로직 구현 ([#5126](https://github.com/pydantic/pydantic/pull/5126), [@JensHeinrich](https://github.com/JensHeinrich))
* v1.1.1을 위한 mypy 플러그인을 수정하고, pydantic 데이터클래스의 `dataclass_transform` 데코레이터 수정 ([#5111](https://github.com/pydantic/pydantic/pull/5111), [@cdce8p](https://github.com/cdce8p))
* 판별자 값을 해시할 수 없을 때 `ConfigError`가 아니라 `ValidationError` 발생 ([#4773](https://github.com/pydantic/pydantic/pull/4773), [@kurtmckee](https://github.com/kurtmckee))

## v1.10.5 (2023-02-15)

* 복잡한 모델 집합을 사용하는 `GenericModel`에서 매개변수화된 기반 클래스의 처리가 깨지던 문제 수정 ([#5052](https://github.com/pydantic/pydantic/pull/5052), [@MarkusSintonen](https://github.com/MarkusSintonen))
* 플러그인 구성이 바뀌면 mypy 캐시 무효화 ([#5007](https://github.com/pydantic/pydantic/pull/5007), [@cdce8p](https://github.com/cdce8p))
* pydantic으로 감싼 데이터클래스 타입을 깊은 복사할 때의 `RecursionError` 수정 ([#4949](https://github.com/pydantic/pydantic/pull/4949), [@mbillingr](https://github.com/mbillingr))
* `X | Y` 유니언 구문이 `GenericModel`을 깨뜨리던 문제 수정 ([#4146](https://github.com/pydantic/pydantic/pull/4146), [@thenx](https://github.com/thenx))
* 커버리지 배지가 이 브랜치/릴리스의 커버리지를 표시하도록 전환 ([#5060](https://github.com/pydantic/pydantic/pull/5060), [@samuelcolvin](https://github.com/samuelcolvin))

## v1.10.4 (2022-12-30)

* 의존성을 `typing-extensions>=4.2.0`으로 변경 ([#4885](https://github.com/pydantic/pydantic/pull/4885), [@samuelcolvin](https://github.com/samuelcolvin))

## v1.10.3 (2022-12-29)

**참고: v1.10.3은 [#4885](https://github.com/pydantic/pydantic/pull/4885) 때문에 PyPI에서 ["yank"](https://pypi.org/help/#yanked)되었으며, 이 문제는 v1.10.4에서 수정되었습니다**

* 사용자 정의 루트 모델의 파싱 수정 ([#4883](https://github.com/pydantic/pydantic/pull/4883), [@gou177](https://github.com/gou177))
* 수정: 동결되거나 비어 있는 데이터클래스에 데이터클래스 프록시 사용 ([#4878](https://github.com/pydantic/pydantic/pull/4878), [@PrettyWood](https://github.com/PrettyWood))
* 모델 인스턴스가 기본값 중 하나인 모델의 `schema`와 `schema_json` 수정 ([#4781](https://github.com/pydantic/pydantic/pull/4781), [@Bobronium](https://github.com/Bobronium))
* 문서 첫 페이지의 후원자에 Jina AI 추가 ([#4767](https://github.com/pydantic/pydantic/pull/4767), [@samuelcolvin](https://github.com/samuelcolvin))
* 수정: `DataclassProxy`에서 대입 지원 ([#4695](https://github.com/pydantic/pydantic/pull/4695), [@PrettyWood](https://github.com/PrettyWood))
* SQLAlchemy 2에서 사용할 수 있도록 `PostgreDsn`의 허용 스킴에 `postgresql+psycopg` 추가 ([#4689](https://github.com/pydantic/pydantic/pull/4689), [@morian](https://github.com/morian))
* dict 스키마가 `patternProperties`와 `additionalProperties`를 모두 가질 수 있도록 허용 ([#4641](https://github.com/pydantic/pydantic/pull/4641), [@jparise](https://github.com/jparise))
* `unique_items`가 있는 선택적 리스트에 None을 전달할 때의 오류 수정 ([#4568](https://github.com/pydantic/pydantic/pull/4568), [@mfulgo](https://github.com/mfulgo))
* `Callable` 매개변수가 있는 `GenericModel`이 `TypeError`를 발생시키던 문제 수정 ([#4551](https://github.com/pydantic/pydantic/pull/4551), [@mfulgo](https://github.com/mfulgo))
* `StrictStr` 타입 어노테이션이 있는 필드의 정규식 수정 ([#4538](https://github.com/pydantic/pydantic/pull/4538), [@sisp](https://github.com/sisp))
* `dataclass_transform`의 키워드 인수 이름을 `field_descriptors`에서 `field_specifiers`로 바로잡음 ([#4500](https://github.com/pydantic/pydantic/pull/4500), [@samuelcolvin](https://github.com/samuelcolvin))
* 수정: 데이터클래스가 상속될 때 `__post_init__`이 여러 번 호출되지 않도록 함 ([#4487](https://github.com/pydantic/pydantic/pull/4487), [@PrettyWood](https://github.com/PrettyWood))
* 바이너리 휠의 크기 축소 ([#2276](https://github.com/pydantic/pydantic/pull/2276), [@samuelcolvin](https://github.com/samuelcolvin))

## v1.10.2 (2022-09-05)

* **변경 되돌림:** 원래 추가되었던 URL 구성 요소의 퍼센트 인코딩을 되돌림 ([#4224](https://github.com/pydantic/pydantic/pull/4224), [#4470](https://github.com/pydantic/pydantic/pull/4470), [@samuelcolvin](https://github.com/samuelcolvin))
* int 필드의 입력으로 긴(길이 > `4_300`) 문자열/바이트를 허용하지 않음. [python/cpython#95778](https://github.com/python/cpython/issues/95778)과 [CVE-2020-10735](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2020-10735) 참고 ([#1477](https://github.com/pydantic/pydantic/pull/1477), [@samuelcolvin](https://github.com/samuelcolvin))
* 수정: 데이터클래스 래퍼가 항상 호출되지는 않던 문제 ([#4477](https://github.com/pydantic/pydantic/pull/4477), [@PrettyWood](https://github.com/PrettyWood))
* Python 3.11에서 `mypy` 구성을 파싱할 때 `tomllib` 사용 ([#4476](https://github.com/pydantic/pydantic/pull/4476), [@hauntsaninja](https://github.com/hauntsaninja))
* `Union` 모델의 인수 순서를 감지하도록 `GenericModel` 캐시를 기본적으로 수정 ([#4474](https://github.com/pydantic/pydantic/pull/4474), [@sveinugu](https://github.com/sveinugu))
* `default_factory`로 `list`와 `dict` 같은 단독 타입을 사용할 때의 mypy 플러그인 수정 ([#4457](https://github.com/pydantic/pydantic/pull/4457), [@samuelcolvin](https://github.com/samuelcolvin))

## v1.10.1 (2022-08-31)

* `pydantic.color.Color` 클래스에 `__hash__` 메서드 추가 ([#4454](https://github.com/pydantic/pydantic/pull/4454), [@czaki](https://github.com/czaki))

## v1.10.0 (2022-08-30)

* 표준 라이브러리의 대응 데코레이터와 실제로 똑같이 동작하도록 *pydantic* `dataclass` 데코레이터 전체를 리팩터링. 따라서 `__eq__`, `__hash__` 등을 유지하며 유효성 검사를 하지 않은 버전과 비교할 수 있게 합니다. 또한 필드에서 `frozen` 데이터클래스를 사용하는 경우와 중첩된 데이터클래스에서 `default_factory`를 사용하는 경우도 수정합니다. `Config.extra` 지원이 추가되었습니다. 마지막으로 이제 `dict`를 통해 구성을 직접 사용자 정의할 수 있습니다, [#2557](https://github.com/pydantic/pydantic/pull/2557) - [@PrettyWood](https://github.com/PrettyWood) 님 <br/><br/> **호환성을 깨는 변경:**
    * `compiled` 불리언(*pydantic*이 cython으로 컴파일되었는지 여부)이 `main.py`에서 `version.py`로 이동했습니다
    * 이제 `Config.extra`가 지원되므로 `dataclass`는 기본적으로 추가 인수를 무시합니다(`BaseModel`과 마찬가지)
* PrivateAttrs에 대한 `BaseModel`의 PEP487 `__set_name__` 프로토콜 수정 ([#4407](https://github.com/pydantic/pydantic/pull/4407), [@tlambert03](https://github.com/tlambert03))
* `Config`의 `parse_env_var`를 통해 환경 변수의 사용자 정의 파싱 허용 ([#4406](https://github.com/pydantic/pydantic/pull/4406), [@acmiyaguchi](https://github.com/acmiyaguchi))
* `master`의 이름을 `main`으로 변경 ([#4405](https://github.com/pydantic/pydantic/pull/4405), [@hramezani](https://github.com/hramezani))
* `Field`에 `max_length`가 있을 때 `StrictStr`가 `ValidationError`를 발생시키지 않던 문제 수정 ([#4388](https://github.com/pydantic/pydantic/pull/4388), [@hramezani](https://github.com/hramezani))
* `SecretStr`와 `SecretBytes`를 해시 가능하게 만듦 ([#4387](https://github.com/pydantic/pydantic/pull/4387), [@chbndrhnns](https://github.com/chbndrhnns))
* `Field`에 `max_length`가 있을 때 `StrictBytes`가 `ValidationError`를 발생시키지 않던 문제 수정 ([#4380](https://github.com/pydantic/pydantic/pull/4380), [@JeanArhancet](https://github.com/JeanArhancet))
* 단독 `type` 지원 추가 ([#4375](https://github.com/pydantic/pydantic/pull/4375), [@hramezani](https://github.com/hramezani))
* PyPI의 3.11용 바이너리를 포함하여 Python 3.11 지원 ([#4374](https://github.com/pydantic/pydantic/pull/4374), [@samuelcolvin](https://github.com/samuelcolvin))
* `re.Pattern` 지원 추가 ([#4366](https://github.com/pydantic/pydantic/pull/4366), [@hramezani](https://github.com/hramezani))
* `__post_init__`이 정의되지 않은 경우 `__post_init_post_parse__`에 키워드 인수가 잘못 전달되던 문제 수정 ([#4361](https://github.com/pydantic/pydantic/pull/4361), [@hramezani](https://github.com/hramezani))
* `ForwardRef`와 `Callable`을 `typing` 대신 `pydantic.typing`에서 암묵적으로 임포트하던 문제를 수정하고 `MappingIntStrAny`도 노출 ([#4358](https://github.com/pydantic/pydantic/pull/4358), [@aminalaee](https://github.com/aminalaee))
* mypy 옵션 `disallow_any_expr`과 함께 사용할 수 있도록 `dataclass` 데코레이터에서 `Any` 타입 제거 ([#4356](https://github.com/pydantic/pydantic/pull/4356), [@DetachHead](https://github.com/DetachHead))
* 저장소를 `pydantic/pydantic`으로 이동 ([#4348](https://github.com/pydantic/pydantic/pull/4348), [@yezz123](https://github.com/yezz123))
* `Extra.forbid`가 있는 데이터클래스를 여러 번 유효성 검사할 때의 "extra fields not permitted" 오류 수정 ([#4343](https://github.com/pydantic/pydantic/pull/4343), [@detachhead](https://github.com/detachhead))
* 문서에 Python 3.9 및 3.10 예제 추가 ([#4339](https://github.com/pydantic/pydantic/pull/4339), [@Bobronium](https://github.com/Bobronium))
* 판별 유니언 모델은 이제 OpenAPI 스키마 정의를 생성할 때 `anyOf` 대신 `oneOf`를 사용 ([#4335](https://github.com/pydantic/pydantic/pull/4335), [@MaxwellPayne](https://github.com/MaxwellPayne))
* 타입 검사기가 `Json` 타입의 내부 타입을 추론할 수 있도록 허용. `Json[list[str]]`은 이제 `list[str]`로 추론되며, 단독 `Json` 대신 `Json[Any]`를 사용해야 합니다. 런타임 동작은 바뀌지 않습니다 ([#4332](https://github.com/pydantic/pydantic/pull/4332), [@Bobronium](https://github.com/Bobronium))
* `bool(alias)` 대신 `alias is not None` 확인을 사용하여 빈 문자열 별칭 허용 ([#4253](https://github.com/pydantic/pydantic/pull/4253), [@sergeytsaplin](https://github.com/sergeytsaplin))
* `Field.outer_type_`의 `ForwardRef` 업데이트 ([#4249](https://github.com/pydantic/pydantic/pull/4249), [@JacobHayes](https://github.com/JacobHayes))
* `__dataclass_transform__` 사용이 `typing_extensions.dataclass_transform`으로 교체되었습니다. 이는 [PEP 681](https://peps.python.org/pep-0681/)에 따라 pydantic 모델을 데이터클래스로 표시하는 권장 방법입니다 ([#4241](https://github.com/pydantic/pydantic/pull/4241), [@multimeric](https://github.com/multimeric))
* 중첩된 `NamedTuple` 필드를 유효성 검사할 때 부모 모델의 `Config` 사용 ([#4219](https://github.com/pydantic/pydantic/pull/4219), [@synek](https://github.com/synek))
* 별칭이 있는 필드에서 작동하도록 `BaseModel.construct` 업데이트 ([#4192](https://github.com/pydantic/pydantic/pull/4192), [@kylebamos](https://github.com/kylebamos))
* `smart_deepcopy`에서 발생하는 특정 오류를 포착하고, 그런 경우 `deepcopy`로 되돌아감 ([#4184](https://github.com/pydantic/pydantic/pull/4184), [@coneybeare](https://github.com/coneybeare))
* `Config.anystr_upper`를 추가하고 constr과 conbytes에 `to_upper` kwarg 추가 ([#4165](https://github.com/pydantic/pydantic/pull/4165), [@satheler](https://github.com/satheler))
* 기본값을 포함하는 `set`과 `frozenset`의 JSON 스키마 수정 ([#4155](https://github.com/pydantic/pydantic/pull/4155), [@aminalaee](https://github.com/aminalaee))
* `@validator`로 데코레이트된 메서드가 classmethod임을 mypy 플러그인이 인식하게 함 ([#4102](https://github.com/pydantic/pydantic/pull/4102), [@DMRobertson](https://github.com/DMRobertson))
* mypy 플러그인의 필수 필드 감지 능력 개선 ([#4086](https://github.com/pydantic/pydantic/pull/4086), [@richardxia](https://github.com/richardxia))
* 스키마에서 `Type[]` 타입 필드 지원 ([#4051](https://github.com/pydantic/pydantic/pull/4051), [@aminalaee](https://github.com/aminalaee))
* `const=True`일 때 JSON 스키마에 `default` 값 추가 ([#4031](https://github.com/pydantic/pydantic/pull/4031), [@aminalaee](https://github.com/aminalaee))
* 시그니처 생성 로직에 예약어 확인 추가 ([#4011](https://github.com/pydantic/pydantic/pull/4011), [@strue36](https://github.com/strue36))
* 복잡한 중첩 필드에서 Json 전략이 실패하던 문제 수정 ([#4005](https://github.com/pydantic/pydantic/pull/4005), [@sergiosim](https://github.com/sergiosim))
* JSON과 호환되는 float 제약 조건 `allow_inf_nan` 추가 ([#3994](https://github.com/pydantic/pydantic/pull/3994), [@tiangolo](https://github.com/tiangolo))
* `env_prefix`가 `env_nested_delimiter`와 공통된 문자를 가질 때의 정의되지 않은 동작 제거 ([#3975](https://github.com/pydantic/pydantic/pull/3975), [@arsenron](https://github.com/arsenron))
* `create_model`로 제네릭 모델 지원 ([#3945](https://github.com/pydantic/pydantic/pull/3945), [@hot123s](https://github.com/hot123s))
* 서브모델이 추가 필드 정보를 덮어쓸 수 있도록 허용 ([#3934](https://github.com/pydantic/pydantic/pull/3934), [@PrettyWood](https://github.com/PrettyWood))
* `BaseModel`에 대한 구조적 패턴 매칭([PEP 636](https://peps.python.org/pep-0636/)) 문서화 및 테스트 ([#3920](https://github.com/pydantic/pydantic/pull/3920), [@irgolic](https://github.com/irgolic))
* 음의 시간차에 대해 python timedelta 객체를 ISO 8601로 잘못 역직렬화하던 문제 수정. 마이너스 기호가 잘못된 위치에 직렬화되었습니다(올바른 "-P1DT23H59M59.888735S" 대신 "P-1DT23H59M59.888735S") ([#3899](https://github.com/pydantic/pydantic/pull/3899), [@07pepa](https://github.com/07pepa))
* 모델 인스턴스를 전달할 때 별칭이 있는 판별 유니언 필드의 유효성 검사 수정 ([#3846](https://github.com/pydantic/pydantic/pull/3846), [@chornsby](https://github.com/chornsby))
* CockroachDB 연결 문자열을 유효성 검사하는 CockroachDsn 타입 추가. 이 타입은 `cockroachdb`, `cockroachdb+psycopg2`, `cockroachdb+asyncpg` 스킴을 지원합니다 ([#3839](https://github.com/pydantic/pydantic/pull/3839), [@blubber](https://github.com/blubber))
* 모델에 이미 있는 `__init__` 메서드를 재정의하지 않도록 MyPy 플러그인 수정 ([#3824](https://github.com/pydantic/pydantic/pull/3824), [@patrick91](https://github.com/patrick91))
* mypy 버전 확인 수정 ([#3783](https://github.com/pydantic/pydantic/pull/3783), [@KotlinIsland](https://github.com/KotlinIsland))
* `BaseModel` 인스턴스의 던더(dunder) 어트리뷰트 덮어쓰기 지원 ([#3777](https://github.com/pydantic/pydantic/pull/3777), [@PrettyWood](https://github.com/PrettyWood))
* `ConstrainedDate`와 `condate` 추가 ([#3740](https://github.com/pydantic/pydantic/pull/3740), [@hottwaj](https://github.com/hottwaj))
* 데이터클래스에서 `kw_only` 지원 ([#3670](https://github.com/pydantic/pydantic/pull/3670), [@detachhead](https://github.com/detachhead))
* `Color` 클래스에 비교 메서드 추가 ([#3646](https://github.com/pydantic/pydantic/pull/3646), [@aminalaee](https://github.com/aminalaee))
* python3.6 지원 중단 및 관련 정리 ([#3605](https://github.com/pydantic/pydantic/pull/3605), [@samuelcolvin](https://github.com/samuelcolvin))
* "파스칼 케이스가 아닌" 카멜 케이스를 위한 새 함수 `to_lower_camel()` 생성 ([#3463](https://github.com/pydantic/pydantic/pull/3463), [@schlerp](https://github.com/schlerp))
* Mypy 플러그인에 `default`와 `default_factory` 인수 확인 추가 ([#3430](https://github.com/pydantic/pydantic/pull/3430), [@klaa97](https://github.com/klaa97))
* `BaseModel`의 `inspect.signature`가 망가지던 문제 수정 ([#3413](https://github.com/pydantic/pydantic/pull/3413), [@fix-inspect-signature](https://github.com/fix-inspect-signature))
* `SecretStr`와 `SecretBytes` 등 현재와 미래의 모든 비밀 필드가 상속할 추상 클래스 `SecretField` 추가 ([#3409](https://github.com/pydantic/pydantic/pull/3409), [@expobrain](https://github.com/expobrain))
* `PostgresDsn`에서 다중 호스트 유효성 검사 지원 ([#3337](https://github.com/pydantic/pydantic/pull/3337), [@rglsk](https://github.com/rglsk))
* 매우 작은 숫자 timedelta 값의 파싱 수정 ([#3315](https://github.com/pydantic/pydantic/pull/3315), [@samuelcolvin](https://github.com/samuelcolvin))
* `config.case_sensitive`를 존중하도록 `SecretsSettingsSource` 업데이트 ([#3273](https://github.com/pydantic/pydantic/pull/3273), [@JeanArhancet](https://github.com/JeanArhancet))
* MongoDB 네트워크 데이터 소스 이름(DSN) 스키마 추가 ([#3229](https://github.com/pydantic/pydantic/pull/3229), [@snosratiershad](https://github.com/snosratiershad))
* 여러 dotenv 파일 지원 추가 ([#3222](https://github.com/pydantic/pydantic/pull/3222), [@rekyungmin](https://github.com/rekyungmin))
* 단일 유효성 검사기에 여러 필드가 잘못 설정된 경우 명시적인 `ConfigError` 발생 ([#3215](https://github.com/pydantic/pydantic/pull/3215), [@SunsetOrange](https://github.com/SunsetOrange))
* 필수 `TypedDicts`를 위해 `Annotated` 안의 `Field`에 줄임표(ellipsis) 허용 ([#3133](https://github.com/pydantic/pydantic/pull/3133), [@ezegomez](https://github.com/ezegomez))
* `int_validator`에서 오버플로 오류 포착 ([#3112](https://github.com/pydantic/pydantic/pull/3112), [@ojii](https://github.com/ojii))
* [Rich](https://github.com/willmcgugan/rich)로 보기 좋게 출력할 수 있도록 `Representation` 클래스에 `__rich_repr__` 메서드 추가 ([#3099](https://github.com/pydantic/pydantic/pull/3099), [@willmcgugan](https://github.com/willmcgugan))
* `AnyUrl`과 하위 타입에 퍼센트 인코딩 추가 ([#3061](https://github.com/pydantic/pydantic/pull/3061), [@FaresAhmedb](https://github.com/FaresAhmedb))
* `validate_arguments` 데코레이터가 이제 `alias`를 지원 ([#3019](https://github.com/pydantic/pydantic/pull/3019), [@MAD-py](https://github.com/MAD-py))
* `AnyUrl`과 IP 주소 필드에서 `__dict__`와 `__weakref__` 어트리뷰트를 피함 ([#2890](https://github.com/pydantic/pydantic/pull/2890), [@nuno-andre](https://github.com/nuno-andre))
* 필드 타입 어노테이션에서 `Final`을 사용하는 기능 추가 ([#2766](https://github.com/pydantic/pydantic/pull/2766), [@uriyyo](https://github.com/uriyyo))
* `dataclass_transform`을 사용할 수 있도록 보장하기 위해 요구 사항을 `typing_extensions>=4.1.0`으로 업데이트 ([#4424](https://github.com/pydantic/pydantic/pull/4424), [@commonism](https://github.com/commonism))
* 주요 후원자에 Explosion과 AWS 추가 ([#4413](https://github.com/pydantic/pydantic/pull/4413), [@samuelcolvin](https://github.com/samuelcolvin))
* 최근 변경 사항을 반영하도록 `copy_on_model_validation` 문서 업데이트 ([#4369](https://github.com/pydantic/pydantic/pull/4369), [@samuelcolvin](https://github.com/samuelcolvin))
* `create_model`에 `__slots__`가 전달되면 런타임 경고를 내고 `__slots__`는 무시됨 ([#4432](https://github.com/pydantic/pydantic/pull/4432), [@samuelcolvin](https://github.com/samuelcolvin))
* mypy 오류를 피하기 위해 `BaseSettings.Config`에 타입 힌트를 추가하고, 문서의 mypy 버전 호환성 안내도 바로잡음 ([#4450](https://github.com/pydantic/pydantic/pull/4450), [@samuelcolvin](https://github.com/samuelcolvin))

## v1.10.0b1 (2022-08-24)

사전 릴리스입니다. 자세한 내용은 [GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v1.10.0b1)를 참고하세요.

## v1.10.0a2 (2022-08-24)

사전 릴리스입니다. 자세한 내용은 [GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v1.10.0a2)를 참고하세요.

## v1.10.0a1 (2022-08-22)

사전 릴리스입니다. 자세한 내용은 [GitHub 릴리스](https://github.com/pydantic/pydantic/releases/tag/v1.10.0a1)를 참고하세요.

## v1.9.2 (2022-08-11)

**호환성을 깨는 변경 되돌림**: *v1.9.1*에서 모델 필드가 기본적으로 깊은 복사되는, 호환성을 깨는 변경이 도입되었습니다. 이 릴리스는 기본 동작을 *v1.9.0* 및 그 이전과 같게 되돌리면서, `copy_on_model_validation = 'deep'`을 통해 깊은 복사 동작도 허용합니다. 자세한 내용은 [#4092](https://github.com/pydantic/pydantic/pull/4092)를 참고하세요.

* 모델 필드의 얕은 복사를 허용. `Config.copy_on_model_validation`은 이제 str이며 각각 복사하지 않음, 깊은 복사, 얕은 복사에 해당하는 `'none'`, `'deep'`, `'shallow'` 중 하나여야 합니다. 기본값은 `'shallow'`입니다 ([#4093](https://github.com/pydantic/pydantic/pull/4093), [@timkpaine](https://github.com/timkpaine))

## v1.9.1 (2022-05-19)

따뜻하게 후원해 주신 pydantic 후원자 여러분께 감사드립니다: [@tiangolo](https://github.com/tiangolo), [@stellargraph](https://github.com/stellargraph), [@JonasKs](https://github.com/JonasKs), [@grillazz](https://github.com/grillazz), [@Mazyod](https://github.com/Mazyod), [@kevinalh](https://github.com/kevinalh), [@chdsbd](https://github.com/chdsbd), [@povilasb](https://github.com/povilasb), [@povilasb](https://github.com/povilasb), [@jina-ai](https://github.com/jina-ai), [@mainframeindustries](https://github.com/mainframeindustries), [@robusta-dev](https://github.com/robusta-dev), [@SendCloud](https://github.com/SendCloud), [@rszamszur](https://github.com/rszamszur), [@jodal](https://github.com/jodal), [@hardbyte](https://github.com/hardbyte), [@corleyma](https://github.com/corleyma), [@daddycocoaman](https://github.com/daddycocoaman), [@Rehket](https://github.com/Rehket), [@jokull](https://github.com/jokull), [@reillysiemens](https://github.com/reillysiemens), [@westonsteimel](https://github.com/westonsteimel), [@primer-io](https://github.com/primer-io), [@koxudaxi](https://github.com/koxudaxi), [@browniebroke](https://github.com/browniebroke), [@stradivari96](https://github.com/stradivari96), [@adriangb](https://github.com/adriangb), [@kamalgill](https://github.com/kamalgill), [@jqueguiner](https://github.com/jqueguiner), [@dev-zero](https://github.com/dev-zero), [@datarootsio](https://github.com/datarootsio), [@RedCarpetUp](https://github.com/RedCarpetUp).

* 메모리 사용량이 무한히 늘어나는 것을 피하기 위해 `generics._generic_types_cache`와 `generics._assigned_parameters`의 크기 제한 ([#4083](https://github.com/pydantic/pydantic/pull/4083), [@samuelcolvin](https://github.com/samuelcolvin))
* pydantic을 사용하는 Jupyter 프로젝트로 Jupyverse와 FPS 추가 ([#4082](https://github.com/pydantic/pydantic/pull/4082), [@davidbrochart](https://github.com/davidbrochart))
* 타입이 모델이 아닐 때 pydantic 모델의 `__isinstancecheck__` 속도 향상. 메모리 "누수"도 피할 수 있습니다 ([#4081](https://github.com/pydantic/pydantic/pull/4081), [@samuelcolvin](https://github.com/samuelcolvin))
* PEP 593 타입 별칭에 문제를 일으키던 `FieldInfo`의 제자리 수정 문제 수정 ([#4067](https://github.com/pydantic/pydantic/pull/4067), [@adriangb](https://github.com/adriangb))
* `pydantic.dataclasses.dataclass`를 사용할 때 `__dataclass_transform__`을 통한 VS Code 자동 완성 지원 추가 ([#4006](https://github.com/pydantic/pydantic/pull/4006), [@giuliano-oliveira](https://github.com/giuliano-oliveira))
* 코드베이스와 문서에서 벤치마크 제거 ([#3973](https://github.com/pydantic/pydantic/pull/3973), [@samuelcolvin](https://github.com/samuelcolvin))
* CI에서 pyright로 타입 검사, vscode/pylance/pyright에 관한 문서 개선 ([#3972](https://github.com/pydantic/pydantic/pull/3972), [@samuelcolvin](https://github.com/samuelcolvin))
* 중첩된 Python 데이터클래스 스키마의 회귀 수정 ([#3819](https://github.com/pydantic/pydantic/pull/3819), [@himbeles](https://github.com/himbeles))
* Settings 소스의 지연 평가에 관한 문서 업데이트 ([#3806](https://github.com/pydantic/pydantic/pull/3806), [@garyd203](https://github.com/garyd203))
* bytes의 서브클래스가 bytes로 변환되는 것을 방지 ([#3706](https://github.com/pydantic/pydantic/pull/3706), [@samuelcolvin](https://github.com/samuelcolvin))
* PEP585 및 PEP604 타입 힌트를 사용할 때의 "error checking inheritance of" 수정 ([#3681](https://github.com/pydantic/pydantic/pull/3681), [@aleksul](https://github.com/aleksul))
* 모델에서 자기 참조 `ClassVar` 허용 ([#3679](https://github.com/pydantic/pydantic/pull/3679), [@samuelcolvin](https://github.com/samuelcolvin))
* **호환성을 깨는 변경, [#4106](https://github.com/pydantic/pydantic/pull/4106) 참고**: 자기 참조 데이터클래스의 문제 수정 ([#3675](https://github.com/pydantic/pydantic/pull/3675), [@uriyyo](https://github.com/uriyyo))
* 렌더링된 URL에 비표준 포트 번호 포함 ([#3652](https://github.com/pydantic/pydantic/pull/3652), [@dolfinus](https://github.com/dolfinus))
* `Config.copy_on_model_validation`은 얕은 복사가 아니라 깊은 복사를 수행 ([#3641](https://github.com/pydantic/pydantic/pull/3641), [@PrettyWood](https://github.com/PrettyWood))
* 수정: 판별 유니언이 단일 항목을 지원하지 않음을 명확히 함 ([#3636](https://github.com/pydantic/pydantic/pull/3636), [@tommilligan](https://github.com/tommilligan))
* `setup.py`에 `read_text(encoding='utf-8')` 추가 ([#3625](https://github.com/pydantic/pydantic/pull/3625), [@hswong3i](https://github.com/hswong3i))
* 리스트 안의 판별 유니언에 대한 JSON 스키마 생성 수정 ([#3608](https://github.com/pydantic/pydantic/pull/3608), [@samuelcolvin](https://github.com/samuelcolvin))

## v1.9.0 (2021-12-31)

따뜻하게 후원해 주신 pydantic 후원자 여러분께 감사드립니다: [@sthagen](https://github.com/sthagen), [@timdrijvers](https://github.com/timdrijvers), [@toinbis](https://github.com/toinbis), [@koxudaxi](https://github.com/koxudaxi), [@ginomempin](https://github.com/ginomempin), [@primer-io](https://github.com/primer-io), [@and-semakin](https://github.com/and-semakin), [@westonsteimel](https://github.com/westonsteimel), [@reillysiemens](https://github.com/reillysiemens), [@es3n1n](https://github.com/es3n1n), [@jokull](https://github.com/jokull), [@JonasKs](https://github.com/JonasKs), [@Rehket](https://github.com/Rehket), [@corleyma](https://github.com/corleyma), [@daddycocoaman](https://github.com/daddycocoaman), [@hardbyte](https://github.com/hardbyte), [@datarootsio](https://github.com/datarootsio), [@jodal](https://github.com/jodal), [@aminalaee](https://github.com/aminalaee), [@rafsaf](https://github.com/rafsaf), [@jqueguiner](https://github.com/jqueguiner), [@chdsbd](https://github.com/chdsbd), [@kevinalh](https://github.com/kevinalh), [@Mazyod](https://github.com/Mazyod), [@grillazz](https://github.com/grillazz), [@JonasKs](https://github.com/JonasKs), [@simw](https://github.com/simw), [@leynier](https://github.com/leynier), [@xfenix](https://github.com/xfenix).

### 주요 내용

* Python 3.10 지원 추가 ([#2885](https://github.com/pydantic/pydantic/pull/2885), [@PrettyWood](https://github.com/PrettyWood))
* [판별 유니언](https://pydantic.dev/docs/validation/1.10/usage/types/#discriminated-unions-aka-tagged-unions) ([#619](https://github.com/pydantic/pydantic/pull/619), [@PrettyWood](https://github.com/PrettyWood))
* [더 나은 유니언 로직을 위한 `Config.smart_union`](https://pydantic.dev/docs/validation/1.10/usage/model_config/#smart-union) ([#2092](https://github.com/pydantic/pydantic/pull/2092), [@PrettyWood](https://github.com/PrettyWood))
* Macos M1 CPU용 바이너리 ([#3498](https://github.com/pydantic/pydantic/pull/3498), [@samuelcolvin](https://github.com/samuelcolvin))
* [중첩된 환경 변수](https://pydantic.dev/docs/validation/1.10/usage/settings/#parsing-environment-variable-values)를 통해 복합 타입을 설정할 수 있음(예: `foo___bar`) ([#3159](https://github.com/pydantic/pydantic/pull/3159), [@Air-Mark](https://github.com/Air-Mark))
* *pydantic* 문서에 다크 모드 추가 ([#2913](https://github.com/pydantic/pydantic/pull/2913), [@gbdlin](https://github.com/gbdlin))
* `__dataclass_transform__`을 통한 VS Code 자동 완성 지원 추가 ([#2721](https://github.com/pydantic/pydantic/pull/2721), [@tiangolo](https://github.com/tiangolo))
* 모델 구성을 사용하여 설정할 수 있도록 필드 매개변수로 "exclude" 추가 ([#660](https://github.com/pydantic/pydantic/pull/660), [@daviskirk](https://github.com/daviskirk))

### v1.9.0 (2021-12-31) 변경 사항

* 문자열로 정의된 타입의 이름 충돌을 막기 위해 `Config.json_encodes`에 `update_forward_refs` 적용 ([#3583](https://github.com/pydantic/pydantic/pull/3583), [@samuelcolvin](https://github.com/samuelcolvin))
* mypy 버전 `0.910`, `0.920`, `0.921`, `0.930`을 지원하도록 pydantic의 mypy 플러그인 확장 ([#3573](https://github.com/pydantic/pydantic/pull/3573), [#3594](https://github.com/pydantic/pydantic/pull/3594), [@PrettyWood](https://github.com/PrettyWood), [@christianbundy](https://github.com/christianbundy), [@samuelcolvin](https://github.com/samuelcolvin))

### v1.9.0a2 (2021-12-24) 변경 사항

* 판별 유니언이 있는 제네릭 모델 지원 ([#3551](https://github.com/pydantic/pydantic/pull/3551), [@PrettyWood](https://github.com/PrettyWood))
* 기본적으로 `json()`의 이전 동작 유지 ([#3542](https://github.com/pydantic/pydantic/pull/3542), [@PrettyWood](https://github.com/PrettyWood))
* `BaseModel`에서 타이핑 전용 `__root__` 어트리뷰트 제거 ([#3540](https://github.com/pydantic/pydantic/pull/3540), [@layday](https://github.com/layday))
* Python 3.10 휠 빌드 ([#3539](https://github.com/pydantic/pydantic/pull/3539), [@mbachry](https://github.com/mbachry))
* 모델 `__repr__`에서 `extra` 필드의 표시 수정 ([#3234](https://github.com/pydantic/pydantic/pull/3234), [@cocolman](https://github.com/cocolman))
* `Config.copy_on_model_validation`을 통해 복사된 모델이 항상 모든 필드를 가짐 ([#3201](https://github.com/pydantic/pydantic/pull/3201), [@PrettyWood](https://github.com/PrettyWood))
* 중첩된 딕셔너리로부터 중첩된 ORM ([#3182](https://github.com/pydantic/pydantic/pull/3182), [@PrettyWood](https://github.com/PrettyWood))
* 판별 유니언 절로 가는 링크 수정 ([@PrettyWood](https://github.com/PrettyWood))

### v1.9.0a1 (2021-12-18) 변경 사항

* 편집기와 도구의 지원을 개선하기 위해 `condecimal()` 사용에 더해 `Field()`에서도 `Decimal` 전용 유효성 검사 구성 지원 추가 ([#3507](https://github.com/pydantic/pydantic/pull/3507), [@tiangolo](https://github.com/tiangolo))
* M1 CPU를 사용하는 MacOS에 적합한 `arm64` 바이너리를 PyPI에 추가 ([#3498](https://github.com/pydantic/pydantic/pull/3498), [@samuelcolvin](https://github.com/samuelcolvin))
* `Any`나 `object`를 포함하는 `Union` 타입을 사용할 때 `None`이 유효하지 않은 것으로 간주되던 문제 수정 ([#3444](https://github.com/pydantic/pydantic/pull/3444), [@tharradine](https://github.com/tharradine))
* 필드 스키마를 생성할 때 `__modify_schema__()`에 (`pydantic.fields.ModelField` 타입의) 선택적 `field` 인수가 있으면 전달 ([#3434](https://github.com/pydantic/pydantic/pull/3434), [@jasujm](https://github.com/jasujm))
* pydantic이 `typing.ClassVar` 문자열 타입 어노테이션을 파싱하지 못하던 문제 수정 ([#3401](https://github.com/pydantic/pydantic/pull/3401), [@uriyyo](https://github.com/uriyyo))
* `typing_extensions.TypedDict`의 대안으로 Python >= 3.9.2 언급 ([#3374](https://github.com/pydantic/pydantic/pull/3374), [@BvB93](https://github.com/BvB93))
* 유효성 검사기가 하는 일을 더 정확히 나타내도록 [사용자 정의 오류 예제](https://pydantic.dev/docs/validation/1.10/usage/models/#custom-errors)의 유효성 검사기 메서드 이름을 `name_must_contain_space`에서 `value_must_equal_bar`로 변경 ([#3327](https://github.com/pydantic/pydantic/pull/3327), [@michaelrios28](https://github.com/michaelrios28))
* `AmqpDsn` 클래스 추가 ([#3254](https://github.com/pydantic/pydantic/pull/3254), [@kludex](https://github.com/kludex))
* 생성된 JSON 스키마에서 기본값으로 항상 `Enum` 값 사용 ([#3190](https://github.com/pydantic/pydantic/pull/3190), [@joaommartins](https://github.com/joaommartins))
* Mypy 0.920 지원 추가 ([#3175](https://github.com/pydantic/pydantic/pull/3175), [@christianbundy](https://github.com/christianbundy))
* `validate_arguments`가 이제 `extra` 사용자 정의를 지원(이전에는 항상 `Extra.forbid`) ([#3161](https://github.com/pydantic/pydantic/pull/3161), [@PrettyWood](https://github.com/PrettyWood))
* 중첩된 환경 변수로 복합 타입을 설정할 수 있음 ([#3159](https://github.com/pydantic/pydantic/pull/3159), [@Air-Mark](https://github.com/Air-Mark))
* 타입이 지정되지 않은 비공개 변수를 무시하도록 `pydantic.utils.is_valid_field`를 기준으로 필드를 수집하게 mypy 플러그인 수정 ([#3146](https://github.com/pydantic/pydantic/pull/3146), [@hi-ogawa](https://github.com/hi-ogawa))
* `Config.validate_all`을 사용할 때의 `validate_arguments` 문제 수정 ([#3135](https://github.com/pydantic/pydantic/pull/3135), [@PrettyWood](https://github.com/PrettyWood))
* dict 서브클래스를 필드 타입으로 사용할 때 dict 강제 변환을 피함 ([#3122](https://github.com/pydantic/pydantic/pull/3122), [@PrettyWood](https://github.com/PrettyWood))
* `object` 타입 지원 추가 ([#3062](https://github.com/pydantic/pydantic/pull/3062), [@PrettyWood](https://github.com/PrettyWood))
* 부모 클래스의 `_special` 프로퍼티를 유지하도록 pydantic 데이터클래스 업데이트 ([#3043](https://github.com/pydantic/pydantic/pull/3043), [@zulrang](https://github.com/zulrang))
* 오류 객체를 위한 `TypedDict` 클래스 추가 ([#3038](https://github.com/pydantic/pydantic/pull/3038), [@matthewhughes934](https://github.com/matthewhughes934))
* 어노테이션의 서브클래스를 기본값으로 사용하는 지원 수정 ([#3018](https://github.com/pydantic/pydantic/pull/3018), [@JacobHayes](https://github.com/JacobHayes))
* `create_model_from_typeddict`를 mypy에 맞게 만듦 ([#3008](https://github.com/pydantic/pydantic/pull/3008), [@PrettyWood](https://github.com/PrettyWood))
* `PrivateAttr`를 사용할 때 다중 상속이 작동하도록 함 ([#2989](https://github.com/pydantic/pydantic/pull/2989), [@hmvp](https://github.com/hmvp))
* 복합 하위 필드가 있는 `Union` 타입의 환경 변수를 JSON으로 파싱 ([#2936](https://github.com/pydantic/pydantic/pull/2936), [@cbartz](https://github.com/cbartz))
* enum이 `str`을 상속한 경우 `StrictStr`가 `Enum` 값을 허용하지 않도록 함 ([#2929](https://github.com/pydantic/pydantic/pull/2929), [@samuelcolvin](https://github.com/samuelcolvin))
* 환경 변수에서 가져올 때와 마찬가지로, 비밀 파일에서 가져와 복합 타입 필드에 할당하는 값도 `SecretsSettingsSource`가 파싱하도록 함 ([#2917](https://github.com/pydantic/pydantic/pull/2917), [@davidmreed](https://github.com/davidmreed))
* *pydantic* 문서에 다크 모드 추가 ([#2913](https://github.com/pydantic/pydantic/pull/2913), [@gbdlin](https://github.com/gbdlin))
* `mypy`의 변경에 맞춰 `pydantic-mypy` 플러그인을 `pyproject.toml` 구성과 호환되게 만듦. 자세한 내용은 [문서](https://pydantic.dev/docs/validation/1.10/extras/mypy_plugin/)를 참고하세요 ([#2908](https://github.com/pydantic/pydantic/pull/2908), [@jrwalk](https://github.com/jrwalk))
* Python 3.10 지원 추가 ([#2885](https://github.com/pydantic/pydantic/pull/2885), [@PrettyWood](https://github.com/PrettyWood))
* `Json[T]`가 있는 제네릭 모델을 올바르게 파싱 ([#2860](https://github.com/pydantic/pydantic/pull/2860), [@geekingfrog](https://github.com/geekingfrog))
* 문서 빌드에 사용할 Python 버전에 관한 기여 문서 업데이트 ([#2856](https://github.com/pydantic/pydantic/pull/2856), [@paxcodes](https://github.com/paxcodes))
* *pydantic*은 주로 파싱 라이브러리이지만 사용자 정의 유효성 검사와 엄격한 타입 검사도 지원한다는 점에 관한 문서를 명확히 함 ([#2855](https://github.com/pydantic/pydantic/pull/2855), [@paxcodes](https://github.com/paxcodes))
* `Deque` 필드의 스키마 생성 수정 ([#2810](https://github.com/pydantic/pydantic/pull/2810), [@sergejkozin](https://github.com/sergejkozin))
* 제약 조건과 `Literal`을 섞을 때의 경계 사례 수정 ([#2794](https://github.com/pydantic/pydantic/pull/2794), [@PrettyWood](https://github.com/PrettyWood))
* `NamedTuple`과 `TypedDict`가 Pydantic 모델 안에서 필드 타입으로 직접 사용될 때의 지연된 어노테이션 해석 수정 ([#2760](https://github.com/pydantic/pydantic/pull/2760), [@jameysharp](https://github.com/jameysharp))
* `BaseSettings` 파생 클래스에서 `construct` 메서드 호출 시 `mypy` 플러그인이 실패하던 버그 수정 ([#2753](https://github.com/pydantic/pydantic/pull/2753), [@uriyyo](https://github.com/uriyyo))
* `pydantic.create_model` 함수에 함수 오버로딩 추가 ([#2748](https://github.com/pydantic/pydantic/pull/2748), [@uriyyo](https://github.com/uriyyo))
* self 필드 선언의 mypy 플러그인 문제 수정 ([#2743](https://github.com/pydantic/pydantic/pull/2743), [@uriyyo](https://github.com/uriyyo))
* "The fields which were supplied when user was initialised:" 줄 끝의 콜론은 뒤따르는 코드가 관련 있다는 인상을 줍니다. 마침표로 변경했습니다 ([#2733](https://github.com/pydantic/pydantic/pull/2733), [@krisaoe](https://github.com/krisaoe))
* 전역 변수 이름을 가리지 않도록 변수 `schema`의 이름을 `schema_`로 변경 ([#2724](https://github.com/pydantic/pydantic/pull/2724), [@shahriyarr](https://github.com/shahriyarr))
* `__dataclass_transform__`을 통한 VS Code 자동 완성 지원 추가 ([#2721](https://github.com/pydantic/pydantic/pull/2721), [@tiangolo](https://github.com/tiangolo))
* `BaseConfig`에 누락된 타입 어노테이션을 추가하고 `max_length = 0` 처리 ([#2719](https://github.com/pydantic/pydantic/pull/2719), [@PrettyWood](https://github.com/PrettyWood))
* dict를 사용한 재귀적 ORM 모드 파싱을 허용하도록 `orm_mode` 확인 변경 ([#2718](https://github.com/pydantic/pydantic/pull/2718), [@nuno-andre](https://github.com/nuno-andre))
* Michael Kennedy와 Samuel Colvin이 Pydantic에 대해 이야기하는 *Talk Python To Me* 팟캐스트 313화를 문서에 추가 ([#2712](https://github.com/pydantic/pydantic/pull/2712), [@RatulMaharaj](https://github.com/RatulMaharaj))
* 필드가 `NamedTuple` 타입이고 기본값이 있을 때의 JSON 스키마 생성 수정 ([#2707](https://github.com/pydantic/pydantic/pull/2707), [@PrettyWood](https://github.com/PrettyWood))
* `Enum` 필드가 이제 스키마 생성에서 추가 kwargs를 제대로 지원 ([#2697](https://github.com/pydantic/pydantic/pull/2697), [@sammchardy](https://github.com/sammchardy))
* **호환성을 깨는 변경, [#3780](https://github.com/pydantic/pydantic/pull/3780) 참고**: 참조된 pydantic 모델의 직렬화를 가능하게 함 ([#2650](https://github.com/pydantic/pydantic/pull/2650), [@PrettyWood](https://github.com/PrettyWood))
* `ConstrainedList`에 `uniqueItems` 옵션 추가 ([#2618](https://github.com/pydantic/pydantic/pull/2618), [@nuno-andre](https://github.com/nuno-andre))
* 모델 생성 시 전방 참조를 자동으로 평가하려 시도 ([#2588](https://github.com/pydantic/pydantic/pull/2588), [@uriyyo](https://github.com/uriyyo))
* 문서 미리보기와 커버리지 표시에 [smokeshow](https://smokeshow.helpmanual.io/)를 사용하도록 전환 ([#2580](https://github.com/pydantic/pydantic/pull/2580), [@samuelcolvin](https://github.com/samuelcolvin))
* pydantic 모듈에 `__version__` 어트리뷰트 추가 ([#2572](https://github.com/pydantic/pydantic/pull/2572), [@paxcodes](https://github.com/paxcodes))
* `PostgresDsn`에 `postgresql+asyncpg`, `postgresql+pg8000`, `postgresql+psycopg2`, `postgresql+psycopg2cffi`, `postgresql+py-postgresql`, `postgresql+pygresql` 스킴 추가 ([#2567](https://github.com/pydantic/pydantic/pull/2567), [@postgres-asyncpg](https://github.com/postgres-asyncpg))
* `decimal_places` 인수가 지정된 경우 Hypothesis 플러그인이 제약 조건이 있는 decimal을 생성할 수 있게 함 ([#2524](https://github.com/pydantic/pydantic/pull/2524), [@cwe5590](https://github.com/cwe5590))
* Python 3.9에서 `collections.abc.Callable`을 타입으로 사용할 수 있도록 허용 ([#2519](https://github.com/pydantic/pydantic/pull/2519), [@daviskirk](https://github.com/daviskirk))
* pip install을 사용할 때 pydantic을 직접 컴파일하는 방법에 관한 문서 업데이트, 컴파일 시 사용자 정의 CFLAGS를 허용하도록 `setup.py`를 소폭 변경 ([#2517](https://github.com/pydantic/pydantic/pull/2517), [@peterroelants](https://github.com/peterroelants))
* `Config.validate_all`이 설정되어 있어도 한 번만 실행되도록 `default_factory`의 부수 효과 제거 ([#2515](https://github.com/pydantic/pydantic/pull/2515), [@PrettyWood](https://github.com/PrettyWood))
* `AnyUrl` 호스트의 ip 정규식에 전방 탐색 추가. IP처럼 보이는 DNS 레이블이 있는 url도 완전히 유효한 호스트 이름이므로 유효성 검사를 통과하게 됩니다 ([#2512](https://github.com/pydantic/pydantic/pull/2512), [@sbv-csis](https://github.com/sbv-csis))
* 고정 길이 튜플에 대해 생성된 JSON 스키마에 `minItems`와 `maxItems` 설정 ([#2497](https://github.com/pydantic/pydantic/pull/2497), [@PrettyWood](https://github.com/PrettyWood))
* `conbytes`에 `strict` 인수 추가 ([#2489](https://github.com/pydantic/pydantic/pull/2489), [@koxudaxi](https://github.com/koxudaxi))
* 제네릭 모델에서 사용자 정의 제네릭 필드 타입 지원 ([#2465](https://github.com/pydantic/pydantic/pull/2465), [@daviskirk](https://github.com/daviskirk))
* 문서에 `GetterDict`의 서브클래스화 예제와 짧은 설명 추가 ([#2463](https://github.com/pydantic/pydantic/pull/2463), [@nuno-andre](https://github.com/nuno-andre))
* `KafkaDsn` 타입 추가, `HttpUrl`은 이제 기본 포트로 http에 80, https에 443을 가짐 ([#2447](https://github.com/pydantic/pydantic/pull/2447), [@MihanixA](https://github.com/MihanixA))
* `PastDate`와 `FutureDate` 타입 추가 ([#2425](https://github.com/pydantic/pydantic/pull/2425), [@Kludex](https://github.com/Kludex))
* 하위 타입이 있는 `Generic` 필드의 스키마 생성 지원 ([#2375](https://github.com/pydantic/pydantic/pull/2375), [@maximberg](https://github.com/maximberg))
* 수정(encoder): `NameEmail`을 str로 직렬화 ([#2341](https://github.com/pydantic/pydantic/pull/2341), [@alecgerona](https://github.com/alecgerona))
* 가능하면 `Union`에서 강제 변환을 막는 `Config.smart_union` 추가. 자세한 내용은 [문서](https://pydantic.dev/docs/validation/1.10/usage/model_config/#smart-union)를 참고하세요 ([#2092](https://github.com/pydantic/pydantic/pull/2092), [@PrettyWood](https://github.com/PrettyWood))
* 모델 필드 타입으로 `typing.Counter`를 사용하는 기능 추가 ([#2060](https://github.com/pydantic/pydantic/pull/2060), [@uriyyo](https://github.com/uriyyo))
* `A <: B => A[int] <: B[int]`가 되도록, 새 매개변수화된 클래스를 만들 때 매개변수화된 서브클래스를 `__bases__`에 추가 ([#2007](https://github.com/pydantic/pydantic/pull/2007), [@diabolo-dan](https://github.com/diabolo-dan))
* [RFC 8089](https://tools.ietf.org/html/rfc8089#section-2)를 준수하는 URL을 허용하는 `FileUrl` 타입 생성. `host_required` 매개변수를 추가하며, 기본값은 `True`(`AnyUrl`과 서브클래스)이고 `RedisDsn`과 `FileUrl`에서는 `False`입니다 ([#1983](https://github.com/pydantic/pydantic/pull/1983), [@vgerak](https://github.com/vgerak))
* `conset()` 및 `conlist()`와 유사한 `confrozenset()` 추가 ([#1897](https://github.com/pydantic/pydantic/pull/1897), [@PrettyWood](https://github.com/PrettyWood))
* 재정의된 경우 부모 클래스의 `root_validator`를 더 이상 호출하지 않음 ([#1895](https://github.com/pydantic/pydantic/pull/1895), [@PrettyWood](https://github.com/PrettyWood))
* `BaseModel`의 기본 표현에서 필드를 숨길 수 있도록 `Field`에 `repr`(기본값 `True`) 매개변수 추가 ([#1831](https://github.com/pydantic/pydantic/pull/1831), [@fnep](https://github.com/fnep))
* URL의 빈 쿼리/프래그먼트 부분 허용 ([#1807](https://github.com/pydantic/pydantic/pull/1807), [@xavier](https://github.com/xavier))

## v1.8.2 (2021-05-11)

!!! warning v1.8.2에서 "보통(moderate)" 수준의 보안 취약점이 수정되었습니다. **가능한 한 빨리** 업그레이드하세요. 보안 권고 [CVE-2021-29510](https://github.com/pydantic/pydantic/security/advisories/GHSA-5jqp-qgf6-3pvh)을 참고하세요

* **보안 수정:** `'infinity'`나 `float('inf')`(또는 그 음수 값)를 전달해도 무한 루프가 발생하지 않도록 `date`와 `datetime` 파싱 수정. 보안 권고 [CVE-2021-29510](https://github.com/pydantic/pydantic/security/advisories/GHSA-5jqp-qgf6-3pvh) 참고
* 유효한 이름을 생성하여 Enum의 스키마 생성 수정 ([#2575](https://github.com/pydantic/pydantic/pull/2575), [@PrettyWood](https://github.com/PrettyWood))
* enum 멤버의 `Literal`이 있는 JSON 스키마 생성 수정 ([#2536](https://github.com/pydantic/pydantic/pull/2536), [@PrettyWood](https://github.com/PrettyWood))
* 클래스 생성 시 키워드 인수로 전달되는 구성 선언의 버그 수정 ([#2532](https://github.com/pydantic/pydantic/pull/2532), [@uriyyo](https://github.com/uriyyo))
* 클래스 kwargs에 `json_encoders` 전달 허용 ([#2521](https://github.com/pydantic/pydantic/pull/2521), [@layday](https://github.com/layday))
* 사용자 정의 `__eq__`가 있는 임의의 타입 지원 ([#2483](https://github.com/pydantic/pydantic/pull/2483), [@PrettyWood](https://github.com/PrettyWood))
* Python 3.9에서 `validate_arguments`와 제네릭 모델의 `Annotated` 지원 ([#2483](https://github.com/pydantic/pydantic/pull/2483), [@PrettyWood](https://github.com/PrettyWood))

## v1.8.1 (2021-03-03)

`v1.8`의 회귀와 새 기능에 대한 버그 수정

* `Config.field`의 요소가 `Field`의 요소를 업데이트할 수 있도록 허용 ([#2461](https://github.com/pydantic/pydantic/pull/2461), [@samuelcolvin](https://github.com/samuelcolvin))
* `BaseModel` 필드와 사용자 정의 루트 타입이 있을 때의 유효성 검사 수정 ([#2449](https://github.com/pydantic/pydantic/pull/2449), [@PrettyWood](https://github.com/PrettyWood))
* `Pattern` 인코더를 `fastapi`에 노출 ([#2444](https://github.com/pydantic/pydantic/pull/2444), [@PrettyWood](https://github.com/PrettyWood))
* `multiple_of` 인수가 지정된 경우 Hypothesis 플러그인이 제약 조건이 있는 float를 생성할 수 있게 함 ([#2442](https://github.com/pydantic/pydantic/pull/2442), [@tobi-lipede-oodle](https://github.com/tobi-lipede-oodle))
* 제네릭 모델에서 `Enum`이나 `Literal` 같은 일부 타입을 사용할 때의 `RecursionError`를 피함 ([#2436](https://github.com/pydantic/pydantic/pull/2436), [@PrettyWood](https://github.com/PrettyWood))
* 모델의 서브클래스에 선언된 `__hash__`를 덮어쓰지 않음 ([#2422](https://github.com/pydantic/pydantic/pull/2422), [@PrettyWood](https://github.com/PrettyWood))
* `Path` 및 `UUID` 관련 사용자 정의 타입에 대한 `mypy` 불평 수정 ([#2418](https://github.com/pydantic/pydantic/pull/2418), [@PrettyWood](https://github.com/PrettyWood))
* 복합 타입의 가변 길이 튜플을 제대로 지원 ([#2416](https://github.com/pydantic/pydantic/pull/2416), [@PrettyWood](https://github.com/PrettyWood))

## v1.8 (2021-02-26)

따뜻하게 후원해 주신 pydantic 후원자 여러분께 감사드립니다: [@jorgecarleitao](https://github.com/jorgecarleitao), [@BCarley](https://github.com/BCarley), [@chdsbd](https://github.com/chdsbd), [@tiangolo](https://github.com/tiangolo), [@matin](https://github.com/matin), [@linusg](https://github.com/linusg), [@kevinalh](https://github.com/kevinalh), [@koxudaxi](https://github.com/koxudaxi), [@timdrijvers](https://github.com/timdrijvers), [@mkeen](https://github.com/mkeen), [@meadsteve](https://github.com/meadsteve), [@ginomempin](https://github.com/ginomempin), [@primer-io](https://github.com/primer-io), [@and-semakin](https://github.com/and-semakin), [@tomthorogood](https://github.com/tomthorogood), [@AjitZK](https://github.com/AjitZK), [@westonsteimel](https://github.com/westonsteimel), [@Mazyod](https://github.com/Mazyod), [@christippett](https://github.com/christippett), [@CarlosDomingues](https://github.com/CarlosDomingues), [@Kludex](https://github.com/Kludex), [@r-m-n](https://github.com/r-m-n).

### 주요 내용

* 테스트를 위한 [Hypothesis 플러그인](https://pydantic.dev/docs/validation/1.10/extras/hypothesis_plugin/) ([#2097](https://github.com/pydantic/pydantic/pull/2097), [@Zac-HD](https://github.com/Zac-HD))
* [`NamedTuple`과 `TypedDict`](https://pydantic.dev/docs/validation/1.10/usage/types/#annotated-types) 지원 ([#2216](https://github.com/pydantic/pydantic/pull/2216), [@PrettyWood](https://github.com/PrettyWood))
* [모델 필드의 `Annotated` 힌트](https://pydantic.dev/docs/validation/1.10/usage/schema/#typingannotated-fields) 지원 ([#2147](https://github.com/pydantic/pydantic/pull/2147), [@JacobHayes](https://github.com/JacobHayes))
* 모델을 해시할 수 있게 하는 [`Config`의 `frozen` 매개변수](https://pydantic.dev/docs/validation/1.10/usage/model_config/) ([#1880](https://github.com/pydantic/pydantic/pull/1880), [@rhuille](https://github.com/rhuille))

### 변경 사항

* **호환성을 깨는 변경**, v1의 오래된 사용 중단 별칭 제거, [#2415](https://github.com/pydantic/pydantic/pull/2415) - [@samuelcolvin](https://github.com/samuelcolvin) 님:
    * 문서에서 v1으로의 마이그레이션에 관한 설명 제거
    * `Field`로 대체된 `Schema` 제거
    * `Config.case_sensitive`(기본값 `False`)로 대체된 `Config.case_insensitive` 제거
    * `Config.allow_population_by_field_name`으로 대체된 `Config.allow_population_by_alias` 제거
    * `model.__fields__`로 대체된 `model.fields` 제거
    * `str(model)`로 대체된 `model.to_string()` 제거
    * `model.__dict__`로 대체된 `model.__values__` 제거
* **호환성을 깨는 변경:** `each_item`에서 항상 첫 번째 하위 수준 항목만 유효성 검사. 실제로 일부 복합 타입에서는 마지막 하위 수준의 항목이 검사되는 경계 사례가 있었습니다 ([#1933](https://github.com/pydantic/pydantic/pull/1933), [@PrettyWood](https://github.com/PrettyWood))
* 로컬 구문 강조를 수정하기 위해 문서 확장 업데이트 ([#2400](https://github.com/pydantic/pydantic/pull/2400), [@daviskirk](https://github.com/daviskirk))
* 수정: Python >= 3.9에서 `utils.lenient_issubclass`가 `list[str]` 같은 `typing.GenericAlias` 객체를 처리할 수 있도록 허용 ([#2399](https://github.com/pydantic/pydantic/pull/2399), [@daviskirk](https://github.com/daviskirk))
* *pydantic* `Field` 또는 `dataclasses.field`의 `'metadata'` kwarg를 사용할 수 있게 하여 *pydantic* `dataclass`의 필드 선언 개선 ([#2384](https://github.com/pydantic/pydantic/pull/2384), [@PrettyWood](https://github.com/PrettyWood))
* `typing-extensions`를 필수 의존성으로 만듦 ([#2368](https://github.com/pydantic/pydantic/pull/2368), [@samuelcolvin](https://github.com/samuelcolvin))
* `resolve_annotations`를 더 관대하게 만들어 누락된 모듈을 허용 ([#2363](https://github.com/pydantic/pydantic/pull/2363), [@samuelcolvin](https://github.com/samuelcolvin))
* 클래스 kwargs를 통해 모델을 구성할 수 있도록 허용 ([#2356](https://github.com/pydantic/pydantic/pull/2356), [@Bobronium](https://github.com/Bobronium))
* `Mapping` 서브클래스가 항상 `dict`로 강제 변환되는 것을 방지 ([#2325](https://github.com/pydantic/pydantic/pull/2325), [@ofek](https://github.com/ofek))
* 수정: `Optional[conset / conlist]` 타입에 `None` 허용 ([#2320](https://github.com/pydantic/pydantic/pull/2320), [@PrettyWood](https://github.com/PrettyWood))
* 빈 튜플 타입 지원 ([#2318](https://github.com/pydantic/pydantic/pull/2318), [@PrettyWood](https://github.com/PrettyWood))
* 수정: `python_requires` 메타데이터가 >=3.6.1을 요구하도록 함 ([#2306](https://github.com/pydantic/pydantic/pull/2306), [@hukkinj1](https://github.com/hukkinj1))
* 소수 자릿수가 있든 없든 `Decimal`을 제대로 인코딩 ([#2293](https://github.com/pydantic/pydantic/pull/2293), [@hultner](https://github.com/hultner))
* 수정: `BaseModel.copy(update=…)`에서 `__fields_set__` 업데이트 ([#2290](https://github.com/pydantic/pydantic/pull/2290), [@PrettyWood](https://github.com/PrettyWood))
* 수정: `BaseModel.construct()`에서 필드 순서 유지 ([#2281](https://github.com/pydantic/pydantic/pull/2281), [@PrettyWood](https://github.com/PrettyWood))
* 제네릭 필드의 스키마 생성 지원 ([#2262](https://github.com/pydantic/pydantic/pull/2262), [@maximberg](https://github.com/maximberg))
* 키워드 이름이 `*args`나 `**kwargs`의 이름과 같을 때 `**kwargs`가 값을 제외하지 않도록 `validate_decorator` 수정 ([#2251](https://github.com/pydantic/pydantic/pull/2251), [@cybojenix](https://github.com/cybojenix))
* 네이티브 함수의 동작에 맞춰 `validate_arguments`에서 키워드 인수가 위치 인수를 재정의하지 못하게 함 ([#2249](https://github.com/pydantic/pydantic/pull/2249), [@cybojenix](https://github.com/cybojenix))
* `con*` 타입 함수의 문서 추가 ([#2242](https://github.com/pydantic/pydantic/pull/2242), [@tayoogunbiyi](https://github.com/tayoogunbiyi))
* 중첩된 모델에 `parse_obj()`를 사용할 때 사용자 정의 루트 타입(`__root__`) 지원 ([#2238](https://github.com/pydantic/pydantic/pull/2238), [@PrettyWood](https://github.com/PrettyWood))
* `from_orm()`에서 사용자 정의 루트 타입(`__root__`) 지원 ([#2237](https://github.com/pydantic/pydantic/pull/2237), [@PrettyWood](https://github.com/PrettyWood))
* 모델을 만들 때 cython화된 함수가 그대로 유지되도록 보장. 다음을 기반으로 함 ([#1944](https://github.com/pydantic/pydantic/pull/1944), [@kollmats](https://github.com/kollmats), [#2228](https://github.com/pydantic/pydantic/pull/2228), [@samuelcolvin](https://github.com/samuelcolvin))
* *pydantic* 데이터클래스로 변환된 표준 라이브러리 데이터클래스의 전방 참조 해석 ([#2220](https://github.com/pydantic/pydantic/pull/2220), [@PrettyWood](https://github.com/PrettyWood))
* `NamedTuple`과 `TypedDict` 타입 지원 추가. 이 두 타입은 이제 `BaseModel`이나 *pydantic* `dataclass` 안에서 사용될 때 처리되고 유효성이 검사됩니다. 유틸리티 함수 `create_model_from_namedtuple`과 `create_model_from_typeddict`도 추가되었습니다 ([#2216](https://github.com/pydantic/pydantic/pull/2216), [@PrettyWood](https://github.com/PrettyWood))
* 타입이 `Union[Type[...], ...]`일 때 어노테이션된 필드를 무시하지 않음 ([#2213](https://github.com/pydantic/pydantic/pull/2213), [@PrettyWood](https://github.com/PrettyWood))
* `root_validator`가 `dict`를 반환하지 않으면(예: `None`) 사용자 친화적인 `TypeError` 발생 ([#2209](https://github.com/pydantic/pydantic/pull/2209), [@masalim2](https://github.com/masalim2))
* `strict_url` 필드 타입의 `allowed_schemes` 인수에 `FrozenSet[str]` 타입 어노테이션 추가 ([#2198](https://github.com/pydantic/pydantic/pull/2198), [@Midnighter](https://github.com/Midnighter))
* `Field`에 `allow_mutation` 제약 조건 추가 ([#2195](https://github.com/pydantic/pydantic/pull/2195), [@sblack-usu](https://github.com/sblack-usu))
* `default_factory`가 있는 `Field`를 `validate_arguments`로 데코레이트된 함수의 인수로 사용할 수 있도록 허용 ([#2176](https://github.com/pydantic/pydantic/pull/2176), [@thomascobb](https://github.com/thomascobb))
* 경고만 내도록 하여 존재하지 않는 비밀 디렉터리 허용 ([#2175](https://github.com/pydantic/pydantic/pull/2175), [@davidolrik](https://github.com/davidolrik))
* 쿼리 문자열 없이 프래그먼트를 파싱하도록 URL 정규식 수정 ([#2168](https://github.com/pydantic/pydantic/pull/2168), [@andrewmwhite](https://github.com/andrewmwhite))
* 수정: `Literal` 필드 타입의 값 중 하나를 항상 반환하도록 보장 ([#2166](https://github.com/pydantic/pydantic/pull/2166), [@PrettyWood](https://github.com/PrettyWood))
* 모델 필드에서 `typing.Annotated` 힌트 지원. 이제 `Annotated[..., Field(...)`로 타입 힌트 안에 `Field`를 설정할 수 있습니다. 다른 모든 어노테이션은 무시되지만 `get_type_hints(..., include_extras=True)`로 여전히 볼 수 있습니다 ([#2147](https://github.com/pydantic/pydantic/pull/2147), [@JacobHayes](https://github.com/JacobHayes))
* `StrictBytes` 타입과 함께 `ConstrainedBytes`에 `strict=False` 옵션 추가 ([#2136](https://github.com/pydantic/pydantic/pull/2136), [@rlizzo](https://github.com/rlizzo))
* `Config.anystr_lower`를 추가하고 `constr`과 `conbytes`에 `to_lower` kwarg 추가 ([#2134](https://github.com/pydantic/pydantic/pull/2134), [@tayoogunbiyi](https://github.com/tayoogunbiyi))
* 단순 `typing.Tuple` 타입 지원 ([#2132](https://github.com/pydantic/pydantic/pull/2132), [@PrettyWood](https://github.com/PrettyWood))
* 함수를 실제로 호출하지 않고 매개변수를 유효성 검사할 수 있도록 `validate_arguments`로 데코레이트된 함수에 바인딩된 메서드 `validate` 추가 ([#2127](https://github.com/pydantic/pydantic/pull/2127), [@PrettyWood](https://github.com/PrettyWood))
* 설정 소스를 사용자 정의하는 기능 추가(추가 / 비활성화 / 우선순위 변경) ([#2107](https://github.com/pydantic/pydantic/pull/2107), [@kozlek](https://github.com/kozlek))
* 대부분의 사용자 정의 *pydantic* 타입에 대한 mypy 불평 수정 ([#2098](https://github.com/pydantic/pydantic/pull/2098), [@PrettyWood](https://github.com/PrettyWood))
* Pydantic의 사용자 정의 타입으로 [속성 기반 테스트](https://increment.com/testing/in-praise-of-property-based-testing/)를 더 쉽게 할 수 있도록 [Hypothesis](https://hypothesis.readthedocs.io/) 플러그인 추가 - [자세한 사용법은 여기](https://pydantic.dev/docs/validation/1.10/extras/hypothesis_plugin/) ([#2097](https://github.com/pydantic/pydantic/pull/2097), [@Zac-HD](https://github.com/Zac-HD))
* `None`, `NoneType` 또는 `Literal[None]`의 유효성 검사기 추가 ([#2095](https://github.com/pydantic/pydantic/pull/2095), [@PrettyWood](https://github.com/PrettyWood))
* 기본값이 있는 `Callable` 타입 필드를 제대로 처리 ([#2094](https://github.com/pydantic/pydantic/pull/2094), [@PrettyWood](https://github.com/PrettyWood))
* `__base__` 인수를 상속하는 타입을 반환하도록 `create_model`의 반환 타입 어노테이션 업데이트 ([#2071](https://github.com/pydantic/pydantic/pull/2071), [@uriyyo](https://github.com/uriyyo))
* 병합된 `json_encoders` 상속 추가 ([#2064](https://github.com/pydantic/pydantic/pull/2064), [@art049](https://github.com/art049))
* 서브모델에서 다시 어노테이션하지 않고도 `ClassVar`를 덮어쓸 수 있도록 허용 ([#2061](https://github.com/pydantic/pydantic/pull/2061), [@layday](https://github.com/layday))
* `Pattern` 타입의 기본 인코더 추가 ([#2045](https://github.com/pydantic/pydantic/pull/2045), [@PrettyWood](https://github.com/PrettyWood))
* `NonNegativeInt`, `NonPositiveInt`, `NonNegativeFloat`, `NonPositiveFloat` 추가 ([#1975](https://github.com/pydantic/pydantic/pull/1975), [@mdavis-xyz](https://github.com/mdavis-xyz))
* 색상의 문자열 형식에서 백분율에 % 사용 ([#1960](https://github.com/pydantic/pydantic/pull/1960), [@EdwardBetts](https://github.com/EdwardBetts))
* 별도 클래스에 같은 이름으로 선언된 여러 `BaseModel`에서 스키마를 빌드할 때 `KeyError`가 발생하던 문제 수정 ([#1912](https://github.com/pydantic/pydantic/pull/1912), [@JSextonn](https://github.com/JSextonn))
* `RedisDsn`에 `rediss`(SSL을 통한 Redis) 프로토콜 추가. `user` 부분이 없는 URL 허용(예: `rediss://:pass@localhost`) ([#1911](https://github.com/pydantic/pydantic/pull/1911), [@TrDex](https://github.com/TrDex))
* `Config`에 새 불리언 매개변수 `frozen` 추가(기본값: `False`). `frozen=True`로 설정하면 `allow_mutation=False`가 하는 모든 일을 수행하고, 모델의 `__hash__()` 메서드도 생성합니다. 모든 어트리뷰트가 해시 가능하면 모델의 인스턴스도 해시 가능해질 수 있습니다 ([#1880](https://github.com/pydantic/pydantic/pull/1880), [@rhuille](https://github.com/rhuille))
* 이름이 같은 여러 Enum이 있을 때의 스키마 생성 수정 ([#1857](https://github.com/pydantic/pydantic/pull/1857), [@PrettyWood](https://github.com/PrettyWood))
* `PaymentCardNumber` 타입에 13/19자리 VISA 신용카드 지원 추가 ([#1416](https://github.com/pydantic/pydantic/pull/1416), [@AlexanderSov](https://github.com/AlexanderSov))
* 수정: 재귀적 `GenericModel`을 사용할 때의 `RecursionError` 방지 ([#1370](https://github.com/pydantic/pydantic/pull/1370), [@xppt](https://github.com/xppt))
* JSON 스키마에서 `typing.Literal`에 `enum` 사용 ([#1350](https://github.com/pydantic/pydantic/pull/1350), [@PrettyWood](https://github.com/PrettyWood))
* 수정: 일부 재귀적 모델이 `update_forward_refs`를 요구하지 않고 조용히 잘못 동작하던 문제 ([#1201](https://github.com/pydantic/pydantic/pull/1201), [@PrettyWood](https://github.com/PrettyWood))
* 타입 변수가 다른 타입 안에 중첩된 필드(`a: List[T]`)가 있는 제네릭 모델이 구체적인 것으로 간주되던 버그 수정. 이제 이러한 모델을 기대한 대로 서브클래스화하고 조합할 수 있습니다 ([#947](https://github.com/pydantic/pydantic/pull/947), [@daviskirk](https://github.com/daviskirk))
* `Config.copy_on_model_validation` 플래그 추가. `False`로 설정하면 *pydantic*은 필드로 사용된 모델을 유효성 검사 시 다시 구성(복사)하지 않고 그대로 유지합니다 ([#265](https://github.com/pydantic/pydantic/pull/265), [@PrettyWood](https://github.com/PrettyWood))

## v1.7.4 (2021-05-11)

* **보안 수정:** `'infinity'`나 `float('inf')`(또는 그 음수 값)를 전달해도 무한 루프가 발생하지 않도록 `date`와 `datetime` 파싱 수정. 보안 권고 [CVE-2021-29510](https://github.com/pydantic/pydantic/security/advisories/GHSA-5jqp-qgf6-3pvh) 참고

## v1.7.3 (2020-11-30)

따뜻하게 후원해 주신 pydantic 후원자 여러분께 감사드립니다: [@timdrijvers](https://github.com/timdrijvers), [@BCarley](https://github.com/BCarley), [@chdsbd](https://github.com/chdsbd), [@tiangolo](https://github.com/tiangolo), [@matin](https://github.com/matin), [@linusg](https://github.com/linusg), [@kevinalh](https://github.com/kevinalh), [@jorgecarleitao](https://github.com/jorgecarleitao), [@koxudaxi](https://github.com/koxudaxi), [@primer-api](https://github.com/primer-api), [@mkeen](https://github.com/mkeen), [@meadsteve](https://github.com/meadsteve).

* 수정: 필수(선택적) 필드에 올바른 기본값 설정 ([#2142](https://github.com/pydantic/pydantic/pull/2142), [@PrettyWood](https://github.com/PrettyWood))
* 수정: 제네릭 모델에서 `underscore_attrs_are_private` 지원 ([#2138](https://github.com/pydantic/pydantic/pull/2138), [@PrettyWood](https://github.com/PrettyWood))
* 수정: `validate_assignment`가 켜져 있을 때 `root_validator`에서 수정된 모든 필드 값 업데이트 ([#2116](https://github.com/pydantic/pydantic/pull/2116), [@PrettyWood](https://github.com/PrettyWood))
* 내장 `dataclasses.dataclass`에서 동적으로 생성된 `pydantic.dataclasses.dataclass`의 피클링 허용 ([#2111](https://github.com/pydantic/pydantic/pull/2111), [@aimestereo](https://github.com/aimestereo))
* Enum 필드가 키워드 인수를 스키마로 전파하지 않던 회귀 수정 ([#2109](https://github.com/pydantic/pydantic/pull/2109), [@bm424](https://github.com/bm424))
* `Config.underscore_attrs_are_private`가 설정된 경우 `__doc__`을 비공개 어트리뷰트로 취급하지 않고 무시 ([#2090](https://github.com/pydantic/pydantic/pull/2090), [@PrettyWood](https://github.com/PrettyWood))

## v1.7.2 (2020-11-01)

* 느린 `GenericModel` 구체 모델 생성을 수정하고, 모듈에서 `GenericModel` 구체 이름의 재사용을 허용 ([#2078](https://github.com/pydantic/pydantic/pull/2078), [@Bobronium](https://github.com/Bobronium))
* `validate_assignment`가 설정된 경우 필드 순서 유지 ([#2073](https://github.com/pydantic/pydantic/pull/2073), [@PrettyWood](https://github.com/PrettyWood))
* 표준 라이브러리 `dataclass`를 *pydantic* `dataclass`로 변환할 때 모든 매개변수 전달 ([#2065](https://github.com/pydantic/pydantic/pull/2065), [@PrettyWood](https://github.com/PrettyWood))

## v1.7.1 (2020-10-28)

따뜻하게 후원해 주신 pydantic 후원자 여러분께 감사드립니다: [@timdrijvers](https://github.com/timdrijvers), [@BCarley](https://github.com/BCarley), [@chdsbd](https://github.com/chdsbd), [@tiangolo](https://github.com/tiangolo), [@matin](https://github.com/matin), [@linusg](https://github.com/linusg), [@kevinalh](https://github.com/kevinalh), [@jorgecarleitao](https://github.com/jorgecarleitao), [@koxudaxi](https://github.com/koxudaxi), [@primer-api](https://github.com/primer-api), [@mkeen](https://github.com/mkeen).

* 구성을 인수로 전달할 때의 `validate_arguments` 어노테이션 수정 ([#2055](https://github.com/pydantic/pydantic/pull/2055), [@layday](https://github.com/layday))
* `PrivateAttr`를 사용할 때의 mypy 대입 오류 수정 ([#2048](https://github.com/pydantic/pydantic/pull/2048), [@aphedges](https://github.com/aphedges))
* `__init__`을 재정의할 때 `underscore_attrs_are_private`가 `TypeError`를 일으키던 문제 수정 ([#2047](https://github.com/pydantic/pydantic/pull/2047), [@samuelcolvin](https://github.com/samuelcolvin))
* `validate_assignment=True`일 때 필드 유효성 검사기의 예외 처리와 관련하여 v1.7에서 생긴 회귀 수정 ([#2044](https://github.com/pydantic/pydantic/pull/2044), [@johnsabath](https://github.com/johnsabath))
* 수정: *pydantic* `dataclass`가 표준 라이브러리 `dataclass`를 상속할 수 있고 `Config.arbitrary_types_allowed`가 지원됨 ([#2042](https://github.com/pydantic/pydantic/pull/2042), [@PrettyWood](https://github.com/PrettyWood))

## v1.7 (2020-10-26)

따뜻하게 후원해 주신 pydantic 후원자 여러분께 감사드립니다: [@timdrijvers](https://github.com/timdrijvers), [@BCarley](https://github.com/BCarley), [@chdsbd](https://github.com/chdsbd), [@tiangolo](https://github.com/tiangolo), [@matin](https://github.com/matin), [@linusg](https://github.com/linusg), [@kevinalh](https://github.com/kevinalh), [@jorgecarleitao](https://github.com/jorgecarleitao), [@koxudaxi](https://github.com/koxudaxi), [@primer-api](https://github.com/primer-api).

### 주요 내용

* Python 3.9 지원 ([@PrettyWood](https://github.com/PrettyWood))
* [비공개 모델 어트리뷰트](https://pydantic.dev/docs/validation/1.10/usage/models/#private-model-attributes) ([@Bobronium](https://github.com/Bobronium))
* [`BaseSettings`의 "비밀 파일" 지원](https://pydantic.dev/docs/validation/1.10/usage/settings/#secret-support) ([@mdgilene](https://github.com/mdgilene))
* [표준 라이브러리 데이터클래스를 pydantic 데이터클래스로 변환하고 모델에서 표준 라이브러리 데이터클래스 사용](https://pydantic.dev/docs/validation/1.10/usage/dataclasses/#stdlib-dataclasses-and-pydantic-dataclasses) ([@PrettyWood](https://github.com/PrettyWood))

### 변경 사항

* **호환성을 깨는 변경:** `__field_defaults__`를 제거하고 `BaseModel.construct`에서 `default_factory` 지원 추가. 대신 `__fields__` 어트리뷰트에 있는 필드의 `.get_default()` 메서드를 사용하세요 ([#1732](https://github.com/pydantic/pydantic/pull/1732), [@PrettyWood](https://github.com/PrettyWood))
* 린팅을 별도 작업으로 실행하도록 CI를 재구성하고, 작업별로 설치 레시피 분리 ([#2020](https://github.com/pydantic/pydantic/pull/2020), [@samuelcolvin](https://github.com/samuelcolvin))
* 제네릭 모델의 서브클래스가 상위 클래스의 타입 매개변수 일부 또는 전부를 구체화하면서 서브클래스에 새 타입 매개변수도 정의할 수 있도록 허용 ([#2005](https://github.com/pydantic/pydantic/pull/2005), [@choogeboom](https://github.com/choogeboom))
* 모델 구성에서 `validate_assignment = True`일 때 `BaseModel.__setattr__`에서 올바른 `values` 매개변수 타입으로 유효성 검사기 호출 ([#1999](https://github.com/pydantic/pydantic/pull/1999), [@me-ransh](https://github.com/me-ransh))
* `fields.Undefined`를 싱글턴 객체로 강제하여 상속된 제네릭 모델 스키마 수정 ([#1981](https://github.com/pydantic/pydantic/pull/1981), [@daviskirk](https://github.com/daviskirk))
* 소스 배포판에 테스트 포함 ([#1976](https://github.com/pydantic/pydantic/pull/1976), [@sbraz](https://github.com/sbraz))
* 비밀 타입에 `min_length/max_length` 제약 조건을 사용하는 기능 추가 ([#1974](https://github.com/pydantic/pydantic/pull/1974), [@uriyyo](https://github.com/uriyyo))
* `validate_assignment`가 켜져 있을 때 `root_validators`도 확인 ([#1971](https://github.com/pydantic/pydantic/pull/1971), [@PrettyWood](https://github.com/PrettyWood))
* 사용자 정의 유효성 검사기가 있을 때 const 유효성 검사기가 실행되지 않던 문제 수정 ([#1957](https://github.com/pydantic/pydantic/pull/1957), [@hmvp](https://github.com/hmvp))
* 필드 타입에 `deque` 추가 ([#1935](https://github.com/pydantic/pydantic/pull/1935), [@wozniakty](https://github.com/wozniakty))
* Python 3.9 기본 지원 추가 ([#1832](https://github.com/pydantic/pydantic/pull/1832), [@PrettyWood](https://github.com/PrettyWood))
* exporting_models.md#modelcopy 앵커의 오타와 잘못된 설명 수정 ([#1821](https://github.com/pydantic/pydantic/pull/1821), [@KimMachineGun](https://github.com/KimMachineGun))
* `BaseSettings`가 "비밀 파일"을 읽는 기능 추가 ([#1820](https://github.com/pydantic/pydantic/pull/1820), [@mdgilene](https://github.com/mdgilene))
* 유틸리티 함수 `parse_raw_as` 추가 ([#1812](https://github.com/pydantic/pydantic/pull/1812), [@PrettyWood](https://github.com/PrettyWood))
* `dotenv` 파일에 홈 디렉터리 상대 경로 지원(예: `~/.env`) ([#1803](https://github.com/pydantic/pydantic/pull/1803), [@PrettyWood](https://github.com/PrettyWood))
* 인수가 파일류 객체가 아니라 파일 *경로*여야 함을 보여 주도록 `parse_file` 문서를 명확히 함 ([#1794](https://github.com/pydantic/pydantic/pull/1794), [@mdavis-xyz](https://github.com/mdavis-xyz))
* `BaseModel` 안에 중첩된 클래스의 이름이 `Model`일 때 mypy 플러그인의 거짓 양성 수정 ([#1770](https://github.com/pydantic/pydantic/pull/1770), [@selimb](https://github.com/selimb))
* 스키마 생성에 Pattern 타입 기본 지원 추가 ([#1767](https://github.com/pydantic/pydantic/pull/1767), [@PrettyWood](https://github.com/PrettyWood))
* enum의 스키마에서 사용자 정의 제목, 설명, 기본값 지원 ([#1748](https://github.com/pydantic/pydantic/pull/1748), [@PrettyWood](https://github.com/PrettyWood))
* `use_enum_values`가 True일 때 `Literal` Enum을 제대로 표현 ([#1747](https://github.com/pydantic/pydantic/pull/1747), [@noelevans](https://github.com/noelevans))
* 시간 객체로 포매팅될 문자열에 시간대 정보를 추가할 수 있도록 허용. 허용되는 형식은 UTC를 나타내는 `Z` 또는 절대적인 양수나 음수 시간 이동을 나타내는 오프셋입니다. 시간대 데이터는 생략할 수도 있습니다 ([#1744](https://github.com/pydantic/pydantic/pull/1744), [@noelevans](https://github.com/noelevans))
* `ForwardRef`에 Python 3.6 시그니처의 `__init__` 스텁 추가 ([#1738](https://github.com/pydantic/pydantic/pull/1738), [@sirtelemak](https://github.com/sirtelemak))
* 중첩된 모델에서 전방 참조와 선택적 필드의 동작 수정 ([#1736](https://github.com/pydantic/pydantic/pull/1736), [@PrettyWood](https://github.com/PrettyWood))
* 필드의 유효한 타입으로 `Enum`과 `IntEnum` 추가 ([#1735](https://github.com/pydantic/pydantic/pull/1735), [@PrettyWood](https://github.com/PrettyWood))
* `create_model`의 `__module__` 인수 기본값을 `None`에서 `'pydantic.main'`으로 변경. 피클링할 수 있도록 생성된 구체 모델의 참조를 모듈에 설정합니다(함수 안에서 생성된 모델에는 적용되지 않음) ([#1686](https://github.com/pydantic/pydantic/pull/1686), [@Bobronium](https://github.com/Bobronium))
* 비공개 어트리뷰트 지원 추가 ([#1679](https://github.com/pydantic/pydantic/pull/1679), [@Bobronium](https://github.com/Bobronium))
* `@validate_arguments`에 `config` 추가 ([#1663](https://github.com/pydantic/pydantic/pull/1663), [@samuelcolvin](https://github.com/samuelcolvin))
* 하위 Settings 모델이 자신의 `Config`에 있는 `env`로 부모 Settings 모델에 정의된 필드의 환경 변수 이름을 재정의할 수 있도록 허용. 이전에는 `env_prefix` 구성 옵션만 적용할 수 있었습니다 ([#1561](https://github.com/pydantic/pydantic/pull/1561), [@ojomio](https://github.com/ojomio))
* 스키마 `$ref`를 만들 때 `ref_template` 지원 ([#1479](https://github.com/pydantic/pydantic/pull/1479), [@kilo59](https://github.com/kilo59))
* mypy가 콜러블임을 알 수 있도록 `PyObject`에 `__call__` 스텁 추가 ([#1352](https://github.com/pydantic/pydantic/pull/1352), [@brianmaissy](https://github.com/brianmaissy))
* `pydantic.dataclasses.dataclass` 데코레이터가 이제 내장 `dataclasses.dataclass`를 지원. 따라서 기존 `dataclass`를 쉽게 변환하여 Pydantic 유효성 검사를 추가할 수 있습니다. 또한 중첩된 데이터클래스도 지원됩니다 ([#744](https://github.com/pydantic/pydantic/pull/744), [@PrettyWood](https://github.com/PrettyWood))

## v1.6.2 (2021-05-11)

* **보안 수정:** `'infinity'`나 `float('inf')`(또는 그 음수 값)를 전달해도 무한 루프가 발생하지 않도록 `date`와 `datetime` 파싱 수정. 보안 권고 [CVE-2021-29510](https://github.com/pydantic/pydantic/security/advisories/GHSA-5jqp-qgf6-3pvh) 참고

## v1.6.1 (2020-07-15)

* `default_factory`가 있는 중첩된 모델의 유효성 검사와 파싱 수정 ([#1710](https://github.com/pydantic/pydantic/pull/1710), [@PrettyWood](https://github.com/PrettyWood))

## v1.6 (2020-07-11)

따뜻하게 후원해 주신 pydantic 후원자 여러분께 감사드립니다: [@matin](https://github.com/matin), [@tiangolo](https://github.com/tiangolo), [@chdsbd](https://github.com/chdsbd), [@jorgecarleitao](https://github.com/jorgecarleitao), 그리고 익명의 후원자 1명.

* `conlist`와 `conset`의 유효성 검사기가 `always=True`를 갖지 않도록 수정 ([#1682](https://github.com/pydantic/pydantic/pull/1682), [@samuelcolvin](https://github.com/samuelcolvin))
* `AnyUrl`에 포트 확인 추가(65536을 초과할 수 없음). 포트는 부호 없는 16비트: `0 <= port <= 2**16-1` 출처: [rfc793 헤더 형식](https://tools.ietf.org/html/rfc793#section-3.1) ([#1654](https://github.com/pydantic/pydantic/pull/1654), [@flapili](https://github.com/flapili))
* 기본 `regex` 앵커링 의미 문서화 ([#1648](https://github.com/pydantic/pydantic/pull/1648), [@yurikhan](https://github.com/yurikhan))
* class_validators.py에서 `chain.from_iterable` 사용. `itertools.chain`을 사용하는 더 빠르고 관용적인 방법입니다. 이터러블의 모든 항목을 계산해 메모리에 저장하는 대신 하나씩 계산하며, 거대한 리스트로 저장하지 않습니다. 실행 시간과 메모리 공간을 모두 절약할 수 있습니다 ([#1642](https://github.com/pydantic/pydantic/pull/1642), [@cool-RR](https://github.com/cool-RR))
* `conlist()`와 유사한 `conset()` 추가 ([#1623](https://github.com/pydantic/pydantic/pull/1623), [@patrickkwang](https://github.com/patrickkwang))
* Pydantic 오류를 피클 및 언피클할 수 있게 함 ([#1616](https://github.com/pydantic/pydantic/pull/1616), [@PrettyWood](https://github.com/PrettyWood))
* `dotenv` 파일에 사용자 정의 인코딩 허용 ([#1615](https://github.com/pydantic/pydantic/pull/1615), [@PrettyWood](https://github.com/PrettyWood))
* BaseConfig에서 타입 힌트를 얻을 수 있도록 `SchemaExtraCallable`이 항상 정의되도록 보장 ([#1614](https://github.com/pydantic/pydantic/pull/1614), [@PrettyWood](https://github.com/PrettyWood))
* 음수 타임스탬프를 지원하도록 datetime 파서 업데이트 ([#1600](https://github.com/pydantic/pydantic/pull/1600), [@mlbiche](https://github.com/mlbiche))
* mypy를 업데이트하고 `Type[Any]`의 별칭 `AnyType` 제거 ([#1598](https://github.com/pydantic/pydantic/pull/1598), [@samuelcolvin](https://github.com/samuelcolvin))
* 실패하는 첫 번째 루트 유효성 검사기만 보고하는 대신 실패하는 *모든* 루트 유효성 검사기의 오류를 모으도록 루트 유효성 검사기 처리 조정 ([#1586](https://github.com/pydantic/pydantic/pull/1586), [@beezee](https://github.com/beezee))
* Enum의 `__modify_schema__`가 enum을 사용하는 필드가 아니라 enum 스키마에 적용되도록 함 ([#1581](https://github.com/pydantic/pydantic/pull/1581), [@therefromhere](https://github.com/therefromhere))
* 시퀀스인 필드의 고급 include/exclude에서 인덱스 키와 함께 사용될 때 `__all__` 키의 동작 수정 ([#1579](https://github.com/pydantic/pydantic/pull/1579), [@xspirus](https://github.com/xspirus))
* `each_item=True`일 때 부모 클래스에 정의된 `List` 필드를 참조하면 서브클래스의 유효성 검사기가 실행되지 않습니다. 이를 보여 주는 예제를 문서에 추가했습니다 ([#1566](https://github.com/pydantic/pydantic/pull/1566), [@samueldeklund](https://github.com/samueldeklund))
* 스키마에서 `frozenset`을 지원하도록 `schema.field_class_to_schema` 변경 ([#1557](https://github.com/pydantic/pydantic/pull/1557), [@wangpeibao](https://github.com/wangpeibao))
* 필드 스키마에 대해서만 `__modify_schema__` 호출 ([#1552](https://github.com/pydantic/pydantic/pull/1552), [@PrettyWood](https://github.com/PrettyWood))
* 상속 시 유효성 검사기의 `always` 매개변수가 작동하도록 `fields.py`에서 `field.validate_always` 대입 위치를 이동 ([#1545](https://github.com/pydantic/pydantic/pull/1545), [@dcHHH](https://github.com/dcHHH))
* `b'\x12\x34\x56\x78' * 4`와 같은 16바이트 문자열을 통한 UUID 인스턴스화 지원 추가. sqlalchemy의 `BINARY(16)` 열을 지원하기 위한 것입니다 ([#1541](https://github.com/pydantic/pydantic/pull/1541), [@shawnwall](https://github.com/shawnwall))
* `default_factory`가 싱글턴을 반환할 수 있다는 테스트 단언문 추가 ([#1523](https://github.com/pydantic/pydantic/pull/1523), [@therefromhere](https://github.com/therefromhere))
* 중복된 `NameEmail` 인스턴스가 같은 것으로 평가되도록 `NameEmail.__eq__` 추가 ([#1514](https://github.com/pydantic/pydantic/pull/1514), [@stephen-bunn](https://github.com/stephen-bunn))
* pydantic 문서 사이트에 datamodel-code-generator 링크 추가 ([#1500](https://github.com/pydantic/pydantic/pull/1500), [@koxudaxi](https://github.com/koxudaxi))
* 문서에 "Pydantic에 관한 논의" 절을 추가하고 Alexander Hultnér의 "Pydantic Introduction" 영상 링크 수록 ([#1499](https://github.com/pydantic/pydantic/pull/1499), [@hultner](https://github.com/hultner))
* 가능하면 한 번만 호출하고 스키마에 기본값을 설정하지 않도록 하여 `default_factory`의 일부 부수 효과를 피함 ([#1491](https://github.com/pydantic/pydantic/pull/1491), [@PrettyWood](https://github.com/PrettyWood))
* 데이터클래스를 JSON으로 덤프하는 방법에 관한 문서 추가 ([#1487](https://github.com/pydantic/pydantic/pull/1487), [@mikegrima](https://github.com/mikegrima))
* `BaseModel.__signature__`를 클래스 전용으로 만들어, 모델 인스턴스에서 `__signature__`를 가져오면 `AttributeError`가 발생하도록 함 ([#1466](https://github.com/pydantic/pydantic/pull/1466), [@Bobronium](https://github.com/Bobronium))
* 비밀 타입의 스키마에 `'format': 'password'` 포함 ([#1424](https://github.com/pydantic/pydantic/pull/1424), [@atheuz](https://github.com/atheuz))
* `-math.inf`와 같으면 `exclusiveMinimum`과 minimum이 스키마에 포함되지 않고, `math.inf`와 같으면 `exclusiveMaximum`과 `maximum`이 포함되지 않도록 `ConstrainedFloat`의 스키마 제약 조건 수정 ([#1417](https://github.com/pydantic/pydantic/pull/1417), [@vdwees](https://github.com/vdwees))
* `.dict()`에서(그리고 결과적으로 `.json()`에서도) 내부 `__root__` dict를 평탄화 ([#1414](https://github.com/pydantic/pydantic/pull/1414), [@patrickkwang](https://github.com/patrickkwang))
* 파싱된 값을 검사하도록 `const` 유효성 검사기를 사후 유효성 검사기로 이동 ([#1410](https://github.com/pydantic/pydantic/pull/1410), [@selimb](https://github.com/selimb))
* 중첩된 리터럴(예: `Literal['foo', Literal['bar']]`)을 처리하도록 모델 유효성 검사 수정 ([#1364](https://github.com/pydantic/pydantic/pull/1364), [@DBCerigo](https://github.com/DBCerigo))
* `RedisDsn`에서 `user_required = True` 제거. 사용자와 비밀번호 모두 필수가 아닙니다 ([#1275](https://github.com/pydantic/pydantic/pull/1275), [@samuelcolvin](https://github.com/samuelcolvin))
* `Union`과 사용자 정의 `Field`가 있는 필드의 스키마에서 불필요한 `allOf` 제거 ([#1209](https://github.com/pydantic/pydantic/pull/1209), [@mostaphaRoudsari](https://github.com/mostaphaRoudsari))
* 모든 enum을 별도 모델로 출력하도록 OpenAPI 스키마 생성 업데이트. 모델 스키마에 enum 값을 인라인하는 대신, 이제 모델은 `$ref` 프로퍼티를 사용하여 enum 정의를 가리킵니다 ([#1173](https://github.com/pydantic/pydantic/pull/1173), [@calvinwyoung](https://github.com/calvinwyoung))

## v1.5.1 (2020-04-23)

* `extra: allow`를 사용한 시그니처 생성에서 필드 이름을 절대 사용하지 않음 ([#1418](https://github.com/pydantic/pydantic/pull/1418), [@prettywood](https://github.com/prettywood))
* `Field` 기본값의 변경을 피함 ([#1412](https://github.com/pydantic/pydantic/pull/1412), [@prettywood](https://github.com/prettywood))

## v1.5 (2020-04-18)

* `.dict()`, `._iter()` 등의 includes/excludes 인수를 불변으로 만듦 ([#1404](https://github.com/pydantic/pydantic/pull/1404), [@AlexECX](https://github.com/AlexECX))
* `by_alias`와 관계없이 `model._iter()`의 includes/excludes에서 항상 필드의 실제 이름 사용 ([#1397](https://github.com/pydantic/pydantic/pull/1397), [@AlexECX](https://github.com/AlexECX))
* 줄의 시작과 끝을 포함하도록 constr 정규식 예제 업데이트 ([#1396](https://github.com/pydantic/pydantic/pull/1396), [@lmcnearney](https://github.com/lmcnearney))
* 얕은 `model.copy()`가 어트리뷰트의 얕은 복사본을 만드는지 확인 ([#1383](https://github.com/pydantic/pydantic/pull/1383), [@samuelcolvin](https://github.com/samuelcolvin))
* `model_name`을 필드 이름으로 사용할 수 있도록 `main.create_model()`의 `model_name` 인수 이름을 `__model_name`으로 변경 ([#1367](https://github.com/pydantic/pydantic/pull/1367), [@kittipatv](https://github.com/kittipatv))
* mypy 플러그인에서 Var가 아닌 어트리뷰트에 대해 예외를 발생시키는 대신 조용히 넘어가도록 변경 ([#1345](https://github.com/pydantic/pydantic/pull/1345), [@b0g3r](https://github.com/b0g3r))
* Python 3.8에서 `typing_extensions` 의존성 제거 ([#1342](https://github.com/pydantic/pydantic/pull/1342), [@prettywood](https://github.com/prettywood))
* `SecretStr`와 `SecretBytes`의 초기화를 멱등으로 만듦 ([#1330](https://github.com/pydantic/pydantic/pull/1330), [@atheuz](https://github.com/atheuz))
* json 메서드를 사용하여 비밀 타입을 덤프할 수 있게 하는 방법 문서화 ([#1328](https://github.com/pydantic/pydantic/pull/1328), [@atheuz](https://github.com/atheuz))
* 모든 테스트와 빌드를 github actions로 옮기고 windows 및 macos 바이너리 추가. 많은 도움을 주신 [@StephenBrown2](https://github.com/StephenBrown2) 님께 감사드립니다 ([#1326](https://github.com/pydantic/pydantic/pull/1326), [@samuelcolvin](https://github.com/samuelcolvin))
* `PaymentCardNumber`의 카드 번호 길이 확인 수정, `PaymentCardBrand`는 이제 `str`을 상속 ([#1317](https://github.com/pydantic/pydantic/pull/1317), [@samuelcolvin](https://github.com/samuelcolvin))
* `__str__`을 재정의할 때 mypy를 만족시키도록 `BaseModel`이 `Representation`을 상속하게 함 ([#1310](https://github.com/pydantic/pydantic/pull/1310), [@FuegoFro](https://github.com/FuegoFro))
* 모든 선택적 리스트 필드의 입력으로 `None` 허용 ([#1307](https://github.com/pydantic/pydantic/pull/1307), [@prettywood](https://github.com/prettywood))
* `default_factory` 예제에 `datetime` 필드 추가 ([#1301](https://github.com/pydantic/pydantic/pull/1301), [@StephenBrown2](https://github.com/StephenBrown2))
* 알려진 타입의 서브클래스를 상위 클래스 인코더로 인코딩할 수 있도록 허용 ([#1291](https://github.com/pydantic/pydantic/pull/1291), [@StephenBrown2](https://github.com/StephenBrown2))
* `'__all__'`을 사용하여 서브모델/dict의 리스트/튜플의 모든 요소에서 내보낼 필드 제외 ([#1286](https://github.com/pydantic/pydantic/pull/1286), [@masalim2](https://github.com/masalim2))
* Color 필드의 입력으로 pydantic.color.Color 객체 추가 ([#1258](https://github.com/pydantic/pydantic/pull/1258), [@leosussan](https://github.com/leosussan))
* 유효한 mypy 어노테이션이 되도록 예제에서 null 허용 필드의 타입을 `Optional`로 지정 ([#1248](https://github.com/pydantic/pydantic/pull/1248), [@kokes](https://github.com/kokes))
* `pattern_validator()`가 미리 컴파일된 `Pattern` 객체를 받도록 함. `str_validator()`의 반환 타입을 `str`로 수정 ([#1237](https://github.com/pydantic/pydantic/pull/1237), [@adamgreg](https://github.com/adamgreg))
* 제네릭과 상속을 다루는 방법 문서화 ([#1229](https://github.com/pydantic/pydantic/pull/1229), [@esadruhn](https://github.com/esadruhn))
* BaseModel의 `update_forward_refs()` 메서드가 이제 클래스 모듈의 `__dict__`를 수정하는 대신 복사 ([#1228](https://github.com/pydantic/pydantic/pull/1228), [@paul-ilyin](https://github.com/paul-ilyin))
* `@validate_arguments`에서 인스턴스 메서드와 클래스 메서드 지원 ([#1222](https://github.com/pydantic/pydantic/pull/1222), [@samuelcolvin](https://github.com/samuelcolvin))
* 인수가 없는 콜러블을 전달하여 동적 기본값을 만들 수 있도록 `Field`에 `default_factory` 인수 추가 ([#1210](https://github.com/pydantic/pydantic/pull/1210), [@prettywood](https://github.com/prettywood))
* `List`, `Optional` 등의 `NewType` 지원 추가 ([#1207](https://github.com/pydantic/pydantic/pull/1207), [@Kazy](https://github.com/Kazy))
* `root_validator`의 mypy 시그니처 수정 ([#1192](https://github.com/pydantic/pydantic/pull/1192), [@samuelcolvin](https://github.com/samuelcolvin))
* 중첩된 '사용자 정의 루트 타입' 모델의 파싱 수정 ([#1190](https://github.com/pydantic/pydantic/pull/1190), [@Shados](https://github.com/Shados))
* 함수에 전달된 인수가 타입 어노테이션과 일치하는지 확인하는 함수 데코레이터 `validate_arguments` 추가 ([#1179](https://github.com/pydantic/pydantic/pull/1179), [@samuelcolvin](https://github.com/samuelcolvin))
* 모델에 `__signature__` 추가 ([#1034](https://github.com/pydantic/pydantic/pull/1034), [@Bobronium](https://github.com/Bobronium))
* `._iter()` 메서드 리팩터링, `dict(model)` 속도 10배 향상 ([#1017](https://github.com/pydantic/pydantic/pull/1017), [@Bobronium](https://github.com/Bobronium))

## v1.4 (2020-01-24)

* **호환성을 깨는 변경:** 버그가 있거나 예기치 않은 동작을 피하기 위해, 필드의 별칭이 항상 `alias_generator`의 별칭보다 우선하도록 별칭 우선순위 로직을 변경했습니다. 자세한 내용은 [여기](https://pydantic.dev/docs/validation/1.10/usage/model_config/#alias-precedence)를 참고하세요 ([#1178](https://github.com/pydantic/pydantic/pull/1178), [@samuelcolvin](https://github.com/samuelcolvin))
* TLD에서 유니코드와 punycode 지원 추가 ([#1182](https://github.com/pydantic/pydantic/pull/1182), [@jamescurtin](https://github.com/jamescurtin))
* 대입 중 유효성 검사기의 `cls` 인수 수정 ([#1172](https://github.com/pydantic/pydantic/pull/1172), [@samuelcolvin](https://github.com/samuelcolvin))
* `PaymentCardNumber`의 Luhn 알고리즘 완성 ([#1166](https://github.com/pydantic/pydantic/pull/1166), [@cuencandres](https://github.com/cuencandres))
* 사용자 정의 데이터 타입처럼 `__get_validators__`를 구현하는 제네릭 지원 추가 ([#1159](https://github.com/pydantic/pydantic/pull/1159), [@tiangolo](https://github.com/tiangolo))
* `Iterable`을 통한 무한 제너레이터 지원 추가 ([#1152](https://github.com/pydantic/pydantic/pull/1152), [@tiangolo](https://github.com/tiangolo))
* 첫 문자 뒤에 `+`, `-`, `.`이 있는 스킴을 허용하도록 `url_regex` 수정 ([#1142](https://github.com/pydantic/pydantic/pull/1142), [@samuelcolvin](https://github.com/samuelcolvin))
* `version_info()`를 `version.py`로 이동하고 이슈에서 사용하도록 제안 ([#1138](https://github.com/pydantic/pydantic/pull/1138), [@samuelcolvin](https://github.com/samuelcolvin))
* 일부 모듈 로딩과 정규식 컴파일을 지연시켜 pydantic 임포트 시간을 약 50% 개선 ([#1127](https://github.com/pydantic/pydantic/pull/1127), [@samuelcolvin](https://github.com/samuelcolvin))
* cython에서 `EmailStr`와 `NameEmail`이 자기 자신의 인스턴스를 받도록 수정 ([#1126](https://github.com/pydantic/pydantic/pull/1126), [@koxudaxi](https://github.com/koxudaxi))
* `Config.schema_extra` 콜러블에 모델 클래스 전달 ([#1125](https://github.com/pydantic/pydantic/pull/1125), [@therefromhere](https://github.com/therefromhere))
* URL의 사용자 이름과 비밀번호 정규식 수정 ([#1115](https://github.com/pydantic/pydantic/pull/1115), [@samuelcolvin](https://github.com/samuelcolvin))
* 중첩된 제네릭 모델 지원 추가 ([#1104](https://github.com/pydantic/pydantic/pull/1104), [@dmontagu](https://github.com/dmontagu))
* mypy의 "implicit reexport" 오류를 막기 위해 `__init__.py`에 `__all__` 추가 ([#1072](https://github.com/pydantic/pydantic/pull/1072), [@samuelcolvin](https://github.com/samuelcolvin))
* `BaseSettings`에서 "dotenv" 파일 사용 지원 추가 ([#1011](https://github.com/pydantic/pydantic/pull/1011), [@acnebs](https://github.com/acnebs))

## v1.3 (2019-12-21)

* `__pydantic_model__` 기능을 사용하여 데이터클래스를 처리하도록 `schema`와 `schema_model` 변경 ([#792](https://github.com/pydantic/pydantic/pull/792), [@aviramha](https://github.com/aviramha))
* 키워드 `skip_on_failure=True`를 사용하여 값 유효성 검사가 실패하면 `root_validator`를 건너뛰는 옵션 추가 ([#1049](https://github.com/pydantic/pydantic/pull/1049), [@aviramha](https://github.com/aviramha))
* 생성된 스키마를 후처리할 수 있도록 `Config.schema_extra`에 콜러블 허용 ([#1054](https://github.com/pydantic/pydantic/pull/1054), [@selimb](https://github.com/selimb))
* mypy를 버전 0.750으로 업데이트 ([#1057](https://github.com/pydantic/pydantic/pull/1057), [@dmontagu](https://github.com/dmontagu))
* Cython을 속여 str의 서브클래스화를 허용하게 함 ([#1061](https://github.com/pydantic/pydantic/pull/1061), [@skewty](https://github.com/skewty))
* `__schema_attributes__` 어트리뷰트가 `True`가 아니면 타입 어트리뷰트가 스키마에 추가되지 않게 함 ([#1064](https://github.com/pydantic/pydantic/pull/1064), [@samuelcolvin](https://github.com/samuelcolvin))
* `Config.json_loads`를 사용하도록 `BaseModel.parse_file` 변경 ([#1067](https://github.com/pydantic/pydantic/pull/1067), [@kierandarcy](https://github.com/kierandarcy))
* 선택적 `Json` 필드 수정 ([#1073](https://github.com/pydantic/pydantic/pull/1073), [@volker48](https://github.com/volker48))
* cython으로 컴파일할 때 사용하는 기본 스레드 수를 하나로 변경하고, `CYTHON_NTHREADS` 환경 변수로 재정의할 수 있도록 허용 ([#1074](https://github.com/pydantic/pydantic/pull/1074), [@samuelcolvin](https://github.com/samuelcolvin))
* Pydantic의 CI 테스트 중 FastAPI 테스트 실행 ([#1075](https://github.com/pydantic/pydantic/pull/1075), [@tiangolo](https://github.com/tiangolo))
* 나의 mypy 엄격성 제약과 그에 따른 타입 어노테이션 조정 ([#1077](https://github.com/pydantic/pydantic/pull/1077), [@samuelcolvin](https://github.com/samuelcolvin))
* "값의 동등성"을 허용하도록 SecretStr와 SecretBytes에 `__eq__` 추가 ([#1079](https://github.com/pydantic/pydantic/pull/1079), [@sbv-trueenergy](https://github.com/sbv-trueenergy))
* 중첩된 None의 경우 스키마 생성 수정 ([#1088](https://github.com/pydantic/pydantic/pull/1088), [@lutostag](https://github.com/lutostag))
* 시퀀스류 객체에 대한 일관된 확인 ([#1090](https://github.com/pydantic/pydantic/pull/1090), [@samuelcolvin](https://github.com/samuelcolvin))
* `env_prefix`와 함께 사용할 때 `BaseSettings`의 `Config` 상속 수정 ([#1091](https://github.com/pydantic/pydantic/pull/1091), [@samuelcolvin](https://github.com/samuelcolvin))
* `field_class_to_schema*`와 충돌하던 `__modify_schema__` 수정 ([#1102](https://github.com/pydantic/pydantic/pull/1102), [@samuelcolvin](https://github.com/samuelcolvin))
* 문서: `BaseSettings` 서브클래스의 어트리뷰트를 채울 때 대소문자를 구분하는 환경 변수 이름에 대한 설명 수정 ([#1105](https://github.com/pydantic/pydantic/pull/1105), [@tribals](https://github.com/tribals))
* 문서에서 django-rest-framework 벤치마크의 이름 변경 ([#1119](https://github.com/pydantic/pydantic/pull/1119), [@frankie567](https://github.com/frankie567))

## v1.2 (2019-11-28)

* **호환성을 깰 수 있는 변경:** `name: Optional[AnyType] = Field(...)`로 필수 `Optional` 지원을 추가하고, `required` 매개변수 값을 보존하도록 `ModelField` 생성을 리팩터링, [#1031](https://github.com/pydantic/pydantic/pull/1031) - [@tiangolo](https://github.com/tiangolo) 님. 자세한 내용은 [여기](https://pydantic.dev/docs/validation/1.10/usage/models/#required-optional-fields)를 참고하세요
* `cattrs` 벤치마크 추가 ([#513](https://github.com/pydantic/pydantic/pull/513), [@sebastianmika](https://github.com/sebastianmika))
* `dict()` 등에 `exclude_none` 옵션 추가 ([#587](https://github.com/pydantic/pydantic/pull/587), [@niknetniko](https://github.com/niknetniko))
* `valideer` 벤치마크 추가 ([#670](https://github.com/pydantic/pydantic/pull/670), [@gsakkis](https://github.com/gsakkis))
* 데이터를 pydantic과 호환되는 임의의 타입으로 그때그때 파싱하는 `parse_obj_as`와 `parse_file_as` 함수 추가 ([#934](https://github.com/pydantic/pydantic/pull/934), [@dmontagu](https://github.com/dmontagu))
* 유효성 검사기를 재사용할 수 있도록 유효성 검사기에 `allow_reuse` 인수 추가 ([#940](https://github.com/pydantic/pydantic/pull/940), [@dmontagu](https://github.com/dmontagu))
* 사용자 정의 루트 모델에 매핑 타입 지원 추가 ([#958](https://github.com/pydantic/pydantic/pull/958), [@dmontagu](https://github.com/dmontagu))
* 데이터클래스에 대한 Mypy 플러그인 지원 ([#966](https://github.com/pydantic/pydantic/pull/966), [@koxudaxi](https://github.com/koxudaxi))
* 데이터클래스의 기본 팩토리 지원 추가 ([#968](https://github.com/pydantic/pydantic/pull/968), [@ahirner](https://github.com/ahirner))
* 바이트 문자열(`1GB`)을 일반 바이트로 변환하는 `ByteSize` 타입 추가 ([#977](https://github.com/pydantic/pydantic/pull/977), [@dgasmith](https://github.com/dgasmith))
* `@root_validator(pre=True)`에 대한 mypy 불평 수정 ([#984](https://github.com/pydantic/pydantic/pull/984), [@samuelcolvin](https://github.com/samuelcolvin))
* pypi에 Python 3.8용 manylinux 바이너리를 추가하고 manylinux2010도 지원 ([#994](https://github.com/pydantic/pydantic/pull/994), [@samuelcolvin](https://github.com/samuelcolvin))
* ByteSize를 다른 단위로 변환하는 기능 추가 ([#995](https://github.com/pydantic/pydantic/pull/995), [@dgasmith](https://github.com/dgasmith))
* 모델의 `__str__`과 `__repr__` 상속 수정 ([#1022](https://github.com/pydantic/pydantic/pull/1022), [@samuelcolvin](https://github.com/samuelcolvin))
* 문서에 추천사 절 추가 ([#1025](https://github.com/pydantic/pydantic/pull/1025), [@sullivancolin](https://github.com/sullivancolin))
* Python 3.8에서 `typing.Literal` 지원 추가 ([#1026](https://github.com/pydantic/pydantic/pull/1026), [@dmontagu](https://github.com/dmontagu))

## v1.1.1 (2019-11-20)

* 서브모델에서 복합 필드를 사용하면 필드가 잘못 구성될 수 있던 버그 수정 ([#1015](https://github.com/pydantic/pydantic/pull/1015), [@samuelcolvin](https://github.com/samuelcolvin))

## v1.1 (2019-11-07)

* `BaseModel.__init__` 등의 타입 검사를 위한 mypy 플러그인 추가 ([#722](https://github.com/pydantic/pydantic/pull/722), [@dmontagu](https://github.com/dmontagu))
* PyCharm 경고를 막기 위해 `GenericModel.__class_getitem__`의 반환 타입 힌트 변경 ([#936](https://github.com/pydantic/pydantic/pull/936), [@dmontagu](https://github.com/dmontagu))
* `None`을 허용하도록 `Any` 사용을 수정하고, `TypeVar`도 지원하여 `Dict`와 `List` 같은 매개변수화되지 않은 컬렉션 타입의 사용을 허용 ([#962](https://github.com/pydantic/pydantic/pull/962), [@samuelcolvin](https://github.com/samuelcolvin))
* 복합 중첩 타입의 스키마 생성을 수정하기 위해 하위 필드에 `FieldInfo` 설정 ([#965](https://github.com/pydantic/pydantic/pull/965), [@samuelcolvin](https://github.com/samuelcolvin))

## v1.0 (2019-10-23)

* **호환성을 깨는 변경:** `Model.fields` 프로퍼티를 사용 중단. 대신 `Model.__fields__`를 사용하세요 ([#883](https://github.com/pydantic/pydantic/pull/883), [@samuelcolvin](https://github.com/samuelcolvin))
* **호환성을 깨는 변경:** `alias_generator`를 사용하는 경우를 포함하여 자식 모델의 별칭이 부모의 별칭을 재정의하도록 별칭 우선순위 변경 ([#904](https://github.com/pydantic/pydantic/pull/904), [@samuelcolvin](https://github.com/samuelcolvin))
* **호환성을 깨는 변경:** `skip_defaults`의 이름을 `exclude_unset`으로 바꾸고, 실제 기본값을 제외하는 기능 추가 ([#915](https://github.com/pydantic/pydantic/pull/915), [@dmontagu](https://github.com/dmontagu))
* 확장된 `BaseModel` 클래스에서 `__init_subclass__`가 사용자 정의 매개변수를 받을 수 있도록 `pydantic.main.ModelMetaclass.__new__`에 `**kwargs` 추가 ([#867](https://github.com/pydantic/pydantic/pull/867), [@retnikt](https://github.com/retnikt))
* 기본값이 있는 타입의 필드 수정 ([#880](https://github.com/pydantic/pydantic/pull/880), [@koxudaxi](https://github.com/koxudaxi))
* 설정 모델에 `env` 대신 `alias`가 사용되면 `DeprecationWarning` 대신 `FutureWarning` 사용 ([#881](https://github.com/pydantic/pydantic/pull/881), [@samuelcolvin](https://github.com/samuelcolvin))
* `BaseSettings` 상속과 `alias`가 `None`으로 설정되던 문제 수정 ([#882](https://github.com/pydantic/pydantic/pull/882), [@samuelcolvin](https://github.com/samuelcolvin))
* 모든 공개 클래스에서 일관되도록 `__repr__`과 `__str__` 메서드를 수정하고, python-devtools를 지원하기 위해 `__pretty__` 추가 ([#884](https://github.com/pydantic/pydantic/pull/884), [@samuelcolvin](https://github.com/samuelcolvin))
* `BaseSettings` 구성의 `case_insensitive`에 대한 사용 중단 경고 ([#885](https://github.com/pydantic/pydantic/pull/885), [@samuelcolvin](https://github.com/samuelcolvin))
* 초기화 인수를 나눌 수 있도록, `BaseSettings`에서 병합했을 때 유효한 객체가 되는 한 환경 변수와 코드 안의 값을 재귀적으로 병합 ([#888](https://github.com/pydantic/pydantic/pull/888), [@idmitrievsky](https://github.com/idmitrievsky))
* 비밀 타입 예제 변경 ([#890](https://github.com/pydantic/pydantic/pull/890), [@ashears](https://github.com/ashears))
* 더 사용하기 쉽도록 `Model.construct()`의 시그니처를 변경하고 `construct()` 사용법 문서화 ([#898](https://github.com/pydantic/pydantic/pull/898), [@samuelcolvin](https://github.com/samuelcolvin))
* `construct()` 메서드의 예제 추가 ([#907](https://github.com/pydantic/pydantic/pull/907), [@ashears](https://github.com/ashears))
* 복합 타입에서 `Field` 제약 조건의 사용을 개선하고, 제약 조건을 강제할 수 없으면 오류를 발생시키며, 스키마에서 줄임표가 있는 튜플 `Tuple[X, ...]`, `Sequence`, `FrozenSet`도 지원 ([#909](https://github.com/pydantic/pydantic/pull/909), [@samuelcolvin](https://github.com/samuelcolvin))
* bool의 누락된 유효한 값에 대한 문서 업데이트 ([#911](https://github.com/pydantic/pydantic/pull/911), [@trim21](https://github.com/trim21))
* `ModelField`의 `str`/`repr` 로직 개선 ([#912](https://github.com/pydantic/pydantic/pull/912), [@samuelcolvin](https://github.com/samuelcolvin))
* `ConstrainedList`를 수정하고, `Field()`의 `min_items`와 `max_items` 인수를 반영하도록 스키마 생성 업데이트 ([#917](https://github.com/pydantic/pydantic/pull/917), [@samuelcolvin](https://github.com/samuelcolvin))
* `dict()`의 `include`와 `exclude` 인수에 추상 집합(예: dict 키) 허용 ([#921](https://github.com/pydantic/pydantic/pull/921), [@samuelcolvin](https://github.com/samuelcolvin))
* `pydantic_encoder`를 사용하여 `ValidationError.json()`의 JSON 직렬화 오류 수정 ([#922](https://github.com/pydantic/pydantic/pull/922), [@samuelcolvin](https://github.com/samuelcolvin))
* `remove_untouched` 사용법을 명확히 하고, 유효성 검사기가 없는 타입의 오류 메시지 개선 ([#926](https://github.com/pydantic/pydantic/pull/926), [@retnikt](https://github.com/retnikt))

## v1.0b2 (2019-10-07)

* mypy 오류 없이 기본값을 사용할 수 있도록 `StrictBool`의 타입 검사를 `bool`로 표시 ([#690](https://github.com/pydantic/pydantic/pull/690), [@dmontagu](https://github.com/dmontagu))
* 문서 빌드를 sphinx에서 mkdocs로 옮기고 문서의 상당 부분을 다시 작성 ([#856](https://github.com/pydantic/pydantic/pull/856), [@samuelcolvin](https://github.com/samuelcolvin))
* `GenericModel` 서브클래스의 사용자 정의 이름 규칙 지원 추가 ([#859](https://github.com/pydantic/pydantic/pull/859), [@dmontagu](https://github.com/dmontagu))
* 테스트 커버리지에서 제외할 줄에 `if TYPE_CHECKING:` 추가 ([#874](https://github.com/pydantic/pydantic/pull/874), [@dmontagu](https://github.com/dmontagu))
* `allow_population_by_alias`의 이름을 `allow_population_by_field_name`으로 바꾸고 그에 관한 불필요한 경고 제거 ([#875](https://github.com/pydantic/pydantic/pull/875), [@samuelcolvin](https://github.com/samuelcolvin))

## v1.0b1 (2019-10-01)

* **호환성을 깨는 변경:** `Schema`의 이름을 `Field`로 바꾸고, mypy를 만족시키기 위해 함수로 만듦 ([#577](https://github.com/pydantic/pydantic/pull/577), [@samuelcolvin](https://github.com/samuelcolvin))
* **호환성을 깨는 변경:** `bool`의 파싱 동작 수정 ([#617](https://github.com/pydantic/pydantic/pull/617), [@dmontagu](https://github.com/dmontagu))
* **호환성을 깨는 변경:** `get_validators`는 더 이상 인식되지 않으므로 `__get_validators__`를 사용하세요. `Config.ignore_extra`와 `Config.allow_extra`는 더 이상 인식되지 않으므로 `Config.extra`를 사용하세요 ([#720](https://github.com/pydantic/pydantic/pull/720), [@samuelcolvin](https://github.com/samuelcolvin))
* **호환성을 깨는 변경:** `BaseSettings`의 기본 구성 설정 수정. `case_insensitive`의 이름을 `case_sensitive`로 바꾸고 기본값을 `case_sensitive = False`로 변경했으며, `env_prefix`의 기본값을 `''`(즉 접두사 없음)로 변경했습니다 ([#721](https://github.com/pydantic/pydantic/pull/721), [@dmontagu](https://github.com/dmontagu))
* **호환성을 깨는 변경:** `root_validator`를 구현하고 루트 오류의 이름을 `__obj__`에서 `__root__`로 변경 ([#729](https://github.com/pydantic/pydantic/pull/729), [@samuelcolvin](https://github.com/samuelcolvin))
* **호환성을 깨는 변경:** 서브모델이 더 이상 딕셔너리로 변환되지 않도록 `dict(model)`의 동작 변경 ([#733](https://github.com/pydantic/pydantic/pull/733), [@samuelcolvin](https://github.com/samuelcolvin))
* **호환성을 깨는 변경:** `post_init_post_parse`에 `initvars` 지원 추가 ([#748](https://github.com/pydantic/pydantic/pull/748), [@Raphael-C-Almeida](https://github.com/Raphael-C-Almeida))
* **호환성을 깨는 변경:** 사용자 정의 루트가 있는 모델에서 `BaseModel.json()`이 `__root__` 키만 직렬화하도록 함 ([#752](https://github.com/pydantic/pydantic/pull/752), [@dmontagu](https://github.com/dmontagu))
* **호환성을 깨는 변경:** `URL` 파싱 로직을 완전히 다시 작성 ([#755](https://github.com/pydantic/pydantic/pull/755), [@samuelcolvin](https://github.com/samuelcolvin))
* **호환성을 깨는 변경:** 서브클래스에 제공되지 않은 경우 필드 결정을 위해 상위 클래스의 어노테이션 보존 ([#757](https://github.com/pydantic/pydantic/pull/757), [@dmontagu](https://github.com/dmontagu))
* **호환성을 깨는 변경:** `BaseSettings`는 이제 읽을 환경 변수를 정의할 때 별칭이 아니라 특수한 `env` 설정을 사용 ([#847](https://github.com/pydantic/pydantic/pull/847), [@samuelcolvin](https://github.com/samuelcolvin))
* 유효성 검사기 안의 `assert` 문 지원 추가 ([#653](https://github.com/pydantic/pydantic/pull/653), [@abdusco](https://github.com/abdusco))
* `pydantic.dataclasses.dataclass` 사용과 `pydantic.BaseModel`의 서브클래스화를 명시하도록 문서 업데이트 ([#710](https://github.com/pydantic/pydantic/pull/710), [@maddosaurus](https://github.com/maddosaurus))
* `Config`의 `json_loads`와 `json_dumps` 프로퍼티를 통한 사용자 정의 JSON 디코딩 및 인코딩 허용 ([#714](https://github.com/pydantic/pydantic/pull/714), [@samuelcolvin](https://github.com/samuelcolvin))
* 모든 어노테이션된 필드가 선언된 순서대로 나타나도록 함 ([#715](https://github.com/pydantic/pydantic/pull/715), [@dmontagu](https://github.com/dmontagu))
* `mypy` 통합 테스트에 pytest 사용 ([#735](https://github.com/pydantic/pydantic/pull/735), [@dmontagu](https://github.com/dmontagu))
* `ErrorWrapper`에 `__repr__` 메서드 추가 ([#738](https://github.com/pydantic/pydantic/pull/738), [@samuelcolvin](https://github.com/samuelcolvin))
* 데이터클래스에서 `FrozenSet` 멤버 지원을 추가하고, Pydantic이 지원하지 않는 `typing` 모듈의 타입을 사용하려 할 때의 오류 개선 ([#745](https://github.com/pydantic/pydantic/pull/745), [@djpetti](https://github.com/djpetti))
* Pycharm 플러그인 문서 추가 ([#750](https://github.com/pydantic/pydantic/pull/750), [@koxudaxi](https://github.com/koxudaxi))
* 문서의 깨진 예제 수정 ([#753](https://github.com/pydantic/pydantic/pull/753), [@dmontagu](https://github.com/dmontagu))
* 타이핑 관련 객체를 `pydantic.typing`으로 이동 ([#761](https://github.com/pydantic/pydantic/pull/761), [@samuelcolvin](https://github.com/samuelcolvin))
* `ErrorWrapper`, `ValidationError`, datetime 파싱의 사소한 성능 개선 ([#763](https://github.com/pydantic/pydantic/pull/763), [@samuelcolvin](https://github.com/samuelcolvin))
* `datetime`/`date`/`time`/`timedelta` 타입 개선: 더 자세한 오류, 오류를 `type_error`가 아닌 `value_error`로 변경, 바이트 지원 ([#766](https://github.com/pydantic/pydantic/pull/766), [@samuelcolvin](https://github.com/samuelcolvin))
* 허용 값이 여러 개인 `Literal` 타입의 오류 메시지 수정 ([#770](https://github.com/pydantic/pydantic/pull/770), [@dmontagu](https://github.com/dmontagu))
* 밑줄을 공백으로 변환하여 JSON 스키마에서 자동 생성되는 `title` 필드 개선 ([#772](https://github.com/pydantic/pydantic/pull/772), [@skewty](https://github.com/skewty))
* 데이터클래스에서 `mypy --no-implicit-reexport`를 지원하고, pydantic 자체에서도 `--no-implicit-reexport` 준수 ([#783](https://github.com/pydantic/pydantic/pull/783), [@samuelcolvin](https://github.com/samuelcolvin))
* `PaymentCardNumber` 타입 추가 ([#790](https://github.com/pydantic/pydantic/pull/790), [@matin](https://github.com/matin))
* 리스트의 const 유효성 검사 수정 ([#794](https://github.com/pydantic/pydantic/pull/794), [@hmvp](https://github.com/hmvp))
* 추가 필드를 허용하지 않는 모델의 스키마에서 `additionalProperties`를 false로 설정 ([#796](https://github.com/pydantic/pydantic/pull/796), [@Code0x58](https://github.com/Code0x58))
* `EmailStr` 유효성 검사 메서드가 이제 RFC 5321에 따라 로컬 부분의 대소문자를 구분하여 반환 ([#798](https://github.com/pydantic/pydantic/pull/798), [@henriklindgren](https://github.com/henriklindgren))
* `ConstrainedFloat`, `ConstrainedInt`, `ConstrainedStr`에 엄격성을 검사하는 기능을 추가하고 `StrictFloat`와 `StrictInt` 클래스 추가 ([#799](https://github.com/pydantic/pydantic/pull/799), [@DerRidda](https://github.com/DerRidda))
* `None`과 `Optional`의 처리를 개선하고, 유효성 검사기에서 `whole`을 `each_item`으로 교체(의미는 반대, 기본값 `False`) ([#803](https://github.com/pydantic/pydantic/pull/803), [@samuelcolvin](https://github.com/samuelcolvin))
* `Type[T]` 타입 힌트 지원 추가 ([#807](https://github.com/pydantic/pydantic/pull/807), [@timonbimon](https://github.com/timonbimon))
* `change_exceptions`를 제거하여 성능을 개선하고 pydantic 오류가 구성되는 방식 변경 ([#819](https://github.com/pydantic/pydantic/pull/819), [@samuelcolvin](https://github.com/samuelcolvin))
* 파싱 중 `BaseModel` 타입 모델 필드가 `ValidationError`를 일으킬 때의 오류 메시지 수정 ([#820](https://github.com/pydantic/pydantic/pull/820), [@dmontagu](https://github.com/dmontagu))
* `Config`에서 `getter_dict`를 허용하고, `GetterDict`를 `Mapping` 객체에 더 가깝게 수정하여 다루기 쉽게 함 ([#821](https://github.com/pydantic/pydantic/pull/821), [@samuelcolvin](https://github.com/samuelcolvin))
* 기본 `GenericModel` 클래스에서만 `TypeVar` 매개변수 확인 ([#842](https://github.com/pydantic/pydantic/pull/842), [@zpencerq](https://github.com/zpencerq))
* 이름 변경: `Model._schema_cache` -> `Model.__schema_cache__`, `Model._json_encoder` -> `Model.__json_encoder__`, `Model._custom_root_type` -> `Model.__custom_root_type__` ([#851](https://github.com/pydantic/pydantic/pull/851), [@samuelcolvin](https://github.com/samuelcolvin))

## v0.32.2 (2019-08-17)

(문서는 [여기](https://5d584fcca7c9b70007d1c997--pydantic-docs.netlify.com)에서 볼 수 있습니다)

* 데이터클래스 상속에서 `__post_init__` 사용 수정, 다음 이슈 수정 ([#739](https://github.com/pydantic/pydantic/pull/739), [@samuelcolvin](https://github.com/samuelcolvin))
* GenericModels 클래스의 필수 필드 유효성 검사 수정 ([#742](https://github.com/pydantic/pydantic/pull/742), [@amitbl](https://github.com/amitbl))
* `GenericModel` 필드에 사용자 정의 `Schema`를 정의하는 문제 수정 ([#754](https://github.com/pydantic/pydantic/pull/754), [@amitbl](https://github.com/amitbl))

## v0.32.1 (2019-08-08)

* `validate_assignment`가 켜져 있을 때 추가 필드를 유효성 검사하지 않음 ([#724](https://github.com/pydantic/pydantic/pull/724), [@YaraslauZhylko](https://github.com/YaraslauZhylko))

## v0.32 (2019-08-06)

* `ValidationError` 오류 메시지에 모델 이름 추가 ([#676](https://github.com/pydantic/pydantic/pull/676), [@dmontagu](https://github.com/dmontagu))
* **호환성을 깨는 변경**: `BaseModel`에서 `__getattr__`을 제거하고 `__values__`의 이름을 `__dict__`로 변경, `__values__` 어트리뷰트 사용 시 사용 중단 경고, 어트리뷰트 접근 속도 최대 14배 향상 ([#712](https://github.com/pydantic/pydantic/pull/712), [@Bobronium](https://github.com/Bobronium))
* Python 3.6에서 (자기 참조 어노테이션을 제외한) `ForwardRef` 지원 ([#706](https://github.com/pydantic/pydantic/pull/706), [@koxudaxi](https://github.com/koxudaxi))
* `Config` 하위 클래스에 `schema_extra` 구현 ([#663](https://github.com/pydantic/pydantic/pull/663), [@tiangolo](https://github.com/tiangolo))

## v0.31.1 (2019-07-31)

* `EnumError`의 json 생성 수정 ([#697](https://github.com/pydantic/pydantic/pull/697), [@dmontagu](https://github.com/dmontagu))
* 수많은 의존성 업데이트

## v0.31 (2019-07-24)

* 부동소수점 `multiple_of` 값 지원 개선 ([#652](https://github.com/pydantic/pydantic/pull/652), [@justindujardin](https://github.com/justindujardin))
* `NewType`과 `Literal`의 스키마 생성 수정 ([#649](https://github.com/pydantic/pydantic/pull/649), [@dmontagu](https://github.com/dmontagu))
* `alias_generator`와 필드 구성의 충돌 수정 ([#645](https://github.com/pydantic/pydantic/pull/645), [@gmetzker](https://github.com/gmetzker), [#658](https://github.com/pydantic/pydantic/pull/658), [@Bobronium](https://github.com/Bobronium))
* `EnumError`의 더 자세한 메시지 ([#673](https://github.com/pydantic/pydantic/pull/673), [@dmontagu](https://github.com/dmontagu))
* `dict`, `json`, `copy`에 고급 exclude 지원 추가 ([#648](https://github.com/pydantic/pydantic/pull/648), [@Bobronium](https://github.com/Bobronium))
* 구체적으로 매개변수화된 필드가 있는 모델에서 `GenericModel`의 버그 수정 ([#672](https://github.com/pydantic/pydantic/pull/672), [@dmontagu](https://github.com/dmontagu))
* `Literal` 타입 문서 추가 ([#651](https://github.com/pydantic/pydantic/pull/651), [@dmontagu](https://github.com/dmontagu))
* 사용자 정의 디스크립터 지원을 위해 `Config.keep_untouched` 추가 ([#679](https://github.com/pydantic/pydantic/pull/679), [@Bobronium](https://github.com/Bobronium))
* 모델 설명을 가져올 때 내부적으로 `inspect.cleandoc` 사용 ([#657](https://github.com/pydantic/pydantic/pull/657), [@tiangolo](https://github.com/tiangolo))
* 스키마 생성에 `Color` 추가 ([@euri10](https://github.com/euri10))
* Literal 타입 문서 추가 ([#651](https://github.com/pydantic/pydantic/pull/651), [@dmontagu](https://github.com/dmontagu))

## v0.30.1 (2019-07-15)

* `self`를 매개변수로 계속 허용하면서, `__init__`을 상속하고 변경하는 중첩된 클래스가 올바르게 처리되도록 수정 ([#644](https://github.com/pydantic/pydantic/pull/644), [@lnaden](https://github.com/lnaden), [@dgasmith](https://github.com/dgasmith))

## v0.30 (2019-07-07)

* 코드에서 작은따옴표 강제 ([#612](https://github.com/pydantic/pydantic/pull/612), [@samuelcolvin](https://github.com/samuelcolvin))
* 데이터클래스 상속과 `__post_init__`의 무한 재귀 수정 ([#606](https://github.com/pydantic/pydantic/pull/606), [@Hanaasagi](https://github.com/Hanaasagi))
* `GenericModel`의 기본값 수정 ([#610](https://github.com/pydantic/pydantic/pull/610), [@dmontagu](https://github.com/dmontagu))
* 자기 참조 모델에는 Python 3.7 이상이 필요함을 명확히 함 ([#616](https://github.com/pydantic/pydantic/pull/616), [@vlcinsky](https://github.com/vlcinsky))
* 타입에 대한 truncate 수정 ([#611](https://github.com/pydantic/pydantic/pull/611), [@dmontagu](https://github.com/dmontagu))
* `alias_generator` 지원 추가 ([#622](https://github.com/pydantic/pydantic/pull/622), [@Bobronium](https://github.com/Bobronium))
* 매개변수화되지 않은 제네릭 타입의 스키마 생성 수정 ([#625](https://github.com/pydantic/pydantic/pull/625), [@dmontagu](https://github.com/dmontagu))
* 같은 모델에 대한 다중/순환 참조가 있을 때의 스키마 생성 수정 ([#621](https://github.com/pydantic/pydantic/pull/621), [@tiangolo](https://github.com/tiangolo), [@wongpat](https://github.com/wongpat))
* 사용자 정의 루트 타입 지원 ([#628](https://github.com/pydantic/pydantic/pull/628), [@koxudaxi](https://github.com/koxudaxi))
* `parse_obj`에서 필드 이름으로 `self` 지원 ([#632](https://github.com/pydantic/pydantic/pull/632), [@samuelcolvin](https://github.com/samuelcolvin))

## v0.29 (2019-06-19)

* dataclasses.InitVar 지원 ([#592](https://github.com/pydantic/pydantic/pull/592), [@pfrederiks](https://github.com/pfrederiks))
* 어트리뷰트의 어노테이션에 여러 타입을 정의할 때의 `Union` 사용법을 설명하고, 타입 순서가 제공된 값의 마샬링에 어떤 영향을 줄 수 있는지 보여 주도록 문서 업데이트 ([#594](https://github.com/pydantic/pydantic/pull/594), [@somada141](https://github.com/somada141))
* `conlist` 타입 추가 ([#583](https://github.com/pydantic/pydantic/pull/583), [@hmvp](https://github.com/hmvp))
* 제네릭 지원 추가 ([#595](https://github.com/pydantic/pydantic/pull/595), [@dmontagu](https://github.com/dmontagu))

## v0.28 (2019-06-06)

* Python 3.7에서 순환 참조가 있는 모델을 사용할 때의 JSON 스키마 생성 지원 수정 ([#572](https://github.com/pydantic/pydantic/pull/572), [@tiangolo](https://github.com/tiangolo))
* 데이터클래스에서 `__post_init_post_parse__` 지원 ([#567](https://github.com/pydantic/pydantic/pull/567), [@sevaho](https://github.com/sevaho))
* 데이터클래스를 JSON으로 덤프할 수 있도록 허용 ([#575](https://github.com/pydantic/pydantic/pull/575), [@samuelcolvin](https://github.com/samuelcolvin), [@DanielOberg](https://github.com/DanielOberg))
* ORM 모드 ([#562](https://github.com/pydantic/pydantic/pull/562), [@samuelcolvin](https://github.com/samuelcolvin))
* ipython에서 `pydantic.compiled` 수정 ([#573](https://github.com/pydantic/pydantic/pull/573), [@dmontagu](https://github.com/dmontagu), [@samuelcolvin](https://github.com/samuelcolvin))
* `StrictBool` 타입 추가 ([#579](https://github.com/pydantic/pydantic/pull/579), [@cazgp](https://github.com/cazgp))

## v0.27 (2019-05-30)

* **호환성을 깨는 변경**  유효성 검사 전에 데이터클래스의 원래 `__post_init__`을 실행하는 `_pydantic_post_init` ([#560](https://github.com/pydantic/pydantic/pull/560), [@HeavenVolkoff](https://github.com/HeavenVolkoff))
* 매개변수가 지정되지 않은 제네릭 타입의 처리 수정 ([#550](https://github.com/pydantic/pydantic/pull/550), [@dmontagu](https://github.com/dmontagu))
* **호환성을 깨는 변경**(가능성 있음): **cython**으로 컴파일된 첫 릴리스입니다. 문서를 참고하고, 문제가 생기면 이슈를 제출해 주세요

## v0.27.0a1 (2019-05-26)

* `list`, `tuple`, `set`의 JSON 스키마 수정 ([#540](https://github.com/pydantic/pydantic/pull/540), [@tiangolo](https://github.com/tiangolo))
* cython으로 컴파일, `manylinux` 바이너리, 그 밖의 몇 가지 성능 개선 ([#548](https://github.com/pydantic/pydantic/pull/548), [@samuelcolvin](https://github.com/samuelcolvin))

## v0.26 (2019-05-22)

* `IPvAnyAddress`, `IPvAnyInterface`, `IPvAnyNetwork`의 스키마 생성 수정 ([#498](https://github.com/pydantic/pydantic/pull/498), [@pilosus](https://github.com/pilosus))
* 가변 길이 튜플 지원 수정 ([#495](https://github.com/pydantic/pydantic/pull/495), [@pilosus](https://github.com/pilosus))
* `create_model`의 반환 타입 힌트 수정 ([#526](https://github.com/pydantic/pydantic/pull/526), [@dmontagu](https://github.com/dmontagu))
* **호환성을 깨는 변경:** 별칭을 통해 설정된 값을 건너뛰던 `.dict(skip_keys=True)` 수정(항상 `Tuple[Dict[str, Any], Set[str], Optional[ValidationError]]`를 반환하도록 `validate_model()`을 변경하는 것이 포함됨) ([#517](https://github.com/pydantic/pydantic/pull/517), [@sommd](https://github.com/sommd))
* `IPv4Address`, `IPv6Address`, `IPv4Interface`, `IPv6Interface`, `IPv4Network`, `IPv6Network`의 스키마 생성 수정 ([#532](https://github.com/pydantic/pydantic/pull/532), [@euri10](https://github.com/euri10))
* `Color` 타입 추가 ([#504](https://github.com/pydantic/pydantic/pull/504), [@pilosus](https://github.com/pilosus), [@samuelcolvin](https://github.com/samuelcolvin))

## v0.25 (2019-05-05)

* 자기 참조 모델과 어노테이션에 관한 문서 개선 ([#487](https://github.com/pydantic/pydantic/pull/487), [@theenglishway](https://github.com/theenglishway))
* 추가 키가 있을 때의 `.dict()` 수정 ([#490](https://github.com/pydantic/pydantic/pull/490), [@JaewonKim](https://github.com/JaewonKim))
* `Schema`에서 `const` 키워드 지원 ([#434](https://github.com/pydantic/pydantic/pull/434), [@Sean1708](https://github.com/Sean1708))

## v0.24 (2019-04-23)

* `Union` 같은 하위 타입에서 `ForwardRef` 처리 수정 ([#464](https://github.com/pydantic/pydantic/pull/464), [@tiangolo](https://github.com/tiangolo))
* 비밀 직렬화 수정 ([#465](https://github.com/pydantic/pydantic/pull/465), [@atheuz](https://github.com/atheuz))
* 데이터클래스의 사용자 정의 유효성 검사기 지원 ([#454](https://github.com/pydantic/pydantic/pull/454), [@primal100](https://github.com/primal100))
* dict류 객체를 처리하도록 `parse_obj` 수정 ([#472](https://github.com/pydantic/pydantic/pull/472), [@samuelcolvin](https://github.com/samuelcolvin))
* 중첩된 데이터클래스 기반 모델의 스키마 생성 수정 ([#474](https://github.com/pydantic/pydantic/pull/474), [@NoAnyLove](https://github.com/NoAnyLove))
* `Path`, `FilePath`, `DirectoryPath` 객체의 `json` 수정 ([#473](https://github.com/pydantic/pydantic/pull/473), [@mikegoodspeed](https://github.com/mikegoodspeed))

## v0.23 (2019-04-04)

* 기여 절의 문서 개선 ([#441](https://github.com/pydantic/pydantic/pull/441), [@pilosus](https://github.com/pilosus))
* 패키지에 관한 필수 정보를 포함하도록 README.rst 개선 ([#446](https://github.com/pydantic/pydantic/pull/446), [@pilosus](https://github.com/pilosus))
* `IntEnum` 지원 ([#444](https://github.com/pydantic/pydantic/pull/444), [@potykion](https://github.com/potykion))
* PyObject의 콜러블 값 수정 ([#409](https://github.com/pydantic/pydantic/pull/409), [@pilosus](https://github.com/pilosus))
* 업데이트 후 `black` 사용 중단 경고 수정 ([#451](https://github.com/pydantic/pydantic/pull/451), [@pilosus](https://github.com/pilosus))
* `ForwardRef` 수집 버그 수정 ([#450](https://github.com/pydantic/pydantic/pull/450), [@tigerwings](https://github.com/tigerwings))
* 특수화된 `ClassVars` 지원 ([#455](https://github.com/pydantic/pydantic/pull/455), [@tyrylu](https://github.com/tyrylu))
* `ipaddress` 타입의 JSON 직렬화 수정 ([#333](https://github.com/pydantic/pydantic/pull/333), [@pilosus](https://github.com/pilosus))
* `SecretStr`와 `SecretBytes` 타입 추가 ([#452](https://github.com/pydantic/pydantic/pull/452), [@atheuz](https://github.com/atheuz))

## v0.22 (2019-03-29)

* 표준 라이브러리 `ipaddress`의 `IPv{4,6,Any}Network`와 `IPv{4,6,Any}Interface` 타입 추가 ([#333](https://github.com/pydantic/pydantic/pull/333), [@pilosus](https://github.com/pilosus))
* `datetime` 타입 문서 추가 ([#386](https://github.com/pydantic/pydantic/pull/386), [@pilosus](https://github.com/pilosus))
* 데이터클래스 기반 모델의 스키마 생성 수정 ([#408](https://github.com/pydantic/pydantic/pull/408), [@pilosus](https://github.com/pilosus))
* 중첩된 모델의 경로 수정 ([#437](https://github.com/pydantic/pydantic/pull/437), [@kataev](https://github.com/kataev))
* `Sequence` 지원 추가 ([#304](https://github.com/pydantic/pydantic/pull/304), [@pilosus](https://github.com/pilosus))

## v0.21.0 (2019-03-15)

* `NoneIsNotAllowedError` 메시지의 오타 수정 ([#414](https://github.com/pydantic/pydantic/pull/414), [@YaraslauZhylko](https://github.com/YaraslauZhylko))
* `IPvAnyAddress`, `IPv4Address`, `IPv6Address` 타입 추가 ([#333](https://github.com/pydantic/pydantic/pull/333), [@pilosus](https://github.com/pilosus))

## v0.20.1 (2019-02-26)

* `parse_obj` 및 유사한 메서드의 타입 힌트 수정 ([#405](https://github.com/pydantic/pydantic/pull/405), [@erosennin](https://github.com/erosennin))
* 서브모델 유효성 검사 수정 ([#403](https://github.com/pydantic/pydantic/pull/403), [@samuelcolvin](https://github.com/samuelcolvin))
* `ValidationError.json`의 타입 힌트 바로잡음 ([#406](https://github.com/pydantic/pydantic/pull/406), [@layday](https://github.com/layday))

## v0.20.0 (2019-02-18)

* Python 3.8용 테스트 수정 ([#396](https://github.com/pydantic/pydantic/pull/396), [@samuelcolvin](https://github.com/samuelcolvin))
* 대화형 세션의 자동 완성을 위해 `dir` 메서드에 필드 추가 ([#398](https://github.com/pydantic/pydantic/pull/398), [@dgasmith](https://github.com/dgasmith))
* 데이터클래스에서 `ForwardRef`(따라서 `from __future__ import annotations`도) 지원 ([#397](https://github.com/pydantic/pydantic/pull/397), [@samuelcolvin](https://github.com/samuelcolvin))

## v0.20.0a1 (2019-02-13)

* **호환성을 깨는 변경**(가능성 있음): 유효성 검사기의 인수 파싱이 더 정교해졌습니다. 이제 `values`, `config`, `field`의 어떤 부분 집합이든 허용됩니다(예: `(cls, value, field)`). 다만 가변 키워드 인수("`**kwargs`")는 **반드시** `kwargs`라는 이름이어야 합니다 ([#388](https://github.com/pydantic/pydantic/pull/388), [@samuelcolvin](https://github.com/samuelcolvin))
* **호환성을 깨는 변경**: 명시적으로 설정되지 않은 필드를 건너뛸 수 있도록 `BaseModel.dict()`에 `skip_defaults` 인수 추가, `Model.construct()`의 시그니처 변경 ([#389](https://github.com/pydantic/pydantic/pull/389), [@dgasmith](https://github.com/dgasmith))
* PEP-561 지원을 위한 `py.typed` 마커 파일 추가 ([#391](https://github.com/pydantic/pydantic/pull/391), [@je-l](https://github.com/je-l))
* 다중 상속/믹스인에서 `extra` 동작 수정 ([#394](https://github.com/pydantic/pydantic/pull/394), [@YaraslauZhylko](https://github.com/YaraslauZhylko))

## v0.19.0 (2019-02-04)

* `Callable` 타입 힌트 지원, 다음 이슈 수정 ([#279](https://github.com/pydantic/pydantic/pull/279), [@proofit404](https://github.com/proofit404))
* `validator` 데코레이터가 있는 필드의 스키마 수정, 다음 이슈 수정 ([#375](https://github.com/pydantic/pydantic/pull/375), [@tiangolo](https://github.com/tiangolo))
* `ConstrainedDecimal`, `ConstrainedFloat`, `ConstrainedInt`와 관련 타입 `condecimal`, `confloat`, `conint`에 `multiple_of` 제약 조건 추가 ([#371](https://github.com/pydantic/pydantic/pull/371), [@StephenBrown2](https://github.com/StephenBrown2))
* `extra`를 선호하여 Config 필드 `ignore_extra`와 `allow_extra`를 사용 중단 ([#352](https://github.com/pydantic/pydantic/pull/352), [@liiight](https://github.com/liiight))
* 모든 함수에 타입 어노테이션을 추가하고 mypy로 완전히 테스트 ([#373](https://github.com/pydantic/pydantic/pull/373), [@samuelcolvin](https://github.com/samuelcolvin))
* `validate_all` 또는 `validate_always`에서 'missing' 오류 수정 ([#381](https://github.com/pydantic/pydantic/pull/381), [@samuelcolvin](https://github.com/samuelcolvin))
* date/datetime 파싱에서 초/밀리초를 가르는 기준을 `2e10`으로 변경 ([#385](https://github.com/pydantic/pydantic/pull/385), [@samuelcolvin](https://github.com/samuelcolvin))

## v0.18.2 (2019-01-22)

* `Optional` 필드의 스키마 생성 수정, 다음 이슈 수정 ([#361](https://github.com/pydantic/pydantic/pull/361), [@samuelcolvin](https://github.com/samuelcolvin))

## v0.18.1 (2019-01-17)

* `ConstrainedBytes`와 `conbytes` 타입 추가 ([#315](https://github.com/pydantic/pydantic/pull/315), [@Gr1N](https://github.com/Gr1N))
* 패키지 `.tar.gz`에 라이선스를 포함하도록 `MANIFEST.in` 추가 ([#358](https://github.com/pydantic/pydantic/pull/358), [@samuelcolvin](https://github.com/samuelcolvin))

## v0.18.0 (2019-01-13)

* **호환성을 깨는 변경**: 딕셔너리의 키에 유효성 검사기를 호출하지 않음 ([#254](https://github.com/pydantic/pydantic/pull/254), [@samuelcolvin](https://github.com/samuelcolvin))
* 기본값이 `None`이거나 타입이 선택적일 때 `always=True`인 유효성 검사기를 수정하고, 하위 필드에 `whole` 유효성 검사기가 호출되는 것도 방지, 다음 이슈 수정 ([#132](https://github.com/pydantic/pydantic/pull/132), [@samuelcolvin](https://github.com/samuelcolvin))
* 설정 우선순위에 관한 문서를 개선하고 쉽게 변경할 수 있도록 함 ([#343](https://github.com/pydantic/pydantic/pull/343), [@samuelcolvin](https://github.com/samuelcolvin))
* `ignore_extra=False`와 `allow_population_by_alias=True` 수정, 다음 이슈 수정 ([#257](https://github.com/pydantic/pydantic/pull/257), [@samuelcolvin](https://github.com/samuelcolvin))
* **호환성을 깨는 변경**: `BaseConfig`의 어트리뷰트 `min_anystr_length`와 `max_anystr_length`를 기본적으로 `None`으로 설정, 다음 이슈 수정 ([#349](https://github.com/pydantic/pydantic/pull/349), [#350](https://github.com/pydantic/pydantic/pull/350), [@tiangolo](https://github.com/tiangolo))
* 지연된 어노테이션 지원 추가 ([#348](https://github.com/pydantic/pydantic/pull/348), [@samuelcolvin](https://github.com/samuelcolvin))

## v0.17.0 (2018-12-27)

* 숫자로서의 `timedelta` 스키마 수정 ([#325](https://github.com/pydantic/pydantic/pull/325), [@tiangolo](https://github.com/tiangolo))
* 상속 후 유효성 검사기가 반복해서 호출되는 것을 방지 ([#327](https://github.com/pydantic/pydantic/pull/327), [@samuelcolvin](https://github.com/samuelcolvin))
* ipython에서 중복 유효성 검사기 확인을 방지, 다음 이슈 수정 ([#312](https://github.com/pydantic/pydantic/pull/312), [@samuelcolvin](https://github.com/samuelcolvin))
* 문서에 "Pydantic 사용하기" 절 추가 ([#323](https://github.com/pydantic/pydantic/pull/323), [@tiangolo](https://github.com/tiangolo), [#326](https://github.com/pydantic/pydantic/pull/326), [@samuelcolvin](https://github.com/samuelcolvin))
* `: dict`, `: list`, `: tuple`, `: set`으로 어노테이션된 필드의 스키마 생성 수정 ([#330](https://github.com/pydantic/pydantic/pull/330), [#335](https://github.com/pydantic/pydantic/pull/335), [@nkonin](https://github.com/nkonin))
* 스키마에서 dict 키로 제약 조건이 있는 문자열 지원 추가 ([#332](https://github.com/pydantic/pydantic/pull/332), [@tiangolo](https://github.com/tiangolo))
* 데이터클래스 데코레이터에 Config 클래스를 전달하는 것을 지원, [#276](https://github.com/pydantic/pydantic/pull/276) - [@jarekkar](https://github.com/jarekkar) 님(**호환성을 깨는 변경**: `validate_assignment` 인수를 `config`로 대체합니다)
* 중첩된 데이터클래스 지원 ([#334](https://github.com/pydantic/pydantic/pull/334), [@samuelcolvin](https://github.com/samuelcolvin))
* `PyObject`에서 `ImportError`가 발생할 때의 오류 개선 ([#309](https://github.com/pydantic/pydantic/pull/309), [@samuelcolvin](https://github.com/samuelcolvin))
* `get_validators`의 이름을 `__get_validators__`로 변경, 이전 이름 사용 시 사용 중단 경고 ([#338](https://github.com/pydantic/pydantic/pull/338), [@samuelcolvin](https://github.com/samuelcolvin))
* 필드에서 해당 어트리뷰트를 제외하여 `ClassVar` 지원 ([#184](https://github.com/pydantic/pydantic/pull/184), [@samuelcolvin](https://github.com/samuelcolvin))

## v0.16.1 (2018-12-10)

* 전달된 `__config__`를 올바르게 사용하도록 `create_model` 수정 ([#320](https://github.com/pydantic/pydantic/pull/320), [@hugoduncan](https://github.com/hugoduncan))

## v0.16.0 (2018-12-03)

* **호환성을 깨는 변경**: JSON 스키마 및 OpenAPI 사양과 호환되도록 스키마 생성 리팩터링 ([#308](https://github.com/pydantic/pydantic/pull/308), [@tiangolo](https://github.com/tiangolo))
* 기본 모델에서 최상위 스키마를 생성하도록 `schema` 모듈에 `schema` 추가 ([#308](https://github.com/pydantic/pydantic/pull/308), [@tiangolo](https://github.com/tiangolo))
* `str` 및 숫자 값의 유효성 검사를 선언할 수 있도록 `Schema` 클래스에 필드 추가 ([#311](https://github.com/pydantic/pydantic/pull/311), [@tiangolo](https://github.com/tiangolo))
* 필드에서 `_schema`의 이름을 `schema`로 변경 ([#318](https://github.com/pydantic/pydantic/pull/318), [@samuelcolvin](https://github.com/samuelcolvin))
* `BaseSettings` `Config`에 `case_insensitive` 옵션 추가 ([#277](https://github.com/pydantic/pydantic/pull/277), [@jasonkuhrt](https://github.com/jasonkuhrt))

## v0.15.0 (2018-11-18)

* 코드베이스에 black 적용 ([#287](https://github.com/pydantic/pydantic/pull/287), [@samuelcolvin](https://github.com/samuelcolvin))
* 설정에서 별칭 사용 수정 ([#286](https://github.com/pydantic/pydantic/pull/286), [@jasonkuhrt](https://github.com/jasonkuhrt), [@samuelcolvin](https://github.com/samuelcolvin))
* `parse_date`의 datetime 파싱 수정 ([#298](https://github.com/pydantic/pydantic/pull/298), [@samuelcolvin](https://github.com/samuelcolvin))
* 데이터클래스 상속 허용, 다음 이슈 수정 ([#293](https://github.com/pydantic/pydantic/pull/293), [@samuelcolvin](https://github.com/samuelcolvin))
* `PyObject = None` 수정, 다음 이슈 수정 ([#305](https://github.com/pydantic/pydantic/pull/305), [@samuelcolvin](https://github.com/samuelcolvin))
* `Pattern` 타입 허용, 다음 이슈 수정 ([#303](https://github.com/pydantic/pydantic/pull/303), [@samuelcolvin](https://github.com/samuelcolvin))

## v0.14.0 (2018-10-02)

* 데이터클래스 데코레이터 ([#269](https://github.com/pydantic/pydantic/pull/269), [@Gaunt](https://github.com/Gaunt), [@samuelcolvin](https://github.com/samuelcolvin))

## v0.13.1 (2018-09-21)

* int_validator가 `bool`을 `int`로 캐스팅하지 않던 문제 수정 ([#264](https://github.com/pydantic/pydantic/pull/264), [@nphyatt](https://github.com/nphyatt))
* `BaseModel.copy()`에 깊은 복사 지원 추가 ([#249](https://github.com/pydantic/pydantic/pull/249), [@gangefors](https://github.com/gangefors))

## v0.13.0 (2018-08-25)

* 필드 이름이 기존 `BaseModel` 어트리뷰트를 가리면 예외 발생 ([#242](https://github.com/pydantic/pydantic/pull/242))
* `UrlStr`와 `urlstr` 타입 추가 ([#236](https://github.com/pydantic/pydantic/pull/236))
* timedelta의 ISO8601 및 총 초 json 인코딩, 사용자 정의 json 인코더 ([#247](https://github.com/pydantic/pydantic/pull/247), [@cfkanesan](https://github.com/cfkanesan), [@samuelcolvin](https://github.com/samuelcolvin))
* `timedelta` 타입 프로퍼티의 값으로 `timedelta` 객체 허용(`datetime` 등의 동작과 일치) ([#247](https://github.com/pydantic/pydantic/pull/247))

## v0.12.1 (2018-07-31)

* `typing.Any`를 사용하여 정의된 필드의 스키마 생성 수정 ([#237](https://github.com/pydantic/pydantic/pull/237))

## v0.12.0 (2018-07-31)

* 모델 메서드 `.dict()`와 `.json()`에 `by_alias` 인수 추가 ([#205](https://github.com/pydantic/pydantic/pull/205))
* Json 타입 지원 추가 ([#214](https://github.com/pydantic/pydantic/pull/214))
* 튜플 지원 ([#227](https://github.com/pydantic/pydantic/pull/227))
* 스키마에 대한 주요 개선과 변경 ([#213](https://github.com/pydantic/pydantic/pull/213))

## v0.11.2 (2018-07-05)

* `NewType` 지원 추가 ([#115](https://github.com/pydantic/pydantic/pull/115))
* `list`, `set`, `tuple`의 유효성 검사 수정 ([#225](https://github.com/pydantic/pydantic/pull/225))
* 유효한 값과 함께 오류를 반환할 수 있도록 `validate_model` 메서드 분리 ([#221](https://github.com/pydantic/pydantic/pull/221))

## v0.11.1 (2018-07-02)

* Python 3.7 지원 ([#216](https://github.com/pydantic/pydantic/pull/216), [@layday](https://github.com/layday))
* 모델에서 임의의 타입 허용 ([#209](https://github.com/pydantic/pydantic/pull/209), [@oldPadavan](https://github.com/oldPadavan))

## v0.11.0 (2018-06-28)

* `list`, `tuple`, `set` 타입을 더 엄격하게 만듦 ([#86](https://github.com/pydantic/pydantic/pull/86))
* **호환성을 깨는 변경**: msgpack 파싱 제거 ([#201](https://github.com/pydantic/pydantic/pull/201))
* `FilePath`와 `DirectoryPath` 타입 추가 ([#10](https://github.com/pydantic/pydantic/pull/10))
* 모델 스키마 생성 ([#190](https://github.com/pydantic/pydantic/pull/190))
* 모델과 스키마의 JSON 직렬화 ([#133](https://github.com/pydantic/pydantic/pull/133))

## v0.10.0 (2018-06-11)

* `Config.allow_population_by_alias` 추가 ([#160](https://github.com/pydantic/pydantic/pull/160), [@bendemaree](https://github.com/bendemaree))
* **호환성을 깨는 변경**: 새로운 오류 형식 ([#179](https://github.com/pydantic/pydantic/pull/179), [@Gr1N](https://github.com/Gr1N))
* **호환성을 깨는 변경**: `Config.min_number_size`와 `Config.max_number_size` 제거 ([#183](https://github.com/pydantic/pydantic/pull/183), [@Gr1N](https://github.com/Gr1N))
* **호환성을 깨는 변경**: `conint` 등의 `lt`와 `gt` 인수의 동작을 바로잡음 [#188](https://github.com/pydantic/pydantic/pull/188). 이전 동작을 원하면 `le`와 `ge`를 사용하세요 ([#194](https://github.com/pydantic/pydantic/pull/194), [@jaheba](https://github.com/jaheba))
* 오류 컨텍스트를 추가하고 `Config.error_msg_templates`를 사용하여 오류 메시지 템플릿을 재정의하는 기능 추가 ([#183](https://github.com/pydantic/pydantic/pull/183), [@Gr1N](https://github.com/Gr1N))
* 유효성 검사기 예외의 오타 수정 ([#150](https://github.com/pydantic/pydantic/pull/150))
* 서로 다른 모델이 객체를 공유하지 않도록 기본값을 모델 값으로 복사 ([#154](https://github.com/pydantic/pydantic/pull/154))

## v0.9.1 (2018-05-10)

* config 클래스에서 사용자 정의 `get_field_config` 허용 ([#159](https://github.com/pydantic/pydantic/pull/159))
* `UUID1`, `UUID3`, `UUID4`, `UUID5` 타입 추가 ([#167](https://github.com/pydantic/pydantic/pull/167), [@Gr1N](https://github.com/Gr1N))
* 일관되지 않은 일부 독스트링과 어노테이션 수정 ([#173](https://github.com/pydantic/pydantic/pull/173), [@YannLuo](https://github.com/YannLuo))
* 특이한 타입의 타입 어노테이션 수정 ([#171](https://github.com/pydantic/pydantic/pull/171), [@Gr1N](https://github.com/Gr1N))
* 특이한 타입에서 타입 유효성 검사기 재사용 ([#171](https://github.com/pydantic/pydantic/pull/171))
* 예정된 월간 요구 사항 업데이트 ([#168](https://github.com/pydantic/pydantic/pull/168))
* `Decimal`, `ConstrainedDecimal`, `condecimal` 타입 추가 ([#170](https://github.com/pydantic/pydantic/pull/170), [@Gr1N](https://github.com/Gr1N))

## v0.9.0 (2018-04-28)

* email-validator 임포트 오류 메시지 조정 ([#145](https://github.com/pydantic/pydantic/pull/145))
* 입력이 0일 때 `parse_date()`와 `parse_datetime()`의 파싱 오류 수정 ([#144](https://github.com/pydantic/pydantic/pull/144), [@YannLuo](https://github.com/YannLuo))
* `Config.anystr_strip_whitespace`를 추가하고 `constr`에 `strip_whitespace` kwarg 추가, 기본값은 `False` ([#163](https://github.com/pydantic/pydantic/pull/163), [@Gr1N](https://github.com/Gr1N))
* `ConstrainedFloat`, `confloat`, `PositiveFloat`, `NegativeFloat` 타입 추가 ([#166](https://github.com/pydantic/pydantic/pull/166), [@Gr1N](https://github.com/Gr1N))

## v0.8.0 (2018-03-25)

* `inherit_config`의 타입 어노테이션 수정 ([#139](https://github.com/pydantic/pydantic/pull/139))
* **호환성을 깨는 변경**: 유효성 검사기에서 유효하지 않은 필드 이름 확인 ([#140](https://github.com/pydantic/pydantic/pull/140))
* 부모 모델의 어트리뷰트 유효성 검사 ([#141](https://github.com/pydantic/pydantic/pull/141))
* **호환성을 깨는 변경**: 이메일 유효성 검사에 이제 [email-validator](https://github.com/JoshData/python-email-validator) 사용 ([#142](https://github.com/pydantic/pydantic/pull/142))

## v0.7.1 (2018-02-07)

* `create_model`이 기반 클래스를 수정하던 버그 수정

## v0.7.0 (2018-02-06)

* 추상 기반 클래스(ABC)와의 호환성 추가 ([#123](https://github.com/pydantic/pydantic/pull/123))
* `create_model` 메서드 추가 ([#113](https://github.com/pydantic/pydantic/pull/113), [#125](https://github.com/pydantic/pydantic/pull/125))
* **호환성을 깨는 변경**: 모델에서 `.config`의 이름을 `.__config__`로 변경
* **호환성을 깨는 변경**: 모델에서 사용 중단된 `.values()` 제거. 대신 `.dict()`를 사용하세요
* `OrderedDict` 사용을 제거하고 단순한 dict 사용 ([#126](https://github.com/pydantic/pydantic/pull/126))
* `Config.use_enum_values` 추가 ([#127](https://github.com/pydantic/pydantic/pull/127))
* `@validate('*')` 형태의 와일드카드 유효성 검사기 추가 ([#128](https://github.com/pydantic/pydantic/pull/128))

## v0.6.4 (2018-02-01)

* Python 날짜 및 시간 객체 허용 ([#122](https://github.com/pydantic/pydantic/pull/122))

## v0.6.3 (2017-11-26)

* `README.rst`가 없는 상태의 직접 설치 수정

## v0.6.2 (2017-11-13)

* 유효하지 않은 유효성 검사기 사용에 대한 오류
* `Settings`에서 복합 모델을 더 안전하게 확인

## v0.6.1 (2017-11-08)

* 중복 유효성 검사기 방지 ([#101](https://github.com/pydantic/pydantic/pull/101))
* 유효성 검사기에 `always` kwarg 추가 ([#102](https://github.com/pydantic/pydantic/pull/102))

## v0.6.0 (2017-11-07)

* 대입 유효성 검사 [#94](https://github.com/pydantic/pydantic/pull/94), petroswork 님께 감사드립니다!
* 복합 타입에 대해 환경 변수에서 JSON 사용 ([#96](https://github.com/pydantic/pydantic/pull/96))
* 복잡한 유효성 검사를 위한 `validator` 데코레이터 추가 ([#97](https://github.com/pydantic/pydantic/pull/97))
* `values(...)`를 사용 중단하고 `.dict(...)`로 교체 ([#99](https://github.com/pydantic/pydantic/pull/99))

## v0.5.0 (2017-10-23)

* `UUID` 유효성 검사 추가 ([#89](https://github.com/pydantic/pydantic/pull/89))
* `index`와 `track`이 null이면 오류 객체(json)에서 제거 ([#90](https://github.com/pydantic/pydantic/pull/90))
* dict 대신 리스트가 제공될 때의 오류 텍스트 개선 ([#90](https://github.com/pydantic/pydantic/pull/90))
* 문서에 벤치마크 표 추가 ([#91](https://github.com/pydantic/pydantic/pull/91))

## v0.4.0 (2017-07-08)

* 문자열 유효성 검사 오류에 길이 표시
* 상속 중 구성의 별칭 수정 ([#55](https://github.com/pydantic/pydantic/pull/55))
* 오류 표시 단순화
* `truncate`에서 유니코드 줄임표 사용
* 헬퍼 함수 `parse_obj`, `parse_raw`, `parse_file` 추가 ([#58](https://github.com/pydantic/pydantic/pull/58))
* 어노테이션만 있는 필드가 필드 목록에서 마지막이 아니라 처음에 오도록 전환

## v0.3.0 (2017-06-21)

* `config.allow_mutation = False`를 통한 불변 모델, 관련 정리 및 성능 개선 ([#44](https://github.com/pydantic/pydantic/pull/44))
* 불변 헬퍼 메서드 `construct()`와 `copy()` ([#53](https://github.com/pydantic/pydantic/pull/53))
* 모델의 피클링 허용 ([#53](https://github.com/pydantic/pydantic/pull/53))
* 이제 `__setattr__`이 지능적으로 동작하므로 `setattr` 제거 ([#44](https://github.com/pydantic/pydantic/pull/44))
* `raise_exception` 제거, 이제 모델은 항상 예외를 발생시킴 ([#44](https://github.com/pydantic/pydantic/pull/44))
* 인스턴스 메서드 유효성 검사기 제거
* django-restful-framework 벤치마크 추가 ([#47](https://github.com/pydantic/pydantic/pull/47))
* 상속 버그 수정 ([#49](https://github.com/pydantic/pydantic/pull/49))
* 리스트, dict 등이 문자열로 강제 변환되지 않도록 str 타입을 더 엄격하게 만듦 ([#52](https://github.com/pydantic/pydantic/pull/52))
* 항상 문자열만 입력으로 받는 `StrictStr` 추가 ([#52](https://github.com/pydantic/pydantic/pull/52))

## v0.2.1 (2017-06-07)

* pypi와 travis가 함께 `v0.2` 배포를 망쳤으며, 이 릴리스에서 수정될 것입니다

## v0.2.0 (2017-06-07)

* **호환성을 깨는 변경**: 모델의 `values()`는 이제 프로퍼티가 아니라 메서드이며, `include`와 `exclude` 인수를 받습니다
* mypy를 지원하기 위해 어노테이션만 있는 필드 허용
* 모델에 보기 좋게 출력하는 `to_string(pretty=True)` 메서드 추가

## v0.1.0 (2017-06-03)

* 문서 추가
* 변경 내역 추가
