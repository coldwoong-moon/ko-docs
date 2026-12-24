<!-- 원문: https://www.postgresql.org/docs/19/oid2name.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# oid2name {#OID2NAME}

oid2name: PostgreSQL 데이터 디렉터리의 OID와 파일 노드를 확인합니다

## 개요

```text
oid2name [option]...
```

## 설명

oid2name은 관리자가 PostgreSQL이 사용하는 파일 구조를 살펴보는 데 도움을 주는 유틸리티 프로그램입니다. 이를 활용하려면 [66장](https://www.postgresql.org/docs/19/storage.html)에서 설명하는 데이터베이스 파일 구조를 잘 알고 있어야 합니다.

!!! note "Note"

    "oid2name"이라는 이름은 역사적인 것이며, 실제로는 상당히 오해를 불러일으킵니다. 이 프로그램을 사용할 때는 대부분 테이블의 파일 노드 번호(데이터베이스 디렉터리에 보이는 파일 이름)에 관심이 있을 것이기 때문입니다. 테이블 OID와 테이블 파일 노드의 차이를 확실히 이해해야 합니다!

oid2name은 대상 데이터베이스에 연결하여 OID, 파일 노드, 테이블 이름 정보를 추출합니다. 데이터베이스 OID나 테이블스페이스 OID를 표시하게 할 수도 있습니다.

## 옵션

oid2name은 다음 명령줄 인수를 받습니다.

`-f filenode`
`--filenode=filenode`
:   파일 노드가 `filenode`인 테이블의 정보를 표시합니다.

`-i`
`--indexes`
:   목록에 인덱스와 시퀀스를 포함합니다.

`-o oid`
`--oid=oid`
:   OID가 `oid`인 테이블의 정보를 표시합니다.

`-q`
`--quiet`
:   헤더를 생략합니다(스크립트 작성에 유용합니다).

`-s`
`--tablespaces`
:   테이블스페이스 OID를 표시합니다.

`-S`
`--system-objects`
:   시스템 객체(`information_schema`, `pg_toast`, `pg_catalog` 스키마에 있는 객체)를 포함합니다.

`-t tablename_pattern`
`--table=tablename_pattern`
:   `tablename_pattern`과 일치하는 테이블의 정보를 표시합니다.

`-V`
`--version`
:   oid2name 버전을 출력하고 종료합니다.

`-x`
`--extended`
:   표시되는 각 객체에 관해 테이블스페이스 이름, 스키마 이름, OID, 경로 등 더 많은 정보를 표시합니다.

`-?`
`--help`
:   oid2name 명령줄 인수에 관한 도움말을 표시하고 종료합니다.

oid2name은 연결 매개변수에 대해 다음 명령줄 인수도 받습니다.

`-d database`
`--dbname=database`
:   연결할 데이터베이스입니다.

`-h host`
`--host=host`
:   데이터베이스 서버의 호스트입니다.

`-H host`
:   데이터베이스 서버의 호스트입니다. 이 매개변수의 사용은 PostgreSQL 12부터 *사용 중단*되었습니다.

`-p port`
`--port=port`
:   데이터베이스 서버의 포트입니다.

`-U username`
`--username=username`
:   연결할 때 사용할 사용자 이름입니다.

특정 테이블을 표시하려면 `-o`, `-f`, `-t`를 사용하여 표시할 테이블을 선택하세요. `-o`는 OID를, `-f`는 파일 노드를, `-t`는 테이블 이름을 받습니다(실제로는 `LIKE` 패턴이므로 `foo%`와 같은 것을 사용할 수 있습니다). 이 옵션은 원하는 만큼 많이 사용할 수 있으며, 목록에는 어느 옵션이든 일치하는 모든 객체가 포함됩니다. 하지만 이 옵션들은 `-d`로 지정한 데이터베이스에 있는 객체만 표시할 수 있다는 점에 유의하세요.

`-o`, `-f`, `-t` 중 어느 것도 지정하지 않고 `-d`를 지정하면 `-d`로 지정한 데이터베이스의 모든 테이블을 나열합니다. 이 모드에서는 `-S`와 `-i` 옵션이 나열되는 내용을 제어합니다.

`-d`도 지정하지 않으면 데이터베이스 OID의 목록을 표시합니다. 또는 `-s`를 지정하여 테이블스페이스 목록을 얻을 수 있습니다.

## 환경

`PGHOST`
`PGPORT`
`PGUSER`
:   기본 연결 매개변수입니다.

이 유틸리티는 대부분의 다른 PostgreSQL 유틸리티와 마찬가지로 libpq가 지원하는 환경 변수도 사용합니다([32.15절](libpq-envars.md) 참고).

환경 변수 `PG_COLOR`는 진단 메시지에 색을 사용할지 여부를 지정합니다. 가능한 값은 `always`, `auto`, `never`입니다.

## 참고

oid2name을 사용하려면 시스템 카탈로그가 손상되지 않은 데이터베이스 서버가 실행 중이어야 합니다. 따라서 치명적인 데이터베이스 손상 상황에서 복구하는 데는 제한적으로만 쓸모가 있습니다.

## 예제

```bash
$ # what's in this database server, anyway?
$ oid2name
All databases:
    Oid  Database Name  Tablespace
----------------------------------
  17228       alvherre  pg_default
  17255     regression  pg_default
  17227      template0  pg_default
      1      template1  pg_default

$ oid2name -s
All tablespaces:
     Oid  Tablespace Name
-------------------------
    1663       pg_default
    1664        pg_global
  155151         fastdisk
  155152          bigdisk

$ # OK, let's look into database alvherre
$ cd $PGDATA/base/17228

$ # get top 10 db objects in the default tablespace, ordered by size
$ ls -lS * | head -10
-rw-------  1 alvherre alvherre 136536064 sep 14 09:51 155173
-rw-------  1 alvherre alvherre  17965056 sep 14 09:51 1155291
-rw-------  1 alvherre alvherre   1204224 sep 14 09:51 16717
-rw-------  1 alvherre alvherre    581632 sep  6 17:51 1255
-rw-------  1 alvherre alvherre    237568 sep 14 09:50 16674
-rw-------  1 alvherre alvherre    212992 sep 14 09:51 1249
-rw-------  1 alvherre alvherre    204800 sep 14 09:51 16684
-rw-------  1 alvherre alvherre    196608 sep 14 09:50 16700
-rw-------  1 alvherre alvherre    163840 sep 14 09:50 16699
-rw-------  1 alvherre alvherre    122880 sep  6 17:51 16751

$ # What file is 155173?
$ oid2name -d alvherre -f 155173
From database "alvherre":
  Filenode  Table Name
----------------------
    155173    accounts

$ # you can ask for more than one object
$ oid2name -d alvherre -f 155173 -f 1155291
From database "alvherre":
  Filenode     Table Name
-------------------------
    155173       accounts
   1155291  accounts_pkey

$ # you can mix the options, and get more details with -x
$ oid2name -d alvherre -t accounts -f 1155291 -x
From database "alvherre":
  Filenode     Table Name      Oid  Schema  Tablespace                Path
--------------------------------------------------------------------------
    155173       accounts   155173  public  pg_default   base/17228/155173
   1155291  accounts_pkey  1155291  public  pg_default  base/17228/1155291

$ # show disk space for every db object
$ du [0-9]* |
> while read SIZE FILENODE
> do
>   echo "$SIZE       `oid2name -q -d alvherre -i -f $FILENODE`"
> done
16            1155287  branches_pkey
16            1155289  tellers_pkey
17561            1155291  accounts_pkey
...

$ # same, but sort by size
$ du [0-9]* | sort -rn | while read SIZE FN
> do
>   echo "$SIZE   `oid2name -q -d alvherre -f $FN`"
> done
133466             155173    accounts
17561            1155291  accounts_pkey
1177              16717  pg_proc_proname_args_nsp_index
...

$ # If you want to see what's in tablespaces, use the pg_tblspc directory
$ cd $PGDATA/pg_tblspc
$ oid2name -s
All tablespaces:
     Oid  Tablespace Name
-------------------------
    1663       pg_default
    1664        pg_global
  155151         fastdisk
  155152          bigdisk

$ # what databases have objects in tablespace "fastdisk"?
$ ls -d 155151/*
155151/17228/  155151/PG_VERSION

$ # Oh, what was database 17228 again?
$ oid2name
All databases:
    Oid  Database Name  Tablespace
----------------------------------
  17228       alvherre  pg_default
  17255     regression  pg_default
  17227      template0  pg_default
      1      template1  pg_default

$ # Let's see what objects does this database have in the tablespace.
$ cd 155151/17228
$ ls -l
total 0
-rw-------  1 postgres postgres 0 sep 13 23:20 155156

$ # OK, this is a pretty small table ... but which one is it?
$ oid2name -d alvherre -f 155156
From database "alvherre":
  Filenode  Table Name
----------------------
    155156         foo
```

## 저자

B. Palmer [bpalmer@crimelabs.net](mailto:bpalmer@crimelabs.net)
