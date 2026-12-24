<!-- 원문: https://www.postgresql.org/docs/19/plpgsql-errors-and-messages.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 41.9. 오류와 메시지 {#PLPGSQL-ERRORS-AND-MESSAGES}

## 41.9.1. 오류와 메시지 보고 {#PLPGSQL-STATEMENTS-RAISE}

메시지를 보고하고 오류를 발생시키려면 `RAISE` 문을 사용하세요.

```text
RAISE [ level ] 'format' [, expression [, ... ]] [ USING option { = | := } expression [, ... ] ];
RAISE [ level ] condition_name [ USING option { = | := } expression [, ... ] ];
RAISE [ level ] SQLSTATE 'sqlstate' [ USING option { = | := } expression [, ... ] ];
RAISE [ level ] USING option { = | := } expression [, ... ];
RAISE ;
```

`level` 옵션은 오류의 심각도를 지정합니다. 허용되는 수준은 `DEBUG`, `LOG`, `INFO`, `NOTICE`, `WARNING`, `EXCEPTION`이며, `EXCEPTION`이 기본값입니다. `EXCEPTION`은 오류를 발생시키고(보통 현재 트랜잭션을 중단합니다), 다른 수준은 서로 다른 우선순위 수준의 메시지를 생성하기만 합니다. 특정 우선순위의 메시지를 클라이언트에 보고할지, 서버 로그에 기록할지, 아니면 둘 다 할지는 [log_min_messages](runtime-config-logging.md#GUC-LOG-MIN-MESSAGES)와 [client_min_messages](runtime-config-client.md#GUC-CLIENT-MIN-MESSAGES) 구성 변수로 제어합니다. 자세한 정보는 [19장](runtime-config.md)을 참고하세요.

첫 번째 구문 변형에서는 `level`이 있으면 그 뒤에 `format` 문자열(표현식이 아니라 단순한 문자열 리터럴이어야 함)을 씁니다. 형식 문자열은 보고할 오류 메시지 텍스트를 지정합니다. 형식 문자열 뒤에는 메시지에 삽입할 선택적인 인수 표현식을 붙일 수 있습니다. 형식 문자열 안에서 `%`는 다음 선택적 인수 값의 문자열 표현으로 바뀝니다. 리터럴 `%`를 내보내려면 `%%`를 쓰세요. 인수의 개수는 형식 문자열에 있는 `%` 자리 표시자의 개수와 일치해야 하며, 그러지 않으면 함수를 컴파일하는 동안 오류가 발생합니다.

이 예제에서는 `v_job_id`의 값이 문자열의 `%`를 대체합니다.

```text
RAISE NOTICE 'Calling cs_create_job(%)', v_job_id;
```

두 번째와 세 번째 구문 변형에서 `condition_name`과 `sqlstate`는 각각 오류 조건 이름과 5문자 SQLSTATE 코드를 지정합니다. 유효한 오류 조건 이름과 미리 정의된 SQLSTATE 코드는 [부록 A](https://www.postgresql.org/docs/19/errcodes-appendix.html)를 참고하세요.

다음은 `condition_name`과 `sqlstate`를 사용하는 예제입니다.

```text
RAISE division_by_zero;
RAISE WARNING SQLSTATE '22012';
```

이러한 모든 구문 변형에서, `USING` 뒤에 `option` = `expression` 항목을 써서 오류 보고에 추가 정보를 첨부할 수 있습니다. 각 `expression`은 문자열 값을 갖는 모든 표현식일 수 있습니다. 허용되는 `option` 키워드는 다음과 같습니다.

<a id="RAISE-USING-OPTION-MESSAGE"></a>`MESSAGE`
:   오류 메시지 텍스트를 설정합니다. 첫 번째 구문 변형에서는 메시지가 이미 제공되므로 이 옵션을 사용할 수 없습니다.

<a id="RAISE-USING-OPTION-DETAIL"></a>`DETAIL`
:   오류 상세 메시지를 제공합니다.

<a id="RAISE-USING-OPTION-HINT"></a>`HINT`
:   힌트 메시지를 제공합니다.

<a id="RAISE-USING-OPTION-ERRCODE"></a>`ERRCODE`
:   보고할 오류 코드(SQLSTATE)를 [부록 A](https://www.postgresql.org/docs/19/errcodes-appendix.html)에 나와 있는 조건 이름으로, 또는 5문자 SQLSTATE 코드로 직접 지정합니다. 두 번째나 세 번째 구문 변형에서는 오류 코드가 이미 제공되므로 이 옵션을 사용할 수 없습니다.

<a id="RAISE-USING-OPTION-COLUMN"></a>`COLUMN`
`CONSTRAINT`
`DATATYPE`
`TABLE`
`SCHEMA`
:   관련 객체의 이름을 제공합니다.

다음 예제는 주어진 오류 메시지와 힌트로 트랜잭션을 중단합니다.

```text
RAISE EXCEPTION 'Nonexistent ID --> %', user_id
      USING HINT = 'Please check your user ID';
```

다음 두 예제는 SQLSTATE를 설정하는 동등한 방법을 보여 줍니다.

```text
RAISE 'Duplicate user ID: %', user_id USING ERRCODE = 'unique_violation';
RAISE 'Duplicate user ID: %', user_id USING ERRCODE = '23505';
```

같은 결과를 내는 또 다른 방법은 다음과 같습니다.

```text
RAISE unique_violation USING MESSAGE = 'Duplicate user ID: ' || user_id;
```

네 번째 구문 변형에 나와 있는 것처럼, `RAISE USING`이나 `RAISE level USING`을 쓰고 다른 모든 것을 `USING` 목록에 넣을 수도 있습니다.

`RAISE`의 마지막 변형에는 매개변수가 전혀 없습니다. 이 형태는 `BEGIN` 블록의 `EXCEPTION` 절 안에서만 사용할 수 있으며, 현재 처리 중인 오류를 다시 발생시킵니다.

!!! note "Note"

    PostgreSQL 9.1 이전에는 매개변수가 없는 `RAISE`가 활성 예외 처리기가 들어 있는 블록에서 오류를 다시 발생시키는 것으로 해석되었습니다. 따라서 그 처리기 안에 중첩된 `EXCEPTION` 절은 `RAISE`가 중첩된 `EXCEPTION` 절의 블록 안에 있더라도 오류를 포착할 수 없었습니다. 이는 예상 밖의 동작일 뿐 아니라 Oracle의 PL/SQL과도 호환되지 않는 것으로 판단되었습니다.

`RAISE EXCEPTION` 명령에 조건 이름이나 SQLSTATE를 지정하지 않으면 기본적으로 `raise_exception`(`P0001`)을 사용합니다. 메시지 텍스트를 지정하지 않으면 기본적으로 조건 이름이나 SQLSTATE를 메시지 텍스트로 사용합니다.

!!! note "Note"

    SQLSTATE 코드로 오류 코드를 지정할 때는 미리 정의된 오류 코드로 제한되지 않으며, `00000`을 제외하고 다섯 개의 숫자나 대문자 ASCII 문자로 이루어진 모든 오류 코드를 선택할 수 있습니다. 0 세 개로 끝나는 오류 코드는 범주 코드이며 전체 범주를 포착해야만 포착할 수 있으므로, 그러한 오류 코드는 발생시키지 않는 것이 좋습니다.

## 41.9.2. 단언 검사 {#PLPGSQL-STATEMENTS-ASSERT}

`ASSERT` 문은 PL/pgSQL 함수에 디버깅 검사를 삽입하는 편리한 단축 표기입니다.

```text
ASSERT condition [ , message ];
```

`condition`은 항상 참으로 평가될 것으로 예상되는 불리언 표현식입니다. 참으로 평가되면 `ASSERT` 문은 더 이상 아무것도 하지 않습니다. 결과가 거짓이거나 null이면 `ASSERT_FAILURE` 예외가 발생합니다. (`condition`을 평가하는 동안 오류가 발생하면 일반적인 오류로 보고됩니다.)

선택적인 `message`를 제공하는 경우, 이는 `condition`이 실패할 때 그 결과(null이 아닌 경우)가 기본 오류 메시지 텍스트 "assertion failed"를 대체하는 표현식입니다. 단언이 성공하는 일반적인 경우에는 `message` 표현식을 평가하지 않습니다.

단언 검사는 불리언 값을 받는 구성 매개변수 `plpgsql.check_asserts`를 통해 활성화하거나 비활성화할 수 있습니다. 기본값은 `on`입니다. 이 매개변수가 `off`이면 `ASSERT` 문은 아무것도 하지 않습니다.

`ASSERT`는 일반적인 오류 상황을 보고하기 위한 것이 아니라 프로그램 버그를 감지하기 위한 것이라는 점에 유의하세요. 일반적인 오류 상황에는 위에서 설명한 `RAISE` 문을 사용하세요.
