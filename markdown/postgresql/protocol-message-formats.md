<!-- 원문: https://www.postgresql.org/docs/19/protocol-message-formats.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 54.7. 메시지 형식 {#PROTOCOL-MESSAGE-FORMATS}

이 절에서는 각 메시지의 자세한 형식을 설명합니다. 각 메시지에는 프런트엔드가 보낼 수 있는지(F), 백엔드가 보낼 수 있는지(B), 둘 다 보낼 수 있는지(F & B)가 표시되어 있습니다. 각 메시지의 시작 부분에 바이트 수가 포함되어 있지만, 대부분의 메시지는 바이트 수를 참조하지 않고도 메시지의 끝을 찾을 수 있도록 정의되어 있다는 점에 주목하세요. 이는 이제 쓰이지 않는 원래의 프로토콜 버전 2에 명시적인 길이 필드가 없었던 역사적인 이유 때문입니다. 하지만 유효성 검사에도 도움이 됩니다.

<a id="PROTOCOL-MESSAGE-FORMATS-AUTHENTICATIONOK"></a>AuthenticationOk (B)
:   Byte1('R')
    :   메시지가 인증 요청임을 식별합니다.

    Int32(8)
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    Int32(0)
    :   인증이 성공했음을 지정합니다.

<a id="PROTOCOL-MESSAGE-FORMATS-AUTHENTICATIONKERBEROSV5"></a>AuthenticationKerberosV5 (B)
:   Byte1('R')
    :   메시지가 인증 요청임을 식별합니다.

    Int32(8)
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    Int32(2)
    :   Kerberos V5 인증이 필요함을 지정합니다.

<a id="PROTOCOL-MESSAGE-FORMATS-AUTHENTICATIONCLEARTEXTPASSWORD"></a>AuthenticationCleartextPassword (B)
:   Byte1('R')
    :   메시지가 인증 요청임을 식별합니다.

    Int32(8)
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    Int32(3)
    :   평문 비밀번호가 필요함을 지정합니다.

<a id="PROTOCOL-MESSAGE-FORMATS-AUTHENTICATIONMD5PASSWORD"></a>AuthenticationMD5Password (B)
:   Byte1('R')
    :   메시지가 인증 요청임을 식별합니다.

    Int32(12)
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    Int32(5)
    :   MD5로 암호화된 비밀번호가 필요함을 지정합니다.

    Byte4
    :   비밀번호를 암호화할 때 사용할 솔트입니다.

<a id="PROTOCOL-MESSAGE-FORMATS-AUTHENTICATIONGSS"></a>AuthenticationGSS (B)
:   Byte1('R')
    :   메시지가 인증 요청임을 식별합니다.

    Int32(8)
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    Int32(7)
    :   GSSAPI 인증이 필요함을 지정합니다.

<a id="PROTOCOL-MESSAGE-FORMATS-AUTHENTICATIONGSSCONTINUE"></a>AuthenticationGSSContinue (B)
:   Byte1('R')
    :   메시지가 인증 요청임을 식별합니다.

    Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    Int32(8)
    :   이 메시지에 GSSAPI 또는 SSPI 데이터가 들어 있음을 지정합니다.

    Byte`n`
    :   GSSAPI 또는 SSPI 인증 데이터입니다.

<a id="PROTOCOL-MESSAGE-FORMATS-AUTHENTICATIONSSPI"></a>AuthenticationSSPI (B)
:   Byte1('R')
    :   메시지가 인증 요청임을 식별합니다.

    Int32(8)
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    Int32(9)
    :   SSPI 인증이 필요함을 지정합니다.

<a id="PROTOCOL-MESSAGE-FORMATS-AUTHENTICATIONSASL"></a>AuthenticationSASL (B)
:   Byte1('R')
    :   메시지가 인증 요청임을 식별합니다.

    Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    Int32(10)
    :   SASL 인증이 필요함을 지정합니다.

    메시지 본문은 서버의 선호 순서로 된 SASL 인증 메커니즘의 목록입니다. 마지막 인증 메커니즘 이름 뒤에는 종료 표시로 0 바이트가 필요합니다. 각 메커니즘에 대해 다음이 있습니다.

    String
    :   SASL 인증 메커니즘의 이름입니다.

