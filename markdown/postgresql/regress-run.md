<!-- 원문: https://www.postgresql.org/docs/19/regress-run.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 31.1. 테스트 실행 {#REGRESS-RUN}

회귀 테스트는 이미 설치되어 실행 중인 서버에 대해 실행하거나, 빌드 트리 안의 임시 설치를 사용하여 실행할 수 있습니다. 또한 테스트를 실행하는 "병렬" 모드와 "순차" 모드가 있습니다. 순차 방법은 각 테스트 스크립트를 단독으로 실행하고, 병렬 방법은 여러 서버 프로세스를 시작하여 테스트 그룹을 병렬로 실행합니다. 병렬 테스트는 프로세스 간 통신과 잠금이 올바르게 작동한다는 확신을 더해 줍니다. 테스트에 필요한 경우 일부 테스트는 "병렬" 모드에서도 순차적으로 실행될 수 있습니다.

## 31.1.1. 임시 설치에 대해 테스트 실행하기 {#REGRESS-RUN-TEMP-INST}

빌드 후 설치 전에 병렬 회귀 테스트를 실행하려면 최상위 디렉터리에서 다음을 입력합니다.

```text
make check
```

(또는 `src/test/regress`로 이동하여 그곳에서 명령을 실행할 수 있습니다.) 병렬로 실행되는 테스트에는 "+"가, 순차적으로 실행되는 테스트에는 "-"가 앞에 붙습니다. 마지막에 다음과 같은 내용이 표시되어야 합니다.

```bash

# All 213 tests passed.
```

그렇지 않으면 어떤 테스트가 실패했는지에 대한 메모가 표시됩니다. "실패"가 심각한 문제를 나타낸다고 가정하기 전에 아래의 [31.2절](regress-evaluation.md)을 참고하세요.

이 테스트 방법은 임시 서버를 실행하므로, root 사용자로 빌드했다면 작동하지 않습니다. 서버가 root로 시작되지 않기 때문입니다. root로 빌드하지 않거나, 설치를 완료한 후 테스트를 수행하는 것이 권장되는 절차입니다.

이전 PostgreSQL 설치가 이미 존재하는 위치에 설치하도록 PostgreSQL을 구성했고 새 버전을 설치하기 전에 `make check`를 수행하면, 새 프로그램이 이미 설치된 공유 라이브러리를 사용하려고 하여 테스트가 실패할 수 있습니다. (일반적인 증상은 정의되지 않은 심볼에 대한 불평입니다.) 이전 설치를 덮어쓰기 전에 테스트를 실행하려면 `configure --disable-rpath`로 빌드해야 합니다. 하지만 최종 설치에는 이 옵션을 사용하지 않는 것이 좋습니다.

병렬 회귀 테스트는 사용자 ID 아래에서 꽤 많은 프로세스를 시작합니다. 현재 최대 동시성은 병렬 테스트 스크립트 20개이며, 각 테스트 스크립트마다 서버 프로세스와 psql 프로세스가 있으므로 프로세스 40개를 의미합니다. 따라서 시스템이 사용자별 프로세스 수를 제한한다면 이 한도가 적어도 50개 정도인지 확인하세요. 그렇지 않으면 병렬 테스트에서 무작위로 보이는 실패가 발생할 수 있습니다. 한도를 높일 수 없다면 `MAX_CONNECTIONS` 매개변수를 설정하여 병렬 정도를 줄일 수 있습니다. 예를 들면 다음과 같습니다.

```text
make MAX_CONNECTIONS=10 check
```

이 명령은 동시에 10개 이하의 테스트를 실행합니다.

## 31.1.2. 기존 설치에 대해 테스트 실행하기 {#REGRESS-RUN-EXISTING-INST}

설치 후([17장](installation.md) 참고) 테스트를 실행하려면, [18장](runtime.md)에서 설명하는 대로 데이터 디렉터리를 초기화하고 서버를 시작한 다음 다음을 입력합니다.

```text
make installcheck
```

병렬 테스트를 하려면 다음을 입력합니다.

```text
make installcheck-parallel
```

`PGHOST`와 `PGPORT` 환경 변수로 달리 지정하지 않는 한, 테스트는 로컬 호스트와 기본 포트 번호의 서버에 접속하려고 합니다. 테스트는 `regression`이라는 데이터베이스에서 실행되며, 이 이름의 기존 데이터베이스는 삭제됩니다.

테스트는 역할, 테이블스페이스, 구독 같은 일부 클러스터 전체 객체도 일시적으로 생성합니다. 이 객체들의 이름은 `regress_`로 시작합니다. 이런 이름을 가진 실제 전역 객체가 있는 설치에서 `installcheck` 모드를 사용하지 않도록 주의하세요.

