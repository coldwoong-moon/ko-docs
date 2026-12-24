<!-- 원문: https://www.postgresql.org/docs/19/app-ecpg.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ecpg {#APP-ECPG}

ecpg: 임베디드 SQL C 전처리기

## 개요

```text
ecpg [option]... file...
```

## 설명 {#APP-ECPG-DESCRIPTION}

`ecpg`는 C 프로그램용 임베디드 SQL 전처리기입니다. SQL 호출을 특별한 함수 호출로 대체하여, 임베디드 SQL 문이 있는 C 프로그램을 일반 C 코드로 변환합니다. 그런 다음 출력 파일은 어떤 C 컴파일러 도구 체인으로든 처리할 수 있습니다.

`ecpg`는 명령줄에 지정한 각 입력 파일을 해당하는 C 출력 파일로 변환합니다. 입력 파일 이름에 확장자가 없으면 `.pgc`로 가정합니다. 파일의 확장자를 `.c`로 바꾸어 출력 파일 이름을 만듭니다. 하지만 출력 파일 이름은 `-o` 옵션을 사용하여 재정의할 수 있습니다.

입력 파일 이름이 단순히 `-`이면 `ecpg`는 표준 입력에서 프로그램을 읽습니다(그리고 `-o`로 재정의하지 않는 한 표준 출력에 씁니다).

이 레퍼런스 페이지는 임베디드 SQL 언어를 설명하지 않습니다. 그 주제에 관한 자세한 정보는 [34장](https://www.postgresql.org/docs/19/ecpg.html)을 참고하세요.

## 옵션

`ecpg`는 다음 명령줄 인수를 받습니다.

`-c`
:   SQL 코드에서 특정 C 코드를 자동으로 생성합니다. 현재 `EXEC SQL TYPE`에 대해 동작합니다.

`-C mode`
:   호환성 모드를 설정합니다. `mode`는 `INFORMIX`, `INFORMIX_SE`, `ORACLE`일 수 있습니다.

`-D symbol[=value]`
:   `EXEC SQL DEFINE` 지시문과 동등하게 전처리기 기호를 정의합니다. `value`를 지정하지 않으면 기호는 값 `1`로 정의됩니다.

`-h`
:   헤더 파일을 처리합니다. 이 옵션을 지정하면 출력 파일 확장자는 `.c`가 아니라 `.h`가 되고, 기본 입력 파일 확장자는 `.pgc`가 아니라 `.pgh`가 됩니다. 또한 `-c` 옵션이 강제로 켜집니다.

`-i`
:   시스템 포함 파일도 구문 분석합니다.

`-I directory`
:   `EXEC SQL INCLUDE`를 통해 포함되는 파일을 찾는 데 사용할 추가 포함 경로를 지정합니다. 기본값은 순서대로 `.`(현재 디렉터리), `/usr/local/include`, 컴파일 시점에 정의되는 PostgreSQL 포함 디렉터리(기본값: `/usr/local/pgsql/include`), `/usr/include`입니다.

`-o filename`
:   `ecpg`가 모든 출력을 지정한 `filename`에 쓰도록 지정합니다. 모든 출력을 표준 출력으로 보내려면 `-o -`를 쓰세요.

`-r option`
:   런타임 동작을 선택합니다. `Option`은 다음 가운데 하나일 수 있습니다.

    `no_indicator`
    :   지시자를 사용하지 않고 대신 특수한 값을 사용하여 널 값을 나타냅니다. 역사적으로 이 접근 방식을 사용하는 데이터베이스들이 있었습니다.

    `prepare`
    :   모든 문을 사용하기 전에 준비합니다. Libecpg는 준비된 문의 캐시를 유지하며, 문이 다시 실행되면 재사용합니다. 캐시가 가득 차면 libecpg는 가장 적게 사용된 문을 해제합니다.

    `questionmarks`
    :   호환성을 위해 물음표를 자리 표시자로 허용합니다. 오래전에는 이것이 기본값이었습니다.

`-t`
:   트랜잭션의 자동 커밋을 켭니다. 이 모드에서 각 SQL 명령은 명시적 트랜잭션 블록 안에 있지 않은 한 자동으로 커밋됩니다. 기본 모드에서 명령은 `EXEC SQL COMMIT`을 실행할 때만 커밋됩니다.

`-v`
:   버전과 "include" 경로를 포함한 추가 정보를 출력합니다.

`--version`
:   ecpg 버전을 출력하고 종료합니다.

`-?`
`--help`
:   ecpg 명령줄 인수에 관한 도움말을 표시하고 종료합니다.

## 참고

전처리된 C 코드 파일을 컴파일할 때 컴파일러는 PostgreSQL 포함 디렉터리에 있는 ECPG 헤더 파일을 찾을 수 있어야 합니다. 따라서 컴파일러를 호출할 때 `-I` 옵션을 사용해야 할 수 있습니다(예: `-I/usr/local/pgsql/include`).

임베디드 SQL이 있는 C 코드를 사용하는 프로그램은 `libecpg` 라이브러리와 링크해야 합니다. 예를 들어 링커 옵션 `-L/usr/local/pgsql/lib -lecpg`를 사용합니다.

설치에 맞는 이 두 디렉터리의 값은 [pg_config](app-pgconfig.md)를 사용하여 알아낼 수 있습니다.

## 예제

`prog1.pgc`라는 임베디드 SQL C 소스 파일이 있으면 다음 명령 시퀀스를 사용하여 실행 프로그램을 만들 수 있습니다.

```text
ecpg prog1.pgc
cc -I/usr/local/pgsql/include -c prog1.c
cc -o prog1 prog1.o -L/usr/local/pgsql/lib -lecpg
```
