<!-- 원문: https://www.postgresql.org/docs/19/error-message-reporting.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 55.2. 서버 안에서 오류 보고하기 {#ERROR-MESSAGE-REPORTING}

서버 코드 안에서 생성되는 오류, 경고, 로그 메시지는 `ereport` 또는 그보다 오래된 사촌격인 `elog`를 사용하여 만들어야 합니다. 이 함수의 사용법은 설명이 좀 필요할 만큼 복잡합니다.

모든 메시지에는 두 가지 필수 요소가 있습니다. 심각도 수준(`DEBUG`부터 `PANIC`까지이며 `src/include/utils/elog.h`에 정의됨)과 기본 메시지 텍스트입니다. 그 밖에 선택적 요소가 있으며, 그중 가장 흔한 것은 SQL 명세의 SQLSTATE 관례를 따르는 오류 식별자 코드입니다. `ereport` 자체는 셸 매크로일 뿐이며, 주로 C 소스 코드에서 메시지 생성이 단일 함수 호출처럼 보이게 하는 구문상의 편의를 위해 존재합니다. `ereport`가 직접 받는 유일한 매개변수는 심각도 수준입니다. 기본 메시지 텍스트와 선택적 메시지 요소는 `ereport` 호출 안에서 `errmsg` 같은 보조 함수를 호출하여 생성합니다.

일반적인 `ereport` 호출은 다음과 같습니다.

```text
ereport(ERROR,
        errcode(ERRCODE_DIVISION_BY_ZERO),
        errmsg("division by zero"));
```

이는 오류 심각도 수준 `ERROR`(평범한 오류)를 지정합니다. `errcode` 호출은 `src/include/utils/errcodes.h`에 정의된 매크로를 사용하여 SQLSTATE 오류 코드를 지정합니다. `errmsg` 호출은 기본 메시지 텍스트를 제공합니다.

보조 함수 호출을 둘러싸는 추가 괄호가 있는 다음과 같은 예전 스타일도 자주 보게 됩니다.

```text
ereport(ERROR,
        (errcode(ERRCODE_DIVISION_BY_ZERO),
         errmsg("division by zero")));
```

추가 괄호는 PostgreSQL 버전 12 이전에는 필수였지만 지금은 선택 사항입니다.

다음은 더 복잡한 예입니다.

```text
ereport(ERROR,
        errcode(ERRCODE_AMBIGUOUS_FUNCTION),
        errmsg("function %s is not unique",
               func_signature_string(funcname, nargs,
                                     NIL, actual_arg_types)),
        errdetail("Could not choose a best candidate function."),
        errhint("You might need to add explicit type casts."));
```

이 예는 형식 코드를 사용하여 런타임 값을 메시지 텍스트에 삽입하는 방법을 보여 줍니다. 또한 선택적인 "detail"과 "hint" 메시지도 제공합니다. 보조 함수 호출은 어떤 순서로든 작성할 수 있지만, 관례적으로 `errcode`와 `errmsg`가 먼저 나옵니다.

심각도 수준이 `ERROR` 이상이면 `ereport`는 현재 쿼리의 실행을 중단하고 호출자에게 반환하지 않습니다. 심각도 수준이 `ERROR`보다 낮으면 `ereport`는 정상적으로 반환합니다.

`ereport`에서 사용할 수 있는 보조 루틴은 다음과 같습니다.

-   `errcode(sqlerrcode)`는 조건에 대한 SQLSTATE 오류 식별자 코드를 지정합니다. 이 루틴을 호출하지 않으면 오류 식별자의 기본값은 오류 심각도 수준이 `ERROR` 이상일 때 `ERRCODE_INTERNAL_ERROR`, 오류 수준이 `WARNING`일 때 `ERRCODE_WARNING`, 그 밖의 경우(`NOTICE` 이하) `ERRCODE_SUCCESSFUL_COMPLETION`입니다. 이러한 기본값이 편리한 경우가 많지만, `errcode()` 호출을 생략하기 전에 항상 기본값이 적절한지 생각하세요.

-   `errmsg(const char *msg, ...)`는 기본 오류 메시지 텍스트와, 필요하면 여기에 삽입할 런타임 값을 지정합니다. 삽입은 `sprintf` 스타일의 형식 코드로 지정합니다. `sprintf`가 받는 표준 형식 코드 외에도, 형식 코드 `%m`을 사용하여 현재 `errno` 값에 대해 `strerror`가 반환하는 오류 메시지를 삽입할 수 있습니다. [^1] `%m`에는 `errmsg`의 매개변수 목록에 대응하는 항목이 필요하지 않습니다. 형식 코드를 처리하기 전에 가능한 현지화를 위해 메시지 문자열을 `gettext`로 처리한다는 점에 유의하세요.

