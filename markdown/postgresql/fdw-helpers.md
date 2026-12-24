<!-- 원문: https://www.postgresql.org/docs/19/fdw-helpers.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 58.3. 외부 데이터 래퍼 도우미 함수 {#FDW-HELPERS}

외부 데이터 래퍼 작성자가 FDW 옵션 같은 FDW 관련 객체의 어트리뷰트에 쉽게 접근할 수 있도록 코어 서버는 여러 도우미 함수를 내보냅니다. 이 함수들을 사용하려면 소스 파일에 헤더 파일 `foreign/foreign.h`를 포함해야 합니다. 이 헤더는 이 함수들이 반환하는 구조체 타입도 정의합니다.

```text
ForeignDataWrapper *
GetForeignDataWrapperExtended(Oid fdwid, uint16 flags);
```

이 함수는 주어진 OID를 가진 외부 데이터 래퍼에 대한 `ForeignDataWrapper` 객체를 반환합니다. `ForeignDataWrapper` 객체에는 FDW의 프로퍼티가 들어 있습니다(자세한 내용은 `foreign/foreign.h` 참고). `flags`는 추가 옵션 집합을 나타내는, 비트 OR로 결합한 비트 마스크입니다. 값으로 `FDW_MISSING_OK`를 지정할 수 있으며, 이 경우 객체가 정의되어 있지 않으면 오류 대신 `NULL` 결과를 호출자에게 반환합니다.

```text
ForeignDataWrapper *
GetForeignDataWrapper(Oid fdwid);
```

이 함수는 주어진 OID를 가진 외부 데이터 래퍼에 대한 `ForeignDataWrapper` 객체를 반환합니다. `ForeignDataWrapper` 객체에는 FDW의 프로퍼티가 들어 있습니다(자세한 내용은 `foreign/foreign.h` 참고).

```text
ForeignServer *
GetForeignServerExtended(Oid serverid, uint16 flags);
```

이 함수는 주어진 OID를 가진 외부 서버에 대한 `ForeignServer` 객체를 반환합니다. `ForeignServer` 객체에는 서버의 프로퍼티가 들어 있습니다(자세한 내용은 `foreign/foreign.h` 참고). `flags`는 추가 옵션 집합을 나타내는, 비트 OR로 결합한 비트 마스크입니다. 값으로 `FSV_MISSING_OK`를 지정할 수 있으며, 이 경우 객체가 정의되어 있지 않으면 오류 대신 `NULL` 결과를 호출자에게 반환합니다.

```text
ForeignServer *
GetForeignServer(Oid serverid);
```

이 함수는 주어진 OID를 가진 외부 서버에 대한 `ForeignServer` 객체를 반환합니다. `ForeignServer` 객체에는 서버의 프로퍼티가 들어 있습니다(자세한 내용은 `foreign/foreign.h` 참고).

```text
UserMapping *
GetUserMapping(Oid userid, Oid serverid);
```

이 함수는 주어진 서버에서 주어진 역할의 사용자 매핑에 대한 `UserMapping` 객체를 반환합니다. (특정 사용자에 대한 매핑이 없으면 `PUBLIC`에 대한 매핑을 반환하고, 그것도 없으면 오류를 발생시킵니다.) `UserMapping` 객체에는 사용자 매핑의 프로퍼티가 들어 있습니다(자세한 내용은 `foreign/foreign.h` 참고).

```text
ForeignTable *
GetForeignTable(Oid relid);
```

이 함수는 주어진 OID를 가진 외부 테이블에 대한 `ForeignTable` 객체를 반환합니다. `ForeignTable` 객체에는 외부 테이블의 프로퍼티가 들어 있습니다(자세한 내용은 `foreign/foreign.h` 참고).

```text
List *
GetForeignColumnOptions(Oid relid, AttrNumber attnum);
```

이 함수는 주어진 외부 테이블 OID와 어트리뷰트 번호를 가진 열의 열별 FDW 옵션을 `DefElem` 목록 형태로 반환합니다. 열에 옵션이 없으면 NIL을 반환합니다.

일부 객체 유형에는 OID 기반 조회 함수 외에 이름 기반 조회 함수도 있습니다.

```text
ForeignDataWrapper *
GetForeignDataWrapperByName(const char *name, bool missing_ok);
```

이 함수는 주어진 이름을 가진 외부 데이터 래퍼에 대한 `ForeignDataWrapper` 객체를 반환합니다. 래퍼를 찾지 못하면 missing_ok가 true인 경우 NULL을 반환하고, 그렇지 않으면 오류를 발생시킵니다.

```text
ForeignServer *
GetForeignServerByName(const char *name, bool missing_ok);
```

이 함수는 주어진 이름을 가진 외부 서버에 대한 `ForeignServer` 객체를 반환합니다. 서버를 찾지 못하면 missing_ok가 true인 경우 NULL을 반환하고, 그렇지 않으면 오류를 발생시킵니다.
