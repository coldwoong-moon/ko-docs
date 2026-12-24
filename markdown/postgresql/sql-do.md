<!-- 원문: https://www.postgresql.org/docs/19/sql-do.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DO {#SQL-DO}

DO: 익명 코드 블록을 실행합니다

## 개요

```text
DO [ LANGUAGE lang_name ] code
```

## 설명

`DO`는 익명 코드 블록, 다시 말해 절차적 언어로 작성된 일시적인 익명 함수를 실행합니다.

코드 블록은 매개변수가 없고 `void`를 반환하는 함수의 본문인 것처럼 취급됩니다. 한 번만 파싱되고 실행됩니다.

선택적 `LANGUAGE` 절은 코드 블록 앞이나 뒤에 쓸 수 있습니다.

## 매개변수

`code`
:   실행할 절차적 언어 코드입니다. `CREATE FUNCTION`에서와 마찬가지로 문자열 리터럴로 지정해야 합니다. 달러 인용 리터럴을 사용하는 것이 좋습니다.

`lang_name`
:   코드를 작성한 절차적 언어의 이름입니다. 생략하면 기본값은 `plpgsql`입니다.

## 참고

사용할 절차적 언어는 `CREATE EXTENSION`을 통해 현재 데이터베이스에 이미 설치되어 있어야 합니다. `plpgsql`은 기본적으로 설치되지만 다른 언어는 그렇지 않습니다.

사용자에게 절차적 언어에 대한 `USAGE` 권한이 있어야 하며, 언어가 신뢰할 수 없는 언어이면 슈퍼유저여야 합니다. 이는 그 언어로 함수를 만드는 데 필요한 권한 요구 사항과 같습니다.

`DO`를 트랜잭션 블록 안에서 실행하면 프로시저 코드는 트랜잭션 제어 문을 실행할 수 없습니다. 트랜잭션 제어 문은 `DO`를 자체 트랜잭션에서 실행하는 경우에만 허용됩니다.

## 예제 {#SQL-DO-EXAMPLES}

스키마 `public`에 있는 모든 뷰에 대한 모든 권한을 역할 `webuser`에 부여하려면 다음과 같이 합니다.

```sql
DO $$
DECLARE r record;
BEGIN
    FOR r IN SELECT table_schema, table_name FROM information_schema.tables
             WHERE table_type = 'VIEW' AND table_schema = 'public'
    LOOP
        EXECUTE 'GRANT ALL ON ' || quote_ident(r.table_schema) || '.' || quote_ident(r.table_name) || ' TO webuser';
    END LOOP;
END$$;
```

## 호환성

SQL 표준에는 `DO` 문이 없습니다.

## 함께 보기

-   [CREATE LANGUAGE](sql-createlanguage.md)
