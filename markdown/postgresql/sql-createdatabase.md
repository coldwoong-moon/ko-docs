<!-- 원문: https://www.postgresql.org/docs/19/sql-createdatabase.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE DATABASE {#SQL-CREATEDATABASE}

CREATE DATABASE: 새 데이터베이스를 만듭니다

## 개요

```text
CREATE DATABASE name
    [ WITH ] [ OWNER [=] user_name ]
           [ TEMPLATE [=] template ]
           [ ENCODING [=] encoding ]
           [ STRATEGY [=] strategy ]
           [ LOCALE [=] locale ]
           [ LC_COLLATE [=] lc_collate ]
           [ LC_CTYPE [=] lc_ctype ]
           [ BUILTIN_LOCALE [=] builtin_locale ]
           [ ICU_LOCALE [=] icu_locale ]
           [ ICU_RULES [=] icu_rules ]
           [ LOCALE_PROVIDER [=] locale_provider ]
           [ COLLATION_VERSION = collation_version ]
           [ TABLESPACE [=] tablespace_name ]
           [ ALLOW_CONNECTIONS [=] allowconn ]
           [ CONNECTION LIMIT [=] connlimit ]
           [ IS_TEMPLATE [=] istemplate ]
           [ OID [=] oid ]
```

## 설명

`CREATE DATABASE`는 새 PostgreSQL 데이터베이스를 만듭니다.

데이터베이스를 만들려면 슈퍼유저이거나 특별한 `CREATEDB` 권한이 있어야 합니다. [CREATE ROLE](sql-createrole.md)을 참고하세요.

기본적으로 새 데이터베이스는 표준 시스템 데이터베이스 `template1`을 복제하여 만들어집니다. `TEMPLATE name`을 써서 다른 템플릿을 지정할 수 있습니다. 특히 `TEMPLATE template0`을 쓰면 사용 중인 PostgreSQL 버전이 미리 정의한 표준 객체만 들어 있는 깨끗한 데이터베이스(사용자 정의 객체가 없고 시스템 객체가 변경되지 않은 데이터베이스)를 만들 수 있습니다. 이는 `template1`에 추가되었을 수 있는 설치 환경 고유의 객체를 복사하지 않으려는 경우에 유용합니다.

## 매개변수

<a id="CREATE-DATABASE-NAME"></a>`name`
:   만들 데이터베이스의 이름입니다.

<a id="CREATE-DATABASE-USER-NAME"></a>`user_name`
:   새 데이터베이스를 소유할 사용자의 역할 이름이거나, 기본값(즉, 명령을 실행하는 사용자)을 사용하려면 `DEFAULT`입니다. 다른 역할이 소유하는 데이터베이스를 만들려면 그 역할로 `SET ROLE`을 할 수 있어야 합니다.

<a id="CREATE-DATABASE-TEMPLATE"></a>`template`
:   새 데이터베이스를 만드는 데 사용할 템플릿의 이름이거나, 기본 템플릿(`template1`)을 사용하려면 `DEFAULT`입니다.

