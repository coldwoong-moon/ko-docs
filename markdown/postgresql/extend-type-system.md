<!-- 원문: https://www.postgresql.org/docs/19/extend-type-system.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 36.2. PostgreSQL 타입 시스템 {#EXTEND-TYPE-SYSTEM}

PostgreSQL 데이터 타입은 기본 타입, 컨테이너 타입, 도메인, 의사 타입으로 나눌 수 있습니다.

## 36.2.1. 기본 타입 {#EXTEND-TYPE-SYSTEM-BASE}

기본 타입은 `integer`처럼 SQL 언어 수준보다 아래에서(보통 C와 같은 저수준 언어로) 구현된 타입입니다. 일반적으로 흔히 추상 데이터 타입이라고 하는 것에 해당합니다. PostgreSQL은 사용자가 제공하는 함수를 통해서만 그러한 타입을 다룰 수 있으며, 사용자가 설명하는 범위 안에서만 그러한 타입의 동작을 이해합니다. 내장 기본 타입은 [8장](datatype.md)에 설명되어 있습니다.

열거형(enum) 타입은 기본 타입의 하위 범주로 볼 수 있습니다. 주요 차이점은 저수준 프로그래밍 없이 SQL 명령만으로 만들 수 있다는 것입니다. 자세한 정보는 [8.7절](datatype-enum.md)을 참고하세요.

## 36.2.2. 컨테이너 타입 {#EXTEND-TYPE-SYSTEM-CONTAINER}

PostgreSQL에는 다른 타입의 여러 값이 들어 있는 타입인 "컨테이너" 타입이 세 종류 있습니다. 배열, 복합, 범위입니다.

배열은 모두 같은 타입인 여러 값을 담을 수 있습니다. 배열 타입은 각 기본 타입, 복합 타입, 범위 타입, 도메인 타입마다 자동으로 만들어집니다. 하지만 배열의 배열은 없습니다. 타입 시스템의 관점에서 다차원 배열은 1차원 배열과 같습니다. 자세한 정보는 [8.15절](arrays.md)를 참고하세요.

복합 타입 또는 행 타입은 사용자가 테이블을 만들 때마다 만들어집니다. [CREATE TYPE](sql-createtype.md)을 사용하여 연관된 테이블이 없는 "독립형" 복합 타입을 정의할 수도 있습니다. 복합 타입은 단순히 연관된 필드 이름이 있는 타입의 목록입니다. 복합 타입의 값은 필드 값의 행 또는 레코드입니다. 자세한 정보는 [8.16절](rowtypes.md)을 참고하세요.

범위 타입은 같은 타입의 두 값, 즉 범위의 하한과 상한을 담을 수 있습니다. 범위 타입은 사용자가 만들지만 몇 가지 내장 범위 타입도 있습니다. 자세한 정보는 [8.17절](rangetypes.md)을 참고하세요.

## 36.2.3. 도메인 {#EXTEND-TYPE-SYSTEM-DOMAINS}

도메인은 특정 기반 타입을 바탕으로 하며, 많은 용도에서 기반 타입과 바꿔 쓸 수 있습니다. 하지만 도메인에는 유효한 값을 기반 타입이 허용하는 값의 부분 집합으로 제한하는 제약 조건이 있을 수 있습니다. 도메인은 SQL 명령 [CREATE DOMAIN](sql-createdomain.md)을 사용하여 만듭니다. 자세한 정보는 [8.18절](domains.md)을 참고하세요.

## 36.2.4. 의사 타입 {#EXTEND-TYPE-SYSTEM-PSEUDO}

