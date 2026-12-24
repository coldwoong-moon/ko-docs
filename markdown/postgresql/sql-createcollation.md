<!-- 원문: https://www.postgresql.org/docs/19/sql-createcollation.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE COLLATION {#SQL-CREATECOLLATION}

CREATE COLLATION: 새 콜레이션을 정의합니다

## 개요

```text
CREATE COLLATION [ IF NOT EXISTS ] name (
    [ LOCALE = locale, ]
    [ LC_COLLATE = lc_collate, ]
    [ LC_CTYPE = lc_ctype, ]
    [ PROVIDER = provider, ]
    [ DETERMINISTIC = boolean, ]
    [ RULES = rules, ]
    [ VERSION = version ]
)
CREATE COLLATION [ IF NOT EXISTS ] name FROM existing_collation
```

## 설명 {#SQL-CREATECOLLATION-DESCRIPTION}

`CREATE COLLATION`은 지정한 운영 체제 로케일 설정을 사용하거나 기존 콜레이션을 복사하여 새 콜레이션을 정의합니다.

콜레이션을 만들 수 있으려면 대상 스키마에 대한 `CREATE` 권한이 있어야 합니다.

## 매개변수

`IF NOT EXISTS`
:   같은 이름의 콜레이션이 이미 존재하더라도 오류를 발생시키지 않습니다. 이 경우 알림이 표시됩니다. 기존 콜레이션이 새로 만들어졌을 콜레이션과 비슷하다는 보장은 없다는 점에 유의하세요.

`name`
:   콜레이션의 이름입니다. 콜레이션 이름은 스키마로 한정할 수 있습니다. 그렇지 않으면 콜레이션이 현재 스키마에 정의됩니다. 콜레이션 이름은 그 스키마 안에서 고유해야 합니다. (시스템 카탈로그에는 다른 인코딩에 대한 같은 이름의 콜레이션이 들어 있을 수 있지만, 데이터베이스 인코딩과 일치하지 않으면 무시됩니다.)

