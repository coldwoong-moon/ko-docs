<!-- 원문: https://www.postgresql.org/docs/19/textsearch-configuration.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 12.7. 구성 예제 {#TEXTSEARCH-CONFIGURATION}

텍스트 검색 구성은 문서를 `tsvector`로 변환하는 데 필요한 모든 옵션, 즉 텍스트를 토큰으로 나누는 데 사용할 파서와 각 토큰을 어휘소로 변환하는 데 사용할 사전을 지정합니다. `to_tsvector`나 `to_tsquery`를 호출할 때마다 처리를 수행하기 위한 텍스트 검색 구성이 필요합니다. 구성 매개변수 [default_text_search_config](runtime-config-client.md#GUC-DEFAULT-TEXT-SEARCH-CONFIG)는 기본 구성의 이름을 지정하며, 명시적 구성 매개변수를 생략하면 텍스트 검색 함수가 이 구성을 사용합니다. 이 매개변수는 `postgresql.conf`에 설정하거나 `SET` 명령을 사용하여 개별 세션에 설정할 수 있습니다.

미리 정의된 여러 텍스트 검색 구성을 사용할 수 있으며, 사용자 정의 구성을 쉽게 만들 수 있습니다. 텍스트 검색 객체의 관리를 쉽게 하기 위해 일련의 SQL 명령을 사용할 수 있으며, 텍스트 검색 객체에 관한 정보를 표시하는 여러 psql 명령이 있습니다([12.10절](textsearch-psql.md)).

예를 들어 내장 `english` 구성을 복제하는 것으로 시작하여 `pg` 구성을 만들어 보겠습니다.

```sql
CREATE TEXT SEARCH CONFIGURATION public.pg ( COPY = pg_catalog.english );
```

PostgreSQL 전용 동의어 목록을 사용하고 이를 `$SHAREDIR/tsearch_data/pg_dict.syn`에 저장합니다. 파일 내용은 다음과 같습니다.

```text
postgres    pg
pgsql       pg
postgresql  pg
```

다음과 같이 동의어 사전을 정의합니다.

```sql
CREATE TEXT SEARCH DICTIONARY pg_dict (
    TEMPLATE = synonym,
    SYNONYMS = pg_dict
);
```

다음으로 자체 구성 파일이 있는 Ispell 사전 `english_ispell`을 등록합니다.

```sql
CREATE TEXT SEARCH DICTIONARY english_ispell (
    TEMPLATE = ispell,
    DictFile = english,
    AffFile = english,
    StopWords = english
);
```

이제 구성 `pg`에서 단어에 대한 매핑을 설정할 수 있습니다.

```sql
ALTER TEXT SEARCH CONFIGURATION pg
    ALTER MAPPING FOR asciiword, asciihword, hword_asciipart,
                      word, hword, hword_part
    WITH pg_dict, english_ispell, english_stem;
```

내장 구성이 처리하는 일부 토큰 타입은 인덱싱하거나 검색하지 않기로 합니다.

```sql
ALTER TEXT SEARCH CONFIGURATION pg
    DROP MAPPING FOR email, url, url_path, sfloat, float;
```

이제 구성을 테스트할 수 있습니다.

```sql
SELECT * FROM ts_debug('public.pg', '
PostgreSQL, the highly scalable, SQL compliant, open source object-relational
database management system, is now undergoing beta testing of the next
version of our software.
');
```

다음 단계는 `public` 스키마에 만든 새 구성을 사용하도록 세션을 설정하는 것입니다.

```text
=> \dF
   List of text search configurations
 Schema  | Name | Description
---------+------+-------------
 public  | pg   |

SET default_text_search_config = 'public.pg';
SET

SHOW default_text_search_config;
 default_text_search_config
----------------------------
 public.pg
```