<a id="PROTOCOL-MESSAGE-FORMATS-AUTHENTICATIONSASLCONTINUE"></a>AuthenticationSASLContinue (B)
:   Byte1('R')
    :   메시지가 인증 요청임을 식별합니다.

    Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    Int32(11)
    :   이 메시지에 SASL 챌린지가 들어 있음을 지정합니다.

    Byte`n`
    :   사용 중인 SASL 메커니즘에 고유한 SASL 데이터입니다.

<a id="PROTOCOL-MESSAGE-FORMATS-AUTHENTICATIONSASLFINAL"></a>AuthenticationSASLFinal (B)
:   Byte1('R')
    :   메시지가 인증 요청임을 식별합니다.

    Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    Int32(12)
    :   SASL 인증이 완료되었음을 지정합니다.

    Byte`n`
    :   사용 중인 SASL 메커니즘에 고유한 SASL 결과 "추가 데이터"입니다.

<a id="PROTOCOL-MESSAGE-FORMATS-BACKENDKEYDATA"></a>BackendKeyData (B)
:   Byte1('K')
    :   메시지가 취소 키 데이터임을 식별합니다. 프런트엔드는 나중에 CancelRequest 메시지를 보낼 수 있으려면 이 값들을 저장해야 합니다.

    Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    Int32
    :   이 백엔드의 프로세스 ID입니다.

    Byte`n`
    :   이 백엔드의 비밀 키입니다. 이 필드는 길이 필드가 나타내는 메시지의 끝까지 이어집니다.

        키의 최소 길이와 최대 길이는 각각 4바이트와 256바이트입니다. PostgreSQL 서버는 최대 32바이트의 키만 보내지만, 최대 크기를 더 크게 둔 덕분에 향후 서버 버전이나 커넥션 풀러 및 기타 미들웨어가 더 긴 키를 사용할 수 있습니다. 가능한 사용 사례 중 하나는 서버의 키에 추가 정보를 덧붙이는 것입니다. 따라서 여러 미들웨어 애플리케이션이 서로 겹쳐 쌓이고 각각이 추가 데이터로 키를 감쌀 수 있는 경우를 대비하여, 미들웨어도 모든 바이트를 다 사용하지 않는 것이 권장됩니다.

    프로토콜 버전 3.2 이전에는 비밀 키의 길이가 항상 4바이트였습니다.

<a id="PROTOCOL-MESSAGE-FORMATS-BIND"></a>Bind (F)
:   Byte1('B')
    :   메시지가 Bind 명령임을 식별합니다.

    Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    String
    :   대상 포털의 이름입니다(빈 문자열은 이름 없는 포털을 선택).

    String
    :   원본 준비된 문의 이름입니다(빈 문자열은 이름 없는 준비된 문을 선택).

    Int16
    :   뒤따르는 매개변수 형식 코드의 수입니다(아래에서 `C`로 표시). 매개변수가 없거나 모든 매개변수가 기본 형식(text)을 사용함을 나타내는 0일 수 있고, 지정한 형식 코드가 모든 매개변수에 적용되는 1일 수 있으며, 실제 매개변수 수와 같을 수도 있습니다.

    Int16[`C`]
    :   매개변수 형식 코드입니다. 현재 각각은 0(text) 또는 1(binary)이어야 합니다.

    Int16
    :   뒤따르는 매개변수 값의 수입니다(0일 수 있음). 쿼리에 필요한 매개변수 수와 일치해야 합니다.

    다음으로, 각 매개변수에 대해 다음 필드 쌍이 나타납니다.

    Int32
    :   매개변수 값의 길이(바이트)입니다(이 값에는 자신이 포함되지 않음). 0일 수 있습니다. 특수한 경우로 -1은 NULL 매개변수 값을 나타냅니다. NULL인 경우에는 값 바이트가 뒤따르지 않습니다.

    Byte`n`
    :   연결된 형식 코드가 나타내는 형식으로 된 매개변수의 값입니다. `n`은 위의 길이입니다.

    마지막 매개변수 뒤에 다음 필드가 나타납니다.

    Int16
    :   뒤따르는 결과 열 형식 코드의 수입니다(아래에서 `R`로 표시). 결과 열이 없거나 모든 결과 열이 기본 형식(text)을 사용해야 함을 나타내는 0일 수 있고, 지정한 형식 코드가 (있다면) 모든 결과 열에 적용되는 1일 수 있으며, 쿼리의 실제 결과 열 수와 같을 수도 있습니다.

    Int16[`R`]
    :   결과 열 형식 코드입니다. 현재 각각은 0(text) 또는 1(binary)이어야 합니다.

