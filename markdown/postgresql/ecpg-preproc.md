<!-- 원문: https://www.postgresql.org/docs/19/ecpg-preproc.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 34.9. 전처리기 지시문 {#ECPG-PREPROC}

`ecpg` 전처리기가 파일을 구문 분석하고 처리하는 방식을 수정하는 여러 전처리기 지시문을 사용할 수 있습니다.

## 34.9.1. 파일 포함하기 {#ECPG-INCLUDE}

외부 파일을 임베디드 SQL 프로그램에 포함하려면 다음을 사용하세요.

```text
EXEC SQL INCLUDE filename;
EXEC SQL INCLUDE <filename>;
EXEC SQL INCLUDE "filename";
```

임베디드 SQL 전처리기는 `filename.h`라는 파일을 찾아 전처리하고, 그 결과로 나오는 C 출력에 포함합니다. 따라서 포함된 파일에 있는 임베디드 SQL 문이 올바르게 처리됩니다.

`ecpg` 전처리기는 다음 순서로 여러 디렉터리에서 파일을 검색합니다.

-   현재 디렉터리

-   `/usr/local/include`

-   빌드 시점에 정의된 PostgreSQL include 디렉터리(예: `/usr/local/pgsql/include`)

-   `/usr/include`

하지만 `EXEC SQL INCLUDE "filename"`을 사용하면 현재 디렉터리만 검색합니다.

각 디렉터리에서 전처리기는 먼저 주어진 그대로의 파일 이름을 찾고, 찾지 못하면 파일 이름에 `.h`를 덧붙여 다시 시도합니다(지정된 파일 이름에 이미 그 접미사가 있는 경우 제외).

`EXEC SQL INCLUDE`는 다음과 같지 *않다는* 점에 유의하세요.

```text
#include <filename.h>
```

이 파일은 SQL 명령 전처리의 대상이 되지 않기 때문입니다. 물론 다른 헤더 파일을 포함하는 데 C의 `#include` 지시문을 계속 사용할 수 있습니다.

!!! note "Note"

    `EXEC SQL INCLUDE` 명령의 나머지 부분은 일반적인 SQL 대소문자 구분 규칙을 따르지만, 포함할 파일 이름은 대소문자를 구분합니다.

## 34.9.2. define과 undef 지시문 {#ECPG-DEFINE}

C에서 알려진 `#define` 지시문과 비슷하게, 임베디드 SQL에도 비슷한 개념이 있습니다.

```text
EXEC SQL DEFINE name;
EXEC SQL DEFINE name value;
```

따라서 이름을 정의할 수 있습니다.

```text
EXEC SQL DEFINE HAVE_FEATURE;
```

상수도 정의할 수 있습니다.

```text
EXEC SQL DEFINE MYNUMBER 12;
EXEC SQL DEFINE MYSTRING 'abc';
```

이전 정의를 제거하려면 `undef`를 사용하세요.

```text
EXEC SQL UNDEF MYNUMBER;
```

물론 임베디드 SQL 프로그램에서 C 버전인 `#define`과 `#undef`를 계속 사용할 수 있습니다. 차이점은 정의된 값이 어디에서 평가되는지입니다. `EXEC SQL DEFINE`을 사용하면 `ecpg` 전처리기가 정의를 평가하고 값을 치환합니다. 예를 들어 다음과 같이 작성하면

```text
EXEC SQL DEFINE MYNUMBER 12;
...
EXEC SQL UPDATE Tbl SET col = MYNUMBER;
```

`ecpg`가 이미 치환을 수행하므로 C 컴파일러는 `MYNUMBER`라는 이름이나 식별자를 결코 보지 못합니다. 임베디드 SQL 쿼리에서 사용할 상수에는 `#define`을 사용할 수 없다는 점에 유의하세요. 이 경우 임베디드 SQL 프리컴파일러가 그 선언을 볼 수 없기 때문입니다.

`ecpg` 전처리기의 명령줄에 입력 파일을 여러 개 지정하면, `EXEC SQL DEFINE`과 `EXEC SQL UNDEF`의 효과는 파일 사이에 이어지지 않습니다. 각 파일은 명령줄의 `-D` 스위치로 정의한 심볼만 가지고 시작합니다.

## 34.9.3. ifdef, ifndef, elif, else, endif 지시문 {#ECPG-IFDEF}

다음 지시문을 사용하여 코드 부분을 조건부로 컴파일할 수 있습니다.

<a id="ECPG-IFDEF-IFDEF"></a>`EXEC SQL ifdef name;`
:   `name`을 검사하고, `EXEC SQL define name`을 통해 `name`이 정의되어 있으면 이어지는 줄을 처리합니다.

<a id="ECPG-IFDEF-IFNDEF"></a>`EXEC SQL ifndef name;`
:   `name`을 검사하고, `EXEC SQL define name`을 통해 `name`이 정의되어 있지 *않으면* 이어지는 줄을 처리합니다.

<a id="ECPG-IFDEF-ELIF"></a>`EXEC SQL elif name;`
:   `EXEC SQL ifdef name` 또는 `EXEC SQL ifndef name` 지시문 뒤에서 선택적인 대체 부분을 시작합니다. `elif` 부분은 개수에 제한 없이 나타날 수 있습니다. `elif` 뒤의 줄은 `name`이 정의되어 있고, *또한* 같은 `ifdef`/`ifndef`...`endif` 구조의 이전 부분이 하나도 처리되지 않은 경우에 처리됩니다.

<a id="ECPG-IFDEF-ELSE"></a>`EXEC SQL else;`
:   `EXEC SQL ifdef name` 또는 `EXEC SQL ifndef name` 지시문 뒤에서 선택적인 마지막 대체 부분을 시작합니다. 같은 `ifdef`/`ifndef`...`endif` 구조의 이전 부분이 하나도 처리되지 않았으면 이어지는 줄을 처리합니다.

<a id="ECPG-IFDEF-ENDIF"></a>`EXEC SQL endif;`
:   `ifdef`/`ifndef`...`endif` 구조를 끝냅니다. 이어지는 줄은 정상적으로 처리됩니다.

`ifdef`/`ifndef`...`endif` 구조는 최대 127단계까지 중첩할 수 있습니다.

이 예제는 세 개의 `SET TIMEZONE` 명령 중 정확히 하나를 컴파일합니다.

```text
EXEC SQL ifdef TZVAR;
EXEC SQL SET TIMEZONE TO TZVAR;
EXEC SQL elif TZNAME;
EXEC SQL SET TIMEZONE TO TZNAME;
EXEC SQL else;
EXEC SQL SET TIMEZONE TO 'GMT';
EXEC SQL endif;
```
