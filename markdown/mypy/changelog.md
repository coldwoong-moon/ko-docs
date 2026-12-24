<!-- 원문: https://mypy.readthedocs.io/en/stable/changelog.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# Mypy 릴리스 노트

## 다음 릴리스

## Mypy 2.5

mypy 2.5.0을 Python Package Index([PyPI](https://pypi.org/project/mypy/))에 업로드했습니다. Mypy는 Python용 정적 타입 검사기입니다. 이번 릴리스에는 새로운 기능, 성능 개선, 버그 수정이 포함되어 있습니다. 다음과 같이 설치할 수 있습니다.

```text
python3 -m pip install -U mypy
```

이번 릴리스의 전체 문서는 [Read the Docs](http://mypy.readthedocs.io)에서 읽을 수 있습니다.

### 레거시 JSON 캐시 형식 제거 예정

JSON 캐시 형식(`--no-fixed-format-cache`)은 향후 mypy 릴리스에서 제거될 예정입니다. 가능한 한 빨리 고정 형식 캐시로 전환하고, 문제가 있으면 [mypy 이슈 트래커](https://github.com/python/mypy/issues)에 보고해 주시기를 권장합니다.

### 제네릭 타입 추론 개선

이제 mypy는 제네릭 호출의 타입 인자를 추론할 때 인자의 타입과 기대되는 결과 타입을 모두 사용합니다. 이전에는 기대되는 결과 타입 때문에 mypy가 인자에 비해 너무 넓은 타입을 추론할 수 있었습니다. 이는 `list` 같은 불변적 타입에서 중요합니다. 아래 예에서 mypy는 `first()`의 타입 인자로 `Derived`를 추론하고 `Base[int]`에 대한 할당을 허용합니다.

```python
class Base[T]: ...
class Derived(Base[int]): ...

def first[T](items: list[T]) -> T:
    return items[0]

items: list[Derived] = [Derived()]
result: Base[int]
result = first(items)
reveal_type(result)  # Derived
```

추론 중에 타입을 `Any`와 결합할 때 이제 더 많은 타입 정보가 보존됩니다. 예를 들어 `Any` 값과 `str` 값의 공통 타입은 이제 단순한 `Any`가 아니라 `str | Any`이며, 이로 인해 이전에는 놓쳤던 오류가 드러날 수 있습니다.

```python
from typing import Any

def func(s: str, x: Any) -> int:
    a = [s, x]
    reveal_type(a)  # Now list[str | Any], was list[Any]
    return a[0]  # Incompatible return value type
```

관련 변경 사항:

- 제네릭 타입 인자를 추론할 때 인자 타입과 기대되는 결과 타입을 사용합니다 (Ivan Levkivskyi, PRs [22286](https://github.com/python/mypy/pull/22286) and [22394](https://github.com/python/mypy/pull/22394))
- 타입을 `Any`와 결합할 때 더 많은 타입 정보를 보존합니다 (Ivan Levkivskyi, PR [22336](https://github.com/python/mypy/pull/22336))
- 호출 가능 타입을 결합할 때의 추론을 개선했습니다 (Ivan Levkivskyi, PR [22296](https://github.com/python/mypy/pull/22296))
- 타입 인자를 추론할 때 기존 유니언을 보존합니다 (Ivan Levkivskyi, PR [22039](https://github.com/python/mypy/pull/22039))
- `Any`에 대한 `TypeVarTuple` 추론을 수정했습니다 (Ivan Levkivskyi, PR [22140](https://github.com/python/mypy/pull/22140))
- `SupportsIndex` 피연산자를 사용하는 리스트 반복의 타입 추론을 수정했습니다 (Shantanu, PR [22263](https://github.com/python/mypy/pull/22263))
- 주변 컨텍스트가 타입 변수를 고정할 때 정확한 결과 타입을 보존합니다 (Jukka Lehtosalo, PR [22594](https://github.com/python/mypy/pull/22594))
- 더 좁은 추론 결과가 리터럴 정보가 있어야만 일치하는 경우 기대되는 타입을 유지합니다 (Piotr Sawicki, PR [22582](https://github.com/python/mypy/pull/22582))

### Mypy 전용 무시 주석

이제 `# mypy: ignore[code]`를 사용하거나 `# type: ignore[...]` 안에서 오류 코드 앞에 `mypy:`를 붙일 수 있습니다. 이러한 형식은 타입 검사기를 둘 이상 실행할 때 유용합니다. Mypy는 자신의 것으로 명시적으로 표시된 코드를 검증하며, 다른 타입 검사기와의 상호 운용성을 위해 `# type: ignore[...]`에 있는 인식할 수 없는 오류 코드는 계속 허용합니다.

```python
label: str = 1  # mypy: ignore[assignment]
title: str = 2  # type: ignore[mypy:assignment]
```

관련 변경 사항:

- `# type: ignore` 주석에서 mypy 전용 오류 코드를 지원합니다 (Ivan Levkivskyi, PR [22089](https://github.com/python/mypy/pull/22089))
- `# mypy: ignore` 주석을 지원합니다 (Ivan Levkivskyi, PR [22180](https://github.com/python/mypy/pull/22180))

### 타입 검사 수정

- `self`의 타입에 제한이 있는 메서드의 오버로드 해석을 개선했습니다 (Ivan Levkivskyi, PR [22011](https://github.com/python/mypy/pull/22011))
- `Any` 때문에 오버로드가 모호해질 때 더 정밀한 폴백을 사용합니다 (Ivan Levkivskyi, PR [22060](https://github.com/python/mypy/pull/22060))
- self 타입이 제한된 메서드의 프로토콜 호환성 검사를 수정했습니다 (Ivan Levkivskyi, PR [22106](https://github.com/python/mypy/pull/22106))
- 멤버십 검사의 부정 분기에서 타입 좁히기를 개선했습니다 (Shantanu, PR [22242](https://github.com/python/mypy/pull/22242))
- 타입 좁히기 중의 특별 처리를 정밀하지 않은 형태의 `Any`로 제한했습니다 (Ivan Levkivskyi, PR [22050](https://github.com/python/mypy/pull/22050))
- 제네릭 `NamedTuple.__new__`에 대한 거짓 양성을 수정했습니다 (Shantanu, PR [22258](https://github.com/python/mypy/pull/22258))
- 데이터 클래스 `InitVar` 속성의 재정의를 수정했습니다 (Ivan Levkivskyi, PR [22352](https://github.com/python/mypy/pull/22352))
- 호환되지 않는 상속된 속성 할당이 보고되도록 모든 베이스 클래스 메서드를 서브클래스 메서드보다 먼저 검사합니다 (Pablo Galindo Salgado, PR [22113](https://github.com/python/mypy/pull/22113))
- 클래스 속성에 가려진 PEP 695 타입 매개변수의 조회를 수정했습니다 (A5rocks, PR [20292](https://github.com/python/mypy/pull/20292))
- `type` 문으로 정의한 유니언의 전방 참조를 수정했습니다 (Ivan Levkivskyi, PR [22172](https://github.com/python/mypy/pull/22172))
- `type[None]` 타입인 값의 호출을 허용합니다 (Donghoon Nam, PR [19782](https://github.com/python/mypy/pull/19782))

### 진단과 비정상 종료 수정

- 일부 타입 검사 오류의 잘못된 줄 번호를 수정했습니다 (Ivan Levkivskyi, PR [22156](https://github.com/python/mypy/pull/22156))
- 위치 전용 매개변수와 관련된 오버로드 진단을 개선했습니다 (Shantanu, PR [22210](https://github.com/python/mypy/pull/22210))
- 여러 `TypeVarTuple` 매개변수를 일관되게 보고하고 관련된 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [22216](https://github.com/python/mypy/pull/22216))
- 파일 끝에서 구문 오류가 보고될 때 발생하던 `--pretty` 비정상 종료를 수정했습니다 (lianxiaozhi, PR [22430](https://github.com/python/mypy/pull/22430))
- 유효하지 않은 별표 할당 대상에서 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [22222](https://github.com/python/mypy/pull/22222))
- 클래스가 자기 자신을 타입 변수로 사용할 때 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [22219](https://github.com/python/mypy/pull/22219))
- 중첩된 표현식이 부분 타입을 추론할 때 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [22190](https://github.com/python/mypy/pull/22190))
- 호출 가능 매개변수 타입을 확장할 때 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [22123](https://github.com/python/mypy/pull/22123))
- 데이터 클래스에서 어노테이션이 있는 특수 형식과 유효하지 않은 재정의로 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PRs [22094](https://github.com/python/mypy/pull/22094) and [22095](https://github.com/python/mypy/pull/22095))
- 정규화가 필요한 튜플을 포함하는 지연된 타입 별칭에서 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [22096](https://github.com/python/mypy/pull/22096))
- 함수가 `Unpack`과 제약이 있는 타입 변수를 함께 사용할 때 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [22107](https://github.com/python/mypy/pull/22107))

### 파서, 캐시, 플랫폼 수정

- UTF-8이 아닌 소스 파일의 네이티브 구문 분석을 수정하고 타입 문자열에 공유 직렬화 버전을 사용합니다 (Ivan Levkivskyi, PR [22434](https://github.com/python/mypy/pull/22434), Jahongir Qurbonov, PR [22474](https://github.com/python/mypy/pull/22474))
- 네이티브 파서 수정과 무시 주석 지원을 위해 `ast-serialize`를 0.13.1로 업데이트했습니다 (Ivan Levkivskyi, PRs [22186](https://github.com/python/mypy/pull/22186) and [22218](https://github.com/python/mypy/pull/22218))
- 3.14 이전의 Python 버전을 대상으로 할 때 t-문자열에 대해 허위로 발생하던 가져오기 누락 오류를 방지합니다 (jw9829, PR [22188](https://github.com/python/mypy/pull/22188))
- SQLite 캐시가 실패하면 파일 시스템 캐시로 폴백합니다 (Ivan Levkivskyi, PR [22201](https://github.com/python/mypy/pull/22201))
- NetBSD에서의 CPU 선호도 감지를 수정했습니다 (Ivan Levkivskyi, PR [22124](https://github.com/python/mypy/pull/22124))
- 자유 스레딩 Python에서 컴파일된 mypy의 동시 가져오기 실패를 우회합니다 (Piotr Sawicki, PR [22120](https://github.com/python/mypy/pull/22120))
- 경과 시간을 생략하여 Bazel의 JUnit XML 출력을 재현 가능하게 만들었습니다 (Jukka Lehtosalo, PR [22083](https://github.com/python/mypy/pull/22083))

### 성능 개선

- 대규모 오버로드 집합에 대한 이차 시간 겹침 검사를 피합니다 (Shantanu, PR [15865](https://github.com/python/mypy/pull/15865))
- 상속에 따라 메서드 순서를 정할 때 이차 시간 재탐색을 피합니다 (Pablo Galindo Salgado, PR [22111](https://github.com/python/mypy/pull/22111))
- 캐시된 타입을 재사용하여 깊이 중첩된 제네릭 호출의 검사 속도를 높였습니다 (Ivan Levkivskyi, PR [22059](https://github.com/python/mypy/pull/22059))
- 프로토콜이 관련된 메서드의 self 타입 바인딩 속도를 높였습니다 (Ivan Levkivskyi, PR [22319](https://github.com/python/mypy/pull/22319))
- 누락된 메서드에 대한 불필요한 `__setattr__` 조회와 심볼 테이블 탐색을 피합니다 (Shantanu, PRs [22270](https://github.com/python/mypy/pull/22270) and [22345](https://github.com/python/mypy/pull/22345))
- `None`으로 초기화된 비지역 변수의 추론에 기여할 수 있는 함수를 검사할 때의 작업량을 줄였습니다 (Ivan Levkivskyi, PR [22437](https://github.com/python/mypy/pull/22437))
- SQLite 캐시 인덱스 오버헤드를 줄였습니다 (Shantanu, PR [22346](https://github.com/python/mypy/pull/22346))
- 진단에서 같은 유니언 멤버를 반복해서 서식화하지 않습니다 (Shantanu, PR [22297](https://github.com/python/mypy/pull/22297))
- 유니언과 불리언 리터럴을 좁힐 때의 작업량을 줄였습니다 (Shantanu, PRs [22252](https://github.com/python/mypy/pull/22252), [22253](https://github.com/python/mypy/pull/22253) and [22255](https://github.com/python/mypy/pull/22255))

### Stubgen과 Stubtest 개선

- 센티널 기본값이 있는 매개변수의 스텁 생성을 개선했습니다 (Edgar Ramírez Mondragón, PR [22019](https://github.com/python/mypy/pull/22019))
- stubtest로 오버로드를 검사할 때 `**kwargs: Unpack[TypedDict]`를 확장합니다 (NavpreetSSidhu, PR [22239](https://github.com/python/mypy/pull/22239))
- 클래스 메서드가 첫 번째 매개변수에 `cls`가 아닌 이름을 사용할 때 발생하던 stubtest 비정상 종료를 수정했습니다 (Huzaifa Iftikhar, PR [21941](https://github.com/python/mypy/pull/21941))

### 보안 개선

- orjson을 meteorjson으로 교체했습니다. orjson은 선택적 의존성이었으며 기본적으로 설치되지 않았습니다. (Hugo van Kemenade, PR [22620](https://github.com/python/mypy/pull/22620))

### Mypyc 네이티브 정수 개선

Mypyc는 `mypy_extensions`(1.2.0 이상)에 정의된 고정 너비 네이티브 정수 타입 네 가지를 추가로 지원합니다. 부호 있는 8비트 값에는 `i8`을, 부호 없는 16비트, 32비트, 64비트 값에는 `u16`, `u32`, `u64`를 사용하세요. 이러한 타입은 `librt.vecs.vec`의 요소 타입으로도, `librt.strings`의 새로운 바이너리 읽기 및 쓰기 함수와도 함께 사용할 수 있습니다. 이러한 API에는 `librt` 0.17.0 이상이 필요합니다.

이제 네이티브 정수 타입은 컴파일된 코드에서 명확하게 정의된 의미 체계를 갖습니다. 이전 mypyc 버전에서는 일부 연산이 오버플로 시 정의되지 않은 동작을 보였지만, 이제 고정 너비 산술은 정의된 2의 보수 순환(wraparound) 의미 체계를 갖습니다. 또한 비트 시프트 횟수가 음수이거나 타입의 비트 너비 이상이면 이제 0으로 평가되며, 음수 값을 오른쪽으로 시프트하는 경우에는 -1로 평가됩니다.

Mypyc는 범위를 벗어난 상수와 순환(wraparound)에 의존하는 `Final` 초기화 식에 대해서도 컴파일 시점 오류를 보고합니다.

인터프리터로 실행되는 Python에서는 네이티브 정수 타입이 여전히 임의 정밀도 `int` 타입처럼 동작합니다.

관련 변경 사항:

- 네이티브 정수 타입 `i8`, `u16`, `u32`, `u64`를 추가했습니다 (Jukka Lehtosalo, PRs [22447](https://github.com/python/mypy/pull/22447), [22368](https://github.com/python/mypy/pull/22368), [22373](https://github.com/python/mypy/pull/22373) and [22384](https://github.com/python/mypy/pull/22384))
- 새로운 정수 타입을 위해 `mypy_extensions`와 `librt`의 최소 버전을 업데이트했습니다 (Jukka Lehtosalo, PRs [22359](https://github.com/python/mypy/pull/22359) and [22525](https://github.com/python/mypy/pull/22525))
- 새로운 타입을 `vec` 요소로, 그리고 `librt.strings`의 바이너리 읽기와 쓰기에서 지원합니다 (Jukka Lehtosalo, PRs [22497](https://github.com/python/mypy/pull/22497) and [22458](https://github.com/python/mypy/pull/22458))
- 오버플로와 범위를 벗어난 시프트 횟수에 대한 고정 너비 산술 및 시프트 동작을 정의했습니다 (Jukka Lehtosalo, PRs [22556](https://github.com/python/mypy/pull/22556) and [22547](https://github.com/python/mypy/pull/22547))
- 범위를 벗어난 상수 변환과 순환(wraparound)에 의존하는 `Final` 초기화 식을 거부합니다 (Jukka Lehtosalo, PRs [22544](https://github.com/python/mypy/pull/22544) and [22554](https://github.com/python/mypy/pull/22554))
- 부호 없는 부정의 상수 폴딩을 수정하고, 가장 작은 부호 있는 값을 `-1`로 바닥 나눗셈할 때 `OverflowError`를 보존합니다 (Jahongir Qurbonov, PRs [22469](https://github.com/python/mypy/pull/22469) and [22558](https://github.com/python/mypy/pull/22558))
- 네이티브 정수 산술과 시프트에서 상수 피연산자의 C 타입을 수정했습니다 (Jahongir Qurbonov, PR [22557](https://github.com/python/mypy/pull/22557))
- 네이티브 정수에 대한 `abs()`를 지원하고 최적화했습니다 (hwdev, PRs [22367](https://github.com/python/mypy/pull/22367) and [22499](https://github.com/python/mypy/pull/22499))
- 부호 있는 네이티브 정수와 부호 없는 네이티브 정수를 박싱 없이 변환합니다 (Jahongir Qurbonov, PR [22471](https://github.com/python/mypy/pull/22471))
- 객체를 `u32`와 `u64`로 변환할 때 `__index__`를 존중합니다 (Jahongir Qurbonov, PR [22484](https://github.com/python/mypy/pull/22484))
- 객체를 네이티브 정수로 변환할 때의 오류 처리를 수정했습니다 (Shantanu, PR [22323](https://github.com/python/mypy/pull/22323), Piotr Sawicki, PR [22321](https://github.com/python/mypy/pull/22321))
- 네이티브 정수의 변환, 오버플로, 인터프리터 실행 시 동작을 문서화했습니다 (Jukka Lehtosalo, PR [22548](https://github.com/python/mypy/pull/22548))

### Mypyc 약한 참조 지원

네이티브 베이스 클래스에 `@mypyc_attr(weakrefs=True)`를 사용하면 해당 클래스와 모든 서브클래스의 인스턴스에 대한 약한 참조가 활성화됩니다. 인터프리터로 실행되는 서브클래스의 인스턴스도 약한 참조를 지원합니다.

관련 변경 사항:

- 네이티브 클래스에 선택적으로 켤 수 있는 약한 참조를 추가하고, 인터프리터로 실행되는 서브클래스를 허용하는 클래스의 컴파일 시점 검사를 수정했습니다 (Jukka Lehtosalo, PR [22387](https://github.com/python/mypy/pull/22387), Jahongir Qurbonov, PR [22468](https://github.com/python/mypy/pull/22468))

### Mypyc가 지원되지 않는 베이스 클래스를 거부함

이제 mypyc는 `collections.defaultdict`와 `collections.OrderedDict`를 포함하여 알 수 없거나 지원되지 않는 베이스 클래스를 가진 네이티브 클래스를 거부합니다. 지원되지 않는 베이스를 서브클래싱하는 경우 우회 방법으로 서브클래스에 `@mypyc_attr(native_class=False)`를 사용할 수 있습니다(성능 비용이 상당할 수 있습니다). 이전에는 mypyc가 런타임에 세그멘테이션 오류를 일으킬 수 있는 안전하지 않은 상속을 허용하는 경우가 있었습니다.

관련 변경 사항:

- 알 수 없거나 지원되지 않는 네이티브 베이스 클래스를 거부하고 런타임에 인스턴스 레이아웃을 검사합니다 (Jukka Lehtosalo, PRs [22204](https://github.com/python/mypy/pull/22204), [22374](https://github.com/python/mypy/pull/22374) and [22580](https://github.com/python/mypy/pull/22580))

### 실험적인 Mypyc 코딩 에이전트 스킬

이제 기존 코드를 mypyc로 컴파일되도록 마이그레이션하는 작업을 돕고 컴파일된 코드의 성능을 최적화하는 데 사용할 수 있는 실험적인 코딩 에이전트 스킬을 제공합니다. 이 스킬은 mypyc와 함께 배포되지 않지만 mypy 저장소에서 [다운로드](https://github.com/python/mypy/tree/master/skills)할 수 있습니다. 마이그레이션과 최적화 워크플로에는 모두 반복적인 단계가 많으며, 적절한 지침이 주어지면 코딩 에이전트가 이를 간소화할 수 있습니다.

관련 변경 사항:

- 코드를 mypyc로 마이그레이션하고 컴파일된 코드를 최적화하기 위한 실험적인 코딩 에이전트 스킬을 추가했습니다 (Jukka Lehtosalo, PRs [22072](https://github.com/python/mypy/pull/22072) and [22079](https://github.com/python/mypy/pull/22079))

### Mypyc 성능 개선

- float와 int에 대해 인자가 하나인 `round()`의 속도를 높이고 Python 정수에 대한 `abs()`를 최적화했습니다 (Kevin Kannammalil, PR [22568](https://github.com/python/mypy/pull/22568), Pixeless_, PR [22363](https://github.com/python/mypy/pull/22363))
- 고정 길이 튜플의 참/거짓 검사와 해싱, 가변 길이 튜플과 리스트의 동등 비교 속도를 높였습니다 (Kevin Kannammalil, PR [22569](https://github.com/python/mypy/pull/22569), Ryan Heard, PR [22440](https://github.com/python/mypy/pull/22440), Jahongir Qurbonov, PR [22410](https://github.com/python/mypy/pull/22410))
- `bytes`에 대한 멤버십 검사를 최적화하고, 부분 문자열의 첫 바이트가 자주 일치하면 CPython의 검색으로 전환합니다 (Jahongir Qurbonov, PR [22409](https://github.com/python/mypy/pull/22409), Jukka Lehtosalo, PR [22528](https://github.com/python/mypy/pull/22528))
- `bytearray`의 길이, 인덱싱, 항목 할당, 슬라이싱을 최적화했습니다 (Jahongir Qurbonov, PR [22408](https://github.com/python/mypy/pull/22408))
- `chr()`, `str.index()`, `str.rindex()`, `str.isidentifier()`를 최적화했습니다 (Jahongir Qurbonov, PRs [22407](https://github.com/python/mypy/pull/22407), [22411](https://github.com/python/mypy/pull/22411) and [22406](https://github.com/python/mypy/pull/22406))
- `str.isalpha()`와 `str.islower()` 같은 문자열의 문자 및 대소문자 검사를 최적화했습니다 (Jahongir Qurbonov, PRs [22404](https://github.com/python/mypy/pull/22404) and [22405](https://github.com/python/mypy/pull/22405))
- 더 많은 내장 타입과, 타입이 섞이거나 중첩된 튜플에 대해 `isinstance()`를 최적화했습니다 (Ryan Heard, PRs [22097](https://github.com/python/mypy/pull/22097) and [22098](https://github.com/python/mypy/pull/22098))
- `type()`에서 기본 값의 박싱을 피합니다 (Ryan Heard, PR [22455](https://github.com/python/mypy/pull/22455))
- float와 복소수의 `.real`과 `.imag`를 최적화했습니다 (Ryan Heard, PR [22143](https://github.com/python/mypy/pull/22143))
- 네이티브 클래스 호출과, 인터프리터로 실행되는 서브클래스를 허용하는 클래스의 final 메서드 호출 속도를 높였습니다 (Ryan Heard, PR [22197](https://github.com/python/mypy/pull/22197), Piotr Sawicki, PR [22051](https://github.com/python/mypy/pull/22051))
- `list(generator_expression)`에서 항목을 두 번 복사하지 않습니다 (Jukka Lehtosalo, PR [22234](https://github.com/python/mypy/pull/22234))
- 기본값이 있는 `getattr()` 호출의 속도를 높였습니다 (Shantanu, PR [22355](https://github.com/python/mypy/pull/22355))
- Clang을 사용하는 빌드에서 요소를 이동할 때 `vec.pop()`과 `vec.remove()`의 속도를 높였습니다 (Jahongir Qurbonov, PR [22464](https://github.com/python/mypy/pull/22464))
- 트레이스백 항목의 코드 객체를 캐시합니다 (Jahongir Qurbonov, PR [22476](https://github.com/python/mypy/pull/22476))
- 컴파일러 데이터 흐름 분석의 속도를 높였습니다 (Jahongir Qurbonov, PRs [22425](https://github.com/python/mypy/pull/22425) and [22426](https://github.com/python/mypy/pull/22426))
- 확장 모듈의 내부 심볼을 숨깁니다 (Shantanu, PR [22269](https://github.com/python/mypy/pull/22269))

### Mypyc 메모리 안전성과 자유 스레딩

- `librt.strings.BytesWriter`와 `librt.vecs`의 메모리 안전성 문제를 수정했습니다 (Jahongir Qurbonov, PRs [22463](https://github.com/python/mypy/pull/22463) and [22421](https://github.com/python/mypy/pull/22421))
- `list.count()`, 시퀀스 패턴, `dict.setdefault()`의 메모리 안전성을 수정했습니다 (Jahongir Qurbonov, PR [22415](https://github.com/python/mypy/pull/22415))
- 자유 스레딩 빌드에서 `list.pop()`을 원자적으로 만들고, 리스트가 동시에 줄어들 때 순회를 안전하게 중지합니다 (Jukka Lehtosalo, PR [22215](https://github.com/python/mypy/pull/22215), Jahongir Qurbonov, PR [22565](https://github.com/python/mypy/pull/22565))
- 자유 스레딩 빌드에서 `__weakref__`를 읽을 때의 경쟁 상태를 수정했습니다 (Jahongir Qurbonov, PR [22486](https://github.com/python/mypy/pull/22486))
- 자유 스레딩에서 태그된 정수의 속성 접근과 증강 할당을 메모리 안전하게 만들었습니다 (Jukka Lehtosalo, PRs [22203](https://github.com/python/mypy/pull/22203) and [21718](https://github.com/python/mypy/pull/21718))
- 자유 스레딩 빌드에서 튜플 속성 접근을 동기화합니다 (Piotr Sawicki, PR [22226](https://github.com/python/mypy/pull/22226))

### Mypyc 호환성과 버그 수정

**클래스와 특수 메서드**

- 네이티브 메서드를 오버라이드하는 데코레이트된 메서드를 지원하고, 데코레이트된 메서드를 오버라이드할 때 발생하던 비정상 종료를 수정했습니다 (Vaggelis Danias, PR [22121](https://github.com/python/mypy/pull/22121), Ryan Heard, PR [22164](https://github.com/python/mypy/pull/22164))
- 네이티브 클래스에서 데코레이트되거나 오버로드된 `__init__`과 데코레이트된 `__new__`를 수정했습니다 (Ryan Heard, PRs [22169](https://github.com/python/mypy/pull/22169) and [22192](https://github.com/python/mypy/pull/22192))
- 데코레이트된 프로퍼티, 호출 가능 객체를 반환하는 프로퍼티, getter보다 넓은 타입을 받는 setter를 수정했습니다 (Ryan Heard, PRs [22157](https://github.com/python/mypy/pull/22157) and [22139](https://github.com/python/mypy/pull/22139), Vaggelis Danias, PR [22118](https://github.com/python/mypy/pull/22118))
- 코드가 클래스를 통해 프로퍼티를 호출하려고 하면 오류를 보고합니다 (Ryan Heard, PR [22155](https://github.com/python/mypy/pull/22155))
- 클래스 메서드와 제너레이터에서, 그리고 `*args` 및 `**kwargs`와 함께 사용할 때의 `super()` 호출을 수정했습니다 (Ryan Heard, PRs [22171](https://github.com/python/mypy/pull/22171) and [22191](https://github.com/python/mypy/pull/22191))
- `__setattr__`와 `__delattr__` 디스패치, 그리고 속성 setter를 생성할 때의 컴파일 오류를 수정했습니다 (Ryan Heard, PRs [22158](https://github.com/python/mypy/pull/22158) and [22161](https://github.com/python/mypy/pull/22161), Jukka Lehtosalo, PR [22209](https://github.com/python/mypy/pull/22209))
- 네이티브 클래스에서 `__index__`를 지원합니다 (Ryan Heard, PR [22100](https://github.com/python/mypy/pull/22100))
- 네이티브 `__len__`, `__get__`, `__next__` 메서드의 비정상 종료 또는 컴파일 오류를 수정했습니다 (Jahongir Qurbonov, PR [22485](https://github.com/python/mypy/pull/22485), Ryan Heard, PRs [22146](https://github.com/python/mypy/pull/22146) and [22145](https://github.com/python/mypy/pull/22145))
- 네이티브 `__hash__`가 큰 정수를 반환할 때의 해싱을 수정하고, 동등 비교가 아닌 비교만 정의한 클래스는 해시 가능한 상태로 유지합니다 (Ryan Heard, PR [22453](https://github.com/python/mypy/pull/22453), Jukka Lehtosalo, PR [22347](https://github.com/python/mypy/pull/22347))
- 역방향 메서드가 없는 이항 연산자와 서브클래스 유니언에 대한 메서드 호출에서의 재귀를 수정했습니다 (Ryan Heard, PR [22105](https://github.com/python/mypy/pull/22105), Jukka Lehtosalo, PR [22325](https://github.com/python/mypy/pull/22325))
- 서브클래스만 `__call__`을 정의할 때의 속성 접근을 수정했습니다 (Jahongir Qurbonov, PR [22483](https://github.com/python/mypy/pull/22483))
- 모듈 수준 `__getattr__`이 있는 패키지를 가져올 때 발생하던 비정상 종료를 수정했습니다 (Jukka Lehtosalo, PR [22205](https://github.com/python/mypy/pull/22205))
- frozen 데이터 클래스의 피클링과 복사, 그리고 다른 종류의 객체를 반환하는 클래스 데코레이터의 처리를 수정했습니다 (Ryan Heard, PRs [22127](https://github.com/python/mypy/pull/22127) and [22128](https://github.com/python/mypy/pull/22128))
- 네이티브가 아닌 클래스의 제네릭 베이스를 보존합니다 (Jukka Lehtosalo, PR [22183](https://github.com/python/mypy/pull/22183))
- 베이스 클래스의 `weakrefs`, `serializable`, `acyclic` 설정이 변경되면 의존하는 모듈을 다시 컴파일합니다 (Jahongir Qurbonov, PR [22467](https://github.com/python/mypy/pull/22467))
- 클래스의 `native_class` 설정이나 `@trait` 상태가 변경되면 의존하는 모듈을 다시 컴파일합니다 (Ryan Heard, PR [22136](https://github.com/python/mypy/pull/22136))

**예외 처리**

- `raise ... from ...`의 예외 원인을 보존하고, 트레이스백 항목 추가가 실패할 때 예외 연쇄를 보존합니다 (Jukka Lehtosalo, PR [22148](https://github.com/python/mypy/pull/22148), Jahongir Qurbonov, PR [22462](https://github.com/python/mypy/pull/22462))
- `throw()`의 트레이스백을 수정하고, 유효하지 않은 `throw()` 인자, 인자 없는 `raise`, 바인딩되지 않은 비동기 호출로 발생하던 비정상 종료를 수정했습니다 (Piotr Sawicki, PR [22287](https://github.com/python/mypy/pull/22287), Jahongir Qurbonov, PR [22417](https://github.com/python/mypy/pull/22417))
- 중첩 함수가 예외 변수를 캡처하거나 네이티브가 아닌 메서드 안에 정의될 때 발생하던 비정상 종료를 수정했습니다 (Jukka Lehtosalo, PRs [22249](https://github.com/python/mypy/pull/22249) and [22237](https://github.com/python/mypy/pull/22237))
- `hasattr()`에서 발생한 `AttributeError` 이외의 예외를 전파합니다 (Jahongir Qurbonov, PR [22562](https://github.com/python/mypy/pull/22562))
- 가져오기, 클래스 초기화, 유니코드, 딕셔너리, 선택적 벡터 타입 헬퍼의 오류를 전파합니다 (Piotr Sawicki, PRs [22349](https://github.com/python/mypy/pull/22349), [22333](https://github.com/python/mypy/pull/22333), [22332](https://github.com/python/mypy/pull/22332), [22320](https://github.com/python/mypy/pull/22320) and [22350](https://github.com/python/mypy/pull/22350))

**참조 누수**

- 정적 값 초기화, 베이스 해석, 속성 기본값 오버라이드에서의 누수를 수정했습니다 (Piotr Sawicki, PRs [22348](https://github.com/python/mypy/pull/22348) and [22244](https://github.com/python/mypy/pull/22244), hwdev, PR [22480](https://github.com/python/mypy/pull/22480))
- 특수화된 딕셔너리 메서드, 실패한 리스트 할당, 유효하지 않은 바이트 순서를 사용한 `int.to_bytes()`의 참조 누수를 수정했습니다 (Piotr Sawicki, PRs [22233](https://github.com/python/mypy/pull/22233), [22235](https://github.com/python/mypy/pull/22235) and [22236](https://github.com/python/mypy/pull/22236))
- `librt.vecs` 가져오기가 실패할 때와 `singledispatch`로 함수를 등록할 때의 참조 누수를 수정했습니다 (Piotr Sawicki, PRs [22246](https://github.com/python/mypy/pull/22246) and [22245](https://github.com/python/mypy/pull/22245))

**빌드 프로세스와 코드 생성**

- 확장 접미사에서 디버그 ABI 플래그를 보존하고 디버그 빌드의 변환 오류 보고를 수정했습니다 (Shantanu, PRs [22490](https://github.com/python/mypy/pull/22490) and [22496](https://github.com/python/mypy/pull/22496))
- Python 3.12 이상에서 `mypyc.build`가 setuptools를 지연하여 가져옵니다 (Jukka Lehtosalo, PR [22084](https://github.com/python/mypy/pull/22084))
- 중첩된 튜플 타입, C 키워드인 맹글링된 속성, 조건부 중첩 비동기 함수의 C 이름을 수정했습니다 (Jahongir Qurbonov, PR [22472](https://github.com/python/mypy/pull/22472), Jukka Lehtosalo, PRs [22526](https://github.com/python/mypy/pull/22526) and [22330](https://github.com/python/mypy/pull/22330))
- 모듈과 이름이 같은 지역 `Final`과 다시 내보낸 베이스 클래스에 대해 생성되는 C 코드를 수정했습니다 (Jukka Lehtosalo, PRs [22369](https://github.com/python/mypy/pull/22369) and [22357](https://github.com/python/mypy/pull/22357))
- 증분 빌드에서 캐시된 네이티브가 아닌 클래스에 대한 그룹 간 생성자 호출을 수정했습니다 (Jukka Lehtosalo, PR [22069](https://github.com/python/mypy/pull/22069))
- 누락된 클래스를 참조하는 어노테이션을 처리할 때 발생하던 비정상 종료를 수정했습니다 (Ryan Heard, PR [22129](https://github.com/python/mypy/pull/22129))

**기타 수정과 개선**

- 다중 할당, 할당 표현식, 제너레이터 표현식을 소비하는 내장 함수 호출에서 Python의 평가 순서를 따릅니다 (Jukka Lehtosalo, PRs [22329](https://github.com/python/mypy/pull/22329) and [22214](https://github.com/python/mypy/pull/22214), Ryan Heard, PR [22133](https://github.com/python/mypy/pull/22133))
- 언패킹 중 이터레이터 오류를 전파하고, 이터러블을 다시 할당하는 루프와 순회 중인 리스트를 수정하는 컴프리헨션을 수정했습니다 (Jahongir Qurbonov, PRs [22566](https://github.com/python/mypy/pull/22566) and [22414](https://github.com/python/mypy/pull/22414), Ryan Heard, PR [22137](https://github.com/python/mypy/pull/22137))
- step이 오버플로하는 경우, 범위가 비어 있는 경우, 인자가 `__index__`를 구현하는 경우의 `range()` 루프를 수정했습니다 (Jukka Lehtosalo, PR [22501](https://github.com/python/mypy/pull/22501), Ryan Heard, PRs [22132](https://github.com/python/mypy/pull/22132) and [22101](https://github.com/python/mypy/pull/22101))
- 내장 함수가 소비하는 제너레이터 표현식 안의 람다를 수정하고, 지원되지 않는 비동기 제너레이터 표현식에 대해 오류를 보고합니다 (Jukka Lehtosalo, PRs [22225](https://github.com/python/mypy/pull/22225) and [22247](https://github.com/python/mypy/pull/22247))
- 비동기가 아닌 이터러블에 대한 `async for`의 참조 처리와, 완료되지 않은 네이티브 제너레이터를 사용한 `zip()`의 비정상 종료를 수정했습니다 (Jukka Lehtosalo, PR [22208](https://github.com/python/mypy/pull/22208), Ryan Heard, PR [22144](https://github.com/python/mypy/pull/22144))
- `defaultdict` 인스턴스를 매칭할 때를 포함하여 매핑 패턴에 `get()`을 사용합니다 (Jahongir Qurbonov, PR [22563](https://github.com/python/mypy/pull/22563))
- 튜플 및 리스트 리터럴에 대한 멤버십 검사에서 객체 동일성을 확인합니다 (Jukka Lehtosalo, PR [22328](https://github.com/python/mypy/pull/22328))
- 플랫폼에 비해 너무 큰 인덱스에 대해 `IndexError`를 발생시키고, 문자열 검색 및 개수 세기 메서드에서 지나치게 큰 경계를 제한합니다 (Jahongir Qurbonov, PRs [22477](https://github.com/python/mypy/pull/22477) and [22433](https://github.com/python/mypy/pull/22433))
- 슬라이스 객체를 사용한 `bytes` 인덱싱, 빈 슬라이스, `bytearray`를 순회할 때 발생하던 비정상 종료를 수정했습니다 (Jahongir Qurbonov, PRs [22559](https://github.com/python/mypy/pull/22559) and [22432](https://github.com/python/mypy/pull/22432), Shantanu, PR [22335](https://github.com/python/mypy/pull/22335))
- 내장 연산을 오버라이드하는 서브클래스가 반환한 결과를 검증합니다 (Jahongir Qurbonov, PRs [22431](https://github.com/python/mypy/pull/22431) and [22416](https://github.com/python/mypy/pull/22416))
- 인터프리터로 실행되는 클래스에서 상속한 컨텍스트 관리자 메서드로 발생하던 비정상 종료를 수정했습니다 (Jukka Lehtosalo, PR [22227](https://github.com/python/mypy/pull/22227))
- 유효하지 않은 base64 입력에 대해 `ValueError`를 보존합니다 (Shantanu, PR [22322](https://github.com/python/mypy/pull/22322))
- `-113`을 `librt.random`의 유효한 결과로 허용합니다 (Jahongir Qurbonov, PR [22420](https://github.com/python/mypy/pull/22420))
- 표현식이 두 번 평가되던 문제를 수정했습니다 (Jukka Lehtosalo, PRs [22596](https://github.com/python/mypy/pull/22596) and [22597](https://github.com/python/mypy/pull/22597))

### 문서와 도구

- `allow_interpreted_subclasses`를 문서화했습니다 (Piotr Sawicki, PR [22064](https://github.com/python/mypy/pull/22064))
- strict 모드가 활성화하는 선택적 검사와 `no-any-return` 오류 코드의 작동 방식을 명확히 설명했습니다 (inchang-ing, PR [22058](https://github.com/python/mypy/pull/22058), Ivan Levkivskyi, PR [22070](https://github.com/python/mypy/pull/22070))

### Typeshed 업데이트

- 추론 개선에 따라 `dict.__or__`의 업스트림 시그니처를 복원했습니다 (Marc Mueller, PR [22371](https://github.com/python/mypy/pull/22371))
- `--install-types`가 인식하는 서드파티 스텁 패키지를 업데이트했습니다 (Shantanu, PR [22382](https://github.com/python/mypy/pull/22382))

번들된 표준 라이브러리 스텁도 업데이트했습니다. [typeshed 비교](https://github.com/python/typeshed/compare/6d045a9fff15db83b49b89b14b8dd47ff382470c...dac770db25471e9d246f861fc25045398aeacd62)를 참고하세요.

### 감사의 말

이번 릴리스에 기여한 모든 mypy 기여자에게 감사드립니다.

- A5rocks
- Avinesh Kumar
- Donghoon Nam
- Edgar Ramírez Mondragón
- Hugo van Kemenade
- Huzaifa Iftikhar
- hwdev
- inchang-ing
- Ivan Levkivskyi
- Jahongir Qurbonov
- Jukka Lehtosalo
- jw9829
- Kevin Kannammalil
- lianxiaozhi
- Marc Mueller
- NavpreetSSidhu
- Pablo Galindo Salgado
- Piotr Sawicki
- Pixeless_
- Ryan Heard
- Shantanu
- Vaggelis Danias

mypy 개발을 지원해 준 Dropbox에도 감사드립니다.

## Mypy 2.4

mypy 2.4.0을 Python Package Index([PyPI](https://pypi.org/project/mypy/))에 업로드했습니다. Mypy는 Python용 정적 타입 검사기입니다. 이번 릴리스에는 새로운 기능, 성능 개선, 버그 수정이 포함되어 있습니다. 다음과 같이 설치할 수 있습니다.

```text
python3 -m pip install -U mypy
```

이번 릴리스의 전체 문서는 [Read the Docs](http://mypy.readthedocs.io)에서 읽을 수 있습니다.

### Python 3.15 지원

Mypy 2.4는 Python 3.15에서의 실행과 대부분의 Python 3.15 기능에 대한 타입 검사를 지원합니다. 여기에는 센티널 값을 위한 새로운 내장 `sentinel` 타입(PEP 661)이 포함되며, 이제 mypy가 이를 지원합니다(자세한 내용은 아래 참고). 지연 가져오기(PEP 810)와 컴프리헨션에서의 언패킹(PEP 798)도 지원합니다. 닫힌 TypedDict(PEP 728)는 mypy 2.2부터 지원되었지만, 역시 PEP 728에서 도입된 TypedDict 인자 `extra_items`는 아직 지원되지 않습니다. `extra_items` 지원은 향후 mypy 릴리스에서 추가될 예정입니다.

### 네이티브 파서 기본 활성화

이제 mypy는 기본적으로 새로운 네이티브 파서를 사용합니다. 이 파서는 Ruff 파서를 기반으로 하며, 표준 라이브러리 `ast` 모듈을 사용하는 레거시 파서보다 훨씬 빠릅니다. 네이티브 파서에는 다른 이점도 있습니다.

- 이전 Python 버전에서 mypy를 실행하더라도 더 새로운 Python 버전을 대상으로 하고 최신 Python 구문을 사용할 수 있습니다. 예를 들어 Python 3.14에서 mypy를 실행할 때 `--python-version 3.15`를 사용할 수 있습니다.
- 스텁 파일은 대상 Python 버전보다 새로운 구문을 사용할 수 있습니다. 예를 들어 Python 3.10에서 실행하거나 Python 3.10을 대상으로 할 때도 스텁에서 PEP 695 제네릭 클래스 구문(`class Box[T]: ...`)을 사용할 수 있습니다.
- 병렬 타입 검사에는 네이티브 파서가 필요합니다.

레거시 파서는 `--no-native-parser` 또는 구성 파일의 `native_parser = False`(pyproject.toml에서는 `[tool.mypy]` 아래의 `native_parser = false`)를 통해 여전히 사용할 수 있습니다. 레거시 파서는 2027년 초에 제거할 계획입니다. 네이티브 파서에서 문제가 발생하면 [이슈 트래커](https://github.com/python/mypy/issues)에 보고해 주세요.

레거시 파서와 달리 네이티브 파서는 `for` 문과 `with` 문으로 정의된 변수의 타입 주석을 지원하지 않습니다. 이러한 타입 주석은 조용히 무시되며, 대신 변수의 타입이 추론됩니다. 이는 Python 3.6에서 도입된 변수 어노테이션보다 앞서 존재했던, 매우 드물게 사용되는 기능입니다. 다른 형태의 타입 주석은 계속 지원됩니다. 이제 무시되는 타입 주석의 예는 다음과 같습니다.

```python
for i in x:  # type: int
    ...

with foo() as a:  # type: Foo
    ...
```

대신 문 앞에 변수 어노테이션을 사용할 수 있습니다.

```python
i: int
for i in x:
    ...

a: Foo
with foo() as a:
    ...
```

관련 변경 사항:

- 네이티브 파서를 기본값으로 설정했습니다 (Ivan Levkivskyi, PR [21823](https://github.com/python/mypy/pull/21823))
- 유효하지 않은 할당 표현식으로 발생하던 네이티브 파서의 비정상 종료를 수정했습니다 (Jukka Lehtosalo, PR [21882](https://github.com/python/mypy/pull/21882))
- UTF-8로 인코딩되지 않은 소스 파일에서 발생하던 네이티브 파서의 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [22066](https://github.com/python/mypy/pull/22066))
- 위치 전용 인자에 대한 동작을 네이티브 파서와 일치시켰습니다 (Ivan Levkivskyi, PR [21891](https://github.com/python/mypy/pull/21891))
- 네이티브 파서에서 독스트링을 보존합니다 (Ivan Levkivskyi, PR [21890](https://github.com/python/mypy/pull/21890))
- `parse_type_string()`에 네이티브 파서를 사용합니다 (Ivan Levkivskyi, PR [21965](https://github.com/python/mypy/pull/21965))
- 스레드를 사용할 수 없으면 순차 구문 분석으로 폴백합니다 (Jukka Lehtosalo, PR [21993](https://github.com/python/mypy/pull/21993))
- `ast-serialize`를 여러모로 개선했습니다 (Ivan Levkivskyi)

### 병렬 검사가 더 이상 실험적이지 않음

병렬 타입 검사는 더 이상 실험적인 기능이 아니며, 향후 mypy 릴리스에서 기본적으로 활성화될 예정입니다. 워커 수를 직접 지정하려면 `-n8` 또는 `--num-workers 8`을 사용하세요.

이제 mypy는 `-n auto`를 사용한 워커 수 자동 결정도 지원하며, mypy가 사용할 수 있는 CPU 코어를 기준으로 워커 수를 선택합니다. 대규모 프로젝트를 타입 검사할 때 워커 수가 매우 많으면 메모리를 많이 사용할 수 있으므로 자동 모드의 상한은 8이지만, 더 큰 수를 직접 지정할 수 있습니다.

mypy.ini(예: `[mypy]` 아래의 `num_workers = auto`)나 pyproject.toml(예: `[tool.mypy]` 아래의 `num_workers = "auto"`)에서도 이를 지정할 수 있습니다.

워커 8개를 사용할 때 최대 5배의 속도 향상을 확인했습니다.

자세한 내용은 [문서](https://mypy.readthedocs.io/en/stable/command_line.html#parallel)를 참고하세요.

관련 변경 사항:

- 순차 모드에서 2단계 타입 검사를 사용합니다 (Ivan Levkivskyi, PR [21973](https://github.com/python/mypy/pull/21973))
- 병렬 워커를 더 철저하게 정리합니다 (Ivan Levkivskyi, PR [21981](https://github.com/python/mypy/pull/21981))
- `riscv64` 워커 시작 시간 제한을 늘렸습니다 (Michael R. Crusoe, PR [21988](https://github.com/python/mypy/pull/21988))
- Windows에서 다중 프로세스 워커의 오류를 수정했습니다 (Chad Dombrova, PR [22016](https://github.com/python/mypy/pull/22016))
- macOS에서 워커 연결 시간 제한을 늘렸습니다 (Ivan Levkivskyi, PR [22029](https://github.com/python/mypy/pull/22029))
- 워커 시작 시 간단한 재시도를 추가해 보았습니다 (Ivan Levkivskyi, PR [21980](https://github.com/python/mypy/pull/21980))
- 워커 자동 선택을 지원합니다 (Kevin Kannammalil, PR [21983](https://github.com/python/mypy/pull/21983))

### PEP 661 센티널 지원

이제 mypy는 센티널 값([PEP 661](https://peps.python.org/pep-0661/))을 지원합니다. 센티널은 누락된 인자를 `None` 같은 유효한 값과 구별하는 데 유용합니다. 센티널을 타입 어노테이션에 직접 사용할 수 있으며, `is` 또는 `is not`으로 동일성을 검사하면 mypy가 타입을 좁힙니다.

```python
# On Python 3.15, sentinel is a builtin and the import isn't needed
from typing_extensions import sentinel

MISSING = sentinel("MISSING")

def process(value: int | None | MISSING = MISSING) -> None:
    if value is MISSING:
        print("No value")
    else:
        reveal_type(value)  # int | None
```

관련 변경 사항:

- PEP 661 센티널 지원을 추가했습니다 (Edgar Ramírez Mondragón, PR [21647](https://github.com/python/mypy/pull/21647))
- 센티널 타입 좁히기를 개선했습니다 (Marc Mueller, PR [21844](https://github.com/python/mypy/pull/21844))
- 제네릭 치환과 추론을 거치며 센티널 동일성이 손실되던 문제를 수정했습니다 (Edgar Ramírez Mondragón, PR [21888](https://github.com/python/mypy/pull/21888))
- 센티널을 일급 리터럴 타입으로 표현합니다 (Ivan Levkivskyi, PR [21919](https://github.com/python/mypy/pull/21919))
- 기존 센티널의 단순 별칭을 센티널 선언으로 인식합니다 (Edgar Ramírez Mondragón, PR [21972](https://github.com/python/mypy/pull/21972))
- 센티널 기본값에 대한 stubtest의 거짓 양성을 수정했습니다 (Edgar Ramírez Mondragón, PR [22017](https://github.com/python/mypy/pull/22017))

### `*tuple[Any, ...]`의 더 관대한 처리

이제 mypy는 튜플 타입과 가변 길이 제네릭 타입에서 `*tuple[Any, ...]`를 더 관대하게 처리합니다. 호환성을 검사할 때 언패킹된 부분은 임의 개수의 항목과 일치할 수 있지만, 명시적으로 지정된 항목은 여전히 일치해야 합니다. `*tuple[int, ...]`처럼 항목 타입이 `Any`가 아닌 가변 길이 튜플은 여전히 엄격하게 처리됩니다. 또한 이러한 튜플의 타입 추론과 인덱싱, 슬라이싱, 언패킹 지원도 개선됩니다.

```python
from typing import Any

def process(values: tuple[int, str]) -> None:
    ...

def example(values: tuple[int, *tuple[Any, ...]]) -> None:
    process(values)  # Now accepted
    first, second = values  # Now accepted
    reveal_type(first)   # int
    reveal_type(second)  # Any
```

관련 변경 사항:

- `*tuple[Any, ...]`를 관대하게 처리합니다(1부) (Ivan Levkivskyi, PR [22001](https://github.com/python/mypy/pull/22001))
- `*tuple[Any, ...]`를 관대하게 처리합니다(2부) (Ivan Levkivskyi, PR [22006](https://github.com/python/mypy/pull/22006))
- `*tuple[Any, ...]`를 관대하게 처리합니다(3부) (Ivan Levkivskyi, PR [22014](https://github.com/python/mypy/pull/22014))

### Mypyc 제너레이터와 코루틴 개선

이번 릴리스에는 제너레이터와 비동기 함수의 성능에 대한 많은 개선이 포함되어 있습니다. 개선 효과는 자유 스레딩 Python 빌드에서 특히 큽니다(마이크로벤치마크에서 mypy 2.3에 비해 2배 이상 빠름).

관련 변경 사항:

- 가능한 경우 제너레이터의 지역 상태를 C 지역 변수에 유지합니다 (Jukka Lehtosalo, PR [21982](https://github.com/python/mypy/pull/21982))
- 제너레이터가 실행되는 동안 다시 진입할 수 없도록 보장합니다 (Jukka Lehtosalo, PR [21939](https://github.com/python/mypy/pull/21939))
- 재개 시 제너레이터 헬퍼의 빠른 경로를 사용합니다 (Jukka Lehtosalo, PR [21954](https://github.com/python/mypy/pull/21954))
- 비공개 제너레이터 스필을 환경에서 제너레이터 객체로 옮겼습니다 (Jukka Lehtosalo, PR [21955](https://github.com/python/mypy/pull/21955))
- 모든 컴파일러 스필을 제너레이터 프레임에 유지합니다 (Jukka Lehtosalo, PR [21958](https://github.com/python/mypy/pull/21958))
- `am_send` 슬롯을 추가하고 `await`와 `yield from`에 `PyIter_Send`를 사용합니다 (Jukka Lehtosalo, PR [21979](https://github.com/python/mypy/pull/21979))
- 빌려 온 제너레이터 연산 결과 스필의 소유권을 수정했습니다 (Jukka Lehtosalo, PR [21986](https://github.com/python/mypy/pull/21986))
- 제너레이터 프레임 상태를 더 적극적으로 빌려 옵니다 (Jukka Lehtosalo, PR [21987](https://github.com/python/mypy/pull/21987))
- 제너레이터 환경 레이아웃을 오염시키지 않습니다 (Jukka Lehtosalo, PR [21990](https://github.com/python/mypy/pull/21990))
- 캡처되지 않은 제너레이터 상태를 비공개 프레임으로 옮겼습니다 (Jukka Lehtosalo, PR [21991](https://github.com/python/mypy/pull/21991))
- 중첩된 코루틴의 함수 래퍼를 지연하여 생성합니다 (Jukka Lehtosalo, PR [22048](https://github.com/python/mypy/pull/22048))
- 호출 가능 객체의 환경 링크를 final로 취급합니다 (Jukka Lehtosalo, PR [21956](https://github.com/python/mypy/pull/21956))
- 호출 가능 객체의 환경 링크를 빌려 옵니다 (Jukka Lehtosalo, PR [21957](https://github.com/python/mypy/pull/21957))

### 성능 개선

- `TypeForm` 인식으로 인한 속도 저하를 줄였습니다 (David Foster, PR [21833](https://github.com/python/mypy/pull/21833))
- 단일화 중에 유니언을 단순화하지 않도록 시도합니다 (Ivan Levkivskyi, PR [22035](https://github.com/python/mypy/pull/22035))

### Mypyc 개선

- 인스턴스 속성이 있는 `Exception` 서브클래스의 메모리 누수를 수정했습니다 (Vaggelis Danias, PR [21719](https://github.com/python/mypy/pull/21719))
- MRO 조상 모듈을 서브클래스를 정의하는 모듈의 의존성으로 기록합니다 (Giorgos Michas, PR [21743](https://github.com/python/mypy/pull/21743))
- 일관되지 않은 vtable 메서드 접두사를 수정했습니다 (Piotr Sawicki, PR [21812](https://github.com/python/mypy/pull/21812))
- 정적 메서드와 클래스 메서드의 함수 래퍼 디스크립터를 수정했습니다 (Piotr Sawicki, PR [21811](https://github.com/python/mypy/pull/21811))
- 프로퍼티 setter의 반환 값을 전파합니다 (Piotr Sawicki, PR [21814](https://github.com/python/mypy/pull/21814))
- 튜플 연산을 인라인합니다 (dnwpark, PR [21828](https://github.com/python/mypy/pull/21828))
- 내장 타입의 서브타입에 대한 `tp_dealloc`에서 서브타입의 참조만 지웁니다 (Piotr Sawicki, PR [21872](https://github.com/python/mypy/pull/21872))
- 네이티브가 아닌 속성 setter에서 실패한 캐스트를 수정했습니다 (Jukka Lehtosalo, PR [21877](https://github.com/python/mypy/pull/21877))
- `librt.threading.Lock`의 런타임 타입 검사를 수정했습니다 (Jukka Lehtosalo, PR [21876](https://github.com/python/mypy/pull/21876))
- 고정 너비 정수에 대한 `truthy-bool` 검사를 수정했습니다 (Shantanu, PR [21900](https://github.com/python/mypy/pull/21900))
- `bytearray(bytes_value[i:j])`를 특수화했습니다 (Shantanu, PR [21901](https://github.com/python/mypy/pull/21901))
- 튜플을 언박싱할 때의 오류 처리를 수정했습니다 (Jukka Lehtosalo, PR [21952](https://github.com/python/mypy/pull/21952))
- mypyc에서 유니코드 서로게이트에 대해 오류를 보고합니다 (Ivan Levkivskyi, PR [21936](https://github.com/python/mypy/pull/21936))
- `CPyFunction` 변수를 생성할 때의 이름 충돌을 수정했습니다 (Piotr Sawicki, PR [21992](https://github.com/python/mypy/pull/21992))
- 네이티브 간 가져오기를 동기화합니다 (Piotr Sawicki, PR [21887](https://github.com/python/mypy/pull/21887))
- 자유 스레딩에서 네이티브 속성 쓰기를 더 빠르게 만들었습니다 (Jukka Lehtosalo, PR [21748](https://github.com/python/mypy/pull/21748))
- 동시 순환 가져오기 중에 모듈이 누락되던 문제를 수정했습니다 (Piotr Sawicki, PR [22027](https://github.com/python/mypy/pull/22027))
- 클래스 본문에서 초기화된 `Final` 속성에 공유 값을 사용합니다 (Jukka Lehtosalo, PR [21932](https://github.com/python/mypy/pull/21932))

### 비정상 종료 수정

- 언패킹된 튜플을 대상으로 하는 match 문에서 발생하던 비정상 종료를 수정했습니다 (NIYONSHUTI Emmanuel, PR [21989](https://github.com/python/mypy/pull/21989))
- 유효하지 않은 `Concatenate` 사용에서 발생하던 비정상 종료를 수정했습니다 (themylogin, PR [21562](https://github.com/python/mypy/pull/21562))
- 발산하는 재귀 프로토콜과 관련된 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PRs [22036](https://github.com/python/mypy/pull/22036) and [22053](https://github.com/python/mypy/pull/22053))

### 문서 업데이트

- 최신 setuptools에 맞게 문서를 업데이트했습니다 (Shantanu, PR [21792](https://github.com/python/mypy/pull/21792))
- mypyc가 `abi3`를 지원하지 않는다는 점을 문서화했습니다 (Michael R. Crusoe, PR [22033](https://github.com/python/mypy/pull/22033))

### 패키징 변경

- macOS `x86_64`용 mypyc 가속 휠을 더 이상 제공하지 않습니다 [mypyc-wheels PR 119](https://github.com/mypyc/mypy_mypyc-wheels/pull/119)

### 그 밖의 주요 수정과 개선

- PEP 798에 대한 기본 지원을 추가했습니다 (Ivan Levkivskyi, PR [21976](https://github.com/python/mypy/pull/21976))
- PEP 798 지원을 `SupportsKeysAndGetItem`으로 일반화했습니다 (Shantanu, PR [22021](https://github.com/python/mypy/pull/22021))
- 예상되는 던더 메서드에 대한 stubtest의 처리를 개선했습니다 (Alex Waygood, PR [21764](https://github.com/python/mypy/pull/21764))
- `__replace__`와 관련된 또 다른 변성 문제를 수정했습니다 (Shantanu, PR [21737](https://github.com/python/mypy/pull/21737))
- 태스크 그룹에 대한 잘못된 `unused-awaitable` 오류를 방지합니다 (A5rocks, PR [21766](https://github.com/python/mypy/pull/21766))
- 제네릭 기본값의 strict-optional 처리를 수정했습니다 (Shantanu, PR [21788](https://github.com/python/mypy/pull/21788))
- `NamedTuple`과 `TypedDict`에서 `ParamSpec`을 허용합니다 (A5rocks, PR [21044](https://github.com/python/mypy/pull/21044))
- `builtins.ellipsis`를 `types.EllipsisType`으로 교체했습니다 (Ali Hamdan, PR [21911](https://github.com/python/mypy/pull/21911))
- `sys.platform`에 대한 `in` 및 `not in` 검사를 지원합니다 (Jelle Zijlstra, PR [21913](https://github.com/python/mypy/pull/21913))
- 리터럴 인자가 있는 자기 매칭 클래스 패턴에 대한 match 문의 타입 좁히기를 수정했습니다 (NIYONSHUTI Emmanuel, PR [21918](https://github.com/python/mypy/pull/21918))
- 호출 가능한 열거형의 타입 좁히기를 수정했습니다 (NIYONSHUTI Emmanuel, PR [21946](https://github.com/python/mypy/pull/21946))
- 기대되는 self 타입을 검사할 때 `Annotated`로 감싼 `Self`를 처리합니다 (NIYONSHUTI Emmanuel, PR [21928](https://github.com/python/mypy/pull/21928))
- 오류를 무시하는 의존성의 새로운 구문에 대해 불필요하게 오류를 내지 않습니다 (A5rocks, PR [21883](https://github.com/python/mypy/pull/21883))
- 오버로드 서브타이핑의 예외적인 경우를 처리합니다 (Ivan Levkivskyi, PRs [22007](https://github.com/python/mypy/pull/22007) and [22030](https://github.com/python/mypy/pull/22030))
- 타입 별칭 지연 로직을 통합했습니다 (Ivan Levkivskyi, PR [22015](https://github.com/python/mypy/pull/22015))
- match 패턴 AST 어노테이션을 구체적인 변형으로 좁혔습니다 (Adam Dangoor, PR [22000](https://github.com/python/mypy/pull/22000))
- 내장 시그니처 훅의 반환 타입을 좁혔습니다 (Adam Dangoor, PR [21995](https://github.com/python/mypy/pull/21995))

### Typeshed 업데이트

표준 라이브러리 typeshed 스텁 변경의 전체 목록은 [git log](https://github.com/python/typeshed/commits/main?after=6d045a9fff15db83b49b89b14b8dd47ff382470c+0&branch=main&path=stdlib)를 참고하세요.

### Mypy 2.4.1

- 2단계 타입 검사에서 오버로드를 하나의 전체로 처리합니다 (Ivan Levkivskyi, PR [22231](https://github.com/python/mypy/pull/22231))
- mypyc에서 프레임 전용 중첩 함수에 대한 재귀 설정을 건너뜁니다 (Piotr Sawicki, PR [22187](https://github.com/python/mypy/pull/22187))

### 감사의 말

이번 릴리스에 기여한 모든 mypy 기여자에게 감사드립니다.

- A5rocks
- Adam Dangoor
- Alex Waygood
- Ali Hamdan
- Brian Helba
- Chad Dombrova
- David Foster
- dnwpark
- Edgar Ramírez Mondragón
- Giorgos Michas
- Ivan Levkivskyi
- Jelle Zijlstra
- Jukka Lehtosalo
- Marc Mueller
- Michael R. Crusoe
- NIYONSHUTI Emmanuel
- Piotr Sawicki
- Shantanu
- themylogin
- Vaggelis Danias
- Willy Bruns

mypy 개발을 지원해 준 제 고용주 Dropbox에도 감사드립니다.

## Mypy 2.3

mypy 2.3.0을 Python Package Index([PyPI](https://pypi.org/project/mypy/))에 업로드했습니다. Mypy는 Python용 정적 타입 검사기입니다. 이번 릴리스에는 새로운 기능, 성능 개선, 버그 수정이 포함되어 있습니다. 다음과 같이 설치할 수 있습니다.

```text
python3 -m pip install -U mypy
```

이번 릴리스의 전체 문서는 [Read the Docs](http://mypy.readthedocs.io)에서 읽을 수 있습니다.

### 새로운 네이티브 파서로의 전환 예정

곧 새로운 네이티브 파서(`--native-parser`)를 기본적으로 활성화할 계획입니다. 프로젝트에서 네이티브 파서를 시험해 보고 문제가 있으면 [mypy 이슈 트래커](https://github.com/python/mypy/issues)에 보고해 주시기를 권장합니다.

### Mypyc 자유 스레딩 메모리 안전성

GIL이 없는 자유 스레딩 Python 빌드에서는 경쟁 상태가 있을 때(예: 한 스레드가 리스트 항목을 읽는 동안 다른 스레드가 같은 리스트 항목에 동시에 쓰는 경우) 메모리 안전성을 보장하기 위해 추가적인 동기화 기본 요소나 잠금 없는 알고리즘이 필요합니다. 이번 릴리스는 자유 스레딩의 메모리 안전성을 크게 개선합니다.

이제 자유 스레딩 Python 빌드에서 리스트 연산은 경쟁 상태가 있더라도 메모리 안전합니다. 여기에는 약간의 성능 비용이 따릅니다. 리스트를 많이 사용하는 워크로드에서는 리스트 대신 `librt.vecs.vec`를 사용하는 편이 훨씬 빠른 경우가 많지만, `vec`는 완전히 메모리 안전하지 않으며(앞으로도 그렇게 되지 않을 가능성이 높으며) 사용자가 경쟁 상태를 피해야 한다는 점에 유의하세요. 새로 도입된 `librt.threading.Lock`이 이를 돕습니다. 튜플은 불변이어서 메모리 안전성을 보장하기 위한 비용이 큰 동기화가 필요하지 않으므로, 가변 길이 튜플을 사용하는 것도 리스트보다 효율적일 수 있습니다.

이제 자유 스레딩 빌드에서 경쟁 상태가 있을 때 인스턴스 속성 접근도 (대부분) 메모리 안전합니다. 남아 있는 안전하지 않은 경우는 향후 릴리스에서 수정할 계획입니다.

전체 변경 목록:

- 자유 스레딩 빌드에서 속성 접근을 메모리 안전하게 만들었습니다 (Jukka Lehtosalo, PR [21705](https://github.com/python/mypy/pull/21705))
- 자유 스레딩에서 인스턴스 속성을 안전하지 않게 빌려 오던 문제를 수정했습니다 (Jukka Lehtosalo, PR [21688](https://github.com/python/mypy/pull/21688))
- 자유 스레딩 빌드에서 리스트 항목 가져오기/설정을 더 메모리 안전하게 만들었습니다 (Jukka Lehtosalo, PR [21683](https://github.com/python/mypy/pull/21683))
- 자유 스레딩 빌드에서 리스트 항목을 빌려 오지 않습니다 (Jukka Lehtosalo, PR [21679](https://github.com/python/mypy/pull/21679))
- 자유 스레딩 빌드에서 리스트로부터의 다중 할당을 메모리 안전하게 만들었습니다 (Jukka Lehtosalo, PR [21684](https://github.com/python/mypy/pull/21684))
- 자유 스레딩 빌드에서 리스트에 대한 `for` 루프를 메모리 안전하게 만들었습니다 (Jukka Lehtosalo, PR [21686](https://github.com/python/mypy/pull/21686))
- 자유 스레딩 빌드에서 `list.count`의 메모리 안전성을 수정했습니다 (Jukka Lehtosalo, PR [21680](https://github.com/python/mypy/pull/21680))
- 자유 스레딩 빌드에서 리스트로부터의 `vec` 생성을 메모리 안전하게 만들었습니다 (Jukka Lehtosalo, PR [21681](https://github.com/python/mypy/pull/21681))

### librt.threading: 빠른 네이티브 잠금 타입

이제 mypyc는 컴파일된 코드에서 사용하도록 최적화된 잠금 타입인 `librt.threading.Lock`을 지원합니다. `threading.Lock`보다 2배에서 4배 빠를 수 있습니다.

기여: Jukka Lehtosalo (PR [21690](https://github.com/python/mypy/pull/21690), PR [21697](https://github.com/python/mypy/pull/21697)).

### Mypyc: 읽기 전용 Final 인스턴스 속성

`Final`로 선언된 네이티브 클래스의 인스턴스 속성은 이제 런타임에 읽기 전용입니다. 이를 통해 추가적인 최적화가 가능해지며, 이제 가능하면 성능에 민감한 모든 속성에 `Final`을 사용하는 것이 권장됩니다.

관련 변경 사항:

- 인스턴스 속성이 `Final`이면 런타임에 읽기 전용으로 만듭니다 (Jukka Lehtosalo, PR [21666](https://github.com/python/mypy/pull/21666))
- final 속성을 더 적극적으로 빌려 옵니다 (Jukka Lehtosalo, PR [21702](https://github.com/python/mypy/pull/21702))
- mypyc의 `Final` 문서를 개선했습니다 (Jukka Lehtosalo, PR [21713](https://github.com/python/mypy/pull/21713))

### Mypyc 문서 업데이트

- 자유 스레딩에서의 경쟁 상태에 관한 문서를 업데이트했습니다 (Jukka Lehtosalo, PR [21726](https://github.com/python/mypy/pull/21726))
- mypyc의 자유 스레딩 Python 호환성 문서를 업데이트했습니다 (Jukka Lehtosalo, PR [21711](https://github.com/python/mypy/pull/21711))
- `ispace` 등 `librt.strings`에 최근 추가된 항목을 문서화했습니다 (Jukka Lehtosalo, PR [21696](https://github.com/python/mypy/pull/21696))

### 기타 Mypyc 개선

- 참조 횟수를 세는 언박싱된 속성을 설정할 때의 참조 누수를 수정했습니다 (Tom Bannink, PR [21657](https://github.com/python/mypy/pull/21657))
- 함수 래퍼의 메모리 누수를 수정했습니다 (Piotr Sawicki, PR [21654](https://github.com/python/mypy/pull/21654))
- `librt.strings`에서 유효하지 않은 코드 포인트 값의 처리를 수정했습니다 (Jukka Lehtosalo, PR [21634](https://github.com/python/mypy/pull/21634))
- 스필된 레지스터의 비결정적 순서를 수정했습니다 (Jukka Lehtosalo, PR [21632](https://github.com/python/mypy/pull/21632))
- frozenset으로 인한 비결정적 컴파일러 출력을 수정했습니다 (Jukka Lehtosalo, PR [21631](https://github.com/python/mypy/pull/21631))

### 메시지 변경

- 바인딩되지 않은 타입 변수에 관한 참고 메시지의 오류 코드를 수정했습니다 (Jukka Lehtosalo, PR [21668](https://github.com/python/mypy/pull/21668))

### 그 밖의 주요 수정과 개선

- Emscripten 교차 컴파일 감지에 `PYODIDE` 환경 변수를 사용합니다 (Agriya Khetarpal, PR [21714](https://github.com/python/mypy/pull/21714))
- frozendict 멤버십 검사에서 타입을 좁힙니다 (Shantanu, PR [21709](https://github.com/python/mypy/pull/21709))
- 정적 컨테이너의 멤버십 타입 좁히기에서 사용자 정의 동등 비교의 처리를 수정했습니다 (Shantanu, PR [21706](https://github.com/python/mypy/pull/21706))
- 어노테이션이 없는 비동기 함수에 대해 `Coroutine`을 추론합니다 (Jingchen Ye, PR [21651](https://github.com/python/mypy/pull/21651))
- 데이터 클래스 replace로 인한 변성 추론 문제를 수정했습니다 (Shantanu, PR [21694](https://github.com/python/mypy/pull/21694))
- Python >= 3.13에서 데이터 클래스 타입 좁히기의 회귀를 수정했습니다 (ygale, PR [21675](https://github.com/python/mypy/pull/21675))
- mypy 데몬에서 별표 가져오기 의존성을 수정했습니다 (Jukka Lehtosalo, PR [21673](https://github.com/python/mypy/pull/21673))
- 건너뛴 가져오기가 오래된 것으로 간주되던 문제를 수정했습니다 (Piotr Sawicki, PR [21639](https://github.com/python/mypy/pull/21639))
- `--cache-map`에서 `.ff` 파일을 지원합니다 (Jukka Lehtosalo, PR [21633](https://github.com/python/mypy/pull/21633))

### Typeshed 업데이트

표준 라이브러리 typeshed 스텁 변경의 전체 목록은 [git log](https://github.com/python/typeshed/commits/main?after=f76037a1eb3923c67a8bc0e302ee9c016ffb3431+0&branch=main&path=stdlib)를 참고하세요.

### Mypy 2.3.1

- 이중으로 yield하는 Iterator에서 발생하던 mypyc 비정상 종료를 수정했습니다 (Daniël van Noord, PR [21826](https://github.com/python/mypy/pull/21826))
- 상속된 데이터 클래스에 대한 mypyc의 `default_factory`를 수정했습니다 (Daniël van Noord, PR [21785](https://github.com/python/mypy/pull/21785))
- 코루틴이 완료되면 mypyc 코루틴 환경을 지웁니다 (Piotr Sawicki, PR [21734](https://github.com/python/mypy/pull/21734))
- 오버로드의 반환 값을 언패킹할 때 발생하던 비정상 종료를 수정했습니다 (Shantanu, PR [21830](https://github.com/python/mypy/pull/21830))

### 감사의 말

이번 릴리스에 기여한 모든 mypy 기여자에게 감사드립니다.

- Agriya Khetarpal
- Ethan Sarp
- Ivan Levkivskyi
- Jingchen Ye
- Jukka Lehtosalo
- Piotr Sawicki
- Shantanu
- Tom Bannink
- Viktor Szépe
- ygale

mypy 개발을 지원해 준 제 고용주 Dropbox에도 감사드립니다.

## Mypy 2.2

mypy 2.2.0을 Python Package Index([PyPI](https://pypi.org/project/mypy/))에 업로드했습니다. Mypy는 Python용 정적 타입 검사기입니다. 이번 릴리스에는 새로운 기능, 성능 개선, 버그 수정이 포함되어 있습니다. 다음과 같이 설치할 수 있습니다.

```text
python3 -m pip install -U mypy
```

이번 릴리스의 전체 문서는 [Read the Docs](http://mypy.readthedocs.io)에서 읽을 수 있습니다.

### 닫힌 TypedDict 지원 (PEP 728)

이제 mypy는 PEP 728에 명시된 닫힌 TypedDict를 지원합니다. 닫힌 TypedDict에는 명시적으로 정의된 키 이외의 추가 키가 있을 수 없습니다. 덕분에 알 수 없는 키가 있을 가능성 때문에 원래는 안전하지 않았을 특정 연산을 타입 검사기가 안전하다고 판단할 수 있습니다.

`TypedDict`에 `closed` 키워드 인자를 사용할 수 있습니다.

```python
HasName = TypedDict("HasName", {"name": str})
HasOnlyName = TypedDict("HasOnlyName", {"name": str}, closed=True)
Movie = TypedDict("Movie", {"name": str, "year": int})

movie: Movie = {"name": "Nimona", "year": 2023}
has_name: HasName = movie  # OK: HasName is open (default)
has_only_name: HasOnlyName = movie  # Error: HasOnlyName is closed and Movie has extra "year" key
```

닫힌 TypedDict를 사용하면 타입 검사기가 어떤 키가 있는지 정확히 알 수 있으므로 더 정밀한 타입 검사가 가능합니다. 이는 TypedDict 유니언을 다룰 때나 TypedDict가 정확한 형태를 따르도록 보장하고 싶을 때 특히 유용합니다.

`closed` 키워드를 사용하면 `in` 검사를 통한 안전한 타입 좁히기도 가능합니다.

```python
Book = TypedDict('Book', {'book': str}, closed=True)
DVD = TypedDict('DVD', {'dvd': str}, closed=True)
type Inventory = Book | DVD

def print_type(inventory: Inventory) -> None:
    if "book" in inventory:
        # Type is narrowed to Book here - safe because DVD is closed
        print(inventory["book"])
    else:
        # Type is narrowed to DVD here
        print(inventory["dvd"])
```

`closed` 키워드는 클래스 기반 구문에서도 지원됩니다.

```python
class HasOnlyName(TypedDict, closed=True):
    name: str
```

닫힌 TypedDict는 구조적 타입이므로, 닫힌 TypedDict는 같은 키를 가진 열린 TypedDict에 할당할 수 있지만 그 반대는 불가능하다는 점에 유의하세요.

기여: Alice (PR [21382](https://github.com/python/mypy/pull/21382)).

### 타입 변수 기본값 완전 지원 (PEP 696)

이제 mypy는 PEP 696에 명시된 타입 변수 기본값을 완전히 지원합니다. 이를 통해 제네릭 클래스, 함수, 타입 별칭에서 타입 매개변수의 기본값을 지정할 수 있습니다.

기존 구문(Python 3.12 이하):

```python
T = TypeVar("T", default=int)  # This means that if no type is specified T = int

@dataclass
class Box(Generic[T]):
    value: T | None = None

reveal_type(Box())                      # type is Box[int]
reveal_type(Box(value="Hello World!"))  # type is Box[str]
```

새로운 구문(Python 3.13 이상):

```python
class Box[T = int]:
    def __init__(self, value: T) -> None:
        self.value = value

reveal_type(Box())                      # type is Box[int]
reveal_type(Box(value="Hello World!"))  # type is Box[str]
```

타입 변수 기본값은 클래스, 함수, 타입 별칭을 포함한 모든 형태의 제네릭에서 작동합니다. 이번 릴리스는 재귀적 기본값, 타입 변수 간의 의존성, 가변 길이 제네릭과의 상호 작용과 관련된 여러 예외적인 경우를 수정하여 구현을 완성합니다.

기여: Ivan Levkivskyi (PRs [21491](https://github.com/python/mypy/pull/21491), [21526](https://github.com/python/mypy/pull/21526), [21544](https://github.com/python/mypy/pull/21544)).

### `__new__()`의 명시적 반환 타입 존중

이제 mypy는 `__new__()` 메서드에 명시적으로 어노테이션된 반환 타입을 존중합니다. 이전에는 mypy가 명시적 어노테이션을 무시하고 항상 `__new__()`가 현재 클래스의 인스턴스를 반환한다고 가정했습니다.

이 변경으로 암시적 타입과 다른 반환 타입을 명시적으로 어노테이션하면 mypy가 명시적 어노테이션을 사용합니다.

```python
class Factory:
    def __new__(cls) -> Product:
        return Product()

reveal_type(Factory())  # type is Product, not Factory
```

명시적 어노테이션이 현재 클래스의 서브타입이 아니면 엄밀히 말해 타입 안전하지 않으므로, mypy는 여전히 정의 위치에서 오류를 보고한다는 점에 유의하세요.

하위 호환성을 위해 두 가지 예외가 있습니다.

- 반환 타입이 `Any`이면 mypy는 여전히 현재 클래스를 반환 타입으로 사용합니다.
- 명시적 반환 타입이 슈퍼클래스에서 왔고 암시적 반환 타입의 슈퍼타입이면, mypy는 (더 구체적인) 암시적 반환 타입을 사용합니다.

```python
class A:
    def __new__(cls) -> A: ...

reveal_type(A())  # type is A

class B:
    def __new__(cls) -> B:
        return cls()

class C(B): ...
reveal_type(C())  # type is C
```

이로써 명시적인 `__new__()` 반환 타입이 무시되던 여러 오래된 문제가 수정됩니다.

기여: Ivan Levkivskyi (PR [21441](https://github.com/python/mypy/pull/21441)).

### TypeForm 지원이 더 이상 실험적이지 않음

`TypeForm` 지원은 더 이상 실험적인 기능이 아닙니다. `TypeForm`(Python 3.14에서 도입)을 사용하면 타입 표현식을 받는 매개변수에 어노테이션을 달 수 있어, 타입을 값으로 다루는 함수에 대해 더 나은 타입 검사를 제공합니다.

```python
from typing import TypeForm

def make_list(tp: TypeForm[T]) -> list[T]:
    ...

# Correctly typed as list[int]
int_list = make_list(int)
```

`TypeForm` 지원은 이전에 성능 회귀 때문에 mypy 2.1에서 되돌려졌지만, 이제 이 문제가 완화되었습니다.

기여: Ivan Levkivskyi, Jelle Zijlstra (PRs [21262](https://github.com/python/mypy/pull/21262), [21591](https://github.com/python/mypy/pull/21591), [21459](https://github.com/python/mypy/pull/21459)).

### Python 3.14용 실험적 WASM 휠

이제 mypy는 Python 3.14용 실험적 WebAssembly(WASM) 휠을 제공합니다. 이를 통해 Pyodide와 브라우저 기반 Python 구현 같은 WASM 환경에서 mypy를 실행할 수 있습니다.

WASM 휠은 실험적인 것으로 간주되며 네이티브 빌드에 비해 제한이 있을 수 있습니다. WASM 환경에서 mypy를 사용하면서 문제가 발생하면 보고해 주세요.

기여: Ivan Levkivskyi (PR [21671](https://github.com/python/mypy/pull/21671)).

### Mypyc 자유 스레딩 개선

- 자유 스레딩 빌드에서 함수 래퍼를 스레드 안전하게 만들었습니다 (Jukka Lehtosalo, PR [21620](https://github.com/python/mypy/pull/21620))
- 자유 스레딩 빌드에서 리스트의 remove와 index를 스레드 안전하게 만들었습니다 (Jukka Lehtosalo, PR [21614](https://github.com/python/mypy/pull/21614))
- 자유 스레딩 빌드에서 딕셔너리 순회의 메모리 안전성을 수정했습니다 (Jukka Lehtosalo, PR [21617](https://github.com/python/mypy/pull/21617))
- 자유 스레딩 빌드에서 일부 dict 프리미티브를 스레드 안전하게 만들었습니다 (Jukka Lehtosalo, PR [21616](https://github.com/python/mypy/pull/21616))
- 인자 구문 분석의 자유 스레딩 경쟁 상태를 수정했습니다 (Jukka Lehtosalo, PR [21613](https://github.com/python/mypy/pull/21613))
- 자유 스레딩을 문서화하고 그 밖의 문서를 업데이트했습니다 (Jukka Lehtosalo, PR [21494](https://github.com/python/mypy/pull/21494))

### `librt.strings` 업데이트

- 코드 포인트 프리미티브 `librt.strings.toupper`와 `librt.strings.tolower`를 추가했습니다 (Vaggelis Danias, PR [21553](https://github.com/python/mypy/pull/21553))
- 코드 포인트 프리미티브 `librt.strings.isidentifier`를 추가했습니다 (Vaggelis Danias, PR [21522](https://github.com/python/mypy/pull/21522))
- 코드 포인트 프리미티브 `librt.strings.isalpha`를 추가했습니다 (Vaggelis Danias, PR [21521](https://github.com/python/mypy/pull/21521))
- 코드 포인트 프리미티브 `librt.strings.isalnum`을 추가했습니다 (Vaggelis Danias, PR [21509](https://github.com/python/mypy/pull/21509))
- 코드 포인트 프리미티브 `librt.strings.isdigit`을 추가했습니다 (Vaggelis Danias, PR [21504](https://github.com/python/mypy/pull/21504))
- 문자 프리미티브 `librt.strings.isspace`를 추가했습니다 (Vaggelis Danias, PR [21462](https://github.com/python/mypy/pull/21462))

### Mypyc 개선

- 클래스 변수와 모듈 변수의 이름이 같을 때의 이름 조회를 수정했습니다 (Jukka Lehtosalo, PR [21594](https://github.com/python/mypy/pull/21594))
- 처리되지 않은 예외가 발생하면 파일과 줄 번호를 보고합니다 (Jukka Lehtosalo, PR [21584](https://github.com/python/mypy/pull/21584))
- 우변 타입에 `self` 대신 `other` 인자를 사용합니다 (Ryan Heard, PR [21569](https://github.com/python/mypy/pull/21569))
- 메서드 시그니처를 가져올 때 `method_sig`를 사용합니다 (Ryan Heard, PR [21567](https://github.com/python/mypy/pull/21567))
- `separate=True`에서 상속된 속성 기본값을 유지합니다 (Jo, PR [21547](https://github.com/python/mypy/pull/21547))
- 증분 빌드에서 그룹 간 헤더 의존성이 누락되던 문제를 수정했습니다 (Jo, PR [21490](https://github.com/python/mypy/pull/21490))
- 상속된 `__mypyc_defaults_setup`에 대한 그룹 간 호출을 수정했습니다 (Jo, PR [21481](https://github.com/python/mypy/pull/21481))
- `separate=True`에서 클래스 구조체 레이아웃이 비결정적이던 문제를 수정했습니다 (Vaggelis Danias, PR [21530](https://github.com/python/mypy/pull/21530))
- `s[i] == 'x'`를 코드 포인트 정수 비교로 특수화합니다 (Vaggelis Danias, PR [21579](https://github.com/python/mypy/pull/21579))
- mypyc bytes 연결의 참조 누수를 수정했습니다 (Colinxu2020, PR [21469](https://github.com/python/mypy/pull/21469))

### 비정상 종료 수정

- 유효하지 않은 재귀 가변 길이 별칭에서 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [21572](https://github.com/python/mypy/pull/21572))
- 합성 타입의 가변 길이 언패킹에서 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [21555](https://github.com/python/mypy/pull/21555))
- 가변 길이 튜플과 인스턴스의 meet가 처리되지 않아 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [21558](https://github.com/python/mypy/pull/21558))
- 함수 안에 중첩된 지연된 제네릭 클래스에서 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [21557](https://github.com/python/mypy/pull/21557))
- 가변 길이 언패킹이 있는 새 스타일 타입 별칭에서 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [21551](https://github.com/python/mypy/pull/21551))
- 재귀적인 타입 변수 기본값에서 발생하던 여러 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [21491](https://github.com/python/mypy/pull/21491))
- 빈 `Annotated` 타입 적용에서 발생하던 비정상 종료를 수정했습니다 (Rayan Salhab, PR [21503](https://github.com/python/mypy/pull/21503))
- 클래스 베이스에서 `Unpack`을 인자 없이 사용할 때 발생하던 비정상 종료를 수정했습니다 (Sai Asish Y, PR [21470](https://github.com/python/mypy/pull/21470))

### 성능 개선

- 옵션 스냅샷을 메모이제이션합니다 (Kevin Kannammalil, PR [21354](https://github.com/python/mypy/pull/21354))
- `not_ready_deps` 추적을 mypy 내부와 관련된 것으로 포함하지 않습니다 (Kevin Kannammalil, PR [21389](https://github.com/python/mypy/pull/21389))
- 단일 요소 SCC의 전이 의존성 해시 속도를 높였습니다 (Kevin Kannammalil, PR [21390](https://github.com/python/mypy/pull/21390))
- typeform 검사를 최적화했습니다 (Jelle Zijlstra, PR [21459](https://github.com/python/mypy/pull/21459))

### 네이티브 파서 개선

- `--native-parser`와 함께 `--shadow-file`을 지원합니다 (Jukka Lehtosalo, PR [21623](https://github.com/python/mypy/pull/21623))
- 네이티브 파서에 Python 버전 검사를 추가했습니다 (Kevin Kannammalil, PR [21539](https://github.com/python/mypy/pull/21539))
- nativeparse가 소스 코드를 직접 구문 분석할 수 있게 했습니다 (bzoracler, PR [21260](https://github.com/python/mypy/pull/21260))

### 그 밖의 주요 수정과 개선

- `too many positional arguments` 오류에 함수 정의 참고 메시지를 추가했습니다 (Kevin Kannammalil, PR [21410](https://github.com/python/mypy/pull/21410))
- exportjson 도구(.ff 캐시를 .json으로 변환)를 수정했습니다 (Jukka Lehtosalo, PR [21628](https://github.com/python/mypy/pull/21628))
- 고정 형식 캐시의 JSON에서 부동소수점 수를 지원합니다 (Ivan Levkivskyi, PR [21603](https://github.com/python/mypy/pull/21603))
- 하위 호환성을 유지하도록 `TypedDictType.__init__` 시그니처를 업데이트했습니다 (Jukka Lehtosalo, PR [21590](https://github.com/python/mypy/pull/21590))
- 유니언을 상한으로 하는 `TypeVar`의 생성자 호출을 수정했습니다 (Jingchen Ye, PR [21571](https://github.com/python/mypy/pull/21571))
- 컴프리헨션에서 리터럴 키를 사용하는 `TypedDict` 인덱싱을 수정했습니다 (Jingchen Ye, PR [21556](https://github.com/python/mypy/pull/21556))
- 언패킹된 빈 튜플 인덱스를 올바르게 처리합니다 (Ivan Levkivskyi, PR [21545](https://github.com/python/mypy/pull/21545))
- 튜플 타입의 self 타입에 대한 프로토콜 검사를 지원합니다 (Ivan Levkivskyi, PR [21535](https://github.com/python/mypy/pull/21535))
- 가변 길이 튜플 서브클래스의 경계 사례를 수정했습니다 (Ivan Levkivskyi, PR [21518](https://github.com/python/mypy/pull/21518))
- 튜플 타입의 생성자를 특수 처리합니다 (Ivan Levkivskyi, PR [21502](https://github.com/python/mypy/pull/21502))
- `Union[TypedDict, dict[K, V]]`에서 “Expected TypedDict key to be string literal” 거짓 양성이 나오던 문제를 수정했습니다 (Zakir Jiwani, PR [21511](https://github.com/python/mypy/pull/21511))
- 타입 추론에 명시적인 `Never`를 사용합니다 (Ivan Levkivskyi, PR [21497](https://github.com/python/mypy/pull/21497))
- 정적으로 알려진 컨테이너의 멤버십 검사에서 타입을 좁힙니다 (Shantanu, PR [21461](https://github.com/python/mypy/pull/21461))
- 튜플 멤버십 검사의 부정 타입 좁히기를 개선했습니다 (Shantanu, PR [21456](https://github.com/python/mypy/pull/21456))
- `TypedDict` 데코레이터를 분석합니다 (Pranav Manglik, PR [21267](https://github.com/python/mypy/pull/21267))
- Python 3.15 테스트를 시작했습니다 (Marc Mueller, PR [21439](https://github.com/python/mypy/pull/21439))
- 함수 안에 중첩된 `NamedTuple`, `TypedDict`, `Enum`, 일반 클래스의 처리를 개선했습니다 (Ivan Levkivskyi, PR [21478](https://github.com/python/mypy/pull/21478))

### Typeshed 업데이트

표준 라이브러리 typeshed 스텁 변경 사항의 전체 목록은 [git log](https://github.com/python/typeshed/commits/main?after=616424285beccaa76f90e87e1e922b1dc68710ca+0&branch=main&path=stdlib)를 참고하세요.

### 감사의 말

이번 릴리스에 기여한 모든 mypy 기여자에게 감사드립니다.

- Adam Turner
- alicederyn
- bzoracler
- Colinxu2020
- georgesittas
- Ivan Levkivskyi
- Jelle Zijlstra
- Jingchen Ye
- Jukka Lehtosalo
- Kevin Kannammalil
- lphuc2250gma
- Marc Mueller
- Pranav Manglik
- Rayan Salhab
- Ryan Heard
- Sai Asish Y
- Shantanu
- sobolevn
- Vaggelis Danias
- Victor Letichevsky
- Zakir Jiwani

mypy 개발을 지원해 준 제 고용주 Dropbox에도 감사드립니다.

## Mypy 2.1

방금 mypy 2.1.0을 Python Package Index([PyPI](https://pypi.org/project/mypy/))에 업로드했습니다. Mypy는 Python용 정적 타입 검사기입니다. 이번 릴리스에는 새 기능, 성능 개선, 버그 수정이 포함되어 있습니다. 다음과 같이 설치할 수 있습니다.

```text
python3 -m pip install -U mypy
```

이번 릴리스의 전체 문서는 [Read the Docs](http://mypy.readthedocs.io)에서 읽을 수 있습니다.

### librt.vecs: Mypyc용 빠른 가변 크기 배열 타입

새 `librt.vecs` 모듈은 mypyc에서 사용하도록 최적화된 효율적인 가변 크기 배열 타입 `vec`을 제공합니다. 정수와 부동소수점 값 타입을 담는 빠른 압축 배열을 제공하며, mypyc로 컴파일한 코드에서 `list`보다 **몇 배 더 빠르고** `array.array`보다는 수십 배 빠를 수 있습니다. 중첩된 `vec` 객체와 `vec[vec[str]]` 같은 값 타입이 아닌 항목도 지원합니다.

자세한 내용은 [문서](https://mypyc.readthedocs.io/en/latest/librt_vecs.html)를 참고하세요.

기여: Jukka Lehtosalo.

### librt.random: 빠른 의사 난수 생성

새 `librt.random` 모듈은 mypyc로 컴파일한 코드에 최적화된 빠른 의사 난수 생성을 제공합니다. 컴파일된 코드에서 표준 라이브러리 `random` 모듈보다 3배에서 10배 빠를 수 있습니다.

자세한 내용은 [문서](https://mypyc.readthedocs.io/en/latest/librt_random.html)를 참고하세요.

기여: Jukka Lehtosalo (PR [21433](https://github.com/python/mypy/pull/21433)).

### Mypyc 개선

- 증분 자체 컴파일을 활성화했습니다 (Vaggelis Danias, PR [21369](https://github.com/python/mypy/pull/21369))
- 여러 파일을 컴파일할 때 컴파일 순서를 일관되게 했습니다 (Piotr Sawicki, PR [21419](https://github.com/python/mypy/pull/21419))
- `StopAsyncIteration`에 접근할 때 발생하던 비정상 종료를 수정했습니다 (Piotr Sawicki, PR [21406](https://github.com/python/mypy/pull/21406))
- `separate` 플래그를 사용한 증분 컴파일을 수정했습니다 (Vaggelis Danias, PR [21299](https://github.com/python/mypy/pull/21299))

### 비정상 종료 수정

- `--allow-redefinition`과 `global` 선언을 함께 사용할 때 부분 타입에서 발생하던 비정상 종료를 수정했습니다 (Jukka Lehtosalo, PR [21428](https://github.com/python/mypy/pull/21428))
- 깨진 awaitable 제너레이터 패치를 수정했습니다 (Ivan Levkivskyi, PR [21435](https://github.com/python/mypy/pull/21435))

### 메시지 변경

- 인자 수가 적을 때의 함수 호출 오류 메시지를 수정했습니다 (sobolevn, PR [21432](https://github.com/python/mypy/pull/21432))

### 그 밖의 주요 수정과 개선

- `slice` 타입 지정에 typeshed 스텁을 사용합니다 (Ivan Levkivskyi, PR [21401](https://github.com/python/mypy/pull/21401))
- 이전 case를 바탕으로 match 캡처의 타입을 좁힙니다 (Shantanu, PR [21405](https://github.com/python/mypy/pull/21405))
- 오버로드 결정의 비결정성을 수정했습니다 (Shantanu, PR [21455](https://github.com/python/mypy/pull/21455))
- 오래된 모듈에서 파일의 설정 주석을 따릅니다 (Adam Turner, PR [21444](https://github.com/python/mypy/pull/21444))
- 병렬 모드에서 구문 오류의 JSON 출력 모드를 수정했습니다 (Adam Turner, PR [21434](https://github.com/python/mypy/pull/21434))
- 값이 제약된 타입 변수가 슈퍼타입인 경우를 수정했습니다 (Ivan Levkivskyi, PR [21431](https://github.com/python/mypy/pull/21431))
- 환경 변수로 `--num-workers`를 설정하는 기능의 지원을 추가했습니다 (Kevin Kannammalil, PR [21407](https://github.com/python/mypy/pull/21407))
- 구문 오류에도 JSON 출력 모드를 적용합니다 (Adam Turner, PR [21386](https://github.com/python/mypy/pull/21386))

### Typeshed 업데이트

표준 라이브러리 typeshed 스텁 변경 사항의 전체 목록은 [git log](https://github.com/python/typeshed/commits/main?after=e4d32e01bee44241a5e7c33298c261175b9f1bdb+0&branch=main&path=stdlib)를 참고하세요.

### 감사의 말

이번 릴리스에 기여한 모든 mypy 기여자에게 감사드립니다.

- Adam Turner
- Ivan Levkivskyi
- Jukka Lehtosalo
- Kevin Kannammalil
- Piotr Sawicki
- Shantanu
- sobolevn
- Vaggelis Danias

mypy 개발을 지원해 준 제 고용주 Dropbox에도 감사드립니다.

## Mypy 2.0

방금 mypy 2.0.0을 Python Package Index([PyPI](https://pypi.org/project/mypy/))에 업로드했습니다. Mypy는 Python용 정적 타입 검사기입니다. 이번 릴리스에는 새 기능, 성능 개선, 버그 수정이 포함되어 있습니다. 옵션과 기본값에도 변경 사항이 있습니다. 다음과 같이 설치할 수 있습니다.

```text
python3 -m pip install -U mypy
```

이번 릴리스의 전체 문서는 [Read the Docs](http://mypy.readthedocs.io)에서 읽을 수 있습니다.

### `--local-partial-types` 기본 활성화

이 플래그는 다른 스코프의 할당을 바탕으로 한 타입 추론에 영향을 줍니다. 지금은 이를 명시적으로 비활성화하는 것이 계속 지원되지만, 레거시 동작은 데몬이나 유연한 재정의의 새 구현 같은 mypy의 현재 및 향후 기능과 함께 지원하기 어려우므로 이 지원은 앞으로 제거될 예정입니다.

기여: Ivan Levkivskyi, Jukka Lehtosalo, Shantanu ([PR 21163](https://github.com/python/mypy/pull/21163)).

### `--strict-bytes` 기본 활성화

[PEP 688](https://peps.python.org/pep-0688)에 따라 mypy는 더 이상 `bytearray`와 `memoryview` 값을 `bytes` 타입에 할당할 수 있는 것으로 취급하지 않습니다.

기여: Shantanu ([PR 18371](https://github.com/python/mypy/pull/18371)).

### `--allow-redefinition`의 새 동작

`--allow-redefinition` 플래그는 이제 mypy 1.20 이하의 `--allow-redefinition-new`처럼 동작합니다. 새 동작은 전반적으로 더 유연합니다. 예를 들어 서로 다른 블록에서 한 변수가 서로 다른 타입을 가질 수 있습니다.

```python
# mypy: allow-redefinition

def foo(cond: bool) -> None:
    if cond:
        for x in ["a", "b"]:
            # Type of "x" is "str" here
            ...
    else:
        for x in [1, 2]:
            # Type of "x" is "int" here
            ...
```

새 동작에는 `--local-partial-types`가 필요하며, 이 플래그는 이제 기본적으로 활성화됩니다.

그러나 `--allow-redefinition`은 같은 변수에 타입 어노테이션을 두 번 다는 것을 허용하지 않습니다. 이전 동작은 (때때로) 이를 허용합니다. 이제 `--allow-redefinition`을 사용할 때 다음과 같은 코드는 오류를 냅니다.

```python
def foo() -> None:
    x: list[int] = []
    ...
    x: list[str] = []  # Error: "x" redefined
    ...
```

`--allow-redefinition-old`를 사용하면 여전히 이전 동작으로 되돌릴 수 있습니다. 레거시 동작을 제거할 계획은 없지만, 이전 기능은 가능한 범위 안에서만 유지 관리됩니다.

기여: Jukka Lehtosalo ([PR 21276](https://github.com/python/mypy/pull/21276)).

### 병렬 타입 검사

Mypy는 이제 실험적인 병렬 증분 타입 검사를 지원합니다. `--num-workers N` 또는 `-nN`을 사용하면 `N`개의 작업자 프로세스로 병렬 타입 검사를 합니다. 속도 향상은 코드 베이스의 임포트 구조와 환경에 따라 다르지만, 큰 프로젝트에서 작업자 프로세스 8개를 사용했을 때 **최대 5배**의 성능 향상을 확인했습니다.

병렬 타입 검사는 새 네이티브 파서를 암시적으로 활성화합니다. 병렬 모드와 비병렬 모드 사이에는 아직 사소한 의미론적 차이가 있으며, 향후 mypy 릴리스에서 수정할 예정입니다.

기여: Ivan Levkivskyi. 추가 기여: Emma Smith, Jukka Lehtosalo.

지난 릴리스 이후의 최근 관련 변경 사항:

- 병렬 작업자에서 가비지 컬렉션을 동결하여 속도를 4-5% 높였습니다 (Ivan Levkivskyi, PR [21302](https://github.com/python/mypy/pull/21302))
- `--num-workers`와 `--native-parser`를 공개했습니다 (Ivan Levkivskyi, PR [21387](https://github.com/python/mypy/pull/21387))
- 병렬 작업자에서 타입 검사를 인터페이스와 구현으로 나눴습니다 (Ivan Levkivskyi, PR [21119](https://github.com/python/mypy/pull/21119))
- 병렬 처리를 위해 모듈 그룹을 일괄 처리합니다 (Ivan Levkivskyi, PR [21287](https://github.com/python/mypy/pull/21287))
- 병렬 작업자 시작을 최적화했습니다 (Ivan Levkivskyi, PR [21203](https://github.com/python/mypy/pull/21203))
- 가능하면 파일을 병렬로 구문 분석합니다 (Ivan Levkivskyi, PR [21175](https://github.com/python/mypy/pull/21175))
- 모든 단계에서 병렬 구문 분석을 사용합니다 (Ivan Levkivskyi, PR [21266](https://github.com/python/mypy/pull/21266))
- 병렬 구문 분석의 순차 처리 병목을 수정했습니다 (Jukka Lehtosalo, PR [21291](https://github.com/python/mypy/pull/21291))
- 사용자가 병렬 작업자로 보고서를 생성하려고 하면 즉시 실패합니다 (Ivan Levkivskyi, PR [21341](https://github.com/python/mypy/pull/21341))
- 병렬 타입 검사에서 이전 NumPy 플러그인을 부분적으로 지원합니다 (Ivan Levkivskyi, PR [21324](https://github.com/python/mypy/pull/21324))
- 병렬 타입 검사에서 도달 가능성을 일관되게 처리합니다 (Ivan Levkivskyi, PR [21322](https://github.com/python/mypy/pull/21322))
- 병렬 타입 검사에서 항상 `@no_type_check`를 따릅니다 (Ivan Levkivskyi, PR [21320](https://github.com/python/mypy/pull/21320))
- 병렬 검사의 사소한 문제를 수정했습니다 (Ivan Levkivskyi, PR [21319](https://github.com/python/mypy/pull/21319))
- 병렬 타입 검사의 플러그인 로직을 수정했습니다 (Ivan Levkivskyi, PR [21252](https://github.com/python/mypy/pull/21252))
- 병렬 검사를 사용할 때의 Windows IPC 경쟁 상태를 수정했습니다 (Jukka Lehtosalo, PR [21228](https://github.com/python/mypy/pull/21228))
- 수신에 실패하면 병렬 작업자의 종료 상태를 보고합니다 (Jukka Lehtosalo, PR [21224](https://github.com/python/mypy/pull/21224))

### Python 3.9 대상 지정 지원 중단

Mypy는 더 이상 `--python-version 3.9`로 코드를 타입 검사하는 것을 지원하지 않습니다. `--python-version 3.10` 이상을 사용하세요.

기여: Shantanu, Marc Mueller ([PR 21243](https://github.com/python/mypy/pull/21243)).

### 레거시 번들 스텁의 특수 처리 제거

Mypy 0.812 이하 버전에는 몇몇 패키지의 스텁이 함께 들어 있었습니다. 전환을 돕기 위해 mypy는 `--ignore-missing-imports`가 설정되어 있어도 이 패키지들의 누락된 타입을 보고했습니다. 이제 mypy는 모든 패키지에서 일관되게 `--ignore-missing-imports`를 따릅니다.

기여: Shantanu ([PR 18372](https://github.com/python/mypy/pull/18372)).

### 타입 주석을 사용한 Optional이 아닌 클래스 변수에 None 할당 금지

이전에 mypy는 타입 주석을 사용할 때 클래스 변수에 None을 할당하는 것을 허용했습니다. 이는 변수 어노테이션이 도입되기 전인 Python 3.5 이하에서 흔한 관용구였습니다. 그러나 이는 건전성의 허점이었으며 이제 제거되었습니다.

기여: Shantanu ([PR 20054](https://github.com/python/mypy/pull/20054)).

### librt.strings: Mypyc용 문자열과 bytes 프리미티브

mypy 1.20에서는 Python 표준 라이브러리와 C API의 빈틈을 메우는 mypyc용 표준 라이브러리로 [librt](https://pypi.org/project/librt/)를 도입했습니다. 이번 릴리스에서는 문자열과 bytes 객체를 만들고 바이너리 데이터에 접근하거나 이를 생성하는 유틸리티가 담긴 새 모듈 `librt.strings`를 추가합니다.

- `StringWriter`와 `BytesWriter` 클래스를 사용하면 여러 조각으로 `str`과 `bytes` 객체를 빠르게 만들 수 있습니다.
- `read_*`와 `write_*` 함수는 바이너리로 인코딩된 데이터를 빠르게 읽고 쓰는 기능을 제공합니다.

자세한 내용은 [문서](https://mypyc.readthedocs.io/en/latest/librt_strings.html)를 참고하세요.

기여: Jukka Lehtosalo.

### Mypyc 개선

- `librt.time`을 문서화했습니다 (Jukka Lehtosalo, PR [21372](https://github.com/python/mypy/pull/21372))
- `librt.time.time()`을 실험적이지 않은 기능으로 표시했습니다 (Ivan Levkivskyi, PR [21310](https://github.com/python/mypy/pull/21310))
- 더 이상 실험적이지 않게 된 `librt.time` 프리미티브를 수정했습니다 (Ivan Levkivskyi, PR [21318](https://github.com/python/mypy/pull/21318))
- `librt` API/ABI 버전 검사를 수정했습니다 (Jukka Lehtosalo, PR [21311](https://github.com/python/mypy/pull/21311))
- 속성 딕셔너리가 있는 클래스에 더 많은 타입 메서드를 생성합니다 (Piotr Sawicki, PR [21290](https://github.com/python/mypy/pull/21290))
- 할당 해제 중 튜플 항목의 참조 카운팅을 수정했습니다 (Shantanu, PR [21245](https://github.com/python/mypy/pull/21245))
- `__init__`에서 예외가 발생하면 새 인스턴스를 해제합니다 (Shantanu, PR [21248](https://github.com/python/mypy/pull/21248))
- `@property` getter의 메모리 누수를 수정했습니다 (Vaggelis Danias, PR [21230](https://github.com/python/mypy/pull/21230))
- 튜플 안 바다코끼리 표현식의 의미론을 수정했습니다 (Shantanu, PR [21249](https://github.com/python/mypy/pull/21249))
- 정리 중 임포트 오류에서 발생하던 비정상 종료를 수정했습니다 (Shantanu, PR [21247](https://github.com/python/mypy/pull/21247))
- str 인덱스의 참조 누수를 수정했습니다 (Shantanu, PR [21251](https://github.com/python/mypy/pull/21251))
- 정수 실수 나눗셈의 메모리 누수를 수정했습니다 (Shantanu, PR [21246](https://github.com/python/mypy/pull/21246))
- `list.clear()`/`dict.clear()`의 참조 누수를 수정했습니다 (Shantanu, PR [21244](https://github.com/python/mypy/pull/21244))
- 함수 특수화에서 타입 별칭을 해석합니다 (esarp, PR [21233](https://github.com/python/mypy/pull/21233))
- 비순환 클래스가 비순환이 아닌 클래스를 상속하면 오류를 보고합니다 (Piotr Sawicki, PR [21227](https://github.com/python/mypy/pull/21227))
- 새 CPython 동작에 맞게 `b64decode`를 수정했습니다 (Piotr Sawicki, PR [21200](https://github.com/python/mypy/pull/21200))

### 비정상 종료 수정

- 의미 분석 중 파일이 존재하지 않을 때 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [21379](https://github.com/python/mypy/pull/21379))
- 구문 오류에서 발생하던 병렬 작업자의 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [21202](https://github.com/python/mypy/pull/21202))

### 메시지 변경

- 오버로드된 함수의 예상하지 못한 키워드 인자에 대한 오류 메시지를 개선했습니다 (Kevin Kannammalil, PR [20592](https://github.com/python/mypy/pull/20592))
- 어노테이션에 `Foo(arg=...)`가 사용되었을 때 `Foo[...]`를 제안하지 않습니다 (Yosof Badr, PR [21238](https://github.com/python/mypy/pull/21238))
- “not covered by type: ignore comment” 참고 메시지에 실제로 무시되는 코드를 언급합니다 (wyattscarpenter, PR [19904](https://github.com/python/mypy/pull/19904))
- 위치 인자가 누락되었을 때의 오류 메시지를 개선했습니다 (Kevin Kannammalil, PR [20591](https://github.com/python/mypy/pull/20591))
- 퍼지 매칭으로 “name is not defined” 오류를 개선했습니다 (Kevin Kannammalil, PR [20693](https://github.com/python/mypy/pull/20693))
- 철자가 틀린 모듈 임포트에 대한 제안을 추가했습니다 (Kevin Kannammalil, PR [20695](https://github.com/python/mypy/pull/20695))

### 성능 개선

- 자주 실행되는 경로에서 `NamedTuple`을 더 빠른 일반 클래스로 교체했습니다 (Shantanu, PR [21326](https://github.com/python/mypy/pull/21326))
- 메시지가 표시될 때만 최적 일치 제안을 호출합니다 (Ivan Levkivskyi, PR [21307](https://github.com/python/mypy/pull/21307))
- 네이티브 파서의 case를 AST 노드 빈도에 따라 정렬했습니다 (Jukka Lehtosalo, PR [21219](https://github.com/python/mypy/pull/21219))

### Stubtest 개선

- kwargs 언패킹의 기본 지원을 추가했습니다 (Shantanu, PR [21024](https://github.com/python/mypy/pull/21024))
- deleter가 있는 프로퍼티의 거짓 양성을 수정했습니다 (Pranav Manglik, PR [21259](https://github.com/python/mypy/pull/21259))

### 문서 업데이트

- “value restriction”을 “value-constrained type variable”로 이름을 바꿨습니다 (Leo Ji, PR [21112](https://github.com/python/mypy/pull/21112))
- 기본 무공변이 레거시 `TypeVar` 구문에 적용된다는 점을 명확히 했습니다 (Leo Ji, PR [21108](https://github.com/python/mypy/pull/21108))

### 네이티브 파서 개선

새 네이티브 파서는 아직 실험적입니다.

- 새 파서를 이전 파서와 일관되게 했습니다 (Ivan Levkivskyi, PR [21377](https://github.com/python/mypy/pull/21377))
- 네이티브 파서에서 `--package-root`를 지원합니다 (Ivan Levkivskyi, PR [21321](https://github.com/python/mypy/pull/21321))
- 네이티브 파서에서 타입 어노테이션 안의 호출 표현식을 개선했습니다 (Jukka Lehtosalo, PR [21300](https://github.com/python/mypy/pull/21300))
- 기본적으로 `ast-serialize`에 의존합니다 (Jukka Lehtosalo, PR [21297](https://github.com/python/mypy/pull/21297))

### 그 밖의 주요 수정과 개선

- `AbstractSet`과 `Mapping`의 타입 좁히기를 수정했습니다 (Shantanu, PR [21352](https://github.com/python/mypy/pull/21352))
- 동등 비교로 `Any` 유니언의 타입을 좁힐 때 점진적 보장(gradual guarantee)을 유지합니다 (Shantanu, PR [21368](https://github.com/python/mypy/pull/21368))
- 타입 변수 상한의 타입 좁히기를 대칭적으로 만들었습니다 (Ivan Levkivskyi, PR [21350](https://github.com/python/mypy/pull/21350))
- 스텁 패키지를 직접 타입 검사할 때 일관되게 동작합니다 (Ivan Levkivskyi, PR [21330](https://github.com/python/mypy/pull/21330))
- 데이터 클래스에서 `Final[...]` 지원을 추가했습니다 (Ivan Levkivskyi, PR [21334](https://github.com/python/mypy/pull/21334))
- 더 많은 시퀀스 부모 타입을 좁힙니다 (Shantanu, PR [21327](https://github.com/python/mypy/pull/21327))
- enum과 동등성이 알려진 다른 타입의 타입 좁히기를 개선했습니다 (Shantanu, PR [21281](https://github.com/python/mypy/pull/21281))
- pathspec 오류를 수정했습니다 (Ivan Levkivskyi, PR [21296](https://github.com/python/mypy/pull/21296))
- SQLite 캐시에 샤딩을 사용합니다 (Jukka Lehtosalo, PR [21292](https://github.com/python/mypy/pull/21292))
- 타입 추론 문맥 폴백을 바다코끼리 연산자로만 제한했습니다 (Ivan Levkivskyi, PR [21294](https://github.com/python/mypy/pull/21294))
- `--exclude-gitignore`에서 `.git/info/exclude`를 지원합니다 (RogerJinIS, PR [21286](https://github.com/python/mypy/pull/21286))
- `--allow-redefinition`이 `None`으로 초기화된 전역 변수의 타입을 함수 안에서 넓힐 수 있게 했습니다 (Jukka Lehtosalo, PR [21285](https://github.com/python/mypy/pull/21285))
- Python 2 extra를 삭제했습니다 (Shantanu, PR [18374](https://github.com/python/mypy/pull/18374))
- 함수 안에서 final 전역 변수의 타입을 더 이상 좁히지 않습니다 (Ivan Levkivskyi, PR [21241](https://github.com/python/mypy/pull/21241))
- 조건 분기에서 `Any`가 포함된 유니언의 타입을 좁힙니다 (Shantanu, PR [21231](https://github.com/python/mypy/pull/21231))
- 연쇄 비교 안에서 타입 좁히기를 전파합니다 (Shantanu, PR [21160](https://github.com/python/mypy/pull/21160))
- 제대로 된 지연 역직렬화를 추가했습니다 (Ivan Levkivskyi, PR [21198](https://github.com/python/mypy/pull/21198))
- 캐시에 영향을 주는 옵션에 `install_types`를 추가했습니다 (Brian Schubert, PR [21070](https://github.com/python/mypy/pull/21070))
- 조건부 타입 검사에서 `Any`의 타입을 좁힙니다 (Shantanu, PR [21167](https://github.com/python/mypy/pull/21167))
- 새 파서에서 예외 핸들러 대상의 위치를 수정했습니다 (Ivan Levkivskyi, PR [21185](https://github.com/python/mypy/pull/21185))
- 트레이스백 표시를 개선했습니다 (Shantanu, PR [21155](https://github.com/python/mypy/pull/21155))
- sdist에 `CREDITS`와 typeshed `README` 두 파일을 추가로 포함합니다 (Michael R. Crusoe, PR [21131](https://github.com/python/mypy/pull/21131))

### Typeshed 업데이트

표준 라이브러리 typeshed 스텁 변경 사항의 전체 목록은 [git log](https://github.com/python/typeshed/commits/main?after=c5e47faeda2cf9d233f91bc1dc95814b0cc7ccba+0&branch=main&path=stdlib)를 참고하세요.

### 감사의 말

이번 릴리스에 기여한 모든 mypy 기여자에게 감사드립니다.

- Brian Schubert
- Ethan Sarp
- Ivan Levkivskyi
- Jukka Lehtosalo
- Kevin Kannammalil
- Leo Ji
- Marc Mueller
- Michael R. Crusoe
- Piotr Sawicki
- Pranav Manglik
- RogerJinIS
- Shantanu
- Vaggelis Danias
- wyattscarpenter
- Yosof Badr

mypy 개발을 지원해 준 제 고용주 Dropbox에도 감사드립니다.

## Mypy 1.20

방금 mypy 1.20.0을 Python Package Index([PyPI](https://pypi.org/project/mypy/))에 업로드했습니다. Mypy는 Python용 정적 타입 검사기입니다. 이번 릴리스에는 새 기능, 성능 개선, 버그 수정이 포함되어 있습니다. 다음과 같이 설치할 수 있습니다.

```text
python3 -m pip install -U mypy
```

이번 릴리스의 전체 문서는 [Read the Docs](http://mypy.readthedocs.io)에서 읽을 수 있습니다.

### Mypy 2.0의 기본값과 플래그 변경 계획

다시 알려 드리면, 다음 기능 릴리스가 될 가능성이 높은 mypy 2.0에서 `--local-partial-types`를 기본적으로 활성화할 계획입니다. 이 때문에 적어도 사소한 코드 변경이 필요한 경우가 많을 것입니다. 이 옵션은 mypy 데몬에서 암시적으로 활성화되므로, 이렇게 하면 데몬 모드와 비데몬 모드의 동작이 일관되게 됩니다.

이번 릴리스에서는 전환이 더 쉬워지도록 `--local-partial-types`의 호환성을 크게 개선했습니다(자세한 내용은 아래 참고).

mypy 설정 파일에서도 설정할 수 있습니다(비활성화하려면 `False` 사용).

```python
local_partial_types = True
```

자세한 내용은 [문서](https://mypy.readthedocs.io/en/stable/command_line.html#cmdoption-mypy-local-partial-types)를 참고하세요.

mypy 2.0에서는 `--strict-bytes`도 기본적으로 활성화할 예정입니다. 이를 도입하는 데는 보통 많아야 사소한 코드 변경만 필요합니다. 자세한 내용은 [문서](https://mypy.readthedocs.io/en/stable/command_line.html#cmdoption-mypy-strict-bytes)를 참고하세요.

마지막으로 `--allow-redefinition-new`의 이름이 `--allow-redefinition`으로 바뀔 예정입니다. 덜 유연한(예: 조건부 재정의 지원이 제한적인) 이전 `--allow-redefinition` 의미론을 계속 사용하려면 `--allow-redefinition-old`로 전환하면 됩니다. 이 플래그는 현재 레거시 `--allow-redefinition` 동작의 별칭으로 지원됩니다. 곧 나올 mypy 2.0에서 `--allow-redefinition`을 사용하려면 `--no-local-partial-types`를 사용할 수 없습니다. 자세한 내용은 [문서](https://mypy.readthedocs.io/en/stable/command_line.html#cmdoption-mypy-allow-redefinition-new)를 참고하세요.

### 더 나은 타입 좁히기

Mypy의 타입 좁히기 구현을 대폭 다시 작업했습니다. 이제 mypy는 더 적극적으로, 더 일관되게, 더 정확하게 타입을 좁힙니다. 특히 동등 표현식(`==`), 포함 표현식(`in`), match 문, 그리고 타입 가드를 제공하는 그 밖의 표현식에서 새로운 타입 좁히기 동작을 보게 될 가능성이 높습니다.

mypy(와 다른 Python 타입 검사기)는 여러 비지역 연산이 타입 좁히기의 가정을 무효화할 가능성을 모델링하지 않습니다. 따라서 mypy가 코드 일부를 [도달할 수 없다고](https://mypy.readthedocs.io/en/stable/common_issues.html#unreachable-code) 결론짓고 더 이상 검사하지 않을 수 있습니다. `--warn-unreachable` 플래그는 이런 경우를 드러내는 데 유용합니다. 타입 좁히기를 초기화하려면 의미 없는 재할당을 넣으면 됩니다. 예를 들어 `var = var`는 `var.attr`의 모든 타입 좁히기를 초기화합니다.

향후 작업으로는 최초 할당에서의 타입 좁히기 개선, `Literal` 타입으로의 타입 좁히기 확대, 도달할 수 없는 코드의 검사 개선이 있습니다.

기여: Shantanu Jain.

- 동등성과 동일성에 대한 타입 좁히기 로직을 다시 작업했습니다 (Shantanu, PR [20492](https://github.com/python/mypy/pull/20492))
- 명확성을 위해 동등성과 동일성 타입 좁히기를 리팩터링했습니다 (Shantanu, PR [20595](https://github.com/python/mypy/pull/20595))
- NotImplemented를 싱글턴 타입으로 취급합니다 (Shantanu, PR [20601](https://github.com/python/mypy/pull/20601))
- Enum의 int 및 str 서브클래스에 대한 타입 좁히기 로직을 개선했습니다 (Shantanu, PR [20609](https://github.com/python/mypy/pull/20609))
- 컬렉션 포함 여부를 바탕으로 타입을 좁힙니다 (Shantanu, PR [20602](https://github.com/python/mypy/pull/20602))
- type(x) == t 검사의 타입 좁히기를 리팩터링하고 개선했습니다 (Shantanu, PR [20634](https://github.com/python/mypy/pull/20634))
- 타입 표현식끼리 비교할 때 타입을 좁힙니다 (Shantanu, PR [20639](https://github.com/python/mypy/pull/20639))
- `x.__class__`와의 비교에서 타입을 좁힙니다 (Shantanu, PR [20642](https://github.com/python/mypy/pull/20642))
- 사용자 정의 동등성이 있을 때의 타입 좁히기를 개선했습니다 (Shantanu, PR [20643](https://github.com/python/mypy/pull/20643))
- 핵심 타입 좁히기 로직에 단일 패스를 사용하고 주석을 추가했습니다 (Shantanu, PR [20659](https://github.com/python/mypy/pull/20659))
- final 타입 객체의 타입을 좁힙니다 (Shantanu, PR [20661](https://github.com/python/mypy/pull/20661))
- type[T]의 타입을 좁히지 않습니다 (Shantanu, PR [20662](https://github.com/python/mypy/pull/20662))
- `type(x) is type(y: Any)` 같은 검사에서 Any로 넓히지 않습니다 (Shantanu, PR [20663](https://github.com/python/mypy/pull/20663))
- 손실되던 일부 타입 좁히기를 유지하고 코드를 정리했습니다 (Shantanu, PR [20674](https://github.com/python/mypy/pull/20674))
- 오버로드된 `__new__`가 있는 타입의 타입 좁히기 관련 코드를 수정했습니다 (Shantanu, PR [20676](https://github.com/python/mypy/pull/20676))
- 튜플의 유니언에 대한 isinstance를 수정했습니다 (Shantanu, PR [20677](https://github.com/python/mypy/pull/20677))
- 연쇄 포함 검사의 회귀를 수정했습니다 (Shantanu, PR [20688](https://github.com/python/mypy/pull/20688))
- 사용자 정의 동등성이 있을 때의 else 처리를 개선했습니다 (Shantanu, PR [20692](https://github.com/python/mypy/pull/20692))
- isinstance와 타입 검사에서 런타임을 더 잘 모델링합니다 (Shantanu, PR [20675](https://github.com/python/mypy/pull/20675))
- 더 많은 테스트에서 –warn-unreachable과 –strict-equality를 사용합니다 (Shantanu, PR [20707](https://github.com/python/mypy/pull/20707))
- type(x) 검사에서 정확한 타입 좁히기를 모델링합니다 (Shantanu, PR [20703](https://github.com/python/mypy/pull/20703))
- bytes 타입 좁히기에 대한 단기 수정을 적용했습니다 (Shantanu, PR [20704](https://github.com/python/mypy/pull/20704))
- 도달할 수 없는 코드에서 타입 좁히기를 유지합니다 (Shantanu, PR [20710](https://github.com/python/mypy/pull/20710))
- 사용자 정의 eq가 포함된 유니언을 사용자 정의 eq와 비교해 타입을 좁힐 때의 버그를 수정했습니다 (Shantanu, PR [20754](https://github.com/python/mypy/pull/20754))
- 유니언의 타입 좁히기를 수정했습니다 (Shantanu, PR [20728](https://github.com/python/mypy/pull/20728))
- 사용자 정의 eq가 있을 때 불건전하더라도 None을 제외하도록 타입을 좁힙니다 (Shantanu, PR [20756](https://github.com/python/mypy/pull/20756))
- 숫자 타입의 타입 좁히기를 개선했습니다 (Shantanu, PR [20727](https://github.com/python/mypy/pull/20727))
- final 타입 객체의 타입 좁히기를 수정했습니다 (Shantanu, PR [20743](https://github.com/python/mypy/pull/20743))
- 유니언에 대한 match 문의 타입 좁히기를 더욱 개선했습니다 (Shantanu, PR [20744](https://github.com/python/mypy/pull/20744))
- NewType으로 타입을 좁히지 않습니다 (Shantanu, PR [20766](https://github.com/python/mypy/pull/20766))
- 반박 불가능한 시퀀스 패턴의 match 타입 좁히기를 개선했습니다 (Shantanu, PR [20782](https://github.com/python/mypy/pull/20782))
- prohibit_none_typevar_overlap을 제거했습니다 (Shantanu, PR [20864](https://github.com/python/mypy/pull/20864))
- 튜플에 대한 match 문 타입 좁히기의 도달 가능성을 수정했습니다 (Shantanu, PR [20896](https://github.com/python/mypy/pull/20896))
- 타입을 좁힐 때 제네릭을 더 잘 처리합니다 (Shantanu, PR [20863](https://github.com/python/mypy/pull/20863))
- 타입 객체의 match 타입 좁히기를 개선했습니다 (Shantanu, PR [20872](https://github.com/python/mypy/pull/20872))
- Callable의 제네릭 반환 타입을 좁힙니다 (Shantanu, PR [20868](https://github.com/python/mypy/pull/20868))
- 타입 객체 유니언의 match 타입 좁히기를 개선했습니다 (Shantanu, PR [20905](https://github.com/python/mypy/pull/20905))
- 타입 좁히기 로직의 도달 가능성을 개선했습니다 (Shantanu, PR [20660](https://github.com/python/mypy/pull/20660))
- 반박 불가능한 매핑 패턴의 match 타입 좁히기를 개선했습니다 (Shantanu, PR [20906](https://github.com/python/mypy/pull/20906))
- match 문의 의미론적 도달 가능성을 수정했습니다 (Shantanu, PR [20968](https://github.com/python/mypy/pull/20968))
- 타입 좁히기 테스트 케이스를 몇 가지 더 추가했습니다 (Shantanu, PR [20598](https://github.com/python/mypy/pull/20598))
- 테스트를 check-narrowing으로 옮기고 조금 개선했습니다 (Shantanu, PR [20637](https://github.com/python/mypy/pull/20637))
- 타입 좁히기 로직의 테스트를 더 추가했습니다 (Shantanu, PR [20672](https://github.com/python/mypy/pull/20672))
- 테스트 관련 개선과 업데이트를 더 적용했습니다 (Shantanu, PR [20709](https://github.com/python/mypy/pull/20709))
- 더 많은 테스트에 –warn-unreachable을 추가했습니다 (Shantanu, PR [20977](https://github.com/python/mypy/pull/20977))

### Python 3.9 지원 중단

Mypy는 더 이상 수명이 종료된 Python 3.9에서 실행하는 것을 지원하지 않습니다. Python 3.10 이상에서 mypy를 실행하면 `--python-version 3.9` 인자를 사용하여 Python 3.9를 지원해야 하는 코드를 여전히 타입 검사할 수 있습니다. 이 지원은 2026년 상반기에 중단될 예정입니다!

기여: Marc Mueller (PR [20156](https://github.com/python/mypy/pull/20156)).

### ARM Windows와 자유 스레딩을 위한 Mypyc 가속 Mypy 휠

최상의 성능을 위해 mypyc를 사용하여 mypy를 C 확장 모듈로 컴파일할 수 있습니다. 이렇게 하면 mypy가 순수 Python으로 인터프리트될 때보다 3-5배 빨라집니다. 이제 `win_arm64`와 `cp314t-...`용 mypyc 가속 mypy 휠을 빌드하여 PyPI에 업로드하므로, ARM Windows 사용자와 Python 3.14 자유 스레딩 빌드 사용자도 쉽게 이 속도 향상을 얻을 수 있습니다. 최신 mypy를 `pip install`하기만 하면 됩니다.

기여: Marc Mueller (PR [mypy_mypyc-wheels#106](https://github.com/mypyc/mypy_mypyc-wheels/pull/106), PR [mypy_mypyc-wheels#110](https://github.com/mypyc/mypy_mypyc-wheels/pull/110)).

### 지역 부분 타입의 호환성 개선

mypy의 기본 동작과 `--local-partial-types` 플래그 사이의 호환성이 개선되었습니다. mypy 데몬에는 지역 부분 타입 활성화가 필요하므로, 이로써 mypy 데몬 모드와 비데몬 모드 사이의 호환성이 개선됩니다.

특히 다음과 같은 코드는 이제 지역 부분 타입의 활성화 여부와 관계없이 일관되게 동작합니다.

```python
x = None

def foo() -> None:
    global x
    x = 1

# The inferred type of 'x' is always 'int | None'.
```

또한 (곧 릴리스될) mypy 2.0에서 지역 부분 타입을 기본적으로 켤 계획이며, 이번 개선으로 그 변경의 혼란이 훨씬 줄어듭니다. 지역 부분 타입을 명시적으로 비활성화하는 것은 계속 지원되지만, 레거시 동작은 mypy 데몬과 호환되지 않을 뿐 아니라 저희가 작업 중인 몇 가지 중요한 변경 사항과 함께 지원하기 어려우므로 이 지원은 결국 사용 중단되고 제거될 가능성이 높습니다.

이 기능의 기여: Ivan Levkivskyi (PR [20938](https://github.com/python/mypy/pull/20938)).

### Python 3.14 t-string 지원 (PEP 750)

Mypy는 이제 Python 3.14에 도입된 t-string을 지원합니다.

- Python 3.14 t-string(PEP 750) 지원을 추가했습니다 (Neil Schemenauer and Brian Schubert, PR [20850](https://github.com/python/mypy/pull/20850))
- t-string을 사용하는 경우 암시적 모듈 의존성을 추가합니다 (Jukka Lehtosalo, PR [20900](https://github.com/python/mypy/pull/20900))

### 실험적인 새 파서

`pip install mypy[native-parser]`로 mypy를 설치하고 `--native-parser`로 mypy를 실행하면 새 Python 파서를 시험해 볼 수 있습니다. 이 파서는 Ruff 파서를 기반으로 하며 기본 파서보다 효율적입니다. 또한 mypy를 실행하는 데 사용하는 Python 버전과 관계없이 모든 Python 구문을 사용할 수 있게 해 줍니다. 새 파서는 아직 기능이 완전하지 않으며 알려진 문제가 있습니다.

관련 변경 사항:

- 새 Python 파서의 작업 중인 구현을 추가했습니다 (Jukka Lehtosalo, PR [20856](https://github.com/python/mypy/pull/20856))
- 네이티브 파서를 사용할 때 중복되는 분석 패스를 건너뜁니다 (Ivan Levkivskyi, PR [21015](https://github.com/python/mypy/pull/21015))
- 네이티브 파서에 t-string 지원을 추가했습니다 (Ivan Levkivskyi, PR [21007](https://github.com/python/mypy/pull/21007))
- 네이티브 파서에서 16진수 bigint 리터럴을 처리합니다 (Ivan Levkivskyi, PR [20988](https://github.com/python/mypy/pull/20988))
- 관련된 모든 옵션을 네이티브 파서에 전달합니다 (Ivan Levkivskyi, PR [20984](https://github.com/python/mypy/pull/20984))
- 네이티브 파서에서 `@no_type_check`를 지원합니다 (Ivan Levkivskyi, PR [20959](https://github.com/python/mypy/pull/20959))
- 네이티브 파서의 오류 코드 처리를 수정했습니다 (Ivan Levkivskyi, PR [20952](https://github.com/python/mypy/pull/20952))
- `ast-serialize`를 선택적 의존성으로 추가했습니다 (Ivan Levkivskyi, PR [21028](https://github.com/python/mypy/pull/21028))
- 선택적 의존성의 이름으로 `native-parse` 대신 `native-parser`를 사용합니다 (Jukka Lehtosalo, PR [21115](https://github.com/python/mypy/pull/21115))

### 성능 개선

Mypy는 이제 증분 검사의 속도를 높이기 위해 기본적으로 바이너리 캐시 형식(고정 형식 캐시)을 사용합니다. `--no-fixed-format-cache`로 레거시 JSON 캐시 형식을 여전히 사용할 수 있지만, JSON 캐시 형식은 향후 릴리스에서 제거할 예정입니다. Mypy에는 캐시 내용을 살펴볼 수 있도록 개별 고정 형식 캐시 파일(.ff)을 JSON 형식으로 변환하는 도구가 포함되어 있습니다.

```python
python -m mypy.exportjson <path> ...
```

SQLite 캐시가 활성화되어 있으면 먼저 mypy GitHub 저장소에 있는 [`misc/convert-cache.py`](https://github.com/python/mypy/blob/master/misc/convert-cache.py) 도구를 사용하여 SQLite 캐시를 개별 파일로 변환해야 합니다. `--no-sqlite-cache`로 SQLite 캐시를 비활성화할 수도 있습니다.

SQLite 캐시(`--sqlite-cache`)가 이제 기본적으로 활성화됩니다. 느린 파일 시스템 작업이 병목이던 일부 환경에서 mypy 성능이 크게 향상됩니다.

모든 성능 개선 목록(mypyc 개선은 아래의 별도 절 참고):

- 고정 형식 캐시를 기본적으로 켜도록 바꿨습니다 (Ivan Levkivskyi, PR [20758](https://github.com/python/mypy/pull/20758))
- `--sqlite-cache`를 기본적으로 활성화했습니다 (Shantanu, PR [21041](https://github.com/python/mypy/pull/21041))
- 무시된 진단을 내보내는 작업을 줄였습니다 (Shantanu, PR [20621](https://github.com/python/mypy/pull/20621))
- 아무 동작도 하지 않는 로깅과 통계 수집 호출을 건너뜁니다 (Jukka Lehtosalo, PR [20839](https://github.com/python/mypy/pull/20839))
- 내부 상태 구성을 최적화하여 대규모 증분 빌드의 속도를 높였습니다 (Jukka Lehtosalo, PR [20838](https://github.com/python/mypy/pull/20838))
- 억제된 의존성의 옵션 처리 속도를 높였습니다 (Jukka Lehtosalo, PR [20806](https://github.com/python/mypy/pull/20806))
- 시스템 호출이 필요한 경로 연산을 피합니다 (Jukka Lehtosalo, PR [20802](https://github.com/python/mypy/pull/20802))
- 위상 정렬에 더 빠른 알고리즘을 사용합니다 (Jukka Lehtosalo, PR [20790](https://github.com/python/mypy/pull/20790))
- 이전 위상 정렬을 교체했습니다 (Jukka Lehtosalo, PR [20805](https://github.com/python/mypy/pull/20805))
- 증분 빌드의 의존성 그래프 로딩에서 성능이 제곱으로 나빠지던 문제를 수정했습니다 (Jukka Lehtosalo, PR [20786](https://github.com/python/mypy/pull/20786))
- 전이 의존성 해시 계산을 미세 최적화했습니다 (Jukka Lehtosalo, PR [20798](https://github.com/python/mypy/pull/20798))
- 옵션 스냅샷 계산 속도를 높였습니다 (Jukka Lehtosalo, PR [20797](https://github.com/python/mypy/pull/20797))
- 읽기 버퍼링, 메타스토어 `abspath`, 경로 결합을 미세 최적화했습니다 (Shantanu, PR [20810](https://github.com/python/mypy/pull/20810))
- 리터럴 타입의 타입 비교와 해싱 속도를 높였습니다 (Shantanu, PR [20423](https://github.com/python/mypy/pull/20423))
- 오버로드된 시그니처 검사를 최적화했습니다 (asce, PR [20378](https://github.com/python/mypy/pull/20378))
- 지연된 함수를 검사할 때 불필요한 작업을 피합니다 (Ivan Levkivskyi, PR [20860](https://github.com/python/mypy/pull/20860))
- 루프가 있는 코드에서 `--allow-redefinition-new`의 성능을 개선했습니다 (Ivan Levkivskyi, PR [20862](https://github.com/python/mypy/pull/20862))
- 고정 형식 캐시에서 `setattr`/`getattr`를 피합니다 (Ivan Levkivskyi, PR [20826](https://github.com/python/mypy/pull/20826))

### 재정의 허용 개선

Mypy는 이제 `--allow-redefinition-new`를 사용할 때 훨씬 더 유연한 변수 재정의를 허용합니다. 특히 이제 함수 매개변수를 다른 타입으로 다시 정의할 수 있습니다.

```python
# mypy: allow-redefinition-new, local-partial-types

def process(items: list[str]) -> None:
    # Reassign parameter to a completely different type.
    # Without --allow-redefinition-new, this is a type error because
    # list[list[str]] is not compatible with list[str].
    items = [item.split() for item in items]
    ...
```

mypy 2.0에서는 `--allow-redefinition`이 `--allow-redefinition-new`를 뜻하도록 업데이트할 예정입니다. 이번 릴리스에서는 `--allow-redefinition`의 별칭으로 `--allow-redefinition-old`를 추가하며, 이를 사용하면 mypy 2.0 이상에서도 이전 재정의 동작을 계속 사용할 수 있습니다.

변경 사항 목록:

- `--allow-redefinition`의 별칭으로 `--allow-redefinition-old`를 추가했습니다 (Ivan Levkivskyi, PR [20764](https://github.com/python/mypy/pull/20764))
- 함수 인자의 재정의를 허용합니다 (Ivan Levkivskyi, PR [20853](https://github.com/python/mypy/pull/20853))
- 지연된 루프의 재정의에서 발생한 회귀를 수정했습니다 (Ivan Levkivskyi, PR [20879](https://github.com/python/mypy/pull/20879))
- 재정의가 있을 때의 루프 수렴을 수정했습니다 (Ivan Levkivskyi, PR [20865](https://github.com/python/mypy/pull/20865))
- 새 재정의 의미론이 추론된 변수에만 적용되도록 했습니다 (Ivan Levkivskyi, PR [20909](https://github.com/python/mypy/pull/20909))
- 함수 인자 재정의에서 유니언의 경계 사례를 수정했습니다 (Ivan Levkivskyi, PR [20908](https://github.com/python/mypy/pull/20908))
- 한 파일에서 이전 재정의와 새 재정의가 모두 활성화되면 오류를 표시합니다 (Ivan Levkivskyi, PR [20920](https://github.com/python/mypy/pull/20920))
- `--allow-redefinition-new`는 더 이상 실험적이지 않습니다 (Jukka Lehtosalo, PR [21110](https://github.com/python/mypy/pull/21110))
- 중첩된 유니언 타입의 타입 추론을 수정했습니다 (Ivan Levkivskyi, PR [20912](https://github.com/python/mypy/pull/20912))
- 루프 안 여러 변수의 타입 추론 회귀를 수정했습니다 (Ivan Levkivskyi, PR [20892](https://github.com/python/mypy/pull/20892))
- 조건부 문맥에서 빈 컬렉션의 타입 추론을 개선했습니다 (Ivan Levkivskyi, PR [20851](https://github.com/python/mypy/pull/20851))

### 증분 검사 개선

이번 릴리스에는 증분 타입 검사에 대한 여러 수정이 포함되어 있습니다.

- `--enable-incomplete-feature`가 바뀌면 캐시를 무효화합니다 (kaushal trivedi, PR [20849](https://github.com/python/mypy/pull/20849))
- `warn_unused_configs` 지원을 다시 추가했습니다 (Ivan Levkivskyi, PR [20801](https://github.com/python/mypy/pull/20801))
- 손상된 고정 형식 캐시 메타 파일에서 복구합니다 (Jukka Lehtosalo, PR [20780](https://github.com/python/mypy/pull/20780))
- 찾지 못한 모듈과 건너뛴 모듈을 구분합니다 (Ivan Levkivskyi, PR [20812](https://github.com/python/mypy/pull/20812))
- 웜 실행에서 서브모듈 삭제를 탐지하지 못하던 문제를 수정했습니다 (Ivan Levkivskyi, PR [20784](https://github.com/python/mypy/pull/20784))
- follow-imports 옵션이 바뀌었을 때의 캐시 만료 처리를 수정했습니다 (Ivan Levkivskyi, PR [20773](https://github.com/python/mypy/pull/20773))
- 증분 실행에서 간접 의존성에 도달할 수 있는지 확인합니다 (Ivan Levkivskyi, PR [20735](https://github.com/python/mypy/pull/20735))
- 프로토콜의 간접 의존성을 수정했습니다 (Ivan Levkivskyi, PR [20752](https://github.com/python/mypy/pull/20752))
- 웜 실행에서 다른 모듈의 오류 위치를 표시합니다 (Ivan Levkivskyi, PR [20635](https://github.com/python/mypy/pull/20635))
- silent 임포트에서 캐시의 오류를 읽지 않습니다 (Sjoerd Job Postmus, PR [20509](https://github.com/python/mypy/pull/20509))
- `__all__` 다시 내보내기를 더 견고하게 수정했습니다 (Ivan Levkivskyi, PR [20487](https://github.com/python/mypy/pull/20487))

### 비정상 종료 수정

- 부분적으로 타입이 지정된 네임스페이스 패키지에서 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [20742](https://github.com/python/mypy/pull/20742))
- 언패킹된 리스트가 있는 제네릭 타입 별칭 때문에 발생하던 내부 오류를 수정했습니다 (Kai (Kazuya Ito), PR [20689](https://github.com/python/mypy/pull/20689))
- 형식 문자가 누락되었을 때 발생하던 비정상 종료를 수정했습니다 (Shantanu, PR [20524](https://github.com/python/mypy/pull/20524))
- 가변 길이 제네릭에 리터럴 값을 타입 인자로 전달할 때 발생하던 비정상 종료를 수정했습니다 (Aaron Wieczorek, PR [20543](https://github.com/python/mypy/pull/20543))
- 증분 모드의 순환 별표 임포트에서 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [20511](https://github.com/python/mypy/pull/20511))
- TypeVar 기본값 안의 튜플 언패킹에서 발생하던 비정상 종료를 수정했습니다 (Marc Mueller, PR [20456](https://github.com/python/mypy/pull/20456))
- 전방 참조가 있는 타입 변수를 다른 모듈에서 사용할 때 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [20334](https://github.com/python/mypy/pull/20334))
- 재정의를 별표 임포트할 때 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [20333](https://github.com/python/mypy/pull/20333))
- Unpack된 `TypeVarTuple`과 관련된 비정상 종료를 수정했습니다 (Shantanu, PR [20323](https://github.com/python/mypy/pull/20323))
- 타입 변수 기본값을 제자리에서 수정하여 발생하던 비정상 종료를 수정했습니다 (Stanislav Terliakov, PR [20139](https://github.com/python/mypy/pull/20139))
- `len()`을 인자 없이 호출할 때 발생하던 비정상 종료를 수정했습니다 (Jukka Lehtosalo, PR [20774](https://github.com/python/mypy/pull/20774))
- 중첩된 컴프리헨션 안의 `async for`를 검사할 때 발생하던 비정상 종료를 수정했습니다 (A5rocks, PR [20540](https://github.com/python/mypy/pull/20540))
- `ParamSpec` 관련 비정상 종료를 수정했습니다 (Stanislav Terliakov, PR [20119](https://github.com/python/mypy/pull/20119))

### Mypyc: macOS에서 더 빨라진 임포트

네이티브(컴파일된) 모듈에서 함께 컴파일된 다른 네이티브 모듈을 임포트하는 속도가 macOS에서 크게 빨라졌으며, 특히 컴파일된 패키지를 설치한 뒤 처음 실행할 때 효과가 큽니다. 이에 따라 macOS에서 설치/업데이트 후 첫 mypy 실행도 빨라집니다.

기여: Jukka Lehtosalo (PR [21101](https://github.com/python/mypy/pull/21101)).

### librt: Mypyc 표준 라이브러리

Mypyc에는 이제 컴파일된 코드에 최적화된 기본 기능을 제공하는 전용 표준 라이브러리 `librt`가 있습니다. 이 기능들은 해당하는 Python 표준 라이브러리 기능보다 빠릅니다. 다만 Python 표준 라이브러리를 대체할 계획은 없습니다. 컴파일된 코드의 일반적인 성능 병목을 해소하는 데 도움이 되는 엄선된 기능만 포함할 것입니다.

현재는 최적화된 SIMD(Single Instruction, Multiple Data) base64 인코딩 및 디코딩 함수가 있는 `librt.base64`를 제공합니다. 향후 mypyc 릴리스에서는 효율적인 자료 구조, 문자열/bytes 유틸리티 등을 추가할 계획입니다.

컴파일된 모듈에서 `librt`를 사용할 수 있게 하려면 `python3 -m pip install librt`를 사용하세요. 컴파일된 모듈은 `librt`를 명시적으로 임포트하지 않는 한 `librt`가 필요하지 않습니다. mypy를 설치하면 호환되는 버전의 `librt`도 의존성으로 함께 설치됩니다. `librt`의 하위 호환성을 유지할 것이므로 언제든지 라이브러리를 최신 버전으로 업데이트할 수 있을 것입니다.

관련 변경 사항:

- 최소한의 실험적인 `librt.base64` 모듈을 추가했습니다 (Jukka Lehtosalo, PR [20226](https://github.com/python/mypy/pull/20226))
- `librt.base64`에서 더 빠른 base64 인코딩 구현을 사용합니다 (Jukka Lehtosalo, PR [20237](https://github.com/python/mypy/pull/20237))
- 효율적인 `librt.base64.b64decode`를 추가했습니다 (Jukka Lehtosalo, PR [20263](https://github.com/python/mypy/pull/20263))
- x86-64에서 `librt.base64`의 SIMD를 활성화했습니다 (Jukka Lehtosalo, PR [20244](https://github.com/python/mypy/pull/20244))
- `librt.base64.b64decode`의 프리미티브를 추가했습니다 (Jukka Lehtosalo, PR [20272](https://github.com/python/mypy/pull/20272))
- `librt.base64`에 `urlsafe_b64encode`와 `urlsafe_b64decode`를 추가했습니다 (Jukka Lehtosalo, PR [20274](https://github.com/python/mypy/pull/20274))
- `librt.base64`를 실험적이지 않은 기능으로 바꿨습니다 (Ivan Levkivskyi, PR [20783](https://github.com/python/mypy/pull/20783))
- Python 3.12용 pyodide를 지원합니다 (Michael R. Crusoe, PR [20342](https://github.com/python/mypy/pull/20342))
- NEON 내장 함수를 통해 pyodide를 지원합니다 (Michael R. Crusoe, PR [20316](https://github.com/python/mypy/pull/20316))
- OpenMP가 있는 플랫폼에서의 `librt` 컴파일을 수정했습니다 (Ivan Levkivskyi, PR [20583](https://github.com/python/mypy/pull/20583))
- pragma로 x86_64 최적화를 활성화하여 `librt` 크로스 컴파일을 수정했습니다 (James Le Cuirot, PR [20815](https://github.com/python/mypy/pull/20815))
- 빌드 플래그를 사용자 정의하여 기존 SIMD CPU 디스패치를 사용합니다 (Michael R. Crusoe, PR [20253](https://github.com/python/mypy/pull/20253))
- `librt`와 `librt.base64`를 문서화했습니다 (Jukka Lehtosalo, PR [21114](https://github.com/python/mypy/pull/21114))

### Mypyc: 비순환 클래스

Mypyc는 이제 추적 가비지 컬렉션에 참여하지 않는 비순환 네이티브 클래스 정의를 지원합니다.

```python
from mypy_extensions import mypyc_attr

@mypyc_attr(acyclic=True)
class Item:
    def __init__(self, key: str, value: str) -> None:
        self.key = key
        self.value = value
```

비순환 클래스의 인스턴스는 일반 네이티브 클래스 인스턴스보다 할당과 해제가 빠르고 메모리도 적게 사용하지만, 참조 순환에 참여하면 메모리 누수가 생길 수 있습니다.

기여: Jukka Lehtosalo (PR [20795](https://github.com/python/mypy/pull/20795)).

### 그 밖의 Mypyc 수정과 개선

- 루프 종료 후 range 루프 변수가 1만큼 어긋나던 문제를 수정했습니다 (Vaggelis Danias, PR [21098](https://github.com/python/mypy/pull/21098))
- 프로퍼티 setter 호출의 메모리 누수를 수정했습니다 (Piotr Sawicki, PR [21095](https://github.com/python/mypy/pull/21095))
- 클래스 본문에서 `ClassVar`의 자기 참조를 수정했습니다 (Vaggelis Danias, PR [21011](https://github.com/python/mypy/pull/21011))
- 모듈 간 클래스 속성 기본값 때문에 KeyError가 발생하던 문제를 수정했습니다 (Vaggelis Danias, PR [21012](https://github.com/python/mypy/pull/21012))
- `@property` getter/setter의 섀도 vtable 정렬 어긋남을 수정했습니다 (Vaggelis Danias, PR [21010](https://github.com/python/mypy/pull/21010))
- 컴프리헨션 안의 람다를 수정했습니다 (Vaggelis Danias, PR [21009](https://github.com/python/mypy/pull/21009))
- `CPyStr_GetItem`에서 캐시된 ASCII 문자를 사용합니다 (Vaggelis Danias, PR [21035](https://github.com/python/mypy/pull/21035))
- int에서 bytes로의 변환 속도를 높였습니다 (Piotr Sawicki, PR [21036](https://github.com/python/mypy/pull/21036))
- 누락된 프리미티브 문서를 추가했습니다 (Jukka Lehtosalo, PR [21037](https://github.com/python/mypy/pull/21037))
- 생성된 C 코드의 정의되지 않은 동작을 수정했습니다 (Jukka Lehtosalo, PR [21094](https://github.com/python/mypy/pull/21094))
- 깊은 트레이트 상속의 vtable 구성을 수정했습니다 (Vaggelis Danias, PR [20917](https://github.com/python/mypy/pull/20917))
- `__init_subclass__`가 `ClassVar` 인스턴스화보다 먼저 실행되던 문제를 수정했습니다 (Vaggelis Danias, PR [20916](https://github.com/python/mypy/pull/20916))
- `str.lower()`와 `str.upper()` 지원을 추가했습니다 (Vaggelis Danias, PR [20948](https://github.com/python/mypy/pull/20948))
- `str.isdigit()` 프리미티브를 추가했습니다 (Vaggelis Danias, PR [20893](https://github.com/python/mypy/pull/20893))
- `str.isalnum()` 프리미티브를 추가했습니다 (Vaggelis Danias, PR [20852](https://github.com/python/mypy/pull/20852))
- `str.isspace()` 프리미티브를 추가했습니다 (Vaggelis Danias, PR [20842](https://github.com/python/mypy/pull/20842))
- 큰 파일을 컴파일할 때의 메모리 사용량을 줄였습니다 (Vaggelis Danias, PR [20897](https://github.com/python/mypy/pull/20897))
- Python 3.14 t-string을 사용하면 오류를 생성합니다 (Jukka Lehtosalo, PR [20899](https://github.com/python/mypy/pull/20899))
- 중첩된 코루틴에서 속성이 정의되지 않던 문제를 수정했습니다 (Piotr Sawicki, PR [20654](https://github.com/python/mypy/pull/20654))
- 음수 줄 번호가 있는 트레이스백을 내보내지 않습니다 (Piotr Sawicki, PR [20641](https://github.com/python/mypy/pull/20641))
- 이름이 같은 여러 중첩된 데코레이트된 함수에서 발생하던 비정상 종료를 수정했습니다 (Piotr Sawicki, PR [20666](https://github.com/python/mypy/pull/20666))
- 도달할 수 없는 분기에서의 `Final` 로드를 수정했습니다 (BobTheBuidler, PR [20617](https://github.com/python/mypy/pull/20617))
- `int.to_bytes`의 새 프리미티브를 추가했습니다 (BobTheBuidler, PR [19674](https://github.com/python/mypy/pull/19674))
- f-string을 `str`로 변환할 때 상수 폴딩을 지원합니다 (BobTheBuidler, PR [19970](https://github.com/python/mypy/pull/19970))
- `bytes.endswith`를 구현했습니다 (esarp, PR [20447](https://github.com/python/mypy/pull/20447))
- 짧은 태그된 int에서 고정 너비 int로의 강제 변환을 수정했습니다 (Jukka Lehtosalo, PR [20587](https://github.com/python/mypy/pull/20587))
- 데코레이트된 함수의 함수 래퍼 생성을 수정했습니다 (Piotr Sawicki, PR [20584](https://github.com/python/mypy/pull/20584))
- 호출 가능한 클래스 인스턴스마다 함수 래퍼를 생성합니다 (Piotr Sawicki, PR [20575](https://github.com/python/mypy/pull/20575))
- 인라인 처리로 `ord(str[n])`의 속도를 높였습니다 (Jukka Lehtosalo, PR [20578](https://github.com/python/mypy/pull/20578))
- `bytes.__getitem__`의 인라인 프리미티브를 추가했습니다 (Jukka Lehtosalo, PR [20552](https://github.com/python/mypy/pull/20552))
- `bytearray`의 프리미티브 타입을 추가했습니다 (Jukka Lehtosalo, PR [20551](https://github.com/python/mypy/pull/20551))
- 프리미티브의 `bytearray` 지원을 수정하고 정리했습니다 (Jukka Lehtosalo, PR [20550](https://github.com/python/mypy/pull/20550))
- mypyc에서 `--strict-bytes`를 기본적으로 활성화했습니다(그리고 필수로 요구합니다) (Jukka Lehtosalo, PR [20548](https://github.com/python/mypy/pull/20548))
- 퓨처를 await할 때 예외를 다시 발생시키는 동작을 수정했습니다 (Piotr Sawicki, PR [20547](https://github.com/python/mypy/pull/20547))
- BytesBuilder의 항목 가져오기와 항목 설정을 위한 인라인 프리미티브를 추가했습니다 (Jukka Lehtosalo, PR [20546](https://github.com/python/mypy/pull/20546))
- `enumerate`, `map`, `zip`, `range`와 길이가 알려진 그 밖의 내장 객체에 대한 루프를 최적화했습니다 (BobTheBuidler, PR [19927](https://github.com/python/mypy/pull/19927))
- int가 네이티브 int 타입에 비해 너무 크면 `ValueError`를 발생시킵니다 (Jukka Lehtosalo, PR [20385](https://github.com/python/mypy/pull/20385))
- 빈 튜플을 사용하는 제너레이터의 회귀를 수정했습니다 (BobTheBuidler, PR [20371](https://github.com/python/mypy/pull/20371))
- 문자열 리터럴과 Final 값의 `len()`에 대한 상수 폴딩을 개선했습니다 (BobTheBuidler, PR [20074](https://github.com/python/mypy/pull/20074))
- `bytes.startswith`의 프리미티브를 추가했습니다 (esarp, PR [20387](https://github.com/python/mypy/pull/20387))
- vectorcall을 통한 비동기 메서드 호출을 수정했습니다 (Piotr Sawicki, PR [20393](https://github.com/python/mypy/pull/20393))
- 시퀀스 길이를 결정하는 데 상수 폴딩을 사용하도록 루프 최적화를 확장했습니다 (BobTheBuidler, PR [19930](https://github.com/python/mypy/pull/19930))
- 비동기 함수를 함수와 유사한 타입으로 감쌉니다 (Piotr Sawicki, PR [20260](https://github.com/python/mypy/pull/20260))
- bytes `translate` 메서드의 프리미티브를 추가했습니다 (Jukka Lehtosalo, PR [20305](https://github.com/python/mypy/pull/20305))
- bytes와 str 곱셈의 프리미티브를 추가했습니다 (Jukka Lehtosalo, PR [20303](https://github.com/python/mypy/pull/20303))
- int 인자를 네이티브 int 매개변수가 있는 프리미티브에 매칭합니다 (Jukka Lehtosalo, PR [20299](https://github.com/python/mypy/pull/20299))
- `MYPYC_NO_EXTRA_FLAGS` 환경 변수로 추가 플래그를 비활성화할 수 있게 했습니다 (James Hilliard, PR [20507](https://github.com/python/mypy/pull/20507))
- 타입 어노테이션에서 지원되지 않는 임포트를 수정했습니다 (Lukas Geiger, PR [20390](https://github.com/python/mypy/pull/20390))
- librt 내부 헬퍼 함수의 정렬되지 않은 메모리 접근을 수정했습니다 (Gregor Riepl, PR [20474](https://github.com/python/mypy/pull/20474))
- 빌드 문제를 수정했습니다 (James Hilliard, PR [20510](https://github.com/python/mypy/pull/20510))

### `--force-uppercase-builtins`와 `--force-union-syntax` 플래그 제거

`--force-uppercase-builtins` 플래그는 사용 중단되었으며 mypy 1.17.0부터 아무 동작도 하지 않았습니다. mypy가 Python 3.9 지원을 중단했으므로 `--force-union-syntax` 플래그는 더 이상 필요하지 않습니다.

기여: Marc Mueller (PR [20410](https://github.com/python/mypy/pull/20410)), (PR [20405](https://github.com/python/mypy/pull/20405)).

### Stubgen 개선

- 이중 콜론(“::”)을 잘못 구문 분석하던 문제를 수정했습니다 (Jeremy Nimmer, PR [20285](https://github.com/python/mypy/pull/20285))

### Stubtest 개선

- 데코레이터를 그 타입으로 해석하려고 시도합니다 (Shantanu, PR [20867](https://github.com/python/mypy/pull/20867))
- `__class__`가 재정의된 인스턴스에서 발생하던 비정상 종료를 수정했습니다 (sobolevn, PR [20926](https://github.com/python/mypy/pull/20926))
- 던더 메서드의 위치 전용 매개변수 검사를 개선했습니다 (Brian Schubert, PR [19593](https://github.com/python/mypy/pull/19593))
- 리터럴 값이 있는 `Final` 변수를 런타임과 대조하여 검사합니다 (Vikash Kumar, PR [20858](https://github.com/python/mypy/pull/20858))
- 유효하지 않은 줄 번호가 있는 중복 오류를 수정했습니다 (Joren Hammudoglu, PR [20417](https://github.com/python/mypy/pull/20417))
- `__conditional_annotations__`를 무시합니다 (Joren Hammudoglu, PR [20392](https://github.com/python/mypy/pull/20392))
- `@type_check_only` 타입을 투명하게 처리합니다 (Joren Hammudoglu, PR [20352](https://github.com/python/mypy/pull/20352))
- `@type_check_only`로 표시되지 않은 비공개 타입을 런타임에 사용할 수 있는지 검사합니다 (Brian Schubert, PR [19574](https://github.com/python/mypy/pull/19574))

### 문서 업데이트

- 함수 인자 재정의의 의미론을 문서화했습니다 (Ivan Levkivskyi, PR [20910](https://github.com/python/mypy/pull/20910))
- 흔한 문제 문서를 업데이트하여 type ignore가 맨 앞에 와야 한다는 점을 문서화했습니다 (wyattscarpenter, PR [20886](https://github.com/python/mypy/pull/20886))
- “타입 추론과 타입 어노테이션”을 업데이트했습니다 (Kai (Kazuya Ito), PR [20619](https://github.com/python/mypy/pull/20619))
- `return NotImplemented`의 도달 불가능성 처리를 문서화했습니다 (wyattscarpenter, PR [20561](https://github.com/python/mypy/pull/20561))

### 메시지 변경

- `reveal_type()`을 더 단순하고 깔끔하게 했습니다 (Ivan Levkivskyi, PR [20929](https://github.com/python/mypy/pull/20929))
- 오버로드 오류에서 “argument” 대신 “parameter”를 사용합니다 (Kai (Kazuya Ito), PR [20994](https://github.com/python/mypy/pull/20994))
- 언패킹 오류에서 “argument” 대신 “parameter”를 사용합니다 (Kai (Kazuya Ito), PR [20683](https://github.com/python/mypy/pull/20683))
- 타입 인자가 없는 제네릭에 “type parameters” 대신 “type arguments”를 사용합니다 (Kai (Kazuya Ito), PR [20494](https://github.com/python/mypy/pull/20494))
- “arguments”를 “parameters”로 업데이트했습니다 (Kai (Kazuya Ito), PR [20711](https://github.com/python/mypy/pull/20711))
- 기본값 오류 메시지에서 “argument” 대신 “parameter”를 사용합니다 (Kai (Kazuya Ito), PR [20964](https://github.com/python/mypy/pull/20964))
- TypedDict의 매개변수 겹침에 대한 오류 메시지를 업데이트했습니다 (Kai (Kazuya Ito), PR [20956](https://github.com/python/mypy/pull/20956))
- “Duplicate argument” 오류 메시지를 바로잡았습니다 (Kai (Kazuya Ito), PR [20957](https://github.com/python/mypy/pull/20957))
- 예상하지 못한 키워드에 대한 참고 메시지에 표준 형식을 사용합니다 (Ivan Levkivskyi, PR [20808](https://github.com/python/mypy/pull/20808))
- 보기 좋은 형식 출력(pretty formatting)의 경계 사례를 수정했습니다 (Ivan Levkivskyi, PR [20809](https://github.com/python/mypy/pull/20809))
- 누락된 이름 있는 인자 오류에 함수 정의 참고 메시지를 추가했습니다 (Kevin Kannammalil, PR [20794](https://github.com/python/mypy/pull/20794))
- 오류 메시지에서 오버로드된 생성자를 일관되게 표시합니다 (Ivan Levkivskyi, PR [20483](https://github.com/python/mypy/pull/20483))
- 잘못된 Python 패키지에 대한 오류 메시지를 개선했습니다 (Shantanu, PR [20482](https://github.com/python/mypy/pull/20482))
- 범위 추적을 위해 JSON 형식에 끝 줄/열을 출력합니다 (Adam Turner, PR [20734](https://github.com/python/mypy/pull/20734))
- 유니언 구문에서 callable을 감쌉니다 (Marc Mueller, PR [20406](https://github.com/python/mypy/pull/20406))

### 그 밖의 주요 수정과 개선

- 데몬에서 self 속성 처리를 통합했습니다 (Ivan Levkivskyi, PR [21025](https://github.com/python/mypy/pull/21025))
- `hasattr()` 지원을 개선했습니다 (Ivan Levkivskyi, PR [20914](https://github.com/python/mypy/pull/20914))
- 프로토콜이나 TypedDict에 `@disjoint_base`를 사용하면 경고합니다 (Brian Schubert, PR [21029](https://github.com/python/mypy/pull/21029))
- 튜플 타입 별칭을 더 정확하게 모델링합니다 (Shantanu, PR [20967](https://github.com/python/mypy/pull/20967))
- 반복문 안의 컨테이너 리터럴에 대한 잘못된 타입 추론을 수정했습니다 (Ivan Levkivskyi, PR [20875](https://github.com/python/mypy/pull/20875))
- 상한이 좁혀진 타입 변수의 타입 비교에서 발생하던 예외적인 경우를 수정했습니다 (Ivan Levkivskyi, PR [20874](https://github.com/python/mypy/pull/20874))
- 인스턴스 전용 속성에 클래스를 통해 접근하는 것을 금지합니다 (Ivan Levkivskyi, PR [20855](https://github.com/python/mypy/pull/20855))
- 바이너리 메타 캐시 파일을 지원하도록 JSON 내보내기 도구를 업데이트했습니다 (Jukka Lehtosalo, PR [20096](https://github.com/python/mypy/pull/20096))
- 잡히지 않은 최상위 예외를 더 잘 처리합니다 (Ivan Levkivskyi, PR [20749](https://github.com/python/mypy/pull/20749))
- attrs의 필드 수준 `kw_only=False`가 클래스 수준의 `kw_only=True`를 재정의합니다 (getzze, PR [20949](https://github.com/python/mypy/pull/20949))
- 지연된 기반 클래스와 관련된 `__slots__` 문제를 수정했습니다 (Shantanu, PR [20573](https://github.com/python/mypy/pull/20573))
- 특수 타입의 지연 처리 로직을 수정했습니다 (Ivan Levkivskyi, PR [20678](https://github.com/python/mypy/pull/20678))
- 대입 표현식(walrus)과 추론 폴백 로직에서 오류를 놓치던 문제를 수정했습니다 (Ivan Levkivskyi, PR [20622](https://github.com/python/mypy/pull/20622))
- 사용자 정의 데이터 타입 믹스인이 있는 enum의 값 추론을 수정했습니다 (E. M. Bray, PR [16320](https://github.com/python/mypy/pull/16320))
- 클래스 속성과 enum 멤버를 잘못 분류하던 문제를 수정했습니다 (Stanislav Terliakov, PR [19687](https://github.com/python/mypy/pull/19687))
- callable 타입의 공통 타입을 찾을 때의 타입 추론을 개선했습니다 (Shantanu, PR [18406](https://github.com/python/mypy/pull/18406))
- Union 타입 컨텍스트에 대한 특수 처리를 제거했습니다 (Shantanu, PR [20610](https://github.com/python/mypy/pull/20610))
- 인수 표현식을 런타임 평가 순서대로 평가합니다 (Shantanu, PR [20491](https://github.com/python/mypy/pull/20491))
- `ParamSpec`에 빈 타입 적용을 허용합니다 (A5rocks, PR [20572](https://github.com/python/mypy/pull/20572))
- `X[()]`를 타입 적용으로 간주합니다 (A5rocks, PR [20568](https://github.com/python/mypy/pull/20568))
- `TypeAliasType`에서 `value`를 키워드 인수로 받습니다 (Ali Hamdan, PR [20556](https://github.com/python/mypy/pull/20556))
- 도달 가능성 판단에서 `pass`와 `...`를 아무 동작도 하지 않는 문으로 취급하지 않습니다 (Shantanu, PR [20488](https://github.com/python/mypy/pull/20488))
- 제네릭 `TypedDict.update()`에서 특수화가 새어 나가던 문제를 수정했습니다 (Aaron Wieczorek, PR [20517](https://github.com/python/mypy/pull/20517))
- `Any | Protocol` 유니언에 `isinstance()`를 사용할 때 중복 표현식 경고가 잘못 나오던 문제를 수정했습니다 (Randolf Scholz, PR [20450](https://github.com/python/mypy/pull/20450))
- `self`나 `cls`를 통해 접근하는 클래스 스코프 import의 타입 검사를 수정했습니다 (bzoracler, PR [20480](https://github.com/python/mypy/pull/20480))
- 합성된 교차 타입이 모듈의 공개 인터페이스로 새어 나가지 않게 했습니다 (bzoracler, PR [20459](https://github.com/python/mypy/pull/20459))
- 컴파일러 타입이 정의되지 않았을 때 패키지 빌드가 실패하던 문제를 수정했습니다 (Steven Pitman, PR [20429](https://github.com/python/mypy/pull/20429))
- 반복해서 방문하는 코드에 대한 `--strict-equality`를 수정했습니다 (Christoph Tyralla, PR [19635](https://github.com/python/mypy/pull/19635))
- kwargs 딕셔너리 키로 리터럴을 허용합니다 (Shantanu, PR [20416](https://github.com/python/mypy/pull/20416))
- `Any` 호출에 잘못된 varargs와 varkwargs를 전달하면 오류를 냅니다 (Shantanu, PR [20324](https://github.com/python/mypy/pull/20324))
- 튜플 하위 클래스가 있는 이항 연산자의 타입 추론을 수정했습니다 (Randolf Scholz, PR [19046](https://github.com/python/mypy/pull/19046))
- 리터럴과 컬렉션이 있는 삼항 표현식의 타입 추론을 개선했습니다 (Randolf Scholz, PR [19563](https://github.com/python/mypy/pull/19563))
- match 값 패턴을 `isinstance` 검사로 취급하지 않습니다 (Stanislav Terliakov, PR [20146](https://github.com/python/mypy/pull/20146))
- 상한이 있는 TypeVar의 join에 교환 법칙이 성립하지 않던 문제를 수정했습니다 (Shantanu, PR [20345](https://github.com/python/mypy/pull/20345))
- match 문의 `**rest` 패턴에 대한 오류 위치 보고를 수정했습니다 (Marc Mueller, PR [20407](https://github.com/python/mypy/pull/20407))
- 튜플의 유니언에 대한 매칭을 수정했습니다 (Saul Shanabrook, PR [19600](https://github.com/python/mypy/pull/19600))
- match case에서 `types.NoneType`을 허용합니다 (A5rocks, PR [20383](https://github.com/python/mypy/pull/20383))
- `Literal["xyz"]`를 이터러블로 취급합니다 (Shantanu, PR [20347](https://github.com/python/mypy/pull/20347))
- `None`을 반환하는 함수를 `None`을 반환하는 것으로 취급합니다 (Shantanu, PR [20350](https://github.com/python/mypy/pull/20350))
- str 언패킹의 타입 전파를 수정하고 전용 오류 코드를 사용합니다 (Shantanu, PR [20325](https://github.com/python/mypy/pull/20325))
- except 핸들러에서 튜플 안의 유니언을 풀어서 처리합니다 (asce, PR [17762](https://github.com/python/mypy/pull/17762))
- `type: ignore`의 빈 오류 코드를 무시합니다 (Donghoon Nam, PR [20052](https://github.com/python/mypy/pull/20052))
- `NoneType` 어노테이션 오류가 새 오류 코드를 사용합니다 (wyattscarpenter, PR [20222](https://github.com/python/mypy/pull/20222))
- PyPy에서는 명시적인 오류를 내며 실패합니다 (Ivan Levkivskyi, PR [20384](https://github.com/python/mypy/pull/20384))
- 숨겨진 `--overwrite-union-syntax` 옵션을 추가했습니다 (Marc Mueller, PR [20332](https://github.com/python/mypy/pull/20332))
- 중첩된 경우 `possibly-undefined`가 잘못 보고되던 문제를 수정했습니다 (grayjk, PR [20276](https://github.com/python/mypy/pull/20276))
- `break`가 있는 for-else에서 `possibly-undefined` 오류가 잘못 나오던 문제를 수정했습니다 (Łukasz Langa, PR [19696](https://github.com/python/mypy/pull/19696))
- 필요하지 않아 생략한 else 문 때문에 `possibly-undefined` 오류가 잘못 나오는 것을 방지합니다 (Christoph Tyralla, PR [20149](https://github.com/python/mypy/pull/20149))
- `reveal_type`에 대한 제너레이터 표현식의 동작을 수정했습니다 (michaelm-openai, PR [20594](https://github.com/python/mypy/pull/20594))
- dataclass에서 인스턴스 프로퍼티와 초기화 전용 변수의 이름이 같을 때 발생하던 오류를 수정했습니다 (Roberto Fernández Iglesias, PR [17219](https://github.com/python/mypy/pull/17219))
- `__module__`이나 `__qualname__`을 타입 어노테이션으로 사용할 때의 오류 메시지를 개선했습니다 (A5rocks, PR [20288](https://github.com/python/mypy/pull/20288))
- PEP 695에서 타입 변수 튜플이 여러 개인지 검사합니다 (A5rocks, PR [20289](https://github.com/python/mypy/pull/20289))
- `--local-partial-types`와 해시 가능성 사이의 상호작용을 개선했습니다 (Shantanu, PR [20719](https://github.com/python/mypy/pull/20719))
- 작업 트리의 최상위 수준에서 `.gitignore`를 찾는 것을 중단했습니다 (Colin Watson, PR [20775](https://github.com/python/mypy/pull/20775))
- Cygwin 빌드 수정을 시도했습니다 (Ivan Levkivskyi, PR [20830](https://github.com/python/mypy/pull/20830))
- `diff-cache.py` 도구의 데몬 의존성을 수정했습니다 (Jukka Lehtosalo, PR [20837](https://github.com/python/mypy/pull/20837))
- `diff-cache.py` 도구에서 고정 형식 캐시를 지원합니다 (Jukka Lehtosalo, PR [20827](https://github.com/python/mypy/pull/20827))
- 고정 형식 캐시와 함께 작동하도록 `convert-cache.py` 도구를 업데이트했습니다 (Ivan Levkivskyi, PR [20761](https://github.com/python/mypy/pull/20761))
- 오류를 별도의 캐시 파일에 기록합니다 (Ivan Levkivskyi, PR [21022](https://github.com/python/mypy/pull/21022))
- 무시된 줄을 캐시 메타에 기록합니다 (Ivan Levkivskyi, PR [20747](https://github.com/python/mypy/pull/20747))
- 원시 오류를 캐시 메타에 직렬화합니다 (Ivan Levkivskyi, PR [20372](https://github.com/python/mypy/pull/20372))
- sdist에 `misc/{diff-cache,apply-cache-diff}.py`를 포함합니다 (Michael R. Crusoe, PR [21096](https://github.com/python/mypy/pull/21096))

### Typeshed 업데이트

표준 라이브러리 typeshed 스텁 변경 사항의 전체 목록은 [git log](https://github.com/python/typeshed/commits/main?after=f8f0794d0fe249c06dc9f31a004d85be6cca6ced+0&branch=main&path=stdlib)를 참고하세요.

### Mypy 1.20.1

- SQLite 캐시에서 항상 sync를 비활성화합니다 (Ivan Levkivskyi, PR [21184](https://github.com/python/mypy/pull/21184))
- 일부 base64 테스트를 임시로 건너뜁니다 (Ivan Levkivskyi, PR [21193](https://github.com/python/mypy/pull/21193))
- `dict.__or__`에 대한 typeshed 변경을 되돌렸습니다 (Ivan Levkivskyi, PR [21186](https://github.com/python/mypy/pull/21186))
- 가변 길이 튜플이 있는 match case의 타입 좁히기를 수정했습니다 (Shantanu, PR [21192](https://github.com/python/mypy/pull/21192))
- 타입 호출에서 `type[T]`를 좁히지 않습니다 (Shantanu, PR [21174](https://github.com/python/mypy/pull/21174))
- except에서 빈 튜플을 잡을 때 생긴 회귀를 수정했습니다 (Shantanu, PR [21153](https://github.com/python/mypy/pull/21153))
- frozenset과 딕셔너리 뷰의 타입 좁히기에 대한 도달 가능성을 수정했습니다 (Shantanu, PR [21151](https://github.com/python/mypy/pull/21151))
- 연쇄 비교에서의 타입 좁히기를 수정했습니다 (Shantanu, PR [21150](https://github.com/python/mypy/pull/21150))
- 모듈 수준에서 도달할 수 없는 상태로 좁히지 않습니다 (Shantanu, PR [21144](https://github.com/python/mypy/pull/21144))
- `Any` 타입 변수에 대한 위험한 동일성 비교를 허용합니다 (Shantanu, PR [21142](https://github.com/python/mypy/pull/21142))
- `--warn-unused-config`는 strict 플래그에 포함되지 않아야 합니다 (Ivan Levkivskyi, PR [21139](https://github.com/python/mypy/pull/21139))

### Mypy 1.20.2

- SQLite 캐시에 WAL을 사용하고 close를 수정했습니다 (Shantanu, PR [21154](https://github.com/python/mypy/pull/21154))
- SQLite 저널 모드를 조정했습니다 (Ivan Levkivskyi, PR [21217](https://github.com/python/mypy/pull/21217))
- 부모 표현식의 타입 좁히기 정보를 올바르게 집계합니다 (Shantanu, PR [21206](https://github.com/python/mypy/pull/21206))
- 제네릭 callable과 관련된 회귀를 수정했습니다 (Shantanu, PR [21208](https://github.com/python/mypy/pull/21208))
- 일부 컨텍스트에서 타입을 넓히지 않게 하여 회귀를 수정했습니다 (Shantanu, PR [21242](https://github.com/python/mypy/pull/21242))
- strict optional이 아닌 모드에서의 슬라이싱을 수정했습니다 (Shantanu, PR [21282](https://github.com/python/mypy/pull/21282))
- mypyc: “or” 패턴에 대한 match 문의 의미론을 수정했습니다 (Shantanu, PR [21156](https://github.com/python/mypy/pull/21156))
- mypyc: 모듈 던더 속성 관련 문제를 수정했습니다 (Piotr Sawicki, PR [21275](https://github.com/python/mypy/pull/21275))
- Python 3.15.0a8 초기 지원을 추가했습니다 (Marc Mueller, PR [21255](https://github.com/python/mypy/pull/21255))

### 감사의 말

이번 릴리스에 기여한 모든 mypy 기여자에게 감사드립니다.

- A5rocks
- Aaron Wieczorek
- Adam Turner
- Ali Hamdan
- asce
- BobTheBuidler
- Brent Westbrook
- Brian Schubert
- bzoracler
- Chris Burroughs
- Christoph Tyralla
- Colin Watson
- Donghoon Nam
- E. M. Bray
- Emma Smith
- Ethan Sarp
- George Ogden
- getzze
- grayjk
- Gregor Riepl
- Ivan Levkivskyi
- James Hilliard
- James Le Cuirot
- Jeremy Nimmer
- Joren Hammudoglu
- Kai (Kazuya Ito)
- kaushal trivedi
- Kevin Kannammalil
- Lukas Geiger
- Łukasz Langa
- Marc Mueller
- Michael R. Crusoe
- michaelm-openai
- Neil Schemenauer
- Piotr Sawicki
- Randolf Scholz
- Roberto Fernández Iglesias
- Saul Shanabrook
- Shantanu Jain
- Sjoerd Job Postmus
- sobolevn
- Stanislav Terliakov
- Steven Pitman
- Vaggelis Danias
- Vikash Kumar
- wyattscarpenter

mypy 개발을 지원해 준 제 고용주 Dropbox에도 감사드립니다.

## Mypy 1.19

방금 mypy 1.19.0을 Python Package Index([PyPI](https://pypi.org/project/mypy/))에 업로드했습니다. Mypy는 Python용 정적 타입 검사기입니다. 이 릴리스에는 새로운 기능, 성능 개선, 버그 수정이 포함되어 있습니다. 다음과 같이 설치할 수 있습니다.

```text
python3 -m pip install -U mypy
```

이번 릴리스의 전체 문서는 [Read the Docs](http://mypy.readthedocs.io)에서 읽을 수 있습니다.

### Python 3.9 지원 곧 종료

이 버전은 2025년 10월에 수명이 종료된 Python 3.9를 지원하는 마지막 mypy 기능 릴리스입니다.

### 성능 개선

- 더 동적인 SCC 처리 로직으로 전환했습니다 (Ivan Levkivskyi, PR [20053](https://github.com/python/mypy/pull/20053))
- 타입 별칭의 속도를 높였습니다 (Ivan Levkivskyi, PR [19810](https://github.com/python/mypy/pull/19810))

### 고정 형식 캐시 개선

Mypy는 기본적으로 캐시를 사용하여 이전 실행의 부분 결과를 재사용함으로써 증분 실행의 속도를 높입니다. Mypy 1.18에서는 새로운 바이너리 고정 형식 캐시 표현을 실험적 기능으로 추가했습니다. 이 기능은 더 이상 실험적이지 않으며, 기존의 JSON 기반 캐시 형식보다 빠르고 공간도 적게 사용하므로 향후 mypy 릴리스(아마도 1.20)에서 기본으로 활성화할 계획입니다. 고정 형식 캐시를 활성화하려면 `--fixed-format-cache`를 사용하세요.

이제 mypy에는 `librt` PyPI 패키지에 대한 의존성이 추가되었습니다. 캐시 직렬화와 역직렬화에 필요하기 때문입니다.

Mypy에는 고정 형식 캐시 파일을 이전 JSON 형식으로 변환하는 도구가 함께 제공됩니다. 사용 방법의 예는 다음과 같습니다.

```python
$ python -m mypy.exportjson .mypy_cache/.../my_module.data.ff
```

이렇게 하면 추가 변환 단계가 필요하기는 하지만, 새 형식을 사용할 때도 JSON 캐시 파일을 파싱하는 기존 사용 사례를 지원할 수 있습니다.

이 릴리스에는 다음과 같은 개선이 포함되어 있습니다.

- 캐시 형식이 변경되면 캐시를 강제로 폐기합니다 (Ivan Levkivskyi, PR [20152](https://github.com/python/mypy/pull/20152))
- 바이너리 캐시 파일을 JSON으로 변환하는 도구를 추가했습니다 (Jukka Lehtosalo, PR [20071](https://github.com/python/mypy/pull/20071))
- 캐시 파일의 긴 정수에 더 효율적인 직렬화 형식을 사용합니다 (Jukka Lehtosalo, PR [20151](https://github.com/python/mypy/pull/20151))
- 고정 형식 캐시에서 부동소수점 수를 더 견고하게 패킹합니다 (Ivan Levkivskyi, PR [20150](https://github.com/python/mypy/pull/20150))
- 타입 태그가 있는 자기 서술적 캐시를 사용합니다 (Ivan Levkivskyi, PR [20137](https://github.com/python/mypy/pull/20137))
- 캐시 메타에 고정 형식을 사용합니다 (Ivan Levkivskyi, PR [20088](https://github.com/python/mypy/pull/20088))
- 메타를 더 간결하게 만들고 간접 억제를 수정했습니다 (Ivan Levkivskyi, PR [20075](https://github.com/python/mypy/pull/20075))
- 가장 흔히 캐시되는 인스턴스에 전용 태그를 사용합니다 (Ivan Levkivskyi, PR [19762](https://github.com/python/mypy/pull/19762))

### PEP 747: 타입 폼 어노테이션

이제 mypy는 `TypeForm[T]`를 타입으로 인식하며 [PEP 747](https://peps.python.org/pep-0747/)을 구현합니다. 이 기능은 아직 실험적이며 기본적으로 비활성화되어 있습니다. 타입 폼을 활성화하려면 `--enable-incomplete-feature=TypeForm`을 사용하세요. 타입 폼 객체는 런타임 타입 표현식이 제공하는 타입 정보를 담습니다. 예:

```python
from typing_extensions import TypeForm

def trycast[T](typx: TypeForm[T], value: object) -> T | None: ...

def example(o: object) -> None:
    # 'int | str' below is an expression that represents a type.
    # Unlike type[T], TypeForm[T] can be used with all kinds of types,
    # including union types.
    x = trycast(int | str, o)
    if x is not None:
        # Type of 'x' is 'int | str' here
        ...
```

기여: David Foster (PR [19596](https://github.com/python/mypy/pull/19596))

### 비정상 종료 수정

- 부분 타입을 바인더에 넣지 않습니다 (Stanislav Terliakov, PR [20202](https://github.com/python/mypy/pull/20202))
- Hashable이 있는 재귀 튜플에서 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [20232](https://github.com/python/mypy/pull/20232))
- 데코레이터가 적용된 함수와 관련된 비정상 종료를 수정했습니다 (Stanislav Terliakov, PR [20203](https://github.com/python/mypy/pull/20203))
- 타입 매개변수만이 걸림돌일 때는 TypeAlias 생성을 중단하지 않습니다 (Stanislav Terliakov, PR [20162](https://github.com/python/mypy/pull/20162))
- `ModuleSpec`을 결코 해석할 수 없으면 일찍 폴백을 사용합니다 (Stanislav Terliakov, PR [20167](https://github.com/python/mypy/pull/20167))
- 지연된 NamedTuple 필드를 재정의로 저장하지 않습니다 (Stanislav Terliakov, PR [20147](https://github.com/python/mypy/pull/20147))
- 추론 실패 후 남은 부분 타입을 폐기합니다 (Stanislav Terliakov, PR [20126](https://github.com/python/mypy/pull/20126))
- 무한 재귀 버그를 수정했습니다 (Stanislav Terliakov, PR [20127](https://github.com/python/mypy/pull/20127))
- –linecoverage-report를 사용할 때 네임스페이스 패키지에서 발생하던 IsADirectoryError를 수정했습니다 (wyattscarpenter, PR [20109](https://github.com/python/mypy/pull/20109))
- 네임스페이스 패키지의 cobertura 출력을 생성할 때 발생하던 내부 오류를 수정했습니다 (wyattscarpenter, PR [20112](https://github.com/python/mypy/pull/20112))
- 현재 모듈에 없는 이름을 재사용하는 타입 매개변수를 허용합니다 (Stanislav Terliakov, PR [20081](https://github.com/python/mypy/pull/20081))
- 타입 변수 상한의 일부인 선언된 타입을 좁힐 때 TypeGuardedType이 새어 나가지 않게 했습니다 (Stanislav Terliakov, PR [20046](https://github.com/python/mypy/pull/20046))
- 기반 클래스의 잘못된 언패킹에서 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [19962](https://github.com/python/mypy/pull/19962))
- 필요한 곳에서 ParamSpec 접두부를 순회합니다 (Ivan Levkivskyi, PR [19800](https://github.com/python/mypy/pull/19800))
- import와 관련된 데몬 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [20271](https://github.com/python/mypy/pull/20271))

### Mypyc: `__getattr__`, `__setattr__`, `__delattr__` 지원

이제 mypyc는 네이티브 클래스의 `__getattr__`, `__setattr__`, `__delattr__` 메서드를 부분적으로 지원합니다.

네이티브 속성은 `__dict__`를 사용하여 저장되지 않는다는 점에 유의하세요. `super().__setattr__(...)`나 `object.__setattr__(...)`를 사용하면 `__setattr__`을 우회하여 속성을 직접 설정할 수 있지만, `__dict__`를 통해서는 할 수 없습니다.

예:

```python
class Demo:
    _data: dict[str, str]

    def __init__(self) -> None:
        # Initialize data dict without calling our __setattr__
        super().__setattr__("_data", {})

    def __setattr__(self, name: str, value: str) -> None:
        print(f"Setting {name} = {value!r}")

        if name == "_data":
            raise AttributeError("'_data' cannot be set")

        self._data[name] = value

    def __getattr__(self, name: str) -> str:
        print(f"Getting {name}")

        try:
            return self._data[name]
        except KeyError:
            raise AttributeError(name)

d = Demo()
d.x = "hello"
d.y = "world"

print(d.x)
print(d.y)
```

관련 PR:

- `__setattr__` 래퍼를 생성합니다 (Piotr Sawicki, PR [19937](https://github.com/python/mypy/pull/19937))
- `__getattr__` 래퍼를 생성합니다 (Piotr Sawicki, PR [19909](https://github.com/python/mypy/pull/19909))
- `__setattr__` 래퍼에서 속성 삭제를 지원합니다 (Piotr Sawicki, PR [19997](https://github.com/python/mypy/pull/19997))

### 기타 Mypyc 개선

- 상속이 있는 네이티브 클래스의 `__new__`를 수정했습니다 (Piotr Sawicki, PR [20302](https://github.com/python/mypy/pull/20302))
- 제너레이터에서 `super`를 사용할 때 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [20291](https://github.com/python/mypy/pull/20291))
- `super()`를 사용한 기반 클래스의 async 메서드 호출을 수정했습니다 (Jukka Lehtosalo, PR [20254](https://github.com/python/mypy/pull/20254))
- 트레이트의 async 메서드와 제너레이터 메서드를 수정했습니다 (Jukka Lehtosalo, PR [20246](https://github.com/python/mypy/pull/20246))
- 문자열 리터럴과의 동등성 검사를 최적화했습니다 (BobTheBuidler, PR [19883](https://github.com/python/mypy/pull/19883))
- async def의 상속을 수정했습니다 (Jukka Lehtosalo, PR [20044](https://github.com/python/mypy/pull/20044))
- 잘못된 `mypyc_attr` 인수를 거부합니다 (BobTheBuidler, PR [19963](https://github.com/python/mypy/pull/19963))
- 원시 타입의 튜플을 사용하는 `isinstance`를 최적화했습니다 (BobTheBuidler, PR [19949](https://github.com/python/mypy/pull/19949))
- 길이가 1보다 크면 for 반복문의 첫 인덱스 검사를 최적화로 제거합니다 (BobTheBuidler, PR [19933](https://github.com/python/mypy/pull/19933))
- async def에서 제대로 작동하지 않던 예외/취소 처리를 수정했습니다 (Jukka Lehtosalo, PR [19951](https://github.com/python/mypy/pull/19951))
- `__new__` 안의 `object.__new__`를 변환합니다 (Piotr Sawicki, PR [19866](https://github.com/python/mypy/pull/19866))
- 증분 빌드에서 NewType과 기타 클래스가 아닌 타입을 사용할 때 발생하던 비정상 종료를 수정했습니다 (Jukka Lehtosalo, PR [19837](https://github.com/python/mypy/pull/19837))
- 컴파일 시점에 길이를 아는 표현식으로 컨테이너를 생성하는 작업을 최적화했습니다 (BobTheBuidler, PR [19503](https://github.com/python/mypy/pull/19503))
- 클래스별 프리 리스트를 상속과 함께 사용할 수 있게 했습니다 (Jukka Lehtosalo, PR [19790](https://github.com/python/mypy/pull/19790))
- 객체 종료 처리를 수정했습니다 (Marc Mueller, PR [19749](https://github.com/python/mypy/pull/19749))
- 네이티브 클래스에 항목이 하나뿐인 프리 “리스트”를 정의할 수 있게 했습니다 (Jukka Lehtosalo, PR [19785](https://github.com/python/mypy/pull/19785))
- 단항 “not”의 속도를 높였습니다 (Jukka Lehtosalo, PR [19774](https://github.com/python/mypy/pull/19774))

### Stubtest 개선

- 값이 줄임표인 스텁 enum 멤버에 대해 `_value_`를 검사합니다 (Stanislav Terliakov, PR [19760](https://github.com/python/mypy/pull/19760))
- 오버로드 단언 메시지에 함수 이름을 포함합니다 (Joren Hammudoglu, PR [20063](https://github.com/python/mypy/pull/20063))
- 함수 시그니처 분석의 특수한 경우를 수정했습니다 (iap, PR [19822](https://github.com/python/mypy/pull/19822))
- 더 나은 예제로 `allowlist` 문서를 개선했습니다 (sobolevn, PR [20007](https://github.com/python/mypy/pull/20007))

### 문서 업데이트

- 덕 타입 호환성 문서를 업데이트하여 strict-bytes와 mypy 2.0을 언급했습니다 (wyattscarpenter, PR [20121](https://github.com/python/mypy/pull/20121))
- `--enable-incomplete-feature TypeForm`을 문서화했습니다 (wyattscarpenter, PR [20173](https://github.com/python/mypy/pull/20173))
- 인라인 TypedDict 예제를 변경했습니다 (wyattscarpenter, PR [20172](https://github.com/python/mypy/pull/20172))
- `List`를 내장 `list`로 바꾸었습니다(PEP 585) (Thiago J. Barbalho, PR [20000](https://github.com/python/mypy/pull/20000))
- junit 문서를 개선했습니다 (wyattscarpenter, PR [19867](https://github.com/python/mypy/pull/19867))

### 그 밖의 주요 수정과 개선

- 타입 키워드 목록 매개변수로 함수를 사용하는 annotated를 수정했습니다 (KarelKenens, PR [20094](https://github.com/python/mypy/pull/20094))
- raise NotImplemented에 대한 오류를 수정했습니다 (Shantanu, PR [20168](https://github.com/python/mypy/pull/20168))
- 도움말 포매터가 URL을 줄바꿈하지 않게 했습니다 (Frank Dana, PR [19825](https://github.com/python/mypy/pull/19825))
- 람다 안에서 빠른 컨테이너 타입을 캐시하지 않습니다 (Stanislav Terliakov, PR [20166](https://github.com/python/mypy/pull/20166))
- 오류 힌트에서 force-union-syntax 플래그를 따릅니다 (Marc Mueller, PR [20165](https://github.com/python/mypy/pull/20165))
- dict 타입 별칭의 타입 검사를 수정했습니다 (Shantanu, PR [20170](https://github.com/python/mypy/pull/20170))
- callable 표현식에 보기 좋은 callable 형식을 더 자주 사용합니다 (Theodore Ando, PR [20128](https://github.com/python/mypy/pull/20128))
- 프로토콜 변성을 검사할 때 `Any` 대신 더미 구체 타입을 사용합니다 (bzoracler, PR [20110](https://github.com/python/mypy/pull/20110))
- PEP 696: 기본값이 있는 TypeVar의 교환을 수정했습니다 (Randolf Scholz, PR [19449](https://github.com/python/mypy/pull/19449))
- 유니언 타입을 사용하는 클래스 패턴의 타입 좁히기를 수정했습니다 (Randolf Scholz, PR [19517](https://github.com/python/mypy/pull/19517))
- `NotImplemented`를 반환하는 줄에는 도달할 수 없다는 경고를 내지 않습니다 (Christoph Tyralla, PR [20083](https://github.com/python/mypy/pull/20083))
- `typing.Callable`과 `Protocol` 타입에 대한 매칭을 수정했습니다 (Randolf Scholz, PR [19471](https://github.com/python/mypy/pull/19471))
- 여러 줄에 걸친 문제에서 `--pretty`가 더 잘 작동하게 했습니다 (A5rocks, PR [20056](https://github.com/python/mypy/pull/20056))
- `TypedDict.get`의 반환 타입이 더 정밀해졌습니다 (Randolf Scholz, PR [19897](https://github.com/python/mypy/pull/19897))
- strict optional 검사가 비활성화되어 있을 때 `@final` 인스턴스에 대해 도달할 수 없다는 경고가 잘못 나오는 것을 방지합니다 (Christoph Tyralla, PR [20045](https://github.com/python/mypy/pull/20045))
- 클래스 참조를 검사하여 match case에서 존재하지 않는 클래스를 잡아냅니다 (A5rocks, PR [20042](https://github.com/python/mypy/pull/20042))
- 사용되지 않은 오류 코드 경고에서 사용되지 않은 오류 코드를 정렬하지 않습니다 (wyattscarpenter, PR [20036](https://github.com/python/mypy/pull/20036))
- `class A[X, Y=X]:`인 경우 `[name-defined]`가 잘못 보고되던 문제를 수정했습니다 (sobolevn, PR [20021](https://github.com/python/mypy/pull/20021))
- AST 파싱 중 SyntaxWarning을 걸러 냅니다 (Marc Mueller, PR [20023](https://github.com/python/mypy/pull/20023))
- 타입이 지정되지 않은 데코레이터에 별도의 오류 코드를 부여했습니다 (wyattscarpenter, PR [19911](https://github.com/python/mypy/pull/19911))
- 옵션에서 플러그인의 오류 코드를 지원합니다 (Sigve Sebastian Farstad, PR [19719](https://github.com/python/mypy/pull/19719))
- `__new__`에서 Literal을 반환할 수 있게 했습니다 (James Hilton-Balfe, PR [15687](https://github.com/python/mypy/pull/15687))
- 인터페이스 최신성 로직을 반전했습니다 (Ivan Levkivskyi, PR [19809](https://github.com/python/mypy/pull/19809))
- 지연 처리 후에는 exhaustive-match를 보고하지 않습니다 (Stanislav Terliakov, PR [19804](https://github.com/python/mypy/pull/19804))
- `untyped_calls_exclude`가 캐시를 무효화하게 했습니다 (Ivan Levkivskyi, PR [19801](https://github.com/python/mypy/pull/19801))
- 빈 컨텍스트 우회 처리에 await를 추가했습니다 (Stanislav Terliakov, PR [19777](https://github.com/python/mypy/pull/19777))
- 비어 있지 않은 enum을 Self에 할당할 수 있는 것으로 간주합니다 (Stanislav Terliakov, PR [19779](https://github.com/python/mypy/pull/19779))

### Typeshed 업데이트

표준 라이브러리 typeshed 스텁 변경 사항의 전체 목록은 [git log](https://github.com/python/typeshed/commits/main?after=ebce8d766b41fbf4d83cf47c1297563a9508ff60+0&branch=main&path=stdlib)를 참고하세요.

### Mypy 1.19.1

- 상한이 있는 TypeVar의 join에 교환 법칙이 성립하지 않던 문제를 수정했습니다 (Shantanu, PR [20345](https://github.com/python/mypy/pull/20345))
- 원시 오류를 캐시 메타에 직렬화하여 캐시된 실행에서도 출력 형식을 따릅니다 (Ivan Levkivskyi, PR [20372](https://github.com/python/mypy/pull/20372))
- match case에서 `types.NoneType`을 허용합니다 (A5rocks, PR [20383](https://github.com/python/mypy/pull/20383))
- 빈 튜플과 관련된 mypyc 제너레이터 회귀를 수정했습니다 (BobTheBuidler, PR [20371](https://github.com/python/mypy/pull/20371))
- Unpack이 적용된 TypeVarTuple과 관련된 비정상 종료를 수정했습니다 (Shantanu, PR [20323](https://github.com/python/mypy/pull/20323))
- 재정의를 별표 임포트할 때 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [20333](https://github.com/python/mypy/pull/20333))
- 전방 참조가 있는 typevar를 다른 모듈에서 사용할 때 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [20334](https://github.com/python/mypy/pull/20334))
- PyPy에서는 명시적인 오류를 내며 실패합니다 (Ivan Levkivskyi, PR [20389](https://github.com/python/mypy/pull/20389))

### 감사의 말

이번 릴리스에 기여한 모든 mypy 기여자에게 감사드립니다.

- A5rocks
- BobTheBuidler
- bzoracler
- Chainfire
- Christoph Tyralla
- David Foster
- Frank Dana
- Guo Ci
- iap
- Ivan Levkivskyi
- James Hilton-Balfe
- jhance
- Joren Hammudoglu
- Jukka Lehtosalo
- KarelKenens
- Kevin Kannammalil
- Marc Mueller
- Michael Carlstrom
- Michael J. Sullivan
- Piotr Sawicki
- Randolf Scholz
- Shantanu
- Sigve Sebastian Farstad
- sobolevn
- Stanislav Terliakov
- Stephen Morton
- Theodore Ando
- Thiago J. Barbalho
- wyattscarpenter

mypy 개발을 지원해 준 제 고용주 Dropbox에도 감사드립니다.

## Mypy 1.18

방금 mypy 1.18.1을 Python Package Index([PyPI](https://pypi.org/project/mypy/))에 업로드했습니다. Mypy는 Python용 정적 타입 검사기입니다. 이 릴리스에는 새로운 기능, 성능 개선, 버그 수정이 포함되어 있습니다. 다음과 같이 설치할 수 있습니다.

```text
python3 -m pip install -U mypy
```

이번 릴리스의 전체 문서는 [Read the Docs](http://mypy.readthedocs.io)에서 읽을 수 있습니다.

### Mypy 성능 개선

Mypy 1.18.1에는 수많은 성능 개선이 포함되어, mypy 자체를 타입 검사할 때 1.17에 비해 약 40% 빨라졌습니다. 극단적인 경우에는 10배 이상 개선될 수 있습니다. 아래 목록은 다양한 mypy 최적화의 개요입니다. 많은 mypyc 개선(아래 별도의 절에서 설명) 또한 성능을 높여 줍니다.

타입 캐싱 최적화에는 회귀를 일으킬 작은 위험이 있습니다. 예상과 다른 추론 타입에 관한 문제를 보고할 때는 `--disable-expression-cache`로 문제를 우회할 수 있는지도 확인해 주세요. 이 플래그는 이러한 최적화 중 일부를 끕니다.

- 자체 검사 성능을 1.8% 개선했습니다 (Jukka Lehtosalo, PR [19768](https://github.com/python/mypy/pull/19768), [19769](https://github.com/python/mypy/pull/19769), [19770](https://github.com/python/mypy/pull/19770))
- 고정 형식 역직렬화를 최적화했습니다 (Ivan Levkivskyi, PR [19765](https://github.com/python/mypy/pull/19765))
- 매크로를 사용하여 고정 형식 역직렬화를 최적화했습니다 (Ivan Levkivskyi, PR [19757](https://github.com/python/mypy/pull/19757))
- 미세 최적화 두 가지를 추가했습니다 (Ivan Levkivskyi, PR [19627](https://github.com/python/mypy/pull/19627))
- 또 다른 미세 최적화들을 추가했습니다 (Ivan Levkivskyi, PR [19633](https://github.com/python/mypy/pull/19633))
- 흔히 쓰는 타입을 캐시합니다 (Ivan Levkivskyi, PR [19621](https://github.com/python/mypy/pull/19621))
- 속도를 위해 서드파티 라이브러리의 메서드 본문을 더 많이 건너뜁니다 (Ivan Levkivskyi, PR [19586](https://github.com/python/mypy/pull/19586))
- callable 타입의 표현을 단순화했습니다 (Ivan Levkivskyi, PR [19580](https://github.com/python/mypy/pull/19580))
- 일부 표현식의 타입에 대한 캐시를 추가했습니다 (Ivan Levkivskyi, PR [19505](https://github.com/python/mypy/pull/19505))
- 딕셔너리 표현식에 캐시를 사용합니다 (Ivan Levkivskyi, PR [19536](https://github.com/python/mypy/pull/19536))
- 이항 연산에 캐시를 사용합니다 (Ivan Levkivskyi, PR [19523](https://github.com/python/mypy/pull/19523))
- 타입 객체의 타입을 캐시합니다 (Ivan Levkivskyi, PR [19514](https://github.com/python/mypy/pull/19514))
- 불리언 연산을 검사할 때 중복 작업을 피합니다 (Ivan Levkivskyi, PR [19515](https://github.com/python/mypy/pull/19515))
- 제네릭 추론 패스를 최적화했습니다 (Ivan Levkivskyi, PR [19501](https://github.com/python/mypy/pull/19501))
- 기본 플러그인의 속도를 높였습니다 (Jukka Lehtosalo, PRs [19385](https://github.com/python/mypy/pull/19385) and [19462](https://github.com/python/mypy/pull/19462))
- 기본 플러그인에서 중첩된 import를 제거했습니다 (Ivan Levkivskyi, PR [19388](https://github.com/python/mypy/pull/19388))
- 타입 확장을 미세 최적화했습니다 (Jukka Lehtosalo, PR [19461](https://github.com/python/mypy/pull/19461))
- 타입 간접 참조를 미세 최적화했습니다 (Jukka Lehtosalo, PR [19460](https://github.com/python/mypy/pull/19460))
- 플러그인 프레임워크를 미세 최적화했습니다 (Jukka Lehtosalo, PR [19464](https://github.com/python/mypy/pull/19464))
- 하위 타입 검사에서 임시 집합 생성을 피합니다 (Jukka Lehtosalo, PR [19463](https://github.com/python/mypy/pull/19463))
- 하위 타입 검사를 미세 최적화했습니다 (Jukka Lehtosalo, PR [19384](https://github.com/python/mypy/pull/19384))
- 하위 타입 검사에서 가능한 경우 일찍 반환합니다 (Stanislav Terliakov, PR [19400](https://github.com/python/mypy/pull/19400))
- join하기 전에 일부 타입의 중복을 제거합니다 (Stanislav Terliakov, PR [19409](https://github.com/python/mypy/pull/19409))
- 인수 추론 컨텍스트를 캐시하여 타입 검사 속도를 높였습니다 (Jukka Lehtosalo, PR [19323](https://github.com/python/mypy/pull/19323))
- 메서드 self 인수 타입 바인딩과 사용 중단 검사를 최적화했습니다 (Ivan Levkivskyi, PR [19556](https://github.com/python/mypy/pull/19556))
- 확장 중에 단순한 인스턴스 타입/별칭을 유지합니다 (Ivan Levkivskyi, PR [19543](https://github.com/python/mypy/pull/19543))

### 고정 형식 캐시(실험적)

이제 mypy는 더 빠른 증분 빌드를 위한 새 캐시 형식을 지원합니다. 증분 빌드가 최대 두 배 빨라집니다. 이 기능은 실험적이며 현재는 컴파일된 버전의 mypy를 사용할 때만 지원됩니다. 새 형식을 활성화하려면 `--fixed-format-cache`를 사용하거나 설정 파일에서 `fixed_format_cache = True`를 사용하세요.

향후 mypy 릴리스에서 이 기능을 기본으로 활성화할 계획이며, 결국에는 기존 JSON 기반 형식을 사용 중단하고 지원을 제거할 것입니다.

JSON 기반 캐시 형식과 달리, 새 바이너리 형식은 현재 mypy 사용자가 파싱하고 살펴보기가 쉽지 않습니다. 고정 형식 캐시 파일을 JSON으로 변환하는 도구를 제공할 계획이지만, 출력 JSON의 세부 사항은 현재 JSON 형식과 다를 수 있습니다. mypy 캐시 파일을 살펴볼 수 있어야 한다면, 지원을 제공할 가능성이 높아지도록 GitHub 이슈를 만들어 사용 사례를 설명해 주시기를 권장합니다. (일부 사용 사례는 `MypyFile.read(binary_data)`로 캐시 데이터를 살펴보는 것만으로 충분히 지원할 수 있습니다.)

기여: Ivan Levkivskyi (PR [19668](https://github.com/python/mypy/pull/19668), [19735](https://github.com/python/mypy/pull/19735), [19750](https://github.com/python/mypy/pull/19750), [19681](https://github.com/python/mypy/pull/19681), [19752](https://github.com/python/mypy/pull/19752), [19815](https://github.com/python/mypy/pull/19815))

### 유연한 변수 정의: 업데이트

Mypy 1.16.0에서는 변수를 다른 타입으로 재정의하고 여러 대입에서 변수의 유니언 타입을 추론할 수 있게 하는 `--allow-redefinition-new`를 도입했습니다. 이제 이 기능은 `--help` 출력에 문서화되어 있지만, 기능 자체는 아직 실험적입니다.

mypy 2.0에서 이 기능을 기본으로 활성화할 계획이며, 이전의 `--allow-redefinition` 플래그도 사용 중단할 예정입니다. 새 동작은 이전 플래그와 크게 다르므로, `--allow-redefinition` 사용자는 `--allow-redefinition-new`를 시험해 보고 새 기능이 중요한 사용 사례를 지원하지 않는 경우 GitHub 이슈를 만들어 주시기 바랍니다.

기여: Jukka Lehtosalo.

### 어노테이션 없는 ClassVar의 타입 추론

이제 명시적인 타입 어노테이션이 없는 ClassVar는 초기화 값에서 변수의 타입을 추론합니다.

```python
from typing import ClassVar

class Item:
    # Type of 'next_id' is now 'int' (it was 'Any')
    next_id: ClassVar = 1

    ...
```

기여: Ivan Levkivskyi (PR [19573](https://github.com/python/mypy/pull/19573))

### 서로소 기반 클래스(@disjoint_base, PEP 800)

이제 mypy는 서로소 기반(disjoint base, PEP 800)을 이해합니다. `@disjoint_base` 데코레이터를 인식하고, 서로 호환되지 않는 기반 클래스를 결합한 클래스 정의를 거부하며, 그러한 클래스가 존재할 수 없다는 사실을 도달 가능성과 타입 좁히기 로직에 활용합니다.

이제 다음 클래스 정의는 오류를 냅니다.

```python
# Error: Class "Bad" has incompatible disjoint bases
class Bad(str, Exception):
    ...
```

기여: Jelle Zijlstra (PR [19678](https://github.com/python/mypy/pull/19678))

### 기타 새로운 mypy 기능

- None이 포함된 겹치지 않는 비교를 표시하는 `--strict-equality-for-none`을 추가했습니다 (Christoph Tyralla, PR [19718](https://github.com/python/mypy/pull/19718))
- `assert sys.platform == "linux"`처럼 항상 거짓인 모듈 수준 assert 뒤에서는 import 관련 오류를 표시하지 않습니다 (Stanislav Terliakov, PR [19347](https://github.com/python/mypy/pull/19347))

### match 문 개선

- match 대상에 대한 임시 명명된 표현식을 추가했습니다 (Stanislav Terliakov, PR [18446](https://github.com/python/mypy/pull/18446))
- match 대상에서 대입 표현식을 푸는 처리를 수정했습니다 (Marc Mueller, PR [19742](https://github.com/python/mypy/pull/19742))
- object에 대한 클래스 패턴의 오류를 생략합니다 (Marc Mueller, PR [19709](https://github.com/python/mypy/pull/19709))
- 특정 match 클래스 패턴에 대한 불필요한 오류를 제거했습니다 (Marc Mueller, PR [19708](https://github.com/python/mypy/pull/19708))
- or 패턴에서 캡처된 변수에 유니언 타입을 사용합니다 (Marc Mueller, PR [19710](https://github.com/python/mypy/pull/19710))
- match case 안에서 final 재할당을 방지합니다 (Omer Hadari, PR [19496](https://github.com/python/mypy/pull/19496))

### 비정상 종료 수정

- 제네릭 타입에 가변 길이 튜플 인수를 사용할 때 발생하던 비정상 종료를 수정했습니다 (Randolf Scholz, PR [19705](https://github.com/python/mypy/pull/19705))
- pyproject.toml의 enable_error_code 타입이 잘못되었을 때 발생하던 비정상 종료를 수정했습니다 (wyattscarpenter, PR [19494](https://github.com/python/mypy/pull/19494))
- Python 3.13 이상에서 PEP 695 TypeVarTuple을 사용하는 dataclass의 비정상 종료를 방지합니다 (Stanislav Terliakov, PR [19565](https://github.com/python/mypy/pull/19565))
- 설정 가능한 프로퍼티 별칭에서 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [19615](https://github.com/python/mypy/pull/19615))

### Mypyc의 실험적 자유 스레딩 지원

이제 모든 mypyc 테스트가 자유 스레딩 Python 3.14 릴리스 후보 빌드에서 통과합니다. 다양한 마이크로벤치마크의 성능이 여러 스레드에 걸쳐 잘 확장됩니다.

자유 스레딩 지원은 아직 실험적입니다. 네이티브 속성 접근(가져오기와 설정), 리스트 항목 접근, 그 밖의 특정 연산은 경쟁 상태가 있을 때 여전히 안전하지 않다는 점에 유의하세요. 이는 앞으로 바뀔 가능성이 높습니다. mypyc 이슈 트래커의 [area-free-threading 레이블](https://github.com/mypyc/mypyc/issues?q=is%3Aissue%20state%3Aopen%20label%3Aarea-free-threading)에서 진행 상황을 확인할 수 있습니다.

관련 PR:

- 여러 모듈을 컴파일할 때 자유 스레딩을 활성화합니다 (Jukka Lehtosalo, PR [19541](https://github.com/python/mypy/pull/19541))
- 자유 스레딩 빌드에서 `list.pop`을 수정했습니다 (Jukka Lehtosalo, PR [19522](https://github.com/python/mypy/pull/19522))
- 자유 스레딩에서 타입 객체를 불멸 객체로 만듭니다 (Jukka Lehtosalo, PR [19538](https://github.com/python/mypy/pull/19538))

### Mypyc: `__new__` 지원

이제 mypyc는 사용자 정의 `__new__` 메서드를 기초적인 수준으로 지원합니다.

기여: Piotr Sawicki (PR [19739](https://github.com/python/mypy/pull/19739))

### Mypyc: 더 빠른 제너레이터와 비동기 함수

이제 제너레이터와 비동기 함수 호출이 더 빨라졌으며, 때로는 2배 이상 빠릅니다.

관련 PR:

- 네이티브 제너레이터를 순회하는 for 반복문의 속도를 높였습니다 (Jukka Lehtosalo, PR [19415](https://github.com/python/mypy/pull/19415))
- await를 사용하는 네이티브 간 호출의 속도를 높였습니다 (Jukka Lehtosalo, PR [19398](https://github.com/python/mypy/pull/19398))
- await 표현식에서 제너레이터 헬퍼를 직접 호출합니다 (Jukka Lehtosalo, PR [19376](https://github.com/python/mypy/pull/19376))
- 타입별 프리 리스트로 제너레이터 할당 속도를 높였습니다 (Jukka Lehtosalo, PR [19316](https://github.com/python/mypy/pull/19316))

### 기타 Mypyc 개선

- 속도를 위해 특정 Enum 메서드 호출을 특수 처리합니다 (Ivan Levkivskyi, PR [19634](https://github.com/python/mypy/pull/19634))
- 하위 클래스화 및 정의되지 않은 속성 추적과 관련된 문제를 수정했습니다 (Chainfire, PR [19787](https://github.com/python/mypy/pull/19787))
- 잘못된 C 함수 시그니처를 수정했습니다 (Jukka Lehtosalo, PR [19773](https://github.com/python/mypy/pull/19773))
- 암시적 `__ne__`의 속도를 높였습니다 (Jukka Lehtosalo, PR [19759](https://github.com/python/mypy/pull/19759))
- 옵셔널 str/bytes 타입과의 동등성 비교 속도를 높였습니다 (Jukka Lehtosalo, PR [19758](https://github.com/python/mypy/pull/19758))
- 빈 튜플에 대한 접근 속도를 높였습니다 (BobTheBuidler, PR [19654](https://github.com/python/mypy/pull/19654))
- `*args`를 사용하는 호출의 속도를 높였습니다 (BobTheBuidler, PRs [19623](https://github.com/python/mypy/pull/19623) and [19631](https://github.com/python/mypy/pull/19631))
- `**kwargs`를 사용하는 호출의 속도를 높였습니다 (BobTheBuidler, PR [19630](https://github.com/python/mypy/pull/19630))
- `type(x)`, `x.__class__`, `<type>.__name__`을 최적화했습니다 (Jukka Lehtosalo, PR [19691](https://github.com/python/mypy/pull/19691), [19683](https://github.com/python/mypy/pull/19683))
- 흔히 쓰는 인코딩에 대해 `bytes.decode`를 특수화했습니다 (Jukka Lehtosalo, PR [19688](https://github.com/python/mypy/pull/19688))
- final 고정 길이 튜플을 사용하는 `in` 연산의 속도를 높였습니다 (Jukka Lehtosalo, PR [19682](https://github.com/python/mypy/pull/19682))
- final 값으로 f-string을 만드는 작업을 최적화했습니다 (BobTheBuidler, PR [19611](https://github.com/python/mypy/pull/19611))
- 정확히 dict인 인스턴스에 대한 딕셔너리 항목 설정을 추가했습니다 (BobTheBuidler, PR [19657](https://github.com/python/mypy/pull/19657))
- 불변 타입을 순회할 때 길이를 캐시합니다 (BobTheBuidler, PR [19656](https://github.com/python/mypy/pull/19656))
- 제너레이터 클래스의 속성과 관련된 이름 충돌을 수정했습니다 (Piotr Sawicki, PR [19535](https://github.com/python/mypy/pull/19535))
- 정적 독스트링이 있는 힙 타입 객체에서 발생하던 세그멘테이션 오류를 수정했습니다 (Brian Schubert, PR [19636](https://github.com/python/mypy/pull/19636))
- 추가 최적화를 위해 NewType을 기반 타입으로 풉니다 (BobTheBuidler, PR [19497](https://github.com/python/mypy/pull/19497))
- 분리 컴파일에서만 내보내기 테이블을 생성합니다 (Jukka Lehtosalo, PR [19521](https://github.com/python/mypy/pull/19521))
- 내장 타입에 대한 `isinstance`의 속도를 높였습니다 (Piotr Sawicki, PR [19435](https://github.com/python/mypy/pull/19435))
- 일부 시퀀스 인덱싱에 네이티브 정수를 사용합니다 (Jukka Lehtosalo, PR [19426](https://github.com/python/mypy/pull/19426))
- `isinstance(obj, list)`의 속도를 높였습니다 (Piotr Sawicki, PR [19416](https://github.com/python/mypy/pull/19416))
- 예약된 메서드 이름에 대해 오류를 보고합니다 (Piotr Sawicki, PR [19407](https://github.com/python/mypy/pull/19407))
- 문자열 동등성 비교의 속도를 높였습니다 (Jukka Lehtosalo, PR [19402](https://github.com/python/mypy/pull/19402))
- 정의되지 않은 이름에 대해 `NameError`를 발생시킵니다 (Piotr Sawicki, PR [19395](https://github.com/python/mypy/pull/19395))
- 중첩 함수에 타입별 프리 리스트를 사용합니다 (Jukka Lehtosalo, PR [19390](https://github.com/python/mypy/pull/19390))
- 튜플 요소의 비교를 단순화했습니다 (Piotr Sawicki, PR [19396](https://github.com/python/mypy/pull/19396))
- 컴파일된 함수의 인트로스펙션 시그니처를 생성합니다 (Brian Schubert, PR [19307](https://github.com/python/mypy/pull/19307))
- 정의되지 않은 속성 검사의 특수한 경우를 수정했습니다 (Jukka Lehtosalo, PR [19378](https://github.com/python/mypy/pull/19378))
- 길이가 다른 튜플의 비교를 수정했습니다 (Piotr Sawicki, PR [19372](https://github.com/python/mypy/pull/19372))
- `list.clear`의 속도를 높였습니다 (Jahongir Qurbonov, PR [19344](https://github.com/python/mypy/pull/19344))
- `weakref.proxy`의 속도를 높였습니다 (BobTheBuidler, PR [19217](https://github.com/python/mypy/pull/19217))
- `weakref.ref`의 속도를 높였습니다 (BobTheBuidler, PR [19099](https://github.com/python/mypy/pull/19099))
- `str.count`의 속도를 높였습니다 (BobTheBuidler, PR [19264](https://github.com/python/mypy/pull/19264))

### Stubtest 개선

- PEP 800 마이그레이션을 쉽게 하기 위해 임시 `--ignore-disjoint-bases` 플래그를 추가했습니다 (Joren Hammudoglu, PR [19740](https://github.com/python/mypy/pull/19740))
- `@disjoint_base`의 중복 사용을 표시합니다 (Jelle Zijlstra, PR [19715](https://github.com/python/mypy/pull/19715))
- C 확장 클래스의 `__init__` 시그니처를 개선했습니다 (Stephen Morton, PR [18259](https://github.com/python/mypy/pull/18259))
- 위치 전용 매개변수가 섞여 있는 오버로드를 처리합니다 (Stephen Morton, PR [18287](https://github.com/python/mypy/pull/18287))
- 오류 메시지에서 “argument”가 아닌 “parameter”를 사용합니다 (PrinceNaroliya, PR [19707](https://github.com/python/mypy/pull/19707))
- `__slots__`가 final임을 암시하면 `@disjoint_base`를 요구하지 않습니다 (Jelle Zijlstra, PR [19701](https://github.com/python/mypy/pull/19701))
- `@type_check_only` 타입의 별칭이 런타임에 존재하는 것을 허용합니다 (Brian Schubert, PR [19568](https://github.com/python/mypy/pull/19568))
- stubtest에서 타입 객체를 더 자세히 검사합니다 (Stephen Morton, PR [18251](https://github.com/python/mypy/pull/18251))
- UTF8이 아닌 터미널에서 stubtest 실행을 지원합니다 (Stanislav Terliakov, PR [19085](https://github.com/python/mypy/pull/19085))

### 문서 업데이트

- IDE 통합 목록에 idlemypyextension을 추가했습니다 (CoolCat467, PR [18615](https://github.com/python/mypy/pull/18615))
- API에서는 `Any`보다 `object`가 나은 경우가 많다는 점을 문서화했습니다 (wyattscarpenter, PR [19103](https://github.com/python/mypy/pull/19103))
- `--strict`로 활성화되는 플래그의 자세한 목록을 포함했습니다 (wyattscarpenter, PR [19062](https://github.com/python/mypy/pull/19062))
- “일반적인 문제” 문서를 업데이트했습니다(reveal_type/reveal_locals, orjson에 관한 참고 사항) (wyattscarpenter, PR [19059](https://github.com/python/mypy/pull/19059), [19058](https://github.com/python/mypy/pull/19058))

### 그 밖의 주요 수정과 개선

- 사용 중단된 `--new-type-inference` 플래그를 제거했습니다(새 알고리즘이 기본이 된 지 오래되었습니다) (Ivan Levkivskyi, PR [19570](https://github.com/python/mypy/pull/19570))
- 외부 컨텍스트가 추론을 잘못 이끌 때 반환 표현식의 폴백으로 빈 컨텍스트를 사용합니다 (Ivan Levkivskyi, PR [19767](https://github.com/python/mypy/pull/19767))
- 매개변수가 너무 많은 PEP 695 별칭의 타입 매개변수에 있는 전방 참조를 수정했습니다 (Brian Schubert, PR [19725](https://github.com/python/mypy/pull/19725))
- 노드의 전체 이름을 검사할 때 PEP 695 별칭을 확장하지 않습니다 (Brian Schubert, PR [19699](https://github.com/python/mypy/pull/19699))
- 좌변이 Any일 때 ‘or’ 표현식 추론에 외부 컨텍스트를 사용하지 않습니다 (Stanislav Terliakov, PR [19748](https://github.com/python/mypy/pull/19748))
- 버퍼 프로토콜 특수 메서드를 인식합니다 (Brian Schubert, PR [19581](https://github.com/python/mypy/pull/19581))
- enum 멤버의 속성 접근을 올바르게 지원합니다 (Stanislav Terliakov, PR [19422](https://github.com/python/mypy/pull/19422))
- self 타입에 대한 `__slots__` 대입을 검사합니다 (Stanislav Terliakov, PR [19332](https://github.com/python/mypy/pull/19332))
- self 인수 검사를 데코레이터 적용 뒤로 옮겼습니다 (Stanislav Terliakov, PR [19490](https://github.com/python/mypy/pull/19490))
- `__slots__`와 모듈 `__all__`에 대해 빈 리스트를 추론합니다 (Stanislav Terliakov, PR [19348](https://github.com/python/mypy/pull/19348))
- 폴백 계산에 정규화된 튜플을 사용합니다 (Stanislav Terliakov, PR [19111](https://github.com/python/mypy/pull/19111))
- 비슷한 타입을 join할 때 리터럴을 보존합니다 (Stanislav Terliakov, PR [19279](https://github.com/python/mypy/pull/19279))
- 조건부로 정의된 인접한 오버로드를 허용합니다 (Stanislav Terliakov, PR [19042](https://github.com/python/mypy/pull/19042))
- 프로퍼티 데코레이터를 더 엄격하게 검사합니다 (Stanislav Terliakov, PR [19313](https://github.com/python/mypy/pull/19313))
- 제네릭 setter가 있는 프로퍼티를 지원합니다 (Ivan Levkivskyi, PR [19298](https://github.com/python/mypy/pull/19298))
- 클래스/정적 메서드와 프로퍼티 별칭 지원을 일반화했습니다 (Ivan Levkivskyi, PR [19297](https://github.com/python/mypy/pull/19297))
- 타입 좁히기 후 사용자 정의 프로퍼티를 다시 넓힙니다 (Ivan Levkivskyi, PR [19296](https://github.com/python/mypy/pull/19296))
- 런타임 포함 관계를 검사할 때 타입 객체를 소거하지 않습니다 (Shantanu, PR [19320](https://github.com/python/mypy/pull/19320))
- 튜플 타입으로 만든 제약에 튜플 폴백을 포함합니다 (Stanislav Terliakov, PR [19100](https://github.com/python/mypy/pull/19100))
- 이전 방식의 유니언에 대한 isinstance 지원을 어느 정도 개선했습니다 (Shantanu, PR [19714](https://github.com/python/mypy/pull/19714))
- 유니언 안의 타입 승격을 개선했습니다 (Christoph Tyralla, PR [19245](https://github.com/python/mypy/pull/19245))
- 값이 존재할 수 없는 타입을 모든 속성이 있는 것으로 취급합니다 (Ivan Levkivskyi, PR [19300](https://github.com/python/mypy/pull/19300))
- 메타클래스 충돌 검사를 개선했습니다 (Robsdedude, PR [17682](https://github.com/python/mypy/pull/17682))
- 메타클래스 결정 알고리즘을 수정했습니다 (Robsdedude, PR [17713](https://github.com/python/mypy/pull/17713))
- PEP 702 @deprecated: “결합된” 오버로드를 처리합니다 (Christoph Tyralla, PR [19626](https://github.com/python/mypy/pull/19626))
- PEP 702 @deprecated: 스냅샷 설명에 오버로드를 포함합니다 (Christoph Tyralla, PR [19613](https://github.com/python/mypy/pull/19613))
- `__OP__` / `__rOP__` 호환성을 검사할 때 오버로드 구현을 무시합니다 (Stanislav Terliakov, PR [18502](https://github.com/python/mypy/pull/18502))
- 값이 줄임표인 Enum 멤버의 폴백으로 `_value_`를 지원합니다 (Stanislav Terliakov, PR [19352](https://github.com/python/mypy/pull/19352))
- TypedDict 겹침 메시지에서 인수를 정렬합니다 (Marc Mueller, PR [19666](https://github.com/python/mypy/pull/19666))
- 람다의 암시적 반환 처리를 수정했습니다 (Stanislav Terliakov, PR [19642](https://github.com/python/mypy/pull/19642))
- 값이 존재할 수 없는 타입의 동작을 개선했습니다 (Stanislav Terliakov, PR [19648](https://github.com/python/mypy/pull/19648))
- `*args`와 `**kwargs`가 모두 일치할 때의 오버로드 진단을 수정했습니다 (Shantanu, PR [19614](https://github.com/python/mypy/pull/19614))
- `*args`/`**kwargs`에 대한 오버로드 진단을 추가로 수정했습니다 (Shantanu, PR [19619](https://github.com/python/mypy/pull/19619))
- “Cannot infer type argument”에 타입 변수 이름을 표시합니다 (Brian Schubert, PR [19290](https://github.com/python/mypy/pull/19290))
- 지원하지 않는 템플릿 문자열(PEP 750)에서 깔끔하게 실패합니다 (Brian Schubert, PR [19700](https://github.com/python/mypy/pull/19700))
- Python 3.14의 컬러 argparse 도움말을 되돌렸습니다 (Marc Mueller, PR [19721](https://github.com/python/mypy/pull/19721))
- 최신 typeshed에 맞추어 stubinfo를 업데이트했습니다 (Shantanu, PR [19771](https://github.com/python/mypy/pull/19771))
- 모양이 같지만 호환되지 않는 TypedDict가 있을 때의 dict 대입을 수정했습니다 (Stanislav Terliakov, PR [19592](https://github.com/python/mypy/pull/19592))
- Any의 하위 클래스에 대한 생성자 타입을 수정했습니다 (Ivan Levkivskyi, PR [19295](https://github.com/python/mypy/pull/19295))
- 일부 경우에 TypeGuard/TypeIs가 잊히던 문제를 수정했습니다 (Brian Schubert, PR [19325](https://github.com/python/mypy/pull/19325))
- 제네릭의 유니언에 대한 TypeIs의 부정 타입 좁히기를 수정했습니다 (Brian Schubert, PR [18193](https://github.com/python/mypy/pull/18193))
- dmypy suggest: 타입이 모듈 이름과 일치할 때 잘못된 시그니처를 제안하던 문제를 수정했습니다 (Brian Schubert, PR [18937](https://github.com/python/mypy/pull/18937))
- dmypy suggest: `__new__`와의 상호작용을 수정했습니다 (Stanislav Terliakov, PR [18966](https://github.com/python/mypy/pull/18966))
- dmypy suggest: 데코레이터를 풀 때 Callable / 호출 가능한 프로토콜을 지원합니다 (Anthony Sottile, PR [19072](https://github.com/python/mypy/pull/19072))
- 중첩된 제네릭 클래스에서 타입 변수를 다시 선언할 때 오류가 누락되던 문제를 수정했습니다 (Brian Schubert, PR [18883](https://github.com/python/mypy/pull/18883))
- 오버로드된 타입 객체의 소거를 수정했습니다 (Shantanu, PR [19338](https://github.com/python/mypy/pull/19338))
- 임시 객체에 대한 호출이 있는 TypeGuard를 수정했습니다 (Saul Shanabrook, PR [19577](https://github.com/python/mypy/pull/19577))

### Typeshed 업데이트

표준 라이브러리 typeshed 스텁 변경 사항의 전체 목록은 [git log](https://github.com/python/typeshed/commits/main?after=2480d7e7c74493a024eaf254c5d2c6f452c80ee2+0&branch=main&path=stdlib)를 참고하세요.

### Mypy 1.18.2

- 재귀 별칭에서 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [19845](https://github.com/python/mypy/pull/19845))
- 런타임이 `object.__init__`일 때의 stubtest 오류에 추가 안내를 넣었습니다 (Stephen Morton, PR [19733](https://github.com/python/mypy/pull/19733))
- mypyc에서 f-string 표현식의 None 값 처리를 수정했습니다 (BobTheBuidler, PR [19846](https://github.com/python/mypy/pull/19846))

### 감사의 말

이번 릴리스에 기여한 모든 mypy 기여자에게 감사드립니다.

- Ali Hamdan
- Anthony Sottile
- BobTheBuidler
- Brian Schubert
- Chainfire
- Charlie Denton
- Christoph Tyralla
- CoolCat467
- Daniel Hnyk
- Emily
- Emma Smith
- Ethan Sarp
- Ivan Levkivskyi
- Jahongir Qurbonov
- Jelle Zijlstra
- Joren Hammudoglu
- Jukka Lehtosalo
- Marc Mueller
- Omer Hadari
- Piotr Sawicki
- PrinceNaroliya
- Randolf Scholz
- Robsdedude
- Saul Shanabrook
- Shantanu
- Stanislav Terliakov
- Stephen Morton
- wyattscarpenter

mypy 개발을 지원해 준 제 고용주 Dropbox에도 감사드립니다.

## Mypy 1.17

방금 mypy 1.17을 Python Package Index([PyPI](https://pypi.org/project/mypy/))에 업로드했습니다. Mypy는 Python용 정적 타입 검사기입니다. 이 릴리스에는 새로운 기능과 버그 수정이 포함되어 있습니다. 다음과 같이 설치할 수 있습니다.

```text
python3 -m pip install -U mypy
```

이번 릴리스의 전체 문서는 [Read the Docs](http://mypy.readthedocs.io)에서 읽을 수 있습니다.

### match의 완전성을 선택적으로 검사

이제 mypy는 `assert_never(...)`를 사용하지 않아도 match 문이 완전하게 매칭하지 않으면 선택적으로 오류를 낼 수 있습니다. 활성화하려면 `--enable-error-code exhaustive-match`를 사용하세요.

예:

```python
# mypy: enable-error-code=exhaustive-match

import enum

class Color(enum.Enum):
    RED = 1
    BLUE = 2

def show_color(val: Color) -> None:
    # error: Unhandled case for values of type "Literal[Color.BLUE]"
    match val:
        case Color.RED:
            print("red")
```

기여: Donal Burns (PR [19144](https://github.com/python/mypy/pull/19144))

### 속성 해석 추가 개선

이 릴리스에는 속성의 타입과 종류를 해석하는 방식에 대한 추가 개선이 포함되어 있습니다. 이를 통해 많은 버그가 수정되고 전반적으로 일관성이 향상됩니다.

- 프로토콜/클래스 변수/디스크립터가 얽힌 예외적인 경우를 처리합니다 (Ivan Levkivskyi, PR [19277](https://github.com/python/mypy/pull/19277))
- 프로토콜과 타입 객체의 상호작용에서 몇 가지 불일치를 수정했습니다 (Ivan Levkivskyi, PR [19267](https://github.com/python/mypy/pull/19267))
- 정적 속성에 대한 접근을 리팩터링하고 통합했습니다 (Ivan Levkivskyi, PR [19254](https://github.com/python/mypy/pull/19254))
- 연산자 처리의 불일치를 제거했습니다 (Ivan Levkivskyi, PR [19250](https://github.com/python/mypy/pull/19250))
- 프로토콜 하위 타입 관계를 더 일관되게 만들었습니다 (Ivan Levkivskyi, PR [18943](https://github.com/python/mypy/pull/18943))

### 비결정적 타입 검사 수정

이전 mypy 버전에서는 실행할 때마다 특정 표현식에 대해 다른 타입을 추론할 수 있었습니다(일반적으로 특정 타입을 처리하는 순서에 따라 달라졌으며, 이 순서가 비결정적이었습니다). 이 릴리스에는 이러한 문제 여러 건에 대한 수정이 포함되어 있습니다.

- 명시적 Protocol과의 join 및 타입 승격에 교환 법칙이 성립하게 하여 비결정적 타입 검사를 수정했습니다 (Shantanu, PR [18402](https://github.com/python/mypy/pull/18402))
- None join에 결합 법칙이 성립하지 않아 발생하던 비결정적 타입 검사를 수정했습니다 (Shantanu, PR [19158](https://github.com/python/mypy/pull/19158))
- join에 결합 법칙이 성립하지 않아 발생하던 비결정적 타입 검사를 수정했습니다 (Shantanu, PR [19147](https://github.com/python/mypy/pull/19147))
- `type`과 TypeVar 사이의 join에 교환 법칙이 성립하게 하여 비결정적 타입 검사를 수정했습니다 (Shantanu, PR [19149](https://github.com/python/mypy/pull/19149))

### Python 3.8 대상 지원 제거

이제 mypy에는 `--python-version 3.9` 이상이 필요합니다. Python 3.8을 대상으로 하는 지원은 이제 완전히 제거되었습니다. 3.8은 지원되지 않는 버전이므로, 그래도 3.8을 대상으로 지정하려고 하면 mypy는 지원되는 가장 오래된 버전(현재 3.9)을 기본으로 사용합니다.

이 변경은 Python 3.8이 2024년 10월에 수명 종료에 도달한 뒤 typeshed가 지원을 중단했기 때문에 필요합니다.

기여: Marc Mueller (PR [19157](https://github.com/python/mypy/pull/19157), PR [19162](https://github.com/python/mypy/pull/19162))

### Python 3.14 초기 지원

이제 mypy는 3.14에서 테스트되며, mypyc는 3.14.0b3 이상에서 작동합니다. mypyc로 컴파일한 mypy 자체의 3.14용 바이너리 휠은 3.14.0rc1이 릴리스되고 얼마 후에 제공될 예정입니다.

아직 모든 기능이 지원되는 것은 아니라는 점에 유의하세요.

기여: Marc Mueller (PR [19164](https://github.com/python/mypy/pull/19164))

### 사용 중단된 플래그: `--force-uppercase-builtins`

Mypy는 Python 3.9 이상만 지원합니다. `--force-uppercase-builtins` 플래그는 이제 불필요하므로 사용 중단되었으며 아무 동작도 하지 않습니다. 향후 버전에서 제거될 예정입니다.

기여: Marc Mueller (PR [19176](https://github.com/python/mypy/pull/19176))

### Mypyc: 제너레이터와 비동기 함수 개선

이 릴리스에는 제너레이터 및 비동기 함수와 관련된 성능 개선과 버그 수정이 모두 포함되어 있습니다(둘은 많은 구현 세부 사항을 공유합니다).

- await가 있는 async try/finally 블록에서 예외가 삼켜지던 문제를 수정했습니다 (Chainfire, PR [19353](https://github.com/python/mypy/pull/19353))
- 반환 경로가 섞여 있는 async try/finally에서 발생하던 AttributeError를 수정했습니다 (Chainfire, PR [19361](https://github.com/python/mypy/pull/19361))
- 생성된 제너레이터 헬퍼 메서드를 내부용으로 만들었습니다 (Jukka Lehtosalo, PR [19268](https://github.com/python/mypy/pull/19268))
- await가 StopIteration을 만난 뒤 코루틴을 해제합니다 (Jukka Lehtosalo, PR [19231](https://github.com/python/mypy/pull/19231))
- 제너레이터 레이블에 태그 없는 정수를 사용합니다 (Jukka Lehtosalo, PR [19218](https://github.com/python/mypy/pull/19218))
- 단순한 경우 제너레이터 클래스와 환경 클래스를 병합합니다 (Jukka Lehtosalo, PR [19207](https://github.com/python/mypy/pull/19207))

### Mypyc: 부분적이고 안전하지 않은 자유 스레딩 지원

Mypyc는 3.14의 자유 스레딩 빌드를 최소한으로 지원하며, 메모리 안전성이 상당히 부족합니다. 테스트도 가볍게만 이루어졌습니다. 버그 보고와 사용 경험 보고를 환영합니다!

주요 제한 사항 몇 가지는 다음과 같습니다.

- 자유 스레딩은 한 번에 모듈 하나만 컴파일할 때만 작동합니다.
- 다른 스레드가 객체를 변경하는 동안 같은 객체에 동시에 접근하면 세그멘테이션 오류와 메모리 손상이 발생할 수 있습니다.
- 스레드 동기화를 위한 효율적인 네이티브 기본 요소는 없지만, 일반 `threading` 모듈을 사용할 수 있습니다.
- 일부 작업은 뚜렷한 이유 없이 여러 스레드로 잘 확장되지 않습니다.

관련 PR:

- 부분적이고 안전하지 않은 자유 스레딩 지원을 활성화했습니다 (Jukka Lehtosalo, PR [19167](https://github.com/python/mypy/pull/19167))
- 자유 스레딩 빌드에서 incref/decref를 수정했습니다 (Jukka Lehtosalo, PR [19127](https://github.com/python/mypy/pull/19127))

### 그 밖의 mypyc 수정과 개선

- multi_file을 사용하는 경우 전체 모듈 이름에서 .c 파일 이름을 도출합니다 (Jukka Lehtosalo, PR [19278](https://github.com/python/mypy/pull/19278))
- 출력 파일에 사용되는 그룹 이름을 재정의할 수 있게 했습니다 (Jukka Lehtosalo, PR [19272](https://github.com/python/mypy/pull/19272))
- 내장 타입의 하위 클래스를 만들 때 네이티브가 아닌 클래스를 사용하는 것에 관한 참고 사항을 추가했습니다 (Jukka Lehtosalo, PR [19236](https://github.com/python/mypy/pull/19236))
- 생성된 일부 클래스를 암시적으로 final로 만듭니다 (Jukka Lehtosalo, PR [19235](https://github.com/python/mypy/pull/19235))
- 분리 컴파일을 사용하는 경우 모듈 접두사를 단순화하지 않습니다 (Jukka Lehtosalo, PR [19206](https://github.com/python/mypy/pull/19206))

### Stubgen 개선

- `__exit__` 메서드 시그니처에 `types` import를 추가했습니다 (Alexey Makridenko, PR [19120](https://github.com/python/mypy/pull/19120))
- 클래스와 프로퍼티의 독스트링 포함 지원을 추가했습니다 (Chad Dombrova, PR [17964](https://github.com/python/mypy/pull/17964))
- `Incomplete | None = None` 인수 어노테이션을 생성하지 않습니다 (Sebastian Rittau, PR [19097](https://github.com/python/mypy/pull/19097))
- stubgen의 별칭 출력기에서 몇 가지 구문을 더 지원합니다 (Stanislav Terliakov, PR [18888](https://github.com/python/mypy/pull/18888))

### 기타 수정과 개선

- 여러 반복 단계에서 드러난 타입을 더 견고한 방식으로 결합합니다 (Christoph Tyralla, PR [19324](https://github.com/python/mypy/pull/19324))
- finally 절에서 “반복에 의존하는” 오류와 참고 메시지의 처리를 개선했습니다 (Christoph Tyralla, PR [19270](https://github.com/python/mypy/pull/19270))
- Windows 컴퓨터에서 dmypy suggest의 경로 제한을 완화했습니다 (CoolCat467, PR [19337](https://github.com/python/mypy/pull/19337))
- dmypy가 type ignore 주석을 사용되지 않은 것으로 잘못 표시하던 문제를 수정했습니다 (Charlie Denton, PR [15043](https://github.com/python/mypy/pull/15043))
- 철자가 틀린 `exhaustive-match` 오류 코드를 수정했습니다 (johnthagen, PR [19276](https://github.com/python/mypy/pull/19276))
- 별표 표현식이 포함된 언패킹 대입에서 오류 컨텍스트가 누락되던 문제를 수정했습니다 (Brian Schubert, PR [19258](https://github.com/python/mypy/pull/19258))
- 오류 중복 제거를 수정하고 단순화했습니다 (Ivan Levkivskyi, PR [19247](https://github.com/python/mypy/pull/19247))
- 타입 별칭에서 `ClassVar`를 허용하지 않습니다 (Brian Schubert, PR [19263](https://github.com/python/mypy/pull/19263))
- mypy를 컴파일할 때 컴파일된 파일 목록을 출력하는 스크립트를 추가했습니다 (Jukka Lehtosalo, PR [19260](https://github.com/python/mypy/pull/19260))
- “None and Optional handling” 절의 도움말 메시지 URL을 수정했습니다 (Guy Wilson, PR [19252](https://github.com/python/mypy/pull/19252))
- 호환되지 않는 재정의에 관한 오류에서 import한 기반 클래스의 정규화된 전체 이름을 표시합니다 (Mikhail Golubev, PR [19115](https://github.com/python/mypy/pull/19115))
- 반복문에서 잘못된 `unreachable`, `redundant-expr`, `redundant-casts` 경고를 더 견고하고 효율적으로 방지하고, 같은 줄에 `revealed type` 참고 메시지가 여러 번 나오지 않게 했습니다 (Christoph Tyralla, PR [19118](https://github.com/python/mypy/pull/19118))
- `isinstance` 검사에서의 타입 추출을 수정했습니다 (Stanislav Terliakov, PR [19223](https://github.com/python/mypy/pull/19223))
- `functools.partial`에서 남아 있는 타입 변수를 소거합니다 (Stanislav Terliakov, PR [18954](https://github.com/python/mypy/pull/18954))
- 조건 값 추론이 전체 진리표를 인식하게 했습니다 (Stanislav Terliakov, PR [18944](https://github.com/python/mypy/pull/18944))
- 제약된 TypeVar 기본값에서 타입 별칭, `NamedTuple`, `TypedDict`를 지원합니다 (Stanislav Terliakov, PR [18884](https://github.com/python/mypy/pull/18884))
- dataclass의 `kw_only` 필드를 시그니처 끝으로 옮깁니다 (Stanislav Terliakov, PR [19018](https://github.com/python/mypy/pull/19018))
- `python_version` 옵션에 더 나은 폴백 값을 제공합니다 (Marc Mueller, PR [19162](https://github.com/python/mypy/pull/19162))
- `__eq__`가 있는 메타클래스에서 겹치지 않는 동등성 비교 오류가 잘못 나오는 것을 방지합니다 (Michael J. Sullivan, PR [19220](https://github.com/python/mypy/pull/19220))
- 타입 변수의 상한을 좁힙니다 (Ivan Levkivskyi, PR [19183](https://github.com/python/mypy/pull/19183))
- Python 3.14 분류자를 추가했습니다 (Marc Mueller, PR [19199](https://github.com/python/mypy/pull/19199))
- 구문 오류 메시지의 첫 글자를 대문자로 표기합니다 (Charulata, PR [19114](https://github.com/python/mypy/pull/19114))
- 실제 타입이 Any이면 제약을 즉시 추론합니다 (Ivan Levkivskyi, PR [19190](https://github.com/python/mypy/pull/19190))
- 조건부 추론에 대입 표현식(walrus)을 포함합니다 (Stanislav Terliakov, PR [19038](https://github.com/python/mypy/pull/19038))
- 타입을 문자열로 변환할 때 PEP 604 문법을 사용합니다 (Marc Mueller, PR [19179](https://github.com/python/mypy/pull/19179))
- 오류 메시지에서 소문자 내장 타입을 더 많이 사용합니다 (Marc Mueller, PR [19177](https://github.com/python/mypy/pull/19177))
- Stack의 올바른 메서드를 사용하도록 예제를 수정했습니다 (Łukasz Kwieciński, PR [19123](https://github.com/python/mypy/pull/19123))
- `Readonly` `NotRequired` TypedDict 항목의 `.pop`을 금지합니다 (Stanislav Terliakov, PR [19133](https://github.com/python/mypy/pull/19133))
- 유효하지 않은 exclude 정규식에 대해 스택 트레이스 대신 더 친절한 경고를 출력합니다 (wyattscarpenter, PR [19102](https://github.com/python/mypy/pull/19102))
- Windows의 dmypy 클라이언트에서 ANSI 색상 코드를 활성화했습니다 (wyattscarpenter, PR [19088](https://github.com/python/mypy/pull/19088))
- 문맥 기반 타입 변수 추론의 특수 처리를 반환 위치의 유니언으로 확장했습니다 (Stanislav Terliakov, PR [18976](https://github.com/python/mypy/pull/18976))

### Mypy 1.17.1

- 바텀이 제공되지 않은 경우 `None`을 제약 조건의 바텀으로 유지합니다 (Stanislav Terliakov, PR [19485](https://github.com/python/mypy/pull/19485))
- dmypy의 “ignored exception in `hasattr`” 문제를 수정했습니다 (Stanislav Terliakov, PR [19428](https://github.com/python/mypy/pull/19428))
- 서브클래스에서 InitVar를 메서드로 다시 정의할 때 발생하던 비정상 종료를 방지했습니다 (Stanislav Terliakov, PR [19453](https://github.com/python/mypy/pull/19453))

### 감사의 말

이번 릴리스에 기여한 모든 mypy 기여자에게 감사드립니다.

- Alexey Makridenko
- Brian Schubert
- Chad Dombrova
- Chainfire
- Charlie Denton
- Charulata
- Christoph Tyralla
- CoolCat467
- Donal Burns
- Guy Wilson
- Ivan Levkivskyi
- johnthagen
- Jukka Lehtosalo
- Łukasz Kwieciński
- Marc Mueller
- Michael J. Sullivan
- Mikhail Golubev
- Sebastian Rittau
- Shantanu
- Stanislav Terliakov
- wyattscarpenter

mypy 개발을 지원해 준 제 고용주 Dropbox에도 감사드립니다.

## Mypy 1.16

mypy 1.16을 Python Package Index([PyPI](https://pypi.org/project/mypy/))에 막 업로드했습니다. Mypy는 Python용 정적 타입 검사기입니다. 이번 릴리스에는 새로운 기능과 버그 수정이 포함되어 있습니다. 다음과 같이 설치할 수 있습니다.

```text
python3 -m pip install -U mypy
```

이번 릴리스의 전체 문서는 [Read the Docs](http://mypy.readthedocs.io)에서 읽을 수 있습니다.

### 서로 다른 프로퍼티 getter 타입과 setter 타입

이제 mypy는 프로퍼티 getter와 setter에 서로 다른 타입을 사용하는 것을 지원합니다.

```python
class A:
    _value: int

    @property
    def foo(self) -> int:
        return self._value

    @foo.setter
    def foo(self, x: str | int) -> None:
        try:
            self._value = int(x)
        except ValueError:
            raise Exception(f"'{x}' is not a valid value for 'foo'")
```

기여: Ivan Levkivskyi (PR [18510](https://github.com/python/mypy/pull/18510)).

### 유연한 변수 재정의(실험적)

이제 실험적인 `--allow-redefinition-new` 플래그를 사용하면 어노테이션이 없는 변수를 다른 타입으로 자유롭게 다시 정의할 수 있습니다. `--local-partial-types`도 활성화해야 합니다. 이제 변수에 서로 다른 타입이 할당되면 mypy가 유니언 타입을 추론합니다.

```py
# mypy: allow-redefinition-new, local-partial-types

def f(n: int, b: bool) -> int | str:
    if b:
        x = n
    else:
        x = str(n)
    # Type of 'x' is int | str here.
    return x
```

새 플래그가 없으면 mypy는 여러 할당에서 선택적 타입(`X | None`)만 추론할 수 있지만, 이제는 임의의 유니언 타입을 추론할 수 있습니다.

이제 어노테이션이 없는 변수는 코드 위치에 따라 서로 다른 타입을 가질 수도 있습니다.

```py
# mypy: allow-redefinition-new, local-partial-types
...

if cond():
    for x in range(n):
        # Type of 'x' is 'int' here
        ...
else:
    for x in ['a', 'b']:
        # Type of 'x' is 'str' here
        ...
```

mypy 2.0에서 `--local-partial-types`와 함께 이 플래그를 기본으로 켤 계획입니다. 이 기능은 아직 실험적이고 알려진 문제가 있으며, 동작 방식이 앞으로 바뀔 수도 있습니다. 새 동작으로 전환할 때 타입 어노테이션을 갱신하거나 추가해야 할 수 있지만, 예상치 못한 문제를 만나면 GitHub 이슈를 만들어 주세요.

기여: Jukka Lehtosalo (PR [18727](https://github.com/python/mypy/pull/18727), PR [19153](https://github.com/python/mypy/pull/19153)).

### 정밀하지 않은 타입에 대한 더 엄격한 타입 검사

이제 mypy는 `Any` 타입을 사용하거나 함수 어노테이션이 빠진 코드에서 추가적인 오류를 탐지할 수 있습니다.

`dict[str, Any]` 타입의 객체에 `dict.get(x, None)`을 호출하면 이제 선택적 타입이 됩니다(과거에는 `Any`였습니다).

```python
def f(d: dict[str, Any]) -> int:
    # Error: Return value has type "Any | None" but expected "int"
    return d.get("x", None)
```

`Any` 타입이 있을 때 할당을 사용한 타입 좁히기가 더 정밀한 타입을 만들 수 있습니다.

```python
def foo(): ...

def bar(n: int) -> None:
    x = foo()
    # Type of 'x' is 'Any' here
    if n > 5:
        x = str(n)
        # Type of 'x' is 'str' here
```

`--check-untyped-defs`를 사용할 때, 어노테이션이 없는 재정의를 이제 슈퍼클래스 정의에 대해 더 엄격하게 검사합니다.

관련 PR:

- 바인더에서 조인 대신 유니언 타입을 사용합니다 (Ivan Levkivskyi, PR [18538](https://github.com/python/mypy/pull/18538))
- `--check-untyped-defs`가 설정되어 있으면 타입이 지정되지 않은 메서드의 슈퍼클래스 호환성을 검사합니다 (Stanislav Terliakov, PR [18970](https://github.com/python/mypy/pull/18970))

### 어트리뷰트 해석 개선

이번 릴리스에는 어트리뷰트, 메서드, 디스크립터 타입이 일관성 없이 해석되던 문제에 대한 여러 수정이 포함되어 있습니다.

- 디스크립터 처리를 통합했습니다 (Ivan Levkivskyi, PR [18831](https://github.com/python/mypy/pull/18831))
- 다중 상속 검사가 공통 의미 체계를 사용하도록 했습니다 (Ivan Levkivskyi, PR [18876](https://github.com/python/mypy/pull/18876))
- 메서드 재정의 검사가 공통 의미 체계를 사용하도록 했습니다 (Ivan Levkivskyi, PR [18870](https://github.com/python/mypy/pull/18870))
- 디스크립터 오버로드 선택을 수정했습니다 (Ivan Levkivskyi, PR [18868](https://github.com/python/mypy/pull/18868))
- `self`를 바인딩할 때 유니언 타입을 처리합니다 (Ivan Levkivskyi, PR [18867](https://github.com/python/mypy/pull/18867))
- 변수 재정의 검사가 공통 의미 체계를 사용하도록 했습니다 (Ivan Levkivskyi, PR [18847](https://github.com/python/mypy/pull/18847))
- 디스크립터 처리가 일관되게 동작하도록 했습니다 (Ivan Levkivskyi, PR [18831](https://github.com/python/mypy/pull/18831))

### 추상 오버로드의 구현을 선택 사항으로 변경

이제 스텁 밖에서도 추상 오버로드 메서드의 구현을 생략할 수 있습니다.

```py
from abc import abstractmethod
from typing import overload

class C:
    @abstractmethod
    @overload
    def foo(self, x: int) -> int: ...

    @abstractmethod
    @overload
    def foo(self, x: str) -> str: ...

    # No implementation required for "foo"
```

기여: Ivan Levkivskyi (PR [18882](https://github.com/python/mypy/pull/18882)).

### .gitignore의 모든 항목을 제외하는 옵션

이제 `--exclude-gitignore`를 사용하여 `.gitignore` 파일에 있는 모든 항목을 mypy 빌드에서 제외할 수 있습니다. 이는 `--exclude`로 경로를 제외하는 것과 비슷하게 동작합니다. 향후 mypy 릴리스에서 이를 기본으로 활성화할 수도 있습니다.

기여: Ivan Levkivskyi (PR [18696](https://github.com/python/mypy/pull/18696)).

### 사용 중단 경고를 선택적으로 비활성화

이제 [`--deprecated-calls-exclude`](https://mypy.readthedocs.io/en/stable/command_line.html#cmdoption-mypy-deprecated-calls-exclude) 옵션을 사용하여 [`warnings.deprecated`](https://docs.python.org/3/library/warnings.html#warnings.deprecated)에서 생성되는 경고를 선택적으로 비활성화할 수 있습니다.

```python
# mypy --enable-error-code deprecated
#      --deprecated-calls-exclude=foo.A
import foo

foo.A().func()  # OK, the deprecated warning is ignored
```

```python
# file foo.py

from typing_extensions import deprecated

class A:
    @deprecated("Use A.func2 instead")
    def func(self): pass

    ...
```

기여: Marc Mueller (PR [18641](https://github.com/python/mypy/pull/18641))

### Mypyc에서 네이티브/비네이티브 클래스 어노테이션

이제 mypyc로 컴파일할 때 클래스를 비네이티브 클래스로 선언할 수 있습니다. 확장 클래스이며 불변 구조를 갖는 네이티브 클래스와 달리, 비네이티브 클래스는 런타임에 일반 Python 클래스이고 완전히 동적입니다. 예:

```python
from mypy_extensions import mypyc_attr

@mypyc_attr(native_class=False)
class NonNativeClass:
    ...

o = NonNativeClass()

# Ok, even if attribute "foo" not declared in class body
setattr(o, "foo", 1)
```

컴파일된 모듈에서 클래스는 기본적으로 네이티브이지만, 특정 기능(예: 대부분의 메타클래스)을 사용하는 클래스는 암묵적으로 비네이티브입니다.

클래스를 명시적으로 네이티브로 선언할 수도 있습니다. 이 경우 mypyc는 클래스를 네이티브 클래스로 컴파일할 수 없으면 비네이티브 클래스로 대체하지 않고 오류를 냅니다.

```python
from mypy_extensions import mypyc_attr
from foo import MyMeta

# Error: Unsupported metaclass for a native class
@mypyc_attr(native_class=True)
class C(metaclass=MyMeta):
    ...
```

네이티브 클래스는 비네이티브 클래스보다 훨씬 효율적이므로, 특정 클래스가 항상 네이티브 클래스로 컴파일되도록 보장하고 싶을 수 있습니다.

기여: Valentin Stanciu (PR [18802](https://github.com/python/mypy/pull/18802)).

### Mypyc 수정과 개선

- 네이티브 클래스와 비네이티브 클래스의 문서를 개선했습니다 (Jukka Lehtosalo, PR [19154](https://github.com/python/mypy/pull/19154))
- Python 3.13 디버그 빌드를 사용할 때의 컴파일을 수정했습니다 (Valentin Stanciu, PR [19045](https://github.com/python/mypy/pull/19045))
- 클래스가 네이티브 클래스가 될 수 없는 이유를 표시합니다 (Valentin Stanciu, PR [19016](https://github.com/python/mypy/pull/19016))
- 임시 값이 살아 있는 동안의 await/yield를 지원합니다 (Michael J. Sullivan, PR [16305](https://github.com/python/mypy/pull/16305))
- 오류 값이 겹치는 값의 스필 처리를 수정했습니다 (Jukka Lehtosalo, PR [18961](https://github.com/python/mypy/pull/18961))
- async def에서 스필된 레지스터의 참조 카운트를 수정했습니다 (Jukka Lehtosalo, PR [18957](https://github.com/python/mypy/pull/18957))
- `sorted`에 대한 기본 최적화를 추가했습니다 (Marc Mueller, PR [18902](https://github.com/python/mypy/pull/18902))
- 타입 어노테이션에서 클래스 객체에 접근하는 동작을 수정했습니다 (Advait Dixit, PR [18874](https://github.com/python/mypy/pull/18874))
- `list.__imul__`과 `tuple.__mul__` 을 최적화했습니다 (Marc Mueller, PR [18887](https://github.com/python/mypy/pull/18887))
- `list.__add__`, `list.__iadd__`, `tuple.__add__`를 최적화했습니다 (Marc Mueller, PR [18845](https://github.com/python/mypy/pull/18845))
- 프리미티브 `list.copy()`를 추가하고 구현했습니다 (exertustfm, PR [18771](https://github.com/python/mypy/pull/18771))
- `builtins.repr`을 최적화했습니다 (Marc Mueller, PR [18844](https://github.com/python/mypy/pull/18844))
- dict를 상한으로 하는 TypeVar와 ParamSpec.kwargs의 keys/values/items 순회를 지원합니다 (Stanislav Terliakov, PR [18789](https://github.com/python/mypy/pull/18789))
- `str.strip()` 등을 위한 효율적인 프리미티브를 추가했습니다 (Advait Dixit, PR [18742](https://github.com/python/mypy/pull/18742))
- `strip()` 등이 최적화된다는 점을 문서화했습니다 (Jukka Lehtosalo, PR [18793](https://github.com/python/mypy/pull/18793))
- enum 타입 별칭에서 발생하던 mypyc 비정상 종료를 수정했습니다 (Valentin Stanciu, PR [18725](https://github.com/python/mypy/pull/18725))
- `str.find`와 `str.rfind`를 최적화했습니다 (Marc Mueller, PR [18709](https://github.com/python/mypy/pull/18709))
- `str.__contains__`를 최적화했습니다 (Marc Mueller, PR [18705](https://github.com/python/mypy/pull/18705))
- 튜플 언패킹에서 steal/unborrow의 순서를 수정했습니다 (Ivan Levkivskyi, PR [18732](https://github.com/python/mypy/pull/18732))
- `str.partition`과 `str.rpartition`을 최적화했습니다 (Marc Mueller, PR [18702](https://github.com/python/mypy/pull/18702))
- 튜플 인자를 받는 `str.startswith`와 `str.endswith`를 최적화했습니다 (Marc Mueller, PR [18678](https://github.com/python/mypy/pull/18678))
- 튜플 인자를 받는 `str.startswith`와 `str.endswith`를 개선했습니다 (Marc Mueller, PR [18703](https://github.com/python/mypy/pull/18703))
- `pythoncapi_compat`: Py_NULL이 이미 정의되어 있으면 정의하지 않습니다 (Michael R. Crusoe, PR [18699](https://github.com/python/mypy/pull/18699))
- `str.splitlines`를 최적화했습니다 (Marc Mueller, PR [18677](https://github.com/python/mypy/pull/18677))
- `dict.setdefault`를 최적화된 것으로 표시했습니다 (Marc Mueller, PR [18685](https://github.com/python/mypy/pull/18685))
- `__del__` 메서드를 지원합니다 (Advait Dixit, PR [18519](https://github.com/python/mypy/pull/18519))
- `str.rsplit`을 최적화했습니다 (Marc Mueller, PR [18673](https://github.com/python/mypy/pull/18673))
- `str.removeprefix`와 `str.removesuffix`를 최적화했습니다 (Marc Mueller, PR [18672](https://github.com/python/mypy/pull/18672))
- `__match_args__`에서 리터럴 타입을 인식합니다 (Stanislav Terliakov, PR [18636](https://github.com/python/mypy/pull/18636))
- 전방 참조를 사용하는 어트리뷰트 어노테이션이 있는 비확장 클래스를 수정했습니다 (Valentin Stanciu, PR [18577](https://github.com/python/mypy/pull/18577))
- 문서에서 `list[t]` 같은 소문자 제네릭 타입을 사용합니다 (Jukka Lehtosalo, PR [18576](https://github.com/python/mypy/pull/18576))
- `frozenset` 지원을 개선했습니다 (Marc Mueller, PR [18571](https://github.com/python/mypy/pull/18571))
- cp313-win용 휠 빌드를 수정했습니다 (Marc Mueller, PR [18560](https://github.com/python/mypy/pull/18560))
- 불멸성(Python 3.12에서 도입)이 참조 카운팅 성능에 미치는 영향을 줄였습니다 (Jukka Lehtosalo, PR [18459](https://github.com/python/mypy/pull/18459))
- 3.14에 맞게 math 오류 메시지를 업데이트했습니다 (Marc Mueller, PR [18534](https://github.com/python/mypy/pull/18534))
- 3.14에 맞게 math 오류 메시지를 업데이트했습니다 (2) (Marc Mueller, PR [18949](https://github.com/python/mypy/pull/18949))
- 사용 중단된 `_PyLong_new`를 `PyLongWriter` API로 교체했습니다 (Marc Mueller, PR [18532](https://github.com/python/mypy/pull/18532))

### 비정상 종료 수정

- dmypy 업데이트 중 도달 가능한 그래프 노드를 순회할 때 모듈의 상위 모듈도 순회합니다 (Stanislav Terliakov, PR [18906](https://github.com/python/mypy/pull/18906))
- 인자 없는 타입 적용에 언패킹이 여러 개 있을 때 발생하던 비정상 종료를 수정했습니다 (Stanislav Terliakov, PR [18857](https://github.com/python/mypy/pull/18857))
- enum/TypedDict 호출이 클래스 어트리뷰트로 저장될 때 발생하던 비정상 종료를 방지했습니다 (Stanislav Terliakov, PR [18861](https://github.com/python/mypy/pull/18861))
- 인자 없는 타입 적용에 언패킹이 여러 개 있을 때 발생하던 비정상 종료를 수정했습니다 (Stanislav Terliakov, PR [18857](https://github.com/python/mypy/pull/18857))
- 비정규 콜러블에 대한 타입 추론에서 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [18858](https://github.com/python/mypy/pull/18858))
- 설정 가능한 프로퍼티의 getter에 데코레이터가 있을 때 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [18787](https://github.com/python/mypy/pull/18787))
- `*args`와 접미부가 있는 콜러블을 Any와 비교할 때 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [18781](https://github.com/python/mypy/pull/18781))
- 지연된 슈퍼타입과 setter 재정의에서 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [18649](https://github.com/python/mypy/pull/18649))
- 재귀 별칭을 잘못 탐지하여 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [18625](https://github.com/python/mypy/pull/18625))
- 비정상 종료하는 대신 `NamedTuple`과 `dataclass`가 호환되지 않는다고 보고합니다 (Christoph Tyralla, PR [18633](https://github.com/python/mypy/pull/18633))
- mypy 데몬의 비정상 종료를 수정했습니다 (Valentin Stanciu, PR [19087](https://github.com/python/mypy/pull/19087))

### 성능 개선

다음은 mypy에만 해당하는 항목입니다. Mypyc 관련 성능 개선은 다른 곳에서 다룹니다.

- 단순한 경우의 `self` 바인딩 속도를 높였습니다 (Ivan Levkivskyi, PR [19024](https://github.com/python/mypy/pull/19024))
- 제약 조건 해결기를 소폭 최적화했습니다 (Aaron Gokaslan, PR [18688](https://github.com/python/mypy/pull/18688))

### 문서 업데이트

- `--strict`의 문서를 개선했습니다 (lenayoung8, PR [18903](https://github.com/python/mypy/pull/18903))
- `from __future__ import annotations`에 관한 참고 사항을 제거했습니다 (Ageev Maxim, PR [18915](https://github.com/python/mypy/pull/18915))
- 타입 좁히기에 관한 문서를 개선했습니다 (Tim Hoffmann, PR [18767](https://github.com/python/mypy/pull/18767))
- 메타클래스 사용 예제를 수정했습니다 (Georg, PR [18686](https://github.com/python/mypy/pull/18686))
- `extra_checks` 플래그에 관한 문서를 업데이트했습니다 (Ivan Levkivskyi, PR [18537](https://github.com/python/mypy/pull/18537))

### Stubgen 개선

- `TypeAlias` 처리를 수정했습니다 (Alexey Makridenko, PR [18960](https://github.com/python/mypy/pull/18960))
- C 확장 모듈에서 `arg=None`을 처리합니다 (Anthony Sottile, PR [18768](https://github.com/python/mypy/pull/18768))
- 파이프 유니언을 허용하도록 유효한 타입 탐지를 수정했습니다 (Chad Dombrova, PR [18726](https://github.com/python/mypy/pull/18726))
- 스텁 파일에 간단한 데코레이터를 포함합니다 (Marc Mueller, PR [18489](https://github.com/python/mypy/pull/18489))
- stubdoc에서 위치 전용 인자와 키워드 전용 인자를 지원합니다 (Paul Ganssle, PR [18762](https://github.com/python/mypy/pull/18762))
- 모듈 이름을 알아낼 수 없으면 `Incomplete`로 대체합니다 (Stanislav Terliakov, PR [19084](https://github.com/python/mypy/pull/19084))

### Stubtest 개선

- stubtest가 `__slotnames__`를 무시하도록 했습니다 (Nick Pope, PR [19077](https://github.com/python/mypy/pull/19077))
- 3.14에서의 stubtest 테스트를 수정했습니다 (Jelle Zijlstra, PR [19074](https://github.com/python/mypy/pull/19074))
- stubtest에서 `strict_bytes`를 지원합니다 (Joren Hammudoglu, PR [19002](https://github.com/python/mypy/pull/19002))
- override를 이해합니다 (Shantanu, PR [18815](https://github.com/python/mypy/pull/18815))
- 던더 이름을 가진 런타임 인자를 더 잘 검사합니다 (Shantanu, PR [18756](https://github.com/python/mypy/pull/18756))
- object에서 상속된 setattr과 delattr을 무시합니다 (Stephen Morton, PR [18325](https://github.com/python/mypy/pull/18325))

### 기타 수정과 개선

- `--strict`에 `--strict-bytes`를 추가했습니다 (wyattscarpenter, PR [19049](https://github.com/python/mypy/pull/19049))
- Final 변수가 절대 다시 정의되지 않는다는 점을 인정합니다 (Stanislav Terliakov, PR [19083](https://github.com/python/mypy/pull/19083))
- `django-stubs`에 필요한 `@django.cached_property`에 대한 특별 지원을 추가했습니다 (sobolevn, PR [18959](https://github.com/python/mypy/pull/18959))
- 바인더로 타입을 `Never`로 좁히지 않습니다 (Ivan Levkivskyi, PR [18972](https://github.com/python/mypy/pull/18972))
- 지역 전방 참조가 전역 전방 참조보다 우선하도록 했습니다 (Ivan Levkivskyi, PR [19000](https://github.com/python/mypy/pull/19000))
- 증분 모드에서 유효하지 않게 될 수 있는 모듈 조회 결과를 캐시하지 않습니다 (Stanislav Terliakov, PR [19044](https://github.com/python/mypy/pull/19044))
- 모호한 “any of” 제약 조건에서 메타 변수만 고려합니다 (Stanislav Terliakov, PR [18986](https://github.com/python/mypy/pull/18986))
- final 클래스에서, 그리고 `__init__`이 final일 때 `__init__`에 접근하는 것을 허용합니다 (Stanislav Terliakov, PR [19035](https://github.com/python/mypy/pull/19035))
- 가변 인자를 위치 전용으로 취급합니다 (A5rocks, PR [19022](https://github.com/python/mypy/pull/19022))
- Python 3.14에서 argparse 도움말의 색상 출력을 활성화했습니다 (Marc Mueller, PR [19021](https://github.com/python/mypy/pull/19021))
- Python 3.14용 argparse를 수정했습니다 (Marc Mueller, PR [19020](https://github.com/python/mypy/pull/19020))
- 이제 `dmypy suggest`가 contextmanager 기반 데코레이터를 거쳐 제안할 수 있습니다 (Anthony Sottile, PR [18948](https://github.com/python/mypy/pull/18948))
- 동일한 `__<magic_method>__` 훅에서 `__r<magic_methods>__`가 사용되던 문제를 수정했습니다 (Arnav Jain, PR [18995](https://github.com/python/mypy/pull/18995))
- 번들로 제공되는 `.pyi`보다 `-stubs` 패키지의 `.pyi`를 우선합니다 (Joren Hammudoglu, PR [19001](https://github.com/python/mypy/pull/19001))
- `type[T]`에 대한 서브타입 검사 사례가 빠져 있던 문제를 수정했습니다 (Stanislav Terliakov, PR [18975](https://github.com/python/mypy/pull/18975))
- 중복된 캐스트 탐지를 수정했습니다 (Anthony Sottile, PR [18588](https://github.com/python/mypy/pull/18588))
- 일부 구문 분석 오류를 비차단 오류로 바꾸었습니다 (Shantanu, PR [18941](https://github.com/python/mypy/pull/18941))
- 타입 인자(PEP 696)가 섞여 있는 PEP 695 타입 별칭을 수정했습니다 (Marc Mueller, PR [18919](https://github.com/python/mypy/pull/18919))
- mypy 데몬에서 더 깊은 재귀를 허용하고 오류 보고를 개선했습니다 (Carter Dodd, PR [17707](https://github.com/python/mypy/pull/17707))
- frozen/non-frozen 데이터클래스 상속에서 뒤바뀐 오류를 수정했습니다 (Nazrawi Demeke, PR [18918](https://github.com/python/mypy/pull/18918))
- 네임스페이스 패키지의 증분 문제를 수정했습니다 (Shantanu, PR [18907](https://github.com/python/mypy/pull/18907))
- enum과 겹치는 유니언을 좁힐 때 관련 없는 멤버를 제외합니다 (Stanislav Terliakov, PR [18897](https://github.com/python/mypy/pull/18897))
- 서브타이핑을 검사할 때 리터럴을 축약하기 전에 유니언을 평탄화합니다 (Stanislav Terliakov, PR [18898](https://github.com/python/mypy/pull/18898))
- `kw_only` 데이터클래스 필드를 `__match_args__`에 추가하지 않습니다 (sobolevn, PR [18892](https://github.com/python/mypy/pull/18892))
- 타입이 일치하지 않는 긴 튜플을 반환할 때의 오류 메시지를 수정했습니다 (Thomas Mattone, PR [18881](https://github.com/python/mypy/pull/18881))
- `TypedDict`(구식) 별칭을 일반 `TypedDict`로 취급합니다 (Stanislav Terliakov, PR [18852](https://github.com/python/mypy/pull/18852))
- 오류 코드가 비활성화되어 있을 때 사용되지 않는 `type: ignore` 주석에 대해 경고합니다 (Brian Schubert, PR [18849](https://github.com/python/mypy/pull/18849))
- 호출 위치에서 중복된 `ParamSpec.{args,kwargs}`를 거부합니다 (Stanislav Terliakov, PR [18854](https://github.com/python/mypy/pull/18854))
- enum 멤버 탐지를 더 일관되게 했습니다 (sobolevn, PR [18675](https://github.com/python/mypy/pull/18675))
- `**kwargs` 매핑 서브타입에 직접적인 타입 매개변수가 없을 수 있음을 인정합니다 (Stanislav Terliakov, PR [18850](https://github.com/python/mypy/pull/18850))
- `pkg_resources`에 대해 `types-setuptools`를 제안하지 않습니다 (Shantanu, PR [18840](https://github.com/python/mypy/pull/18840))
- typeshed에 속하지 않는 스텁 패키지로 `scipy`에 대해 `scipy-stubs`를 제안합니다 (Joren Hammudoglu, PR [18832](https://github.com/python/mypy/pull/18832))
- match 문에서 태그된 유니언을 좁힙니다 (Gene Parmesan Thomas, PR [18791](https://github.com/python/mypy/pull/18791))
- 설정 가능한 프로퍼티 타입을 일관되게 저장합니다 (Ivan Levkivskyi, PR [18774](https://github.com/python/mypy/pull/18774))
- 함수를 벗어날 때 무조건 지연을 해제하지 않습니다 (Ivan Levkivskyi, PR [18674](https://github.com/python/mypy/pull/18674))
- semanal에서 서브클래스 메서드보다 슈퍼클래스 메서드를 먼저 처리합니다 (Ivan Levkivskyi, PR [18723](https://github.com/python/mypy/pull/18723))
- 최상위 함수만 지연합니다 (Ivan Levkivskyi, PR [18718](https://github.com/python/mypy/pull/18718))
- 타입 검사 패스를 하나 더 추가했습니다 (Ivan Levkivskyi, PR [18717](https://github.com/python/mypy/pull/18717))
- enum에서 `member`와 `nonmember`를 올바르게 고려합니다 (sobolevn, PR [18559](https://github.com/python/mypy/pull/18559))
- 인스턴스와 튜플 간 서브타이핑의 예외적인 경우를 수정했습니다 (Ivan Levkivskyi, PR [18664](https://github.com/python/mypy/pull/18664))
- 가변 길이 제네릭에서 Any/object 처리를 개선했습니다 (Ivan Levkivskyi, PR [18643](https://github.com/python/mypy/pull/18643))
- 클래스 매치 패턴에서 네임드 튜플 처리를 수정했습니다 (Ivan Levkivskyi, PR [18663](https://github.com/python/mypy/pull/18663))
- 사용자 설정 파일에 관한 회귀를 수정했습니다 (Shantanu, PR [18656](https://github.com/python/mypy/pull/18656))
- GNU/Hurd에서의 dmypy 소켓 문제를 수정했습니다 (Mattias Ellert, PR [18630](https://github.com/python/mypy/pull/18630))
- for 루프 본문의 인덱스 변수가 항상 설정된다고 가정하지 않습니다 (Jukka Lehtosalo, PR [18631](https://github.com/python/mypy/pull/18631))
- 가변 길이 제네릭의 겹침 검사를 수정했습니다 (Ivan Levkivskyi, PR [18638](https://github.com/python/mypy/pull/18638))
- 오버로드된 콜러블 프로토콜의 `functools.partial` 지원을 개선했습니다 (Shantanu, PR [18639](https://github.com/python/mypy/pull/18639))
- `except*` 절에서 람다를 허용합니다 (Stanislav Terliakov, PR [18620](https://github.com/python/mypy/pull/18620))
- `pyproject.toml`의 많은 여러 줄 문자열 옵션에서 후행 쉼표를 수정했습니다 (sobolevn, PR [18624](https://github.com/python/mypy/pull/18624))
- `mypy.ini`와 `setup.ini`의 `files` 설정에서 후행 쉼표를 허용합니다 (sobolevn, PR [18621](https://github.com/python/mypy/pull/18621))
- `Final` 어트리뷰트가 있는 `@dataclass(frozen=True)`의 “not callable” 문제를 수정했습니다 (sobolevn, PR [18572](https://github.com/python/mypy/pull/18572))
- 멤버 접근을 검사할 때 빠져 있던 TypedDict 특수 처리를 추가했습니다 (Stanislav Terliakov, PR [18604](https://github.com/python/mypy/pull/18604))
- 무공변성 참고 메시지에서 소문자 `list`와 `dict`를 사용합니다 (Jukka Lehtosalo, PR [18594](https://github.com/python/mypy/pull/18594))
- 클래스와 인스턴스가 프로토콜과 매칭될 때의 추론을 수정했습니다 (Ivan Levkivskyi, PR [18587](https://github.com/python/mypy/pull/18587))
- `builtins.Any` 지원을 제거했습니다 (Marc Mueller, PR [18578](https://github.com/python/mypy/pull/18578))
- NamedTuple을 고려하도록 튜플의 겹침 검사를 업데이트했습니다 (A5rocks, PR [18564](https://github.com/python/mypy/pull/18564))
- 일반 오버로드 메서드에서의 `@deprecated`(PEP 702)를 수정했습니다 (Christoph Tyralla, PR [18477](https://github.com/python/mypy/pull/18477))
- `type-arg` 오류에 끝 열/줄을 전달하기 시작했습니다 (A5rocks, PR [18533](https://github.com/python/mypy/pull/18533))
- `type(x) is Foo` 검사 처리를 개선했습니다 (Stanislav Terliakov, PR [18486](https://github.com/python/mypy/pull/18486))
- exit-return 오류 메시지에서 `typing.Literal`을 제안합니다 (Marc Mueller, PR [18541](https://github.com/python/mypy/pull/18541))
- except/else/finally에서 다시 정의하는 것을 허용합니다 (Stanislav Terliakov, PR [18515](https://github.com/python/mypy/pull/18515))
- 인라인 설정으로 Python 버전을 설정하는 것을 금지합니다 (Shantanu, PR [18497](https://github.com/python/mypy/pull/18497))
- 튜플 곱셈 플러그인의 타입 추론을 개선했습니다 (Shantanu, PR [18521](https://github.com/python/mypy/pull/18521))
- 타입이 잘못된 `yield from`에 빠져 있던 줄 번호를 추가했습니다 (Stanislav Terliakov, PR [18518](https://github.com/python/mypy/pull/18518))
- 오류 메시지에서 반환 타입이 호환되는 콜러블을 표시할 때 인자 이름에 대한 힌트를 제공합니다 (Stanislav Terliakov, PR [18495](https://github.com/python/mypy/pull/18495))
- 인스턴스의 임시 교집합에 더 나은 이름을 붙이고 호환성을 개선했습니다 (Christoph Tyralla, PR [18506](https://github.com/python/mypy/pull/18506))

### 감사의 말

이번 릴리스에 기여한 모든 mypy 기여자에게 감사드립니다.

- A5rocks
- Aaron Gokaslan
- Advait Dixit
- Ageev Maxim
- Alexey Makridenko
- Ali Hamdan
- Anthony Sottile
- Arnav Jain
- Brian Schubert
- bzoracler
- Carter Dodd
- Chad Dombrova
- Christoph Tyralla
- Dimitri Papadopoulos Orfanos
- Emma Smith
- exertustfm
- Gene Parmesan Thomas
- Georg
- Ivan Levkivskyi
- Jared Hance
- Jelle Zijlstra
- Joren Hammudoglu
- lenayoung8
- Marc Mueller
- Mattias Ellert
- Michael J. Sullivan
- Michael R. Crusoe
- Nazrawi Demeke
- Nick Pope
- Paul Ganssle
- Shantanu
- sobolevn
- Stanislav Terliakov
- Stephen Morton
- Thomas Mattone
- Tim Hoffmann
- Tim Ruffing
- Valentin Stanciu
- Wesley Collin Wright
- wyattscarpenter

mypy 개발을 지원해 준 제 고용주 Dropbox에도 감사드립니다.

## Mypy 1.15

mypy 1.15를 Python Package Index([PyPI](https://pypi.org/project/mypy/))에 막 업로드했습니다. Mypy는 Python용 정적 타입 검사기입니다. 이번 릴리스에는 새로운 기능, 성능 개선, 버그 수정이 포함되어 있습니다. 다음과 같이 설치할 수 있습니다.

```text
python3 -m pip install -U mypy
```

이번 릴리스의 전체 문서는 [Read the Docs](http://mypy.readthedocs.io)에서 읽을 수 있습니다.

### 성능 개선

Mypy가 일부 사용 사례에서 최대 40% 빨라졌습니다. 이 개선은 주로 가비지 컬렉터의 성능을 조정한 결과입니다. 또한 이번 릴리스에는 대규모 프로젝트에 효과가 있을 수 있는 여러 미세 최적화가 포함되어 있습니다.

기여: Jukka Lehtosalo

- PR [18306](https://github.com/python/mypy/pull/18306)
- PR [18302](https://github.com/python/mypy/pull/18302)
- PR [18298](https://github.com/python/mypy/pull/18298)
- PR [18299](https://github.com/python/mypy/pull/18299)

### ARM Linux용 Mypyc 가속 Mypy 휠

최고의 성능을 위해 mypyc를 사용하여 mypy를 C 확장 모듈로 컴파일할 수 있습니다. 이렇게 하면 mypy가 순수 Python으로 인터프리트될 때보다 3~5배 빨라집니다. 이제 `manylinux_aarch64`용 mypyc 가속 mypy 휠을 빌드하여 PyPI에 업로드하므로, ARM 플랫폼의 Linux 사용자도 이 속도 향상을 쉽게 누릴 수 있습니다. 최신 mypy를 `pip install`하기만 하면 됩니다.

기여: Christian Bundy, Marc Mueller (PR [mypy_mypyc-wheels#76](https://github.com/mypyc/mypy_mypyc-wheels/pull/76), PR [mypy_mypyc-wheels#89](https://github.com/mypyc/mypy_mypyc-wheels/pull/89)).

### `--strict-bytes`

기본적으로 mypy는 역사적인 이유로 `bytearray`와 `memoryview` 값을 `bytes` 타입에 할당할 수 있는 것으로 취급합니다. 이 동작을 비활성화하려면 `--strict-bytes` 플래그를 사용하세요. [PEP 688](https://peps.python.org/pep-0688)은 이 특수 처리를 제거하도록 명시했습니다. 이 플래그는 **mypy 2.0**에서 기본으로 활성화될 예정입니다.

기여: Ali Hamdan (PR [18263](https://github.com/python/mypy/pull/18263)), Shantanu Jain (PR [13952](https://github.com/python/mypy/pull/13952)).

### 루프에서의 도달 가능성 분석과 부분 타입 처리 개선

이 변경으로 mypy가 루프 내 제어 흐름을 더 잘 모델링하게 되어, 이전에는 무시되던 여러 문제를 탐지합니다. 경우에 따라 이 변경 때문에 명시적인 변수 어노테이션을 추가해야 할 수도 있습니다.

기여: Christoph Tyralla (PR [18180](https://github.com/python/mypy/pull/18180), PR [18433](https://github.com/python/mypy/pull/18433)).

(부분 타입에 관해 말하자면, **mypy 2.0**에서 `--local-partial-types`를 기본으로 활성화할 계획임을 기억해 주세요.)

### 설정 파일 탐색 개선

이제 mypy는 설정 파일을 찾기 위해 (저장소 루트나 파일 시스템 루트에 이를 때까지) 파일 시스템을 거슬러 올라갑니다. 자세한 내용은 [mypy 설정 파일 문서](https://mypy.readthedocs.io/en/stable/config_file.html)를 참고하세요.

기여: Mikhail Shiryaev, Shantanu Jain (PR [16965](https://github.com/python/mypy/pull/16965), PR [18482](https://github.com/python/mypy/pull/18482))

### 데코레이터와 슬라이스 표현식의 줄 번호 개선

이제 mypy는 데코레이터와 슬라이스 표현식에 더 정확한 줄 번호를 사용합니다. 경우에 따라 `# type: ignore` 주석의 위치를 바꿔야 할 수도 있습니다.

기여: Shantanu Jain (PR [18392](https://github.com/python/mypy/pull/18392), PR [18397](https://github.com/python/mypy/pull/18397)).

### Python 3.8 지원 중단

Mypy는 지원이 종료된 Python 3.8에서의 실행을 더 이상 지원하지 않습니다. Python 3.9 이상에서 mypy를 실행할 때는 `--python-version 3.8` 인자를 사용하여 Python 3.8을 지원해야 하는 코드를 여전히 타입 검사할 수 있습니다. 이에 대한 지원은 2025년 상반기에 중단될 예정입니다!

기여: Marc Mueller (PR [17492](https://github.com/python/mypy/pull/17492)).

### Mypyc 개선

- `@attr.s(slots=True)`를 사용하는 클래스의 `__init__`을 수정했습니다 (Advait Dixit, PR [18447](https://github.com/python/mypy/pull/18447))
- 중첩 클래스에 대해 비정상 종료하는 대신 오류를 보고합니다 (Valentin Stanciu, PR [18460](https://github.com/python/mypy/pull/18460))
- 데이터클래스의 `InitVar`를 수정했습니다 (Advait Dixit, PR [18319](https://github.com/python/mypy/pull/18319))
- 휠에서 불필요한 mypyc 파일을 제거했습니다 (Marc Mueller, PR [18416](https://github.com/python/mypy/pull/18416))
- 상대 임포트 관련 문제를 수정했습니다 (Advait Dixit, PR [18286](https://github.com/python/mypy/pull/18286))
- 일부 리스트 항목 가져오기 연산을 위한 더 빠른 프리미티브를 추가했습니다 (Jukka Lehtosalo, PR [18136](https://github.com/python/mypy/pull/18136))
- `NamedTuple` 객체의 순회를 수정했습니다 (Advait Dixit, PR [18254](https://github.com/python/mypy/pull/18254))
- mypyc 패키지에 `py.typed`를 표시했습니다 (bzoracler, PR [18253](https://github.com/python/mypy/pull/18253))
- `Enum` 클래스를 확인할 때의 리스트 인덱스를 수정했습니다 (Advait Dixit, PR [18426](https://github.com/python/mypy/pull/18426))

### Stubgen 개선

- 데이터클래스 init 시그니처를 개선했습니다 (Marc Mueller, PR [18430](https://github.com/python/mypy/pull/18430))
- `dataclass_transform` 데코레이터를 보존합니다 (Marc Mueller, PR [18418](https://github.com/python/mypy/pull/18418))
- 3.11 이상에서의 `UnpackType`을 수정했습니다 (Marc Mueller, PR [18421](https://github.com/python/mypy/pull/18421))
- `self` 어노테이션을 개선했습니다 (Marc Mueller, PR [18420](https://github.com/python/mypy/pull/18420))
- verbose가 지정되면 stubgen `walk_packages`에서 `InspectError` 트레이스백을 출력합니다 (Gareth, PR [18224](https://github.com/python/mypy/pull/18224))

### Stubtest 개선

- numpy 배열 기본값에서 발생하던 비정상 종료를 수정했습니다 (Ali Hamdan, PR [18353](https://github.com/python/mypy/pull/18353))
- 메타클래스 어트리뷰트와 클래스 어트리뷰트를 구별합니다 (Stephen Morton, PR [18314](https://github.com/python/mypy/pull/18314))

### 비정상 종료 수정

- PEP695 타입 별칭에서 고정 길이 튜플을 `Unpack`할 때 발생하던 비정상 종료를 방지했습니다 (Stanislav Terliakov, PR [18451](https://github.com/python/mypy/pull/18451))
- `--cache-fine-grained --cache-dir=/dev/null`에서 발생하던 비정상 종료를 수정했습니다 (Shantanu, PR [18457](https://github.com/python/mypy/pull/18457))
- `match` 분기가 기존 콜러블의 이름을 사용할 때 발생하던 비정상 종료를 방지했습니다 (Stanislav Terliakov, PR [18449](https://github.com/python/mypy/pull/18449))
- stdout에 쓸 때 발생하는 인코딩 오류를 적절히 처리합니다 (Brian Schubert, PR [18292](https://github.com/python/mypy/pull/18292))
- 타입 변수 상한이 해석되지 않은 제네릭 NamedTuple에서 발생하던 비정상 종료를 방지했습니다 (Stanislav Terliakov, PR [18585](https://github.com/python/mypy/pull/18585))

### 문서 업데이트

- 문서에 인라인 탭을 추가했습니다 (Marc Mueller, PR [18262](https://github.com/python/mypy/pull/18262))
- `TYPE_CHECKING`이라는 이름이면 무엇이든 작동한다는 점을 문서화했습니다 (Shantanu, PR [18443](https://github.com/python/mypy/pull/18443))
- 가능한 곳에서 3.8을 언급하지 않도록 문서를 업데이트했습니다 (sobolevn, PR [18455](https://github.com/python/mypy/pull/18455))
- exclude 문서에서 `ignore_errors`를 언급합니다 (Shantanu, PR [18412](https://github.com/python/mypy/pull/18412))
- 자주 발생하는 문제에 `Self` 오용을 추가했습니다 (Shantanu, PR [18261](https://github.com/python/mypy/pull/18261))

### 그 밖의 주요 수정과 개선

- 삼항 표현식의 리터럴 문맥을 수정했습니다 (Ivan Levkivskyi, PR [18545](https://github.com/python/mypy/pull/18545))
- `dataclass.__replace__`의 LSP 위반을 무시합니다 (Marc Mueller, PR [18464](https://github.com/python/mypy/pull/18464))
- 다중 상속을 검사할 때 `self`를 정의 중인 클래스에 바인딩합니다 (Stanislav Terliakov, PR [18465](https://github.com/python/mypy/pull/18465))
- 다중 상속에서의 어트리뷰트 타입 해석을 수정했습니다 (Stanislav Terliakov, PR [18415](https://github.com/python/mypy/pull/18415))
- GitHub Actions의 보안을 개선했습니다 (sobolevn, PR [18413](https://github.com/python/mypy/pull/18413))
- 타입 변수 제약 조건을 풀 때 `type[Union[...]]`을 풀어서 처리합니다 (Stanislav Terliakov, PR [18266](https://github.com/python/mypy/pull/18266))
- match/case에서 `Any`가 시퀀스 패턴과 매칭되도록 허용합니다 (Stanislav Terliakov, PR [18448](https://github.com/python/mypy/pull/18448))
- 제네릭 어트리뷰트를 프로퍼티로 재정의할 때 부모 제네릭 매핑을 수정했습니다 (Stanislav Terliakov, PR [18441](https://github.com/python/mypy/pull/18441))
- 명시적 `Any`를 위한 전용 오류 코드를 추가했습니다 (Shantanu, PR [18398](https://github.com/python/mypy/pull/18398))
- 유효하지 않은 `ParamSpec` 위치를 거부합니다 (Stanislav Terliakov, PR [18278](https://github.com/python/mypy/pull/18278))
- typeshed에서 제거된 스텁을 더 이상 제안하지 않습니다 (Shantanu, PR [18373](https://github.com/python/mypy/pull/18373))
- `--local-partial-types`를 반전할 수 있도록 했습니다 (Shantanu, PR [18377](https://github.com/python/mypy/pull/18377))
- Python 3.13 이후에서 `Final`과 `ClassVar`를 사용할 수 있도록 했습니다 (정승원, PR [18358](https://github.com/python/mypy/pull/18358))
- typeshed의 최신 스텁을 포함하도록 제안을 업데이트했습니다 (Shantanu, PR [18366](https://github.com/python/mypy/pull/18366))
- `--install-types`가 실패 세부 정보를 가리던 문제를 수정했습니다 (wyattscarpenter, PR [17485](https://github.com/python/mypy/pull/17485))
- 프로토콜에 대해 검사할 때 승격을 거부합니다 (Christoph Tyralla, PR [18360](https://github.com/python/mypy/pull/18360))
- 진단 메시지에서 타입 객체 인자를 지우지 않습니다 (Shantanu, PR [18352](https://github.com/python/mypy/pull/18352))
- `dmypy status` 출력에서 상태를 명확히 했습니다 (Kcornw, PR [18331](https://github.com/python/mypy/pull/18331))
- PEP 613 명시적 별칭을 사용할 때 인자 없는 제네릭 별칭을 금지합니다 (Brian Schubert, PR [18173](https://github.com/python/mypy/pull/18173))
- 조건부 표현식에서 도달할 수 없는 분기의 오류를 억제합니다 (Brian Schubert, PR [18295](https://github.com/python/mypy/pull/18295))
- `TypedDict`와 `NamedTuple`에서 `ClassVar`와 `Final`을 허용하지 않습니다 (sobolevn, PR [18281](https://github.com/python/mypy/pull/18281))
- `TypeAliasType`에 제공된 타입이 부족하거나 너무 많으면 오류를 보고합니다 (bzoracler, PR [18308](https://github.com/python/mypy/pull/18308))
- `TypedDict` 플러그인 오류에 더 정밀한 문맥을 사용합니다 (Brian Schubert, PR [18293](https://github.com/python/mypy/pull/18293))
- 유효하지 않은 타입 인자 오류에 더 정밀한 문맥을 사용합니다 (Brian Schubert, PR [18290](https://github.com/python/mypy/pull/18290))
- `type[]`에 `Literal` 타입이 포함되는 것을 허용하지 않습니다 (sobolevn, PR [18276](https://github.com/python/mypy/pull/18276))
- `--strict-bytes`에서 bytearray/bytes 비교를 허용합니다 (Jukka Lehtosalo, PR [18255](https://github.com/python/mypy/pull/18255))

### 감사의 말

이번 릴리스에 기여한 모든 mypy 기여자에게 감사드립니다.

- Advait Dixit
- Ali Hamdan
- Brian Schubert
- bzoracler
- Cameron Matsui
- Christoph Tyralla
- Gareth
- Ivan Levkivskyi
- Jukka Lehtosalo
- Kcornw
- Marc Mueller
- Mikhail f. Shiryaev
- Shantanu
- sobolevn
- Stanislav Terliakov
- Stephen Morton
- Valentin Stanciu
- Viktor Szépe
- wyattscarpenter
- 정승원

mypy 개발을 지원해 준 제 고용주 Dropbox에도 감사드립니다.

## Mypy 1.14

mypy 1.14를 Python Package Index([PyPI](https://pypi.org/project/mypy/))에 막 업로드했습니다. Mypy는 Python용 정적 타입 검사기입니다. 이번 릴리스에는 새로운 기능과 버그 수정이 포함되어 있습니다. 다음과 같이 설치할 수 있습니다.

```text
python3 -m pip install -U mypy
```

이번 릴리스의 전체 문서는 [Read the Docs](http://mypy.readthedocs.io)에서 읽을 수 있습니다.

### Enum 멤버십 의미 체계 변경

업데이트된 [enum 타이핑 명세](https://typing.readthedocs.io/en/latest/spec/enums.html#defining-members)에 따라, enum 멤버에는 어노테이션을 달지 않아야 합니다.

```python
class Pet(Enum):
    CAT = 1  # Member attribute
    DOG = 2  # Member attribute

    # New error: Enum members must be left unannotated
    WOLF: int = 3

    species: str  # Considered a non-member attribute
```

특히 이 명세 변경은 타입 스텁(`.pyi` 파일)에서 문제를 일으킬 수 있습니다. 역사적으로 값을 비워 두는 것이 일반적이었기 때문입니다.

```python
# In a type stub (.pyi file)

class Pet(Enum):
    # Change in semantics: previously considered members,
    # now non-member attributes
    CAT: int
    DOG: int

    # Mypy will now issue a warning if it detects this
    # situation in type stubs:
    # > Detected enum "Pet" in a type stub with zero
    # > members. There is a chance this is due to a recent
    # > change in the semantics of enum membership. If so,
    # > use `member = value` to mark an enum member,
    # > instead of `member: type`

class Pet(Enum):
    # As per the specification, you should now do one of
    # the following:
    DOG = 1  # Member attribute with value 1 and known type
    WOLF = cast(int, ...)  # Member attribute with unknown
                           # value but known type
    LION = ...  # Member attribute with unknown value and
                # # unknown type
```

기여: Terence Honles (PR [17207](https://github.com/python/mypy/pull/17207)), Shantanu Jain (PR [18068](https://github.com/python/mypy/pull/18068)).

### @deprecated 데코레이터 지원(PEP 702)

이제 mypy는 코드가 `from mod import depr` 문으로 사용 중단된 기능을 명시적으로 임포트하거나, 다른 방식으로 임포트했거나 로컬에서 정의한 사용 중단된 기능을 사용할 때 오류나 참고 메시지를 낼 수 있습니다. [PEP 702](https://peps.python.org/pep-0702)에 명시된 대로 `warnings.deprecated`로 데코레이트된 기능은 사용 중단된 것으로 간주합니다.

mypy 명령줄에서 `--enable-error-code=deprecated`를 사용하거나 mypy 설정 파일에서 `enable_error_code = deprecated`를 사용하여 이 오류 코드를 활성화할 수 있습니다. 이러한 오류를 모두 참고 메시지로 바꾸려면 명령줄 플래그 `--report-deprecated-as-note`나 설정 파일 옵션 `report_deprecated_as_note=True`를 사용하세요.

사용 중단 오류는 향후 mypy 버전에서 기본으로 활성화될 예정입니다.

기여: Christoph Tyralla.

변경 사항 목록:

- PEP 702(`@deprecated`)에 대한 기본 지원을 추가했습니다 (Christoph Tyralla, PR [17476](https://github.com/python/mypy/pull/17476))
- `@deprecated`가 있는 디스크립터를 지원합니다 (Christoph Tyralla, PR [18090](https://github.com/python/mypy/pull/18090))
- “deprecated” 참고 메시지를 기본적으로 비활성화된 오류로 바꾸었습니다 (Valentin Stanciu, PR [18192](https://github.com/python/mypy/pull/18192))
- `@deprecated`에서 가능한 모든 타입 위치를 고려합니다 (Christoph Tyralla, PR [17926](https://github.com/python/mypy/pull/17926))
- `@deprecated`에서 할당문의 명시적 타입 어노테이션 처리를 개선했습니다 (Christoph Tyralla, PR [17899](https://github.com/python/mypy/pull/17899))

### 타입이 지정되지 않은 모듈을 선택적으로 분석

Mypy는 일반적으로 스텁이나 py.typed 마커 파일이 없으면 서드파티 모듈(예: pip로 설치한 모듈)의 임포트를 분석하지 않습니다. 이제 mypy가 이러한 임포트를 분석하도록 강제하려면 `--follow-untyped-imports` 플래그를 사용하거나 설정 파일 옵션 `follow_untyped_imports`를 True로 설정하면 됩니다. 이 옵션은 mypy 설정 파일의 전역 섹션에서 설정하거나 모듈별로 개별 설정할 수 있습니다.

기여: Jannick Kremer.

변경 사항 목록:

- 타입이 지정되지 않은 모듈의 타입 검사를 허용하는 플래그를 구현했습니다 (Jannick Kremer, PR [17712](https://github.com/python/mypy/pull/17712))
- `--follow-untyped-imports`에 대해 경고합니다 (Shantanu, PR [18249](https://github.com/python/mypy/pull/18249))

### 새로운 방식의 타입 변수 기본값 지원(PEP 696)

이제 mypy는 Python 3.13에서 도입된, PEP 696에 설명된 새 문법을 사용하는 타입 변수 기본값을 지원합니다. 예:

```python
@dataclass
class Box[T = int]:  # Set default for "T"
    value: T | None = None

reveal_type(Box())                      # type is Box[int], since it's the default
reveal_type(Box(value="Hello World!"))  # type is Box[str]
```

기여: Marc Mueller (PR [17985](https://github.com/python/mypy/pull/17985)).

### for 루프 인덱스 변수의 타입 좁히기 개선

이제 mypy는 `TypedDict` 조회를 지원하기 위해 for 루프 인덱스 변수의 리터럴 타입을 보존합니다. 예:

```python
from typing import TypedDict

class X(TypedDict):
    hourly: int
    daily: int

def func(x: X) -> int:
    s = 0
    for var in ("hourly", "daily"):
        # "Union[Literal['hourly']?, Literal['daily']?]"
        reveal_type(var)

        # x[var] no longer triggers a literal-required error
        s += x[var]
    return s
```

기여: Marc Mueller (PR [18014](https://github.com/python/mypy/pull/18014)).

### Mypyc 개선

- 최적화된 bytes 연산과 추가 str 연산을 문서화했습니다 (Jukka Lehtosalo, PR [18242](https://github.com/python/mypy/pull/18242))
- `ord()`를 위한 프리미티브와 특수화를 추가했습니다 (Jukka Lehtosalo, PR [18240](https://github.com/python/mypy/pull/18240))
- 자주 사용되는 인코딩에 대한 특수화로 `str.encode`를 최적화했습니다 (Valentin Stanciu, PR [18232](https://github.com/python/mypy/pull/18232))
- staticmethod와 classmethod가 일반 연산으로 대체되는 동작을 수정했습니다 (Advait Dixit, PR [18228](https://github.com/python/mypy/pull/18228))
- 문자열 리터럴에서 유니코드 서로게이트를 지원합니다 (Jukka Lehtosalo, PR [18209](https://github.com/python/mypy/pull/18209))
- `builtins.enumerate`를 사용하는 for 루프의 인덱스 변수를 수정했습니다 (Advait Dixit, PR [18202](https://github.com/python/mypy/pull/18202))
- enum 클래스 확인을 수정했습니다 (Advait Dixit, PR [18178](https://github.com/python/mypy/pull/18178))
- 임포트된 모듈에서 타입을 불러오는 동작을 수정했습니다 (Advait Dixit, PR [18158](https://github.com/python/mypy/pull/18158))
- 클래스 본문에서 final 어트리뷰트의 초기화 식을 수정했습니다 (Jared Hance, PR [18031](https://github.com/python/mypy/pull/18031))
- 전체 이름이 비슷한 모듈의 이름 생성을 수정했습니다 (aatle, PR [18001](https://github.com/python/mypy/pull/18001))
- `__init__.py`의 상대 임포트를 수정했습니다 (Shantanu, PR [17979](https://github.com/python/mypy/pull/17979))
- 던더 메서드를 최적화했습니다 (jairov4, PR [17934](https://github.com/python/mypy/pull/17934))
- 사용 중단된 `_PyDict_GetItemStringWithError`를 교체했습니다 (Marc Mueller, PR [17930](https://github.com/python/mypy/pull/17930))
- cp313-win용 휠 빌드를 수정했습니다 (Marc Mueller, PR [17941](https://github.com/python/mypy/pull/17941))
- 내장된 구현 대신 공개 PyGen_GetCode를 사용합니다 (Marc Mueller, PR [17931](https://github.com/python/mypy/pull/17931))
- final 클래스에 대한 호출을 최적화했습니다 (jairov4, PR [17886](https://github.com/python/mypy/pull/17886))
- 클래스 본문에서 줄임표(`...`) 표현식을 지원합니다 (Newbyte, PR [17923](https://github.com/python/mypy/pull/17923))
- `pythoncapi_compat.h`를 동기화했습니다 (Marc Mueller, PR [17929](https://github.com/python/mypy/pull/17929))
- 빠른 mypyc 테스트를 실행하기 위한 `runtests.py mypyc-fast`를 추가했습니다 (Jukka Lehtosalo, PR [17906](https://github.com/python/mypy/pull/17906))

### Stubgen 개선

- mypy가 생성한 심볼을 포함하지 않습니다 (Ali Hamdan, PR [18137](https://github.com/python/mypy/pull/18137))
- 중첩 클래스의 `FunctionContext.fullname`을 수정했습니다 (Chad Dombrova, PR [17963](https://github.com/python/mypy/pull/17963))
- flagfile 지원을 추가했습니다 (Ruslan Sayfutdinov, PR [18061](https://github.com/python/mypy/pull/18061))
- PEP 695와 PEP 696 문법 지원을 추가했습니다 (Ali Hamdan, PR [18054](https://github.com/python/mypy/pull/18054))

### Stubtest 개선

- stubtest에서 `--show-traceback`과 `--pdb`를 사용할 수 있도록 했습니다 (Stephen Morton, PR [18037](https://github.com/python/mypy/pull/18037))
- 스텁에 `__all__`이 존재하는지 확인합니다 (Sebastian Rittau, PR [18005](https://github.com/python/mypy/pull/18005))
- 사람들에게 이중 밑줄을 사용하라고 더 이상 안내하지 않습니다 (Jelle Zijlstra, PR [17897](https://github.com/python/mypy/pull/17897))

### 문서 업데이트

- 설정 파일 문서를 업데이트했습니다 (sobolevn, PR [18103](https://github.com/python/mypy/pull/18103))
- Windows용 기여자 문서를 개선했습니다 (ag-tafe, PR [18097](https://github.com/python/mypy/pull/18097))
- 문서에서 `--disallow-any-generics` 플래그에 관한 참고 사항을 바로잡았습니다 (Abel Sen, PR [18055](https://github.com/python/mypy/pull/18055))
- `--follow-imports=skip`에 대한 주의를 강화했습니다 (Shantanu, PR [18048](https://github.com/python/mypy/pull/18048))
- 문서의 페이지 편집 버튼 링크를 수정했습니다 (Kanishk Pachauri, PR [17933](https://github.com/python/mypy/pull/17933))

### 그 밖의 주요 수정과 개선

- enum 멤버가 타입 객체를 값으로 가질 수 있도록 했습니다 (Jukka Lehtosalo, PR [19160](https://github.com/python/mypy/pull/19160))
- 타입이 호환되지 않는 인자에 대해 `Protocol`의 `__call__`을 표시합니다 (MechanicalConstruct, PR [18214](https://github.com/python/mypy/pull/18214))
- `strict_optional`에서 조인과 미트를 대칭으로 만들었습니다 (MechanicalConstruct, PR [18227](https://github.com/python/mypy/pull/18227))
- 제약이 있는 TypeVar를 사용하는 함수 정의를 검사할 때 블록의 도달 불가능성을 보존합니다 (Brian Schubert, PR [18217](https://github.com/python/mypy/pull/18217))
- 데이터클래스의 합성된 `__replace__` 메서드에 init이 아닌 필드를 포함하지 않습니다 (Victorien, PR [18221](https://github.com/python/mypy/pull/18221))
- 타입 변수로 매개변수화된 `TypeVar` 제약을 금지합니다 (Brian Schubert, PR [18186](https://github.com/python/mypy/pull/18186))
- 유효하지 않은 varargs와 varkwargs에 대해 항상 오류를 보고합니다 (Shantanu, PR [18207](https://github.com/python/mypy/pull/18207))
- 기본 strict_optional 상태를 True로 설정했습니다 (Shantanu, PR [18198](https://github.com/python/mypy/pull/18198))
- 타입 별칭에서 타입 변수 기본값 None을 보존합니다 (Sukhorosov Aleksey, PR [18197](https://github.com/python/mypy/pull/18197))
- `except*` 블록에서 continue/break/return의 잘못된 사용에 대한 검사를 추가했습니다 (coldwolverine, PR [18132](https://github.com/python/mypy/pull/18132))
- 도달 가능성 분석에서 단독 TypeVar가 None과 겹치지 않는다고 간주하지 않습니다 (Stanislav Terliakov, PR [18138](https://github.com/python/mypy/pull/18138))
- `types.DynamicClassAttribute`를 프로퍼티와 유사한 것으로 특수 처리합니다 (Stephen Morton, PR [18150](https://github.com/python/mypy/pull/18150))
- 타입 별칭에서 단독 `ParamSpec`을 금지합니다 (Brian Schubert, PR [18174](https://github.com/python/mypy/pull/18174))
- long_description 메타데이터를 pyproject.toml로 옮겼습니다 (Marc Mueller, PR [18172](https://github.com/python/mypy/pull/18172))
- `==` 기반의 Optional 좁히기를 지원합니다 (Christoph Tyralla, PR [18163](https://github.com/python/mypy/pull/18163))
- TypedDict에서 Required 항목을 NotRequired ReadOnly 항목에 할당하는 것을 허용합니다 (Brian Schubert, PR [18164](https://github.com/python/mypy/pull/18164))
- TypedDict 안에서 Annotated와 TypedDict 특수 형식의 중첩을 허용합니다 (Brian Schubert, PR [18165](https://github.com/python/mypy/pull/18165))
- 슬라이스 표현식의 제네릭 타입 인자를 추론합니다 (Brian Schubert, PR [18160](https://github.com/python/mypy/pull/18160))
- 상한이 있는 타입 변수에 대한 match 시퀀스 패턴 검사를 수정했습니다 (Brian Schubert, PR [18091](https://github.com/python/mypy/pull/18091))
- Enum 타입과 리터럴의 잘못된 참/거짓 판정을 수정했습니다 (David Salvisberg, PR [17337](https://github.com/python/mypy/pull/17337))
- 정적 프로젝트 메타데이터를 pyproject.toml로 옮겼습니다 (Marc Mueller, PR [18146](https://github.com/python/mypy/pull/18146))
- 정수가 64비트 범위를 초과하면 표준 라이브러리 json으로 대체합니다 (q0w, PR [18148](https://github.com/python/mypy/pull/18148))
- ‘or’ 패턴의 구조적 매칭 완전성을 수정했습니다 (yihong, PR [18119](https://github.com/python/mypy/pull/18119))
- 내장 서브타입과 관련된 클래스 패턴에서 위치 매개변수의 타입 추론을 수정했습니다 (Brian Schubert, PR [18141](https://github.com/python/mypy/pull/18141))
- 인자 노드에 줄 번호가 없을 때 `[override]` 오류에 줄 번호가 표시되지 않던 문제를 수정했습니다 (Brian Schubert, PR [18122](https://github.com/python/mypy/pull/18122))
- 일부 dmypy 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [18098](https://github.com/python/mypy/pull/18098))
- 인스턴스 타입과 오버로드 간의 서브타이핑을 수정했습니다 (Shantanu, PR [18102](https://github.com/python/mypy/pull/18102))
- new_semantic_analyzer 설정을 정리했습니다 (Shantanu, PR [18071](https://github.com/python/mypy/pull/18071))
- 스텁에서 멤버가 없는 enum에 대해 경고를 냅니다 (Shantanu, PR [18068](https://github.com/python/mypy/pull/18068))
- enum 어트리뷰트가 멤버가 아닌 문제를 수정했습니다 (Terence Honles, PR [17207](https://github.com/python/mypy/pull/17207))
- 튜플 인덱스에서 step이 0인 슬라이스 표현식을 검사할 때 발생하던 비정상 종료를 수정했습니다 (Brian Schubert, PR [18063](https://github.com/python/mypy/pull/18063))
- 콜러블을 포함한 유니언 어트리뷰트를 메서드로 재정의할 수 있도록 했습니다 (Brian Schubert, PR [18018](https://github.com/python/mypy/pull/18018))
- 어트리뷰트를 메서드로 공변적으로 재정의하면 `[mutable-override]`를 냅니다 (Brian Schubert, PR [18058](https://github.com/python/mypy/pull/18058))
- `functools.partial`에서 ParamSpec 매핑을 지원합니다 (Stanislav Terliakov, PR [17355](https://github.com/python/mypy/pull/17355))
- 승인된 스텁 무시를 수정하고 normpath를 제거했습니다 (Shantanu, PR [18045](https://github.com/python/mypy/pull/18045))
- `disallow-any-unimported` 플래그를 반전할 수 있도록 했습니다 (Séamus Ó Ceanainn, PR [18030](https://github.com/python/mypy/pull/18030))
- 모듈을 해석하기 전에 가능한 패키지 경로로 필터링합니다 (falsedrow, PR [18038](https://github.com/python/mypy/pull/18038))
- ParamSpec 타입의 겹침 검사를 수정했습니다 (Jukka Lehtosalo, PR [18040](https://github.com/python/mypy/pull/18040))
- 오버로드 해석 중 ParamSpec 시그니처를 우선하지 않습니다 (Stanislav Terliakov, PR [18033](https://github.com/python/mypy/pull/18033))
- 리터럴의 삼항 유니언을 수정했습니다 (Ivan Levkivskyi, PR [18023](https://github.com/python/mypy/pull/18023))
- 데코레이터를 사용하는 조건부 함수 정의의 호환성 검사를 수정했습니다 (Brian Schubert, PR [18020](https://github.com/python/mypy/pull/18020))
- TypeVar와 매칭할 때 TypeGuard는 Any가 아니라 bool이어야 합니다 (Evgeniy Slobodkin, PR [17145](https://github.com/python/mypy/pull/17145))
- convert-cache 도구를 수정했습니다 (Shantanu, PR [17974](https://github.com/python/mypy/pull/17974))
- mypyc에서의 제너레이터 컴프리헨션을 수정했습니다 (Shantanu, PR [17969](https://github.com/python/mypy/pull/17969))
- shadowfile을 pretty와 함께 사용할 때 발생하던 비정상 종료 문제를 수정했습니다 (Max Chang, PR [17894](https://github.com/python/mypy/pull/17894))
- 새 제네릭 문법을 사용하는 여러 중첩 클래스를 수정했습니다 (Max Chang, PR [17820](https://github.com/python/mypy/pull/17820))
- py.typed가 없는 `mypy -p package`에 대한 오류를 개선했습니다 (Joe Gordon, PR [17908](https://github.com/python/mypy/pull/17908))
- `raise NotImplemented`에 대해 오류를 냅니다 (Brian Schubert, PR [17890](https://github.com/python/mypy/pull/17890))
- AttributeContext에 `is_lvalue` 어트리뷰트를 추가했습니다 (Brian Schubert, PR [17881](https://github.com/python/mypy/pull/17881))

### 감사의 말

이번 릴리스에 기여한 모든 mypy 기여자에게 감사드립니다.

- aatle
- Abel Sen
- Advait Dixit
- ag-tafe
- Alex Waygood
- Ali Hamdan
- Brian Schubert
- Carlton Gibson
- Chad Dombrova
- Chelsea Durazo
- chiri
- Christoph Tyralla
- coldwolverine
- David Salvisberg
- Ekin Dursun
- Evgeniy Slobodkin
- falsedrow
- Gaurav Giri
- Ihor
- Ivan Levkivskyi
- jairov4
- Jannick Kremer
- Jared Hance
- Jelle Zijlstra
- jianghuyiyuan
- Joe Gordon
- John Doknjas
- Jukka Lehtosalo
- Kanishk Pachauri
- Marc Mueller
- Max Chang
- MechanicalConstruct
- Newbyte
- q0w
- Ruslan Sayfutdinov
- Sebastian Rittau
- Shantanu
- sobolevn
- Stanislav Terliakov
- Stephen Morton
- Sukhorosov Aleksey
- Séamus Ó Ceanainn
- Terence Honles
- Valentin Stanciu
- vasiliy
- Victorien
- yihong

mypy 개발을 지원해 준 제 고용주 Dropbox에도 감사드립니다.

## Mypy 1.13

mypy 1.13을 Python Package Index([PyPI](https://pypi.org/project/mypy/))에 막 업로드했습니다. Mypy는 Python용 정적 타입 검사기입니다. 다음과 같이 설치할 수 있습니다.

```text
python3 -m pip install -U mypy
```

이번 릴리스의 전체 문서는 [Read the Docs](http://mypy.readthedocs.io)에서 읽을 수 있습니다.

일반적인 릴리스와 달리 Mypy 1.13에는 1.12.1 대비 타입 검사 의미 체계의 변경이 없습니다.

### 성능 향상

Mypy 1.13에는 여러 성능 개선이 포함되어 있습니다. 사용자는 mypy가 5~20% 빨라질 것으로 기대할 수 있습니다. 검색 경로가 긴 환경(예: 편집 가능한 설치를 많이 사용하는 환경)에서는 mypy가 훨씬 더 빨라질 수 있으며, 예를 들어 이번 개선이 목표로 한 사용 사례에서는 2.2배 빨라졌습니다.

Mypy 1.13에서는 성능 향상을 위해 캐시 처리에 표준 라이브러리 `json` 대신 `orjson` 라이브러리를 사용할 수 있습니다. `faster-cache` extra를 사용하면 `orjson`이 설치되어 있도록 보장할 수 있습니다.

```text
python3 -m pip install -U mypy[faster-cache]
```

향후 mypy가 기본적으로 `orjson`에 의존할 수도 있습니다.

기여: Shantanu.

변경 사항 목록:

- 파일 처리 오류 경로의 속도를 크게 높였습니다 (Shantanu, PR [17920](https://github.com/python/mypy/pull/17920))
- modulefinder에서 빠른 경로를 더 자주 사용합니다 (Shantanu, PR [17950](https://github.com/python/mypy/pull/17950))
- mypyc가 os.path.join을 최적화하도록 했습니다 (Shantanu, PR [17949](https://github.com/python/mypy/pull/17949))
- is_sub_path를 더 빠르게 만들었습니다 (Shantanu, PR [17962](https://github.com/python/mypy/pull/17962))
- 스텁 제안 속도를 높였습니다 (Shantanu, PR [17965](https://github.com/python/mypy/pull/17965))
- 해싱에 sha1을 사용합니다 (Shantanu, PR [17953](https://github.com/python/mypy/pull/17953))
- 사용할 수 있으면 json 대신 orjson을 사용합니다 (Shantanu, PR [17955](https://github.com/python/mypy/pull/17955))
- faster-cache extra를 추가하고 CI에서 테스트합니다 (Shantanu, PR [17978](https://github.com/python/mypy/pull/17978))

### 감사의 말

이번 릴리스에 기여한 모든 mypy 기여자에게 감사드립니다.

- Shantanu Jain
- Jukka Lehtosalo

## Mypy 1.12

mypy 1.12를 Python Package Index([PyPI](https://pypi.org/project/mypy/))에 막 업로드했습니다. Mypy는 Python용 정적 타입 검사기입니다. 이번 릴리스에는 새로운 기능, 성능 개선, 버그 수정이 포함되어 있습니다. 다음과 같이 설치할 수 있습니다.

```text
python3 -m pip install -U mypy
```

이번 릴리스의 전체 문서는 [Read the Docs](http://mypy.readthedocs.io)에서 읽을 수 있습니다.

### Python 3.12 제네릭 문법 지원(PEP 695)

Python 3.12에서 도입된 새 타입 매개변수 문법 지원이 이제 기본으로 활성화되고 문서화되었으며, 더 이상 실험적이지 않습니다. mypy 1.11에서는 기능 플래그를 통해 실험적 기능으로 사용할 수 있었습니다.

다음 예제는 새 문법을 보여 줍니다.

```python
# Generic function
def f[T](x: T) -> T: ...

reveal_type(f(1))  # Revealed type is 'int'

# Generic class
class C[T]:
    def __init__(self, x: T) -> None:
       self.x = x

c = C('a')
reveal_type(c.x)  # Revealed type is 'str'

# Type alias
type A[T] = C[list[T]]
```

자세한 내용은 [문서](https://mypy.readthedocs.io/en/latest/generics.html)를 참고하세요.

다음 개선 사항이 포함되어 있습니다.

- Python 3.12 타입 매개변수 문법을 문서화했습니다 (Jukka Lehtosalo, PR [17816](https://github.com/python/mypy/pull/17816))
- 문서를 추가로 업데이트했습니다 (Jukka Lehtosalo, PR [17826](https://github.com/python/mypy/pull/17826))
- 반공변성이 있는 Self 반환 타입을 허용합니다 (Jukka Lehtosalo, PR [17786](https://github.com/python/mypy/pull/17786))
- 새 타입 매개변수 문법을 기본으로 활성화했습니다 (Jukka Lehtosalo, PR [17798](https://github.com/python/mypy/pull/17798))
- 새로운 방식의 타입 별칭을 기반 클래스로 사용하면 오류를 냅니다 (Jukka Lehtosalo, PR [17789](https://github.com/python/mypy/pull/17789))
- 기반 클래스에 명시적 변성이 있으면 변성을 상속합니다 (Jukka Lehtosalo, PR [17787](https://github.com/python/mypy/pull/17787))
- 유효하지 않은 타입 변수 참조에서 발생하던 비정상 종료를 수정했습니다 (Jukka Lehtosalo, PR [17788](https://github.com/python/mypy/pull/17788))
- frozen 데이터클래스의 공변성을 수정했습니다 (Jukka Lehtosalo, PR [17783](https://github.com/python/mypy/pull/17783))
- 이름에 “`_`” 접두사가 있는 어트리뷰트에서 공변성을 허용합니다 (Jukka Lehtosalo, PR [17782](https://github.com/python/mypy/pull/17782))
- 새로운 방식의 타입 별칭에서 `Annotated[...]`를 지원합니다 (Jukka Lehtosalo, PR [17777](https://github.com/python/mypy/pull/17777))
- 중첩된 제네릭 클래스를 수정했습니다 (Jukka Lehtosalo, PR [17776](https://github.com/python/mypy/pull/17776))
- 타입 매개변수와 타입 별칭의 스코프 안에서 잘못된 표현식을 사용하는 것에 대한 탐지와 오류 보고를 추가했습니다 (Kirill Podoprigora, PR [17560](https://github.com/python/mypy/pull/17560))

### Python 3.13 기본 지원

이번 릴리스에서는 Python 3.13 기능에 대한 부분적인 지원과 Python 3.13용 컴파일된 바이너리를 추가했습니다. 이제 mypyc도 Python 3.13을 지원합니다.

구체적으로 다음 기능을 지원합니다.

- 여러 새로운 표준 라이브러리 기능과 변경 사항(typeshed 스텁 개선을 통해)
- `typing.ReadOnly`(자세한 내용은 아래 참고)
- `typing.TypeIs`(mypy 1.10에서 추가, [PEP 742](https://peps.python.org/pep-0742/))
- 레거시 문법을 사용할 때의 타입 매개변수 기본값([PEP 696](https://peps.python.org/pep-0696/))

다음 기능은 아직 지원하지 않습니다.

- `warnings.deprecated` ([PEP 702](https://peps.python.org/pep-0702/))
- Python 3.12 타입 매개변수 문법을 사용할 때의 타입 매개변수 기본값

### Mypyc의 Python 3.13 지원

이제 mypyc가 Python 3.13을 지원합니다. 기여: Marc Mueller, 추가 수정: Jukka Lehtosalo. 자유 스레드 Python 3.13 빌드는 아직 지원하지 않습니다.

변경 사항 목록:

- Python 3.13용 추가 include를 넣었습니다 (Marc Mueller, PR [17506](https://github.com/python/mypy/pull/17506))
- Python 3.13용 include를 하나 더 추가했습니다 (Marc Mueller, PR [17509](https://github.com/python/mypy/pull/17509))
- Python 3.13용 ManagedDict 함수를 수정했습니다 (Marc Mueller, PR [17507](https://github.com/python/mypy/pull/17507))
- Python 3.13에 맞게 mypyc 테스트 출력을 업데이트했습니다 (Marc Mueller, PR [17508](https://github.com/python/mypy/pull/17508))
- Python 3.13용 `PyUnicode` 함수를 수정했습니다 (Marc Mueller, PR [17504](https://github.com/python/mypy/pull/17504))
- Python 3.13용 `_PyObject_LookupAttrId`를 수정했습니다 (Marc Mueller, PR [17505](https://github.com/python/mypy/pull/17505))
- Python 3.13용 `_PyList_Extend`를 수정했습니다 (Marc Mueller, PR [17503](https://github.com/python/mypy/pull/17503))
- Python 3.13용 `gen_is_coroutine`을 수정했습니다 (Marc Mueller, PR [17501](https://github.com/python/mypy/pull/17501))
- Python 3.13용 `_PyObject_FastCall`을 수정했습니다 (Marc Mueller, PR [17502](https://github.com/python/mypy/pull/17502))
- 3.13에서 `_PyObject_CallMethodOneArg` 사용을 피합니다 (Jukka Lehtosalo, PR [17526](https://github.com/python/mypy/pull/17526))
- 3.13에서 `_PyType_CalculateMetaclass`에 의존하지 않습니다 (Jukka Lehtosalo, PR [17525](https://github.com/python/mypy/pull/17525))
- 3.13에서 `_PyUnicode_FastCopyCharacters`를 사용하지 않습니다 (Jukka Lehtosalo, PR [17524](https://github.com/python/mypy/pull/17524))
- 더 이상 내보내지 않으므로 3.13에서 `_PyUnicode_EQ`를 사용하지 않습니다 (Jukka Lehtosalo, PR [17523](https://github.com/python/mypy/pull/17523))

### 조건부 표현식의 유니언 추론

이제 mypy는 왼쪽과 오른쪽 피연산자의 타입이 다르면 조건부 표현식에 대해 항상 유니언 타입을 추론하려고 합니다. 그 결과 더 정밀한 타입이 추론되고 mypy가 더 많은 문제를 탐지할 수 있습니다. 예:

```python
s = "foo" if cond() else 1
# Type of "s" is now "str | int" (it used to be "object")
```

특히 피연산자 중 하나의 타입이 `Any`이면 조건부 표현식의 타입은 이제 `<type> | Any`입니다. 이전에는 추론된 타입이 그냥 `Any`였습니다. 새 타입은 본질적으로 값이 `<type>` 타입일 수 있고, 어떤 (알 수 없는) 타입일 가능성도 있음을 나타냅니다. 결과에 수행하는 대부분의 연산은 `<type>`에 대해서도 유효해야 합니다. 이것이 관련되는 예:

```python
from typing import Any

def func(a: Any, b: bool) -> None:
    x = a if b else None
    # Type of x is "Any | None"
    print(x.y)  # Error: None has no attribute "y"
```

기여: Ivan Levkivskyi (PR [17427](https://github.com/python/mypy/pull/17427)).

### TypedDict의 ReadOnly 지원(PEP 705)

이제 `typing.ReadOnly`를 사용하여 TypedDict 항목을 읽기 전용으로 지정할 수 있습니다([PEP 705](https://peps.python.org/pep-0705/)).

```python
from typing import TypedDict

# Or "from typing ..." on Python 3.13
from typing_extensions import ReadOnly

class TD(TypedDict):
    a: int
    b: ReadOnly[int]

d: TD = {"a": 1, "b": 2}
d["a"] = 3  # OK
d["b"] = 5  # Error: "b" is ReadOnly
```

기여: Nikita Sobolev (PR [17644](https://github.com/python/mypy/pull/17644)).

### 다가오는 Python 3.8 지원 종료

다음 mypy 기능 릴리스나 그다음 릴리스에서 Python 3.8 지원을 중단할 계획입니다. Python 3.8은 2024년 10월에 지원이 종료됩니다.

### 계획된 기본값 변경

mypy 2.0에서 `--local-partial-types`를 기본으로 활성화할 계획입니다. 이 때문에 적어도 사소한 코드 변경이 필요한 경우가 많을 것입니다. 이 옵션은 mypy 데몬에서 암묵적으로 활성화되므로, 이 변경으로 데몬 모드와 비데몬 모드의 동작이 일관되게 됩니다.

변경에 대비하여 mypy 사용자는 곧 지역 부분 타입을 사용하기 시작하거나 명시적으로 비활성화할 것을 권장합니다.

이는 mypy 설정 파일에서도 설정할 수 있습니다.

```python
local_partial_types = True
```

자세한 내용은 [문서](https://mypy.readthedocs.io/en/stable/command_line.html#cmdoption-mypy-local-partial-types)를 참고하세요.

### 문서 업데이트

이제 mypy 문서는 많은 예제에서 최신 문법과 임포트를 사용합니다. 일부 예제는 mypy가 지원하는 가장 오래된 Python 버전인 Python 3.8에서 더 이상 작동하지 않습니다.

특히 `Iterable`과 다른 프로토콜/ABC는 `typing` 대신 `collections.abc`에서 임포트합니다.

```python
from collections.abc import Iterable, Callable
```

또한 예제에서는 내장 타입의 대문자 별칭을 피합니다. `List[str]` 대신 `list[str]`을 사용합니다. Python 3.10에서 도입된 `X | Y` 유니언 타입 문법도 이제 널리 사용됩니다.

문서 업데이트 목록:

- `--output=json` CLI 옵션을 문서화했습니다 (Edgar Ramírez Mondragón, PR [17611](https://github.com/python/mypy/pull/17611))
- 문서에서 사용 중단된 타입 별칭에 대한 여러 참조를 업데이트했습니다 (Jukka Lehtosalo, PR [17829](https://github.com/python/mypy/pull/17829))
- 문서에서 “X | Y” 유니언 문법을 더 눈에 띄게 했습니다 (Jukka Lehtosalo, PR [17835](https://github.com/python/mypy/pull/17835))
- 문서에서 self 타입보다 상한을 먼저 다룹니다 (Jukka Lehtosalo, PR [17827](https://github.com/python/mypy/pull/17827))
- mypy 문서에서 변경 이력을 볼 수 있도록 했습니다 (quinn-sasha, PR [17742](https://github.com/python/mypy/pull/17742))
- `--enable-incomplete-feature` 문서에 모든 미완성 기능을 나열합니다 (sobolevn, PR [17633](https://github.com/python/mypy/pull/17633))
- pygments 테마의 명시적 설정을 제거했습니다 (Pradyun Gedam, PR [17571](https://github.com/python/mypy/pull/17571))
- TypedDict에서의 ReadOnly를 문서화했습니다 (Jukka Lehtosalo, PR [17905](https://github.com/python/mypy/pull/17905))
- TypeIs를 문서화했습니다 (Chelsea Durazo, PR [17821](https://github.com/python/mypy/pull/17821))

### 실험적인 인라인 TypedDict 문법

이제 mypy는 익명 TypedDict를 정의하는 비표준 실험적 문법을 지원합니다. 예:

```python
def func(n: str, y: int) -> {"name": str, "year": int}:
    return {"name": n, "year": y}
```

이 기능은 기본적으로 비활성화되어 있습니다. 활성화하려면 `--enable-incomplete-feature=InlineTypedDict`를 사용하세요. *향후 릴리스에서 이 기능을 제거할 수도 있습니다.*

기여: Ivan Levkivskyi (PR [17457](https://github.com/python/mypy/pull/17457)).

### Stubgen 개선

- 리터럴 클래스 수준 키워드에서 발생하던 비정상 종료를 수정했습니다 (sobolevn, PR [17663](https://github.com/python/mypy/pull/17663))
- Stubgen에 `--version`을 추가했습니다 (sobolevn, PR [17662](https://github.com/python/mypy/pull/17662))
- `stubgen --no-analysis/--parse-only` 문서를 수정했습니다 (sobolevn, PR [17632](https://github.com/python/mypy/pull/17632))
- stubgenc에서 시그니처를 생성할 때 키워드 전용 인자를 포함합니다 (Eric Mark Martin, PR [17448](https://github.com/python/mypy/pull/17448))
- docstring에서 타입을 추출할 때 `Literal` 타입을 감지하는 기능의 지원을 추가했습니다 (Michael Carlstrom, PR [17441](https://github.com/python/mypy/pull/17441))
- `Generator` 타입 변수 기본값을 사용합니다 (Sebastian Rittau, PR [17670](https://github.com/python/mypy/pull/17670))

### Stubtest 개선

- `cached_property` 지원을 추가했습니다 (Ali Hamdan, PR [17626](https://github.com/python/mypy/pull/17626))
- `stubtest`에 `enable_incomplete_feature` 유효성 검사를 추가했습니다 (sobolevn, PR [17635](https://github.com/python/mypy/pull/17635))
- `--mypy-config-file`을 사용할 때 `stubtest`의 오류 코드 처리를 수정했습니다 (sobolevn, PR [17629](https://github.com/python/mypy/pull/17629))

### 그 밖의 주요 수정과 개선

- 지원되지 않는 타입 매개변수 기본값을 사용하면 오류를 보고합니다 (Jukka Lehtosalo, PR [17876](https://github.com/python/mypy/pull/17876))
- 노드 종류가 바뀔 때 mypy 데몬에서 상호 참조를 다시 처리하는 문제를 수정했습니다 (Ivan Levkivskyi, PR [17883](https://github.com/python/mypy/pull/17883))
- 값이 IntEnum/StrEnum일 때 동등 비교로 타입을 좁히지 않습니다 (Jukka Lehtosalo, PR [17866](https://github.com/python/mypy/pull/17866))
- None과 IntEnum의 비교를 모호한 것으로 간주하지 않습니다 (Jukka Lehtosalo, PR [17877](https://github.com/python/mypy/pull/17877))
- IntEnum과 StrEnum 타입의 타입 좁히기를 수정했습니다 (Jukka Lehtosalo, PR [17874](https://github.com/python/mypy/pull/17874))
- 타입 추론 중에 self 타입을 기준으로 오버로드 항목을 걸러 냅니다 (Jukka Lehtosalo, PR [17873](https://github.com/python/mypy/pull/17873))
- 유니언인 TypeVar 상한의 부정 타입 좁히기를 활성화했습니다 (Brian Schubert, PR [17850](https://github.com/python/mypy/pull/17850))
- 멤버 표현식 서식 문제를 수정했습니다 (Brian Schubert, PR [17848](https://github.com/python/mypy/pull/17848))
- 타입을 확장할 때 타입 크기가 폭발적으로 커지는 것을 방지합니다 (Jukka Lehtosalo, PR [17842](https://github.com/python/mypy/pull/17842))
- match 문에서 튜플의 부정 타입 좁히기를 수정했습니다 (Brian Schubert, PR [17817](https://github.com/python/mypy/pull/17817))
- 거짓으로 평가되는 str/bytes/int를 리터럴 타입으로 좁힙니다 (Brian Schubert, PR [17818](https://github.com/python/mypy/pull/17818))
- 최신 Python 3.13으로 테스트하고, 3.14 테스트를 쉽게 할 수 있게 했습니다 (Shantanu, PR [17812](https://github.com/python/mypy/pull/17812))
- ParamSpec으로 타입이 지정된 콜러블을 인자가 부족한 채로 호출하면 거부합니다 (Stanislav Terliakov, PR [17323](https://github.com/python/mypy/pull/17323))
- 단일 ParamSpec을 받는 제네릭 기반 클래스에 타입 인자를 너무 많이 전달할 때 발생하던 비정상 종료를 수정했습니다 (Brian Schubert, PR [17770](https://github.com/python/mypy/pull/17770))
- 보기 좋게 출력한 콜러블에 TypeVar 상한이 때때로 표시되지 않던 문제를 수정했습니다 (Brian Schubert, PR [17802](https://github.com/python/mypy/pull/17802))
- 겹치는 함수 시그니처에 대한 오류 코드를 추가했습니다 (Katrina Connors, PR [17597](https://github.com/python/mypy/pull/17597))
- `not ...` 단항 표현식에서 `truthy-bool`을 검사합니다 (sobolevn, PR [17773](https://github.com/python/mypy/pull/17773))
- 누락된 lines-covered와 lines-valid 속성을 추가했습니다 (Soubhik Kumar Mitra, PR [17738](https://github.com/python/mypy/pull/17738))
- 재귀 튜플 타입에서 비정상 종료가 발생하던 또 다른 상황을 수정했습니다 (Ivan Levkivskyi, PR [17708](https://github.com/python/mypy/pull/17708))
- `functools.partial`에서 TypeVar 상한을 해석합니다 (Shantanu, PR [17660](https://github.com/python/mypy/pull/17660))
- 지연된 노드를 검사할 때 항상 바인더를 재설정합니다 (Ivan Levkivskyi, PR [17643](https://github.com/python/mypy/pull/17643))
- 단일 언팩이 있는 콜러블 속성에서 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [17641](https://github.com/python/mypy/pull/17641))
- 검사기 플러그인 API와 구현 사이의 시그니처 불일치를 수정했습니다 (bzoracler, PR [17343](https://github.com/python/mypy/pull/17343))
- 타입을 인덱싱할 때도 GenericAlias가 생성됩니다 (Shantanu, PR [17546](https://github.com/python/mypy/pull/17546))
- 콜러블 프로토콜의 self 타입에서 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [17499](https://github.com/python/mypy/pull/17499))
- 함수 안에 메서드와 오류가 있는 NamedTuple에서 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [17498](https://github.com/python/mypy/pull/17498))
- 3.13의 데이터클래스에 `__replace__`를 추가했습니다 (Max Muoto, PR [17469](https://github.com/python/mypy/pull/17469))
- `--no-namespace-packages`의 도움말 메시지를 수정했습니다 (Raphael Krupinski, PR [17472](https://github.com/python/mypy/pull/17472))
- 비동기 제너레이터의 타입 검사를 수정했습니다 (Danny Yang, PR [17452](https://github.com/python/mypy/pull/17452))
- attrs 플러그인의 엄격한 옵셔널 처리를 수정했습니다 (Ivan Levkivskyi, PR [17451](https://github.com/python/mypy/pull/17451))
- Generic에서 ParamSpec과 TypeVarTuple을 섞어 쓸 수 있게 했습니다 (Ivan Levkivskyi, PR [17450](https://github.com/python/mypy/pull/17450))
- 타입에 대한 `functools.partial` 처리를 개선했습니다 (Shantanu, PR [17898](https://github.com/python/mypy/pull/17898))
- ReadOnly TypedDict 항목을 공변적으로 만들었습니다 (Jukka Lehtosalo, PR [17904](https://github.com/python/mypy/pull/17904))
- `functools.partial`에서 유니언인 호출 대상을 처리하는 문제를 수정했습니다 (Jukka Lehtosalo, PR [17903](https://github.com/python/mypy/pull/17903))
- `functools.partial`에서 제네릭 함수 처리를 개선했습니다 (Ivan Levkivskyi, PR [17925](https://github.com/python/mypy/pull/17925))

### Typeshed 업데이트

표준 라이브러리 typeshed 스텁 변경 사항의 전체 목록은 [git log](https://github.com/python/typeshed/commits/main?after=91a58b07cdd807b1d965e04ba85af2adab8bf924+0&branch=main&path=stdlib)를 참고하세요.

### Mypy 1.12.1

- 부분적으로 분석된 타입을 오류 메시지에 표시할 때 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [17961](https://github.com/python/mypy/pull/17961))
- 유니언에 대한 반복을 수정했습니다(self 타입이 관련된 경우) (Shantanu, PR [17976](https://github.com/python/mypy/pull/17976))
- 유니언 문맥에서 타입 변수 기본값이 있는 타입 객체를 수정했습니다 (Jukka Lehtosalo, PR [17991](https://github.com/python/mypy/pull/17991))
- `os.PathLike[Any]` 사용에 영향을 주던 `os.path` 스텁 변경을 되돌렸습니다 (Shantanu, PR [17995](https://github.com/python/mypy/pull/17995))

### 감사의 말

이번 릴리스에 기여한 모든 mypy 기여자에게 감사드립니다.

- Ali Hamdan
- Anders Kaseorg
- Bénédikt Tran
- Brian Schubert
- bzoracler
- Chelsea Durazo
- Danny Yang
- Edgar Ramírez Mondragón
- Eric Mark Martin
- InSync
- Ivan Levkivskyi
- Jordandev678
- Katrina Connors
- Kirill Podoprigora
- Marc Mueller
- Max Muoto
- Max Murin
- Michael Carlstrom
- Michael I Chen
- Pradyun Gedam
- quinn-sasha
- Raphael Krupinski
- Sebastian Rittau
- Shantanu
- sobolevn
- Soubhik Kumar Mitra
- Stanislav Terliakov
- wyattscarpenter

mypy 개발을 지원해 준 제 고용주 Dropbox에도 감사드립니다.

## Mypy 1.11

방금 mypy 1.11을 Python Package Index([PyPI](https://pypi.org/project/mypy/))에 업로드했습니다. Mypy는 Python용 정적 타입 검사기입니다. 이번 릴리스에는 새 기능, 성능 개선, 버그 수정이 포함되어 있습니다. 다음과 같이 설치할 수 있습니다.

```text
python3 -m pip install -U mypy
```

이번 릴리스의 전체 문서는 [Read the Docs](http://mypy.readthedocs.io)에서 읽을 수 있습니다.

### Python 3.12 제네릭 문법 지원(PEP 695)

이제 Mypy는 Python 3.12에 도입된 새로운 타입 매개변수 구문([PEP 695](https://peps.python.org/pep-0695/))을 지원합니다. 이 기능은 아직 실험적이며, `--enable-incomplete-feature=NewGenericSyntax` 플래그나 mypy 설정 파일의 `enable_incomplete_feature = NewGenericSyntax`로 활성화해야 합니다. 다음 mypy 기능 릴리스에서 이 기능을 기본으로 활성화할 계획입니다.

다음 예제는 새 문법을 보여 줍니다.

```python
# Generic function
def f[T](x: T) -> T: ...

reveal_type(f(1))  # Revealed type is 'int'

# Generic class
class C[T]:
    def __init__(self, x: T) -> None:
       self.x = x

c = C('a')
reveal_type(c.x)  # Revealed type is 'str'

# Type alias
type A[T] = C[list[T]]
```

기여: Jukka Lehtosalo.

### `functools.partial` 지원

이제 Mypy는 `functools.partial`의 사용을 타입 검사합니다. 이전에는 mypy가 임의의 인자를 허용했습니다.

이제 다음 예제는 오류를 발생시킵니다.

```python
from functools import partial

def f(a: int, b: str) -> None: ...

g = partial(f, 1)

# Argument has incompatible type "int"; expected "str"
g(11)
```

이 기능 기여: Shantanu (PR [16939](https://github.com/python/mypy/pull/16939)).

### 타입이 지정되지 않은 재정의에 대한 더 엄격한 검사

이전 mypy 버전은 타입이 지정되지 않은 메서드가 재정의된 메서드와 호환되는지 검사하지 않았습니다. 이 때문에 미탐이 발생했습니다. 이제 mypy는 `--check-untyped-defs`를 사용할 때 이러한 검사를 수행합니다.

예를 들어 이제 `--check-untyped-defs`를 사용하면 다음 코드는 오류를 발생시킵니다.

```python
class Base:
    def f(self, x: int = 0) -> None: ...

class Derived(Base):
    # Signature incompatible with "Base"
    def f(self): ...
```

이 기능 기여: Steven Troxler (PR [17276](https://github.com/python/mypy/pull/17276)).

### 타입 추론 개선

mypy 1.5에 도입된 새로운 다형적 추론 알고리즘이 이제 더 많은 상황에서 사용됩니다. 특히 제네릭 고차 함수가 관련된 타입 추론이 개선됩니다.

이 기능 기여: Ivan Levkivskyi (PR [17348](https://github.com/python/mypy/pull/17348)).

이제 Mypy는 더 정밀한 추론 타입을 얻을 수 있도록 특정 문맥에서 튜플 항목 타입의 유니언을 사용합니다. 예시:

```python
for x in (1, 'x'):
    # Previously inferred as 'object'
    reveal_type(x)  # Revealed type is 'int | str'
```

기여: Ivan Levkivskyi (PR [17408](https://github.com/python/mypy/pull/17408)).

### 겹치는 오버로드 감지 개선

두 `@overload` 시그니처가 안전하지 않게 겹치는지 mypy가 검사하는 세부 방식을 전면 개편했습니다. 이로써 일부 오탐이 수정되고, mypy가 안전하지 않은 시그니처를 추가로 감지할 수 있게 되었습니다.

이 기능 기여: Ivan Levkivskyi (PR [17392](https://github.com/python/mypy/pull/17392)).

### 표현식 안의 타입 힌트 지원 개선

이제 Mypy는 유효한 타입 어노테이션으로 평가되는 더 많은 표현식을 모든 표현식 문맥에서 허용합니다. 이러한 표현식의 추론 타입도 때때로 더 정밀해집니다. 이전에는 `object`인 경우가 많았습니다.

다음 예제는 콜러블 타입을 포함하는 유니언 타입을 표현식으로 사용하며, 더 이상 오류를 발생시키지 않습니다.

```python
from typing import Callable

print(Callable[[], int] | None)  # No error
```

이 기능 기여: Jukka Lehtosalo (PR [17404](https://github.com/python/mypy/pull/17404)).

### Mypyc 개선

이제 Mypyc는 Python 3.12에 도입된 새로운 제네릭 구문을 지원합니다(위 참고). 또 다른 주목할 만한 개선은 `int` 값에 대한 기본 연산이 크게 빨라진 것입니다.

- 제네릭 함수와 클래스의 Python 3.12 구문을 지원합니다 (Jukka Lehtosalo, PR [17357](https://github.com/python/mypy/pull/17357))
- Python 3.12 타입 별칭 구문을 지원합니다 (Jukka Lehtosalo, PR [17384](https://github.com/python/mypy/pull/17384))
- ParamSpec을 수정했습니다 (Shantanu, PR [17309](https://github.com/python/mypy/pull/17309))
- 정수 언박싱 연산의 빠른 경로를 인라인했습니다 (Jukka Lehtosalo, PR [17266](https://github.com/python/mypy/pull/17266))
- 태그된 정수의 산술 연산과 비트 연산을 인라인했습니다 (Jukka Lehtosalo, PR [17265](https://github.com/python/mypy/pull/17265))
- 프리미티브를 순수(pure)한 것으로 지정할 수 있게 했습니다 (Jukka Lehtosalo, PR [17263](https://github.com/python/mypy/pull/17263))

### Stubtest 변경 사항

- `_ios_support`를 무시합니다 (Alex Waygood, PR [17270](https://github.com/python/mypy/pull/17270))
- Python 3.13 지원을 개선했습니다 (Shantanu, PR [17261](https://github.com/python/mypy/pull/17261))

### Stubgen 변경 사항

- 유효하지 않은 `Optional`을 매끄럽게 처리하고 PEP 604 유니언에 대한 별칭을 인식합니다 (Ali Hamdan, PR [17386](https://github.com/python/mypy/pull/17386))
- Python 3.13을 위한 수정입니다 (Jelle Zijlstra, PR [17290](https://github.com/python/mypy/pull/17290))
- 열거형 값의 초기화 식을 보존합니다 (Shantanu, PR [17125](https://github.com/python/mypy/pull/17125))

### 기타 새 기능

- 오류 형식 지원과 `--output json`을 통한 JSON 출력 옵션을 추가했습니다 (Tushar Sadhwani, PR [11396](https://github.com/python/mypy/pull/11396))
- Python 3.11+에서 `enum.member`를 지원합니다 (Nikita Sobolev, PR [17382](https://github.com/python/mypy/pull/17382))
- Python 3.11+에서 `enum.nonmember`를 지원합니다 (Nikita Sobolev, PR [17376](https://github.com/python/mypy/pull/17376))
- Python 3.13에서 `namedtuple.__replace__`를 지원합니다 (Shantanu, PR [17259](https://github.com/python/mypy/pull/17259))
- collections.namedtuple에서 `rename=True`를 지원합니다 (Jelle Zijlstra, PR [17247](https://github.com/python/mypy/pull/17247))
- `__spec__` 지원을 추가했습니다 (Shantanu, PR [14739](https://github.com/python/mypy/pull/14739))

### 오류 보고 변경 사항

- 메시지에서 `--enable-incomplete-feature=NewGenericSyntax`를 언급합니다 (Shantanu, PR [17462](https://github.com/python/mypy/pull/17462))
- 플러그인이 생성한 메서드를 `explicit-override`로 보고하지 않습니다 (sobolevn, PR [17433](https://github.com/python/mypy/pull/17433))
- 함수 타입 변수에 네임스페이스를 사용하고 표시합니다 (Ivan Levkivskyi, PR [17311](https://github.com/python/mypy/pull/17311))
- 프로토콜의 Final 지역 스코프 변수에 대한 오탐을 수정했습니다 (GiorgosPapoutsakis, PR [17308](https://github.com/python/mypy/pull/17308))
- 더 많은 메시지에서 Never를 사용하고, 조인에서 ambiguous를 사용합니다 (Shantanu, PR [17304](https://github.com/python/mypy/pull/17304))
- 상세 출력에 설정 파일의 전체 경로를 기록합니다 (dexterkennedy, PR [17180](https://github.com/python/mypy/pull/17180))
- 지원되지 않는 프로퍼티 데코레이터에 대한 `[prop-decorator]` 코드를 추가했습니다 (#14461) (Christopher Barber, PR [16571](https://github.com/python/mypy/pull/16571))
- `:=`와 `[truthy-bool]`에서 두 번째 오류 메시지를 억제합니다 (Nikita Sobolev, PR [15941](https://github.com/python/mypy/pull/15941))
- 함수형 Enum을 다른 이름의 변수에 할당하면 오류를 발생시킵니다 (Shantanu, PR [16805](https://github.com/python/mypy/pull/16805))
- 서드파티 라이브러리를 제거한 뒤 캐시를 사용한 실행에서의 오류 보고를 수정했습니다 (Shantanu, PR [17420](https://github.com/python/mypy/pull/17420))

### 비정상 종료 수정

- TypedDict의 유효하지 않은 타입에서 발생하던 데몬의 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [17495](https://github.com/python/mypy/pull/17495))
- `partial()`과 관련된 비정상 종료와 버그를 수정했습니다 (Ivan Levkivskyi, PR [17423](https://github.com/python/mypy/pull/17423))
- 언팩된 TypedDict로 재정의할 때 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [17359](https://github.com/python/mypy/pull/17359))
- ParamSpec에 대한 TypedDict 언패킹에서 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [17358](https://github.com/python/mypy/pull/17358))
- 튜플의 재귀 유니언과 관련된 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [17353](https://github.com/python/mypy/pull/17353))
- 유효하지 않은 콜러블 프로퍼티 재정의에서 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [17352](https://github.com/python/mypy/pull/17352))
- NamedTuple에서 self를 언패킹할 때 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [17351](https://github.com/python/mypy/pull/17351))
- 옵셔널 타입이 있는 재귀 별칭에서 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [17350](https://github.com/python/mypy/pull/17350))
- 제네릭 정의 안의 타입 주석에서 발생하던 비정상 종료를 수정했습니다 (Bénédikt Tran, PR [16849](https://github.com/python/mypy/pull/16849))

### 문서 변경 사항

- 선택적 오류 코드 문서에서 인라인 설정을 사용합니다 (Shantanu, PR [17374](https://github.com/python/mypy/pull/17374))
- 문서에서 소문자 제네릭을 사용합니다 (Seo Sanghyeon, PR [17176](https://github.com/python/mypy/pull/17176))
- show-error-code-links 문서를 추가했습니다 (GiorgosPapoutsakis, PR [17144](https://github.com/python/mypy/pull/17144))
- Windows용 명령을 포함하도록 CONTRIBUTING.md를 업데이트했습니다 (GiorgosPapoutsakis, PR [17142](https://github.com/python/mypy/pull/17142))

### 그 밖의 주요 개선과 수정

- TypeVarTuple에 대한 ParamSpec 추론을 수정했습니다 (Ivan Levkivskyi, PR [17431](https://github.com/python/mypy/pull/17431))
- `partial`의 명시적 타입을 수정했습니다 (Ivan Levkivskyi, PR [17424](https://github.com/python/mypy/pull/17424))
- 람다 호출을 항상 허용합니다 (Ivan Levkivskyi, PR [17430](https://github.com/python/mypy/pull/17430))
- None을 포함하는 PEP 604 유니언을 사용한 isinstance 검사를 수정했습니다 (Shantanu, PR [17415](https://github.com/python/mypy/pull/17415))
- 새 스타일 타입 변수의 자기 참조 상한을 수정했습니다 (Ivan Levkivskyi, PR [17407](https://github.com/python/mypy/pull/17407))
- 인스턴스와 콜러블 사이의 겹침을 고려합니다 (Ivan Levkivskyi, PR [17389](https://github.com/python/mypy/pull/17389))
- 클래스 메서드에서 새 스타일 self 타입을 허용합니다 (Ivan Levkivskyi, PR [17381](https://github.com/python/mypy/pull/17381))
- PEP 604 유니언에 대한 타입 별칭을 사용한 isinstance를 수정했습니다 (Shantanu, PR [17371](https://github.com/python/mypy/pull/17371))
- 겹침 검사에서 언팩을 올바르게 처리합니다 (Ivan Levkivskyi, PR [17356](https://github.com/python/mypy/pull/17356))
- 제네릭 생성자가 있는 클래스의 타입 적용을 수정했습니다 (Ivan Levkivskyi, PR [17354](https://github.com/python/mypy/pull/17354))
- Python 3.12 오류를 수정하기 위해 `typing_extensions`를 >=4.6.0으로 업데이트했습니다 (Ben Brown, PR [17312](https://github.com/python/mypy/pull/17312))
- 람다에서 “does not return” 오류를 방지합니다 (Shantanu, PR [17294](https://github.com/python/mypy/pull/17294))
- 엄격한 옵셔널이 아닌 모드에서 디스크립터와 관련된 버그를 수정했습니다 (Max Murin, PR [17293](https://github.com/python/mypy/pull/17293))
- 람다 본문의 도달 불가능 상태가 바깥 스코프로 새어 나가지 않습니다 (Anders Kaseorg, PR [17287](https://github.com/python/mypy/pull/17287))
- Windows에서 비 ASCII 문자와 관련된 문제를 수정했습니다 (Alexander Leopold Shon, PR [17275](https://github.com/python/mypy/pull/17275))
- 음의 정수 리터럴의 타입 좁히기를 수정했습니다 (gilesgc, PR [17256](https://github.com/python/mypy/pull/17256))
- mypy 데몬에서 .py와 .pyi 파일을 혼동하던 문제를 수정했습니다 (Valentin Stanciu, PR [17245](https://github.com/python/mypy/pull/17245))
- `tuple[X, Y]` 표현식의 타입을 수정했습니다 (urnest, PR [17235](https://github.com/python/mypy/pull/17235))
- `name-defined` 오류가 발생한 뒤에도 `TypedDict`가 `Unpack`으로 감싸여 있었다는 사실을 잊지 않습니다 (Christoph Tyralla, PR [17226](https://github.com/python/mypy/pull/17226))
- 어노테이션된 인자를 추론된 타입이 아니라 명시적 타입이 있는 것으로 표시합니다 (bzoracler, PR [17217](https://github.com/python/mypy/pull/17217))
- Enum의 비공개 속성을 열거형 멤버로 간주하지 않습니다 (Ali Hamdan, PR [17182](https://github.com/python/mypy/pull/17182))
- 파이프 문자를 포함하는 Literal 문자열을 수정했습니다 (Jelle Zijlstra, PR [17148](https://github.com/python/mypy/pull/17148))

### Typeshed 업데이트

표준 라이브러리 typeshed 스텁 변경 사항의 전체 목록은 [git log](https://github.com/python/typeshed/commits/main?after=6dda799d8ad1d89e0f8aad7ac41d2d34bd838ace+0&branch=main&path=stdlib)를 참고하세요.

### Mypy 1.11.1

- `--cache-fine-grained`를 사용할 때 발생하던 `RawExpressionType.accept` 비정상 종료를 수정했습니다 (Anders Kaseorg, PR [17588](https://github.com/python/mypy/pull/17588))
- PEP 604 isinstance 캐싱을 수정했습니다 (Shantanu, PR [17563](https://github.com/python/mypy/pull/17563))
- python < 3.12에서 `typing.TypeAliasType`이 정의되지 않던 문제를 수정했습니다 (Nikita Sobolev, PR [17558](https://github.com/python/mypy/pull/17558))
- `types.GenericAlias` 조회 시 발생하던 비정상 종료를 수정했습니다 (Shantanu, PR [17543](https://github.com/python/mypy/pull/17543))

### Mypy 1.11.2

- 유니언처럼 보이는 리터럴 문자열에 대한 대안적 수정입니다 (Ivan Levkivskyi, PR [17639](https://github.com/python/mypy/pull/17639))
- 저장하기 전에 `TypedDict` 항목 타입의 래핑을 풉니다 (Ivan Levkivskyi, PR [17640](https://github.com/python/mypy/pull/17640))

### 감사의 말

이번 릴리스에 기여한 모든 mypy 기여자에게 감사드립니다.

- Alex Waygood
- Alexander Leopold Shon
- Ali Hamdan
- Anders Kaseorg
- Ben Brown
- Bénédikt Tran
- bzoracler
- Christoph Tyralla
- Christopher Barber
- dexterkennedy
- gilesgc
- GiorgosPapoutsakis
- Ivan Levkivskyi
- Jelle Zijlstra
- Jukka Lehtosalo
- Marc Mueller
- Matthieu Devlin
- Michael R. Crusoe
- Nikita Sobolev
- Seo Sanghyeon
- Shantanu
- sobolevn
- Steven Troxler
- Tadeu Manoel
- Tamir Duberstein
- Tushar Sadhwani
- urnest
- Valentin Stanciu

mypy 개발을 지원해 준 제 고용주 Dropbox에도 감사드립니다.

## Mypy 1.10

방금 mypy 1.10을 Python Package Index([PyPI](https://pypi.org/project/mypy/))에 업로드했습니다. Mypy는 Python용 정적 타입 검사기입니다. 이번 릴리스에는 새 기능, 성능 개선, 버그 수정이 포함되어 있습니다. 다음과 같이 설치할 수 있습니다.

```text
python3 -m pip install -U mypy
```

이번 릴리스의 전체 문서는 [Read the Docs](http://mypy.readthedocs.io)에서 읽을 수 있습니다.

### TypeIs 지원(PEP 742)

이제 Mypy는 `TypeIs`([PEP 742](https://peps.python.org/pep-0742/))를 지원합니다. 이를 통해 `isinstance()`와 비슷하게 함수가 값의 타입을 좁힐 수 있습니다. `TypeGuard`와 달리 `TypeIs`는 if 문의 `if` 분기와 `else` 분기 모두에서 타입을 좁힐 수 있습니다.

```python
from typing_extensions import TypeIs

def is_str(s: object) -> TypeIs[str]:
    return isinstance(s, str)

def f(o: str | int) -> None:
    if is_str(o):
        # Type of o is 'str'
        ...
    else:
        # Type of o is 'int'
        ...
```

`TypeIs`는 Python 3.13에서 `typing` 모듈에 추가될 예정이지만, `typing_extensions`에서 임포트하면 이전 Python 버전에서도 사용할 수 있습니다.

이 기능 기여: Jelle Zijlstra (PR [16898](https://github.com/python/mypy/pull/16898)).

### TypeVar 기본값 지원(PEP 696)

[PEP 696](https://peps.python.org/pep-0696/)은 타입 매개변수 기본값 지원을 추가합니다. 예시:

```python
from typing import Generic
from typing_extensions import TypeVar

T = TypeVar("T", default=int)

class C(Generic[T]):
   ...

x: C = ...
y: C[str] = ...
reveal_type(x)  # C[int], because of the default
reveal_type(y)  # C[str]
```

TypeVar 기본값은 Python 3.13에서 `typing` 모듈에 추가될 예정이지만, `typing_extensions`에서 `TypeVar`를 임포트하면 이전 Python 릴리스에서도 사용할 수 있습니다.

이 기능 기여: Marc Mueller (PR [16878](https://github.com/python/mypy/pull/16878), PR [16925](https://github.com/python/mypy/pull/16925)).

### TypeAliasType 지원(PEP 695)

[PEP 695](https://peps.python.org/pep-0695/) 구현을 향한 초기 단계의 일부로, 이제 mypy는 `TypeAliasType`을 지원합니다. `TypeAliasType`은 Python 3.12의 새로운 `type` 문에 대한 백포트를 제공합니다.

```python
type ListOrSet[T] = list[T] | set[T]
```

이는 다음과 동등합니다.

```python
T = TypeVar("T")
ListOrSet = TypeAliasType("ListOrSet", list[T] | set[T], type_params=(T,))
```

mypy에서의 사용 예:

```python
from typing_extensions import TypeAliasType, TypeVar

NewUnionType = TypeAliasType("NewUnionType", int | str)
x: NewUnionType = 42
y: NewUnionType = 'a'
z: NewUnionType = object()  # error: Incompatible types in assignment (expression has type "object", variable has type "int | str")  [assignment]

T = TypeVar("T")
ListOrSet = TypeAliasType("ListOrSet", list[T] | set[T], type_params=(T,))
a: ListOrSet[int] = [1, 2]
b: ListOrSet[str] = {'a', 'b'}
c: ListOrSet[str] = 'test'  # error: Incompatible types in assignment (expression has type "str", variable has type "list[str] | set[str]")  [assignment]
```

`TypeAliasType`은 Python 3.12에서 `typing` 모듈에 추가되었지만, `typing_extensions`에서 임포트하면 이전 Python 릴리스에서도 사용할 수 있습니다.

이 기능 기여: Ali Hamdan (PR [16926](https://github.com/python/mypy/pull/16926), PR [17038](https://github.com/python/mypy/pull/17038), PR [17053](https://github.com/python/mypy/pull/17053))

### super()의 안전하지 않은 사용을 추가로 감지

Mypy는 대상의 본문이 자명한(빈) 경우 `super()`의 안전하지 않은 사용을 더 일관되게 거부합니다. 예시:

```python
class Proto(Protocol):
    def method(self) -> int: ...

class Sub(Proto):
    def method(self) -> int:
        return super().meth()  # Error (unsafe)
```

이 기능 기여: Shantanu (PR [16756](https://github.com/python/mypy/pull/16756)).

### Stubgen 개선

- 빈 튜플 어노테이션을 보존합니다 (Ali Hamdan, PR [16907](https://github.com/python/mypy/pull/16907))
- PEP 570 위치 전용 매개변수 지원을 추가했습니다 (Ali Hamdan, PR [16904](https://github.com/python/mypy/pull/16904))
- 더 이상 쓰이지 않는 typing 별칭을 내장 컨테이너로 대체합니다 (Ali Hamdan, PR [16780](https://github.com/python/mypy/pull/16780))
- 생성된 데이터클래스 `__init__` 시그니처를 수정했습니다 (Ali Hamdan, PR [16906](https://github.com/python/mypy/pull/16906))

### Mypyc 개선

- IR 간 변환을 정의하는 더 쉬운 방법을 제공합니다 (Jukka Lehtosalo, PR [16998](https://github.com/python/mypy/pull/16998))
- 로워링 패스를 구현하고 int의 동등(부등) 비교를 위한 프리미티브를 추가했습니다 (Jukka Lehtosalo, PR [17027](https://github.com/python/mypy/pull/17027))
- 나머지 태그된 정수 비교의 로워링을 구현했습니다 (Jukka Lehtosalo, PR [17040](https://github.com/python/mypy/pull/17040))
- 일부 bool/bit 레지스터를 최적화로 제거합니다 (Jukka Lehtosalo, PR [17022](https://github.com/python/mypy/pull/17022))
- async with가 만들어 내는 재정의된 이름을 다시 맹글링합니다 (Richard Si, PR [16408](https://github.com/python/mypy/pull/16408))
- 런타임에 TYPE_CHECKING을 False로 최적화합니다 (Srinivas Lade, PR [16263](https://github.com/python/mypy/pull/16263))
- 도달할 수 없는 컴프리헨션의 컴파일을 수정했습니다 (Richard Si, PR [15721](https://github.com/python/mypy/pull/15721))
- 인라인할 수 없는 final 지역 변수를 읽을 때 비정상 종료하지 않습니다 (Richard Si, PR [15719](https://github.com/python/mypy/pull/15719))

### 문서 개선

- `typing_extensions` 대신 `typing`에서 `TypedDict`를 임포트합니다 (Riccardo Di Maio, PR [16958](https://github.com/python/mypy/pull/16958))
- 섹션 제목에 누락된 `mutable-override`를 추가했습니다 (James Braza, PR [16886](https://github.com/python/mypy/pull/16886))

### 오류 보고 개선

- 오류 메시지에서 소문자 제네릭을 더 일관되게 사용합니다 (Jukka Lehtosalo, PR [17035](https://github.com/python/mypy/pull/17035))

### 그 밖의 주요 변경과 수정

- 유니언 타입의 디스크립터에 접근할 때 잘못 추론되던 타입을 수정했습니다 (Matthieu Devlin, PR [16604](https://github.com/python/mypy/pull/16604))
- `Callable` 별칭에서 유효하지 않은 `Unpack`을 확장할 때 발생하던 비정상 종료를 수정했습니다 (Ali Hamdan, PR [17028](https://github.com/python/mypy/pull/17028))
- 문자열 열거형으로 문자열을 포매팅할 때 발생하던 오탐을 수정했습니다 (roberfi, PR [16555](https://github.com/python/mypy/pull/16555))
- 튜플을 시퀀스 패턴과 매칭할 때 개별 항목의 타입을 좁힙니다 (Loïc Simon, PR [16905](https://github.com/python/mypy/pull/16905))
- TypeGuard나 TypeIs 안의 타입 변수에서 발생하던 오탐을 수정했습니다 (Evgeniy Slobodkin, PR [17071](https://github.com/python/mypy/pull/17071))
- 제너레이터 유니언에 대한 `yield from` 추론을 개선했습니다 (Shantanu, PR [16717](https://github.com/python/mypy/pull/16717))
- `attrs` 클래스에서 해시 메서드 로직을 모방하는 동작을 수정했습니다 (Hashem, PR [17016](https://github.com/python/mypy/pull/17016))
- `functools.wraps`에 `ParamSpec`을 사용하는, 되돌려졌던 typeshed 커밋을 추가했습니다 (Tamir Duberstein, PR [16942](https://github.com/python/mypy/pull/16942))
- `types.EllipsisType`의 타입 좁히기를 수정했습니다 (Shantanu, PR [17003](https://github.com/python/mypy/pull/17003))
- 항목이 하나인 열거형의 match 타입 소진 검사를 수정했습니다 (Oskari Lehto, PR [16966](https://github.com/python/mypy/pull/16966))
- 빈 컬렉션의 타입 추론을 개선했습니다 (Marc Mueller, PR [16994](https://github.com/python/mypy/pull/16994))
- 데코레이터가 적용된 프로퍼티의 재정의 검사를 수정했습니다 (Shantanu, PR [16856](https://github.com/python/mypy/pull/16856))
- 함수를 대상으로 하는 match에서의 타입 좁히기를 수정했습니다 (Edward Paget, PR [16503](https://github.com/python/mypy/pull/16503))
- `Literal[...]` 안에서 `+N`을 허용합니다 (Spencer Brown, PR [16910](https://github.com/python/mypy/pull/16910))
- 실험적: `type[...]` 안의 TypedDict를 지원합니다 (Marc Mueller, PR [16963](https://github.com/python/mypy/pull/16963))
- 실험적: `type[...]`에서 선택적 키가 있는 TypedDict의 문제를 수정했습니다 (Marc Mueller, PR [17068](https://github.com/python/mypy/pull/17068))

### Typeshed 업데이트

표준 라이브러리 typeshed 스텁 변경 사항의 전체 목록은 [git log](https://github.com/python/typeshed/commits/main?after=6dda799d8ad1d89e0f8aad7ac41d2d34bd838ace+0&branch=main&path=stdlib)를 참고하세요.

### Mypy 1.10.1

- 서드파티 라이브러리를 제거한 뒤 캐시를 사용한 실행에서의 오류 보고를 수정했습니다 (Shantanu, PR [17420](https://github.com/python/mypy/pull/17420))

### 감사의 말

이번 릴리스에 기여한 모든 mypy 기여자에게 감사드립니다.

- Alex Waygood
- Ali Hamdan
- Edward Paget
- Evgeniy Slobodkin
- Hashem
- hesam
- Hugo van Kemenade
- Ihor
- James Braza
- Jelle Zijlstra
- jhance
- Jukka Lehtosalo
- Loïc Simon
- Marc Mueller
- Matthieu Devlin
- Michael R. Crusoe
- Nikita Sobolev
- Oskari Lehto
- Riccardo Di Maio
- Richard Si
- roberfi
- Roman Solomatin
- Sam Xifaras
- Shantanu
- Spencer Brown
- Srinivas Lade
- Tamir Duberstein
- youkaichao

mypy 개발을 지원해 준 제 고용주 Dropbox에도 감사드립니다.

## Mypy 1.9

방금 mypy 1.9를 Python Package Index([PyPI](https://pypi.org/project/mypy/))에 업로드했습니다. Mypy는 Python용 정적 타입 검사기입니다. 이번 릴리스에는 새 기능, 성능 개선, 버그 수정이 포함되어 있습니다. 다음과 같이 설치할 수 있습니다.

```text
python3 -m pip install -U mypy
```

이번 릴리스의 전체 문서는 [Read the Docs](http://mypy.readthedocs.io)에서 읽을 수 있습니다.

### 호환성을 깨는 변경 사항

mypy 1.9에서 사용하는 typeshed 버전이 3.7을 지원하지 않으므로 mypy 1.9도 이를 지원하지 않습니다. (Jared Hance, PR [16883](https://github.com/python/mypy/pull/16883))

올해 후반에 [지역 부분 타입](https://mypy.readthedocs.io/en/stable/command_line.html#cmdoption-mypy-local-partial-types)(`--local-partial-types` 플래그로 활성화)을 기본으로 활성화할 계획입니다. 이 변경은 몇 년 전에 발표되었지만 이제 드디어 이루어집니다. 이는 하위 호환성을 깨는 큰 변경이므로, 아마도 다가오는 mypy 2.0 릴리스의 일부로 포함할 것입니다. 이로써 데몬 방식과 비데몬 방식의 mypy 실행이 기본적으로 같은 동작을 하게 됩니다.

지역 부분 타입은 mypy 설정 파일에서도 활성화할 수 있습니다.

```python
local_partial_types = True
```

프로젝트가 `--local-partial-types`를 사용하도록 더 쉽게 마이그레이션할 수 있는 도구를 제공하는 방안을 검토하고 있지만, 이것이 실용적인지는 아직 분명하지 않습니다. 마이그레이션에는 보통 모듈 수준과 클래스 수준 변수에 명시적 타입 어노테이션을 추가하는 작업이 필요합니다.

### 타입 매개변수 기본값의 기본 지원(PEP 696)

이번 릴리스에는 타입 매개변수 기본값([PEP 696](https://peps.python.org/pep-0696))에 대한 새로운 실험적 지원이 포함되어 있습니다. 꼭 사용해 보세요! 이 기능 기여: Marc Mueller.

이 기능은 다음 Python 기능 릴리스(3.13)에서 공식적으로 도입될 예정이므로, 지금은 기본값을 사용하려면 `typing_extensions`에서 `TypeVar`, `ParamSpec` 또는 `TypeVarTuple`을 임포트해야 합니다.

PEP에서 가져와 수정한 다음 예제는 `BotT`의 기본값을 정의합니다.

```python
from typing import Generic
from typing_extensions import TypeVar

class Bot: ...

BotT = TypeVar("BotT", bound=Bot, default=Bot)

class Context(Generic[BotT]):
    bot: BotT

class MyBot(Bot): ...

# type is Bot (the default)
reveal_type(Context().bot)
# type is MyBot
reveal_type(Context[MyBot]().bot)
```

### 타입 검사 개선

- 오버로드에 대해 누락된 타입 저장을 수정했습니다 (Marc Mueller, PR [16803](https://github.com/python/mypy/pull/16803))
- `'WriteToConn' object has no attribute 'flush'`를 수정했습니다 (Charlie Denton, PR [16801](https://github.com/python/mypy/pull/16801))
- TypeAlias 오류 메시지를 개선했습니다 (Marc Mueller, PR [16831](https://github.com/python/mypy/pull/16831))
- `type[None]`을 포함하는 유니언의 타입 좁히기를 지원합니다 (Christoph Tyralla, PR [16315](https://github.com/python/mypy/pull/16315))
- 클래스의 기반 타입으로 TypedDict 함수형 구문을 지원합니다 (anniel-stripe, PR [16703](https://github.com/python/mypy/pull/16703))
- 여러 줄로 된 따옴표 어노테이션을 허용합니다 (Shantanu, PR [16765](https://github.com/python/mypy/pull/16765))
- `Literal`에서 단항 +를 허용합니다 (Jelle Zijlstra, PR [16729](https://github.com/python/mypy/pull/16729))
- 정적 메서드의 반환 타입에서 타입 변수를 치환합니다 (Kouroche Bouchiat, PR [16670](https://github.com/python/mypy/pull/16670))
- TypeVarTuple을 불변적인 것으로 간주합니다 (Marc Mueller, PR [16759](https://github.com/python/mypy/pull/16759))
- `attrs` 플러그인의 `field()`에 `alias` 지원을 추가했습니다 (Nikita Sobolev, PR [16610](https://github.com/python/mypy/pull/16610))
- attrs의 해시 가능 여부 감지를 개선했습니다 (Tin Tvrtković, PR [16556](https://github.com/python/mypy/pull/16556))

### 성능 개선

- 함수 타입 변수를 찾는 속도를 높였습니다 (Jukka Lehtosalo, PR [16562](https://github.com/python/mypy/pull/16562))

### 문서 업데이트

- “mypy –help”에 `--enable-incomplete-feature`가 지원하는 값을 문서화했습니다 (Froger David, PR [16661](https://github.com/python/mypy/pull/16661))
- 새로운 타입 시스템 토론 링크를 업데이트했습니다 (thomaswhaley, PR [16841](https://github.com/python/mypy/pull/16841))
- 치트 시트에 누락된 클래스 인스턴스화를 추가했습니다 (Aleksi Tarvainen, PR [16817](https://github.com/python/mypy/pull/16817))
- `--no-strict-optional`이 얼마나 해로운지 문서화했습니다 (Shantanu, PR [16731](https://github.com/python/mypy/pull/16731))
- 지역 부분 타입에 관한 mypy 데몬 문서의 참고 사항을 개선했습니다 (Makonnen Makonnen, PR [16782](https://github.com/python/mypy/pull/16782))
- 번호 매기기 오류를 수정했습니다 (Stefanie Molin, PR [16838](https://github.com/python/mypy/pull/16838))
- 문서를 여러모로 개선했습니다 (Shantanu, PR [16836](https://github.com/python/mypy/pull/16836))

### Stubtest 개선

- 스텁에 비공개 함수/메서드 매개변수가 없으면 이를 무시합니다(비공개 매개변수 이름은 밑줄 하나로 시작하며 기본값이 있습니다) (PR [16507](https://github.com/python/mypy/pull/16507))
- 새로운 프로토콜 던더를 무시합니다 (Alex Waygood, PR [16895](https://github.com/python/mypy/pull/16895))
- 비공개 매개변수를 생략할 수 있습니다 (Sebastian Rittau, PR [16507](https://github.com/python/mypy/pull/16507))
- 열거형 멤버를 “…”로 설정하는 기능의 지원을 추가했습니다 (Jelle Zijlstra, PR [16807](https://github.com/python/mypy/pull/16807))
- 심볼 테이블 로직을 조정했습니다 (Shantanu, PR [16823](https://github.com/python/mypy/pull/16823))
- 오버로드 해석에서 위치 전용 처리를 수정했습니다 (Shantanu, PR [16750](https://github.com/python/mypy/pull/16750))

### Stubgen 개선

- TypeVarTuple의 별표 언팩에서 발생하던 비정상 종료를 수정했습니다 (Ali Hamdan, PR [16869](https://github.com/python/mypy/pull/16869))
- 모든 곳에서 PEP 604 유니언을 사용합니다 (Ali Hamdan, PR [16519](https://github.com/python/mypy/pull/16519))
- 프로퍼티 deleter를 무시하지 않습니다 (Ali Hamdan, PR [16781](https://github.com/python/mypy/pull/16781))
- `staticmethod`의 타입 스텁 생성을 지원합니다 (WeilerMarcel, PR [14934](https://github.com/python/mypy/pull/14934))

### 감사의 말

​이번 릴리스에 기여한 모든 mypy 기여자에게 감사드립니다.

- Aleksi Tarvainen
- Alex Waygood
- Ali Hamdan
- anniel-stripe
- Charlie Denton
- Christoph Tyralla
- Dheeraj
- Fabian Keller
- Fabian Lewis
- Froger David
- Ihor
- Jared Hance
- Jelle Zijlstra
- Jukka Lehtosalo
- Kouroche Bouchiat
- Lukas Geiger
- Maarten Huijsmans
- Makonnen Makonnen
- Marc Mueller
- Nikita Sobolev
- Sebastian Rittau
- Shantanu
- Stefanie Molin
- Stephen Morton
- thomaswhaley
- Tin Tvrtković
- WeilerMarcel
- Wesley Collin Wright
- zipperer

mypy 개발을 지원해 준 제 고용주 Dropbox에도 감사드립니다.

## Mypy 1.8

방금 mypy 1.8을 Python Package Index([PyPI](https://pypi.org/project/mypy/))에 업로드했습니다. Mypy는 Python용 정적 타입 검사기입니다. 이번 릴리스에는 새 기능, 성능 개선, 버그 수정이 포함되어 있습니다. 다음과 같이 설치할 수 있습니다.

```text
python3 -m pip install -U mypy
```

이번 릴리스의 전체 문서는 [Read the Docs](http://mypy.readthedocs.io)에서 읽을 수 있습니다.

### 타입 검사 개선

- 타입 중 하나라도 final이면 isinstance 검사에서 타입을 교차시키지 않습니다 (Christoph Tyralla, PR [16330](https://github.com/python/mypy/pull/16330))
- `__bool__`이 없는 `@final` 클래스에는 거짓으로 평가되는 인스턴스가 있을 수 없음을 감지합니다 (Ilya Priven, PR [16566](https://github.com/python/mypy/pull/16566))
- 추가 키워드가 있는 `TypedDict` 클래스를 허용하지 않습니다 (Nikita Sobolev, PR [16438](https://github.com/python/mypy/pull/16438))
- `NamedTuple`에 클래스 수준 키워드를 허용하지 않습니다 (Nikita Sobolev, PR [16526](https://github.com/python/mypy/pull/16526))
- 부정확한 제약 조건의 처리를 더 견고하게 만들었습니다 (Ivan Levkivskyi, PR [16502](https://github.com/python/mypy/pull/16502))
- 제네릭 TypedDict를 확장할 때의 엄격한 옵셔널을 수정했습니다 (Ivan Levkivskyi, PR [16398](https://github.com/python/mypy/pull/16398))
- PEP 695 구문 요소에 type ignore를 허용합니다 (Shantanu, PR [16608](https://github.com/python/mypy/pull/16608))
- `TypedDict`와 `NamedTuple`에서 `type_check_only` 지원을 활성화했습니다 (Nikita Sobolev, PR [16469](https://github.com/python/mypy/pull/16469))

### 성능 개선

- 특수 형식 할당 분석에 빠른 경로를 추가했습니다 (Jukka Lehtosalo, PR [16561](https://github.com/python/mypy/pull/16561))

### 오류 보고 개선

- 플러그인 오류 코드에는 문서 링크를 표시하지 않습니다 (Ivan Levkivskyi, PR [16383](https://github.com/python/mypy/pull/16383))
- `super` 검사의 오류 메시지를 개선하고 테스트를 추가했습니다 (Nikita Sobolev, PR [16393](https://github.com/python/mypy/pull/16393))
- 가변 공변 재정의에 대한 오류 코드를 추가했습니다 (Ivan Levkivskyi, PR [16399](https://github.com/python/mypy/pull/16399))

### Stubgen 개선

- 함수 시그니처의 단순한 기본값을 보존합니다 (Ali Hamdan, PR [15355](https://github.com/python/mypy/pull/15355))
- 출력에 `__all__`을 포함합니다 (Jelle Zijlstra, PR [16356](https://github.com/python/mypy/pull/16356))
- pybind11 및 mypy 1.7과 관련된 stubgen 회귀 문제를 수정했습니다 (Chad Dombrova, PR [16504](https://github.com/python/mypy/pull/16504))

### Stubtest 개선

- 표현할 수 없는 기본값의 처리를 개선했습니다 (Jelle Zijlstra, PR [16433](https://github.com/python/mypy/pull/16433))
- 스텁에 함수가 없을 때 더 유용한 오류를 출력합니다 (Alex Waygood, PR [16517](https://github.com/python/mypy/pull/16517))
- `@type_check_only` 데코레이터를 지원합니다 (Nikita Sobolev, PR [16422](https://github.com/python/mypy/pull/16422))
- 누락된 `__del__`에 대해 경고합니다 (Shantanu, PR [16456](https://github.com/python/mypy/pull/16456))
- `final`과 `deprecated`의 일부 사용에서 발생하던 비정상 종료를 수정했습니다 (Shantanu, PR [16457](https://github.com/python/mypy/pull/16457))

### 비정상 종료 수정

- `Callable[[Unpack[Tuple[Any, ...]]], Any]`에 대한 타입 별칭에서 발생하던 비정상 종료를 수정했습니다 (Alex Waygood, PR [16541](https://github.com/python/mypy/pull/16541))
- `__call__`의 TypeGuard에서 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [16516](https://github.com/python/mypy/pull/16516))
- 메서드 안의 유효하지 않은 열거형에서 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [16511](https://github.com/python/mypy/pull/16511))
- TypedDict에서 임포트되지 않은 Any 때문에 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [16510](https://github.com/python/mypy/pull/16510))

### 문서 업데이트

- soft-error-limit 기본값을 -1로 업데이트했습니다 (Sveinung Gundersen, PR [16542](https://github.com/python/mypy/pull/16542))
- Sphinx 7.x를 지원합니다 (Michael R. Crusoe, PR [16460](https://github.com/python/mypy/pull/16460))

### 그 밖의 주요 변경과 수정

- mypy가 파일별 결과를 담은 junit 파일을 출력할 수 있게 했습니다 (Matthew Wright, PR [16388](https://github.com/python/mypy/pull/16388))

### Typeshed 업데이트

표준 라이브러리 typeshed 스텁 변경 사항의 전체 목록은 [git log](https://github.com/python/typeshed/commits/main?after=4a854366e03dee700109f8e758a08b2457ea2f51+0&branch=main&path=stdlib)를 참고하세요.

### 감사의 말

​이번 릴리스에 기여한 모든 mypy 기여자에게 감사드립니다.

- Alex Waygood
- Ali Hamdan
- Chad Dombrova
- Christoph Tyralla
- Ilya Priven
- Ivan Levkivskyi
- Jelle Zijlstra
- Jukka Lehtosalo
- Marcel Telka
- Matthew Wright
- Michael R. Crusoe
- Nikita Sobolev
- Ole Peder Brandtzæg
- robjhornby
- Shantanu
- Sveinung Gundersen
- Valentin Stanciu

mypy 개발을 지원해 준 제 고용주 Dropbox에도 감사드립니다.

게시: Wesley Collin Wright

## Mypy 1.7

방금 mypy 1.7을 Python Package Index([PyPI](https://pypi.org/project/mypy/))에 업로드했습니다. Mypy는 Python용 정적 타입 검사기입니다. 이번 릴리스에는 새 기능, 성능 개선, 버그 수정이 포함되어 있습니다. 다음과 같이 설치할 수 있습니다.

```text
python3 -m pip install -U mypy
```

이번 릴리스의 전체 문서는 [Read the Docs](http://mypy.readthedocs.io)에서 읽을 수 있습니다.

### `**kwargs` 타입 지정에 TypedDict 사용

이제 Mypy는 `**kwargs` 인자를 어노테이션하기 위해 TypedDict 타입과 함께 `Unpack[...]`을 사용하는 기능을 기본으로 지원합니다. 예시:

```python
# Or 'from typing_extensions import ...'
from typing import TypedDict, Unpack

class Person(TypedDict):
    name: str
    age: int

def foo(**kwargs: Unpack[Person]) -> None:
    ...

foo(name="x", age=1)  # Ok
foo(name=1)  # Error
```

위의 `foo` 정의는 키워드 전용 인자 `name`과 `age`가 있는 아래 정의와 동등합니다.

```python
def foo(*, name: str, age: int) -> None:
    ...
```

자세한 내용은 [PEP 692](https://peps.python.org/pep-0692/)를 참고하세요. 현재 버전의 PEP와 달리 mypy는 `Unpack[SomeTypedDict]`가 있는 시그니처를 항상 명시적 키워드 인자로 펼친 형태와 동등하게 취급하며, TypedDict 인자에 대한 특별한 타입 검사 규칙은 없다는 점에 유의하세요.

기여: Ivan Levkivskyi, 2022년 (PR [13471](https://github.com/python/mypy/pull/13471)).

### TypeVarTuple 지원 활성화(실험적)

이제 Mypy는 가변 길이 제네릭(TypeVarTuple) 지원을 실험적 기능으로 기본 활성화합니다. 자세한 내용은 [PEP 646](https://peps.python.org/pep-0646/)을 참고하세요.

TypeVarTuple은 Jared Hance와 Ivan Levkivskyi가 Jukka Lehtosalo의 도움을 받아 여러 mypy 릴리스에 걸쳐 구현했습니다.

이번 릴리스에 포함된 변경 사항:

- 언팩이 있는 튜플 타입 문맥의 처리를 수정했습니다 (Ivan Levkivskyi, PR [16444](https://github.com/python/mypy/pull/16444))
- 오버로드 제약 조건을 검사할 때 TypeVarTuple을 처리합니다 (robjhornby, PR [16428](https://github.com/python/mypy/pull/16428))
- Unpack/TypeVarTuple 지원을 활성화했습니다 (Ivan Levkivskyi, PR [16354](https://github.com/python/mypy/pull/16354))
- 언팩 호출의 특수 처리에서 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [16381](https://github.com/python/mypy/pull/16381))
- 가변 길이 타입 지원을 마지막으로 다듬었습니다 (Ivan Levkivskyi, PR [16334](https://github.com/python/mypy/pull/16334))
- 같은 콜러블에서 PEP-646과 PEP-692를 함께 지원합니다 (Ivan Levkivskyi, PR [16294](https://github.com/python/mypy/pull/16294))
- 가변 길이 타입의 새로운 `*` 구문을 지원합니다 (Ivan Levkivskyi, PR [16242](https://github.com/python/mypy/pull/16242))
- 인자가 비어 있는 가변 길이 인스턴스를 올바르게 처리합니다 (Ivan Levkivskyi, PR [16238](https://github.com/python/mypy/pull/16238))
- 가변 길이 타입의 런타임 타입 적용을 올바르게 처리합니다 (Ivan Levkivskyi, PR [16240](https://github.com/python/mypy/pull/16240))
- 가변 길이 튜플의 패킹/언패킹을 지원합니다 (Ivan Levkivskyi, PR [16205](https://github.com/python/mypy/pull/16205))
- 가변 길이 호출과 인덱싱 지원을 개선했습니다 (Ivan Levkivskyi, PR [16131](https://github.com/python/mypy/pull/16131))
- 사용자 정의 가변 길이 타입의 서브타이핑과 추론을 지원합니다 (Ivan Levkivskyi, PR [16076](https://github.com/python/mypy/pull/16076))
- 가변 길이 타입의 타입 분석을 완성했습니다 (Ivan Levkivskyi, PR [15991](https://github.com/python/mypy/pull/15991))

### Mypyc 의존성을 설치하는 새로운 방법

(mypy뿐 아니라) mypyc에 필요한 패키지 의존성을 설치하려면 이제 `mypy` 대신 `mypy[mypyc]`를 설치해야 합니다.

```python
python3 -m pip install -U 'mypy[mypyc]'
```

Mypy는 mypyc보다 사용자가 훨씬 많으므로, mypyc 의존성을 항상 설치하면 불필요한 의존성까지 설치되는 경우가 많습니다.

이 변경 기여: Shantanu (PR [16229](https://github.com/python/mypy/pull/16229)).

### 재내보내기에 대한 새로운 규칙

Mypy는 더 이상 `import a.b as b`와 같은 임포트를 명시적 재내보내기로 간주하지 않습니다. 이전 동작은 일관성이 없고 뜻밖이라고 볼 만했습니다. 이는 `types-six`의 이전 버전과 같은 일부 스텁 패키지에 영향을 줄 수 있습니다. 해당 임포트를 재내보내기로 취급하는 것이 의도였다면 임포트를 `from a import b as b`로 바꾸면 됩니다.

이 변경 기여: Anders Kaseorg (PR [14086](https://github.com/python/mypy/pull/14086)).

### 타입 추론 개선

최근 mypy에 도입되었지만 기본으로 활성화되지는 않았던 새로운 타입 추론 알고리즘이 이제 기본으로 활성화됩니다. 특히 인자 자체도 제네릭 콜러블인 제네릭 콜러블 호출의 타입 추론이 개선됩니다. `--old-type-inference`를 사용하여 새 동작을 비활성화할 수 있습니다.

새 알고리즘은 (드물게) 다른 오류 메시지나 다른 오류 코드를 내거나, 다른 줄에 오류를 보고할 수 있습니다. 이는 제네릭 타입을 잘못 사용한 경우에 일어날 가능성이 더 높습니다.

새로운 타입 추론 알고리즘 기여: Ivan Levkivskyi. PR [16345](https://github.com/python/mypy/pull/16345)에서 이를 기본으로 활성화했습니다.

### len()을 사용한 튜플 타입 좁히기

이제 Mypy는 `len()` 검사를 사용하여 튜플 타입을 좁힐 수 있습니다. 예시:

```python
def f(t: tuple[int, int] | tuple[int, int, int]) -> None:
    if len(t) == 2:
        a, b = t   # Ok
    ...
```

이 기능 기여: Ivan Levkivskyi (PR [16237](https://github.com/python/mypy/pull/16237)).

### 더 정밀한 튜플 길이(실험적)

Mypy는 `--enable-incomplete-feature=PreciseTupleTypes`를 통해 튜플 타입 길이에 대한 더 정밀한 검사를 실험적으로 지원합니다. 자세한 내용은 [문서](https://mypy.readthedocs.io/en/latest/command_line.html#enabling-incomplete-experimental-features)를 참고하세요.

더 넓게는, 커뮤니티의 피드백이 도움이 될 실험적 기능을 도입하는 데 `--enable-incomplete-feature`를 사용할 계획입니다.

이 기능 기여: Ivan Levkivskyi (PR [16237](https://github.com/python/mypy/pull/16237)).

### Mypy 변경 이력

이제 mypy Git 저장소에서 [변경 이력](https://github.com/python/mypy/blob/master/CHANGELOG.md)을 관리합니다. 이는 [mypy 릴리스 블로그 게시물](https://mypy-lang.blogspot.com/)의 내용을 그대로 반영합니다. 릴리스 블로그 게시물도 계속 게시할 것입니다. 앞으로 릴리스 블로그 게시물은 릴리스 날짜가 가까워지면 변경 이력을 바탕으로 작성됩니다.

기여: Shantanu (PR [16280](https://github.com/python/mypy/pull/16280)).

### Mypy 데몬 개선

- 삭제된 하위 모듈 때문에 발생하던 데몬의 비정상 종료를 수정했습니다 (Jukka Lehtosalo, PR [16370](https://github.com/python/mypy/pull/16370))
- –export-types를 사용할 때 dmypy의 파일 다시 불러오기를 수정했습니다 (Ivan Levkivskyi, PR [16359](https://github.com/python/mypy/pull/16359))
- Windows에서 dmypy inspect를 수정했습니다 (Ivan Levkivskyi, PR [16355](https://github.com/python/mypy/pull/16355))
- 네임스페이스 패키지에 대한 dmypy inspect를 수정했습니다 (Ivan Levkivskyi, PR [16357](https://github.com/python/mypy/pull/16357))
- 제네릭 함수에서 반환 타입이 옵셔널로 바뀌는 경우를 수정했습니다 (Jukka Lehtosalo, PR [16342](https://github.com/python/mypy/pull/16342))
- 모듈 수준 `__getattr__`와 관련된 데몬의 오탐을 수정했습니다 (Jukka Lehtosalo, PR [16292](https://github.com/python/mypy/pull/16292))
- ABC와 관련된 데몬의 비정상 종료를 수정했습니다 (Jukka Lehtosalo, PR [16275](https://github.com/python/mypy/pull/16275))
- dmypy 출력을 마지막에 한꺼번에 쏟아 내는 대신 스트리밍합니다 (Valentin Stanciu, PR [16252](https://github.com/python/mypy/pull/16252))
- 모든 dmypy 오류가 표시되도록 합니다 (Valentin Stanciu, PR [16250](https://github.com/python/mypy/pull/16250))

### Mypyc 개선

- 중복된 함수 정의에 대해 오류를 발생시킵니다 (Jukka Lehtosalo, PR [16309](https://github.com/python/mypy/pull/16309))
- 도달할 수 없는 문에서 비정상 종료하지 않습니다 (Jukka Lehtosalo, PR [16311](https://github.com/python/mypy/pull/16311))
- 중첩 함수에서 순환 참조를 방지합니다 (Jukka Lehtosalo, PR [16268](https://github.com/python/mypy/pull/16268))
- 새 Python에서 내부 함수의 `__dict__`에 직접 접근하는 문제를 수정했습니다 (Shantanu, PR [16084](https://github.com/python/mypy/pull/16084))
- 튜플 패킹과 언패킹을 더 효율적으로 만들었습니다 (Jukka Lehtosalo, PR [16022](https://github.com/python/mypy/pull/16022))

### 오류 보고 개선

- CPython과 일치하도록 별표 표현식 오류 메시지를 업데이트했습니다 (Cibin Mathew, PR [16304](https://github.com/python/mypy/pull/16304))
- “Maybe you forgot to use await” 참고 메시지의 오류 코드를 수정했습니다 (Jelle Zijlstra, PR [16203](https://github.com/python/mypy/pull/16203))
- 안전하지 않은 오버로드에 `[misc]` 대신 `[unsafe-overload]` 오류 코드를 사용합니다 (Randolf Scholz, PR [16061](https://github.com/python/mypy/pull/16061))
- void 함수와 관련된 오류 메시지의 문구를 바꿨습니다 (Albert Tugushev, PR [15876](https://github.com/python/mypy/pull/15876))
- 메시지에서 바텀 타입을 Never로 표현합니다 (Shantanu, PR [15996](https://github.com/python/mypy/pull/15996))
- AsyncIterator의 호환되지 않는 반환 타입에 대한 힌트를 추가했습니다 (Ilya Priven, PR [15883](https://github.com/python/mypy/pull/15883))
- 런타임 패키지가 이제 타입을 함께 제공하는 경우 스텁 패키지를 제안하지 않습니다 (Alex Waygood, PR [16226](https://github.com/python/mypy/pull/16226))

### 성능 개선

- 타입 인자 검사 속도를 높였습니다 (Jukka Lehtosalo, PR [16353](https://github.com/python/mypy/pull/16353))
- self 타입 검사에 빠른 경로를 추가했습니다 (Jukka Lehtosalo, PR [16352](https://github.com/python/mypy/pull/16352))
- 파일이 typeshed 파일인지에 대한 정보를 캐시합니다 (Jukka Lehtosalo, PR [16351](https://github.com/python/mypy/pull/16351))
- 필요하지 않을 때는 로깅 호출에서 비용이 큰 `repr()`를 건너뜁니다 (Jukka Lehtosalo, PR [16350](https://github.com/python/mypy/pull/16350))

### Attrs와 데이터클래스 개선

- `dataclass.replace`: 변환된 클래스를 허용합니다 (Ilya Priven, PR [15915](https://github.com/python/mypy/pull/15915))
- `dataclass.replace`: typeshed 시그니처로 넘어갑니다 (Ilya Priven, PR [15962](https://github.com/python/mypy/pull/15962))
- `dataclass_transform` 동작을 문서화했습니다 (Ilya Priven, PR [16017](https://github.com/python/mypy/pull/16017))
- `attrs`: fields 타입 검사를 제거했습니다 (Ilya Priven, PR [15983](https://github.com/python/mypy/pull/15983))
- `attrs`, `dataclasses`: 기반 클래스가 슬롯을 강제하지 않으면 강제하지 않습니다 (Ilya Priven, PR [15976](https://github.com/python/mypy/pull/15976))
- 데이터클래스 필드와 프로퍼티의 충돌에서 발생하던 비정상 종료를 수정했습니다 (Nikita Sobolev, PR [16147](https://github.com/python/mypy/pull/16147))

### Stubgen 개선

- 스텁을 utf-8 인코딩으로 기록합니다 (Jørgen Lind, PR [16329](https://github.com/python/mypy/pull/16329))
- 의미 분석 모드에서 프로퍼티 setter가 누락되던 문제를 수정했습니다 (Ali Hamdan, PR [16303](https://github.com/python/mypy/pull/16303))
- C 확장과 순수 Python 스텁 생성기를 객체 지향 설계로 통합했습니다 (Chad Dombrova, PR [15770](https://github.com/python/mypy/pull/15770))
- 생성된 임포트에 대한 여러 문제를 수정했습니다 (Ali Hamdan, PR [15624](https://github.com/python/mypy/pull/15624))
- 유효한 데이터클래스 스텁을 생성합니다 (Ali Hamdan, PR [15625](https://github.com/python/mypy/pull/15625))

### 비정상 종료 수정

- 메서드 안의 TypedDict에서 발생하던 증분 모드의 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [16364](https://github.com/python/mypy/pull/16364))
- TypedDict의 별표 언팩에서 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [16116](https://github.com/python/mypy/pull/16116))
- 증분 모드에서 잘못된 형식의 TypedDict 때문에 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [16115](https://github.com/python/mypy/pull/16115))
- 네임스페이스 패키지에 대한 보고서를 생성할 때 발생하던 비정상 종료를 수정했습니다 (Shantanu, PR [16019](https://github.com/python/mypy/pull/16019))
- 오타가 있는 오류 코드 설정을 파싱할 때 발생하던 비정상 종료를 수정했습니다 (Shantanu, PR [16005](https://github.com/python/mypy/pull/16005))
- `__post_init__()` 내부 오류를 수정했습니다 (Ilya Priven, PR [16080](https://github.com/python/mypy/pull/16080))

### 문서 업데이트

- README에서 명령을 더 쉽게 복사할 수 있게 했습니다 (Hamir Mahal, PR [16133](https://github.com/python/mypy/pull/16133))
- `[overload-overlap]` 오류 코드를 문서화하고 이름을 변경했습니다 (Shantanu, PR [16074](https://github.com/python/mypy/pull/16074))
- `--force-uppercase-builtins`와 `--force-union-syntax`를 문서화했습니다 (Nikita Sobolev, PR [16049](https://github.com/python/mypy/pull/16049))
- `force_union_syntax`와 `force_uppercase_builtins`를 문서화했습니다 (Nikita Sobolev, PR [16048](https://github.com/python/mypy/pull/16048))
- 심볼 간의 관계를 추적하지 않는다는 점을 문서화했습니다 (Ilya Priven, PR [16018](https://github.com/python/mypy/pull/16018))

### 그 밖의 주요 변경과 수정

- 좁혀진 타입을 람다 표현식에 전파합니다 (Ivan Levkivskyi, PR [16407](https://github.com/python/mypy/pull/16407))
- `setuptools._distutils`에서 임포트하지 않습니다 (Shantanu, PR [16348](https://github.com/python/mypy/pull/16348))
- 재귀 별칭 플래그를 삭제했습니다 (Ivan Levkivskyi, PR [16346](https://github.com/python/mypy/pull/16346))
- 콜러블에 엄밀한 서브타이핑(proper subtyping)을 올바르게 사용합니다 (Ivan Levkivskyi, PR [16343](https://github.com/python/mypy/pull/16343))
- 상한을 추론 폴백으로 더 일관되게 사용합니다 (Ivan Levkivskyi, PR [16344](https://github.com/python/mypy/pull/16344))
- `[unimported-reveal]` 오류 코드를 추가했습니다 (Nikita Sobolev, PR [16271](https://github.com/python/mypy/pull/16271))
- `TypedDict`에 `|=`와 `|` 연산자 지원을 추가했습니다 (Nikita Sobolev, PR [16249](https://github.com/python/mypy/pull/16249))
- Parameters의 가변성(variance) 규칙을 명확히 했습니다 (Ivan Levkivskyi, PR [16302](https://github.com/python/mypy/pull/16302))
- `typing_extensions.NewType`을 올바르게 인식합니다 (Ganden Schaffner, PR [16298](https://github.com/python/mypy/pull/16298))
- 타입 맵이 누락된 경우의 부분 정의(partially defined) 검사를 수정했습니다 (Shantanu, PR [15995](https://github.com/python/mypy/pull/15995))
- SPDX 라이선스 식별자를 사용합니다 (Nikita Sobolev, PR [16230](https://github.com/python/mypy/pull/16230))
- 클래스 본문에서 `__qualname__`과 `__module__`을 사용할 수 있게 했습니다 (Anthony Sottile, PR [16215](https://github.com/python/mypy/pull/16215))
- stubtest: 스텁의 인자가 키워드 전용이어야 할 때 힌트를 제공합니다 (Alex Waygood, PR [16210](https://github.com/python/mypy/pull/16210))
- 튜플 슬라이스가 폴백을 전파하지 않도록 했습니다 (Thomas Grainger, PR [16154](https://github.com/python/mypy/pull/16154))
- 오버로드에 대한 타입 객체 처리의 일부 사례를 수정했습니다 (Shantanu, PR [16168](https://github.com/python/mypy/pull/16168))
- 바다코끼리 연산자와 빈 컬렉션의 상호작용을 수정했습니다 (Ivan Levkivskyi, PR [16197](https://github.com/python/mypy/pull/16197))
- 추론 중에 타입 변수가 실제 타입으로 나타나면 그 상한을 사용합니다 (Ivan Levkivskyi, PR [16178](https://github.com/python/mypy/pull/16178))
- 상한을 추론의 폴백 해로 사용합니다 (Ivan Levkivskyi, PR [16184](https://github.com/python/mypy/pull/16184))
- 빈 컬렉션의 타입 추론을 특수 처리합니다 (Ivan Levkivskyi, PR [16122](https://github.com/python/mypy/pull/16122))
- Callable 타입에서 TypedDict 언패킹을 허용합니다 (Ivan Levkivskyi, PR [16083](https://github.com/python/mypy/pull/16083))
- 제네릭 self가 있는 오버로드된 `__call__`의 추론을 수정했습니다 (Shantanu, PR [16053](https://github.com/python/mypy/pull/16053))
- 제네릭 클래스에서 동적 클래스 훅을 호출합니다 (Petter Friberg, PR [16052](https://github.com/python/mypy/pull/16052))
- 속성 접근을 통해 암시적으로 내보낸 타입을 보존합니다 (Shantanu, PR [16129](https://github.com/python/mypy/pull/16129))
- stubtest 버그를 수정했습니다 (Alex Waygood)
- `tuple[Any, ...]` 서브타이핑을 수정했습니다 (Shantanu, PR [16108](https://github.com/python/mypy/pull/16108))
- 자명한 Callable 접미부를 관대하게 처리합니다 (Ivan Levkivskyi, PR [15913](https://github.com/python/mypy/pull/15913))
- 플러그인을 위한 `add_overloaded_method_to_class` 헬퍼를 추가했습니다 (Nikita Sobolev, PR [16038](https://github.com/python/mypy/pull/16038))
- `misc/proper_plugin.py`를 `mypy`의 일부로 함께 제공합니다 (Nikita Sobolev, PR [16036](https://github.com/python/mypy/pull/16036))
- match 문의 `case Any()`를 수정했습니다 (DS/Charlie, PR [14479](https://github.com/python/mypy/pull/14479))
- 이터러블 로직을 더 일관되게 만들었습니다 (Shantanu, PR [16006](https://github.com/python/mypy/pull/16006))
- `__call__`이 있는 프로퍼티의 추론을 수정했습니다 (Shantanu, PR [15926](https://github.com/python/mypy/pull/15926))

### Typeshed 업데이트

표준 라이브러리 typeshed 스텁 변경 사항의 전체 목록은 [git log](https://github.com/python/typeshed/commits/main?after=4a854366e03dee700109f8e758a08b2457ea2f51+0&branch=main&path=stdlib)를 참고하세요.

### 감사의 말

이번 릴리스에 기여한 모든 mypy 기여자에게 감사드립니다.

- Albert Tugushev
- Alex Waygood
- Ali Hamdan
- Anders Kaseorg
- Anthony Sottile
- Chad Dombrova
- Cibin Mathew
- dinaldoap
- DS/Charlie
- Eli Schwartz
- Ganden Schaffner
- Hamir Mahal
- Ihor
- Ikko Eltociear Ashimine
- Ilya Priven
- Ivan Levkivskyi
- Jelle Zijlstra
- Jukka Lehtosalo
- Jørgen Lind
- KotlinIsland
- Matt Bogosian
- Nikita Sobolev
- Petter Friberg
- Randolf Scholz
- Shantanu
- Thomas Grainger
- Valentin Stanciu

mypy 개발을 지원해 준 제 고용주 Dropbox에도 감사드립니다.

게시: Jukka Lehtosalo

## Mypy 1.6

[2023년 10월 10일 화요일](https://mypy-lang.blogspot.com/2023/10/mypy-16-released.html)

방금 mypy 1.6을 Python Package Index([PyPI](https://pypi.org/project/mypy/))에 업로드했습니다. Mypy는 Python용 정적 타입 검사기입니다. 이번 릴리스에는 새 기능, 성능 개선, 버그 수정이 포함되어 있습니다. 다음과 같이 설치할 수 있습니다.

```text
python3 -m pip install -U mypy
```

이번 릴리스의 전체 문서는 [Read the Docs](http://mypy.readthedocs.io)에서 읽을 수 있습니다.

### 임포트 오류에 대한 오류 하위 코드 도입

이제 Mypy는 임포트 대상이 정적 타입 검사를 지원하지 않는 설치된 라이브러리이고 사용할 수 있는 스텁 파일이 없으면 import-untyped 오류 코드를 사용합니다. 그 밖의 유효하지 않은 임포트에는 import-not-found 오류 코드가 사용됩니다. 둘 다 import 오류 코드의 하위 코드이며, 이전에는 두 종류의 임포트 관련 오류 모두에 import 오류 코드가 사용되었습니다.

스텁이 없는 설치된 라이브러리에 대한 임포트 오류만 무시하려면 –disable-error-code=import-untyped를 사용하세요. 이렇게 하면 예를 들어 임포트 문의 오타에 대한 오류는 mypy가 계속 보고합니다.

–warn-unused-ignore나 –strict를 사용하는 경우, # type: ignore[import]를 사용하여 임포트 오류를 무시하면 mypy가 문제를 보고합니다. 대신 더 구체적인 오류 코드 중 하나를 사용해야 합니다. 그 외의 경우에는 import 오류 코드를 무시하면 계속해서 두 오류가 모두 억제됩니다.

이 기능 기여: Shantanu (PR [15840](https://github.com/python/mypy/pull/15840), PR [14740](https://github.com/python/mypy/pull/14740)).

### Python 3.6 이하를 대상으로 하는 지원 제거

예를 들어 –python-version 3.6으로 mypy를 실행하는 것은 더 이상 지원되지 않습니다. mypy는 꽤 오래전부터 Python 3.6을 제대로 지원하지 않았으며, 이번 변경은 이를 명시적으로 만든 것입니다. 기여: Nikita Sobolev (PR [15668](https://github.com/python/mypy/pull/15668)).

### –disallow-untyped-calls 대상의 선택적 필터링

타입 정보가 없는 라이브러리를 사용할 때 –disallow-untyped-calls를 쓰면 mypy가 그 라이브러리를 사용하는 코드에 대해 많은 오류를 발생시켜 번거로울 수 있었습니다. 이제 예를 들어 –untyped-calls-exclude=acme를 사용하여 acme 패키지에 정의된 함수를 대상으로 하는 호출에 대한 이러한 오류를 비활성화할 수 있습니다. 자세한 내용은 [문서](https://mypy.readthedocs.io/en/latest/command_line.html#cmdoption-mypy-untyped-calls-exclude)를 참고하세요.

이 기능 기여: Ivan Levkivskyi (PR [15845](https://github.com/python/mypy/pull/15845)).

### 콜러블 타입 간의 타입 추론 개선

이제 Mypy는 콜러블 타입의 인자 안에 있는 타입 변수를 더 잘 추론합니다. 예를 들어 이제 다음 코드 조각은 올바르게 타입 검사됩니다.

```python
def f(c: Callable[[T, S], None]) -> Callable[[str, T, S], None]: ...
def g(*x: int) -> None: ...

reveal_type(f(g))  # Callable[[str, int, int], None]
```

기여: Ivan Levkivskyi (PR [15910](https://github.com/python/mypy/pull/15910)).

### 오버로드에서 None과 TypeVar가 겹치는 것으로 간주하지 않음

이제 Mypy는 인자 타입이 None인 오버로드 항목이 타입 변수와 겹치는 것으로 간주하지 않습니다.

```python
@overload
def f(x: None) -> None: ..
@overload
def f(x: T) -> Foo[T]: ...
...
```

이전에는 mypy가 위의 f 정의에 대해 오류를 발생시켰습니다. T의 상한이 object이면 타입 변수의 값이 None일 수 있으므로 이는 약간 안전하지 않습니다. 하지만 흔한 문제를 해결해 주므로 규칙을 조금 완화했습니다.

이 기능 기여: Ivan Levkivskyi (PR [15846](https://github.com/python/mypy/pull/15846)).

### –new-type-inference 개선

mypy 1.5에서 선택적으로 사용할 수 있는 기능으로 도입된 실험적인 새 타입 추론 알고리즘(다형적 추론)에 여러 개선이 이루어졌습니다.

- 제약 조건을 푸는 중의 추이적 폐포 계산을 개선했습니다 (Ivan Levkivskyi, PR [15754](https://github.com/python/mypy/pull/15754))
- –new-type-inference에서 상한과 값 제약 지원을 추가했습니다 (Ivan Levkivskyi, PR [15813](https://github.com/python/mypy/pull/15813))
- –new-type-inference에서 가변 길이 타입을 기본적으로 지원합니다 (Ivan Levkivskyi, PR [15879](https://github.com/python/mypy/pull/15879))
- 다형적 추론: 매개변수 명세와 람다를 지원합니다 (Ivan Levkivskyi, PR [15837](https://github.com/python/mypy/pull/15837))
- –new-type-inference를 추가하면 캐시를 무효화합니다 (Marc Mueller, PR [16059](https://github.com/python/mypy/pull/16059))

**참고:** mypy 1.7에서 –new-type-inference를 기본으로 활성화할 계획입니다. 사용해 보시고 문제가 발생하면 알려 주세요.

### ParamSpec 개선

- ParamSpec을 포함하는 self 타입을 지원합니다 (Ivan Levkivskyi, PR [15903](https://github.com/python/mypy/pull/15903))
- Concatenate에서 “…”를 허용하고 ParamSpec 리터럴을 정리했습니다 (Ivan Levkivskyi, PR [15905](https://github.com/python/mypy/pull/15905))
- 콜백 프로토콜의 ParamSpec 추론을 수정했습니다 (Ivan Levkivskyi, PR [15986](https://github.com/python/mypy/pull/15986))
- 인자에서 ParamSpec 제약 조건을 추론합니다 (Ivan Levkivskyi, PR [15896](https://github.com/python/mypy/pull/15896))
- ParamSpec이 있는 유효하지 않은 타입 변수에서 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [15953](https://github.com/python/mypy/pull/15953))
- ParamSpec 간의 서브타이핑을 수정했습니다 (Ivan Levkivskyi, PR [15892](https://github.com/python/mypy/pull/15892))

### Stubgen 개선

- stubgen에 docstring을 포함하는 옵션을 추가했습니다 (chylek, PR [13284](https://github.com/python/mypy/pull/13284))
- 기본값이 있는 NamedTuple 필드에 필수인 … 초기화 식을 추가했습니다 (Nikita Sobolev, PR [15680](https://github.com/python/mypy/pull/15680))

### Stubtest 개선

- __mypy-replace 오탐을 수정했습니다 (Alex Waygood, PR [15689](https://github.com/python/mypy/pull/15689))
- bytes 열거형 서브클래스의 경계 사례를 수정했습니다 (Alex Waygood, PR [15943](https://github.com/python/mypy/pull/15943))
- typeshed에 표준 라이브러리의 모듈이 누락되어 있으면 오류를 발생시킵니다 (Alex Waygood, PR [15729](https://github.com/python/mypy/pull/15729))
- 누락된 표준 라이브러리 모듈에 대한 새 검사를 수정했습니다 (Alex Waygood, PR [15960](https://github.com/python/mypy/pull/15960))
- stubtest의 enum.Flag 경계 사례를 수정했습니다 (Alex Waygood, PR [15933](https://github.com/python/mypy/pull/15933))

### 문서 개선

- assert_never 헬퍼를 직접 만들도록 권하지 않습니다 (Nikita Sobolev, PR [15947](https://github.com/python/mypy/pull/15947))
- 문서에서 발견된 누락된 참조를 모두 수정했습니다 (Albert Tugushev, PR [15875](https://github.com/python/mypy/pull/15875))
- await-not-async 오류 코드를 문서화했습니다 (Shantanu, PR [15858](https://github.com/python/mypy/pull/15858))
- 오류 코드 비활성화에 관한 문서를 개선했습니다 (Shantanu, PR [15841](https://github.com/python/mypy/pull/15841))

### 그 밖의 주요 변경과 수정

- 지원되지 않는 PEP 695 기능(Python 3.12에 도입)이 적절한 오류 메시지를 내도록 했습니다 (Shantanu, PR [16013](https://github.com/python/mypy/pull/16013))
- –py2 명령줄 인자를 제거했습니다 (Marc Mueller, PR [15670](https://github.com/python/mypy/pull/15670))
- 오류 메시지에서 빈 튜플을 tuple[]에서 tuple[()]로 변경했습니다 (Nikita Sobolev, PR [15783](https://github.com/python/mypy/pull/15783))
- 일부 노드가 지연될 때 발생하던 assert_type 실패를 수정했습니다 (Nikita Sobolev, PR [15920](https://github.com/python/mypy/pull/15920))
- 값 제약이 있는 바인딩되지 않은 TypeVar에 대해 오류를 발생시킵니다 (Nikita Sobolev, PR [15732](https://github.com/python/mypy/pull/15732))
- types-google-cloud-ndb를 지나치게 적극적으로 제안하던 문제를 수정했습니다 (Shantanu, PR [15347](https://github.com/python/mypy/pull/15347))
- == None 및 in (None,) 조건의 타입 좁히기를 수정했습니다 (Marti Raudsepp, PR [15760](https://github.com/python/mypy/pull/15760))
- attrs.fields의 추론을 수정했습니다 (Shantanu, PR [15688](https://github.com/python/mypy/pull/15688))
- “await in non-async function”을 비차단 오류로 만들고 오류 코드를 부여했습니다 (Gregory Santosa, PR [15384](https://github.com/python/mypy/pull/15384))
- 데코레이터가 적용된 오버로드의 기본 지원을 추가했습니다 (Ivan Levkivskyi, PR [15898](https://github.com/python/mypy/pull/15898))
- self 타입과 관련된 TypeVar 회귀 문제를 수정했습니다 (Ivan Levkivskyi, PR [15945](https://github.com/python/mypy/pull/15945))
- 필드가 없는 데이터클래스에 __match_args__를 추가했습니다 (Ali Hamdan, PR [15749](https://github.com/python/mypy/pull/15749))
- dmypy 상세 출력에 stdout과 stderr를 포함합니다 (Valentin Stanciu, PR [15881](https://github.com/python/mypy/pull/15881))
- match 타입 좁히기와 도달 가능성 분석을 개선했습니다 (Shantanu, PR [15882](https://github.com/python/mypy/pull/15882))
- –warn-unreachable에서 Literal을 사용하는 __bool__을 지원합니다 (Jannic Warken, PR [15645](https://github.com/python/mypy/pull/15645))
- 제네릭 @frozen attrs 클래스의 상속을 수정했습니다 (Ilya Priven, PR [15700](https://github.com/python/mypy/pull/15700))
- tuple[type[X], …]의 타입을 올바르게 좁히도록 했습니다 (Nikita Sobolev, PR [15691](https://github.com/python/mypy/pull/15691))
- 의도적으로 비워 둔 제너레이터를 도달할 수 없는 코드로 표시하지 않도록 했습니다 (Ilya Priven, PR [15722](https://github.com/python/mypy/pull/15722))
- mypy sdist에 tox.ini를 추가했습니다 (Marcel Telka, PR [15853](https://github.com/python/mypy/pull/15853))
- pretty와 관련된 mypyc 회귀를 수정했습니다 (Shantanu, PR [16124](https://github.com/python/mypy/pull/16124))

### Typeshed 업데이트

Typeshed는 이제 모듈화되어, 표준 라이브러리 스텁을 제외한 모든 것이 별도의 PyPI 패키지로 배포됩니다. typeshed 변경의 전체 목록은 [git log](https://github.com/python/typeshed/commits/main?after=6a8d653a671925b0a3af61729ff8cf3f90c9c662+0&branch=main&path=stdlib)를 참고하세요.

### 감사의 말

이번 릴리스의 릴리스 관리자 작업 대부분을 맡아 준 Max Murin에게 감사드립니다(저는 마지막 단계만 했습니다).

이번 릴리스에 기여한 모든 mypy 기여자에게 감사드립니다.

- Albert Tugushev
- Alex Waygood
- Ali Hamdan
- chylek
- EXPLOSION
- Gregory Santosa
- Ilya Priven
- Ivan Levkivskyi
- Jannic Warken
- KotlinIsland
- Marc Mueller
- Marcel Johannesmann
- Marcel Telka
- Mark Byrne
- Marti Raudsepp
- Max Murin
- Nikita Sobolev
- Shantanu
- Valentin Stanciu

게시: Jukka Lehtosalo

## Mypy 1.5

[2023년 8월 10일 목요일](https://mypy-lang.blogspot.com/2023/08/mypy-15-released.html)

방금 mypy 1.5를 Python Package Index([PyPI](https://pypi.org/project/mypy/))에 업로드했습니다. mypy는 Python용 정적 타입 검사기입니다. 이번 릴리스에는 새 기능, 사용 중단, 버그 수정이 포함되어 있습니다. 다음과 같이 설치할 수 있습니다:

```text
python3 -m pip install -U mypy
```

이번 릴리스의 전체 문서는 [Read the Docs](http://mypy.readthedocs.io)에서 읽을 수 있습니다.

### Python 3.7 지원 중단

mypy는 지원이 종료된 Python 3.7에서의 실행을 더 이상 지원하지 않습니다. 기여: Shantanu (PR [15566](https://github.com/python/mypy/pull/15566)).

### 명시적인 @override를 요구하는 선택적 검사

explicit-override 오류 코드를 활성화하면, 메서드 재정의에 @typing.override 데코레이터를 사용하지 않았을 때 mypy가 오류를 냅니다([PEP 698](https://peps.python.org/pep-0698/#strict-enforcement-per-project)에서 논의된 대로입니다). 이렇게 하면 mypy가 실수로 생긴 재정의를 감지합니다. 예:

```python
# mypy: enable-error-code="explicit-override"

from typing_extensions import override

class C:
    def foo(self) -> None: pass
    def bar(self) -> None: pass

class D(C):
    # Error: Method "foo" is not using @override but is
    # overriding a method
    def foo(self) -> None:
        ...

    @override
    def bar(self) -> None:  # OK
        ...
```

이 오류 코드는 mypy 명령줄에서 –enable-error-code=explicit-override로, 또는 mypy 설정 파일에서 enable_error_code = explicit-override로 활성화할 수 있습니다.

override 데코레이터는 Python 3.12의 typing에서 제공될 예정이지만, 지원되는 모든 Python 버전에서 최신 버전 `typing_extensions`의 백포트를 사용할 수도 있습니다.

이 기능의 기여: Marc Mueller(PR [15512](https://github.com/python/mypy/pull/15512)).

### 더 유연해진 TypedDict 생성과 업데이트

이전에는 mypy가 TypedDict 생성과 업데이트 연산의 타입을 검사할 때 지나치게 엄격했습니다. 이러한 검사는 엄밀히는 옳은 경우가 많았지만, 겉보기에 유효한 코드에서도 오류를 내는 경우가 있었습니다. 이제 이러한 검사가 기본적으로 완화되었습니다. 새로운 –extra-checks 플래그를 사용하면 더 엄격한 검사를 활성화할 수 있습니다.

이제 `**` 구문을 사용한 생성이 더 유연해졌습니다:

```python
from typing import TypedDict

class A(TypedDict):
    foo: int
    bar: int

class B(TypedDict):
    foo: int

a: A = {"foo": 1, "bar": 2}
b: B = {"foo": 3}
a2: A = { **a, **b}  # OK (previously an error)
```

업데이트 대상 TypedDict의 키 중 일부만 포함하는 TypedDict 인자로 update()를 호출할 수도 있습니다:

```python
a.update(b)  # OK (previously an error)
```

이 기능의 기여: Ivan Levkivskyi (PR [15425](https://github.com/python/mypy/pull/15425)).

### 사용 중단된 플래그: –strict-concatenate

–strict-concatenate의 동작은 이제 새로운 –extra-checks 플래그에 포함되며, 기존 플래그는 사용이 중단되었습니다.

### 오류 코드 문서 링크를 선택적으로 표시

–show-error-code-links를 사용하면 mypy가 보고된 (많은) 오류에 문서 링크를 추가합니다. 충분히 자명한 오류 메시지에는 링크가 표시되지 않으며, 링크는 오류 코드마다 한 번만 표시됩니다.

출력 예:

```python
a.py:1: error: Need type annotation for "foo" (hint: "x: List[<type>] = ...")  [var-annotated]
a.py:1: note: See https://mypy.rtfd.io/en/stable/_refs.html#code-var-annotated for more info
```

기여: Ivan Levkivskyi (PR [15449](https://github.com/python/mypy/pull/15449)).

### 도달할 수 없는 코드의 타입 검사를 일관되게 생략

모듈 최상위 수준에 도달할 수 없는 코드가 있으면 mypy는 도달할 수 없는 문의 타입을 검사하지 않습니다. 이는 함수의 동작 방식과 일치합니다. –warn-unreachable의 동작도 이제 더 일관됩니다.

기여: Ilya Priven (PR [15386](https://github.com/python/mypy/pull/15386)).

### 제네릭 함수에 대한 실험적인 타입 추론 개선

–new-type-inference를 사용하면 실험적인 새 타입 추론 알고리즘을 선택해 사용할 수 있습니다. 이 알고리즘은 특히 제네릭 함수를 역시 제네릭 함수인 인자로 호출할 때의 문제를 해결합니다. 현재 구현은 아직 불완전하지만, 한번 사용해 보고 회귀를 발견하면 버그를 보고해 주시기 바랍니다. 향후 mypy 릴리스에서 새 알고리즘을 기본으로 활성화할 계획입니다.

이 기능의 기여: Ivan Levkivskyi (PR [15287](https://github.com/python/mypy/pull/15287)).

### Python 3.12 부분 지원

mypy와 mypyc는 이제 최신 Python 3.12 개발 버전에서의 실행을 지원합니다. Python 3.12의 새 기능이 모두 지원되지는 않으며, Python 3.12용 컴파일된 휠은 아직 제공하지 않습니다.

- Python 3.12의 ast 경고를 수정했습니다 (Nikita Sobolev, PR [15558](https://github.com/python/mypy/pull/15558))
- mypyc: Python 3.12에서 프로토콜을 포함한 다중 상속을 수정했습니다 (Jukka Lehtosalo, PR [15572](https://github.com/python/mypy/pull/15572))
- mypyc: Python 3.12에서의 자체 컴파일을 수정했습니다 (Jukka Lehtosalo, PR [15582](https://github.com/python/mypy/pull/15582))
- mypyc: __dict__가 있는 인스턴스의 피클링과 관련된 3.12 문제를 수정했습니다 (Jukka Lehtosalo, PR [15574](https://github.com/python/mypy/pull/15574))
- mypyc: Python 3.12에서 i16을 수정했습니다 (Jukka Lehtosalo, PR [15510](https://github.com/python/mypy/pull/15510))
- mypyc: Python 3.12에서 int 연산을 수정했습니다 (Jukka Lehtosalo, PR [15470](https://github.com/python/mypy/pull/15470))
- mypyc: Python 3.12에서 제너레이터를 수정했습니다 (Jukka Lehtosalo, PR [15472](https://github.com/python/mypy/pull/15472))
- mypyc: 3.12에서 __dict__가 있는 클래스를 수정했습니다 (Jukka Lehtosalo, PR [15471](https://github.com/python/mypy/pull/15471))
- mypyc: Python 3.12에서 코루틴을 수정했습니다 (Jukka Lehtosalo, PR [15469](https://github.com/python/mypy/pull/15469))
- mypyc: _PyErr_ChainExceptions는 사용이 중단되었으므로 3.12에서 사용하지 않습니다 (Jukka Lehtosalo, PR [15468](https://github.com/python/mypy/pull/15468))
- mypyc: Python 3.12 기능 매크로를 추가했습니다 (Jukka Lehtosalo, PR [15465](https://github.com/python/mypy/pull/15465))

### 데이터클래스 개선

- dataclasses.replace의 시그니처를 개선했습니다 (Ilya Priven, PR [14849](https://github.com/python/mypy/pull/14849))
- 타입을 조인할 때 발생하던 데이터클래스/프로토콜 비정상 종료를 수정했습니다 (Ilya Priven, PR [15629](https://github.com/python/mypy/pull/15629))
- 데이터클래스의 엄격한 선택적 타입 처리를 수정했습니다 (Ivan Levkivskyi, PR [15571](https://github.com/python/mypy/pull/15571))
- 사용자 정의 데이터클래스 디스크립터에서 선택적 타입을 지원합니다 (Marc Mueller, PR [15628](https://github.com/python/mypy/pull/15628))
- 데이터클래스에 `__slots__` 어트리뷰트를 추가했습니다 (Nikita Sobolev, PR [15649](https://github.com/python/mypy/pull/15649))
- 데이터클래스의 __post_init__ 메서드 시그니처를 더 잘 지원합니다 (Nikita Sobolev, PR [15503](https://github.com/python/mypy/pull/15503))

### Mypyc 개선

- 부호 없는 8비트 네이티브 정수 타입 mypy_extensions.u8을 지원합니다 (Jukka Lehtosalo, PR [15564](https://github.com/python/mypy/pull/15564))
- 부호 있는 16비트 네이티브 정수 타입 mypy_extensions.i16을 지원합니다 (Jukka Lehtosalo, PR [15464](https://github.com/python/mypy/pull/15464))
- 스텁에 mypy_extensions.i16을 정의했습니다 (Jukka Lehtosalo, PR [15562](https://github.com/python/mypy/pull/15562))
- 지원되지 않는 기능을 더 문서화하고 지원되는 기능 목록을 업데이트했습니다 (Richard Si, PR [15524](https://github.com/python/mypy/pull/15524))
- final NamedTuple 클래스를 수정했습니다 (Richard Si, PR [15513](https://github.com/python/mypy/pull/15513))
- 정의되지 않은 튜플 값에 C99 복합 리터럴을 사용합니다 (Jukka Lehtosalo, PR [15453](https://github.com/python/mypy/pull/15453))
- 설정 함수에서 NULL 값을 명시적으로 할당하지 않도록 했습니다 (Logan Hunt, PR [15379](https://github.com/python/mypy/pull/15379))

### Stubgen 개선

- stubgen이 복소수 표현식과 단항 표현식을 처리할 수 있도록 했습니다 (Nikita Sobolev, PR [15661](https://github.com/python/mypy/pull/15661))
- ParamSpec과 TypeVarTuple을 지원합니다 (Ali Hamdan, PR [15626](https://github.com/python/mypy/pull/15626))
- 문자열이 아닌 독스트링에서 발생하던 비정상 종료를 수정했습니다 (Ali Hamdan, PR [15623](https://github.com/python/mypy/pull/15623))

### 문서 업데이트

- 추가 오류 코드에 대한 문서를 추가했습니다 (Ivan Levkivskyi, PR [15539](https://github.com/python/mypy/pull/15539))
- 타입 좁히기 문서를 개선했습니다 (Ilya Priven, PR [15652](https://github.com/python/mypy/pull/15652))
- 프로토콜 문서를 조금 개선했습니다 (Shantanu, PR [15460](https://github.com/python/mypy/pull/15460))
- 치트 시트에서 혼란을 주는 인스턴스 변수 예제를 제거했습니다 (Adel Atallah, PR [15441](https://github.com/python/mypy/pull/15441))

### 그 밖의 주요 수정과 개선

- 추가적인 단항 및 이항 표현식을 상수 폴딩합니다 (Richard Si, PR [15202](https://github.com/python/mypy/pull/15202))
- CPython과 동일한 특수 어트리뷰트를 Protocol에서 제외합니다 (Kyle Benesch, PR [15490](https://github.com/python/mypy/pull/15490))
- 런타임 동작과 일치하도록 attrs.define의 slots 인자 기본값을 True로 변경했습니다 (Ilya Priven, PR [15642](https://github.com/python/mypy/pull/15642))
- 어트리뷰트가 클래스와 메타클래스 양쪽에 정의된 경우의 클래스 어트리뷰트 타입을 수정했습니다 (Alex Waygood, PR [14988](https://github.com/python/mypy/pull/14988))
- 클래스 메서드의 첫 번째 인자에서 type을 typing.Type과 동일하게 처리합니다 (Erik Kemperman, PR [15297](https://github.com/python/mypy/pull/15297))
- –find-occurrences 플래그를 수정했습니다 (Shantanu, PR [15528](https://github.com/python/mypy/pull/15528))
- 클래스 패턴의 오류 위치를 수정했습니다 (Nikita Sobolev, PR [15506](https://github.com/python/mypy/pull/15506))
- mypy 데몬에서 오류가 있는 파일이 다시 추가된 경우를 수정했습니다 (Ivan Levkivskyi, PR [15440](https://github.com/python/mypy/pull/15440))
- Windows에서 dmypy run을 수정했습니다 (Ivan Levkivskyi, PR [15429](https://github.com/python/mypy/pull/15429))
- 프로퍼티 deleter에 대한 추상 및 비추상 변형 오류를 수정했습니다 (Shantanu, PR [15395](https://github.com/python/mypy/pull/15395))
- 오류 메시지에서 “cannot”에 대한 특수 처리를 제거했습니다 (Ilya Priven, PR [15428](https://github.com/python/mypy/pull/15428))
- attrs 클래스에 런타임 `__slots__` 어트리뷰트를 추가했습니다 (Nikita Sobolev, PR [15651](https://github.com/python/mypy/pull/15651))
- CheckerPluginInterface에 get_expression_type을 추가했습니다 (Ilya Priven, PR [15369](https://github.com/python/mypy/pull/15369))
- NamedTuple._make()에서 더 이상 존재하지 않는 매개변수를 제거했습니다 (Alex Waygood, PR [15578](https://github.com/python/mypy/pull/15578))
- 명시적인 @staticmethod 데코레이터와 함께 `__all__`에서 typing.Self를 사용할 수 있도록 했습니다 (Erik Kemperman, PR [15353](https://github.com/python/mypy/pull/15353))
- Self 어노테이션이 없는 서브클래스 메서드의 self 타입을 수정했습니다 (Ivan Levkivskyi, PR [15541](https://github.com/python/mypy/pull/15541))
- 튜플 안의 추상 클래스 객체를 검사합니다 (Nikita Sobolev, PR [15366](https://github.com/python/mypy/pull/15366))

### Typeshed 업데이트

Typeshed는 이제 모듈화되어, 표준 라이브러리 스텁을 제외한 모든 것이 별도의 PyPI 패키지로 배포됩니다. typeshed 변경의 전체 목록은 [git log](https://github.com/python/typeshed/commits/main?after=fc7d4722eaa54803926cee5730e1f784979c0531+0&branch=main&path=stdlib)를 참고하세요.

### 감사의 말

이번 릴리스에 기여한 모든 mypy 기여자에게 감사드립니다.

- Adel Atallah
- Alex Waygood
- Ali Hamdan
- Erik Kemperman
- Federico Padua
- Ilya Priven
- Ivan Levkivskyi
- Jelle Zijlstra
- Jared Hance
- Jukka Lehtosalo
- Kyle Benesch
- Logan Hunt
- Marc Mueller
- Nikita Sobolev
- Richard Si
- Shantanu
- Stavros Ntentos
- Valentin Stanciu

게시: Valentin Stanciu

## Mypy 1.4

[2023년 6월 20일 화요일](https://mypy-lang.blogspot.com/2023/06/mypy-140-released.html)

방금 mypy 1.4를 Python Package Index([PyPI](https://pypi.org/project/mypy/))에 업로드했습니다. mypy는 Python용 정적 타입 검사기입니다. 이번 릴리스에는 새 기능, 성능 개선, 버그 수정이 포함되어 있습니다. 다음과 같이 설치할 수 있습니다:

```text
python3 -m pip install -U mypy
```

이번 릴리스의 전체 문서는 [Read the Docs](http://mypy.readthedocs.io)에서 읽을 수 있습니다.

### override 데코레이터

이제 mypy는 메서드 이름을 바꿀 때 재정의한 메서드의 이름도 함께 바뀌도록 보장할 수 있습니다. @typing.override 데코레이터([PEP 698](https://peps.python.org/pep-0698/))를 사용하여 메서드가 기반 클래스 메서드를 재정의한다고 명시적으로 표시할 수 있습니다. 이후 기반 클래스에서 메서드 이름이 바뀌었는데 재정의한 메서드의 이름은 바뀌지 않았다면 mypy가 오류를 냅니다. 이 데코레이터는 Python 3.12의 typing에서 제공될 예정이지만, 지원되는 모든 Python 버전에서 최신 버전 `typing_extensions`의 백포트를 사용할 수도 있습니다.

이 기능의 기여: Thomas M Kehrenberg (PR [14609](https://github.com/python/mypy/pull/14609)).

### 중첩 함수로 타입 좁히기 전파

이전에는 중첩 함수의 정의와 호출 지점 사이에서 좁혀진 변수가 변경되면 건전하지 않으므로 타입 좁히기가 중첩 함수로 전파되지 않았습니다. 이제 mypy는 중첩 함수가 정의된 뒤에 변수에 할당이 없으면 좁혀진 타입을 전파합니다:

```python
def outer(x: str | None = None) -> None:
    if x is None:
        x = calculate_default()
    reveal_type(x)  # "str" (narrowed)

    def nested() -> None:
        reveal_type(x)  # Now "str" (used to be "str | None")

    nested()
```

이전에는 필요했던 assert가 항상 참이 되거나 아무 효과가 없어질 수 있으므로, 이로 인해 새로운 오류가 일부 발생할 수 있습니다.

기여: Jukka Lehtosalo (PR [15133](https://github.com/python/mypy/pull/15133)).

### “==”를 사용한 열거형 값 좁히기

이제 mypy에서 == 연산자를 사용하여 열거형 타입을 좁힐 수 있습니다. 이전에는 is 연산자를 사용할 때만 지원되었습니다. is 연산자를 써야 한다는 요구 사항은 그다지 직관적이지 않았으므로, 이제 열거형 타입의 완전성 검사를 사용하기가 더 쉬워졌습니다. 이 예제에서 mypy는 개발자가 MyEnum.C 값의 처리를 빠뜨린 것을 감지할 수 있습니다

```python
from enum import Enum

class MyEnum(Enum):
    A = 0
    B = 1
    C = 2

def example(e: MyEnum) -> str:  # Error: Missing return statement
    if e == MyEnum.A:
        return 'x'
    elif e == MyEnum.B:
        return 'y'
```

elif 분기를 하나 더 추가하면 오류가 해결됩니다:

```python
...
def example(e: MyEnum) -> str:  # No error -- all values covered
    if e == MyEnum.A:
        return 'x'
    elif e == MyEnum.B:
        return 'y'
    elif e == MyEnum.C:
        return 'z'
```

이 변경으로 인해 –strict-equality를 사용할 때 assert o.x == SomeEnum.X 같은 assert 문이 있는 테스트 케이스에서 거짓 양성이 발생할 수 있습니다. 예:

```python
# mypy: strict-equality

from enum import Enum

class MyEnum(Enum):
    A = 0
    B = 1

class C:
    x: MyEnum
    ...

def test_something() -> None:
    c = C(...)
    assert c.x == MyEnum.A
    c.do_something_that_changes_x()
    assert c.x == MyEnum.B  # Error: Non-overlapping equality check
```

이러한 오류는 # type: ignore[comparison-overlap]을 사용하여 무시할 수 있으며, 우회 방법으로 임시 변수를 사용하여 단언을 수행할 수도 있습니다:

```python
...
def test_something() -> None:
    ...
    x = c.x
    assert x == MyEnum.A  # Does not narrow c.x
    c.do_something_that_changes_x()
    x = c.x
    assert x == MyEnum.B  # OK
```

이 기능의 기여: Shantanu (PR [11521](https://github.com/python/mypy/pull/11521)).

### 성능 개선

- 큰 유니언 타입의 단순화 속도를 높이고 재귀 튜플 비정상 종료도 수정했습니다 (Shantanu, PR [15128](https://github.com/python/mypy/pull/15128))
- 유니언 서브타입 판정 속도를 높였습니다 (Shantanu, PR [15104](https://github.com/python/mypy/pull/15104))
- 서드파티 라이브러리 코드의 타입을 검사할 때, 또는 일반적으로 오류를 무시할 때 대부분의 함수 본문에 대해 타입 검사를 하지 않도록 했습니다 (Jukka Lehtosalo, PR [14150](https://github.com/python/mypy/pull/14150))

### 플러그인 개선

- attrs.evolve: 제네릭과 유니언을 지원합니다 (Ilya Konstantinov, PR [15050](https://github.com/python/mypy/pull/15050))
- ctypes 플러그인을 수정했습니다 (Alex Waygood)

### 비정상 종료 수정

- 함수 스코프의 재귀 별칭이 상한으로 나타날 때 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [15159](https://github.com/python/mypy/pull/15159))
- follow_imports_for_stubs에서 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [15407](https://github.com/python/mypy/pull/15407))
- 명시적인 init subclass에서 발생하던 stubtest 비정상 종료를 수정했습니다 (Shantanu, PR [15399](https://github.com/python/mypy/pull/15399))
- 빈 키로 TypedDict를 인덱싱할 때 발생하던 비정상 종료를 수정했습니다 (Shantanu, PR [15392](https://github.com/python/mypy/pull/15392))
- NamedTuple이 어트리뷰트일 때 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [15404](https://github.com/python/mypy/pull/15404))
- 중첩 함수/클래스의 루프 깊이를 올바르게 추적합니다 (Ivan Levkivskyi, PR [15403](https://github.com/python/mypy/pull/15403))
- 재귀 튜플을 조인할 때 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [15402](https://github.com/python/mypy/pull/15402))
- 사용자 정의 ErrorCode 서브클래스에서 발생하던 비정상 종료를 수정했습니다 (Marc Mueller, PR [15327](https://github.com/python/mypy/pull/15327))
- self 어트리뷰트 할당이 있는 데이터클래스 프로토콜에서 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [15157](https://github.com/python/mypy/pull/15157))
- 본문에 제네릭 메서드가 있는 람다를 제네릭 컨텍스트에서 사용할 때 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [15155](https://github.com/python/mypy/pull/15155))
- make_simplified_union에서 발생하던 재귀 타입 별칭 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [15216](https://github.com/python/mypy/pull/15216))

### 오류 메시지 개선

- Python 3.9 이상을 대상으로 할 때 오류에서 List[…] 대신 list[…]처럼 소문자 내장 컬렉션 타입을 사용합니다 (Max Murin, PR [15070](https://github.com/python/mypy/pull/15070))
- Python 3.10 이상을 대상으로 할 때 오류 메시지에서 X | Y 유니언 구문을 사용합니다 (Omar Silva, PR [15102](https://github.com/python/mypy/pull/15102))
- Python 3.9 이상을 대상으로 할 때 오류에서 Type 대신 type을 사용합니다 (Rohit Sanjay, PR [15139](https://github.com/python/mypy/pull/15139))
- 도달할 수 없는 코드에서는 unused-ignore 오류를 표시하지 않으며, 이를 실제 오류 코드로 만들었습니다 (Ivan Levkivskyi, PR [15164](https://github.com/python/mypy/pull/15164))
- 기본적으로 표시되는 오류 수를 제한하지 않습니다 (Rohit Sanjay, PR [15138](https://github.com/python/mypy/pull/15138))
- 참으로 평가되는 함수에 대한 메시지를 개선했습니다 (madt2709, PR [15193](https://github.com/python/mypy/pull/15193))
- 타입 이름이 모호할 때 구별되는 타입을 출력합니다 (teresa0605, PR [15184](https://github.com/python/mypy/pull/15184))
- try의 잘못된 예외 타입에 대한 메시지를 업데이트했습니다 (AJ Rasmussen, PR [15131](https://github.com/python/mypy/pull/15131))
- 지원되지 않는 numbers 타입 때문에 인자 타입이 호환되지 않는 경우 설명을 추가했습니다 (Jukka Lehtosalo, PR [15137](https://github.com/python/mypy/pull/15137))
- 호출 가능하지 않은 객체에 대한 ‘signature incompatible with supertype’ 메시지에 세부 정보를 추가했습니다 (Ilya Priven, PR [15263](https://github.com/python/mypy/pull/15263))

### 문서 업데이트

- dmypy 문서에 –local-partial-types 참고 사항을 추가했습니다 (Alan Du, PR [15259](https://github.com/python/mypy/pull/15259))
- Windows용 mypyc 시작하기 문서를 업데이트했습니다 (Valentin Stanciu, PR [15233](https://github.com/python/mypy/pull/15233))
- 문서에서 타입 객체와 관련된 콜러블의 사용법을 명확히 했습니다 (Viicos, PR [15079](https://github.com/python/mypy/pull/15079))
- disallow_untyped_defs와 disallow_incomplete_defs의 차이를 명확히 했습니다 (Ilya Priven, PR [15247](https://github.com/python/mypy/pull/15247))
- 문서와 테스트에서 attrs와 @attrs.define을 사용합니다 (Ilya Priven, PR [15152](https://github.com/python/mypy/pull/15152))

### Mypyc 개선

- 선택적 타입으로 추론된 특정 변수에서 발생하던 예기치 않은 TypeError를 수정했습니다 (Richard Si, PR [15206](https://github.com/python/mypy/pull/15206))
- math 리터럴을 인라인합니다 (Logan Hunt, PR [15324](https://github.com/python/mypy/pull/15324))
- 딕셔너리 표시에서 매핑 언패킹을 지원합니다 (Richard Si, PR [15203](https://github.com/python/mypy/pull/15203))

### Stubgen 변경 사항

- 기반 클래스에서 Generic을 제거하지 않도록 했습니다 (Ali Hamdan, PR [15316](https://github.com/python/mypy/pull/15316))
- yield from 문을 지원합니다 (Ali Hamdan, PR [15271](https://github.com/python/mypy/pull/15271))
- TypedDict 클래스에서 total이 누락되던 문제를 수정했습니다 (Ali Hamdan, PR [15208](https://github.com/python/mypy/pull/15208))
- 호출 기반 namedtuple이 클래스의 기반 클래스 목록에서 누락되던 문제를 수정했습니다 (Ali Hamdan, PR [14680](https://github.com/python/mypy/pull/14680))
- TypedDict 대체 구문을 지원합니다 (Ali Hamdan, PR [14682](https://github.com/python/mypy/pull/14682))
- stubgen이 MYPY_CACHE_DIR을 따르도록 했습니다 (Henrik Bäärnhielm, PR [14722](https://github.com/python/mypy/pull/14722))
- 수정 및 단순화를 했습니다 (Ali Hamdan, PR [15232](https://github.com/python/mypy/pull/15232))

### 그 밖의 주요 수정과 개선

- TypeVar 값 제한을 사용할 때의 중첩 비동기 함수를 수정했습니다 (Jukka Lehtosalo, PR [14705](https://github.com/python/mypy/pull/14705))
- 람다에서 Any를 반환하는 것을 항상 허용합니다 (Ivan Levkivskyi, PR [15413](https://github.com/python/mypy/pull/15413))
- TypeVar 기본값(PEP 696)을 위한 기반을 추가했습니다 (Marc Mueller, PR [14872](https://github.com/python/mypy/pull/14872))
- TypeVar 기본값(PEP 696)을 위해 의미 분석기를 업데이트했습니다 (Marc Mueller, PR [14873](https://github.com/python/mypy/pull/14873))
- 딕셔너리 표현식 추론을 더 일관되게 만들었습니다 (Ivan Levkivskyi, PR [15174](https://github.com/python/mypy/pull/15174))
- 중복된 기반 클래스가 있어도 중단하지 않도록 했습니다 (Nikita Sobolev, PR [15367](https://github.com/python/mypy/pull/15367))
- staticmethod와 classmethod 데코레이터를 함께 사용하면 오류를 냅니다 (Juhi Chandalia, PR [15118](https://github.com/python/mypy/pull/15118))
- 리터럴에 대한 assert_type 동작을 수정했습니다 (Carl Karsten, PR [15123](https://github.com/python/mypy/pull/15123))
- match 대상이 재정의를 무시하던 문제를 수정했습니다 (Vincent Vanlaer, PR [15306](https://github.com/python/mypy/pull/15306))
- `__all__`.remove를 지원합니다 (Shantanu, PR [15279](https://github.com/python/mypy/pull/15279))

### Typeshed 업데이트

Typeshed는 이제 모듈화되어, 표준 라이브러리 스텁을 제외한 모든 것이 별도의 PyPI 패키지로 배포됩니다. typeshed 변경의 전체 목록은 [git log](https://github.com/python/typeshed/commits/main?after=877e06ad1cfd9fd9967c0b0340a86d0c23ea89ce+0&branch=main&path=stdlib)를 참고하세요.

### 감사의 말

이번 릴리스에 기여한 모든 mypy 기여자에게 감사드립니다.

- Adrian Garcia Badaracco
- AJ Rasmussen
- Alan Du
- Alex Waygood
- Ali Hamdan
- Carl Karsten
- dosisod
- Ethan Smith
- Gregory Santosa
- Heather White
- Henrik Bäärnhielm
- Ilya Konstantinov
- Ilya Priven
- Ivan Levkivskyi
- Juhi Chandalia
- Jukka Lehtosalo
- Logan Hunt
- madt2709
- Marc Mueller
- Max Murin
- Nikita Sobolev
- Omar Silva
- Özgür
- Richard Si
- Rohit Sanjay
- Shantanu
- teresa0605
- Thomas M Kehrenberg
- Tin Tvrtković
- Tushar Sadhwani
- Valentin Stanciu
- Viicos
- Vincent Vanlaer
- Wesley Collin Wright
- William Santosa
- yaegassy

mypy 개발을 지원해 준 제 고용주 Dropbox에도 감사드립니다.

게시: Jared Hance

## Mypy 1.3

[2023년 5월 10일 수요일](https://mypy-lang.blogspot.com/2023/05/mypy-13-released.html)

방금 mypy 1.3을 Python Package Index([PyPI](https://pypi.org/project/mypy/))에 업로드했습니다. mypy는 Python용 정적 타입 검사기입니다. 이번 릴리스에는 새 기능, 성능 개선, 버그 수정이 포함되어 있습니다. 다음과 같이 설치할 수 있습니다:

```text
python3 -m pip install -U mypy
```

이번 릴리스의 전체 문서는 [Read the Docs](http://mypy.readthedocs.io)에서 읽을 수 있습니다.

### 성능 개선

- 유니언 서브타입 판정의 성능을 개선했습니다 (Shantanu, PR [15104](https://github.com/python/mypy/pull/15104))
- 부정 서브타입 캐시를 추가했습니다 (Ivan Levkivskyi, PR [14884](https://github.com/python/mypy/pull/14884))

### 스텁 도구 개선

- Stubtest: 스텁이 오버로드된 메서드인 경우에도, 런타임이 추상이면 스텁도 추상인지 검사합니다 (Alex Waygood, PR [14955](https://github.com/python/mypy/pull/14955))
- Stubtest: 런타임에 @final로 데코레이트된 스텁 메서드나 프로퍼티가 스텁에서도 @final로 데코레이트되어 있는지 확인합니다 (Alex Waygood, PR [14951](https://github.com/python/mypy/pull/14951))
- Stubtest: 런타임의 TypedDict에 대한 stubtest 거짓 양성을 수정했습니다 (Alex Waygood, PR [14984](https://github.com/python/mypy/pull/14984))
- Stubgen: @functools.cached_property를 지원합니다 (Nikita Sobolev, PR [14981](https://github.com/python/mypy/pull/14981))
- stubgenc를 개선했습니다 (Chad Dombrova, PR [14564](https://github.com/python/mypy/pull/14564))

### attrs 개선

- 제네릭 attrs 클래스에서 TypeVar를 사용하는 변환기 지원을 추가했습니다 (Chad Dombrova, PR [14908](https://github.com/python/mypy/pull/14908))
- 상한이 있는 TypeVar에 대한 attrs.evolve를 수정했습니다 (Ilya Konstantinov, PR [15022](https://github.com/python/mypy/pull/15022))

### 문서 업데이트

- 비동기 문서를 개선했습니다 (Shantanu, PR [14973](https://github.com/python/mypy/pull/14973))
- 치트 시트를 개선했습니다 (Shantanu, PR [14972](https://github.com/python/mypy/pull/14972))
- 바이트열 포매팅 오류 코드에 대한 문서를 추가했습니다 (Shantanu, PR [14971](https://github.com/python/mypy/pull/14971))
- 안전하지 않은 링크를 HTTPS를 사용하도록 변환했습니다 (Marti Raudsepp, PR [14974](https://github.com/python/mypy/pull/14974))
- 비동기 이터레이터 문서에서 오버로드도 언급합니다 (Shantanu, PR [14998](https://github.com/python/mypy/pull/14998))
- stubtest: 허용 목록 문서를 개선했습니다 (Shantanu, PR [15008](https://github.com/python/mypy/pull/15008))
- “Using types… but not at runtime”을 명확히 했습니다 (Jon Shea, PR [15029](https://github.com/python/mypy/pull/15029))
- 치트 시트 예제의 정렬을 수정했습니다 (Ondřej Cvacho, PR [15039](https://github.com/python/mypy/pull/15039))
- 콜백 프로토콜을 호출 가능한 타입 객체와 맞춰 볼 때의 오류를 수정했습니다 (Shantanu, PR [15042](https://github.com/python/mypy/pull/15042))

### 오류 보고 개선

- 바이트열 포매팅 오류를 개선했습니다 (Shantanu, PR [14959](https://github.com/python/mypy/pull/14959))

### Mypyc 개선

- bool과 int의 유니언을 수정했습니다 (Tomer Chachamu, PR [15066](https://github.com/python/mypy/pull/15066))

### 그 밖의 수정과 개선

- Self를 포함하는 유니언 타입을 isinstance로 좁히는 동작을 수정했습니다 (Christoph Tyralla, PR [14923](https://github.com/python/mypy/pull/14923))
- SupportsKeysAndGetItem과 일치하는 객체를 언패킹할 수 있도록 했습니다 (Bryan Forbes, PR [14990](https://github.com/python/mypy/pull/14990))
- 정적 메서드에 대해 타입 가드의 유효성을 검사합니다 (EXPLOSION, PR [14953](https://github.com/python/mypy/pull/14953))
- emscripten으로 크로스 컴파일할 때의 sys.platform을 수정했습니다 (Ethan Smith, PR [14888](https://github.com/python/mypy/pull/14888))

### Typeshed 업데이트

Typeshed는 이제 모듈화되어, 표준 라이브러리 스텁을 제외한 모든 것이 별도의 PyPI 패키지로 배포됩니다. typeshed 변경의 전체 목록은 [git log](https://github.com/python/typeshed/commits/main?after=b0ed50e9392a23e52445b630a808153e0e256976+0&branch=main&path=stdlib)를 참고하세요.

### 감사의 말

이번 릴리스에 기여한 모든 mypy 기여자에게 감사드립니다.

- Alex Waygood
- Amin Alaee
- Bryan Forbes
- Chad Dombrova
- Charlie Denton
- Christoph Tyralla
- dosisod
- Ethan Smith
- EXPLOSION
- Ilya Konstantinov
- Ivan Levkivskyi
- Jon Shea
- Jukka Lehtosalo
- KotlinIsland
- Marti Raudsepp
- Nikita Sobolev
- Ondřej Cvacho
- Shantanu
- sobolevn
- Tomer Chachamu
- Yaroslav Halchenko

게시: Wesley Collin Wright.

## Mypy 1.2

[2023년 4월 6일 목요일](https://mypy-lang.blogspot.com/2023/04/mypy-12-released.html)

방금 mypy 1.2를 Python Package Index([PyPI](https://pypi.org/project/mypy/))에 업로드했습니다. mypy는 Python용 정적 타입 검사기입니다. 이번 릴리스에는 새 기능, 성능 개선, 버그 수정이 포함되어 있습니다. 다음과 같이 설치할 수 있습니다:

```text
python3 -m pip install -U mypy
```

이번 릴리스의 전체 문서는 [Read the Docs](http://mypy.readthedocs.io)에서 읽을 수 있습니다.

### dataclass transform 개선

- 필드 지정자에서 “init” 매개변수의 암시적 기본값을 지원합니다 (Wesley Collin Wright and Jukka Lehtosalo, PR [15010](https://github.com/python/mypy/pull/15010))
- dataclass transform에서 디스크립터를 지원합니다 (Jukka Lehtosalo, PR [15006](https://github.com/python/mypy/pull/15006))
- 증분 모드의 frozen_default를 수정했습니다 (Wesley Collin Wright)
- 직접 지정된 메타클래스가 있는 기반 클래스의 frozen 동작을 수정했습니다 (Wesley Collin Wright, PR [14878](https://github.com/python/mypy/pull/14878))

### Mypyc: 네이티브 부동소수점

이제 mypyc는 float 타입의 값에 박싱되지 않은 네이티브 표현을 사용합니다. 이전에는 힙에 할당된 Python 객체였습니다. 네이티브 부동소수점은 더 빠르고 메모리를 덜 사용합니다. 부동소수점 연산을 많이 사용하는 코드는 네이티브 부동소수점을 사용할 때 몇 배 더 빨라질 수 있습니다.

다양한 float 연산과 수학 함수에도 이제 최적화된 구현이 있습니다. 전체 목록은 [문서](https://mypyc.readthedocs.io/en/latest/float_operations.html)를 참고하세요.

이로 인해 float의 서브클래스를 사용하는 기존 코드의 동작이 바뀔 수 있습니다. float의 서브클래스 인스턴스를 float 타입 변수에 할당하면, 컴파일된 경우 암시적으로 float 인스턴스로 변환됩니다:

```python
from lib import MyFloat  # MyFloat ia a subclass of "float"

def example() -> None:
    x = MyFloat(1.5)
    y: float = x  # Implicit conversion from MyFloat to float
    print(type(y))  # float, not MyFloat
```

이전에는 암시적 변환이 int 서브클래스에는 적용되었지만 float 서브클래스에는 적용되지 않았습니다.

또한 컴파일된 코드에서는 이제 두 타입의 표현이 호환되지 않으므로 int 값을 float 타입 변수에 더 이상 할당할 수 없습니다. 명시적인 변환이 필요합니다:

```python
def example(n: int) -> None:
    a: float = 1  # Error: cannot assign "int" to "float"
    b: float = 1.0  # OK
    c: float = n  # Error
    d: float = float(n)  # OK
```

이 제한은 할당에만 적용됩니다. 그렇지 않으면 할당으로 인해 변수의 타입이 float에서 int로 좁혀질 수 있기 때문입니다. float 값을 기대하는 함수에 int 값을 인자로 전달할 때는 여전히 암시적으로 float로 변환될 수 있습니다.

mypyc는 아직 박싱되지 않은 float 값의 배열을 지원하지 않는다는 점에 유의하세요. list는 박싱된 값만 저장할 수 있으므로, list[float]를 사용하면 힙에 할당된 float 객체가 사용됩니다. 효율적인 부동소수점 배열 지원은 다음으로 계획된 주요 mypyc 기능 중 하나입니다.

관련 변경 사항:

- 부동소수점에 박싱되지 않은 네이티브 표현을 사용합니다 (Jukka Lehtosalo, PR [14880](https://github.com/python/mypy/pull/14880))
- 네이티브 부동소수점과 정수를 문서화했습니다 (Jukka Lehtosalo, PR [14927](https://github.com/python/mypy/pull/14927))
- float에서 int로의 변환을 수정했습니다 (Jukka Lehtosalo, PR [14936](https://github.com/python/mypy/pull/14936))

### Mypyc: 네이티브 정수

mypyc는 이제 임의 정밀도 int 타입 외에 부호 있는 32비트 및 64비트 정수 타입도 지원합니다. mypy_extensions.i32와 mypy_extensions.i64 타입을 사용하면 정수 연산을 많이 사용하는 코드의 속도를 높일 수 있습니다.

간단한 예:

```python
from mypy_extensions import i64

def inc(x: i64) -> i64:
    return x + 1
```

자세한 내용은 [문서](https://mypyc.readthedocs.io/en/latest/using_type_annotations.html#native-integer-types)를 참고하세요. 이 기능의 기여: Jukka Lehtosalo.

### 그 밖의 mypyc 수정과 개선

- TypedDict에 대한 반복을 지원합니다 (Richard Si, PR [14747](https://github.com/python/mypy/pull/14747))
- 서로 다른 튜플 타입 간의 강제 변환이 더 빨라졌습니다 (Jukka Lehtosalo, PR [14899](https://github.com/python/mypy/pull/14899))
- 타입 별칭을 통한 호출이 더 빨라졌습니다 (Jukka Lehtosalo, PR [14784](https://github.com/python/mypy/pull/14784))
- cls를 통한 클래스 메서드 호출이 더 빨라졌습니다 (Jukka Lehtosalo, PR [14789](https://github.com/python/mypy/pull/14789))

### 비정상 종료 수정

- 프로토콜 정의에 클래스 수준 임포트가 있을 때 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [14926](https://github.com/python/mypy/pull/14926))
- 별칭의 단일 항목 유니언에서 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [14876](https://github.com/python/mypy/pull/14876))
- 증분 모드에서 ParamSpec으로 인해 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [14885](https://github.com/python/mypy/pull/14885))

### 문서 업데이트

- –strict 도입 문서를 1.0에 맞게 업데이트했습니다 (Shantanu, PR [14865](https://github.com/python/mypy/pull/14865))
- 문서를 약간 다듬었습니다 (Jukka Lehtosalo, PR [14847](https://github.com/python/mypy/pull/14847))
- 최상위 수준 mypy: disable-error-code 주석에 대한 문서를 개선했습니다 (Nikita Sobolev, PR [14810](https://github.com/python/mypy/pull/14810))

### 오류 보고 개선

- `typing_extensions` 제안에 오류 코드를 추가했습니다 (Shantanu, PR [14881](https://github.com/python/mypy/pull/14881))
- 최상위 수준 await에 대한 별도의 오류 코드를 추가했습니다 (Nikita Sobolev, PR [14801](https://github.com/python/mypy/pull/14801))
- 더 이상 쓰이지 않는 스텁 패키지 두 개를 제안하지 않도록 했습니다 (Jelle Zijlstra, PR [14842](https://github.com/python/mypy/pull/14842))
- pandas-stubs와 lxml-stubs에 대한 제안을 추가했습니다 (Shantanu, PR [14737](https://github.com/python/mypy/pull/14737))

### 그 밖의 수정과 개선

- 다중 상속에서 호출 가능한 객체를 함수의 서브타입으로 간주합니다 (Christoph Tyralla, PR [14855](https://github.com/python/mypy/pull/14855))
- stubtest: 런타임의 @final 데코레이터를 따르고 스텁에서도 이를 강제합니다 (Nikita Sobolev, PR [14922](https://github.com/python/mypy/pull/14922))
- type[]와 관련된 거짓 양성을 수정했습니다 (sterliakov, PR [14756](https://github.com/python/mypy/pull/14756))
- ParamSpec 접두사의 중복을 수정하고 ParamSpec을 올바르게 치환합니다 (EXPLOSION, PR [14677](https://github.com/python/mypy/pull/14677))
- `__iter__`가 누락되었다고 잘못 보고될 때의 줄 번호를 수정했습니다 (Jukka Lehtosalo, PR [14893](https://github.com/python/mypy/pull/14893))
- self 타입이 있는 오버로드된 제네릭의 호환되지 않는 재정의를 수정했습니다 (Shantanu, PR [14882](https://github.com/python/mypy/pull/14882))
- 슬라이스 표현식에서 SupportsIndex를 허용합니다 (Shantanu, PR [14738](https://github.com/python/mypy/pull/14738))
- 데이터클래스와 dataclass_transform을 사용하는 클래스의 본문에서 if 문을 지원합니다 (Jacek Chałupka, PR [14854](https://github.com/python/mypy/pull/14854))
- 이터러블 클래스 객체(열거형 포함)를 언패킹할 수 있도록 했습니다 (Alex Waygood, PR [14827](https://github.com/python/mypy/pull/14827))
- match 문에서 사용된 바다코끼리 표현식의 타입 좁히기를 수정했습니다 (Shantanu, PR [14844](https://github.com/python/mypy/pull/14844))
- attr.evolve의 시그니처를 추가했습니다 (Ilya Konstantinov, PR [14526](https://github.com/python/mypy/pull/14526))
- typing.Iterator를 직접 상속하지 않는 이터레이터를 언패킹할 때의 Any 추론을 수정했습니다 (Alex Waygood, PR [14821](https://github.com/python/mypy/pull/14821))
- 오버로드된 `__iter__` 메서드를 사용한 언패킹을 수정했습니다 (Nikita Sobolev, PR [14817](https://github.com/python/mypy/pull/14817))
- mypy 캐시의 JSON 데이터 크기를 줄였습니다 (dosisod, PR [14808](https://github.com/python/mypy/pull/14808))
- 지역 정의의 이름이 전역 정의와 같을 때의 “used before definition” 검사를 개선했습니다 (Stas Ilinskiy, PR [14517](https://github.com/python/mypy/pull/14517))
- __setitem__의 반환 타입이 NoReturn이면 이를 반영하여 도달할 수 없는 코드를 표시합니다 (sterliakov, PR [12572](https://github.com/python/mypy/pull/12572))

### Typeshed 업데이트

Typeshed는 이제 모듈화되어, 표준 라이브러리 스텁을 제외한 모든 것이 별도의 PyPI 패키지로 배포됩니다. typeshed 변경의 전체 목록은 [git log](https://github.com/python/typeshed/commits/main?after=a544b75320e97424d2d927605316383c755cdac0+0&branch=main&path=stdlib)를 참고하세요.

### 감사의 말

이번 릴리스에 기여한 모든 mypy 기여자에게 감사드립니다.

- Alex Waygood
- Avasam
- Christoph Tyralla
- dosisod
- EXPLOSION
- Ilya Konstantinov
- Ivan Levkivskyi
- Jacek Chałupka
- Jelle Zijlstra
- Jukka Lehtosalo
- Marc Mueller
- Max Murin
- Nikita Sobolev
- Richard Si
- Shantanu
- Stas Ilinskiy
- sterliakov
- Wesley Collin Wright

게시: Jukka Lehtosalo

## Mypy 1.1.1

[2023년 3월 6일 월요일](https://mypy-lang.blogspot.com/2023/03/mypy-111-released.html)

방금 mypy 1.1.1을 Python Package Index([PyPI](https://pypi.org/project/mypy/))에 업로드했습니다. mypy는 Python용 정적 타입 검사기입니다. 이번 릴리스에는 새 기능, 성능 개선, 버그 수정이 포함되어 있습니다. 다음과 같이 설치할 수 있습니다:

```text
python3 -m pip install -U mypy
```

이번 릴리스의 전체 문서는 [Read the Docs](http://mypy.readthedocs.io)에서 읽을 수 있습니다.

### `dataclass_transform`` 지원

이번 릴리스에서는 [PEP 681](https://peps.python.org/pep-0681/#decorator-function-example)에 정의된 dataclass_transform 데코레이터에 대한 완전한 지원을 추가했습니다. 이를 통해 (데이터클래스와 비슷하게) 클래스의 속성을 바탕으로 __init__ 메서드나 다른 메서드를 생성하는 데코레이터, 기반 클래스, 메타클래스의 해당 메서드를 mypy가 인식할 수 있습니다.

기여: Wesley Collin Wright.

### 메서드 할당 전용 오류 코드

mypy는 메서드에 대한 모든 할당(몽키 패칭의 한 형태)을 안전하게 검사할 수 없으므로 기본적으로 오류를 냅니다. 이 오류를 더 쉽게 무시할 수 있도록, 이제 mypy는 여기에 새로운 오류 코드 method-assign을 사용합니다. 파일 단위로 또는 전역으로 이 오류 코드를 비활성화하면, 시그니처가 호환되는 한 mypy가 메서드에 대한 할당을 더 이상 문제 삼지 않습니다.

하위 호환성이 깨지는 것을 막기 위해 mypy는 이러한 할당에 대해 기존 오류 코드 assignment도 지원합니다. 더 일반적으로는, 앞으로 다른 기존 오류 코드를 나누거나 이름을 바꾸려 할 때 하위 호환성 문제를 일으키지 않고 이 메커니즘을 사용할 수 있습니다.

기여: Ivan Levkivskyi (PR [14570](https://github.com/python/mypy/pull/14570)).

### 비정상 종료 수정

- 클래스 스코프의 컴프리헨션에 바다코끼리 연산자가 있을 때 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [14556](https://github.com/python/mypy/pull/14556))
- 값 제약이 있는 TypeVar와 관련된 비정상 종료를 수정했습니다 (Shantanu, PR [14642](https://github.com/python/mypy/pull/14642))

### 캐시 손상 수정

- 제네릭 TypedDict/NamedTuple 캐싱을 수정했습니다 (Ivan Levkivskyi, PR [14675](https://github.com/python/mypy/pull/14675))

### Mypyc 수정과 개선

- “non-trait base must be first…” 오류를 덜 자주 발생시킵니다 (Richard Si, PR [14468](https://github.com/python/mypy/pull/14468))
- bool 비교와 산술 연산에 대해 더 빠른 코드를 생성합니다 (Jukka Lehtosalo, PR [14489](https://github.com/python/mypy/pull/14489))
- 네이티브 클래스의 __(a)enter__/__(a)exit__를 최적화했습니다 (Jared Hance, PR [14530](https://github.com/python/mypy/pull/14530))
- 어트리뷰트 정의가 기반 클래스/트레이트와 충돌하는지 감지합니다 (Jukka Lehtosalo, PR [14535](https://github.com/python/mypy/pull/14535))
- __(r)divmod__ 던더를 지원합니다 (Richard Si, PR [14613](https://github.com/python/mypy/pull/14613))
- __pow__, __rpow__, __ipow__ 던더를 지원합니다 (Richard Si, PR [14616](https://github.com/python/mypy/pull/14616))
- 밑줄로 별표 언패킹할 때 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [14624](https://github.com/python/mypy/pull/14624))
- 딕셔너리의 유니언에 대한 반복을 수정했습니다 (Richard Si, PR [14713](https://github.com/python/mypy/pull/14713))

### 정의되지 않은 이름 감지(used-before-def) 수정

- 바다코끼리 연산자를 올바르게 처리합니다 (Stas Ilinskiy, PR [14646](https://github.com/python/mypy/pull/14646))
- match 대상의 바다코끼리 선언을 올바르게 처리합니다 (Stas Ilinskiy, PR [14665](https://github.com/python/mypy/pull/14665))

### Stubgen 개선

Stubgen은 라이브러리의 초안 스텁을 자동으로 생성하는 도구입니다.

- 최상위 수준 아래의 별칭을 허용합니다 (Chad Dombrova, PR [14388](https://github.com/python/mypy/pull/14388))
- 타입 변수의 상한에 PEP 604 유니언이 있을 때 발생하던 비정상 종료를 수정했습니다 (Shantanu, PR [14557](https://github.com/python/mypy/pull/14557))
- 생성된 .pyi 파일에서 PEP 604 유니언을 유지합니다 (hamdanal, PR [14601](https://github.com/python/mypy/pull/14601))

### Stubtest 개선

Stubtest는 스텁이 구현과 일치하는지 테스트하는 도구입니다.

- 오류 위치로 더 쉽게 이동할 수 있도록 메시지 형식을 업데이트했습니다 (Avasam, PR [14437](https://github.com/python/mypy/pull/14437))
- 이름 맹글링의 경계 사례를 더 잘 처리합니다 (Alex Waygood, PR [14596](https://github.com/python/mypy/pull/14596))

### 오류 보고와 메시지 변경

- 새로운 TypedDict 오류 코드 typeddict-unknown-key를 추가했습니다 (JoaquimEsteves, PR [14225](https://github.com/python/mypy/pull/14225))
- 오류 메시지에서 인자의 위치를 더 합리적으로 지정합니다 (Max Murin, PR [14562](https://github.com/python/mypy/pull/14562))
- 오류 메시지에서 모듈 이름에만 따옴표를 붙입니다 (Ilya Konstantinov, PR [14567](https://github.com/python/mypy/pull/14567))
- Enum()에 대한 오해를 부르는 메시지를 개선했습니다 (Rodrigo Silva, PR [14590](https://github.com/python/mypy/pull/14590))
- 정의가 typing에 없으면 `typing_extensions`에서 임포트하도록 제안합니다 (Shantanu, PR [14591](https://github.com/python/mypy/pull/14591))
- type-abstract 오류 코드를 일관되게 사용합니다 (Ivan Levkivskyi, PR [14619](https://github.com/python/mypy/pull/14619))
- TypedDict에 literal-required 오류 코드를 일관되게 사용합니다 (Ivan Levkivskyi, PR [14621](https://github.com/python/mypy/pull/14621))
- 일관되지 않던 dataclasses 플러그인 오류 메시지를 조정했습니다 (Wesley Collin Wright, PR [14637](https://github.com/python/mypy/pull/14637))
- 리터럴 bool 인자 오류 메시지를 통합했습니다 (Wesley Collin Wright, PR [14693](https://github.com/python/mypy/pull/14693))

### 그 밖의 수정과 개선

- 타입 가드가 위치 인자를 받는지 검사합니다 (EXPLOSION, PR [14238](https://github.com/python/mypy/pull/14238))
- Container와 Iterable의 유니언에 in 연산자를 사용할 때의 버그를 수정했습니다 (Max Murin, PR [14384](https://github.com/python/mypy/pull/14384))
- 메타클래스를 통한 type[T]의 프로토콜 추론을 지원합니다 (Ivan Levkivskyi, PR [14554](https://github.com/python/mypy/pull/14554))
- 바이트열 유사 타입 간의 겹치는 비교를 허용합니다 (Shantanu, PR [14658](https://github.com/python/mypy/pull/14658))
- README의 mypy 데몬 문서 링크를 수정했습니다 (Ivan Levkivskyi, PR [14644](https://github.com/python/mypy/pull/14644))

### Typeshed 업데이트

Typeshed는 이제 모듈화되어, 표준 라이브러리 스텁을 제외한 모든 것이 별도의 PyPI 패키지로 배포됩니다. typeshed 변경의 전체 목록은 [git log](https://github.com/python/typeshed/commits/main?after=5ebf892d0710a6e87925b8d138dfa597e7bb11cc+0&branch=main&path=stdlib)를 참고하세요.

### 감사의 말

이번 릴리스에 기여한 모든 mypy 기여자에게 감사드립니다.

- Alex Waygood
- Avasam
- Chad Dombrova
- dosisod
- EXPLOSION
- hamdanal
- Ilya Konstantinov
- Ivan Levkivskyi
- Jared Hance
- JoaquimEsteves
- Jukka Lehtosalo
- Marc Mueller
- Max Murin
- Michael Lee
- Michael R. Crusoe
- Richard Si
- Rodrigo Silva
- Shantanu
- Stas Ilinskiy
- Wesley Collin Wright
- Yilei “Dolee” Yang
- Yurii Karabas

또한 mypy 핵심 팀에 자금을 지원해 준 저희 고용주 Dropbox에도 감사드립니다.

게시: Max Murin

## Mypy 1.0

[2023년 2월 6일 월요일](https://mypy-lang.blogspot.com/2023/02/mypy-10-released.html)

방금 mypy 1.0을 Python Package Index([PyPI](https://pypi.org/project/mypy/))에 업로드했습니다. mypy는 Python용 정적 타입 검사기입니다. 이번 릴리스에는 새 기능, 성능 개선, 버그 수정이 포함되어 있습니다. 다음과 같이 설치할 수 있습니다:

```text
python3 -m pip install -U mypy
```

이번 릴리스의 전체 문서는 [Read the Docs](http://mypy.readthedocs.io)에서 읽을 수 있습니다.

### 새로운 릴리스 버전 체계

이제 mypy가 1.0에 도달했으므로 새로운 버전 체계로 전환합니다. mypy 버전 번호는 x.y.z 형식이 됩니다.

규칙:

- 기능 릴리스에 상당수의 사용자에게 영향을 주는 중대한 하위 호환성 파괴 변경이 포함되면 주 릴리스 번호(x)가 올라갑니다.
- 부 릴리스 번호(y)는 기능 릴리스마다 올라갑니다. 부 릴리스에는 typeshed의 업데이트된 표준 라이브러리 스텁이 포함됩니다.
- 수정만 있는 경우 포인트 릴리스 번호(z)가 올라갑니다.

대부분의 부 릴리스에는 최소한 typeshed에 사소하게나마 하위 호환되지 않는 변경이 있으므로 mypy는 SemVer를 사용하지 않습니다. 또한 많은 타입 검사 기능은 코드에서 새로운 정당한 문제를 찾아냅니다. 새 오류의 수가 매우 많지 않은 한 이러한 변경은 하위 호환되지 않는 변경으로 간주하지 않습니다.

하위 호환되지 않는 중대한 변경은 변경하기 전에 이전 기능 릴리스의 블로그 게시물에서 반드시 공지해야 합니다. 또한 사용자가 변경에 대비하고 문제를 보고할 수 있도록, 이전 릴리스는 (가능한 경우 언제나) 새 동작을 명시적으로 활성화하거나 비활성화하는 플래그를 제공해야 합니다. 기본값을 전환한 뒤에도 최소한 몇 번의 릴리스 동안은 기능 플래그를 유지해야 합니다.

자세한 내용과 버전 체계의 최신 내용은 [mypy 위키의 ”Release Process”](https://github.com/python/mypy/wiki/Release-Process)를 참고하세요.

### 성능 개선

Dropbox 내부 코드베이스의 타입을 검사할 때 mypy 1.0은 mypy 0.991보다 최대 40% 빠릅니다. 또한 성능 변화를 더 쉽게 추적할 수 있도록 mypy 최신 개발 버전의 성능을 측정하는 일일 작업도 마련했습니다.

많은 최적화가 이 개선에 기여했습니다:

- 어트리뷰트가 많은 클래스의 오류에 대한 성능을 개선했습니다 (Shantanu, PR [14379](https://github.com/python/mypy/pull/14379))
- make_simplified_union의 속도를 높였습니다 (Jukka Lehtosalo, PR [14370](https://github.com/python/mypy/pull/14370))
- get_proper_type(s)를 미세 최적화했습니다 (Jukka Lehtosalo, PR [14369](https://github.com/python/mypy/pull/14369))
- flatten_nested_unions를 미세 최적화했습니다 (Jukka Lehtosalo, PR [14368](https://github.com/python/mypy/pull/14368))
- 의미 분석기를 일부 미세 최적화했습니다 (Jukka Lehtosalo, PR [14367](https://github.com/python/mypy/pull/14367))
- 몇 가지 자잘한 미세 최적화를 했습니다 (Jukka Lehtosalo, PR [14366](https://github.com/python/mypy/pull/14366))
- 최적화: 의미 분석기에서 컨텍스트 관리자 사용을 몇 군데 피합니다 (Jukka Lehtosalo, PR [14360](https://github.com/python/mypy/pull/14360))
- 최적화: Type 서브클래스에서 항상 정의되는 어트리뷰트를 활성화합니다 (Jukka Lehtosalo, PR [14356](https://github.com/python/mypy/pull/14356))
- 최적화: 타입 분석기에서 비용이 큰 컨텍스트 관리자를 제거했습니다 (Jukka Lehtosalo, PR [14357](https://github.com/python/mypy/pull/14357))
- subtypes: Union/Union 서브타입 검사를 위한 빠른 경로를 추가했습니다 (Hugues, PR [14277](https://github.com/python/mypy/pull/14277))
- 미세 최적화: 불필요한 박싱을 일으키는 Bogus[int] 타입을 피합니다 (Jukka Lehtosalo, PR [14354](https://github.com/python/mypy/pull/14354))
- 오류가 사용자에게 표시되지 않으면 느린 오류 메시지 로직을 피합니다 (Jukka Lehtosalo, PR [14336](https://github.com/python/mypy/pull/14336))
- hasattr() 검사 구현의 속도를 높였습니다 (Jukka Lehtosalo, PR [14333](https://github.com/python/mypy/pull/14333))
- 자주 실행되는 코드 경로에서 컨텍스트 관리자 사용을 피합니다 (Jukka Lehtosalo, PR [14331](https://github.com/python/mypy/pull/14331))
- 다양한 타입 질의를 더 빠른 bool 타입 질의로 변경했습니다 (Jukka Lehtosalo, PR [14330](https://github.com/python/mypy/pull/14330))
- 재귀 타입 검사의 속도를 높였습니다 (Jukka Lehtosalo, PR [14326](https://github.com/python/mypy/pull/14326))
- 중첩 함수를 피하여 서브타입 검사를 최적화했습니다 (Jukka Lehtosalo, PR [14325](https://github.com/python/mypy/pull/14325))
- 서브타입 검사에서 타입 매개변수 검사를 최적화했습니다 (Jukka Lehtosalo, PR [14324](https://github.com/python/mypy/pull/14324))
- 타입 변수를 새로 만드는 작업(freshening)의 속도를 높였습니다 (Jukka Lehtosalo, PR [14323](https://github.com/python/mypy/pull/14323))
- **kwds에 대한 TypedDict 타입의 구현을 최적화했습니다 (Jukka Lehtosalo, PR [14316](https://github.com/python/mypy/pull/14316))

### 정의 전에 사용된 변수에 대한 경고

이제 변수가 정의되기 전에 사용하면 mypy가 오류를 냅니다. 이 기능은 기본적으로 활성화되어 있습니다. 기본적으로 mypy는 변수가 항상 정의되지 않은 상태라고 추론할 때 오류를 보고합니다.

```python
y = x  # E: Name "x" is used before definition [used-before-def]
x = 0
```

이 기능의 기여: Stas Ilinskiy.

### 정의되지 않았을 수 있는 변수 감지(실험적)

정의되지 않았을 수 있는 변수를 감지하는 새로운 실험적 오류 코드 possibly-undefined를 이제 사용할 수 있습니다:

```python
    if b:
        x = 0
    print(x)  # Error: Name "x" may be undefined [possibly-undefined]
```

이 오류 코드는 거짓 양성을 낼 수 있으므로 기본적으로 비활성화되어 있습니다.

이 기능의 기여: Stas Ilinskiy.

### “Self” 타입 지원

이제 [PEP 673](https://peps.python.org/pep-0673/)에서 도입된, [제네릭 self 타입](https://mypy.readthedocs.io/en/stable/generics.html#generic-methods-and-generic-self)을 선언하는 더 간단한 구문인 Self 타입이 있습니다. “self 타입”을 사용하기 위해 더 이상 타입 변수를 정의할 필요가 없으며, 어트리뷰트에도 사용할 수 있습니다. mypy 문서의 예:

```python
from typing import Self

class Friend:
    other: Self | None = None

    @classmethod
    def make_pair(cls) -> tuple[Self, Self]:
        a, b = cls(), cls()
        a.other = b
        b.other = a
        return a, b

class SuperFriend(Friend):
    pass

# a and b have the inferred type "SuperFriend", not "Friend"
a, b = SuperFriend.make_pair()
```

이 기능은 Python 3.11에서 도입되었습니다. 이전 Python 버전에서는 `typing_extensions`에서 Self의 백포트를 사용할 수 있습니다.

기여: Ivan Levkivskyi (PR [14041](https://github.com/python/mypy/pull/14041)).

### 타입 별칭에서 ParamSpec 지원

이제 타입 별칭에서 ParamSpec과 Concatenate를 사용할 수 있습니다. 예:

```python
from typing import ParamSpec, Callable

P = ParamSpec("P")
A = Callable[P, None]

def f(c: A[int, str]) -> None:
    c(1, "x")
```

이 기능의 기여: Ivan Levkivskyi (PR [14159](https://github.com/python/mypy/pull/14159)).

### ParamSpec과 제네릭 self 타입이 더 이상 실험적이지 않음

ParamSpec([PEP 612](https://www.python.org/dev/peps/pep-0612/))과 제네릭 self 타입 지원은 더 이상 실험적인 것으로 간주되지 않습니다.

### 기타 새 기능

- dataclass_transform([PEP 681](https://peps.python.org/pep-0681/))을 최소한으로 부분 구현했습니다 (Wesley Collin Wright, PR [14523](https://github.com/python/mypy/pull/14523))
- `typing_extensions`.TypeVar에 대한 기본 지원을 추가했습니다 (Marc Mueller, PR [14313](https://github.com/python/mypy/pull/14313))
- –debug-serialize 옵션을 추가했습니다 (Marc Mueller, PR [14155](https://github.com/python/mypy/pull/14155))
- final 변수의 초기화 식을 상수 폴딩합니다 (Jukka Lehtosalo, PR [14283](https://github.com/python/mypy/pull/14283))
- attrs에서 Final 인스턴스 어트리뷰트를 사용할 수 있도록 했습니다 (Tin Tvrtković, PR [14232](https://github.com/python/mypy/pull/14232))
- 함수 인자를 기반 클래스로 사용할 수 있도록 했습니다 (Ivan Levkivskyi, PR [14135](https://github.com/python/mypy/pull/14135))
- 믹스인 프로토콜에서 super()를 허용합니다 (Ivan Levkivskyi, PR [14082](https://github.com/python/mypy/pull/14082))
- dict.keys 멤버십에 대한 타입 추론을 추가했습니다 (Matthew Hughes, PR [13372](https://github.com/python/mypy/pull/13372))
- 어트리뷰트가 `__slots__`로 정의된 경우 클래스 어트리뷰트 접근에 대해 오류를 냅니다 (Harrison McCarty, PR [14125](https://github.com/python/mypy/pull/14125))
- 콜백 프로토콜에서 추가 어트리뷰트를 지원합니다 (Ivan Levkivskyi, PR [14084](https://github.com/python/mypy/pull/14084))

### 비정상 종료 수정

- 전방 참조가 있는 접두사 붙은 ParamSpec에서 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [14569](https://github.com/python/mypy/pull/14569))
- 같은 부분 타입을 두 번 해석할 때 발생하던 내부 비정상 종료를 수정했습니다 (Shantanu, PR [14552](https://github.com/python/mypy/pull/14552))
- 데몬 모드에서 새로운 임포트 순환이 있을 때 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [14508](https://github.com/python/mypy/pull/14508))
- mypy 데몬에서 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [14497](https://github.com/python/mypy/pull/14497))
- 증분 모드에서 Any 메타클래스로 인해 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [14495](https://github.com/python/mypy/pull/14495))
- 함수 밖의 컴프리헨션 안에서 await를 사용할 때 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [14486](https://github.com/python/mypy/pull/14486))
- 상한에 전방 참조가 있을 때 Self 타입에서 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [14206](https://github.com/python/mypy/pull/14206))
- 잘못된 super()를 메서드 밖에서 사용할 때 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [14208](https://github.com/python/mypy/pull/14208))
- frozen attrs로 재정의할 때 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [14186](https://github.com/python/mypy/pull/14186))
- 제네릭 함수가 중첩된 위치에 나타날 때 발생하던 증분 모드 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [14148](https://github.com/python/mypy/pull/14148))
- 잘못된 형식의 NamedTuple에서 발생하던 데몬 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [14119](https://github.com/python/mypy/pull/14119))
- ParamSpec 추론 중에 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [14118](https://github.com/python/mypy/pull/14118))
- 중첩된 제네릭 콜러블에서 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [14093](https://github.com/python/mypy/pull/14093))
- SyntaxError를 언패킹할 때 발생하던 비정상 종료를 수정했습니다 (Shantanu, PR [11499](https://github.com/python/mypy/pull/11499))
- 람다 안에서 부분 타입을 추론할 때 발생하던 비정상 종료를 수정했습니다 (Ivan Levkivskyi, PR [14087](https://github.com/python/mypy/pull/14087))
- 열거형에서 발생하던 비정상 종료를 수정했습니다 (Michael Lee, PR [14021](https://github.com/python/mypy/pull/14021))
- 잘못된 형식의 TypedDict와 disllow-any-expr를 함께 사용할 때 발생하던 비정상 종료를 수정했습니다 (Michael Lee, PR [13963](https://github.com/python/mypy/pull/13963))

### 오류 보고 개선

- self 누락에 대한 오류가 더 유용해졌습니다 (Shantanu, PR [14386](https://github.com/python/mypy/pull/14386))
- 오류 코드 truthy-iterable을 추가했습니다 (Marc Mueller, PR [13762](https://github.com/python/mypy/pull/13762))
- 오류 메시지의 복수형 표기를 수정했습니다 (KotlinIsland, PR [14411](https://github.com/python/mypy/pull/14411))

### Mypyc: match 문 지원

이제 mypyc가 Python 3.10의 match 문을 컴파일할 수 있습니다.

기여: dosisod (PR [13953](https://github.com/python/mypy/pull/13953)).

### 그 밖의 mypyc 수정과 개선

- 네이티브 클래스의 인스턴스에 대한 int(x)/float(x)/complex(x)를 최적화했습니다 (Richard Si, PR [14450](https://github.com/python/mypy/pull/14450))
- 항상 경고를 내보냅니다 (Richard Si, PR [14451](https://github.com/python/mypy/pull/14451))
- bool과 정수 변환이 더 빨라졌습니다 (Jukka Lehtosalo, PR [14422](https://github.com/python/mypy/pull/14422))
- 프로퍼티를 재정의하는 어트리뷰트를 지원합니다 (Jukka Lehtosalo, PR [14377](https://github.com/python/mypy/pull/14377))
- “in” 연산과 반복을 위해 집합 리터럴을 미리 계산합니다 (Richard Si, PR [14409](https://github.com/python/mypy/pull/14409))
- 비확장 클래스의 `__all__`을 설정하는 동안 전방 참조가 있는 대상을 로드하지 않도록 했습니다 (Richard Si, PR [14401](https://github.com/python/mypy/pull/14401))
- NewType 타입 호출을 컴파일 시 제거합니다 (Richard Si, PR [14398](https://github.com/python/mypy/pull/14398))
- 다중 상속에 대한 오류 메시지를 개선했습니다 (Joshua Bronson, PR [14344](https://github.com/python/mypy/pull/14344))
- 유니언 타입을 단순화합니다 (Jukka Lehtosalo, PR [14363](https://github.com/python/mypy/pull/14363))
- 유니언 단순화를 수정했습니다 (Jukka Lehtosalo, PR [14364](https://github.com/python/mypy/pull/14364))
- typeshed의 Collection 변경에 맞춰 수정했습니다 (Shantanu, PR [13994](https://github.com/python/mypy/pull/13994))
- enum.Enum을 사용할 수 있도록 했습니다 (Shantanu, PR [13995](https://github.com/python/mypy/pull/13995))
- Arch Linux에서의 컴파일을 수정했습니다 (dosisod, PR [13978](https://github.com/python/mypy/pull/13978))

### 문서 개선

- 문서와 오류 메시지를 여러 군데 다듬었습니다 (Jukka Lehtosalo, PR [14574](https://github.com/python/mypy/pull/14574))
- 제네릭 문서를 개선했습니다 (Shantanu, PR [14587](https://github.com/python/mypy/pull/14587))
- 프로토콜 문서를 개선했습니다 (Shantanu, PR [14577](https://github.com/python/mypy/pull/14577))
- 동적 타이핑 문서를 개선했습니다 (Shantanu, PR [14576](https://github.com/python/mypy/pull/14576))
- 흔한 문제 페이지를 개선했습니다 (Shantanu, PR [14581](https://github.com/python/mypy/pull/14581))
- 최상위 수준의 TypedDict 페이지를 추가했습니다 (Shantanu, PR [14584](https://github.com/python/mypy/pull/14584))
- 시작하기 문서를 추가로 개선했습니다 (Shantanu, PR [14572](https://github.com/python/mypy/pull/14572))
- truthy-function 문서를 “선택적 검사”에서 “기본적으로 활성화됨”으로 옮겼습니다 (Anders Kaseorg, PR [14380](https://github.com/python/mypy/pull/14380))
- 데코레이터 팩토리 문서에서 암시적 선택적 타입의 사용을 피했습니다 (Tom Schraitle, PR [14156](https://github.com/python/mypy/pull/14156))
- install-types 관련 문서를 명확히 했습니다 (Shantanu, PR [14003](https://github.com/python/mypy/pull/14003))
- 모듈 수준 type ignore 오류를 더 쉽게 검색할 수 있도록 했습니다 (Shantanu, PR [14342](https://github.com/python/mypy/pull/14342))
- README에서 mypy 데몬을 소개합니다 (Ivan Levkivskyi, PR [14248](https://github.com/python/mypy/pull/14248))
- README에 오류 코드 링크를 추가했습니다 (Ivan Levkivskyi, PR [14249](https://github.com/python/mypy/pull/14249))
- 보고서 생성이 캐시를 비활성화한다는 점을 문서화했습니다 (Ilya Konstantinov, PR [14402](https://github.com/python/mypy/pull/14402))
- mypy가 베타 소프트웨어라는 언급을 없앴습니다 (Ivan Levkivskyi, PR [14251](https://github.com/python/mypy/pull/14251))
- Flycheck-mypy는 그 기능이 Flycheck에 병합되어 사용이 중단되었습니다 (Ivan Levkivskyi, PR [14247](https://github.com/python/mypy/pull/14247))
- “Declaring decorators”의 코드 예제를 업데이트했습니다 (ChristianWitzler, PR [14131](https://github.com/python/mypy/pull/14131))

### Stubtest 개선

Stubtest는 스텁이 구현과 일치하는지 테스트하는 도구입니다.

- `__all__` 관련 오류의 메시지를 개선했습니다 (Alex Waygood, PR [14362](https://github.com/python/mypy/pull/14362))
- 전역 네임스페이스의 이름이 임포트된 것인지 판단하는 휴리스틱을 개선했습니다 (Alex Waygood, PR [14270](https://github.com/python/mypy/pull/14270))
- 모듈 임포트 시 BaseException을 잡습니다 (Shantanu, PR [14284](https://github.com/python/mypy/pull/14284))
- 내보낸 심벌 오류를 `__all__` object_path와 연결합니다 (Nikita Sobolev, PR [14217](https://github.com/python/mypy/pull/14217))
- 무시되는 모듈 던더 목록에 __warningregistry__를 추가했습니다 (Nikita Sobolev, PR [14218](https://github.com/python/mypy/pull/14218))
- 스텁에 기본값이 있으면 그 값이 올바른지 검사합니다 (Jelle Zijlstra, PR [14085](https://github.com/python/mypy/pull/14085))

### Stubgen 개선

Stubgen은 라이브러리의 초안 스텁을 자동으로 생성하는 도구입니다.

- dll을 C 모듈로 취급합니다 (Shantanu, PR [14503](https://github.com/python/mypy/pull/14503))

### 그 밖의 주요 수정과 개선

- 최근 typeshed 변경에 따라 스텁 제안을 업데이트했습니다 (Alex Waygood, PR [14265](https://github.com/python/mypy/pull/14265))
- 캐시를 사용할 때의 attrs 프로토콜 검사를 수정했습니다 (Marc Mueller, PR [14558](https://github.com/python/mypy/pull/14558))
- 피연산자 항목 타입에 사용자 정의 __eq__가 있을 때의 엄격한 동등성 검사를 수정했습니다 (Jukka Lehtosalo, PR [14513](https://github.com/python/mypy/pull/14513))
- object를 항상 참으로 평가되는 것으로 간주하지 않습니다 (Jukka Lehtosalo, PR [14510](https://github.com/python/mypy/pull/14510))
- 딕셔너리 리터럴 컨텍스트로 쓰이는 TypedDict의 유니언을 올바르게 지원합니다 (Ivan Levkivskyi, PR [14505](https://github.com/python/mypy/pull/14505))
- Self와 값 제한이 있는 TypeVar를 사용하는 제네릭 클래스에서 타입을 올바르게 확장합니다 (Ivan Levkivskyi, PR [14491](https://github.com/python/mypy/pull/14491))
- 호출 구문으로 정의된 재귀 TypedDict/NamedTuple을 수정했습니다 (Ivan Levkivskyi, PR [14488](https://github.com/python/mypy/pull/14488))
- 클래스가 Any를 상속할 때의 타입 추론 문제를 수정했습니다 (Shantanu, PR [14404](https://github.com/python/mypy/pull/14404))
- six를 사용하는 제네릭 기반 클래스에 대한 거짓 양성을 수정했습니다 (Ivan Levkivskyi, PR [14478](https://github.com/python/mypy/pull/14478))
- 네임스페이스 모드에서 확장자가 없는 스크립트를 모듈로 읽지 않도록 했습니다 (Tim Geypens, PR [14335](https://github.com/python/mypy/pull/14335))
- 유니언 안의 제약이 있는 타입 변수에 대한 추론을 수정했습니다 (Christoph Tyralla, PR [14396](https://github.com/python/mypy/pull/14396))
- typing에서 임포트한 Unpack을 수정했습니다 (Marc Mueller, PR [14378](https://github.com/python/mypy/pull/14378))
- ini 설정의 여러 줄 값에서 후행 쉼표를 허용합니다 (Nikita Sobolev, PR [14240](https://github.com/python/mypy/pull/14240))
- Union과 제너레이터 또는 코루틴이 관련된 거짓 음성을 수정했습니다 (Shantanu, PR [14224](https://github.com/python/mypy/pull/14224))
- 콜러블로 쓰이는 타입에 대한 ParamSpec 제약을 수정했습니다 (Vincent Vanlaer, PR [14153](https://github.com/python/mypy/pull/14153))
- 고정 길이 튜플이 있는 타입 별칭을 수정했습니다 (Jukka Lehtosalo, PR [14184](https://github.com/python/mypy/pull/14184))
- 타입 별칭과 새로운 스타일의 유니언에 관한 문제를 수정했습니다 (Jukka Lehtosalo, PR [14181](https://github.com/python/mypy/pull/14181))
- 유니언을 덜 적극적으로 단순화합니다 (Ivan Levkivskyi, PR [14178](https://github.com/python/mypy/pull/14178))
- 콜러블 겹침 로직을 단순화했습니다 (Ivan Levkivskyi, PR [14174](https://github.com/python/mypy/pull/14174))
- 유니언 타입 변수에 할당할 때 빈 컨텍스트를 시도합니다 (Ivan Levkivskyi, PR [14151](https://github.com/python/mypy/pull/14151))
- 재귀 타입을 개선했습니다 (Ivan Levkivskyi, PR [14147](https://github.com/python/mypy/pull/14147))
- 숫자가 아니고 비어 있지 않은 FORCE_COLOR를 참으로 처리합니다 (Shantanu, PR [14140](https://github.com/python/mypy/pull/14140))
- 재귀 타입 별칭을 수정했습니다 (Ivan Levkivskyi, PR [14136](https://github.com/python/mypy/pull/14136))
- Python 3.11에서 Enum 이름을 올바르게 처리합니다 (Ivan Levkivskyi, PR [14133](https://github.com/python/mypy/pull/14133))
- 콜백 프로토콜에 대해 클래스 객체가 메타클래스로 폴백하는 동작을 수정했습니다 (Ivan Levkivskyi, PR [14121](https://github.com/python/mypy/pull/14121))
- 콜러블 ClassVar에서 self 타입을 올바르게 지원합니다 (Ivan Levkivskyi, PR [14115](https://github.com/python/mypy/pull/14115))
- 중첩된 위치와 어트리뷰트에서의 타입 변수 충돌을 수정했습니다 (Ivan Levkivskyi, PR [14095](https://github.com/python/mypy/pull/14095))
- 클래스 변수를 읽기 전용 어트리뷰트의 구현으로 허용합니다 (Ivan Levkivskyi, PR [14081](https://github.com/python/mypy/pull/14081))
- 경고로 인해 dmypy가 실패하지 않도록 했습니다 (Andrzej Bartosiński, PR [14102](https://github.com/python/mypy/pull/14102))
- mypy 데몬에서 중첩된 정의를 올바르게 처리합니다 (Ivan Levkivskyi, PR [14104](https://github.com/python/mypy/pull/14104))
- 가능한 승격이 있으면 분기를 도달할 수 없는 것으로 간주하지 않습니다 (Ivan Levkivskyi, PR [14077](https://github.com/python/mypy/pull/14077))
- 구상 서브클래스에서 오버로드된 메서드의 호환되지 않는 재정의를 수정했습니다 (Shantanu, PR [14017](https://github.com/python/mypy/pull/14017))
- 타입 별칭에서 새로운 스타일의 유니언 구문을 수정했습니다 (Jukka Lehtosalo, PR [14008](https://github.com/python/mypy/pull/14008))
- 오버로드 호환성 검사를 수정하고 최적화했습니다 (Shantanu, PR [14018](https://github.com/python/mypy/pull/14018))
- 임포트를 통한 재정의 처리를 개선했습니다 (Shantanu, PR [13969](https://github.com/python/mypy/pull/13969))
- 암시적으로 내보낸 (일부) 타입을 유지합니다 (Shantanu, PR [13967](https://github.com/python/mypy/pull/13967))

### Typeshed 업데이트

Typeshed는 이제 모듈화되어, 표준 라이브러리 스텁을 제외한 모든 것이 별도의 PyPI 패키지로 배포됩니다. typeshed 변경의 전체 목록은 [git log](https://github.com/python/typeshed/commits/main?after=ea0ae2155e8a04c9837903c3aff8dd5ad5f36ebc+0&branch=main&path=stdlib)를 참고하세요.

### 감사의 말

이번 릴리스에 기여한 모든 mypy 기여자에게 감사드립니다.

- Alessio Izzo
- Alex Waygood
- Anders Kaseorg
- Andrzej Bartosiński
- Avasam
- ChristianWitzler
- Christoph Tyralla
- dosisod
- Harrison McCarty
- Hugo van Kemenade
- Hugues
- Ilya Konstantinov
- Ivan Levkivskyi
- Jelle Zijlstra
- jhance
- johnthagen
- Jonathan Daniel
- Joshua Bronson
- Jukka Lehtosalo
- KotlinIsland
- Lakshay Bisht
- Lefteris Karapetsas
- Marc Mueller
- Matthew Hughes
- Michael Lee
- Nick Drozd
- Nikita Sobolev
- Richard Si
- Shantanu
- Stas Ilinskiy
- Tim Geypens
- Tin Tvrtković
- Tom Schraitle
- Valentin Stanciu
- Vincent Vanlaer

또한 mypy 핵심 팀에 자금을 지원해 준 저희 고용주 Dropbox에도 감사드립니다.

게시: Stas Ilinskiy

## 이전 릴리스

이전 릴리스에 대한 정보는 https://mypy-lang.blogspot.com/ 의 게시물을 참고하세요