<a id="PROTOCOL-MESSAGE-FORMATS-BINDCOMPLETE"></a>BindComplete (B)
:   Byte1('2')
    :   메시지가 Bind 완료 표시자임을 식별합니다.

    Int32(4)
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

<a id="PROTOCOL-MESSAGE-FORMATS-CANCELREQUEST"></a>CancelRequest (F)
:   Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    Int32(80877102)
    :   취소 요청 코드입니다. 이 값은 최상위 16비트에 `1234`가, 최하위 16비트에 `5678`이 들어가도록 선택되었습니다. (혼동을 피하기 위해 이 코드는 어떤 프로토콜 버전 번호와도 같아서는 안 됩니다.)

    Int32
    :   대상 백엔드의 프로세스 ID입니다.

    Byte`n`
    :   대상 백엔드의 비밀 키입니다. 이 필드는 길이 필드가 나타내는 메시지의 끝까지 이어집니다. 최대 키 길이는 256바이트입니다.

    프로토콜 버전 3.2 이전에는 비밀 키의 길이가 항상 4바이트였습니다.

<a id="PROTOCOL-MESSAGE-FORMATS-CLOSE"></a>Close (F)
:   Byte1('C')
    :   메시지가 Close 명령임을 식별합니다.

    Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    Byte1
    :   준비된 문을 닫으려면 '`S`', 포털을 닫으려면 '`P`'입니다.

    String
    :   닫을 준비된 문이나 포털의 이름입니다(빈 문자열은 이름 없는 준비된 문이나 포털을 선택).

<a id="PROTOCOL-MESSAGE-FORMATS-CLOSECOMPLETE"></a>CloseComplete (B)
:   Byte1('3')
    :   메시지가 Close 완료 표시자임을 식별합니다.

    Int32(4)
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

<a id="PROTOCOL-MESSAGE-FORMATS-COMMANDCOMPLETE"></a>CommandComplete (B)
:   Byte1('C')
    :   메시지가 명령 완료 응답임을 식별합니다.

    Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    String
    :   명령 태그입니다. 보통 어떤 SQL 명령이 완료되었는지 식별하는 한 단어입니다.

        `INSERT` 명령의 태그는 `INSERT oid rows`이며, `rows`는 삽입된 행의 수입니다. `oid`는 예전에 `rows`가 1이고 대상 테이블에 OID가 있을 때 삽입된 행의 객체 ID였지만, OID 시스템 열은 더 이상 지원되지 않으므로 `oid`는 항상 0입니다.

        `DELETE` 명령의 태그는 `DELETE rows`이며, `rows`는 삭제된 행의 수입니다.

        `UPDATE` 명령의 태그는 `UPDATE rows`이며, `rows`는 업데이트된 행의 수입니다.

        `MERGE` 명령의 태그는 `MERGE rows`이며, `rows`는 삽입, 업데이트, 삭제된 행의 수입니다.

        `SELECT` 또는 `CREATE TABLE AS` 명령의 태그는 `SELECT rows`이며, `rows`는 가져온 행의 수입니다.

        `MOVE` 명령의 태그는 `MOVE rows`이며, `rows`는 커서의 위치가 바뀐 행의 수입니다.

        `FETCH` 명령의 태그는 `FETCH rows`이며, `rows`는 커서에서 가져온 행의 수입니다.

        `COPY` 명령의 태그는 `COPY rows`이며, `rows`는 복사된 행의 수입니다. (참고: 행 수는 PostgreSQL 8.2 이상에서만 나타납니다.)

<a id="PROTOCOL-MESSAGE-FORMATS-COPYDATA"></a>CopyData (F & B)
:   Byte1('d')
    :   메시지가 `COPY` 데이터임을 식별합니다.

    Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    Byte`n`
    :   `COPY` 데이터 스트림의 일부를 이루는 데이터입니다. 백엔드가 보내는 메시지는 항상 단일 데이터 행에 대응하지만, 프런트엔드가 보내는 메시지는 데이터 스트림을 임의로 나눌 수 있습니다.

<a id="PROTOCOL-MESSAGE-FORMATS-COPYDONE"></a>CopyDone (F & B)
:   Byte1('c')
    :   메시지가 `COPY` 완료 표시자임을 식별합니다.

    Int32(4)
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

<a id="PROTOCOL-MESSAGE-FORMATS-COPYFAIL"></a>CopyFail (F)
:   Byte1('f')
    :   메시지가 `COPY` 실패 표시자임을 식별합니다.

    Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    String
    :   실패 원인으로 보고할 오류 메시지입니다.

