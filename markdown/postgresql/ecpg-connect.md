<!-- 원문: https://www.postgresql.org/docs/19/ecpg-connect.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 34.2. 데이터베이스 접속 관리 {#ECPG-CONNECT}

이 절에서는 데이터베이스 연결을 열고, 닫고, 전환하는 방법을 설명합니다.

## 34.2.1. 데이터베이스 서버에 연결하기 {#ECPG-CONNECTING}

데이터베이스에 연결하려면 다음 문을 사용합니다.

```text
EXEC SQL CONNECT TO target [AS connection-name] [USER user-name];
```

`target`은 다음과 같은 방법으로 지정할 수 있습니다.

-   `dbname[@hostname][:port]`

-   `tcp:postgresql://hostname[:port][/dbname][?options]`

-   `unix:postgresql://localhost[:port][/dbname][?options]`

-   위 형태 중 하나를 담은 SQL 문자열 리터럴

-   위 형태 중 하나를 담은 문자 변수에 대한 참조(예제 참고)

-   `DEFAULT`

연결 대상 `DEFAULT`는 기본 사용자 이름으로 기본 데이터베이스에 대한 연결을 시작합니다. 이 경우 별도의 사용자 이름이나 연결 이름을 지정할 수 없습니다.

연결 대상을 (문자열 리터럴이나 변수 참조가 아니라) 직접 지정하면, 대상의 구성 요소는 일반적인 SQL 구문 분석을 거칩니다. 이는 예를 들어 `hostname`이 점으로 구분된 하나 이상의 SQL 식별자처럼 보여야 하며, 큰따옴표로 묶지 않으면 그 식별자의 대소문자가 변환된다는 뜻입니다. `options`의 값은 SQL 식별자, 정수, 변수 참조여야 합니다. 물론 큰따옴표로 묶으면 거의 무엇이든 SQL 식별자에 넣을 수 있습니다. 실제로는 연결 대상을 직접 쓰는 것보다 (작은따옴표로 묶은) 문자열 리터럴이나 변수 참조를 사용하는 것이 아마 오류가 덜 발생할 것입니다.

사용자 이름을 지정하는 방법도 여러 가지가 있습니다.

-   `username`

-   `username/password`

-   `username IDENTIFIED BY password`

-   `username USING password`

위와 마찬가지로 매개변수 `username`과 `password`는 SQL 식별자, SQL 문자열 리터럴 또는 문자 변수에 대한 참조일 수 있습니다.