특수한 용도를 위한 "의사 타입"이 몇 가지 있습니다. 의사 타입은 테이블의 열이나 컨테이너 타입의 구성 요소로 나타날 수 없지만, 함수의 인수 타입과 결과 타입을 선언하는 데 사용할 수 있습니다. 이는 타입 시스템 안에서 특수한 종류의 함수를 식별하는 메커니즘을 제공합니다. 기존 의사 타입은 [표 8.27](datatype-pseudo.md#DATATYPE-PSEUDOTYPES-TABLE)에 나열되어 있습니다.

## 36.2.5. 다형성 타입 {#EXTEND-TYPES-POLYMORPHIC}

특히 흥미로운 의사 타입은 *다형성 함수*를 선언하는 데 사용되는 *다형성 타입*입니다. 이 강력한 기능을 사용하면 단일 함수 정의가 여러 다른 데이터 타입에서 동작할 수 있으며, 구체적인 데이터 타입은 특정 호출에서 실제로 전달된 데이터 타입에 따라 결정됩니다. 다형성 타입은 [표 36.1](#EXTEND-TYPES-POLYMORPHIC-TABLE)에 나와 있습니다. 사용 예제 몇 가지는 [36.5.11절](xfunc-sql.md#XFUNC-SQL-POLYMORPHIC-FUNCTIONS)에 있습니다.

<a id="EXTEND-TYPES-POLYMORPHIC-TABLE"></a>**표 36.1. 다형성 타입**

| 이름 | 패밀리 | 설명 |
| --- | --- | --- |
| `anyelement` | 단순 | 함수가 모든 데이터 타입을 받음을 나타냅니다 |
| `anyarray` | 단순 | 함수가 모든 배열 데이터 타입을 받음을 나타냅니다 |
| `anynonarray` | 단순 | 함수가 배열이 아닌 모든 데이터 타입을 받음을 나타냅니다 |
| `anyenum` | 단순 | 함수가 모든 열거형 데이터 타입을 받음을 나타냅니다([8.7절](datatype-enum.md) 참고) |
| `anyrange` | 단순 | 함수가 모든 범위 데이터 타입을 받음을 나타냅니다([8.17절](rangetypes.md) 참고) |
| `anymultirange` | 단순 | 함수가 모든 다중 범위 데이터 타입을 받음을 나타냅니다([8.17절](rangetypes.md) 참고) |
| `anycompatible` | 공통 | 함수가 모든 데이터 타입을 받으며, 여러 인수를 공통 데이터 타입으로 자동 승격함을 나타냅니다 |
| `anycompatiblearray` | 공통 | 함수가 모든 배열 데이터 타입을 받으며, 여러 인수를 공통 데이터 타입으로 자동 승격함을 나타냅니다 |
| `anycompatiblenonarray` | 공통 | 함수가 배열이 아닌 모든 데이터 타입을 받으며, 여러 인수를 공통 데이터 타입으로 자동 승격함을 나타냅니다 |
| `anycompatiblerange` | 공통 | 함수가 모든 범위 데이터 타입을 받으며, 여러 인수를 공통 데이터 타입으로 자동 승격함을 나타냅니다 |
| `anycompatiblemultirange` | 공통 | 함수가 모든 다중 범위 데이터 타입을 받으며, 여러 인수를 공통 데이터 타입으로 자동 승격함을 나타냅니다 |

다형성 인수와 결과는 서로 연결되어 있으며, 다형성 함수를 호출하는 질의의 구문을 분석할 때 구체적인 데이터 타입으로 결정됩니다. 다형성 인수가 둘 이상이면 입력 값의 실제 데이터 타입이 아래에 설명된 대로 일치해야 합니다. 함수의 결과 타입이 다형성이거나 함수에 다형성 타입의 출력 매개변수가 있으면, 그 결과의 타입은 아래에 설명된 대로 다형성 입력의 실제 타입에서 추론합니다.

"단순" 패밀리의 다형성 타입에서 일치 및 추론 규칙은 다음과 같이 동작합니다.

`anyelement`로 선언된 각 위치(인수 또는 반환 값)에는 어떤 구체적인 실제 데이터 타입이든 올 수 있지만, 주어진 호출에서는 모두 *같은* 실제 타입이어야 합니다. `anyarray`로 선언된 각 위치에는 어떤 배열 데이터 타입이든 올 수 있지만, 마찬가지로 모두 같은 타입이어야 합니다. 그리고 마찬가지로 `anyrange`로 선언된 위치는 모두 같은 범위 타입이어야 합니다. `anymultirange`도 마찬가지입니다.

또한 `anyarray`로 선언된 위치와 `anyelement`로 선언된 위치가 함께 있으면, `anyarray` 위치의 실제 배열 타입은 `anyelement` 위치에 나타나는 것과 같은 타입의 요소로 이루어진 배열이어야 합니다. `anynonarray`는 `anyelement`와 정확히 똑같이 처리되지만, 실제 타입이 배열 타입이 아니어야 한다는 추가 제약이 더해집니다. `anyenum`은 `anyelement`와 정확히 똑같이 처리되지만, 실제 타입이 열거형 타입이어야 한다는 추가 제약이 더해집니다.

마찬가지로 `anyrange`로 선언된 위치와 `anyelement`나 `anyarray`로 선언된 위치가 함께 있으면, `anyrange` 위치의 실제 범위 타입은 하위 타입이 `anyelement` 위치에 나타나는 타입과 같고 `anyarray` 위치의 요소 타입과도 같은 범위여야 합니다. `anymultirange`로 선언된 위치가 있으면, 그 실제 다중 범위 타입에는 `anyrange`로 선언된 매개변수와 일치하는 범위와, `anyelement`와 `anyarray`로 선언된 매개변수와 일치하는 기본 요소가 들어 있어야 합니다.

따라서 둘 이상의 인수 위치를 다형성 타입으로 선언하면, 최종적으로 실제 인수 타입의 특정 조합만 허용됩니다. 예를 들어 `equal(anyelement, anyelement)`로 선언된 함수는 같은 데이터 타입이기만 하면 어떤 두 입력 값이든 받습니다.

함수의 반환 값을 다형성 타입으로 선언하는 경우 역시 다형성인 인수 위치가 적어도 하나 있어야 하며, 다형성 인수에 제공된 실제 데이터 타입이 그 호출의 실제 결과 타입을 결정합니다. 예를 들어 배열 첨자 메커니즘이 아직 없었다면, 첨자를 구현하는 함수를 `subscript(anyarray, integer) returns anyelement`로 정의할 수 있습니다. 이 선언은 실제 첫 번째 인수가 배열 타입이 되도록 제약하고, 파서가 실제 첫 번째 인수의 타입에서 올바른 결과 타입을 추론할 수 있게 합니다. 또 다른 예로, `f(anyarray) returns anyenum`으로 선언된 함수는 열거형 타입의 배열만 받습니다.

대부분의 경우 파서는 같은 패밀리에 속한 다른 다형성 타입의 인수에서 다형성 결과 타입의 실제 데이터 타입을 추론할 수 있습니다. 예를 들어 `anyarray`는 `anyelement`에서 추론할 수 있으며 그 반대도 가능합니다. 예외적으로 `anyrange` 타입의 다형성 결과에는 `anyrange` 타입의 인수가 필요하며, `anyarray`나 `anyelement` 인수에서 추론할 수 없습니다. 하위 타입이 같은 범위 타입이 여러 개 있을 수 있기 때문입니다.

`anynonarray`와 `anyenum`은 별도의 타입 변수를 나타내지 않는다는 점에 유의하세요. 추가 제약이 있을 뿐 `anyelement`와 같은 타입입니다. 예를 들어 함수를 `f(anyelement, anyenum)`으로 선언하는 것은 `f(anyenum, anyenum)`으로 선언하는 것과 동등합니다. 두 실제 인수 모두 같은 열거형 타입이어야 합니다.

"공통" 패밀리의 다형성 타입에서 일치 및 추론 규칙은 "단순" 패밀리와 거의 같게 동작하지만 한 가지 큰 차이가 있습니다. 인수의 실제 타입은 하나의 공통 타입으로 암시적으로 캐스트할 수 있기만 하면 동일할 필요가 없습니다. 공통 타입은 `UNION` 및 관련 구문과 같은 규칙에 따라 선택됩니다([10.5절](typeconv-union-case.md) 참고). 공통 타입을 선택할 때는 `anycompatible`과 `anycompatiblenonarray` 입력의 실제 타입, `anycompatiblearray` 입력의 배열 요소 타입, `anycompatiblerange` 입력의 범위 하위 타입, `anycompatiblemultirange` 입력의 다중 범위 하위 타입을 고려합니다. `anycompatiblenonarray`가 있으면 공통 타입은 배열이 아닌 타입이어야 합니다. 공통 타입이 식별되면 `anycompatible`과 `anycompatiblenonarray` 위치의 인수는 자동으로 그 타입으로 캐스트되고, `anycompatiblearray` 위치의 인수는 자동으로 그 타입의 배열 타입으로 캐스트됩니다.

하위 타입만 알아서는 범위 타입을 선택할 방법이 없으므로, `anycompatiblerange`나 `anycompatiblemultirange`를 사용하려면 그 타입으로 선언된 모든 인수의 실제 범위 타입이나 다중 범위 타입이 같아야 하고, 범위 값의 캐스트가 필요하지 않도록 그 타입의 하위 타입이 선택된 공통 타입과 일치해야 합니다. `anyrange`와 `anymultirange`의 경우와 마찬가지로, `anycompatiblerange`와 `anymultirange`를 함수 결과 타입으로 사용하려면 `anycompatiblerange`나 `anycompatiblemultirange` 인수가 있어야 합니다.

`anycompatibleenum` 타입은 없다는 점에 주목하세요. 보통 열거형 타입으로의 암시적 캐스트가 없으므로 서로 다른 열거형 입력에 대한 공통 타입을 결정할 방법이 없으며, 따라서 그러한 타입은 그다지 유용하지 않을 것입니다.

"단순"과 "공통" 다형성 패밀리는 서로 독립적인 두 타입 변수 집합을 나타냅니다. 예를 들어 다음을 생각해 보세요.

```sql
CREATE FUNCTION myfunc(a anyelement, b anyelement,
                       c anycompatible, d anycompatible)
RETURNS anycompatible AS ...
```

이 함수의 실제 호출에서 처음 두 입력은 정확히 같은 타입이어야 합니다. 마지막 두 입력은 공통 타입으로 승격할 수 있어야 하지만, 이 타입은 처음 두 입력의 타입과 아무런 관련이 없어도 됩니다. 결과는 마지막 두 입력의 공통 타입을 갖습니다.

가변 인수 함수([36.5.6절](xfunc-sql.md#XFUNC-SQL-VARIADIC-FUNCTIONS)과 같이 가변 개수의 인수를 받는 함수)도 다형성일 수 있습니다. 마지막 매개변수를 `VARIADIC anyarray`나 `VARIADIC anycompatiblearray`로 선언하면 됩니다. 인수 일치와 실제 결과 타입 결정의 목적상, 그러한 함수는 적절한 수의 `anynonarray`나 `anycompatiblenonarray` 매개변수를 쓴 것과 똑같이 동작합니다.