<a id="PROTOCOL-MESSAGE-FORMATS-COPYINRESPONSE"></a>CopyInResponse (B)
:   Byte1('G')
    :   메시지가 Start Copy In 응답임을 식별합니다. 이제 프런트엔드는 copy-in 데이터를 보내야 합니다(그럴 준비가 되어 있지 않으면 CopyFail 메시지를 보내세요).

    Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    Int8
    :   0은 전체 `COPY` 형식이 텍스트(행은 개행으로 구분되고 열은 구분 문자로 구분되는 등)임을 나타냅니다. 1은 전체 복사 형식이 바이너리(DataRow 형식과 비슷함)임을 나타냅니다. 자세한 내용은 [COPY](sql-copy.md)를 참고하세요.

    Int16
    :   복사할 데이터의 열 수입니다(아래에서 `N`으로 표시).

    Int16[`N`]
    :   각 열에 사용할 형식 코드입니다. 현재 각각은 0(text) 또는 1(binary)이어야 합니다. 전체 복사 형식이 텍스트이면 모두 0이어야 합니다.

<a id="PROTOCOL-MESSAGE-FORMATS-COPYOUTRESPONSE"></a>CopyOutResponse (B)
:   Byte1('H')
    :   메시지가 Start Copy Out 응답임을 식별합니다. 이 메시지 뒤에는 copy-out 데이터가 이어집니다.

    Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    Int8
    :   0은 전체 `COPY` 형식이 텍스트(행은 개행으로 구분되고 열은 구분 문자로 구분되는 등)임을 나타냅니다. 1은 전체 복사 형식이 바이너리(DataRow 형식과 비슷함)임을 나타냅니다. 자세한 내용은 [COPY](sql-copy.md)를 참고하세요.

    Int16
    :   복사할 데이터의 열 수입니다(아래에서 `N`으로 표시).

    Int16[`N`]
    :   각 열에 사용할 형식 코드입니다. 현재 각각은 0(text) 또는 1(binary)이어야 합니다. 전체 복사 형식이 텍스트이면 모두 0이어야 합니다.

<a id="PROTOCOL-MESSAGE-FORMATS-COPYBOTHRESPONSE"></a>CopyBothResponse (B)
:   Byte1('W')
    :   메시지가 Start Copy Both 응답임을 식별합니다. 이 메시지는 스트리밍 복제에만 사용됩니다.

    Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    Int8
    :   0은 전체 `COPY` 형식이 텍스트(행은 개행으로 구분되고 열은 구분 문자로 구분되는 등)임을 나타냅니다. 1은 전체 복사 형식이 바이너리(DataRow 형식과 비슷함)임을 나타냅니다. 자세한 내용은 [COPY](sql-copy.md)를 참고하세요.

    Int16
    :   복사할 데이터의 열 수입니다(아래에서 `N`으로 표시).

    Int16[`N`]
    :   각 열에 사용할 형식 코드입니다. 현재 각각은 0(text) 또는 1(binary)이어야 합니다. 전체 복사 형식이 텍스트이면 모두 0이어야 합니다.

<a id="PROTOCOL-MESSAGE-FORMATS-DATAROW"></a>DataRow (B)
:   Byte1('D')
    :   메시지가 데이터 행임을 식별합니다.

    Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    Int16
    :   뒤따르는 열 값의 수입니다(0일 수 있음).

    다음으로, 각 열에 대해 다음 필드 쌍이 나타납니다.

    Int32
    :   열 값의 길이(바이트)입니다(이 값에는 자신이 포함되지 않음). 0일 수 있습니다. 특수한 경우로 -1은 NULL 열 값을 나타냅니다. NULL인 경우에는 값 바이트가 뒤따르지 않습니다.

    Byte`n`
    :   연결된 형식 코드가 나타내는 형식으로 된 열의 값입니다. `n`은 위의 길이입니다.

<a id="PROTOCOL-MESSAGE-FORMATS-DESCRIBE"></a>Describe (F)
:   Byte1('D')
    :   메시지가 Describe 명령임을 식별합니다.

    Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    Byte1
    :   준비된 문을 설명하려면 '`S`', 포털을 설명하려면 '`P`'입니다.

    String
    :   설명할 준비된 문이나 포털의 이름입니다(빈 문자열은 이름 없는 준비된 문이나 포털을 선택).

