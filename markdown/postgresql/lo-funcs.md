<!-- 원문: https://www.postgresql.org/docs/19/lo-funcs.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 33.4. 서버 측 함수 {#LO-FUNCS}

SQL에서 대용량 객체를 조작하는 데 맞춘 서버 측 함수는 [표 33.1](#LO-FUNCS-TABLE)에 나열되어 있습니다.

<a id="LO-FUNCS-TABLE"></a>**표 33.1. SQL 지향 대용량 객체 함수**

| 함수<br>설명<br>예 |
| --- |
| `lo_from_bytea ( loid oid, data bytea )` → `oid`<br>대용량 객체를 생성하고 그 안에 `data`를 저장합니다. `loid`가 0이면 시스템이 사용되지 않는 OID를 선택하고, 그렇지 않으면 그 OID를 사용합니다(어떤 대용량 객체가 이미 그 OID를 가지고 있으면 오류가 발생합니다). 성공하면 대용량 객체의 OID가 반환됩니다.<br>`lo_from_bytea(0, '\xffffff00')` → `24528` |
| `lo_put ( loid oid, offset bigint, data bytea )` → `void`<br>대용량 객체 안의 주어진 오프셋부터 `data`를 씁니다. 필요하면 대용량 객체가 확장됩니다.<br>`lo_put(24528, 1, '\xaa')` → |
| `lo_get ( loid oid [, offset bigint, length integer ] )` → `bytea`<br>대용량 객체의 내용 또는 그 부분 문자열을 추출합니다.<br>`lo_get(24528, 0, 3)` → `\xffaaff` |

앞에서 설명한 각 클라이언트 측 함수에 대응하는 추가 서버 측 함수가 있습니다. 사실 클라이언트 측 함수는 대부분 동등한 서버 측 함수에 대한 인터페이스일 뿐입니다. SQL 명령을 통해서도 똑같이 편리하게 호출할 수 있는 것은 `lo_creat`, `lo_create`, `lo_unlink`, `lo_import`, `lo_export`입니다. 다음은 이들을 사용하는 예입니다.

```sql
CREATE TABLE image (
    name            text,
    raster          oid
);

SELECT lo_creat(-1);       -- returns OID of new, empty large object

SELECT lo_create(43213);   -- attempts to create large object with OID 43213

SELECT lo_unlink(173454);  -- deletes large object with OID 173454

INSERT INTO image (name, raster)
    VALUES ('beautiful image', lo_import('/etc/motd'));

INSERT INTO image (name, raster)  -- same as above, but specify OID to use
    VALUES ('beautiful image', lo_import('/etc/motd', 68583));

SELECT lo_export(image.raster, '/tmp/motd') FROM image
    WHERE name = 'beautiful image';
```

서버 측 `lo_import`와 `lo_export` 함수는 클라이언트 측의 대응 함수와 상당히 다르게 동작합니다. 이 두 함수는 데이터베이스를 소유한 사용자의 권한을 사용하여 서버의 파일 시스템에서 파일을 읽고 씁니다. 따라서 기본적으로 슈퍼유저만 사용할 수 있도록 제한되어 있습니다. 이와 달리 클라이언트 측 가져오기 및 내보내기 함수는 클라이언트 프로그램의 권한을 사용하여 클라이언트의 파일 시스템에서 파일을 읽고 씁니다. 클라이언트 측 함수에는 해당 대용량 객체를 읽거나 쓰는 권한 외에 어떤 데이터베이스 권한도 필요하지 않습니다.

!!! caution "Caution"

    서버 측 `lo_import`와 `lo_export` 함수의 사용 권한을 슈퍼유저가 아닌 사용자에게 [GRANT](sql-grant.md)할 수 있지만, 보안에 미치는 영향을 신중하게 고려해야 합니다. 이러한 권한을 가진 악의적인 사용자는 이를 이용하여 쉽게 슈퍼유저가 될 수 있고(예를 들어 서버 구성 파일을 다시 써서), 데이터베이스 슈퍼유저 권한 자체를 얻지 않고도 서버의 나머지 파일 시스템을 공격할 수 있습니다. *따라서 이러한 권한을 가진 역할에 대한 접근은 슈퍼유저 역할에 대한 접근만큼 주의 깊게 보호해야 합니다.* 그럼에도 어떤 일상적인 작업에 서버 측 `lo_import`나 `lo_export`를 사용해야 한다면, 실수로 인한 피해의 위험을 줄이는 데 도움이 되므로 완전한 슈퍼유저 권한을 가진 역할보다 이러한 권한을 가진 역할을 사용하는 것이 더 안전합니다.

`lo_read`와 `lo_write`의 기능도 서버 측 호출을 통해 사용할 수 있지만, 서버 측 함수의 이름은 밑줄이 들어 있지 않다는 점에서 클라이언트 측 인터페이스와 다릅니다. 이 함수들은 `loread`와 `lowrite`로 호출해야 합니다.
