<!-- 원문: https://www.postgresql.org/docs/19/app-pgconfig.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# pg_config {#APP-PGCONFIG}

pg_config: 설치된 PostgreSQL 버전에 관한 정보를 가져옵니다

## 개요

```text
pg_config [option]...
```

## 설명

pg_config 유틸리티는 현재 설치된 PostgreSQL 버전의 구성 매개변수를 출력합니다. 예를 들어 PostgreSQL과 연동하려는 소프트웨어 패키지가 필요한 헤더 파일과 라이브러리를 쉽게 찾는 데 사용하기 위한 것입니다.

## 옵션

pg_config를 사용하려면 다음 옵션 가운데 하나 이상을 제공하세요.

`--bindir`
:   사용자 실행 파일의 위치를 출력합니다. 예를 들어 `psql` 프로그램을 찾는 데 사용합니다. 보통 `pg_config` 프로그램이 있는 위치이기도 합니다.

`--docdir`
:   문서 파일의 위치를 출력합니다.

`--htmldir`
:   HTML 문서 파일의 위치를 출력합니다.

`--includedir`
:   클라이언트 인터페이스의 C 헤더 파일 위치를 출력합니다.

`--pkgincludedir`
:   기타 C 헤더 파일의 위치를 출력합니다.

`--includedir-server`
:   서버 프로그래밍용 C 헤더 파일의 위치를 출력합니다.

`--libdir`
:   오브젝트 코드 라이브러리의 위치를 출력합니다.

`--pkglibdir`
:   동적으로 로드할 수 있는 모듈의 위치, 즉 서버가 이를 검색할 위치를 출력합니다. (아키텍처에 의존하는 다른 데이터 파일도 이 디렉터리에 설치될 수 있습니다.)

`--localedir`
:   로케일 지원 파일의 위치를 출력합니다. (PostgreSQL을 빌드할 때 로케일 지원을 구성하지 않았으면 빈 문자열입니다.)

`--mandir`
:   매뉴얼 페이지의 위치를 출력합니다.

`--sharedir`
:   아키텍처에 의존하지 않는 지원 파일의 위치를 출력합니다.

`--sysconfdir`
:   시스템 전체 구성 파일의 위치를 출력합니다.

`--pgxs`
:   확장 makefile의 위치를 출력합니다.

`--configure`
:   빌드를 위해 PostgreSQL을 구성할 때 `configure` 스크립트에 지정한 옵션을 출력합니다. 동일한 구성을 재현하거나 바이너리 패키지가 어떤 옵션으로 빌드되었는지 알아내는 데 사용할 수 있습니다. (하지만 바이너리 패키지에는 공급업체별 사용자 정의 패치가 들어 있는 경우가 많다는 점에 유의하세요.) 아래의 예도 참고하세요.

`--cc`
:   PostgreSQL을 빌드하는 데 사용한 `CC` 변수의 값을 출력합니다. 사용한 C 컴파일러를 보여 줍니다.

`--cppflags`
:   PostgreSQL을 빌드하는 데 사용한 `CPPFLAGS` 변수의 값을 출력합니다. 전처리 시점에 필요한 C 컴파일러 스위치(일반적으로 `-I` 스위치)를 보여 줍니다.

`--cflags`
:   PostgreSQL을 빌드하는 데 사용한 `CFLAGS` 변수의 값을 출력합니다. C 컴파일러 스위치를 보여 줍니다.

`--cflags_sl`
:   PostgreSQL을 빌드하는 데 사용한 `CFLAGS_SL` 변수의 값을 출력합니다. 공유 라이브러리를 빌드하는 데 사용한 추가 C 컴파일러 스위치를 보여 줍니다.

`--ldflags`
:   PostgreSQL을 빌드하는 데 사용한 `LDFLAGS` 변수의 값을 출력합니다. 링커 스위치를 보여 줍니다.

`--ldflags_ex`
:   PostgreSQL을 빌드하는 데 사용한 `LDFLAGS_EX` 변수의 값을 출력합니다. 실행 파일을 빌드하는 데만 사용한 링커 스위치를 보여 줍니다.

`--ldflags_sl`
:   PostgreSQL을 빌드하는 데 사용한 `LDFLAGS_SL` 변수의 값을 출력합니다. 공유 라이브러리를 빌드하는 데만 사용한 링커 스위치를 보여 줍니다.

`--libs`
:   PostgreSQL을 빌드하는 데 사용한 `LIBS` 변수의 값을 출력합니다. 보통 PostgreSQL에 링크된 외부 라이브러리에 대한 `-l` 스위치가 들어 있습니다.

`--version`
:   PostgreSQL의 버전을 출력합니다.

`-?`
`--help`
:   pg_config 명령줄 인수에 관한 도움말을 표시하고 종료합니다.

둘 이상의 옵션을 지정하면 정보가 그 순서대로 한 줄에 한 항목씩 출력됩니다. 옵션을 지정하지 않으면 사용할 수 있는 모든 정보가 레이블과 함께 출력됩니다.

## 참고

`--docdir`, `--pkgincludedir`, `--localedir`, `--mandir`, `--sharedir`, `--sysconfdir`, `--cc`, `--cppflags`, `--cflags`, `--cflags_sl`, `--ldflags`, `--ldflags_sl`, `--libs` 옵션은 PostgreSQL 8.1에서 추가되었습니다. `--htmldir` 옵션은 PostgreSQL 8.4에서 추가되었습니다. `--ldflags_ex` 옵션은 PostgreSQL 9.0에서 추가되었습니다.

## 예제

현재 PostgreSQL 설치의 빌드 구성을 재현하려면 다음 명령을 실행합니다.

```text
eval ./configure `pg_config --configure`
```

`pg_config --configure`의 출력에는 셸 따옴표가 들어 있으므로 공백이 있는 인수가 올바르게 표현됩니다. 따라서 올바른 결과를 얻으려면 `eval`을 사용해야 합니다.