## 31.1.3. 특정 테스트 실행하기 {#REGRESS-SUBSET}

`make check-tests TESTS="boolean char"` 또는 `make installcheck-tests TESTS="boolean char"` 명령으로 회귀 테스트의 일부를 실행할 수 있습니다. 때때로 테스트는 다른 테스트가 생성한 객체에 의존하므로 예기치 않은 실패가 발생할 수 있다는 점에 유의하세요.

## 31.1.4. 추가 테스트 모음 {#REGRESS-ADDITIONAL}

`make check`와 `make installcheck` 명령은 PostgreSQL 서버의 내장 기능을 테스트하는 "핵심" 회귀 테스트만 실행합니다. 소스 배포판에는 많은 추가 테스트 모음이 들어 있으며, 대부분은 선택적 절차적 언어 같은 부가 기능과 관련이 있습니다.

핵심 테스트를 포함하여 빌드하도록 선택한 모듈에 적용할 수 있는 모든 테스트 모음을 실행하려면, 빌드 트리의 최상위에서 다음 명령 중 하나를 입력합니다.

```text
make check-world
make installcheck-world
```

이 명령들은 앞서 `make check`와 `make installcheck`에서 설명한 것과 마찬가지로, 각각 임시 서버나 이미 설치된 서버를 사용하여 테스트를 실행합니다. 다른 고려 사항도 앞서 각 방법에서 설명한 것과 같습니다. `make check-world`는 테스트하는 모듈마다 별도의 인스턴스(임시 데이터 디렉터리)를 만들므로, `make installcheck-world`보다 더 많은 시간과 디스크 공간이 필요하다는 점에 유의하세요.

CPU 코어가 여러 개이고 운영 체제 한도가 빡빡하지 않은 최신 머신에서는 병렬 처리로 속도를 상당히 높일 수 있습니다. 대부분의 PostgreSQL 개발자가 모든 테스트를 실행하는 데 실제로 사용하는 방법은 다음과 비슷합니다.

```text
make check-world -j8 >/dev/null
```

`-j` 한도는 사용할 수 있는 코어 수와 비슷하거나 조금 더 많게 합니다. 표준 출력을 버리면 성공만 확인하려고 할 때 관심 없는 잡다한 출력이 없어집니다. (실패한 경우 보통 stderr 메시지만으로도 어디를 더 자세히 살펴봐야 하는지 알아낼 수 있습니다.)

또는 빌드 트리의 적절한 하위 디렉터리에서 `make check`나 `make installcheck`를 입력하여 개별 테스트 모음을 실행할 수 있습니다. `make installcheck`는 핵심 서버뿐만 아니라 관련 모듈도 설치했다고 가정한다는 점을 기억하세요.

이 방법으로 호출할 수 있는 추가 테스트는 다음과 같습니다.

-   선택적 절차적 언어의 회귀 테스트. `src/pl` 아래에 있습니다.

-   `contrib` 아래에 있는 `contrib` 모듈의 회귀 테스트. 모든 `contrib` 모듈에 테스트가 있는 것은 아닙니다.

-   `src/interfaces/libpq/test`와 `src/interfaces/ecpg/test`에 있는 인터페이스 라이브러리의 회귀 테스트

-   `src/test/authentication`에 있는, 핵심에서 지원하는 인증 방법의 테스트. (추가 인증 관련 테스트는 아래를 참고하세요.)

-   `src/test/isolation`에 있는, 동시 세션의 동작을 집중적으로 시험하는 테스트

-   `src/test/recovery`에 있는 충돌 복구와 물리적 복제의 테스트

-   `src/test/subscription`에 있는 논리적 복제의 테스트

-   `src/bin` 아래에 있는 클라이언트 프로그램의 테스트

`installcheck` 모드를 사용할 때 이 테스트들은 `pl_regression`이나 `contrib_regression`처럼 이름에 `regression`이 포함된 테스트 데이터베이스를 생성하고 삭제합니다. 이런 이름을 가진 테스트용이 아닌 데이터베이스가 있는 설치에서 `installcheck` 모드를 사용하지 않도록 주의하세요.

이런 보조 테스트 모음 중 일부는 [31.4절](regress-tap.md)에서 설명하는 TAP 인프라를 사용합니다. TAP 기반 테스트는 PostgreSQL이 `--enable-tap-tests` 옵션으로 구성된 경우에만 실행됩니다. 개발에는 이 옵션을 권장하지만, 적절한 Perl 설치가 없으면 생략할 수 있습니다.

