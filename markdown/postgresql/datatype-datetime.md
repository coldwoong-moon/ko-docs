<!-- 원문: https://www.postgresql.org/docs/19/datatype-datetime.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 8.5. 날짜/시간 타입 {#DATATYPE-DATETIME}

PostgreSQL은 [표 8.9](#DATATYPE-DATETIME-TABLE)에 나온 SQL 날짜 및 시간 타입 전체를 지원합니다. 이 데이터 타입에 사용할 수 있는 연산은 [9.9절](functions-datetime.md)에 설명되어 있습니다. 날짜는 그레고리력이 도입되기 전의 연도에도 그레고리력에 따라 계산합니다(자세한 정보는 [B.6절](https://www.postgresql.org/docs/19/datetime-units-history.html) 참고).

<a id="DATATYPE-DATETIME-TABLE"></a>**표 8.9. 날짜/시간 타입**

| 이름 | 저장 크기 | 설명 | 최솟값 | 최댓값 | 해상도 |
| --- | --- | --- | --- | --- | --- |
| `timestamp [ (p) ] [ without time zone ]` | 8바이트 | 날짜와 시각 모두(시간대 변환 없음) | 기원전 4713년 | 서기 294276년 | 1마이크로초 |
| `timestamp [ (p) ] with time zone` | 8바이트 | 날짜와 시각 모두, 시간대 변환 있음 | 기원전 4713년 | 서기 294276년 | 1마이크로초 |
| `date` | 4바이트 | 날짜(하루 중 시각 없음) | 기원전 4713년 | 서기 5874897년 | 1일 |
| `time [ (p) ] [ without time zone ]` | 8바이트 | 하루 중 시각(날짜 없음) | 00:00:00 | 24:00:00 | 1마이크로초 |
| `time [ (p) ] with time zone` | 12바이트 | 하루 중 시각(날짜 없음), 시간대 있음 | 00:00:00+1559 | 24:00:00-1559 | 1마이크로초 |
| `interval [ fields ] [ (p) ]` | 16바이트 | 시간 간격 | -178000000년 | 178000000년 | 1마이크로초 |

!!! note "Note"

    SQL 표준은 `timestamp`라고만 쓰는 것이 `timestamp without time zone`과 동등할 것을 요구하며, PostgreSQL은 이 동작을 따릅니다. `timestamptz`는 `timestamp with time zone`의 약어로 받아들이며, 이는 PostgreSQL 확장입니다.

`time`, `timestamp`, `interval`은 초 필드에 유지되는 소수 자릿수를 지정하는 선택적인 정밀도 값 `p`를 받습니다. 기본적으로 정밀도에 명시적인 한계는 없습니다. `p`의 허용 범위는 0부터 6까지입니다.

`interval` 타입에는 추가 옵션이 있으며, 다음 구문 가운데 하나를 써서 저장되는 필드의 집합을 제한할 수 있습니다.

```text
YEAR
MONTH
DAY
HOUR
MINUTE
SECOND
YEAR TO MONTH
DAY TO HOUR
DAY TO MINUTE
DAY TO SECOND
HOUR TO MINUTE
HOUR TO SECOND
MINUTE TO SECOND
```

`fields`와 `p`를 모두 지정하는 경우, 정밀도는 초에만 적용되므로 `fields`에 `SECOND`가 포함되어야 한다는 점에 유의하세요.

`time with time zone` 타입은 SQL 표준에 정의되어 있지만, 그 정의에는 유용성이 의심스러운 속성이 있습니다. 대부분의 경우 `date`, `time`, `timestamp without time zone`, `timestamp with time zone`의 조합이 모든 애플리케이션에 필요한 날짜/시간 기능을 전부 제공할 것입니다.

## 8.5.1. 날짜/시간 입력 {#DATATYPE-DATETIME-INPUT}

날짜와 시간 입력은 ISO 8601, SQL 호환, 전통적인 POSTGRES 등을 포함하여 거의 모든 합리적인 형식으로 받아들입니다. (PostgreSQL은 ISO 8601에서 선택 사항인 부호 있는 연도를 지원하지 않습니다.) 일부 형식에서는 날짜 입력의 일, 월, 년 순서가 모호하므로 이 필드들의 예상되는 순서를 지정할 수 있습니다. [DateStyle](runtime-config-client.md#GUC-DATESTYLE) 매개변수를 `MDY`로 설정하면 월-일-년으로, `DMY`로 설정하면 일-월-년으로, `YMD`로 설정하면 년-월-일로 해석합니다.

PostgreSQL은 날짜/시간 입력을 SQL 표준이 요구하는 것보다 유연하게 처리합니다. 날짜/시간 입력의 정확한 구문 분석 규칙과 월, 요일, 시간대를 포함하여 인식되는 텍스트 필드는 [부록 B](https://www.postgresql.org/docs/19/datetime-appendix.html)를 참고하세요.

모든 날짜나 시간 리터럴 입력은 텍스트 문자열처럼 작은따옴표로 묶어야 한다는 점을 기억하세요. 자세한 정보는 [4.1.2.7절](sql-syntax-lexical.md#SQL-SYNTAX-CONSTANTS-GENERIC)을 참고하세요. SQL은 다음 구문을 요구합니다.

```text
type [ (p) ] 'value'
```

여기에서 `p`는 초 필드의 소수 자릿수를 나타내는 선택적인 정밀도 지정입니다. 정밀도는 `time`, `timestamp`, `interval` 타입에 지정할 수 있으며 범위는 0부터 6까지입니다. 상수 지정에서 정밀도를 지정하지 않으면 기본적으로 리터럴 값의 정밀도를 사용합니다(단, 6자리를 넘지 않습니다).

### 8.5.1.1. 날짜 {#DATATYPE-DATETIME-INPUT-DATES}

[표 8.10](#DATATYPE-DATETIME-DATE-TABLE)에 `date` 타입에 사용할 수 있는 입력의 몇 가지 예가 나와 있습니다.

<a id="DATATYPE-DATETIME-DATE-TABLE"></a>**표 8.10. 날짜 입력**

| 예제 | 설명 |
| --- | --- |
| 1999-01-08 | ISO 8601. 모든 모드에서 1월 8일(권장 형식) |
| January 8, 1999 | 모든 `datestyle` 입력 모드에서 모호하지 않음 |
| 1/8/1999 | `MDY` 모드에서는 1월 8일, `DMY` 모드에서는 8월 1일 |
| 1/18/1999 | `MDY` 모드에서는 1월 18일, 다른 모드에서는 거부됨 |
| 01/02/03 | `MDY` 모드에서는 2003년 1월 2일, `DMY` 모드에서는 2003년 2월 1일, `YMD` 모드에서는 2001년 2월 3일 |
| 1999-Jan-08 | 모든 모드에서 1월 8일 |
| Jan-08-1999 | 모든 모드에서 1월 8일 |
| 08-Jan-1999 | 모든 모드에서 1월 8일 |
| 99-Jan-08 | `YMD` 모드에서는 1월 8일, 그 밖에는 오류 |
| 08-Jan-99 | 1월 8일. 단, `YMD` 모드에서는 오류 |
| Jan-08-99 | 1월 8일. 단, `YMD` 모드에서는 오류 |
| 19990108 | ISO 8601. 모든 모드에서 1999년 1월 8일 |
| 990108 | ISO 8601. 모든 모드에서 1999년 1월 8일 |
| 1999.008 | 연도와 그 해의 몇 번째 날 |
| J2451187 | 율리우스일 |
| January 8, 99 BC | 기원전 99년 |

### 8.5.1.2. 시각 {#DATATYPE-DATETIME-INPUT-TIMES}

하루 중 시각을 나타내는 타입은 `time [ (p) ] without time zone`과 `time [ (p) ] with time zone`입니다. `time`만 쓰면 `time without time zone`과 동등합니다.

이 타입의 유효한 입력은 하루 중 시각과 그 뒤에 오는 선택적인 시간대로 이루어집니다. ([표 8.11](#DATATYPE-DATETIME-TIME-TABLE)과 [표 8.12](#DATATYPE-TIMEZONE-TABLE)를 참고하세요.) `time without time zone`의 입력에 시간대를 지정하면 조용히 무시됩니다. 날짜도 지정할 수 있지만 무시됩니다. 단, `America/New_York`처럼 일광 절약 규칙이 있는 시간대 이름을 사용하는 경우는 예외입니다. 이 경우 표준 시간과 일광 절약 시간 가운데 어느 것이 적용되는지 결정하려면 날짜를 지정해야 합니다. 적절한 시간대 오프셋이 `time with time zone` 값에 기록되고 저장된 그대로 출력됩니다. 활성 시간대에 맞게 조정되지 않습니다.

<a id="DATATYPE-DATETIME-TIME-TABLE"></a>**표 8.11. 시각 입력**

| 예제 | 설명 |
| --- | --- |
| `04:05:06.789` | ISO 8601 |
| `04:05:06` | ISO 8601 |
| `04:05` | ISO 8601 |
| `040506` | ISO 8601 |
| `04:05 AM` | 04:05와 같음. AM은 값에 영향을 주지 않음 |
| `04:05 PM` | 16:05와 같음. 입력하는 시는 12 이하여야 함 |
| `04:05:06.789-8` | ISO 8601, 시간대를 UTC 오프셋으로 지정 |
| `04:05:06-08:00` | ISO 8601, 시간대를 UTC 오프셋으로 지정 |
| `04:05-08:00` | ISO 8601, 시간대를 UTC 오프셋으로 지정 |
| `040506-08` | ISO 8601, 시간대를 UTC 오프셋으로 지정 |
| `040506+0730` | ISO 8601, 시간 단위로 떨어지지 않는 시간대를 UTC 오프셋으로 지정 |
| `040506+07:30:00` | 초까지 지정한 UTC 오프셋(ISO 8601에서는 허용되지 않음) |
| `04:05:06 PST` | 약어로 지정한 시간대 |
| `2003-04-12 04:05:06 America/New_York` | 전체 이름으로 지정한 시간대 |

<a id="DATATYPE-TIMEZONE-TABLE"></a>**표 8.12. 시간대 입력**

| 예제 | 설명 |
| --- | --- |
| `PST` | 약어(태평양 표준시, Pacific Standard Time) |
| `America/New_York` | 전체 시간대 이름 |
| `PST8PDT` | POSIX 스타일 시간대 지정 |
| `-8:00:00` | PST의 UTC 오프셋 |
| `-8:00` | PST의 UTC 오프셋(ISO 8601 확장 형식) |
| `-800` | PST의 UTC 오프셋(ISO 8601 기본 형식) |
| `-8` | PST의 UTC 오프셋(ISO 8601 기본 형식) |
| `zulu` | UTC를 나타내는 군용 약어 |
| `z` | `zulu`의 짧은 형식(ISO 8601에도 있음) |

시간대를 지정하는 방법에 관한 자세한 정보는 [8.5.3절](#DATATYPE-TIMEZONES)을 참고하세요.

### 8.5.1.3. 타임스탬프 {#DATATYPE-DATETIME-INPUT-TIME-STAMPS}

타임스탬프 타입의 유효한 입력은 날짜와 시각을 이어 붙이고, 그 뒤에 선택적으로 시간대를, 그 뒤에 선택적으로 `AD`나 `BC`를 붙인 것입니다. (`AD`/`BC`가 시간대 앞에 올 수도 있지만 권장하는 순서는 아닙니다.) 따라서 다음은

```text
1999-01-08 04:05:06
```

그리고 다음과 같습니다.

```text
1999-01-08 04:05:06 -8:00
```

ISO 8601 표준을 따르는 유효한 값입니다. 또한 다음과 같은 흔한 형식도

```text
January 8 04:05:06 1999 PST
```

지원합니다.

SQL 표준은 `timestamp without time zone` 리터럴과 `timestamp with time zone` 리터럴을 시각 뒤에 "+"나 "-" 기호와 시간대 오프셋이 있는지로 구별합니다. 따라서 표준에 따르면 다음은

```text
TIMESTAMP '2004-10-19 10:23:54'
```

`timestamp without time zone`이고, 다음은

```text
TIMESTAMP '2004-10-19 10:23:54+02'
```

`timestamp with time zone`입니다. PostgreSQL은 타입을 결정하기 전에 리터럴 문자열의 내용을 검사하지 않으므로, 위의 두 가지를 모두 `timestamp without time zone`으로 취급합니다. 리터럴이 `timestamp with time zone`으로 취급되게 하려면 올바른 명시적 타입을 지정하세요.

```text
TIMESTAMP WITH TIME ZONE '2004-10-19 10:23:54+02'
```

`timestamp without time zone`으로 결정된 값에서 PostgreSQL은 모든 시간대 표시를 조용히 무시합니다. 즉 결과 값은 입력 문자열의 날짜/시간 필드에서 파생되며 시간대에 맞게 조정되지 않습니다.

`timestamp with time zone` 값의 경우, 명시적인 시간대를 포함하는 입력 문자열은 그 시간대의 적절한 오프셋을 사용하여 UTC(*협정 세계시, Universal Coordinated Time*)로 변환됩니다. 입력 문자열에 시간대를 명시하지 않으면 시스템의 [TimeZone](runtime-config-client.md#GUC-TIMEZONE) 매개변수가 나타내는 시간대로 간주하고, `timezone` 시간대의 오프셋을 사용하여 UTC로 변환합니다. 어느 경우든 값은 내부적으로 UTC로 저장됩니다. 원래 명시하거나 간주한 시간대는 유지되지 않으며 나중에 *가져올 수 없습니다*.

`timestamp with time zone` 값을 출력할 때는 항상 UTC에서 현재 `timezone` 시간대로 변환하여 그 시간대의 현지 시각으로 표시합니다. 다른 시간대의 시각을 보려면 `timezone`을 변경하거나 `AT TIME ZONE` 구성을 사용하세요([9.9.4절](functions-datetime.md#FUNCTIONS-DATETIME-ZONECONVERT) 참고).

`timestamp without time zone`과 `timestamp with time zone` 사이의 변환은 보통 `timestamp without time zone` 값을 `timezone` 현지 시각으로 간주합니다. `AT TIME ZONE`을 사용하여 변환에 다른 시간대를 지정할 수 있습니다.

### 8.5.1.4. 특수 값 {#DATATYPE-DATETIME-SPECIAL-VALUES}

PostgreSQL은 [표 8.13](#DATATYPE-DATETIME-SPECIAL-TABLE)에 나온 것처럼 편의를 위해 여러 특수 날짜/시간 입력 값을 지원합니다. `infinity`와 `-infinity` 값은 시스템 내부에서 특별하게 표현되며 그대로 표시됩니다. 하지만 나머지는 읽을 때 일반적인 날짜/시간 값으로 변환되는 표기상의 줄임말일 뿐입니다. (특히 `now`와 관련 문자열은 읽는 즉시 특정 시간 값으로 변환됩니다.) 이 값들은 모두 SQL 명령에서 상수로 사용할 때 작은따옴표로 묶어야 합니다.

<a id="DATATYPE-DATETIME-SPECIAL-TABLE"></a>**표 8.13. 특수 날짜/시간 입력**

| 입력 문자열 | 유효한 타입 | 설명 |
| --- | --- | --- |
| `epoch` | `date`, `timestamp` | 1970-01-01 00:00:00+00(Unix 시스템 시간 0) |
| `infinity` | `date`, `timestamp`, `interval` | 다른 모든 타임스탬프보다 늦음 |
| `-infinity` | `date`, `timestamp`, `interval` | 다른 모든 타임스탬프보다 이름 |
| `now` | `date`, `time`, `timestamp` | 현재 트랜잭션의 시작 시각 |
| `today` | `date`, `timestamp` | 오늘 자정(`00:00`) |
| `tomorrow` | `date`, `timestamp` | 내일 자정(`00:00`) |
| `yesterday` | `date`, `timestamp` | 어제 자정(`00:00`) |
| `allballs` | `time` | 00:00:00.00 UTC |

다음 SQL 호환 함수를 사용하여 해당 데이터 타입의 현재 시간 값을 얻을 수도 있습니다. `CURRENT_DATE`, `CURRENT_TIME`, `CURRENT_TIMESTAMP`, `LOCALTIME`, `LOCALTIMESTAMP`. ([9.9.5절](functions-datetime.md#FUNCTIONS-DATETIME-CURRENT)을 참고하세요.) 이들은 SQL 함수이며 데이터 입력 문자열에서는 인식되지 *않는다*는 점에 유의하세요.

!!! caution "Caution"

    입력 문자열 `now`, `today`, `tomorrow`, `yesterday`는 대화형 SQL 명령에서 사용하기에는 괜찮지만, 예를 들어 준비된 문, 뷰, 함수 정의처럼 명령을 저장했다가 나중에 실행할 때는 뜻밖의 동작을 보일 수 있습니다. 문자열이 특정 시간 값으로 변환되어, 오래되어 유효하지 않게 된 뒤에도 계속 사용될 수 있습니다. 이런 상황에서는 대신 SQL 함수 가운데 하나를 사용하세요. 예를 들어 `CURRENT_DATE + 1`이 `'tomorrow'::date`보다 안전합니다.

## 8.5.2. 날짜/시간 출력 {#DATATYPE-DATETIME-OUTPUT}

날짜/시간 타입의 출력 형식은 ISO 8601, SQL(Ingres), 전통적인 POSTGRES(Unix date 형식), German의 네 가지 스타일 가운데 하나로 설정할 수 있습니다. 기본값은 ISO 형식입니다. (SQL 표준은 ISO 8601 형식의 사용을 요구합니다. "SQL" 출력 형식의 이름은 역사적 우연입니다.) [표 8.14](#DATATYPE-DATETIME-OUTPUT-TABLE)에 각 출력 스타일의 예가 나와 있습니다. `date`와 `time` 타입의 출력은 일반적으로 주어진 예의 날짜 부분이나 시각 부분뿐입니다. 하지만 POSTGRES 스타일은 날짜만 있는 값을 ISO 형식으로 출력합니다.

<a id="DATATYPE-DATETIME-OUTPUT-TABLE"></a>**표 8.14. 날짜/시간 출력 스타일**

| 스타일 지정 | 설명 | 예제 |
| --- | --- | --- |
| `ISO` | ISO 8601, SQL 표준 | `1997-12-17 07:37:16-08` |
| `SQL` | 전통적인 스타일 | `12/17/1997 07:37:16.00 PST` |
| `Postgres` | 원래 스타일 | `Wed Dec 17 07:37:16 1997 PST` |
| `German` | 지역 스타일 | `17.12.1997 07:37:16.00 PST` |

!!! note "Note"

    ISO 8601은 날짜와 시각을 구분하는 데 대문자 `T`를 사용하도록 지정합니다. PostgreSQL은 입력에서 그 형식을 받아들이지만, 출력에서는 위에 나온 것처럼 `T` 대신 공백을 사용합니다. 이는 가독성을 위한 것이며, [RFC 3339](https://datatracker.ietf.org/doc/html/rfc3339) 및 다른 일부 데이터베이스 시스템과의 일관성을 위한 것입니다.

SQL과 POSTGRES 스타일에서는 DMY 필드 순서를 지정했으면 일이 월 앞에 나타나고, 그러지 않으면 월이 일 앞에 나타납니다. (이 설정이 입력 값의 해석에도 어떤 영향을 주는지는 [8.5.1절](#DATATYPE-DATETIME-INPUT)을 참고하세요.) [표 8.15](#DATATYPE-DATETIME-OUTPUT2-TABLE)에 예가 나와 있습니다.

<a id="DATATYPE-DATETIME-OUTPUT2-TABLE"></a>**표 8.15. 날짜 순서 규칙**

| `datestyle` 설정 | 입력 순서 | 출력 예 |
| --- | --- | --- |
| `SQL, DMY` | `day`/`month`/`year` | `17/12/1997 15:37:16.00 CET` |
| `SQL, MDY` | `month`/`day`/`year` | `12/17/1997 07:37:16.00 PST` |
| `Postgres, DMY` | `day`/`month`/`year` | `Wed 17 Dec 07:37:16 1997 PST` |

ISO 스타일에서 시간대는 항상 UTC에서의 부호 있는 숫자 오프셋으로 표시되며, 그리니치 동쪽의 시간대에는 양의 부호를 사용합니다. 오프셋은 정수 시간이면 `hh`(시만), 정수 분이면 `hh`:`mm`, 그 밖에는 `hh`:`mm`:`ss`로 표시됩니다. (세 번째 경우는 현대의 시간대 표준에서는 있을 수 없지만, 표준화된 시간대가 채택되기 전의 타임스탬프를 다룰 때 나타날 수 있습니다.) 다른 날짜 스타일에서는 현재 시간대에서 흔히 사용하는 알파벳 약어가 있으면 시간대를 그 약어로 표시합니다. 그러지 않으면 ISO 8601 기본 형식(`hh` 또는 `hhmm`)의 부호 있는 숫자 오프셋으로 나타납니다. 이 스타일에 표시되는 알파벳 약어는 [TimeZone](runtime-config-client.md#GUC-TIMEZONE) 런타임 매개변수가 현재 선택한 IANA 시간대 데이터베이스 항목에서 가져오며, [timezone_abbreviations](runtime-config-client.md#GUC-TIMEZONE-ABBREVIATIONS) 설정의 영향을 받지 않습니다.

날짜/시간 스타일은 사용자가 `SET datestyle` 명령, `postgresql.conf` 구성 파일의 [DateStyle](runtime-config-client.md#GUC-DATESTYLE) 매개변수, 또는 서버나 클라이언트의 `PGDATESTYLE` 환경 변수를 사용하여 선택할 수 있습니다.

날짜/시간 출력의 형식을 더 유연하게 지정하는 방법으로 형식 지정 함수 `to_char`([9.8절](functions-formatting.md) 참고)도 사용할 수 있습니다.

## 8.5.3. 시간대 {#DATATYPE-TIMEZONES}

시간대와 시간대 규칙은 지구의 기하학적 구조뿐만 아니라 정치적 결정의 영향을 받습니다. 전 세계의 시간대는 1900년대에 어느 정도 표준화되었지만, 특히 일광 절약 규칙과 관련하여 여전히 임의로 바뀌기 쉽습니다. PostgreSQL은 과거의 시간대 규칙에 관한 정보를 얻기 위해 널리 사용되는 IANA(Olson) 시간대 데이터베이스를 사용합니다. 미래의 시각에 대해서는 주어진 시간대에 대해 알려진 최신 규칙이 먼 미래까지 무기한 계속 지켜질 것이라고 가정합니다.

PostgreSQL은 일반적인 사용에서 SQL 표준 정의와 호환되도록 노력합니다. 하지만 SQL 표준에는 날짜 및 시간 타입과 기능이 이상하게 섞여 있습니다. 두 가지 분명한 문제는 다음과 같습니다.

-   `date` 타입에는 연결된 시간대가 있을 수 없지만 `time` 타입에는 있을 수 있습니다. 오프셋은 일광 절약 시간 경계에 따라 연중 달라질 수 있으므로, 실제 세계의 시간대는 시각뿐만 아니라 날짜와도 연결되지 않으면 의미가 거의 없습니다.

-   기본 시간대가 UTC에서의 일정한 숫자 오프셋으로 지정됩니다. 따라서 일광 절약 시간(DST) 경계를 넘는 날짜/시간 산술을 할 때 일광 절약 시간에 맞출 수 없습니다.

이러한 어려움을 해결하기 위해, 시간대를 사용할 때는 날짜와 시각을 모두 포함하는 날짜/시간 타입을 사용하는 것이 좋습니다. `time with time zone` 타입을 사용하는 것은 권장하지 *않습니다*(하지만 PostgreSQL은 레거시 애플리케이션과 SQL 표준 준수를 위해 이를 지원합니다). PostgreSQL은 날짜만 또는 시각만 포함하는 모든 타입에 대해 현지 시간대를 가정합니다.

시간대를 인식하는 모든 날짜와 시각은 내부적으로 UTC로 저장됩니다. 클라이언트에 표시하기 전에 [TimeZone](runtime-config-client.md#GUC-TIMEZONE) 구성 매개변수로 지정한 시간대의 현지 시각으로 변환됩니다.

PostgreSQL에서는 세 가지 형식으로 시간대를 지정할 수 있습니다.

-   전체 시간대 이름. 예를 들면 `America/New_York`입니다. 인식되는 시간대 이름은 `pg_timezone_names` 뷰([53.36절](https://www.postgresql.org/docs/19/view-pg-timezone-names.html) 참고)에 나열되어 있습니다. PostgreSQL은 이를 위해 널리 사용되는 IANA 시간대 데이터를 사용하므로, 다른 소프트웨어도 같은 시간대 이름을 인식합니다.

-   시간대 약어. 예를 들면 `PST`입니다. 이런 지정은 UTC에서의 특정 오프셋만 정의하며, 일광 절약 전환 규칙의 집합까지 의미할 수 있는 전체 시간대 이름과 대조됩니다. 인식되는 약어는 `pg_timezone_abbrevs` 뷰([53.35절](https://www.postgresql.org/docs/19/view-pg-timezone-abbrevs.html) 참고)에 나열되어 있습니다. 구성 매개변수 [TimeZone](runtime-config-client.md#GUC-TIMEZONE)이나 [log_timezone](runtime-config-logging.md#GUC-LOG-TIMEZONE)을 시간대 약어로 설정할 수는 없지만, 날짜/시간 입력 값과 `AT TIME ZONE` 연산자에서는 약어를 사용할 수 있습니다.

-   시간대 이름과 약어 외에도 PostgreSQL은 [B.5절](https://www.postgresql.org/docs/19/datetime-posix-timezone-specs.html)에서 설명하는 POSIX 스타일 시간대 지정을 받아들입니다. 이 방법은 보통 이름이 있는 시간대를 사용하는 것보다 좋지 않지만, 적절한 IANA 시간대 항목이 없는 경우 필요할 수 있습니다.

요컨대 약어와 전체 이름의 차이는 다음과 같습니다. 약어는 UTC에서의 특정 오프셋을 나타내지만, 많은 전체 이름은 현지의 일광 절약 시간 규칙을 의미하므로 가능한 UTC 오프셋이 두 개입니다. 예를 들어 `2014-06-04 12:00 America/New_York`은 뉴욕 현지 시각의 정오를 나타내며, 이 특정 날짜에는 동부 일광 절약 시간(UTC-4)이었습니다. 따라서 `2014-06-04 12:00 EDT`는 그와 같은 시점을 지정합니다. 하지만 `2014-06-04 12:00 EST`는 그 날짜에 명목상 일광 절약 시간이 시행 중이었는지와 관계없이 동부 표준시(UTC-5)의 정오를 지정합니다.

!!! note "Note"

    POSIX 스타일 시간대 지정의 부호는 ISO-8601 날짜/시간 값의 부호와 의미가 반대입니다. 예를 들어 `2014-06-04 12:00+04`의 POSIX 시간대는 UTC-4가 됩니다.

더 복잡하게도, 일부 지역에서는 같은 시간대 약어를 시기에 따라 서로 다른 UTC 오프셋을 의미하는 데 사용했습니다. 예를 들어 모스크바에서 `MSK`는 어떤 해에는 UTC+3을, 다른 해에는 UTC+4를 의미했습니다. PostgreSQL은 이런 약어를 지정한 날짜에 의미했던(또는 가장 최근에 의미했던) 것에 따라 해석합니다. 하지만 위의 `EST` 예와 마찬가지로 이것이 반드시 그 날짜의 현지 상용시와 같은 것은 아닙니다.

모든 경우에 시간대 이름과 약어는 대소문자를 구분하지 않고 인식됩니다. (이는 일부 상황에서는 대소문자를 구분하고 다른 상황에서는 구분하지 않았던 PostgreSQL 8.2 이전 버전에서 바뀐 것입니다.)

시간대 이름과 약어는 모두 서버에 고정되어 있지 않습니다. 설치 디렉터리의 `.../share/timezone/`과 `.../share/timezonesets/` 아래에 저장된 구성 파일에서 얻습니다([B.4절](https://www.postgresql.org/docs/19/datetime-config-files.html) 참고).

[TimeZone](runtime-config-client.md#GUC-TIMEZONE) 구성 매개변수는 `postgresql.conf` 파일이나 [19장](runtime-config.md)에서 설명하는 다른 표준 방법으로 설정할 수 있습니다. 이를 설정하는 특별한 방법도 몇 가지 있습니다.

-   SQL 명령 `SET TIME ZONE`은 세션의 시간대를 설정합니다. 이는 SQL 규격에 더 호환되는 구문으로 `SET TIMEZONE TO`를 다르게 쓴 것입니다.

-   libpq 클라이언트는 `PGTZ` 환경 변수를 사용하여 접속할 때 서버로 `SET TIME ZONE` 명령을 보냅니다.

## 8.5.4. 간격 입력 {#DATATYPE-INTERVAL-INPUT}

`interval` 값은 다음과 같은 자세한 구문을 사용하여 쓸 수 있습니다.

```text
[@] quantity unit [quantity unit...] [direction]
```

여기에서 `quantity`는 (부호가 있을 수 있는) 숫자입니다. `unit`은 `microsecond`, `millisecond`, `second`, `minute`, `hour`, `day`, `week`, `month`, `year`, `decade`, `century`, `millennium` 또는 이 단위들의 약어나 복수형입니다. `direction`은 `ago`이거나 비어 있을 수 있습니다. at 기호(`@`)는 없어도 되는 선택적 표시입니다. 서로 다른 단위의 양은 적절한 부호를 고려하여 암묵적으로 더해집니다. `ago`는 모든 필드의 부호를 바꿉니다. 이 구문은 [IntervalStyle](runtime-config-client.md#GUC-INTERVALSTYLE)이 `postgres_verbose`로 설정된 경우 간격 출력에도 사용됩니다.

일, 시, 분, 초의 양은 명시적인 단위 표시 없이 지정할 수 있습니다. 예를 들어 `'1 12:59:10'`은 `'1 day 12 hours 59 min 10 sec'`와 똑같이 읽습니다. 또한 년과 월의 조합은 대시로 지정할 수 있습니다. 예를 들어 `'200-10'`은 `'200 years 10 months'`와 똑같이 읽습니다. (사실 이런 더 짧은 형식이 SQL 표준에서 허용하는 유일한 형식이며, `IntervalStyle`이 `sql_standard`로 설정된 경우 출력에 사용됩니다.)

간격 값은 표준의 4.4.3.2절에 있는 "지정자가 있는 형식(format with designators)"이나 4.4.3.3절의 "대체 형식(alternative format)"을 사용하여 ISO 8601 시간 간격으로 쓸 수도 있습니다. 지정자가 있는 형식은 다음과 같습니다.

```text
P quantity unit [ quantity unit ...] [ T [ quantity unit ...]]
```

문자열은 반드시 `P`로 시작해야 하며, 하루 중 시각 단위를 시작하는 `T`를 포함할 수 있습니다. 사용 가능한 단위 약어는 [표 8.16](#DATATYPE-INTERVAL-ISO8601-UNITS)에 나와 있습니다. 단위는 생략할 수 있고 어떤 순서로든 지정할 수 있지만, 하루보다 작은 단위는 `T` 뒤에 나타나야 합니다. 특히 `M`의 의미는 `T`의 앞에 있는지 뒤에 있는지에 따라 달라집니다.

<a id="DATATYPE-INTERVAL-ISO8601-UNITS"></a>**표 8.16. ISO 8601 간격 단위 약어**

| 약어 | 의미 |
| --- | --- |
| Y | 년 |
| M | 월(날짜 부분) |
| W | 주 |
| D | 일 |
| H | 시 |
| M | 분(시각 부분) |
| S | 초 |

대체 형식에서는

```text
P [ years-months-days ] [ T hours:minutes:seconds ]
```

문자열이 반드시 `P`로 시작해야 하며, `T`가 간격의 날짜 부분과 시각 부분을 구분합니다. 값은 ISO 8601 날짜와 비슷한 숫자로 지정합니다.

`fields` 지정과 함께 간격 상수를 쓰거나 `fields` 지정으로 정의된 간격 열에 문자열을 할당할 때, 단위가 표시되지 않은 양의 해석은 `fields`에 따라 달라집니다. 예를 들어 `INTERVAL '1' YEAR`는 1년으로 읽지만 `INTERVAL '1'`은 1초를 의미합니다. 또한 `fields` 지정이 허용하는 가장 작은 필드의 "오른쪽"에 있는 필드 값은 조용히 버려집니다. 예를 들어 `INTERVAL '1 day 2:03:04' HOUR TO MINUTE`라고 쓰면 초 필드는 버려지지만 일 필드는 버려지지 않습니다.

SQL 표준에 따르면 간격 값의 모든 필드는 부호가 같아야 하므로, 맨 앞의 음의 부호는 모든 필드에 적용됩니다. 예를 들어 간격 리터럴 `'-1 2:03:04'`의 음의 부호는 일 부분과 시/분/초 부분에 모두 적용됩니다. PostgreSQL은 필드마다 부호가 다른 것을 허용하며, 전통적으로 텍스트 표현의 각 필드가 독립적으로 부호를 갖는 것으로 취급합니다. 따라서 이 예에서 시/분/초 부분은 양수로 간주됩니다. `IntervalStyle`이 `sql_standard`로 설정되면 맨 앞의 부호가 모든 필드에 적용되는 것으로 간주합니다(단, 추가 부호가 나타나지 않는 경우에만). 그러지 않으면 전통적인 PostgreSQL 해석을 사용합니다. 모호함을 피하려면 어느 한 필드라도 음수일 때 각 필드에 명시적인 부호를 붙이는 것이 좋습니다.

내부적으로 `interval` 값은 월, 일, 마이크로초의 세 정수 필드로 저장됩니다. 한 달의 일수는 달라지고, 일광 절약 시간 전환이 있으면 하루가 23시간이나 25시간일 수 있으므로 이 필드들을 따로 유지합니다. 다른 단위를 사용하는 간격 입력 문자열은 이 형식으로 정규화된 다음, 출력할 때 표준화된 방식으로 재구성됩니다. 예를 들면 다음과 같습니다.

```text
SELECT '2 years 15 months 100 weeks 99 hours 123456789 milliseconds'::interval;
               interval
---------------------------------------
 3 years 3 mons 700 days 133:17:36.789
```

여기에서 "7일"로 이해되는 주는 따로 유지되었고, 더 작은 시간 단위와 더 큰 시간 단위는 결합되고 정규화되었습니다.

입력 필드 값에는 `'1.5 weeks'`나 `'01:02:03.45'`처럼 소수 부분이 있을 수 있습니다. 하지만 `interval`은 내부적으로 정수 필드만 저장하므로 소수 값은 더 작은 단위로 변환해야 합니다. 월보다 큰 단위의 소수 부분은 정수 개월로 반올림됩니다. 예를 들어 `'1.5 years'`는 `'1 year 6 mons'`가 됩니다. 주와 일의 소수 부분은 한 달을 30일, 하루를 24시간으로 가정하여 정수 일과 마이크로초로 계산됩니다. 예를 들어 `'1.75 months'`는 `1 mon 22 days 12:00:00`이 됩니다. 출력에서 소수로 표시되는 것은 초뿐입니다.

[표 8.17](#DATATYPE-INTERVAL-INPUT-EXAMPLES)에 유효한 `interval` 입력의 몇 가지 예가 나와 있습니다.

<a id="DATATYPE-INTERVAL-INPUT-EXAMPLES"></a>**표 8.17. 간격 입력**

| 예제 | 설명 |
| --- | --- |
| `1-2` | SQL 표준 형식: 1년 2개월 |
| `3 4:05:06` | SQL 표준 형식: 3일 4시간 5분 6초 |
| `1 year 2 months 3 days 4 hours 5 minutes 6 seconds` | 전통적인 Postgres 형식: 1년 2개월 3일 4시간 5분 6초 |
| `P1Y2M3DT4H5M6S` | ISO 8601 "지정자가 있는 형식": 위와 같은 의미 |
| `P0001-02-03T04:05:06` | ISO 8601 "대체 형식": 위와 같은 의미 |

## 8.5.5. 간격 출력 {#DATATYPE-INTERVAL-OUTPUT}

앞에서 설명한 것처럼 PostgreSQL은 `interval` 값을 월, 일, 마이크로초로 저장합니다. 출력할 때 월 필드는 12로 나누어 년과 월로 변환됩니다. 일 필드는 그대로 표시됩니다. 마이크로초 필드는 시, 분, 초, 소수 초로 변환됩니다. 따라서 월, 분, 초는 각각 0~11, 0~59, 0~59의 범위를 넘어 표시되지 않지만, 표시되는 년, 일, 시 필드는 상당히 클 수 있습니다. (큰 일 값이나 시 값을 바로 위의 필드로 옮기고 싶다면 [`justify_days`](functions-datetime.md#FUNCTION-JUSTIFY-DAYS)와 [`justify_hours`](functions-datetime.md#FUNCTION-JUSTIFY-HOURS) 함수를 사용할 수 있습니다.)

간격 타입의 출력 형식은 `SET intervalstyle` 명령을 사용하여 `sql_standard`, `postgres`, `postgres_verbose`, `iso_8601`의 네 가지 스타일 가운데 하나로 설정할 수 있습니다. 기본값은 `postgres` 형식입니다. [표 8.18](#INTERVAL-STYLE-OUTPUT-TABLE)에 각 출력 스타일의 예가 나와 있습니다.

`sql_standard` 스타일은 간격 값이 표준의 제한(양수 구성 요소와 음수 구성 요소를 섞지 않은 년-월만 또는 일-시각만)을 충족하면 SQL 표준의 간격 리터럴 문자열 규격을 따르는 출력을 생성합니다. 그러지 않으면 출력은 표준 년-월 리터럴 문자열 뒤에 일-시각 리터럴 문자열이 오는 모양이며, 부호가 섞인 간격을 명확히 하기 위해 명시적인 부호가 추가됩니다.

`postgres` 스타일의 출력은 [DateStyle](runtime-config-client.md#GUC-DATESTYLE) 매개변수가 `ISO`로 설정된 경우 PostgreSQL 8.4 이전 릴리스의 출력과 일치합니다.

`postgres_verbose` 스타일의 출력은 `DateStyle` 매개변수가 `ISO`가 아닌 출력으로 설정된 경우 PostgreSQL 8.4 이전 릴리스의 출력과 일치합니다.

`iso_8601` 스타일의 출력은 ISO 8601 표준의 4.4.3.2절에서 설명하는 "지정자가 있는 형식"과 일치합니다.

<a id="INTERVAL-STYLE-OUTPUT-TABLE"></a>**표 8.18. 간격 출력 스타일 예**

| 스타일 지정 | 년-월 간격 | 일-시각 간격 | 혼합 간격 |
| --- | --- | --- | --- |
| `sql_standard` | 1-2 | 3 4:05:06 | -1-2 +3 -4:05:06 |
| `postgres` | 1 year 2 mons | 3 days 04:05:06 | -1 year -2 mons +3 days -04:05:06 |
| `postgres_verbose` | @ 1 year 2 mons | @ 3 days 4 hours 5 mins 6 secs | @ 1 year 2 mons -3 days 4 hours 5 mins 6 secs ago |
| `iso_8601` | P1Y2M | P3DT4H5M6S | P-1Y-2M3DT-4H-5M-6S |