<a id="PROTOCOL-MESSAGE-FORMATS-EMPTYQUERYRESPONSE"></a>EmptyQueryResponse (B)
:   Byte1('I')
    :   메시지가 빈 쿼리 문자열에 대한 응답임을 식별합니다. (CommandComplete를 대신합니다.)

    Int32(4)
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

<a id="PROTOCOL-MESSAGE-FORMATS-ERRORRESPONSE"></a>ErrorResponse (B)
:   Byte1('E')
    :   메시지가 오류임을 식별합니다.

    Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    메시지 본문은 하나 이상의 식별된 필드와 그 뒤에 종료 표시로 오는 0 바이트로 구성됩니다. 필드는 어떤 순서로든 나타날 수 있습니다. 각 필드에 대해 다음이 있습니다.

    Byte1
    :   필드 타입을 식별하는 코드입니다. 0이면 메시지 종료 표시이며 뒤따르는 문자열이 없습니다. 현재 정의된 필드 타입은 [54.8절](protocol-error-fields.md)에 나열되어 있습니다. 앞으로 더 많은 필드 타입이 추가될 수 있으므로, 프런트엔드는 인식하지 못하는 타입의 필드를 조용히 무시해야 합니다.

    String
    :   필드 값입니다.

<a id="PROTOCOL-MESSAGE-FORMATS-EXECUTE"></a>Execute (F)
:   Byte1('E')
    :   메시지가 Execute 명령임을 식별합니다.

    Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    String
    :   실행할 포털의 이름입니다(빈 문자열은 이름 없는 포털을 선택).

    Int32
    :   포털에 행을 반환하는 쿼리가 들어 있는 경우 반환할 최대 행 수입니다(그렇지 않으면 무시됨). 0은 "제한 없음"을 나타냅니다.

<a id="PROTOCOL-MESSAGE-FORMATS-FLUSH"></a>Flush (F)
:   Byte1('H')
    :   메시지가 Flush 명령임을 식별합니다.

    Int32(4)
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

<a id="PROTOCOL-MESSAGE-FORMATS-FUNCTIONCALL"></a>FunctionCall (F)
:   Byte1('F')
    :   메시지가 함수 호출임을 식별합니다.

    Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    Int32
    :   호출할 함수의 객체 ID를 지정합니다.

    Int16
    :   뒤따르는 인수 형식 코드의 수입니다(아래에서 `C`로 표시). 인수가 없거나 모든 인수가 기본 형식(text)을 사용함을 나타내는 0일 수 있고, 지정한 형식 코드가 모든 인수에 적용되는 1일 수 있으며, 실제 인수 수와 같을 수도 있습니다.

    Int16[`C`]
    :   인수 형식 코드입니다. 현재 각각은 0(text) 또는 1(binary)이어야 합니다.

    Int16
    :   함수에 제공되는 인수의 수를 지정합니다.

    다음으로, 각 인수에 대해 다음 필드 쌍이 나타납니다.

    Int32
    :   인수 값의 길이(바이트)입니다(이 값에는 자신이 포함되지 않음). 0일 수 있습니다. 특수한 경우로 -1은 NULL 인수 값을 나타냅니다. NULL인 경우에는 값 바이트가 뒤따르지 않습니다.

    Byte`n`
    :   연결된 형식 코드가 나타내는 형식으로 된 인수의 값입니다. `n`은 위의 길이입니다.

    마지막 인수 뒤에 다음 필드가 나타납니다.

    Int16
    :   함수 결과의 형식 코드입니다. 현재 0(text) 또는 1(binary)이어야 합니다.

<a id="PROTOCOL-MESSAGE-FORMATS-FUNCTIONCALLRESPONSE"></a>FunctionCallResponse (B)
:   Byte1('V')
    :   메시지가 함수 호출 결과임을 식별합니다.

    Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    Int32
    :   함수 결과 값의 길이(바이트)입니다(이 값에는 자신이 포함되지 않음). 0일 수 있습니다. 특수한 경우로 -1은 NULL 함수 결과를 나타냅니다. NULL인 경우에는 값 바이트가 뒤따르지 않습니다.

    Byte`n`
    :   연결된 형식 코드가 나타내는 형식으로 된 함수 결과의 값입니다. `n`은 위의 길이입니다.

