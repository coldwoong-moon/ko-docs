<!-- 원문: https://www.postgresql.org/docs/19/tutorial-sql-intro.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 2.1. 소개 {#TUTORIAL-SQL-INTRO}

이 장에서는 SQL을 사용하여 간단한 작업을 수행하는 방법을 개괄적으로 설명합니다. 이 자습서는 소개를 위한 것일 뿐이며 결코 SQL에 관한 완전한 자습서가 아닙니다. [[melt93]](https://www.postgresql.org/docs/19/biblio.html#MELT93)과 [[date97]](https://www.postgresql.org/docs/19/biblio.html#DATE97)를 비롯하여 SQL에 관한 책이 많이 나와 있습니다. 일부 PostgreSQL 언어 기능은 표준에 대한 확장이라는 점을 알아 두어야 합니다.

이어지는 예제에서는 앞 장에서 설명한 대로 `mydb`라는 데이터베이스를 생성했고 psql을 시작할 수 있었다고 가정합니다.

이 매뉴얼의 예제는 PostgreSQL 소스 배포판의 `src/tutorial/` 디렉터리에서도 찾을 수 있습니다. (PostgreSQL의 바이너리 배포판에서는 이 파일들을 제공하지 않을 수 있습니다.) 이 파일들을 사용하려면 먼저 해당 디렉터리로 이동하여 make를 실행하세요.

```bash
$ cd .../src/tutorial
$ make
```

이렇게 하면 스크립트가 생성되고 사용자 정의 함수와 타입이 들어 있는 C 파일이 컴파일됩니다. 그런 다음 자습서를 시작하려면 다음과 같이 하세요.

```bash
$ psql -s mydb

...

mydb=> \i basics.sql
```

`\i` 명령은 지정한 파일에서 명령을 읽어 들입니다. `psql`의 `-s` 옵션은 각 문을 서버로 보내기 전에 일시 정지하는 단일 단계 모드로 전환합니다. 이 절에서 사용하는 명령은 `basics.sql` 파일에 있습니다.