<a id="CREATE-DATABASE-ENCODING"></a>`encoding`
:   새 데이터베이스에서 사용할 문자 집합 인코딩입니다. 문자열 상수(예: `'SQL_ASCII'`)나 정수 인코딩 번호를 지정하거나, 기본 인코딩(즉, 템플릿 데이터베이스의 인코딩)을 사용하려면 `DEFAULT`를 지정합니다. PostgreSQL 서버가 지원하는 문자 집합은 [23.3.1절](multibyte.md#MULTIBYTE-CHARSET-SUPPORTED)에 설명되어 있습니다. 추가 제한은 아래를 참고하세요.

<a id="CREATE-DATABASE-STRATEGY"></a>`strategy`
:   새 데이터베이스를 만드는 데 사용할 전략입니다. `WAL_LOG` 전략을 사용하면 데이터베이스가 블록 단위로 복사되고 각 블록이 미리 쓰기 로그에 따로 기록됩니다. 템플릿 데이터베이스가 작은 경우 가장 효율적인 전략이므로 이것이 기본값입니다. 더 오래된 `FILE_COPY` 전략도 사용할 수 있습니다. 이 전략은 대상 데이터베이스가 사용하는 각 테이블스페이스마다 작은 레코드를 미리 쓰기 로그에 기록합니다. 그러한 각 레코드는 파일 시스템 수준에서 디렉터리 전체를 새 위치로 복사하는 것을 나타냅니다. 이렇게 하면 특히 템플릿 데이터베이스가 큰 경우 미리 쓰기 로그의 양이 크게 줄어들지만, 새 데이터베이스를 만들기 전과 후에 시스템이 체크포인트를 수행해야 합니다. 상황에 따라서는 이것이 전체 시스템 성능에 눈에 띄는 부정적 영향을 줄 수 있습니다. `FILE_COPY` 전략은 [file_copy_method](runtime-config-resource.md#GUC-FILE-COPY-METHOD) 설정의 영향을 받습니다.

<a id="CREATE-DATABASE-LOCALE"></a>`locale`
:   새 데이터베이스의 기본 콜레이션 순서와 문자 분류를 설정합니다. 콜레이션은 예를 들어 `ORDER BY`가 있는 쿼리에서 문자열에 적용되는 정렬 순서와, 텍스트 열의 인덱스에 사용되는 순서에 영향을 줍니다. 문자 분류는 소문자, 대문자, 숫자와 같은 문자의 범주화에 영향을 줍니다. 또한 운영 체제 환경의 관련 측면인 `LC_COLLATE`와 `LC_CTYPE`도 설정합니다. 기본값은 템플릿 데이터베이스와 같은 설정입니다. 자세한 내용은 [23.2.2.3.1절](collation.md#COLLATION-MANAGING-CREATE-LIBC)과 [23.2.2.3.2절](collation.md#COLLATION-MANAGING-CREATE-ICU)을 참고하세요.

    [`lc_collate`](#CREATE-DATABASE-LC-COLLATE), [`lc_ctype`](#CREATE-DATABASE-LC-CTYPE), [`builtin_locale`](#CREATE-DATABASE-BUILTIN-LOCALE), [`icu_locale`](#CREATE-DATABASE-ICU-LOCALE)을 개별적으로 설정하여 재정의할 수 있습니다.

    [`locale_provider`](#CREATE-DATABASE-LOCALE-PROVIDER)가 `builtin`이면 `locale`이나 `builtin_locale`을 지정하고 `C`, `C.UTF-8`, `PG_UNICODE_FAST` 가운데 하나로 설정해야 합니다.

    !!! tip "Tip"

        다른 로캘 설정인 [lc_messages](runtime-config-client.md#GUC-LC-MESSAGES), [lc_monetary](runtime-config-client.md#GUC-LC-MONETARY), [lc_numeric](runtime-config-client.md#GUC-LC-NUMERIC), [lc_time](runtime-config-client.md#GUC-LC-TIME)은 데이터베이스마다 고정되지 않으며 이 명령으로 설정되지 않습니다. 이 설정들을 특정 데이터베이스의 기본값으로 만들고 싶으면 `ALTER DATABASE ... SET`을 사용할 수 있습니다.

<a id="CREATE-DATABASE-LC-COLLATE"></a>`lc_collate`
:   데이터베이스 서버의 운영 체제 환경에서 `LC_COLLATE`를 설정합니다. 기본값은 [`locale`](#CREATE-DATABASE-LOCALE)을 지정했으면 그 설정이고, 그러지 않으면 템플릿 데이터베이스와 같은 설정입니다. 추가 제한은 아래를 참고하세요.

    [`locale_provider`](#CREATE-DATABASE-LOCALE-PROVIDER)가 `libc`이면 새 데이터베이스에서 사용할 기본 콜레이션 순서도 설정하며, [`locale`](#CREATE-DATABASE-LOCALE) 설정을 재정의합니다.

<a id="CREATE-DATABASE-LC-CTYPE"></a>`lc_ctype`
:   데이터베이스 서버의 운영 체제 환경에서 `LC_CTYPE`을 설정합니다. 기본값은 [`locale`](#CREATE-DATABASE-LOCALE)을 지정했으면 그 설정이고, 그러지 않으면 템플릿 데이터베이스와 같은 설정입니다. 추가 제한은 아래를 참고하세요.

    [`locale_provider`](#CREATE-DATABASE-LOCALE-PROVIDER)가 `libc`이면 새 데이터베이스에서 사용할 기본 문자 분류도 설정하며, [`locale`](#CREATE-DATABASE-LOCALE) 설정을 재정의합니다.

<a id="CREATE-DATABASE-BUILTIN-LOCALE"></a>`builtin_locale`
:   데이터베이스 기본 콜레이션 순서와 문자 분류에 사용할 builtin 공급자 로캘을 지정하며, [`locale`](#CREATE-DATABASE-LOCALE) 설정을 재정의합니다. [로캘 공급자](#CREATE-DATABASE-LOCALE-PROVIDER)는 `builtin`이어야 합니다. 기본값은 [`locale`](#CREATE-DATABASE-LOCALE)을 지정했으면 그 설정이고, 그러지 않으면 템플릿 데이터베이스와 같은 설정입니다.

    `builtin` 공급자에서 사용할 수 있는 로캘은 `C`, `C.UTF-8`, `PG_UNICODE_FAST`입니다.

<a id="CREATE-DATABASE-ICU-LOCALE"></a>`icu_locale`
:   데이터베이스 기본 콜레이션 순서와 문자 분류에 사용할 ICU 로캘([23.2.2.3.2절](collation.md#COLLATION-MANAGING-CREATE-ICU) 참고)을 지정하며, [`locale`](#CREATE-DATABASE-LOCALE) 설정을 재정의합니다. [로캘 공급자](#CREATE-DATABASE-LOCALE-PROVIDER)는 ICU여야 합니다. 기본값은 [`locale`](#CREATE-DATABASE-LOCALE)을 지정했으면 그 설정이고, 그러지 않으면 템플릿 데이터베이스와 같은 설정입니다.

<a id="CREATE-DATABASE-ICU-RULES"></a>`icu_rules`
:   이 데이터베이스의 기본 콜레이션의 동작을 사용자 정의하기 위한 추가 콜레이션 규칙을 지정합니다. 이는 ICU에서만 지원됩니다. 자세한 내용은 [23.2.3.4절](collation.md#ICU-TAILORING-RULES)을 참고하세요.

<a id="CREATE-DATABASE-LOCALE-PROVIDER"></a>`locale_provider`
:   이 데이터베이스의 기본 콜레이션에 사용할 공급자를 지정합니다. 가능한 값은 `builtin`, `icu`(서버를 ICU 지원과 함께 빌드한 경우), `libc`입니다. 기본적으로 공급자는 [`template`](#CREATE-DATABASE-TEMPLATE)의 공급자와 같습니다. 자세한 내용은 [23.1.4절](locale.md#LOCALE-PROVIDERS)을 참고하세요.

<a id="CREATE-DATABASE-COLLATION-VERSION"></a>`collation_version`
:   데이터베이스와 함께 저장할 콜레이션 버전 문자열을 지정합니다. 보통은 생략해야 하며, 그러면 운영 체제가 제공하는 데이터베이스 콜레이션의 실제 버전에서 버전이 계산됩니다. 이 옵션은 `pg_upgrade`가 기존 설치 환경에서 버전을 복사하는 데 사용하기 위한 것입니다.

    데이터베이스 콜레이션 버전 불일치를 처리하는 방법은 [ALTER DATABASE](sql-alterdatabase.md)도 참고하세요.

<a id="CREATE-DATABASE-TABLESPACE-NAME"></a>`tablespace_name`
:   새 데이터베이스와 연결할 테이블스페이스의 이름이거나, 템플릿 데이터베이스의 테이블스페이스를 사용하려면 `DEFAULT`입니다. 이 테이블스페이스는 이 데이터베이스에 만들어지는 객체에 사용되는 기본 테이블스페이스가 됩니다. 자세한 정보는 [CREATE TABLESPACE](sql-createtablespace.md)를 참고하세요.

<a id="CREATE-DATABASE-ALLOWCONN"></a>`allowconn`
:   false이면 아무도 이 데이터베이스에 연결할 수 없습니다. 기본값은 true이며 연결을 허용합니다(`GRANT`/`REVOKE CONNECT`와 같은 다른 메커니즘으로 제한되는 경우는 제외).

<a id="CREATE-DATABASE-CONNLIMIT"></a>`connlimit`
:   이 데이터베이스에 동시에 만들 수 있는 연결의 수입니다. -1(기본값)은 제한이 없음을 의미합니다.

<a id="CREATE-DATABASE-ISTEMPLATE"></a>`istemplate`
:   true이면 `CREATEDB` 권한이 있는 모든 사용자가 이 데이터베이스를 복제할 수 있습니다. false(기본값)이면 슈퍼유저나 데이터베이스 소유자만 복제할 수 있습니다.

<a id="CREATE-DATABASE-OID"></a>`oid`
:   새 데이터베이스에 사용할 객체 식별자입니다. 이 매개변수를 지정하지 않으면 PostgreSQL이 적절한 OID를 자동으로 선택합니다. 이 매개변수는 주로 pg_upgrade의 내부 사용을 위한 것이며, pg_upgrade만 16384보다 작은 값을 지정할 수 있습니다.

선택적 매개변수는 위에 나온 순서뿐 아니라 어떤 순서로든 쓸 수 있습니다.

## 참고

`CREATE DATABASE`는 트랜잭션 블록 안에서 실행할 수 없습니다.

"could not initialize database directory"와 같은 오류는 데이터 디렉터리에 대한 권한 부족, 디스크 가득 참 또는 다른 파일 시스템 문제와 관련되어 있을 가능성이 가장 큽니다.

데이터베이스를 제거하려면 [`DROP DATABASE`](sql-dropdatabase.md)를 사용하세요.

프로그램 [createdb](app-createdb.md)는 편의를 위해 제공되는, 이 명령을 감싸는 래퍼 프로그램입니다.

데이터베이스 수준의 구성 매개변수([`ALTER DATABASE`](sql-alterdatabase.md)로 설정)와 데이터베이스 수준의 권한([`GRANT`](sql-grant.md)로 설정)은 템플릿 데이터베이스에서 복사되지 않습니다.

`template1`이 아닌 데이터베이스의 이름을 템플릿으로 지정하여 그 데이터베이스를 복사할 수 있지만, 이는 (아직) 범용 "`COPY DATABASE`" 기능으로 의도된 것이 아닙니다. 주된 제한은 템플릿 데이터베이스를 복사하는 동안 다른 세션이 거기에 연결되어 있을 수 없다는 것입니다. `CREATE DATABASE`는 시작할 때 다른 연결이 존재하면 실패합니다. 그러지 않으면 `CREATE DATABASE`가 완료될 때까지 템플릿 데이터베이스에 대한 새 연결이 차단됩니다. 자세한 정보는 [22.3절](manage-ag-templatedbs.md)을 참고하세요.

새 데이터베이스에 지정하는 문자 집합 인코딩은 선택한 로캘 설정(`LC_COLLATE`와 `LC_CTYPE`)과 호환되어야 합니다. 로캘이 `C`(또는 이와 동등한 `POSIX`)이면 모든 인코딩이 허용되지만, 다른 로캘 설정에서는 제대로 동작하는 인코딩이 하나뿐입니다. (하지만 Windows에서는 어떤 로캘에서든 UTF-8 인코딩을 사용할 수 있습니다.) `CREATE DATABASE`는 슈퍼유저가 로캘 설정과 관계없이 `SQL_ASCII` 인코딩을 지정할 수 있게 하지만, 이 선택은 더 이상 권장되지 않으며 로캘과 인코딩이 호환되지 않는 데이터가 데이터베이스에 저장되면 문자열 함수가 잘못 동작할 수 있습니다.

`template0`을 템플릿으로 사용하는 경우를 제외하고, 인코딩과 로캘 설정은 템플릿 데이터베이스의 설정과 일치해야 합니다. 다른 데이터베이스에는 지정한 인코딩과 일치하지 않는 데이터나, 정렬 순서가 `LC_COLLATE`와 `LC_CTYPE`의 영향을 받는 인덱스가 들어 있을 수 있기 때문입니다. 그러한 데이터를 복사하면 새 설정에 따라 손상된 데이터베이스가 만들어집니다. 하지만 `template0`에는 영향을 받을 데이터나 인덱스가 들어 있지 않다고 알려져 있습니다.

현재 비결정적 비교를 사용하는 데이터베이스 로캘을 사용하는 옵션은 없습니다(설명은 [`CREATE COLLATION`](sql-createcollation.md) 참고). 이것이 필요하면 열별 콜레이션을 사용해야 합니다.

`CONNECTION LIMIT` 옵션은 대략적으로만 적용됩니다. 데이터베이스에 연결 "슬롯"이 하나만 남아 있을 때 거의 동시에 두 개의 새 세션이 시작되면 둘 다 실패할 수 있습니다. 또한 이 제한은 슈퍼유저나 백그라운드 워커 프로세스에는 적용되지 않습니다.

## 예제

새 데이터베이스를 만들려면 다음과 같이 합니다.

```sql
CREATE DATABASE lusiadas;
```

기본 테이블스페이스가 `salesspace`이고 사용자 `salesapp`이 소유하는 데이터베이스 `sales`를 만들려면 다음과 같이 합니다.

```sql
CREATE DATABASE sales OWNER salesapp TABLESPACE salesspace;
```

다른 로캘로 데이터베이스 `music`을 만들려면 다음과 같이 합니다.

```sql
CREATE DATABASE music
    LOCALE 'sv_SE.utf8'
    TEMPLATE template0;
```

이 예제에서 지정한 로캘이 `template1`의 로캘과 다르면 `TEMPLATE template0` 절이 필요합니다. (다르지 않으면 로캘을 명시적으로 지정하는 것은 불필요합니다.)

다른 로캘과 다른 문자 집합 인코딩으로 데이터베이스 `music2`를 만들려면 다음과 같이 합니다.

```sql
CREATE DATABASE music2
    LOCALE 'sv_SE.iso885915'
    ENCODING LATIN9
    TEMPLATE template0;
```

지정한 로캘과 인코딩 설정은 일치해야 하며, 그렇지 않으면 오류가 보고됩니다.

로캘 이름은 운영 체제마다 다르므로 위의 명령이 모든 곳에서 같은 방식으로 동작하지는 않을 수 있다는 점에 유의하세요.

## 호환성

SQL 표준에는 `CREATE DATABASE` 문이 없습니다. 데이터베이스는 카탈로그와 동등하며, 카탈로그의 생성은 구현에서 정의합니다.

## 함께 보기

-   [ALTER DATABASE](sql-alterdatabase.md)
-   [DROP DATABASE](sql-dropdatabase.md)