<a id="PROTOCOL-MESSAGE-FORMATS-GSSENCREQUEST"></a>GSSENCRequest (F)
:   Int32(8)
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    Int32(80877104)
    :   GSSAPI 암호화 요청 코드입니다. 이 값은 최상위 16비트에 `1234`가, 최하위 16비트에 `5680`이 들어가도록 선택되었습니다. (혼동을 피하기 위해 이 코드는 어떤 프로토콜 버전 번호와도 같아서는 안 됩니다.)

<a id="PROTOCOL-MESSAGE-FORMATS-GSSRESPONSE"></a>GSSResponse (F)
:   Byte1('p')
    :   메시지가 GSSAPI 또는 SSPI 응답임을 식별합니다. 이것은 SASL 응답 메시지와 비밀번호 응답 메시지에도 사용된다는 점에 유의하세요. 정확한 메시지 타입은 컨텍스트에서 추론할 수 있습니다.

    Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    Byte`n`
    :   GSSAPI/SSPI 고유의 메시지 데이터입니다.

<a id="PROTOCOL-MESSAGE-FORMATS-NEGOTIATEPROTOCOLVERSION"></a>NegotiateProtocolVersion (B)
:   Byte1('v')
    :   메시지가 프로토콜 버전 협상 메시지임을 식별합니다.

    Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    Int32
    :   클라이언트가 요청한 메이저 프로토콜 버전에 대해 서버가 지원하는 최신 마이너 프로토콜 버전입니다.

    Int32
    :   서버가 인식하지 못한 프로토콜 옵션의 수입니다.

    그런 다음 서버가 인식하지 못한 프로토콜 옵션에 대해 다음이 있습니다.

    String
    :   옵션 이름입니다.

<a id="PROTOCOL-MESSAGE-FORMATS-NODATA"></a>NoData (B)
:   Byte1('n')
    :   메시지가 데이터 없음 표시자임을 식별합니다.

    Int32(4)
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

<a id="PROTOCOL-MESSAGE-FORMATS-NOTICERESPONSE"></a>NoticeResponse (B)
:   Byte1('N')
    :   메시지가 알림임을 식별합니다.

    Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    메시지 본문은 하나 이상의 식별된 필드와 그 뒤에 종료 표시로 오는 0 바이트로 구성됩니다. 필드는 어떤 순서로든 나타날 수 있습니다. 각 필드에 대해 다음이 있습니다.

    Byte1
    :   필드 타입을 식별하는 코드입니다. 0이면 메시지 종료 표시이며 뒤따르는 문자열이 없습니다. 현재 정의된 필드 타입은 [54.8절](protocol-error-fields.md)에 나열되어 있습니다. 앞으로 더 많은 필드 타입이 추가될 수 있으므로, 프런트엔드는 인식하지 못하는 타입의 필드를 조용히 무시해야 합니다.

    String
    :   필드 값입니다.

<a id="PROTOCOL-MESSAGE-FORMATS-NOTIFICATIONRESPONSE"></a>NotificationResponse (B)
:   Byte1('A')
    :   메시지가 알림 응답임을 식별합니다.

    Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    Int32
    :   알림을 보내는 백엔드 프로세스의 프로세스 ID입니다.

    String
    :   알림이 발생한 채널의 이름입니다.

    String
    :   알림을 보내는 프로세스가 전달한 "페이로드" 문자열입니다.

<a id="PROTOCOL-MESSAGE-FORMATS-PARAMETERDESCRIPTION"></a>ParameterDescription (B)
:   Byte1('t')
    :   메시지가 매개변수 설명임을 식별합니다.

    Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    Int16
    :   문이 사용하는 매개변수의 수입니다(0일 수 있음).

    그런 다음 각 매개변수에 대해 다음이 있습니다.

    Int32
    :   매개변수 데이터 타입의 객체 ID를 지정합니다.

<a id="PROTOCOL-MESSAGE-FORMATS-PARAMETERSTATUS"></a>ParameterStatus (B)
:   Byte1('S')
    :   메시지가 런타임 매개변수 상태 보고임을 식별합니다.

    Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    String
    :   보고되는 런타임 매개변수의 이름입니다.

    String
    :   매개변수의 현재 값입니다.

