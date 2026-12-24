<!-- 원문: https://www.postgresql.org/docs/19/xplang-install.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 40.1. 절차적 언어 설치하기 {#XPLANG-INSTALL}

절차적 언어는 사용할 각 데이터베이스에 "설치"해야 합니다. 하지만 데이터베이스 `template1`에 설치된 절차적 언어는 `template1`의 항목이 `CREATE DATABASE`에 의해 복사되므로, 이후에 생성되는 모든 데이터베이스에서 자동으로 사용할 수 있습니다. 따라서 데이터베이스 관리자는 어떤 데이터베이스에서 어떤 언어를 사용할 수 있는지 결정할 수 있으며, 원한다면 일부 언어를 기본적으로 사용할 수 있게 할 수 있습니다.

표준 배포판과 함께 제공되는 언어의 경우, `CREATE EXTENSION language_name`을 실행하기만 하면 현재 데이터베이스에 언어를 설치할 수 있습니다. 아래에서 설명하는 수동 절차는 확장으로 패키징되지 않은 언어를 설치할 때만 권장합니다.

**절차적 언어 수동 설치**

절차적 언어는 다섯 단계로 데이터베이스에 설치되며, 이는 데이터베이스 슈퍼유저가 수행해야 합니다. 대부분의 경우 필요한 SQL 명령을 "확장"의 설치 스크립트로 패키징하여 `CREATE EXTENSION`으로 실행할 수 있게 해야 합니다.

1.  <a id="XPLANG-INSTALL-CR1"></a>언어 핸들러의 공유 객체를 컴파일하여 적절한 라이브러리 디렉터리에 설치해야 합니다. 이는 일반적인 사용자 정의 C 함수가 있는 모듈을 빌드하고 설치하는 것과 같은 방식으로 이루어집니다. [36.10.5절](xfunc-c.md#DFUNC)을 참고하세요. 언어 핸들러는 실제 프로그래밍 언어 엔진을 제공하는 외부 라이브러리에 의존하는 경우가 많습니다. 그렇다면 그것도 설치해야 합니다.

2.  <a id="XPLANG-INSTALL-CR2"></a>핸들러는 다음 명령으로 선언해야 합니다.

    ```text
    CREATE FUNCTION handler_function_name()
        RETURNS language_handler
        AS 'path-to-shared-object'
        LANGUAGE C;
    ```

    특수한 반환 타입 `language_handler`는 이 함수가 정의된 SQL 데이터 타입 중 하나를 반환하지 않으며 SQL 문에서 직접 사용할 수 없음을 데이터베이스 시스템에 알려 줍니다.

3.  <a id="XPLANG-INSTALL-CR3"></a>선택적으로 언어 핸들러는 이 언어로 작성된 익명 코드 블록([`DO`](sql-do.md) 명령)을 실행하는 "인라인" 핸들러 함수를 제공할 수 있습니다. 언어가 인라인 핸들러 함수를 제공하면 다음과 같은 명령으로 선언하세요.

    ```text
    CREATE FUNCTION inline_function_name(internal)
        RETURNS void
        AS 'path-to-shared-object'
        LANGUAGE C;
    ```

4.  <a id="XPLANG-INSTALL-CR4"></a>선택적으로 언어 핸들러는 함수 정의를 실제로 실행하지 않고 정확성을 검사하는 "검증기" 함수를 제공할 수 있습니다. 검증기 함수가 존재하면 `CREATE FUNCTION`이 호출합니다. 언어가 검증기 함수를 제공하면 다음과 같은 명령으로 선언하세요.

    ```text
    CREATE FUNCTION validator_function_name(oid)
        RETURNS void
        AS 'path-to-shared-object'
        LANGUAGE C STRICT;
    ```

5.  <a id="XPLANG-INSTALL-CR5"></a>마지막으로 PL은 다음 명령으로 선언해야 합니다.

    ```text
    CREATE [TRUSTED] LANGUAGE language_name
        HANDLER handler_function_name
        [INLINE inline_function_name]
        [VALIDATOR validator_function_name] ;
    ```

    선택적 키워드 `TRUSTED`는 사용자가 달리 가지지 못할 데이터에 대한 접근을 그 언어가 부여하지 않음을 지정합니다. 신뢰할 수 있는 언어는 일반 데이터베이스 사용자(슈퍼유저 권한이 없는 사용자)를 위해 설계되었으며, 그들이 함수와 프로시저를 안전하게 생성할 수 있게 해 줍니다. PL 함수는 데이터베이스 서버 안에서 실행되므로, `TRUSTED` 플래그는 데이터베이스 서버 내부나 파일 시스템에 대한 접근을 허용하지 않는 언어에만 지정해야 합니다. PL/pgSQL, PL/Tcl, PL/Perl 언어는 신뢰할 수 있는 것으로 간주됩니다. PL/TclU, PL/PerlU, PL/PythonU 언어는 무제한 기능을 제공하도록 설계되었으므로 신뢰할 수 있는 것으로 표시해서는 *안 됩니다*.

[예제 40.1](#XPLANG-INSTALL-EXAMPLE)은 PL/Perl 언어에서 수동 설치 절차가 어떻게 동작하는지 보여 줍니다.

<a id="XPLANG-INSTALL-EXAMPLE"></a>**예제 40.1. PL/Perl 수동 설치**

다음 명령은 PL/Perl 언어의 호출 핸들러 함수에 대한 공유 객체를 어디에서 찾을지 데이터베이스 서버에 알려 줍니다.

```sql
CREATE FUNCTION plperl_call_handler() RETURNS language_handler AS
    '$libdir/plperl' LANGUAGE C;
```

PL/Perl에는 인라인 핸들러 함수와 검증기 함수가 있으므로 이들도 선언합니다.

```sql
CREATE FUNCTION plperl_inline_handler(internal) RETURNS void AS
    '$libdir/plperl' LANGUAGE C STRICT;

CREATE FUNCTION plperl_validator(oid) RETURNS void AS
    '$libdir/plperl' LANGUAGE C STRICT;
```

그런 다음 이 명령을 실행합니다.

```sql
CREATE TRUSTED LANGUAGE plperl
    HANDLER plperl_call_handler
    INLINE plperl_inline_handler
    VALIDATOR plperl_validator;
```

이는 언어 어트리뷰트가 `plperl`인 함수와 프로시저에 대해 앞에서 선언한 함수들을 호출하도록 정의합니다.

기본 PostgreSQL 설치에서는 PL/pgSQL 언어의 핸들러가 빌드되어 "라이브러리" 디렉터리에 설치됩니다. 게다가 PL/pgSQL 언어 자체가 모든 데이터베이스에 설치됩니다. Tcl 지원을 구성하면 PL/Tcl과 PL/TclU의 핸들러가 빌드되어 라이브러리 디렉터리에 설치되지만, 언어 자체는 기본적으로 어떤 데이터베이스에도 설치되지 않습니다. 마찬가지로 Perl 지원을 구성하면 PL/Perl과 PL/PerlU 핸들러가 빌드되어 설치되고, Python 지원을 구성하면 PL/PythonU 핸들러가 설치되지만, 이 언어들은 기본적으로 설치되지 않습니다.
