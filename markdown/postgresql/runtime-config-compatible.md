<!-- 원문: https://www.postgresql.org/docs/19/runtime-config-compatible.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 19.13. 버전 및 플랫폼 호환성 {#RUNTIME-CONFIG-COMPATIBLE}

## 19.13.1. 이전 PostgreSQL 버전 {#RUNTIME-CONFIG-COMPATIBLE-VERSION}

<a id="GUC-ARRAY-NULLS"></a>`array_nulls` (`boolean`)
:   배열 입력 파서가 따옴표 없는 `NULL`을 null 배열 요소를 지정하는 것으로 인식할지 제어합니다. 기본적으로 `on`이며, null 값이 포함된 배열 값을 입력할 수 있습니다. 하지만 8.2 이전의 PostgreSQL 버전은 배열에서 null 값을 지원하지 않았으므로, `NULL`을 문자열 값 "NULL"을 가진 일반 배열 요소를 지정하는 것으로 취급했습니다. 이전 동작이 필요한 애플리케이션과의 하위 호환성을 위해 이 변수를 `off`로 끌 수 있습니다.

    이 변수가 `off`일 때도 null 값이 포함된 배열 값을 만들 수 있다는 점에 유의하세요.

<a id="GUC-BACKSLASH-QUOTE"></a>`backslash_quote` (`enum`)
:   이 매개변수는 이스케이프 문자열 구문(`E'...'`)에서 따옴표를 `\'`로 나타낼 수 있는지 제어합니다. 따옴표를 나타내는 권장되는 SQL 표준 방법은 두 번 쓰는 것(`''`)이지만, PostgreSQL은 역사적으로 `\'`도 받아들였습니다. 하지만 일부 클라이언트 문자 집합 인코딩에는 마지막 바이트가 숫자상 ASCII `\`와 같은 멀티바이트 문자가 있으므로, `\'`를 사용하면 보안 위험이 생깁니다. 클라이언트 측 코드가 이스케이프를 잘못 처리하면 SQL 주입 공격이 가능합니다. 따옴표가 역슬래시로 이스케이프된 것으로 보이는 쿼리를 서버가 거부하게 하면 이 위험을 막을 수 있습니다. `backslash_quote`에 허용되는 값은 `on`(`\'`를 항상 허용), `off`(항상 거부), `safe_encoding`(클라이언트 인코딩이 멀티바이트 문자 안에 ASCII `\`를 허용하지 않는 경우에만 허용)입니다. 기본 설정은 `safe_encoding`입니다.

    일반 문자열 리터럴에서 `\`는 어차피 `\`를 의미할 뿐이라는 점에 유의하세요. 이 매개변수는 이스케이프 문자열 구문의 처리에만 영향을 줍니다.

<a id="GUC-LO-COMPAT-PRIVILEGES"></a>`lo_compat_privileges` (`boolean`)
:   9.0 이전의 PostgreSQL 릴리스에서 대형 객체에는 접근 권한이 없었으므로 항상 모든 사용자가 읽고 쓸 수 있었습니다. 이 변수를 `on`으로 설정하면 이전 릴리스와의 호환성을 위해 새로운 권한 검사가 비활성화됩니다. 기본값은 `off`입니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

    이 변수를 설정해도 대형 객체와 관련된 모든 보안 검사가 비활성화되는 것은 아니며, PostgreSQL 9.0에서 기본 동작이 변경된 검사만 비활성화됩니다.

<a id="GUC-QUOTE-ALL-IDENTIFIERS"></a>`quote_all_identifiers` (`boolean`)
:   데이터베이스가 SQL을 생성할 때, 식별자가 (현재) 키워드가 아니더라도 모든 식별자를 강제로 따옴표로 감쌉니다. 이는 `EXPLAIN`의 출력과 `pg_get_viewdef` 같은 함수의 결과에 영향을 줍니다. [pg_dump](app-pgdump.md)와 [pg_dumpall](app-pg-dumpall.md)의 `--quote-all-identifiers` 옵션도 참고하세요.

<a id="GUC-STANDARD-CONFORMING-STRINGS"></a>`standard_conforming_strings` (`boolean`)
:   PostgreSQL 19부터 이 매개변수는 항상 `on`입니다. 문자열 리터럴은 항상 SQL 표준에 지정된 대로 구문 분석됩니다(즉, 문자열 리터럴 안에서 역슬래시는 일반 문자입니다). 애플리케이션이 이 매개변수를 참조할 수 있으므로 매개변수는 계속 존재하지만 `off`로 설정할 수 없습니다. 애플리케이션에서 역슬래시를 이스케이프 문자로 취급하려면 이스케이프 문자열 구문([4.1.2.2절](sql-syntax-lexical.md#SQL-SYNTAX-STRINGS-ESCAPE))을 사용해야 합니다.

<a id="GUC-SYNCHRONIZE-SEQSCANS"></a>`synchronize_seqscans` (`boolean`)
:   큰 테이블의 순차 스캔이 서로 동기화되도록 하여, 동시에 실행되는 스캔이 거의 같은 시점에 같은 블록을 읽고 I/O 워크로드를 공유하게 합니다. 활성화하면 이미 진행 중인 스캔의 활동과 동기화하기 위해, 스캔이 테이블 중간에서 시작한 다음 끝에서 "되돌아가" 모든 행을 처리할 수 있습니다. 그 결과 `ORDER BY` 절이 없는 쿼리가 반환하는 행의 순서가 예측할 수 없게 바뀔 수 있습니다. 이 매개변수를 `off`로 설정하면 순차 스캔이 항상 테이블의 처음부터 시작하는 8.3 이전의 동작이 보장됩니다. 기본값은 `on`입니다.

## 19.13.2. 플랫폼 및 클라이언트 호환성 {#RUNTIME-CONFIG-COMPATIBLE-CLIENTS}

<a id="GUC-TRANSFORM-NULL-EQUALS"></a>`transform_null_equals` (`boolean`)
:   켜져 있으면 `expr = NULL`(또는 `NULL = expr`) 형태의 표현식을 `expr IS NULL`로 취급합니다. 즉 `expr`이 null 값으로 평가되면 true를 반환하고 그렇지 않으면 false를 반환합니다. SQL 명세를 준수하는 `expr = NULL`의 올바른 동작은 항상 null(알 수 없음)을 반환하는 것입니다. 따라서 이 매개변수의 기본값은 `off`입니다.

    하지만 Microsoft Access의 필터링된 폼은 null 값을 테스트하는 데 `expr = NULL`을 사용하는 것으로 보이는 쿼리를 생성하므로, 그 인터페이스로 데이터베이스에 접근한다면 이 옵션을 켜고 싶을 수 있습니다. (SQL 표준 해석을 사용하면) `expr = NULL` 형태의 표현식은 항상 null 값을 반환하므로 그다지 유용하지 않고 일반 애플리케이션에 자주 나타나지도 않습니다. 따라서 이 옵션은 실제로 거의 해가 없습니다. 하지만 새로운 사용자는 null 값이 포함된 표현식의 의미를 자주 혼동하므로 이 옵션은 기본적으로 꺼져 있습니다.

    이 옵션은 정확히 `= NULL` 형태에만 영향을 주며, 다른 비교 연산자나 등호 연산자가 포함된 표현식과 계산상 동등한 다른 표현식(예: `IN`)에는 영향을 주지 않는다는 점에 유의하세요. 따라서 이 옵션은 잘못된 프로그래밍에 대한 일반적인 해결책이 아닙니다.

    관련 정보는 [9.2절](functions-comparison.md)을 참고하세요.

<a id="GUC-ALLOW-ALTER-SYSTEM"></a>`allow_alter_system` (`boolean`)
:   `allow_alter_system`을 `off`로 설정하면 `ALTER SYSTEM` 명령을 실행할 때 오류가 반환됩니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 기본값은 `on`입니다.

    이 설정을 보안 기능으로 여겨서는 안 된다는 점에 유의하세요. 이 설정은 `ALTER SYSTEM` 명령만 비활성화합니다. 슈퍼유저가 다른 SQL 명령을 사용하여 구성을 변경하는 것은 막지 않습니다. 슈퍼유저에게는 운영 체제 수준에서 셸 명령을 실행하는 방법이 많으므로, 이 설정의 값과 관계없이 `postgresql.auto.conf`를 수정할 수 있습니다.

    이 설정을 끄는 것은 외부 도구가 PostgreSQL의 구성을 관리하는 환경을 위한 것입니다. 그런 환경에서는 선의를 가진 슈퍼유저가 외부 도구를 사용하지 않고 *실수로* `ALTER SYSTEM`을 사용하여 구성을 변경할 수 있습니다. 그러면 나중에 외부 도구가 구성을 업데이트할 때 변경 사항을 덮어쓰는 것 같은 의도하지 않은 동작이 생길 수 있습니다. 이 매개변수를 `off`로 설정하면 그런 실수를 피하는 데 도움이 됩니다.

    이 매개변수는 `ALTER SYSTEM`의 사용만 제어합니다. `allow_alter_system`이 `off`로 설정되어 있어도 `postgresql.auto.conf`에 저장된 설정은 적용됩니다.