<a id="PROTOCOL-MESSAGE-FORMATS-PARSE"></a>Parse (F)
:   Byte1('P')
    :   메시지가 Parse 명령임을 식별합니다.

    Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    String
    :   대상 준비된 문의 이름입니다(빈 문자열은 이름 없는 준비된 문을 선택).

    String
    :   파싱할 쿼리 문자열입니다.

    Int16
    :   지정된 매개변수 데이터 타입의 수입니다(0일 수 있음). 이것은 쿼리 문자열에 나타날 수 있는 매개변수의 수를 나타내는 것이 아니라, 프런트엔드가 타입을 미리 지정하려는 매개변수의 수일 뿐이라는 점에 유의하세요.

    그런 다음 각 매개변수에 대해 다음이 있습니다.

    Int32
    :   매개변수 데이터 타입의 객체 ID를 지정합니다. 여기에 0을 넣는 것은 타입을 지정하지 않은 채로 두는 것과 같습니다.

<a id="PROTOCOL-MESSAGE-FORMATS-PARSECOMPLETE"></a>ParseComplete (B)
:   Byte1('1')
    :   메시지가 Parse 완료 표시자임을 식별합니다.

    Int32(4)
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

<a id="PROTOCOL-MESSAGE-FORMATS-PASSWORDMESSAGE"></a>PasswordMessage (F)
:   Byte1('p')
    :   메시지가 비밀번호 응답임을 식별합니다. 이것은 GSSAPI, SSPI, SASL 응답 메시지에도 사용된다는 점에 유의하세요. 정확한 메시지 타입은 컨텍스트에서 추론할 수 있습니다.

    Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    String
    :   비밀번호입니다(요청된 경우 암호화됨).

<a id="PROTOCOL-MESSAGE-FORMATS-PORTALSUSPENDED"></a>PortalSuspended (B)
:   Byte1('s')
    :   메시지가 포털 일시 중단 표시자임을 식별합니다. 이것은 Execute 메시지의 행 수 제한에 도달한 경우에만 나타난다는 점에 유의하세요.

    Int32(4)
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

<a id="PROTOCOL-MESSAGE-FORMATS-QUERY"></a>Query (F)
:   Byte1('Q')
    :   메시지가 단순 쿼리임을 식별합니다.

    Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    String
    :   쿼리 문자열 자체입니다.

<a id="PROTOCOL-MESSAGE-FORMATS-READYFORQUERY"></a>ReadyForQuery (B)
:   Byte1('Z')
    :   메시지 타입을 식별합니다. ReadyForQuery는 백엔드가 새 쿼리 주기를 처리할 준비가 될 때마다 전송됩니다.

    Int32(5)
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    Byte1
    :   현재 백엔드 트랜잭션 상태 표시자입니다. 가능한 값은 유휴 상태(트랜잭션 블록 안에 있지 않음)이면 '`I`', 트랜잭션 블록 안에 있으면 '`T`', 실패한 트랜잭션 블록 안에 있으면(블록이 끝날 때까지 쿼리가 거부됨) '`E`'입니다.

<a id="PROTOCOL-MESSAGE-FORMATS-ROWDESCRIPTION"></a>RowDescription (B)
:   Byte1('T')
    :   메시지가 행 설명임을 식별합니다.

    Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    Int16
    :   행에 있는 필드의 수를 지정합니다(0일 수 있음).

    그런 다음 각 필드에 대해 다음이 있습니다.

    String
    :   필드 이름입니다.

    Int32
    :   필드를 특정 테이블의 열로 식별할 수 있으면 그 테이블의 객체 ID이고, 그렇지 않으면 0입니다.

    Int16
    :   필드를 특정 테이블의 열로 식별할 수 있으면 그 열의 어트리뷰트 번호이고, 그렇지 않으면 0입니다.

    Int32
    :   필드 데이터 타입의 객체 ID입니다.

    Int16
    :   데이터 타입 크기입니다(`pg_type.typlen` 참고). 음수 값은 가변 너비 타입을 나타낸다는 점에 유의하세요.

    Int32
    :   타입 수정자입니다(`pg_attribute.atttypmod` 참고). 수정자의 의미는 타입마다 다릅니다.

    Int16
    :   필드에 사용되는 형식 코드입니다. 현재는 0(text) 또는 1(binary)입니다. Describe의 문 변형에서 반환된 RowDescription에서는 형식 코드를 아직 알 수 없으므로 항상 0입니다.

