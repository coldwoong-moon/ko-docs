<!-- 원문: https://www.postgresql.org/docs/19/regress-tap.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 31.4. TAP 테스트 {#REGRESS-TAP}

여러 테스트, 특히 `src/bin` 아래의 클라이언트 프로그램 테스트는 Perl TAP 도구를 사용하며 Perl 테스트 프로그램 `prove`를 사용하여 실행됩니다. `make` 변수 `PROVE_FLAGS`를 설정하여 `prove`에 명령줄 옵션을 전달할 수 있습니다. 예를 들면 다음과 같습니다.

```text
make -C src/bin check PROVE_FLAGS='--timer'
```

자세한 내용은 `prove`의 매뉴얼 페이지를 참고하세요.

`make` 변수 `PROVE_TESTS`를 사용하여, 기본값 `t/*.pl` 대신 지정한 테스트의 일부만 실행하도록 `prove`를 호출하는 `Makefile`을 기준으로 한 상대 경로의 목록을 공백으로 구분하여 정의할 수 있습니다. 예를 들면 다음과 같습니다.

```text
make check PROVE_TESTS='t/001_test1.pl t/003_test3.pl'
```

TAP 테스트에는 Perl 모듈 `IPC::Run`이 필요합니다. 이 모듈은 [CPAN](https://metacpan.org/dist/IPC-Run)이나 운영 체제 패키지에서 얻을 수 있습니다. 또한 PostgreSQL이 `--enable-tap-tests` 옵션으로 구성되어 있어야 합니다.

일반적으로 TAP 테스트는 `make installcheck`를 실행하면 이전에 설치된 설치 트리의 실행 파일을 테스트하고, `make check`를 실행하면 현재 소스에서 새 로컬 설치 트리를 빌드합니다. 어느 경우든 로컬 인스턴스(데이터 디렉터리)를 초기화하고 그 안에서 일시적으로 서버를 실행합니다. 이런 테스트 중 일부는 둘 이상의 서버를 실행합니다. 따라서 이 테스트들은 리소스를 상당히 많이 사용할 수 있습니다.

TAP 테스트는 `make installcheck`를 실행할 때도 테스트 서버를 시작한다는 점을 아는 것이 중요합니다. 이는 그 경우 이미 실행 중인 테스트 서버를 사용할 것으로 예상하는 기존의 비 TAP 테스트 인프라와 다릅니다. 일부 PostgreSQL 하위 디렉터리에는 기존 방식과 TAP 방식의 테스트가 모두 들어 있으므로, `make installcheck`는 임시 서버와 이미 실행 중인 테스트 서버의 결과를 섞어서 만듭니다.

## 31.4.1. 환경 변수 {#REGRESS-TAP-VARS}

데이터 디렉터리의 이름은 테스트 파일 이름을 따라 지어지며, 테스트가 실패하면 유지됩니다. 환경 변수 `PG_TEST_NOCLEAN`이 설정되어 있으면 테스트 상태와 관계없이 데이터 디렉터리가 유지됩니다. 예를 들어 pg_dump 테스트를 실행할 때 테스트 결과와 관계없이 데이터 디렉터리를 유지하려면 다음과 같이 합니다.

```text
PG_TEST_NOCLEAN=1 make -C src/bin/pg_dump check
```

이 환경 변수는 테스트의 임시 디렉터리가 제거되는 것도 막습니다.

테스트 모음의 많은 작업은 180초의 시간 초과를 사용하며, 느린 호스트에서는 부하로 인한 시간 초과가 발생할 수 있습니다. 환경 변수 `PG_TEST_TIMEOUT_DEFAULT`를 더 높은 숫자로 설정하면 이를 피하도록 기본값이 변경됩니다.

특정 테스트에서는 환경 변수 `PG_TEST_FILE_READ_LINES`를 설정하여 큰 출력 파일에서 읽는 줄 수를 제한할 수 있습니다(앞부분과 뒷부분). 테스트 출력에 불필요한 내용이 많을 때, 테스트 프레임워크가 보고서를 위해 제한된 수의 줄만 읽게 할 수 있으므로 유용합니다.
