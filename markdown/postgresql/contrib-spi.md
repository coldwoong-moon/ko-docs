<!-- 원문: https://www.postgresql.org/docs/19/contrib-spi.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.43. spi: 서버 프로그래밍 인터페이스 기능/예제 {#CONTRIB-SPI}

spi 모듈은 [서버 프로그래밍 인터페이스](https://www.postgresql.org/docs/19/spi.html)(SPI)와 트리거를 사용하는, 실제로 작동하는 여러 예제를 제공합니다. 이 함수들은 그 자체로도 어느 정도 가치가 있지만, 자신의 목적에 맞게 수정할 예제로서 더욱 유용합니다. 이 함수들은 모든 테이블에 사용할 수 있을 만큼 일반적이지만, 트리거를 생성할 때 (아래에 설명된 대로) 테이블 이름과 필드 이름을 지정해야 합니다.

아래에서 설명하는 각 함수 그룹은 별도로 설치할 수 있는 확장으로 제공됩니다.

## F.43.1. refint: 참조 무결성을 구현하는 함수 {#CONTRIB-SPI-REFINT}

`check_primary_key()`와 `check_foreign_key()`는 외래 키 제약 조건을 검사하는 데 사용됩니다. (물론 이 기능은 내장 외래 키 메커니즘으로 대체된 지 오래되었지만, 이 모듈은 예제로서 여전히 유용합니다. 이 모듈은 PostgreSQL 20에서 제거됩니다.)

!!! note "Note"

    `refint`에는 [안전한 스키마 사용 패턴](ddl-schemas.md#DDL-SCHEMAS-PATTERNS)과, 같음 연산자의 이름이 `=`인 데이터 타입이 필요합니다.

`check_primary_key()`는 참조하는 테이블을 검사합니다. 사용하려면 다른 테이블을 참조하는 테이블에 이 함수를 사용하는 `AFTER INSERT OR UPDATE` 트리거를 생성하세요. 트리거 인수로는 외래 키를 구성하는 참조하는 테이블의 열 이름, 참조되는 테이블의 이름, 그리고 기본/고유 키를 구성하는 참조되는 테이블의 열 이름을 지정하세요. 외래 키를 여러 개 처리하려면 각 참조에 대해 트리거를 생성하세요.

!!! note "Note"

    `check_primary_key()`의 *참조되는* 테이블 이름과 열 이름 인수는 내부적으로 생성되는 SQL 문에 그대로 복사되므로, 필요하면 사용자가 `CREATE TRIGGER` 명령에서 큰따옴표로 묶어야 합니다. SQL 식별자를 인용하는 방법에 관한 자세한 정보는 [4.1.1절](sql-syntax-lexical.md#SQL-SYNTAX-IDENTIFIERS)을 참고하세요. 반대로 *참조하는* 테이블의 열 이름 인수는 큰따옴표로 묶지 않아야 합니다. `check_primary_key()`를 올바르게 사용하는 다음 모의 예제를 참고하세요.

    ```sql
    CREATE TRIGGER mytrigger
    AFTER INSERT OR UPDATE ON referencing_table
    FOR EACH ROW EXECUTE PROCEDURE
    check_primary_key (
        'column A', 'column B',         -- referencing table columns
        'myschema."referenced table"',  -- referenced table
        '"column A"', '"column B"'      -- referenced table columns
    );
    ```

`check_foreign_key()`는 참조되는 테이블을 검사합니다. 사용하려면 다른 테이블이 참조하는 테이블에 이 함수를 사용하는 `AFTER DELETE OR UPDATE` 트리거를 생성하세요. 트리거 인수로는 함수가 검사를 수행해야 하는 참조하는 테이블의 수, 참조하는 키를 찾았을 때의 동작(`cascade`는 참조하는 행을 삭제하고, `restrict`는 참조하는 키가 존재하면 트랜잭션을 중단하고, `setnull`은 참조하는 키 필드를 null로 설정함), 기본/고유 키를 구성하는 참조되는 테이블의 열 이름, 그다음에 참조하는 테이블의 이름과 열 이름(첫 번째 인수로 지정한 참조하는 테이블의 수만큼 반복)을 지정하세요. 기본/고유 키 열은 NOT NULL로 표시되어 있고 고유 인덱스가 있어야 한다는 점에 유의하세요.

!!! note "Note"

    `check_foreign_key()`의 *참조하는* 테이블 이름과 열 이름 인수는 내부적으로 생성되는 SQL 문에 그대로 복사되므로, 필요하면 사용자가 `CREATE TRIGGER` 명령에서 큰따옴표로 묶어야 합니다. SQL 식별자를 인용하는 방법에 관한 자세한 정보는 [4.1.1절](sql-syntax-lexical.md#SQL-SYNTAX-IDENTIFIERS)을 참고하세요. 반대로 *참조되는* 테이블의 열 이름 인수는 큰따옴표로 묶지 않아야 합니다. `check_foreign_key()`를 올바르게 사용하는 다음 모의 예제를 참고하세요.

    ```sql
    CREATE TRIGGER mytrigger
    AFTER DELETE OR UPDATE ON referenced_table
    FOR EACH ROW EXECUTE PROCEDURE
    check_foreign_key (
        1,                              -- number of referencing tables
        'cascade',                      -- action
        'column A', 'column B',         -- referenced table columns
        'myschema."referencing table"', -- referencing table
        '"column A"', '"column B"'      -- referencing table columns
    );
    ```

이 트리거들이 다른 `BEFORE` 트리거에서 실행되면 예기치 않게 실패할 수 있다는 점에 유의하세요. 예를 들어 사용자가 row1을 삽입한 다음 `BEFORE` 트리거가 row2를 삽입하고 `check_foreign_key()`를 사용하는 트리거를 호출하면, `check_foreign_key()` 함수는 row1을 보지 못하고 실패합니다.

`refint.example`에 예제가 있습니다.

## F.43.2. autoinc: 필드를 자동 증가시키는 함수 {#CONTRIB-SPI-AUTOINC}

`autoinc()`는 시퀀스의 다음 값을 정수 필드에 저장하는 트리거입니다. 이는 내장 "serial 열" 기능과 어느 정도 겹치지만 같지는 않습니다. 이 트리거는 (행을 삽입하거나 업데이트한 SQL 문의 동작 후에) 필드의 값이 처음에 0이거나 null인 경우에만 그 값을 교체합니다. 또한 시퀀스의 다음 값이 0이면 0이 아닌 값을 얻기 위해 `nextval()`을 두 번째로 호출합니다.

사용하려면 이 함수를 사용하는 `BEFORE INSERT`(또는 선택적으로 `BEFORE INSERT OR UPDATE`) 트리거를 생성하세요. 수정할 정수 열의 이름과 값을 제공할 시퀀스 객체의 이름, 이렇게 두 개의 트리거 인수를 지정하세요. (실제로는 둘 이상의 자동 증가 열을 업데이트하려는 경우 이런 이름의 쌍을 원하는 수만큼 지정할 수 있습니다.)

`autoinc.example`에 예제가 있습니다.

## F.43.3. insert_username: 누가 테이블을 변경했는지 추적하는 함수 {#CONTRIB-SPI-INSERT-USERNAME}

`insert_username()`은 현재 사용자의 이름을 텍스트 필드에 저장하는 트리거입니다. 이는 테이블 안의 특정 행을 누가 마지막으로 수정했는지 추적하는 데 유용할 수 있습니다.

사용하려면 이 함수를 사용하는 `BEFORE INSERT` 및/또는 `UPDATE` 트리거를 생성하세요. 수정할 텍스트 열의 이름을 단일 트리거 인수로 지정하세요.

`insert_username.example`에 예제가 있습니다.

## F.43.4. moddatetime: 마지막 수정 시각을 추적하는 함수 {#CONTRIB-SPI-MODDATETIME}

`moddatetime()`은 현재 시각을 `timestamp` 필드에 저장하는 트리거입니다. 이는 테이블 안의 특정 행이 마지막으로 수정된 시각을 추적하는 데 유용할 수 있습니다.

사용하려면 이 함수를 사용하는 `BEFORE UPDATE` 트리거를 생성하세요. 수정할 열의 이름을 단일 트리거 인수로 지정하세요. 열은 `timestamp` 또는 `timestamp with time zone` 타입이어야 합니다.

`moddatetime.example`에 예제가 있습니다.