일부 테스트 모음은 다중 사용자 시스템에서 실행하기에 안전하지 않거나, 특별한 소프트웨어가 필요하거나, 리소스를 많이 사용하므로 기본적으로 실행되지 않습니다. `make` 변수나 환경 변수 `PG_TEST_EXTRA`를 공백으로 구분된 목록으로 설정하여 추가로 실행할 테스트 모음을 결정할 수 있습니다. 예를 들면 다음과 같습니다.

```text
make check-world PG_TEST_EXTRA='kerberos ldap ssl load_balance libpq_encryption'
```

현재 지원되는 값은 다음과 같습니다.

`kerberos`
:   `src/test/kerberos` 아래의 테스트 모음을 실행합니다. MIT Kerberos 설치가 필요하며 TCP/IP 수신 소켓을 엽니다.

`ldap`
:   `src/test/ldap` 아래의 테스트 모음을 실행합니다. OpenLDAP 설치가 필요하며 TCP/IP 수신 소켓을 엽니다.

`libpq_encryption`
:   테스트 `src/interfaces/libpq/t/005_negotiate_encryption.pl`을 실행합니다. TCP/IP 수신 소켓을 엽니다. `PG_TEST_EXTRA`에 `kerberos`도 포함되어 있으면 MIT Kerberos 설치가 필요한 추가 테스트가 활성화됩니다.

`load_balance`
:   테스트 `src/interfaces/libpq/t/004_load_balance_dns.pl`을 실행합니다. 시스템 `hosts` 파일을 편집해야 하며 TCP/IP 수신 소켓을 엽니다.

`oauth`
:   `src/test/modules/oauth_validator` 아래의 테스트 모음을 실행합니다. HTTPS를 실행하는 테스트 서버를 위해 TCP/IP 수신 소켓을 엽니다.

`regress_dump_restore`
:   회귀 데이터베이스를 `pg_dump`/ `pg_restore`로 순환시키는, `src/bin/pg_upgrade/t/002_pg_upgrade.pl`의 추가 테스트 모음을 실행합니다. 리소스를 많이 사용하므로 기본적으로 활성화되어 있지 않습니다.

`saslprep`
:   `src/test/modules/test_saslprep` 아래의 TAP 테스트 모음을 실행합니다. 리소스를 많이 사용하므로 기본적으로 활성화되어 있지 않습니다.