<a id="PROTOCOL-MESSAGE-FORMATS-SASLINITIALRESPONSE"></a>SASLInitialResponse (F)
:   Byte1('p')
    :   메시지가 초기 SASL 응답임을 식별합니다. 이것은 GSSAPI, SSPI, 비밀번호 응답 메시지에도 사용된다는 점에 유의하세요. 정확한 메시지 타입은 컨텍스트에서 추론합니다.

    Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    String
    :   클라이언트가 선택한 SASL 인증 메커니즘의 이름입니다.

    Int32
    :   뒤따르는 SASL 메커니즘별 "초기 클라이언트 응답"의 길이이며, 초기 응답이 없으면 -1입니다.

    Byte`n`
    :   SASL 메커니즘별 "초기 응답"입니다.

<a id="PROTOCOL-MESSAGE-FORMATS-SASLRESPONSE"></a>SASLResponse (F)
:   Byte1('p')
    :   메시지가 SASL 응답임을 식별합니다. 이것은 GSSAPI, SSPI, 비밀번호 응답 메시지에도 사용된다는 점에 유의하세요. 정확한 메시지 타입은 컨텍스트에서 추론할 수 있습니다.

    Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    Byte`n`
    :   SASL 메커니즘별 메시지 데이터입니다.

<a id="PROTOCOL-MESSAGE-FORMATS-SSLREQUEST"></a>SSLRequest (F)
:   Int32(8)
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    Int32(80877103)
    :   SSL 요청 코드입니다. 이 값은 최상위 16비트에 `1234`가, 최하위 16비트에 `5679`가 들어가도록 선택되었습니다. (혼동을 피하기 위해 이 코드는 어떤 프로토콜 버전 번호와도 같아서는 안 됩니다.)

<a id="PROTOCOL-MESSAGE-FORMATS-STARTUPMESSAGE"></a>StartupMessage (F)
:   Int32
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

    Int32
    :   프로토콜 버전 번호입니다. 최상위 16비트는 메이저 버전 번호이고, 최하위 16비트는 마이너 버전 번호입니다. 예를 들어 프로토콜 버전 3.2는 10진수로 `196610`, 더 명확하게는 16진수로 `0x00030002`로 표현됩니다.

    프로토콜 버전 번호 뒤에는 매개변수 이름과 값 문자열의 쌍이 하나 이상 이어집니다. 마지막 이름/값 쌍 뒤에는 종료 표시로 0 바이트가 필요합니다. 매개변수는 어떤 순서로든 나타날 수 있습니다. `user`는 필수이고 나머지는 선택 사항입니다. 각 매개변수는 다음과 같이 지정합니다.

    String
    :   매개변수 이름입니다. 현재 인식되는 이름은 다음과 같습니다.

        `user`
        :   연결할 데이터베이스 사용자 이름입니다. 필수이며 기본값이 없습니다.

        `database`
        :   연결할 데이터베이스입니다. 기본값은 사용자 이름입니다.

        `options`
        :   백엔드에 대한 명령줄 인수입니다. (개별 런타임 매개변수를 설정하는 방식이 선호되므로 이것은 사용 중단되었습니다.) 이 문자열 안의 공백은 백슬래시(`\`)로 이스케이프하지 않는 한 인수를 구분하는 것으로 간주됩니다. 리터럴 백슬래시를 나타내려면 `\\`를 쓰세요.

        `replication`
        :   SQL 문 대신 소수의 복제 명령을 실행할 수 있는 스트리밍 복제 모드로 연결하는 데 사용됩니다. 값은 `true`, `false`, `database`일 수 있으며, 기본값은 `false`입니다. 자세한 내용은 [54.4절](protocol-replication.md)을 참고하세요.

        위에 더해 다른 매개변수를 나열할 수 있습니다. `_pq_.`로 시작하는 매개변수 이름은 [프로토콜 확장](protocol-overview.md#PROTOCOL-EXTENSIONS)으로 사용하기 위해 예약되어 있으며, 그 외의 것은 백엔드 시작 시점에 설정할 런타임 매개변수로 취급됩니다. 이러한 설정은 백엔드가 시작되는 동안 (명령줄 인수가 있으면 그것을 파싱한 뒤) 적용되며 세션 기본값으로 작용합니다.

    String
    :   매개변수 값입니다.

<a id="PROTOCOL-MESSAGE-FORMATS-SYNC"></a>Sync (F)
:   Byte1('S')
    :   메시지가 Sync 명령임을 식별합니다.

    Int32(4)
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.

<a id="PROTOCOL-MESSAGE-FORMATS-TERMINATE"></a>Terminate (F)
:   Byte1('X')
    :   메시지가 종료임을 식별합니다.

    Int32(4)
    :   자신을 포함한 메시지 내용의 길이(바이트)입니다.
