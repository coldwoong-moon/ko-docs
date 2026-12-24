<!-- 원문: https://www.postgresql.org/docs/19/contrib.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 부록 F. 추가로 제공되는 모듈과 확장 {#CONTRIB}

이 부록과 다음 부록에는 PostgreSQL 배포판의 `contrib` 디렉터리에 있는 선택적 구성 요소에 관한 정보가 들어 있습니다. 여기에는 이식 도구, 분석 유틸리티, 그리고 핵심 PostgreSQL 시스템의 일부가 아닌 플러그인 기능이 포함됩니다. 이들이 분리되어 있는 주된 이유는 제한된 대상을 다루거나 주 소스 트리의 일부가 되기에는 너무 실험적이기 때문입니다. 그렇다고 해서 유용하지 않다는 뜻은 아닙니다.

이 부록은 `contrib`에 있는 확장과 그 밖의 서버 플러그인 모듈 라이브러리를 다룹니다. [부록 G](https://www.postgresql.org/docs/19/contrib-prog.html)는 유틸리티 프로그램을 다룹니다.

소스 배포판에서 빌드할 때 이 선택적 구성 요소들은 "world" 타깃을 빌드하지 않는 한 자동으로 빌드되지 않습니다([2](install-make.md#BUILD)단계 참고). 다음을 실행하면 이들을 모두 빌드하고 설치할 수 있습니다.

```text
make
make install
```

이는 구성이 완료된 소스 트리의 `contrib` 디렉터리에서 실행합니다. 선택한 모듈 하나만 빌드하고 설치하려면 그 모듈의 하위 디렉터리에서 똑같이 하면 됩니다. 많은 모듈에는 회귀 테스트가 있으며, 설치하기 전에는 다음과 같이 실행할 수 있습니다.

```text
make check
```

또는 다음과 같이 실행할 수 있습니다.

```text
make installcheck
```

이 방법은 PostgreSQL 서버가 실행 중일 때 사용합니다.

미리 패키지로 만들어진 버전의 PostgreSQL을 사용하는 경우, 이 구성 요소들은 보통 `postgresql-contrib`과 같은 별도의 하위 패키지로 제공됩니다.

많은 구성 요소는 *확장*으로 패키징된 새로운 사용자 정의 함수, 연산자, 타입을 제공합니다. 이러한 확장 중 하나를 사용하려면 코드를 설치한 후 데이터베이스 시스템에 새 SQL 객체를 등록해야 합니다. 이는 [CREATE EXTENSION](sql-createextension.md) 명령을 실행하여 수행합니다. 새로운 데이터베이스에서는 간단히 다음과 같이 할 수 있습니다.

```sql
CREATE EXTENSION extension_name;
```

이 명령은 새 SQL 객체를 현재 데이터베이스에만 등록하므로, 확장의 기능을 사용하려는 모든 데이터베이스에서 실행해야 합니다. 또는 데이터베이스 `template1`에서 실행하면 이후에 생성되는 데이터베이스에 확장이 기본적으로 복사됩니다.

모든 확장에서 `CREATE EXTENSION` 명령은 데이터베이스 슈퍼유저가 실행해야 합니다. 다만 확장이 "신뢰할 수 있는" 것으로 간주되는 경우는 예외입니다. 신뢰할 수 있는 확장은 현재 데이터베이스에 대한 `CREATE` 권한이 있는 모든 사용자가 실행할 수 있습니다. 신뢰할 수 있는 확장은 이어지는 절에서 그렇다고 표시되어 있습니다. 일반적으로 신뢰할 수 있는 확장은 데이터베이스 외부의 기능에 대한 접근을 제공할 수 없는 확장입니다.

기본 설치에서 신뢰할 수 있는 확장은 다음과 같습니다.

-   [btree_gin](btree-gin.md)
-   [btree_gist](btree-gist.md)
-   [citext](citext.md)
-   [cube](https://www.postgresql.org/docs/19/cube.html)
-   [dict_int](dict-int.md)
-   [fuzzystrmatch](fuzzystrmatch.md)
-   [hstore](hstore.md)
-   [intarray](intarray.md)
-   [isn](https://www.postgresql.org/docs/19/isn.html)
-   [lo](https://www.postgresql.org/docs/19/lo.html)
-   [ltree](ltree.md)
-   [pgcrypto](pgcrypto.md)
-   [pg_trgm](pgtrgm.md)
-   [seg](https://www.postgresql.org/docs/19/seg.html)
-   [tablefunc](tablefunc.md)
-   [tcn](https://www.postgresql.org/docs/19/tcn.html)
-   [tsm_system_rows](tsm-system-rows.md)
-   [tsm_system_time](tsm-system-time.md)
-   [unaccent](unaccent.md)
-   [uuid-ossp](uuid-ossp.md)

많은 확장은 객체를 원하는 스키마에 설치할 수 있게 해 줍니다. 그렇게 하려면 `CREATE EXTENSION` 명령에 `SCHEMA schema_name`을 추가하세요. 기본적으로 객체는 현재 생성 대상 스키마에 배치되며, 그 기본값은 `public`입니다.

하지만 이 구성 요소 중 일부는 이런 의미의 "확장"이 아니라 다른 방식으로, 예를 들어 [shared_preload_libraries](runtime-config-client.md#GUC-SHARED-PRELOAD-LIBRARIES)를 통해 서버에 로드된다는 점에 유의하세요. 자세한 내용은 각 구성 요소의 문서를 참고하세요.

**목차**

-   [F.1. amcheck: 테이블과 인덱스의 일관성을 검증하는 도구](amcheck.md)
    -   [F.1.1. 함수](amcheck.md#AMCHECK-FUNCTIONS)
    -   [F.1.2. 선택적 `heapallindexed` 검증](amcheck.md#AMCHECK-OPTIONAL-HEAPALLINDEXED-VERIFICATION)
    -   [F.1.3. `amcheck`를 효과적으로 사용하기](amcheck.md#AMCHECK-USING-AMCHECK-EFFECTIVELY)
    -   [F.1.4. 손상 복구하기](amcheck.md#AMCHECK-REPAIRING-CORRUPTION)
-   [F.2. auth_delay: 인증 실패 시 일시 중지](https://www.postgresql.org/docs/19/auth-delay.html)
    -   [F.2.1. 구성 매개변수](https://www.postgresql.org/docs/19/auth-delay.html#AUTH-DELAY-CONFIGURATION-PARAMETERS)
    -   [F.2.2. 저자](https://www.postgresql.org/docs/19/auth-delay.html#AUTH-DELAY-AUTHOR)
-   [F.3. auto_explain: 느린 쿼리의 실행 플랜 로깅](auto-explain.md)
    -   [F.3.1. 구성 매개변수](auto-explain.md#AUTO-EXPLAIN-CONFIGURATION-PARAMETERS)
    -   [F.3.2. 예제](auto-explain.md#AUTO-EXPLAIN-EXAMPLE)
    -   [F.3.3. 저자](auto-explain.md#AUTO-EXPLAIN-AUTHOR)
-   [F.4. basebackup_to_shell: 예제 "shell" pg_basebackup 모듈](https://www.postgresql.org/docs/19/basebackup-to-shell.html)
    -   [F.4.1. 구성 매개변수](https://www.postgresql.org/docs/19/basebackup-to-shell.html#BASEBACKUP-TO-SHELL-CONFIGURATION-PARAMETERS)
    -   [F.4.2. 저자](https://www.postgresql.org/docs/19/basebackup-to-shell.html#BASEBACKUP-TO-SHELL-AUTHOR)
-   [F.5. basic_archive: 예제 WAL 아카이브 모듈](https://www.postgresql.org/docs/19/basic-archive.html)
    -   [F.5.1. 구성 매개변수](https://www.postgresql.org/docs/19/basic-archive.html#BASIC-ARCHIVE-CONFIGURATION-PARAMETERS)
    -   [F.5.2. 참고](https://www.postgresql.org/docs/19/basic-archive.html#BASIC-ARCHIVE-NOTES)
    -   [F.5.3. 저자](https://www.postgresql.org/docs/19/basic-archive.html#BASIC-ARCHIVE-AUTHOR)
-   [F.6. bloom: 블룸 필터 인덱스 접근 메서드](bloom.md)
    -   [F.6.1. 매개변수](bloom.md#BLOOM-PARAMETERS)
    -   [F.6.2. 예제](bloom.md#BLOOM-EXAMPLES)
    -   [F.6.3. 연산자 클래스 인터페이스](bloom.md#BLOOM-OPERATOR-CLASS-INTERFACE)
    -   [F.6.4. 한계](bloom.md#BLOOM-LIMITATIONS)
    -   [F.6.5. 저자](bloom.md#BLOOM-AUTHORS)
-   [F.7. btree_gin: B-tree 동작을 하는 GIN 연산자 클래스](btree-gin.md)
    -   [F.7.1. 사용 예](btree-gin.md#BTREE-GIN-EXAMPLE-USAGE)
    -   [F.7.2. 저자](btree-gin.md#BTREE-GIN-AUTHORS)
-   [F.8. btree_gist: B-tree 동작을 하는 GiST 연산자 클래스](btree-gist.md)
    -   [F.8.1. 사용 예](btree-gist.md#BTREE-GIST-EXAMPLE-USAGE)
    -   [F.8.2. `inet`/`cidr` 열의 `btree_gist` 인덱스](btree-gist.md#BTREE-GIST-INET-INDEXES)
    -   [F.8.3. 저자](btree-gist.md#BTREE-GIST-AUTHORS)
-   [F.9. citext: 대소문자를 구분하지 않는 문자열 타입](citext.md)
    -   [F.9.1. 근거](citext.md#CITEXT-RATIONALE)
    -   [F.9.2. 사용 방법](citext.md#CITEXT-HOW-TO-USE-IT)
    -   [F.9.3. 문자열 비교 동작](citext.md#CITEXT-STRING-COMPARISON-BEHAVIOR)
    -   [F.9.4. 한계](citext.md#CITEXT-LIMITATIONS)
    -   [F.9.5. 저자](citext.md#CITEXT-AUTHOR)
-   [F.10. cube: 다차원 큐브 데이터 타입](https://www.postgresql.org/docs/19/cube.html)
    -   [F.10.1. 구문](https://www.postgresql.org/docs/19/cube.html#CUBE-SYNTAX)
    -   [F.10.2. 정밀도](https://www.postgresql.org/docs/19/cube.html#CUBE-PRECISION)
    -   [F.10.3. 사용법](https://www.postgresql.org/docs/19/cube.html#CUBE-USAGE)
    -   [F.10.4. 기본값](https://www.postgresql.org/docs/19/cube.html#CUBE-DEFAULTS)
    -   [F.10.5. 참고](https://www.postgresql.org/docs/19/cube.html#CUBE-NOTES)
    -   [F.10.6. 감사의 말](https://www.postgresql.org/docs/19/cube.html#CUBE-CREDITS)
-   [F.11. dblink: 다른 PostgreSQL 데이터베이스에 연결](https://www.postgresql.org/docs/19/dblink.html)
    -   [dblink_connect](https://www.postgresql.org/docs/19/contrib-dblink-connect.html): 원격 데이터베이스에 대한 지속 연결을 엽니다
    -   [dblink_connect_u](https://www.postgresql.org/docs/19/contrib-dblink-connect-u.html): 원격 데이터베이스에 대한 지속 연결을 안전하지 않은 방식으로 엽니다
    -   [dblink_disconnect](https://www.postgresql.org/docs/19/contrib-dblink-disconnect.html): 원격 데이터베이스에 대한 지속 연결을 닫습니다
    -   [dblink](https://www.postgresql.org/docs/19/contrib-dblink-function.html): 원격 데이터베이스에서 쿼리를 실행합니다
    -   [dblink_exec](https://www.postgresql.org/docs/19/contrib-dblink-exec.html): 원격 데이터베이스에서 명령을 실행합니다
    -   [dblink_open](https://www.postgresql.org/docs/19/contrib-dblink-open.html): 원격 데이터베이스에서 커서를 엽니다
    -   [dblink_fetch](https://www.postgresql.org/docs/19/contrib-dblink-fetch.html): 원격 데이터베이스의 열린 커서에서 행을 반환합니다
    -   [dblink_close](https://www.postgresql.org/docs/19/contrib-dblink-close.html): 원격 데이터베이스의 커서를 닫습니다
    -   [dblink_get_connections](https://www.postgresql.org/docs/19/contrib-dblink-get-connections.html): 열려 있는 모든 이름 있는 dblink 연결의 이름을 반환합니다
    -   [dblink_error_message](https://www.postgresql.org/docs/19/contrib-dblink-error-message.html): 이름 있는 연결의 마지막 오류 메시지를 가져옵니다
    -   [dblink_send_query](https://www.postgresql.org/docs/19/contrib-dblink-send-query.html): 원격 데이터베이스에 비동기 쿼리를 보냅니다
    -   [dblink_is_busy](https://www.postgresql.org/docs/19/contrib-dblink-is-busy.html): 연결이 비동기 쿼리로 사용 중인지 확인합니다
    -   [dblink_get_notify](https://www.postgresql.org/docs/19/contrib-dblink-get-notify.html): 연결의 비동기 알림을 가져옵니다
    -   [dblink_get_result](https://www.postgresql.org/docs/19/contrib-dblink-get-result.html): 비동기 쿼리 결과를 가져옵니다
    -   [dblink_cancel_query](https://www.postgresql.org/docs/19/contrib-dblink-cancel-query.html): 이름 있는 연결의 활성 쿼리를 취소합니다
    -   [dblink_get_pkey](https://www.postgresql.org/docs/19/contrib-dblink-get-pkey.html): 릴레이션의 기본 키 필드의 위치와 필드 이름을 반환합니다
    -   [dblink_build_sql_insert](https://www.postgresql.org/docs/19/contrib-dblink-build-sql-insert.html): 로컬 튜플을 사용하고 기본 키 필드 값을 제공된 다른 값으로 바꾸어 INSERT 문을 만듭니다
    -   [dblink_build_sql_delete](https://www.postgresql.org/docs/19/contrib-dblink-build-sql-delete.html): 기본 키 필드 값에 제공된 값을 사용하여 DELETE 문을 만듭니다
    -   [dblink_build_sql_update](https://www.postgresql.org/docs/19/contrib-dblink-build-sql-update.html): 로컬 튜플을 사용하고 기본 키 필드 값을 제공된 다른 값으로 바꾸어 UPDATE 문을 만듭니다
-   [F.12. dict_int: 정수용 예제 전문 검색 사전](dict-int.md)
    -   [F.12.1. 구성](dict-int.md#DICT-INT-CONFIG)
    -   [F.12.2. 사용법](dict-int.md#DICT-INT-USAGE)
-   [F.13. dict_xsyn: 예제 동의어 전문 검색 사전](dict-xsyn.md)
    -   [F.13.1. 구성](dict-xsyn.md#DICT-XSYN-CONFIG)
    -   [F.13.2. 사용법](dict-xsyn.md#DICT-XSYN-USAGE)
-   [F.14. earthdistance: 대권 거리 계산](https://www.postgresql.org/docs/19/earthdistance.html)
    -   [F.14.1. 큐브 기반 지구 거리](https://www.postgresql.org/docs/19/earthdistance.html#EARTHDISTANCE-CUBE-BASED)
    -   [F.14.2. 점 기반 지구 거리](https://www.postgresql.org/docs/19/earthdistance.html#EARTHDISTANCE-POINT-BASED)
-   [F.15. file_fdw: 서버 파일 시스템의 데이터 파일에 접근](file-fdw.md)
-   [F.16. fuzzystrmatch: 문자열의 유사도와 거리 결정](fuzzystrmatch.md)
    -   [F.16.1. Soundex](fuzzystrmatch.md#FUZZYSTRMATCH-SOUNDEX)
    -   [F.16.2. Daitch-Mokotoff Soundex](fuzzystrmatch.md#FUZZYSTRMATCH-DAITCH-MOKOTOFF)
    -   [F.16.3. Levenshtein](fuzzystrmatch.md#FUZZYSTRMATCH-LEVENSHTEIN)
    -   [F.16.4. Metaphone](fuzzystrmatch.md#FUZZYSTRMATCH-METAPHONE)
    -   [F.16.5. Double Metaphone](fuzzystrmatch.md#FUZZYSTRMATCH-DOUBLE-METAPHONE)
-   [F.17. hstore: hstore 키/값 데이터 타입](hstore.md)
    -   [F.17.1. `hstore` 외부 표현](hstore.md#HSTORE-EXTERNAL-REP)
    -   [F.17.2. `hstore` 연산자와 함수](hstore.md#HSTORE-OPS-FUNCS)
    -   [F.17.3. 인덱스](hstore.md#HSTORE-INDEXES)
    -   [F.17.4. 예제](hstore.md#HSTORE-EXAMPLES)
    -   [F.17.5. 통계](hstore.md#HSTORE-STATISTICS)
    -   [F.17.6. 호환성](hstore.md#HSTORE-COMPATIBILITY)
    -   [F.17.7. 변환](hstore.md#HSTORE-TRANSFORMS)
    -   [F.17.8. 저자](hstore.md#HSTORE-AUTHORS)
-   [F.18. intagg: 정수 집계기와 열거기](https://www.postgresql.org/docs/19/intagg.html)
    -   [F.18.1. 함수](https://www.postgresql.org/docs/19/intagg.html#INTAGG-FUNCTIONS)
    -   [F.18.2. 사용 예시](https://www.postgresql.org/docs/19/intagg.html#INTAGG-SAMPLES)
-   [F.19. intarray: 정수 배열 조작](intarray.md)
    -   [F.19.1. `intarray` 함수와 연산자](intarray.md#INTARRAY-FUNCS-OPS)
    -   [F.19.2. 인덱스 지원](intarray.md#INTARRAY-INDEX)
    -   [F.19.3. 예제](intarray.md#INTARRAY-EXAMPLE)
    -   [F.19.4. 벤치마크](intarray.md#INTARRAY-BENCHMARK)
    -   [F.19.5. 저자](intarray.md#INTARRAY-AUTHORS)
-   [F.20. isn: 국제 표준 번호(ISBN, EAN, UPC 등)를 위한 데이터 타입](https://www.postgresql.org/docs/19/isn.html)
    -   [F.20.1. 데이터 타입](https://www.postgresql.org/docs/19/isn.html#ISN-DATA-TYPES)
    -   [F.20.2. 캐스트](https://www.postgresql.org/docs/19/isn.html#ISN-CASTS)
    -   [F.20.3. 함수와 연산자](https://www.postgresql.org/docs/19/isn.html#ISN-FUNCS-OPS)
    -   [F.20.4. 구성 매개변수](https://www.postgresql.org/docs/19/isn.html#ISN-CONFIGURATION-PARAMETERS)
    -   [F.20.5. 예제](https://www.postgresql.org/docs/19/isn.html#ISN-EXAMPLES)
    -   [F.20.6. 참고 문헌](https://www.postgresql.org/docs/19/isn.html#ISN-BIBLIOGRAPHY)
    -   [F.20.7. 저자](https://www.postgresql.org/docs/19/isn.html#ISN-AUTHOR)
-   [F.21. lo: 대형 객체 관리](https://www.postgresql.org/docs/19/lo.html)
    -   [F.21.1. 근거](https://www.postgresql.org/docs/19/lo.html#LO-RATIONALE)
    -   [F.21.2. 사용 방법](https://www.postgresql.org/docs/19/lo.html#LO-HOW-TO-USE)
    -   [F.21.3. 한계](https://www.postgresql.org/docs/19/lo.html#LO-LIMITATIONS)
    -   [F.21.4. 저자](https://www.postgresql.org/docs/19/lo.html#LO-AUTHOR)
-   [F.22. ltree: 계층적 트리 형태의 데이터 타입](ltree.md)
    -   [F.22.1. 정의](ltree.md#LTREE-DEFINITIONS)
    -   [F.22.2. 연산자와 함수](ltree.md#LTREE-OPS-FUNCS)
    -   [F.22.3. 인덱스](ltree.md#LTREE-INDEXES)
    -   [F.22.4. 예제](ltree.md#LTREE-EXAMPLE)
    -   [F.22.5. 변환](ltree.md#LTREE-TRANSFORMS)
    -   [F.22.6. 저자](ltree.md#LTREE-AUTHORS)
-   [F.23. pageinspect: 데이터베이스 페이지의 저수준 검사](https://www.postgresql.org/docs/19/pageinspect.html)
    -   [F.23.1. 일반 함수](https://www.postgresql.org/docs/19/pageinspect.html#PAGEINSPECT-GENERAL-FUNCS)
    -   [F.23.2. 힙 함수](https://www.postgresql.org/docs/19/pageinspect.html#PAGEINSPECT-HEAP-FUNCS)
    -   [F.23.3. B-Tree 함수](https://www.postgresql.org/docs/19/pageinspect.html#PAGEINSPECT-B-TREE-FUNCS)
    -   [F.23.4. BRIN 함수](https://www.postgresql.org/docs/19/pageinspect.html#PAGEINSPECT-BRIN-FUNCS)
    -   [F.23.5. GIN 함수](https://www.postgresql.org/docs/19/pageinspect.html#PAGEINSPECT-GIN-FUNCS)
    -   [F.23.6. GiST 함수](https://www.postgresql.org/docs/19/pageinspect.html#PAGEINSPECT-GIST-FUNCS)
    -   [F.23.7. 해시 함수](https://www.postgresql.org/docs/19/pageinspect.html#PAGEINSPECT-HASH-FUNCS)
-   [F.24. passwordcheck: 비밀번호 강도 검증](https://www.postgresql.org/docs/19/passwordcheck.html)
    -   [F.24.1. 구성 매개변수](https://www.postgresql.org/docs/19/passwordcheck.html#PASSWORDCHECK-CONFIGURATION-PARAMETERS)
-   [F.25. pg_buffercache: PostgreSQL 버퍼 캐시 상태 검사](pgbuffercache.md)
    -   [F.25.1. `pg_buffercache` 뷰](pgbuffercache.md#PGBUFFERCACHE-PG-BUFFERCACHE)
    -   [F.25.2. `pg_buffercache_os_pages` 뷰](pgbuffercache.md#PGBUFFERCACHE-PG-BUFFERCACHE-OS-PAGES)
    -   [F.25.3. `pg_buffercache_numa` 뷰](pgbuffercache.md#PGBUFFERCACHE-PG-BUFFERCACHE-NUMA)
    -   [F.25.4. `pg_buffercache_summary()` 함수](pgbuffercache.md#PGBUFFERCACHE-SUMMARY)
    -   [F.25.5. `pg_buffercache_usage_counts()` 함수](pgbuffercache.md#PGBUFFERCACHE-USAGE-COUNTS)
    -   [F.25.6. `pg_buffercache_evict()` 함수](pgbuffercache.md#PGBUFFERCACHE-PG-BUFFERCACHE-EVICT)
    -   [F.25.7. `pg_buffercache_evict_relation()` 함수](pgbuffercache.md#PGBUFFERCACHE-PG-BUFFERCACHE-EVICT-RELATION)
    -   [F.25.8. `pg_buffercache_evict_all()` 함수](pgbuffercache.md#PGBUFFERCACHE-PG-BUFFERCACHE-EVICT-ALL)
    -   [F.25.9. `pg_buffercache_mark_dirty()` 함수](pgbuffercache.md#PGBUFFERCACHE-PG-BUFFERCACHE-MARK-DIRTY)
    -   [F.25.10. `pg_buffercache_mark_dirty_relation()` 함수](pgbuffercache.md#PGBUFFERCACHE-PG-BUFFERCACHE-MARK-DIRTY-RELATION)
    -   [F.25.11. `pg_buffercache_mark_dirty_all()` 함수](pgbuffercache.md#PGBUFFERCACHE-PG-BUFFERCACHE-MARK-DIRTY-ALL)
    -   [F.25.12. 출력 예](pgbuffercache.md#PGBUFFERCACHE-SAMPLE-OUTPUT)
    -   [F.25.13. 저자](pgbuffercache.md#PGBUFFERCACHE-AUTHORS)
-   [F.26. pgcrypto: 암호화 함수](pgcrypto.md)
    -   [F.26.1. 일반 해싱 함수](pgcrypto.md#PGCRYPTO-GENERAL-HASHING-FUNCS)
    -   [F.26.2. 비밀번호 해싱 함수](pgcrypto.md#PGCRYPTO-PASSWORD-HASHING-FUNCS)
    -   [F.26.3. PGP 암호화 함수](pgcrypto.md#PGCRYPTO-PGP-ENC-FUNCS)
    -   [F.26.4. 원시 암호화 함수](pgcrypto.md#PGCRYPTO-RAW-ENC-FUNCS)
    -   [F.26.5. 난수 데이터 함수](pgcrypto.md#PGCRYPTO-RANDOM-DATA-FUNCS)
    -   [F.26.6. OpenSSL 지원 함수](pgcrypto.md#PGCRYPTO-OPENSSL-SUPPORT-FUNCS)
    -   [F.26.7. 구성 매개변수](pgcrypto.md#PGCRYPTO-CONFIGURATION-PARAMETERS)
    -   [F.26.8. 참고](pgcrypto.md#PGCRYPTO-NOTES)
    -   [F.26.9. 저자](pgcrypto.md#PGCRYPTO-AUTHOR)
-   [F.27. pg_freespacemap: 여유 공간 맵 검사](pgfreespacemap.md)
    -   [F.27.1. 함수](pgfreespacemap.md#PGFREESPACEMAP-FUNCS)
    -   [F.27.2. 출력 예](pgfreespacemap.md#PGFREESPACEMAP-SAMPLE-OUTPUT)
    -   [F.27.3. 저자](pgfreespacemap.md#PGFREESPACEMAP-AUTHOR)
-   [F.28. pg_logicalinspect: 논리적 디코딩 구성 요소 검사](https://www.postgresql.org/docs/19/pglogicalinspect.html)
    -   [F.28.1. 함수](https://www.postgresql.org/docs/19/pglogicalinspect.html#PGLOGICALINSPECT-FUNCS)
    -   [F.28.2. 저자](https://www.postgresql.org/docs/19/pglogicalinspect.html#PGLOGICALINSPECT-AUTHOR)
-   [F.29. pg_overexplain: EXPLAIN이 더 많은 세부 정보를 덤프하도록 허용](https://www.postgresql.org/docs/19/pgoverexplain.html)
    -   [F.29.1. EXPLAIN (DEBUG)](https://www.postgresql.org/docs/19/pgoverexplain.html#PGOVEREXPLAIN-DEBUG)
    -   [F.29.2. EXPLAIN (RANGE_TABLE)](https://www.postgresql.org/docs/19/pgoverexplain.html#PGOVEREXPLAIN-RANGE-TABLE)
    -   [F.29.3. 저자](https://www.postgresql.org/docs/19/pgoverexplain.html#PGOVEREXPLAIN-AUTHOR)
-   [F.30. pg_plan_advice: 플래너가 올바른 플랜을 얻도록 지원](https://www.postgresql.org/docs/19/pgplanadvice.html)
    -   [F.30.1. 시작하기](https://www.postgresql.org/docs/19/pgplanadvice.html#PGPLANADVICE-GETTING-STARTED)
    -   [F.30.2. 동작 방식](https://www.postgresql.org/docs/19/pgplanadvice.html#PGPLANADVICE-HOW-IT-WORKS)
    -   [F.30.3. 조언 대상](https://www.postgresql.org/docs/19/pgplanadvice.html#PGPLANADVICE-TARGETS)
    -   [F.30.4. 조언 태그](https://www.postgresql.org/docs/19/pgplanadvice.html#PGPLANADVICE-TAGS)
    -   [F.30.5. 조언 피드백](https://www.postgresql.org/docs/19/pgplanadvice.html#PGPLANADVICE-FEEDBACK)
    -   [F.30.6. 구성 매개변수](https://www.postgresql.org/docs/19/pgplanadvice.html#PGPLANADVICE-CONFIG-PARAMS)
    -   [F.30.7. 한계](https://www.postgresql.org/docs/19/pgplanadvice.html#PGPLANADVICE-LIMITATIONS)
    -   [F.30.8. 저자](https://www.postgresql.org/docs/19/pgplanadvice.html#PGPLANADVICE-AUTHOR)
-   [F.31. pg_prewarm: 릴레이션 데이터를 버퍼 캐시에 미리 로드](pgprewarm.md)
    -   [F.31.1. 함수](pgprewarm.md#PGPREWARM-FUNCS)
    -   [F.31.2. 구성 매개변수](pgprewarm.md#PGPREWARM-CONFIG-PARAMS)
    -   [F.31.3. 저자](pgprewarm.md#PGPREWARM-AUTHOR)
-   [F.32. pgrowlocks: 테이블의 행 잠금 정보 표시](pgrowlocks.md)
    -   [F.32.1. 개요](pgrowlocks.md#PGROWLOCKS-OVERVIEW)
    -   [F.32.2. 출력 예](pgrowlocks.md#PGROWLOCKS-SAMPLE-OUTPUT)
    -   [F.32.3. 저자](pgrowlocks.md#PGROWLOCKS-AUTHOR)
-   [F.33. pg_stash_advice: 플랜 조언을 저장하고 자동으로 적용](https://www.postgresql.org/docs/19/pgstashadvice.html)
    -   [F.33.1. 함수](https://www.postgresql.org/docs/19/pgstashadvice.html#PGSTASHADVICE-FUNCTIONS)
    -   [F.33.2. 구성 매개변수](https://www.postgresql.org/docs/19/pgstashadvice.html#PGSTASHADVICE-CONFIG-PARAMS)
    -   [F.33.3. 저자](https://www.postgresql.org/docs/19/pgstashadvice.html#PGSTASHADVICE-AUTHOR)
-   [F.34. pg_stat_statements: SQL 계획 수립과 실행 통계 추적](pgstatstatements.md)
    -   [F.34.1. `pg_stat_statements` 뷰](pgstatstatements.md#PGSTATSTATEMENTS-PG-STAT-STATEMENTS)
    -   [F.34.2. `pg_stat_statements_info` 뷰](pgstatstatements.md#PGSTATSTATEMENTS-PG-STAT-STATEMENTS-INFO)
    -   [F.34.3. 함수](pgstatstatements.md#PGSTATSTATEMENTS-FUNCS)
    -   [F.34.4. 구성 매개변수](pgstatstatements.md#PGSTATSTATEMENTS-CONFIG-PARAMS)
    -   [F.34.5. 출력 예](pgstatstatements.md#PGSTATSTATEMENTS-SAMPLE-OUTPUT)
    -   [F.34.6. 저자](pgstatstatements.md#PGSTATSTATEMENTS-AUTHORS)
-   [F.35. pgstattuple: 튜플 수준 통계 얻기](pgstattuple.md)
    -   [F.35.1. 함수](pgstattuple.md#PGSTATTUPLE-FUNCS)
    -   [F.35.2. 저자](pgstattuple.md#PGSTATTUPLE-AUTHORS)
-   [F.36. pg_surgery: 릴레이션 데이터에 저수준 수술 수행](https://www.postgresql.org/docs/19/pgsurgery.html)
    -   [F.36.1. 함수](https://www.postgresql.org/docs/19/pgsurgery.html#PGSURGERY-FUNCS)
    -   [F.36.2. 저자](https://www.postgresql.org/docs/19/pgsurgery.html#PGSURGERY-AUTHORS)
-   [F.37. pg_trgm: 트라이그램 일치를 사용한 텍스트 유사도 지원](pgtrgm.md)
    -   [F.37.1. 트라이그램(또는 트라이그래프) 개념](pgtrgm.md#PGTRGM-CONCEPTS)
    -   [F.37.2. 함수와 연산자](pgtrgm.md#PGTRGM-FUNCS-OPS)
    -   [F.37.3. GUC 매개변수](pgtrgm.md#PGTRGM-GUC)
    -   [F.37.4. 인덱스 지원](pgtrgm.md#PGTRGM-INDEX)
    -   [F.37.5. 텍스트 검색 통합](pgtrgm.md#PGTRGM-TEXT-SEARCH)
    -   [F.37.6. 참조 대상](pgtrgm.md#PGTRGM-REFERENCES)
    -   [F.37.7. 저자](pgtrgm.md#PGTRGM-AUTHORS)
-   [F.38. pg_visibility: 가시성 맵 정보와 유틸리티](pgvisibility.md)
    -   [F.38.1. 함수](pgvisibility.md#PGVISIBILITY-FUNCS)
    -   [F.38.2. 저자](pgvisibility.md#PGVISIBILITY-AUTHOR)
-   [F.39. pg_walinspect: 저수준 WAL 검사](https://www.postgresql.org/docs/19/pgwalinspect.html)
    -   [F.39.1. 일반 함수](https://www.postgresql.org/docs/19/pgwalinspect.html#PGWALINSPECT-FUNCS)
    -   [F.39.2. 저자](https://www.postgresql.org/docs/19/pgwalinspect.html#PGWALINSPECT-AUTHOR)
-   [F.40. postgres_fdw: 외부 PostgreSQL 서버에 저장된 데이터에 접근](postgres-fdw.md)
    -   [F.40.1. postgres_fdw의 FDW 옵션](postgres-fdw.md#POSTGRES-FDW-OPTIONS)
    -   [F.40.2. 함수](postgres-fdw.md#POSTGRES-FDW-FUNCTIONS)
    -   [F.40.3. 연결 관리](postgres-fdw.md#POSTGRES-FDW-CONNECTION-MANAGEMENT)
    -   [F.40.4. 구독 관리](postgres-fdw.md#POSTGRES-FDW-SERVER-SUBSCRIPTION)
    -   [F.40.5. 트랜잭션 관리](postgres-fdw.md#POSTGRES-FDW-TRANSACTION-MANAGEMENT)
    -   [F.40.6. 원격 쿼리 최적화](postgres-fdw.md#POSTGRES-FDW-REMOTE-QUERY-OPTIMIZATION)
    -   [F.40.7. 원격 쿼리 실행 환경](postgres-fdw.md#POSTGRES-FDW-REMOTE-QUERY-EXECUTION-ENVIRONMENT)
    -   [F.40.8. 버전 간 호환성](postgres-fdw.md#POSTGRES-FDW-CROSS-VERSION-COMPATIBILITY)
    -   [F.40.9. 대기 이벤트](postgres-fdw.md#POSTGRES-FDW-WAIT-EVENTS)
    -   [F.40.10. 구성 매개변수](postgres-fdw.md#POSTGRES-FDW-CONFIGURATION-PARAMETERS)
    -   [F.40.11. 예제](postgres-fdw.md#POSTGRES-FDW-EXAMPLES)
    -   [F.40.12. 저자](postgres-fdw.md#POSTGRES-FDW-AUTHOR)
-   [F.41. seg: 선분 또는 부동소수점 구간을 위한 데이터 타입](https://www.postgresql.org/docs/19/seg.html)
    -   [F.41.1. 근거](https://www.postgresql.org/docs/19/seg.html#SEG-RATIONALE)
    -   [F.41.2. 구문](https://www.postgresql.org/docs/19/seg.html#SEG-SYNTAX)
    -   [F.41.3. 정밀도](https://www.postgresql.org/docs/19/seg.html#SEG-PRECISION)
    -   [F.41.4. 사용법](https://www.postgresql.org/docs/19/seg.html#SEG-USAGE)
    -   [F.41.5. 참고](https://www.postgresql.org/docs/19/seg.html#SEG-NOTES)
    -   [F.41.6. 감사의 말](https://www.postgresql.org/docs/19/seg.html#SEG-CREDITS)
-   [F.42. sepgsql: SELinux 기반, 레이블 기반 강제 접근 제어(MAC) 보안 모듈](https://www.postgresql.org/docs/19/sepgsql.html)
    -   [F.42.1. 개요](https://www.postgresql.org/docs/19/sepgsql.html#SEPGSQL-OVERVIEW)
    -   [F.42.2. 설치](https://www.postgresql.org/docs/19/sepgsql.html#SEPGSQL-INSTALLATION)
    -   [F.42.3. 회귀 테스트](https://www.postgresql.org/docs/19/sepgsql.html#SEPGSQL-REGRESSION)
    -   [F.42.4. GUC 매개변수](https://www.postgresql.org/docs/19/sepgsql.html#SEPGSQL-PARAMETERS)
    -   [F.42.5. 기능](https://www.postgresql.org/docs/19/sepgsql.html#SEPGSQL-FEATURES)
    -   [F.42.6. Sepgsql 함수](https://www.postgresql.org/docs/19/sepgsql.html#SEPGSQL-FUNCTIONS)
    -   [F.42.7. 한계](https://www.postgresql.org/docs/19/sepgsql.html#SEPGSQL-LIMITATIONS)
    -   [F.42.8. 외부 자료](https://www.postgresql.org/docs/19/sepgsql.html#SEPGSQL-RESOURCES)
    -   [F.42.9. 저자](https://www.postgresql.org/docs/19/sepgsql.html#SEPGSQL-AUTHOR)
-   [F.43. spi: 서버 프로그래밍 인터페이스 기능/예제](https://www.postgresql.org/docs/19/contrib-spi.html)
    -   [F.43.1. refint: 참조 무결성을 구현하는 함수](https://www.postgresql.org/docs/19/contrib-spi.html#CONTRIB-SPI-REFINT)
    -   [F.43.2. autoinc: 필드를 자동 증가시키는 함수](https://www.postgresql.org/docs/19/contrib-spi.html#CONTRIB-SPI-AUTOINC)
    -   [F.43.3. insert_username: 누가 테이블을 변경했는지 추적하는 함수](https://www.postgresql.org/docs/19/contrib-spi.html#CONTRIB-SPI-INSERT-USERNAME)
    -   [F.43.4. moddatetime: 마지막 수정 시각을 추적하는 함수](https://www.postgresql.org/docs/19/contrib-spi.html#CONTRIB-SPI-MODDATETIME)
-   [F.44. sslinfo: 클라이언트 SSL 정보 얻기](https://www.postgresql.org/docs/19/sslinfo.html)
    -   [F.44.1. 제공되는 함수](https://www.postgresql.org/docs/19/sslinfo.html#SSLINFO-FUNCTIONS)
    -   [F.44.2. 저자](https://www.postgresql.org/docs/19/sslinfo.html#SSLINFO-AUTHOR)
-   [F.45. tablefunc: 테이블을 반환하는 함수(`crosstab` 등)](tablefunc.md)
    -   [F.45.1. 제공되는 함수](tablefunc.md#TABLEFUNC-FUNCTIONS-SECT)
    -   [F.45.2. 저자](tablefunc.md#TABLEFUNC-AUTHOR)
-   [F.46. tcn: 테이블 내용의 변경을 수신자에게 알리는 트리거 함수](https://www.postgresql.org/docs/19/tcn.html)
-   [F.47. test_decoding: WAL 논리적 디코딩을 위한 SQL 기반 테스트/예제 모듈](test-decoding.md)
-   [F.48. tsm_system_rows: `TABLESAMPLE`을 위한 `SYSTEM_ROWS` 샘플링 메서드](tsm-system-rows.md)
    -   [F.48.1. 예제](tsm-system-rows.md#TSM-SYSTEM-ROWS-EXAMPLES)
-   [F.49. tsm_system_time: `TABLESAMPLE`을 위한 `SYSTEM_TIME` 샘플링 메서드](tsm-system-time.md)
    -   [F.49.1. 예제](tsm-system-time.md#TSM-SYSTEM-TIME-EXAMPLES)
-   [F.50. unaccent: 발음 구별 기호를 제거하는 텍스트 검색 사전](unaccent.md)
    -   [F.50.1. 구성](unaccent.md#UNACCENT-CONFIGURATION)
    -   [F.50.2. 사용법](unaccent.md#UNACCENT-USAGE)
    -   [F.50.3. 함수](unaccent.md#UNACCENT-FUNCTIONS)
-   [F.51. uuid-ossp: UUID 생성기](uuid-ossp.md)
    -   [F.51.1. `uuid-ossp` 함수](uuid-ossp.md#UUID-OSSP-FUNCTIONS-SECT)
    -   [F.51.2. `uuid-ossp` 빌드하기](uuid-ossp.md#UUID-OSSP-BUILDING)
    -   [F.51.3. 저자](uuid-ossp.md#UUID-OSSP-AUTHOR)
-   [F.52. xml2: XPath 쿼리와 XSLT 기능](https://www.postgresql.org/docs/19/xml2.html)
    -   [F.52.1. 사용 중단 안내](https://www.postgresql.org/docs/19/xml2.html#XML2-DEPRECATION)
    -   [F.52.2. 함수 설명](https://www.postgresql.org/docs/19/xml2.html#XML2-FUNCTIONS)
    -   [F.52.3. `xpath_table`](https://www.postgresql.org/docs/19/xml2.html#XML2-XPATH-TABLE)
    -   [F.52.4. XSLT 함수](https://www.postgresql.org/docs/19/xml2.html#XML2-XSLT)
    -   [F.52.5. 저자](https://www.postgresql.org/docs/19/xml2.html#XML2-AUTHOR)