-   `errmsg_internal(const char *msg, ...)`은 `errmsg`와 같지만, 메시지 문자열이 번역되지 않고 국제화 메시지 사전에도 포함되지 않습니다. 번역 노력을 들일 가치가 없을 것 같은 "일어날 수 없는" 경우에 사용해야 합니다.

-   `errmsg_plural(const char *fmt_singular, const char *fmt_plural, unsigned long n, ...)`은 `errmsg`와 비슷하지만 메시지의 여러 복수형을 지원합니다. `fmt_singular`는 영어 단수 형식이고, `fmt_plural`은 영어 복수 형식이며, `n`은 어떤 복수형이 필요한지 결정하는 정수 값입니다. 나머지 인수는 선택된 형식 문자열에 따라 형식이 지정됩니다. 자세한 내용은 [56.2.2절](nls-programmer.md#NLS-GUIDELINES)을 참고하세요.

-   `errdetail(const char *msg, ...)`은 선택적인 "detail" 메시지를 제공합니다. 기본 메시지에 넣기에는 부적절해 보이는 추가 정보가 있을 때 사용합니다. 메시지 문자열은 `errmsg`와 똑같은 방식으로 처리됩니다.

-   `errdetail_internal(const char *msg, ...)`은 `errdetail`과 같지만, 메시지 문자열이 번역되지 않고 국제화 메시지 사전에도 포함되지 않습니다. 예를 들어 너무 기술적이어서 대부분의 사용자에게 유용하지 않은 경우처럼, 번역 노력을 들일 가치가 없는 상세 메시지에 사용해야 합니다.

-   `errdetail_plural(const char *fmt_singular, const char *fmt_plural, unsigned long n, ...)`은 `errdetail`과 비슷하지만 메시지의 여러 복수형을 지원합니다. 자세한 내용은 [56.2.2절](nls-programmer.md#NLS-GUIDELINES)을 참고하세요.

-   `errdetail_log(const char *msg, ...)`는 `errdetail`과 같지만, 이 문자열은 서버 로그에만 기록되고 클라이언트로는 절대 전송되지 않습니다. `errdetail`(또는 위의 동등한 함수 중 하나)과 `errdetail_log`를 모두 사용하면 한 문자열은 클라이언트로, 다른 문자열은 로그로 갑니다. 이는 보안에 너무 민감하거나 너무 커서 클라이언트에 보내는 보고에 포함할 수 없는 오류 세부 정보에 유용합니다.

-   `errdetail_log_plural(const char *fmt_singular, const char *fmt_plural, unsigned long n, ...)`은 `errdetail_log`와 비슷하지만 메시지의 여러 복수형을 지원합니다. 자세한 내용은 [56.2.2절](nls-programmer.md#NLS-GUIDELINES)을 참고하세요.

-   `errhint(const char *msg, ...)`는 선택적인 "hint" 메시지를 제공합니다. 무엇이 잘못되었는지에 대한 사실적인 세부 정보가 아니라 문제를 해결하는 방법을 제안할 때 사용합니다. 메시지 문자열은 `errmsg`와 똑같은 방식으로 처리됩니다.

-   `errhint_plural(const char *fmt_singular, const char *fmt_plural, unsigned long n, ...)`은 `errhint`와 비슷하지만 메시지의 여러 복수형을 지원합니다. 자세한 내용은 [56.2.2절](nls-programmer.md#NLS-GUIDELINES)을 참고하세요.

-   `errcontext(const char *msg, ...)`는 보통 `ereport` 메시지 위치에서 직접 호출하지 않습니다. 대신 `error_context_stack` 콜백 함수에서 PL 함수 안의 현재 위치처럼 오류가 발생한 컨텍스트에 대한 정보를 제공하는 데 사용합니다. 메시지 문자열은 `errmsg`와 똑같은 방식으로 처리됩니다. 다른 보조 함수와 달리 `ereport` 호출마다 두 번 이상 호출할 수 있으며, 이렇게 연속해서 제공된 문자열은 줄바꿈으로 구분하여 연결됩니다.

-   `errposition(int cursorpos)`는 쿼리 문자열 안에서 오류의 텍스트 위치를 지정합니다. 현재는 쿼리 처리의 어휘 분석 단계와 구문 분석 단계에서 감지된 오류에만 유용합니다.

-   `errtable(Relation rel)`은 이름과 스키마 이름을 오류 보고의 보조 필드로 포함해야 하는 릴레이션을 지정합니다.

-   `errtablecol(Relation rel, int attnum)`은 이름, 테이블 이름, 스키마 이름을 오류 보고의 보조 필드로 포함해야 하는 열을 지정합니다.

-   `errtableconstraint(Relation rel, const char *conname)`은 이름, 테이블 이름, 스키마 이름을 오류 보고의 보조 필드로 포함해야 하는 테이블 제약 조건을 지정합니다. 이 목적에서는 연결된 `pg_constraint` 항목이 있는지와 관계없이 인덱스를 제약 조건으로 간주해야 합니다. `rel`로는 인덱스 자체가 아니라 기반 힙 릴레이션을 전달하도록 주의하세요.

-   `errdatatype(Oid datatypeOid)`는 이름과 스키마 이름을 오류 보고의 보조 필드로 포함해야 하는 데이터 타입을 지정합니다.

-   `errdomainconstraint(Oid datatypeOid, const char *conname)`은 이름, 도메인 이름, 스키마 이름을 오류 보고의 보조 필드로 포함해야 하는 도메인 제약 조건을 지정합니다.

-   `errcode_for_file_access()`는 파일 접근 관련 시스템 호출의 실패에 적합한 SQLSTATE 오류 식별자를 선택하는 편의 함수입니다. 저장된 `errno`를 사용하여 어떤 오류 코드를 생성할지 결정합니다. 보통 기본 오류 메시지 텍스트의 `%m`과 함께 사용해야 합니다.

-   `errcode_for_socket_access()`는 소켓 관련 시스템 호출의 실패에 적합한 SQLSTATE 오류 식별자를 선택하는 편의 함수입니다.

-   `errhidestmt(bool hide_stmt)`를 호출하여 postmaster 로그에서 메시지의 `STATEMENT:` 부분을 표시하지 않도록 지정할 수 있습니다. 일반적으로 메시지 텍스트에 이미 현재 문이 포함되어 있을 때 적절합니다.

-   `errhidecontext(bool hide_ctx)`를 호출하여 postmaster 로그에서 메시지의 `CONTEXT:` 부분을 표시하지 않도록 지정할 수 있습니다. 컨텍스트를 반복해서 포함하면 로그가 지나치게 커지는 상세한 디버깅 메시지에만 사용해야 합니다.

!!! note "Note"

    `ereport` 호출에서는 `errtable`, `errtablecol`, `errtableconstraint`, `errdatatype`, `errdomainconstraint` 함수 중 최대 하나만 사용해야 합니다. 이 함수들은 애플리케이션이 현지화되었을 수 있는 오류 메시지 텍스트를 살펴보지 않고도 오류 조건과 연결된 데이터베이스 객체의 이름을 추출할 수 있도록 존재합니다. 애플리케이션이 자동 오류 처리를 원할 가능성이 큰 오류 보고에서 이 함수들을 사용해야 합니다. PostgreSQL 9.3 현재 완전히 지원되는 것은 SQLSTATE 클래스 23(무결성 제약 조건 위반)의 오류뿐이지만, 앞으로 확대될 가능성이 큽니다.

여전히 많이 사용되는 오래된 함수 `elog`가 있습니다. 다음 `elog` 호출은

```text
elog(level, "format string", ...);
```

다음과 정확히 같습니다.

```text
ereport(level, errmsg_internal("format string", ...));
```

SQLSTATE 오류 코드는 항상 기본값이 되고 메시지 문자열은 번역 대상이 아니라는 점에 주목하세요. 따라서 `elog`는 내부 오류와 저수준 디버그 로깅에만 사용해야 합니다. 일반 사용자가 관심을 가질 가능성이 있는 모든 메시지는 `ereport`를 거쳐야 합니다. 그럼에도 시스템에는 내부적인 "일어날 수 없는" 오류 검사가 충분히 많아서 `elog`가 여전히 널리 사용됩니다. 그러한 메시지에는 표기가 간단하다는 이유로 이 함수를 선호합니다.

좋은 오류 메시지를 작성하는 방법에 대한 조언은 [55.3절](error-style-guide.md)에 있습니다.

[^1]: 즉, `ereport` 호출에 도달했을 때의 현재 값입니다. 보조 보고 루틴 안에서 `errno`가 바뀌어도 영향을 주지 않습니다. `errmsg`의 매개변수 목록에 `strerror(errno)`를 명시적으로 작성하면 그렇지 않으므로, 그렇게 하지 마세요.