`locale`
:   이 콜레이션의 로케일 이름입니다. 자세한 내용은 [23.2.2.3.1절](collation.md#COLLATION-MANAGING-CREATE-LIBC)과 [23.2.2.3.2절](collation.md#COLLATION-MANAGING-CREATE-ICU)을 참고하세요.

    `provider`가 `libc`이면 이것은 `LC_COLLATE`와 `LC_CTYPE`을 한꺼번에 설정하는 단축 방법입니다. `locale`을 지정하면 이 두 매개변수는 지정할 수 없습니다.

    `provider`가 `builtin`이면 `locale`을 지정해야 하며 `C`, `C.UTF-8`, `PG_UNICODE_FAST` 가운데 하나로 설정해야 합니다.

`lc_collate`
:   `provider`가 `libc`이면 `LC_COLLATE` 로케일 범주에 지정한 운영 체제 로케일을 사용합니다.

`lc_ctype`
:   `provider`가 `libc`이면 `LC_CTYPE` 로케일 범주에 지정한 운영 체제 로케일을 사용합니다.

`provider`
:   이 콜레이션과 연관된 로케일 서비스에 사용할 공급자를 지정합니다. 사용할 수 있는 값은 `builtin`, `icu`(서버가 ICU 지원으로 빌드된 경우), `libc`입니다. `libc`가 기본값입니다. 자세한 내용은 [23.1.4절](locale.md#LOCALE-PROVIDERS)을 참고하세요.

`DETERMINISTIC`
:   콜레이션이 결정적 비교를 사용할지 지정합니다. 기본값은 true입니다. 결정적 비교는 바이트 단위로 같지 않은 문자열을, 비교에서 논리적으로 같다고 간주되더라도 같지 않은 것으로 간주합니다. PostgreSQL은 바이트 단위 비교를 사용하여 동률을 해소합니다. 결정적이지 않은 비교를 사용하면 예를 들어 대소문자나 악센트를 구별하지 않는 콜레이션을 만들 수 있습니다. 그렇게 하려면 적절한 `LOCALE` 설정을 선택하고 *동시에* 여기서 콜레이션을 결정적이지 않게 설정해야 합니다.

    비결정적 콜레이션은 ICU 공급자에서만 지원됩니다.

`rules`
:   콜레이션의 동작을 사용자 정의하기 위한 추가 콜레이션 규칙을 지정합니다. ICU에서만 지원됩니다. 자세한 내용은 [23.2.3.4절](collation.md#ICU-TAILORING-RULES)을 참고하세요.

`version`
:   콜레이션과 함께 저장할 버전 문자열을 지정합니다. 보통은 생략해야 하며, 그러면 운영 체제가 제공하는 콜레이션의 실제 버전에서 버전이 계산됩니다. 이 옵션은 `pg_upgrade`가 기존 설치에서 버전을 복사하는 데 사용하기 위한 것입니다.

    콜레이션 버전 불일치를 처리하는 방법은 [ALTER COLLATION](sql-altercollation.md)도 참고하세요.

`existing_collation`
:   복사할 기존 콜레이션의 이름입니다. 새 콜레이션은 기존 콜레이션과 같은 속성을 갖지만 독립적인 객체입니다.

## 참고 {#SQL-CREATECOLLATION-NOTES}

`CREATE COLLATION`은 `pg_collation` 시스템 카탈로그에 자기 자신과 충돌하는 `SHARE ROW EXCLUSIVE` 잠금을 얻으므로, 한 번에 하나의 `CREATE COLLATION` 명령만 실행할 수 있습니다.

사용자 정의 콜레이션을 제거하려면 `DROP COLLATION`을 사용하세요.

콜레이션을 만드는 방법에 관한 자세한 정보는 [23.2.2.3절](collation.md#COLLATION-CREATE)을 참고하세요.

`libc` 콜레이션 공급자를 사용할 때는 로케일이 현재 데이터베이스 인코딩에 적용할 수 있는 것이어야 합니다. 정확한 규칙은 [CREATE DATABASE](sql-createdatabase.md)를 참고하세요.

## 예제 {#SQL-CREATECOLLATION-EXAMPLES}

운영 체제 로케일 `fr_FR.utf8`에서 콜레이션을 만들려면 다음과 같이 합니다(현재 데이터베이스 인코딩이 `UTF8`이라고 가정).

```sql
CREATE COLLATION french (locale = 'fr_FR.utf8');
```

독일어 전화번호부 정렬 순서를 사용하여 ICU 공급자로 콜레이션을 만들려면 다음과 같이 합니다.

```sql
CREATE COLLATION german_phonebook (provider = icu, locale = 'de-u-co-phonebk');
```

루트 ICU 로케일을 기반으로 하고 사용자 정의 규칙을 사용하여 ICU 공급자로 콜레이션을 만들려면 다음과 같이 합니다.

```sql
CREATE COLLATION custom (provider = icu, locale = 'und', rules = '&V << w <<< W');
```

규칙 구문에 관한 자세한 내용과 예제는 [23.2.3.4절](collation.md#ICU-TAILORING-RULES)을 참고하세요.

기존 콜레이션에서 콜레이션을 만들려면 다음과 같이 합니다.

```sql
CREATE COLLATION german FROM "de_DE";
```

이는 애플리케이션에서 운영 체제에 독립적인 콜레이션 이름을 사용할 수 있게 하는 데 편리합니다.

## 호환성 {#SQL-CREATECOLLATION-COMPAT}

SQL 표준에는 `CREATE COLLATION` 문이 있지만 기존 콜레이션을 복사하는 것으로 제한됩니다. 새 콜레이션을 만드는 구문은 PostgreSQL 확장입니다.

## 함께 보기 {#SQL-CREATECOLLATION-SEEALSO}

-   [ALTER COLLATION](sql-altercollation.md)
-   [DROP COLLATION](sql-dropcollation.md)