`sepgsql`
:   `contrib/sepgsql` 아래의 테스트 모음을 실행합니다. 특정한 방식으로 설정된 SELinux 환경이 필요합니다. [F.42.3절](https://www.postgresql.org/docs/19/sepgsql.html#SEPGSQL-REGRESSION)을 참고하세요.

`ssl`
:   `src/test/ssl` 아래의 테스트 모음을 실행합니다. TCP/IP 수신 소켓을 엽니다.

`wal_consistency_checking`
:   `src/test/recovery` 아래의 특정 테스트를 실행하는 동안 `wal_consistency_checking=all`을 사용합니다. 리소스를 많이 사용하므로 기본적으로 활성화되어 있지 않습니다.

`xid_wraparound`
:   `src/test/modules/xid_wraparound` 아래의 테스트 모음을 실행합니다. 리소스를 많이 사용하므로 기본적으로 활성화되어 있지 않습니다.

현재 빌드 구성에서 지원하지 않는 기능의 테스트는 `PG_TEST_EXTRA`에 언급되어 있더라도 실행되지 않습니다.

또한 `src/test/modules`에는 `make check-world`로는 실행되지만 `make installcheck-world`로는 실행되지 않는 테스트가 있습니다. 프로덕션용이 아닌 확장을 설치하거나 프로덕션 설치에 바람직하지 않다고 여겨지는 다른 부작용이 있기 때문입니다. 원한다면 이런 하위 디렉터리 중 하나에서 `make install`과 `make installcheck`를 사용할 수 있지만, 테스트용이 아닌 서버에서는 그렇게 하지 않는 것이 좋습니다.

## 31.1.5. 로캘과 인코딩 {#REGRESS-RUN-LOCALE}

기본적으로 임시 설치를 사용하는 테스트는 현재 환경에 정의된 로캘과 `initdb`가 결정하는 해당 데이터베이스 인코딩을 사용합니다. 적절한 환경 변수를 설정하여 여러 로캘을 테스트하는 것이 유용할 수 있습니다. 예를 들면 다음과 같습니다.

```text
make check LANG=C
make check LC_COLLATE=en_US.utf8 LC_CTYPE=fr_CA.utf8
```

구현상의 이유로 `LC_ALL` 설정은 이 목적으로 작동하지 않습니다. 다른 모든 로캘 관련 환경 변수는 작동합니다.

기존 설치에 대해 테스트할 때 로캘은 기존 데이터베이스 클러스터에 의해 결정되며 테스트 실행을 위해 따로 설정할 수 없습니다.

변수 `ENCODING`을 설정하여 데이터베이스 인코딩을 명시적으로 선택할 수도 있습니다. 예를 들면 다음과 같습니다.

```text
make check LANG=C ENCODING=EUC_JP
```

이 방법으로 데이터베이스 인코딩을 설정하는 것은 일반적으로 로캘이 C일 때만 의미가 있습니다. 그렇지 않으면 인코딩이 로캘에서 자동으로 선택되며, 로캘과 일치하지 않는 인코딩을 지정하면 오류가 발생합니다.

데이터베이스 인코딩은 임시 설치나 기존 설치에 대한 테스트 모두에 설정할 수 있지만, 후자의 경우 설치의 로캘과 호환되어야 합니다.

## 31.1.6. 경로 치환 {#REGRESS-RUN-PATH-SUBSTITUTION}

`pg_regress`가 구동하는 테스트 모음은 경로 치환에 다음 환경 변수를 사용할 수 있습니다.

`PG_ABS_SRCDIR`
:   소스 디렉터리의 절대 경로입니다.

`PG_ABS_BUILDDIR`
:   빌드 디렉터리의 절대 경로입니다.

`PG_DLSUFFIX`
:   동적으로 로드할 수 있는 모듈의 확장자 이름입니다(예: Linux의 `.so`).

`PG_LIBDIR`
:   동적 라이브러리의 절대 경로입니다.

이 변수들은 다음과 같이 테스트에서 메타 명령 `\getenv`로 설정해야 합니다.

```text
\getenv abs_builddir PG_ABS_BUILDDIR
\getenv abs_srcdir PG_ABS_SRCDIR
```

이는 `CREATE FUNCTION`이나 `LOAD` 명령에 정의된 경로처럼, 작동하려면 특정 경로가 필요한 함수와 객체 로드를 다룰 때 유용합니다.

## 31.1.7. 사용자 정의 서버 설정 {#REGRESS-RUN-CUSTOM-SETTINGS}

테스트 모음을 실행할 때 사용자 정의 서버 설정을 사용하는 방법은 여러 가지가 있습니다. 추가 로깅을 활성화하거나, 리소스 한도를 조정하거나, [debug_discard_caches](runtime-config-developer.md#GUC-DEBUG-DISCARD-CACHES) 같은 추가 런타임 검사를 활성화하는 데 유용할 수 있습니다. 하지만 임의의 설정에서 모든 테스트가 깨끗하게 통과할 것으로 기대할 수는 없다는 점에 유의하세요.

환경 변수 `PG_TEST_INITDB_EXTRA_OPTS`를 사용하여, 테스트 설정 중에 내부적으로 실행되는 여러 `initdb` 명령에 추가 옵션을 전달할 수 있습니다. 예를 들어 체크섬을 활성화하고 사용자 정의 WAL 세그먼트 크기와 `work_mem` 설정으로 테스트를 실행하려면 다음을 사용합니다.

```text
make check PG_TEST_INITDB_EXTRA_OPTS='-k --wal-segsize=4 -c work_mem=50MB'
```

핵심 회귀 테스트 모음과 `pg_regress`가 구동하는 다른 테스트의 경우, `PGOPTIONS` 환경 변수에 사용자 정의 런타임 서버 설정을 설정할 수도 있습니다(이를 허용하는 설정의 경우). 예를 들면 다음과 같습니다.

```text
make check PGOPTIONS="-c debug_parallel_query=regress -c work_mem=50MB"
```

(이는 libpq가 제공하는 기능을 활용합니다. 자세한 내용은 [options](https://www.postgresql.org/docs/19/libpq-connect.html#LIBPQ-CONNECT-OPTIONS)를 참고하세요.)

임시 설치에 대해 실행할 때는 미리 작성한 `postgresql.conf`를 제공하여 사용자 정의 설정을 설정할 수도 있습니다.

```text
echo 'log_checkpoints = on' > test_postgresql.conf
echo 'work_mem = 50MB' >> test_postgresql.conf
make check EXTRA_REGRESS_OPTS="--temp-config=test_postgresql.conf"
```

## 31.1.8. 추가 테스트 {#REGRESS-RUN-EXTRA-TESTS}

핵심 회귀 테스트 모음에는 플랫폼에 따라 달라지거나 실행하는 데 매우 오래 걸릴 수 있어 기본적으로 실행되지 않는 테스트 파일이 몇 개 있습니다. 변수 `EXTRA_TESTS`를 설정하여 이런 테스트 파일이나 다른 추가 테스트 파일을 실행할 수 있습니다. 예를 들어 `numeric_big` 테스트를 실행하려면 다음과 같이 합니다.

```text
make check EXTRA_TESTS=numeric_big
```
