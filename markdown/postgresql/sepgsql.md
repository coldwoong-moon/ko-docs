<!-- 원문: https://www.postgresql.org/docs/19/sepgsql.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.42. sepgsql: SELinux 기반, 레이블 기반 강제 접근 제어(MAC) 보안 모듈 {#SEPGSQL}

`sepgsql`은 SELinux 보안 정책을 바탕으로 레이블 기반 강제 접근 제어(MAC)를 지원하는 로드 가능한 모듈입니다.

!!! warning "Warning"

    현재 구현에는 상당한 제한이 있으며, 모든 동작에 대해 강제 접근 제어를 시행하지는 않습니다. [F.42.7절](#SEPGSQL-LIMITATIONS)을 참고하세요.

## F.42.1. 개요 {#SEPGSQL-OVERVIEW}

이 모듈은 SELinux와 통합되어 PostgreSQL이 보통 제공하는 것을 넘어서는 추가 보안 검사 계층을 제공합니다. SELinux의 관점에서 보면 이 모듈은 PostgreSQL이 사용자 공간 객체 관리자로 동작할 수 있게 합니다. DML 쿼리가 시작하는 각 테이블 접근이나 함수 접근은 시스템 보안 정책에 따라 검사됩니다. 이 검사는 PostgreSQL이 수행하는 일반적인 SQL 권한 검사에 추가되는 것입니다.

SELinux의 접근 제어 결정은 보안 레이블을 사용하여 이루어지며, 보안 레이블은 `system_u:object_r:sepgsql_table_t:s0`과 같은 문자열로 표현됩니다. 각 접근 제어 결정에는 두 개의 레이블이 관련됩니다. 하나는 동작을 수행하려는 주체의 레이블이고, 다른 하나는 작업이 수행될 객체의 레이블입니다. 이 레이블은 모든 종류의 객체에 적용할 수 있으므로, 데이터베이스 안에 저장된 객체에 대한 접근 제어 결정에도 파일과 같은 다른 유형의 객체에 사용되는 것과 같은 일반적인 기준을 적용할 수 있습니다(그리고 이 모듈을 사용하면 실제로 적용됩니다). 이 설계는 정보 자산이 저장되는 구체적인 방식과 관계없이 중앙 집중식 보안 정책으로 정보 자산을 보호할 수 있게 하기 위한 것입니다.

[`SECURITY LABEL`](sql-security-label.md) 문을 사용하면 데이터베이스 객체에 보안 레이블을 할당할 수 있습니다.

## F.42.2. 설치 {#SEPGSQL-INSTALLATION}

`sepgsql`은 SELinux가 활성화된 Linux 2.6.28 이상에서만 사용할 수 있습니다. 다른 플랫폼에서는 사용할 수 없습니다. 또한 libselinux 2.1.10 이상과 selinux-policy 3.9.13 이상이 필요합니다(다만 일부 배포판에서는 필요한 규칙을 이전 정책 버전으로 백포트할 수 있습니다).

`sestatus` 명령을 사용하면 SELinux의 상태를 확인할 수 있습니다. 일반적인 표시는 다음과 같습니다.

```bash
$ sestatus
SELinux status:                 enabled
SELinuxfs mount:                /selinux
Current mode:                   enforcing
Mode from config file:          enforcing
Policy version:                 24
Policy from config file:        targeted
```

SELinux가 비활성화되어 있거나 설치되어 있지 않으면 이 모듈을 설치하기 전에 먼저 그 제품을 설정해야 합니다.

이 모듈을 빌드하려면 ([make와 autoconf](install-make.md)를 사용할 때는) [`--with-selinux`](install-make.md#CONFIGURE-OPTION-WITH-SEPGSQL)를 지정하거나 ([meson](install-meson.md)을 사용할 때는) [`-Dselinux={ auto | enabled | disabled }`](install-meson.md#CONFIGURE-WITH-SEPGSQL-MESON)를 지정하세요. 빌드할 때 `libselinux-devel` RPM이 설치되어 있는지 확인하세요.

이 모듈을 사용하려면 `postgresql.conf`의 [shared_preload_libraries](runtime-config-client.md#GUC-SHARED-PRELOAD-LIBRARIES) 매개변수에 `sepgsql`을 포함해야 합니다. 다른 방식으로 로드하면 모듈이 올바르게 동작하지 않습니다. 모듈이 로드되면 각 데이터베이스에서 `sepgsql.sql`을 실행해야 합니다. 이렇게 하면 보안 레이블 관리에 필요한 함수가 설치되고 초기 보안 레이블이 할당됩니다.

다음은 `sepgsql` 함수와 보안 레이블이 설치된 새 데이터베이스 클러스터를 초기화하는 방법을 보여 주는 예제입니다. 표시된 경로는 설치 환경에 맞게 조정하세요.

```bash
$ export PGDATA=/path/to/data/directory
$ initdb
$ vi $PGDATA/postgresql.conf
  change
    #shared_preload_libraries = ''                # (change requires restart)
  to
    shared_preload_libraries = 'sepgsql'          # (change requires restart)
$ for DBNAME in template0 template1 postgres; do
    postgres --single -F -c exit_on_error=true $DBNAME \
      </usr/local/pgsql/share/contrib/sepgsql.sql >/dev/null
  done
```

사용 중인 libselinux와 selinux-policy의 특정 버전에 따라 다음 알림의 일부 또는 전부가 표시될 수 있다는 점에 유의하세요.

```text
/etc/selinux/targeted/contexts/sepgsql_contexts:  line 33 has invalid object type db_blobs
/etc/selinux/targeted/contexts/sepgsql_contexts:  line 36 has invalid object type db_language
/etc/selinux/targeted/contexts/sepgsql_contexts:  line 37 has invalid object type db_language
/etc/selinux/targeted/contexts/sepgsql_contexts:  line 38 has invalid object type db_language
/etc/selinux/targeted/contexts/sepgsql_contexts:  line 39 has invalid object type db_language
/etc/selinux/targeted/contexts/sepgsql_contexts:  line 40 has invalid object type db_language
```

이 메시지는 해가 없으므로 무시해야 합니다.

설치 과정이 오류 없이 완료되면 이제 서버를 정상적으로 시작할 수 있습니다.

## F.42.3. 회귀 테스트 {#SEPGSQL-REGRESSION}

`sepgsql` 테스트 스위트는 `PG_TEST_EXTRA`에 `sepgsql`이 들어 있으면 실행됩니다([31.1.4절](regress-run.md#REGRESS-ADDITIONAL) 참고). 이 방법은 PostgreSQL을 개발하는 동안에 적합합니다. 또는 데이터베이스 인스턴스가 `sepgsql`에 맞게 올바르게 설정되었는지 확인하는 테스트를 실행하는 방법도 있습니다.

SELinux의 특성상 `sepgsql`의 회귀 테스트를 실행하려면 몇 가지 추가 구성 단계가 필요하며, 그중 일부는 root로 수행해야 합니다.

수동 테스트는 구성된 PostgreSQL 빌드 트리의 `contrib/sepgsql` 디렉터리에서 실행해야 합니다. 빌드 트리가 필요하기는 하지만, 이 테스트는 설치된 서버를 대상으로 실행하도록 설계되었습니다. 즉, `make check`가 아니라 `make installcheck`에 해당합니다.

첫째, [F.42.2절](#SEPGSQL-INSTALLATION)의 지침에 따라 동작하는 데이터베이스에 `sepgsql`을 설정합니다. 현재 운영 체제 사용자가 비밀번호 인증 없이 슈퍼유저로 데이터베이스에 연결할 수 있어야 한다는 점에 유의하세요.

둘째, 회귀 테스트용 정책 패키지를 빌드하고 설치합니다. `sepgsql-regtest` 정책은 회귀 테스트 중에 허용할 규칙 집합을 제공하는 특수 목적의 정책 패키지입니다. 이는 정책 소스 파일 `sepgsql-regtest.te`에서 빌드해야 하며, SELinux가 제공하는 Makefile과 함께 `make`를 사용하여 빌드합니다. 시스템에서 적절한 Makefile을 찾아야 합니다. 아래에 표시된 경로는 예일 뿐입니다. (이 Makefile은 보통 `selinux-policy-devel` 또는 `selinux-policy` RPM이 제공합니다.) 빌드한 뒤에는 제공된 정책 패키지를 커널에 로드하는 `semodule` 명령을 사용하여 이 정책 패키지를 설치합니다. 패키지가 올바르게 설치되었으면 `semodule -l`에서 `sepgsql-regtest`가 사용 가능한 정책 패키지로 나열되어야 합니다.

```bash
$ cd .../contrib/sepgsql
$ make -f /usr/share/selinux/devel/Makefile
$ sudo semodule -u sepgsql-regtest.pp
$ sudo semodule -l | grep sepgsql
sepgsql-regtest 1.07
```

셋째, `sepgsql_regression_test_mode`를 켭니다. 보안상의 이유로 `sepgsql-regtest`의 규칙은 기본적으로 활성화되어 있지 않습니다. `sepgsql_regression_test_mode` 매개변수는 회귀 테스트를 시작하는 데 필요한 규칙을 활성화합니다. `setsebool` 명령을 사용하여 켤 수 있습니다.

```bash
$ sudo setsebool sepgsql_regression_test_mode on
$ getsebool sepgsql_regression_test_mode
sepgsql_regression_test_mode --> on
```

넷째, 셸이 `unconfined_t` 도메인에서 동작하고 있는지 확인합니다.

```bash
$ id -Z
unconfined_u:unconfined_r:unconfined_t:s0-s0:c0.c1023
```

필요한 경우 작업 도메인을 조정하는 방법에 관한 자세한 내용은 [F.42.8절](#SEPGSQL-RESOURCES)을 참고하세요.

마지막으로 회귀 테스트 스크립트를 실행합니다.

```bash
$ ./test_sepgsql
```

이 스크립트는 모든 구성 단계를 올바르게 수행했는지 확인을 시도한 다음 `sepgsql` 모듈의 회귀 테스트를 실행합니다.

테스트를 완료한 뒤에는 `sepgsql_regression_test_mode` 매개변수를 비활성화하는 것이 좋습니다.

```bash
$ sudo setsebool sepgsql_regression_test_mode off
```

`sepgsql-regtest` 정책을 완전히 제거하는 편이 나을 수도 있습니다.

```bash
$ sudo semodule -r sepgsql-regtest
```

## F.42.4. GUC 매개변수 {#SEPGSQL-PARAMETERS}

<a id="GUC-SEPGSQL-PERMISSIVE"></a>`sepgsql.permissive` (`boolean`)
:   이 매개변수는 시스템 설정과 관계없이 `sepgsql`이 허용(permissive) 모드로 동작할 수 있게 합니다. 기본값은 off입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

    이 매개변수가 켜져 있으면 SELinux가 전반적으로 강제(enforcing) 모드로 동작하고 있더라도 `sepgsql`은 허용 모드로 동작합니다. 이 매개변수는 주로 테스트 목적으로 유용합니다.

<a id="GUC-SEPGSQL-DEBUG-AUDIT"></a>`sepgsql.debug_audit` (`boolean`)
:   이 매개변수는 시스템 정책 설정과 관계없이 감사 메시지를 출력할 수 있게 합니다. 기본값은 off이며, 이는 메시지가 시스템 설정에 따라 출력된다는 뜻입니다.

    SELinux의 보안 정책에는 특정 접근을 로그에 기록할지 제어하는 규칙도 있습니다. 기본적으로 접근 위반은 로그에 기록되지만 허용된 접근은 기록되지 않습니다.

    이 매개변수는 시스템 정책과 관계없이 가능한 모든 로그 기록을 강제로 켭니다.

## F.42.5. 기능 {#SEPGSQL-FEATURES}

### F.42.5.1. 제어되는 객체 클래스 {#SEPGSQL-FEATURES-CONTROLLED-OBJ-CLASSES}

SELinux의 보안 모델은 모든 접근 제어 규칙을 주체 엔터티(일반적으로 데이터베이스의 클라이언트)와 객체 엔터티(데이터베이스 객체 등) 사이의 관계로 기술하며, 각 엔터티는 보안 레이블로 식별됩니다. 레이블이 없는 객체에 접근하려고 하면 그 객체는 `unlabeled_t` 레이블이 할당된 것처럼 취급됩니다.

현재 `sepgsql`은 스키마, 테이블, 열, 시퀀스, 뷰, 함수에 보안 레이블을 할당할 수 있게 합니다. `sepgsql`을 사용하는 중에는 지원되는 데이터베이스 객체가 생성될 때 보안 레이블이 자동으로 할당됩니다. 이 레이블을 기본 보안 레이블이라고 하며, 생성자의 레이블, 새 객체의 부모 객체에 할당된 레이블, 그리고 선택적으로 구성된 객체의 이름을 입력으로 받는 시스템 보안 정책에 따라 결정됩니다.

새 데이터베이스 객체는 기본적으로 부모 객체의 보안 레이블을 상속합니다. 다만 보안 정책에 유형 전환 규칙(type-transition rule)이라는 특별한 규칙이 있으면 다른 레이블이 적용될 수 있습니다. 스키마의 부모 객체는 현재 데이터베이스이고, 테이블, 시퀀스, 뷰, 함수의 부모 객체는 그것이 들어 있는 스키마이며, 열의 부모 객체는 그것이 들어 있는 테이블입니다.

### F.42.5.2. DML 권한 {#SEPGSQL-FEATURES-DML-PERMISSIONS}

테이블의 경우 문의 종류에 따라 참조되는 모든 대상 테이블에 대해 `db_table:select`, `db_table:insert`, `db_table:update`, `db_table:delete`를 검사합니다. 또한 `UPDATE` 등의 데이터 소스로서 `WHERE`나 `RETURNING` 절에서 참조되는 열이 들어 있는 모든 테이블에 대해서도 `db_table:select`를 검사합니다.

참조되는 각 열에 대해 열 수준 권한도 검사합니다. `db_column:select`는 `SELECT`를 사용하여 읽는 열뿐만 아니라 다른 DML 문에서 참조되는 열에 대해서도 검사합니다. `UPDATE`나 `INSERT`로 수정되는 열에 대해서는 `db_column:update`나 `db_column:insert`도 검사합니다.

예를 들어 다음을 생각해 보세요.

```text
UPDATE t1 SET x = 2, y = func1(y) WHERE z = 100;
```

여기서 `t1.x`는 업데이트되므로 `db_column:update`를 검사하고, `t1.y`는 업데이트되면서 참조도 되므로 `db_column:{select update}`를 검사하며, `t1.z`는 참조만 되므로 `db_column:select`를 검사합니다. 테이블 수준에서는 `db_table:{select update}`도 검사합니다.

시퀀스의 경우 `SELECT`를 사용하여 시퀀스 객체를 참조할 때 `db_sequence:get_value`를 검사합니다. 하지만 현재 `lastval()`과 같은 해당 함수의 실행에 대한 권한은 검사하지 않는다는 점에 유의하세요.

뷰의 경우 `db_view:expand`를 검사한 다음, 뷰에서 확장되는 객체에 대해 필요한 다른 권한을 개별적으로 검사합니다.

함수의 경우 사용자가 쿼리의 일부로 또는 fast-path 호출을 사용하여 함수를 실행하려고 할 때 `db_procedure:{execute}`를 검사합니다. 이 함수가 신뢰된 프로시저이면, 신뢰된 프로시저의 진입점 역할을 할 수 있는지 확인하기 위해 `db_procedure:{entrypoint}` 권한도 검사합니다.

스키마 객체에 접근하려면 그 객체가 들어 있는 스키마에 대한 `db_schema:search` 권한이 필요합니다. 스키마로 한정하지 않고 객체를 참조하면 이 권한이 없는 스키마는 검색하지 않습니다(사용자가 그 스키마에 대한 `USAGE` 권한이 없는 경우와 마찬가지입니다). 명시적으로 스키마를 한정했는데 사용자에게 지정한 스키마에 대한 필요한 권한이 없으면 오류가 발생합니다.

클라이언트는 참조되는 모든 테이블과 열에 접근할 수 있어야 합니다. 이는 확장된 뷰에서 비롯된 것이라도 마찬가지이며, 테이블 내용을 참조하는 방식과 관계없이 일관된 접근 제어 규칙을 적용하기 위한 것입니다.

기본 데이터베이스 권한 시스템은 데이터베이스 슈퍼유저가 DML 명령을 사용하여 시스템 카탈로그를 수정하고, TOAST 테이블을 참조하거나 수정할 수 있게 합니다. `sepgsql`이 활성화되어 있으면 이러한 작업은 금지됩니다.

### F.42.5.3. DDL 권한 {#SEPGSQL-FEATURES-DDL-PERMISSIONS}

SELinux는 각 객체 유형에 대해 생성, 변경, 삭제, 보안 레이블 재지정과 같은 일반적인 작업을 제어하는 여러 권한을 정의합니다. 또한 몇몇 객체 유형에는 특정 스키마 안에서 이름 항목을 추가하거나 삭제하는 것과 같은 고유한 작업을 제어하는 특별한 권한이 있습니다.

새 데이터베이스 객체를 생성하려면 `create` 권한이 필요합니다. SELinux는 클라이언트의 보안 레이블과 새 객체에 대해 제안된 보안 레이블을 바탕으로 이 권한을 부여하거나 거부합니다. 경우에 따라 다음과 같은 추가 권한이 필요합니다.

-   [`CREATE DATABASE`](sql-createdatabase.md)에는 추가로 소스 데이터베이스 또는 템플릿 데이터베이스에 대한 `getattr` 권한이 필요합니다.

-   스키마 객체를 생성하려면 추가로 부모 스키마에 대한 `add_name` 권한이 필요합니다.

-   테이블을 생성하려면 각 테이블 열이 별도의 최상위 객체인 것처럼, 추가로 개별 테이블 열을 각각 생성할 권한이 필요합니다.

-   `LEAKPROOF`로 표시된 함수를 생성하려면 추가로 `install` 권한이 필요합니다. (기존 함수에 `LEAKPROOF`를 설정할 때도 이 권한을 검사합니다.)

`DROP` 명령을 실행하면 제거되는 객체에 대해 `drop`을 검사합니다. `CASCADE`를 통해 간접적으로 삭제되는 객체에 대해서도 권한을 검사합니다. 특정 스키마에 들어 있는 객체(테이블, 뷰, 시퀀스, 프로시저)를 삭제하려면 추가로 스키마에 대한 `remove_name`이 필요합니다.

`ALTER` 명령을 실행하면 각 객체 유형에 대해 수정되는 객체의 `setattr`을 검사합니다. 다만 테이블의 인덱스나 트리거와 같은 부수적인 객체는 예외로, 대신 부모 객체에 대한 권한을 검사합니다. 경우에 따라 다음과 같은 추가 권한이 필요합니다.

-   객체를 새 스키마로 옮기려면 추가로 이전 스키마에 대한 `remove_name` 권한과 새 스키마에 대한 `add_name` 권한이 필요합니다.

-   함수에 `LEAKPROOF` 어트리뷰트를 설정하려면 `install` 권한이 필요합니다.

-   객체에 [`SECURITY LABEL`](sql-security-label.md)을 사용하려면 추가로 이전 보안 레이블을 가진 객체에 대한 `relabelfrom` 권한과 새 보안 레이블을 가진 객체에 대한 `relabelto` 권한이 필요합니다. (여러 레이블 제공자가 설치되어 있고 사용자가 SELinux에서 관리하지 않는 보안 레이블을 설정하려는 경우에는 여기서 `setattr`만 검사해야 합니다. 현재는 구현상의 제한 때문에 그렇게 하지 않습니다.)

### F.42.5.4. 신뢰된 프로시저 {#SEPGSQL-FEATURES-TRUSTED-PROCEDURES}

신뢰된 프로시저는 보안 정의자(security definer) 함수나 setuid 명령과 비슷합니다. SELinux는 신뢰된 코드가 클라이언트의 보안 레이블과 다른 보안 레이블을 사용하여 실행될 수 있게 하는 기능을 제공하며, 이는 일반적으로 민감한 데이터에 대한 고도로 통제된 접근을 제공하기 위한 것입니다(예를 들어 행을 생략하거나 저장된 값의 정밀도를 낮출 수 있습니다). 함수가 신뢰된 프로시저로 동작하는지는 그 함수의 보안 레이블과 운영 체제의 보안 정책에 의해 제어됩니다. 예를 들면 다음과 같습니다.

```text
postgres=# CREATE TABLE customer (
               cid     int primary key,
               cname   text,
               credit  text
           );
CREATE TABLE
postgres=# SECURITY LABEL ON COLUMN customer.credit
               IS 'system_u:object_r:sepgsql_secret_table_t:s0';
SECURITY LABEL
postgres=# CREATE FUNCTION show_credit(int) RETURNS text
             AS 'SELECT regexp_replace(credit, ''-[0-9]+$'', ''-xxxx'', ''g'')
                        FROM customer WHERE cid = $1'
           LANGUAGE sql;
CREATE FUNCTION
postgres=# SECURITY LABEL ON FUNCTION show_credit(int)
               IS 'system_u:object_r:sepgsql_trusted_proc_exec_t:s0';
SECURITY LABEL
```

위의 작업은 관리 사용자가 수행해야 합니다.

```text
postgres=# SELECT * FROM customer;
ERROR:  SELinux: security policy violation
postgres=# SELECT cid, cname, show_credit(cid) FROM customer;
 cid | cname  |     show_credit
-----+--------+---------------------
   1 | taro   | 1111-2222-3333-xxxx
   2 | hanako | 5555-6666-7777-xxxx
(2 rows)
```

이 경우 일반 사용자는 `customer.credit`을 직접 참조할 수 없지만, 신뢰된 프로시저 `show_credit`을 사용하면 일부 숫자를 가린 고객의 신용 카드 번호를 출력할 수 있습니다.

### F.42.5.5. 동적 도메인 전환 {#SEPGSQL-FEATURES-DYNAMIC-DOMAIN-TRANSITIONS}

보안 정책이 허용하는 경우 SELinux의 동적 도메인 전환 기능을 사용하여 클라이언트 프로세스의 보안 레이블인 클라이언트 도메인을 새 컨텍스트로 전환할 수 있습니다. 클라이언트 도메인에는 `setcurrent` 권한과, 이전 도메인에서 새 도메인으로의 `dyntransition` 권한이 필요합니다.

동적 도메인 전환은 신중하게 고려해야 합니다. (신뢰된 프로시저의 경우처럼) 시스템이 정한 대로가 아니라 사용자가 원하는 대로 자신의 레이블을, 따라서 자신의 권한을 전환할 수 있게 하기 때문입니다. 그러므로 `dyntransition` 권한은 원래보다 권한 집합이 더 작은 도메인으로 전환하는 데 사용할 때만 안전한 것으로 간주됩니다. 예를 들면 다음과 같습니다.

```text
regression=# SELECT sepgsql_getcon();
                    sepgsql_getcon
-------------------------------------------------------
 unconfined_u:unconfined_r:unconfined_t:s0-s0:c0.c1023
(1 row)

regression=# SELECT sepgsql_setcon('unconfined_u:unconfined_r:unconfined_t:s0-s0:c1.c4');
 sepgsql_setcon
----------------
 t
(1 row)

regression=# SELECT sepgsql_setcon('unconfined_u:unconfined_r:unconfined_t:s0-s0:c1.c1023');
ERROR:  SELinux: security policy violation
```

위의 예제에서는 더 큰 MCS 범위 `c1.c1023`에서 더 작은 범위 `c1.c4`로 전환하는 것은 허용되었지만, 다시 되돌리는 것은 거부되었습니다.

동적 도메인 전환과 신뢰된 프로시저를 조합하면 연결 풀링 소프트웨어의 일반적인 프로세스 수명 주기에 맞는 흥미로운 사용 사례가 가능해집니다. 연결 풀링 소프트웨어가 대부분의 SQL 명령을 실행하도록 허용되지 않더라도, 신뢰된 프로시저 안에서 `sepgsql_setcon()` 함수를 사용하여 클라이언트의 보안 레이블을 전환하도록 허용할 수 있습니다. 이때 그 프로시저는 클라이언트 레이블을 전환하는 요청을 승인하기 위해 어떤 자격 증명을 받아야 합니다. 그 후 이 세션은 연결 풀러가 아니라 대상 사용자의 권한을 갖게 됩니다. 연결 풀러는 나중에 `NULL` 인수로 `sepgsql_setcon()`을 다시 사용하여 보안 레이블 변경을 되돌릴 수 있으며, 이 역시 적절한 권한 검사를 갖춘 신뢰된 프로시저 안에서 호출합니다. 여기서 요점은 신뢰된 프로시저만이 실제로 유효 보안 레이블을 변경할 권한을 가지며, 적절한 자격 증명이 주어졌을 때만 변경한다는 것입니다. 물론 안전하게 운영하려면 자격 증명 저장소(테이블, 프로시저 정의 또는 그 밖의 무엇이든)를 무단 접근으로부터 보호해야 합니다.

### F.42.5.6. 기타 {#SEPGSQL-FEATURES-MISC}

로드되는 모듈은 무엇이든 보안 정책 시행을 쉽게 우회할 수 있으므로, [`LOAD`](sql-load.md) 명령은 전면적으로 거부합니다.

## F.42.6. Sepgsql 함수 {#SEPGSQL-FUNCTIONS}

[표 F.33](#SEPGSQL-FUNCTIONS-TABLE)은 사용 가능한 함수를 보여 줍니다.

<a id="SEPGSQL-FUNCTIONS-TABLE"></a>**표 F.33. Sepgsql 함수**

| 함수<br>설명 |
| --- |
| `sepgsql_getcon ()` → `text`<br>클라이언트 도메인, 즉 클라이언트의 현재 보안 레이블을 반환합니다. |
| `sepgsql_setcon ( text )` → `boolean`<br>보안 정책이 허용하면 현재 세션의 클라이언트 도메인을 새 도메인으로 전환합니다. 클라이언트의 원래 도메인으로 전환하라는 요청으로 `NULL` 입력도 받습니다. |
| `sepgsql_mcstrans_in ( text )` → `text`<br>mcstrans 데몬이 실행 중이면 주어진 한정된 MLS/MCS 범위를 원시 형식으로 변환합니다. |
| `sepgsql_mcstrans_out ( text )` → `text`<br>mcstrans 데몬이 실행 중이면 주어진 원시 MLS/MCS 범위를 한정된 형식으로 변환합니다. |
| `sepgsql_restorecon ( text )` → `boolean`<br>현재 데이터베이스 안의 모든 객체에 대한 초기 보안 레이블을 설정합니다. 인수는 `NULL`이거나, 시스템 기본값 대신 사용할 specfile의 이름일 수 있습니다. |

## F.42.7. 한계 {#SEPGSQL-LIMITATIONS}

데이터 정의 언어(DDL) 권한
:   구현상의 제한 때문에 일부 DDL 작업은 권한을 검사하지 않습니다.

데이터 제어 언어(DCL) 권한
:   구현상의 제한 때문에 DCL 작업은 권한을 검사하지 않습니다.

행 수준 접근 제어
:   PostgreSQL은 행 수준 접근을 지원하지만 `sepgsql`은 지원하지 않습니다.

은닉 채널
:   `sepgsql`은 사용자가 특정 객체를 참조하도록 허용되지 않더라도 그 객체의 존재를 숨기려고 하지 않습니다. 예를 들어 객체의 내용을 얻을 수 없더라도 기본 키 충돌, 외래 키 위반 등의 결과로 보이지 않는 객체의 존재를 추론할 수 있습니다. 일급 비밀 테이블의 존재는 숨길 수 없으며, 그 내용을 감추기를 바랄 뿐입니다.

## F.42.8. 외부 자료 {#SEPGSQL-RESOURCES}

[SE-PostgreSQL 소개](https://wiki.postgresql.org/wiki/SEPostgreSQL_Introduction)
:   이 위키 페이지는 간략한 개요, 보안 설계, 아키텍처, 관리, 예정된 기능을 제공합니다.

[SELinux 사용자 및 관리자 가이드](https://access.redhat.com/documentation/en-us/red_hat_enterprise_linux/7/html/selinux_users_and_administrators_guide/index)
:   이 문서는 시스템에서 SELinux를 관리하기 위한 폭넓은 지식을 제공합니다. 주로 Red Hat 운영 체제에 초점을 맞추지만 이에 국한되지는 않습니다.

[Fedora SELinux FAQ](https://fedoraproject.org/wiki/SELinux_FAQ)
:   이 문서는 SELinux에 관해 자주 묻는 질문에 답합니다. 주로 Fedora에 초점을 맞추지만 Fedora에 국한되지는 않습니다.

## F.42.9. 저자 {#SEPGSQL-AUTHOR}

KaiGai Kohei [kaigai@ak.jp.nec.com](mailto:kaigai@ak.jp.nec.com)