연결 대상에 `options`가 포함되어 있으면, 이는 앰퍼샌드(`&`)로 구분된 `keyword=value` 지정으로 구성됩니다. 허용되는 키워드는 libpq가 인식하는 것과 같습니다([32.1.2절](libpq-connect.md#LIBPQ-PARAMKEYWORDS) 참고). `keyword`나 `value` 앞의 공백은 무시되지만, 그 안이나 뒤의 공백은 무시되지 않습니다. `value` 안에 `&`를 쓸 방법은 없다는 점에 유의하세요.

(`unix:` 접두사로) 소켓 연결을 지정할 때는 호스트 이름이 정확히 `localhost`여야 한다는 점에 유의하세요. 기본값이 아닌 소켓 디렉터리를 선택하려면, 대상의 `options` 부분에 `host` 옵션의 값으로 디렉터리의 경로 이름을 쓰세요.

`connection-name`은 한 프로그램에서 여러 연결을 다루는 데 사용됩니다. 프로그램이 연결을 하나만 사용하면 생략할 수 있습니다. 가장 최근에 연 연결이 현재 연결이 되며, SQL 문을 실행할 때 기본적으로 사용됩니다(이 장의 뒷부분 참고).

다음은 `CONNECT` 문의 몇 가지 예제입니다.

```text
EXEC SQL CONNECT TO mydb@sql.mydomain.com;

EXEC SQL CONNECT TO tcp:postgresql://sql.mydomain.com/mydb AS myconnection USER john;

EXEC SQL BEGIN DECLARE SECTION;
const char *target = "mydb@sql.mydomain.com";
const char *user = "john";
const char *passwd = "secret";
EXEC SQL END DECLARE SECTION;
 ...
EXEC SQL CONNECT TO :target USER :user USING :passwd;
/* or EXEC SQL CONNECT TO :target USER :user/:passwd; */
```

마지막 예제는 앞에서 문자 변수 참조라고 한 기능을 사용합니다. 뒤의 절들에서 C 변수 앞에 콜론을 붙여 SQL 문에서 사용하는 방법을 볼 수 있습니다.

연결 대상의 형식은 SQL 표준에 규정되어 있지 않다는 점에 유의하세요. 따라서 이식 가능한 애플리케이션을 개발하려면, 위의 마지막 예제를 바탕으로 연결 대상 문자열을 어딘가에 캡슐화하는 것이 좋을 수 있습니다.

신뢰할 수 없는 사용자가 [안전한 스키마 사용 패턴](ddl-schemas.md#DDL-SCHEMAS-PATTERNS)을 채택하지 않은 데이터베이스에 접근할 수 있으면, 각 세션을 시작할 때 공개적으로 쓸 수 있는 스키마를 `search_path`에서 제거하세요. 예를 들어 `options`에 `options=-c search_path=`를 추가하거나, 연결한 후 `EXEC SQL SELECT pg_catalog.set_config('search_path', '', false);`를 실행하세요. 이 고려 사항은 ECPG에만 해당하는 것이 아니며, 임의의 SQL 명령을 실행하는 모든 인터페이스에 적용됩니다.

## 34.2.2. 연결 선택하기 {#ECPG-SET-CONNECTION}

임베디드 SQL 프로그램의 SQL 문은 기본적으로 현재 연결, 즉 가장 최근에 연 연결에서 실행됩니다. 애플리케이션이 여러 연결을 관리해야 하는 경우 이를 처리하는 방법은 세 가지가 있습니다.

첫 번째 방법은 각 SQL 문마다 연결을 명시적으로 선택하는 것입니다. 예를 들면 다음과 같습니다.

```text
EXEC SQL AT connection-name SELECT ...;
```

이 방법은 애플리케이션이 여러 연결을 섞인 순서로 사용해야 하는 경우에 특히 적합합니다.

애플리케이션이 여러 실행 스레드를 사용하면, 스레드들이 한 연결을 동시에 공유할 수 없습니다. (뮤텍스를 사용하여) 연결에 대한 접근을 명시적으로 제어하거나 스레드마다 연결을 하나씩 사용해야 합니다.

두 번째 방법은 현재 연결을 전환하는 문을 실행하는 것입니다. 그 문은 다음과 같습니다.

```text
EXEC SQL SET CONNECTION connection-name;
```

이 방법은 많은 문을 같은 연결에서 실행해야 하는 경우에 특히 편리합니다.

다음은 여러 데이터베이스 연결을 관리하는 예제 프로그램입니다.

```text
#include <stdio.h>

EXEC SQL BEGIN DECLARE SECTION;
    char dbname[1024];
EXEC SQL END DECLARE SECTION;

int
main()
{
    EXEC SQL CONNECT TO testdb1 AS con1 USER testuser;
    EXEC SQL SELECT pg_catalog.set_config('search_path', '', false); EXEC SQL COMMIT;
    EXEC SQL CONNECT TO testdb2 AS con2 USER testuser;
    EXEC SQL SELECT pg_catalog.set_config('search_path', '', false); EXEC SQL COMMIT;
    EXEC SQL CONNECT TO testdb3 AS con3 USER testuser;
    EXEC SQL SELECT pg_catalog.set_config('search_path', '', false); EXEC SQL COMMIT;

    /* This query would be executed in the last opened database "testdb3". */
    EXEC SQL SELECT current_database() INTO :dbname;
    printf("current=%s (should be testdb3)\n", dbname);

    /* Using "AT" to run a query in "testdb2" */
    EXEC SQL AT con2 SELECT current_database() INTO :dbname;
    printf("current=%s (should be testdb2)\n", dbname);

    /* Switch the current connection to "testdb1". */
    EXEC SQL SET CONNECTION con1;

    EXEC SQL SELECT current_database() INTO :dbname;
    printf("current=%s (should be testdb1)\n", dbname);

    EXEC SQL DISCONNECT ALL;
    return 0;
}
```

이 예제는 다음과 같은 출력을 생성합니다.

```text
current=testdb3 (should be testdb3)
current=testdb2 (should be testdb2)
current=testdb1 (should be testdb1)
```

세 번째 방법은 연결에 연결된 SQL 식별자를 선언하는 것입니다. 예를 들면 다음과 같습니다.

```text
EXEC SQL AT connection-name DECLARE statement-name STATEMENT;
EXEC SQL PREPARE statement-name FROM :dyn-string;
```

SQL 식별자를 연결에 연결하면 AT 절 없이 동적 SQL을 실행할 수 있습니다. 이 방법은 전처리기 지시문처럼 동작하므로, 그 파일 안에서만 연결이 적용된다는 점에 유의하세요.

다음은 이 방법을 사용하는 예제 프로그램입니다.

```text
#include <stdio.h>

EXEC SQL BEGIN DECLARE SECTION;
char dbname[128];
char *dyn_sql = "SELECT current_database()";
EXEC SQL END DECLARE SECTION;

int main(){
  EXEC SQL CONNECT TO postgres AS con1;
  EXEC SQL CONNECT TO testdb AS con2;
  EXEC SQL AT con1 DECLARE stmt STATEMENT;
  EXEC SQL PREPARE stmt FROM :dyn_sql;
  EXEC SQL EXECUTE stmt INTO :dbname;
  printf("%s\n", dbname);

  EXEC SQL DISCONNECT ALL;
  return 0;
}
```

이 예제는 기본 연결이 testdb이더라도 다음과 같은 출력을 생성합니다.

```text
postgres
```

## 34.2.3. 연결 닫기 {#ECPG-DISCONNECT}

연결을 닫으려면 다음 문을 사용하세요.

```text
EXEC SQL DISCONNECT [connection];
```

`connection`은 다음과 같은 방법으로 지정할 수 있습니다.

-   `connection-name`

-   `CURRENT`

-   `ALL`

연결 이름을 지정하지 않으면 현재 연결을 닫습니다.

애플리케이션이 자신이 연 모든 연결을 항상 명시적으로 끊는 것이 좋은 방식입니다.
