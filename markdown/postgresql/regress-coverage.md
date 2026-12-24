<!-- 원문: https://www.postgresql.org/docs/19/regress-coverage.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 31.5. 테스트 커버리지 검사 {#REGRESS-COVERAGE}

PostgreSQL 소스 코드는 커버리지 테스트 계측을 포함하여 컴파일할 수 있으므로, 회귀 테스트나 코드와 함께 실행되는 다른 테스트 모음이 코드의 어떤 부분을 다루는지 살펴볼 수 있습니다. 이는 현재 GCC로 컴파일할 때 지원되며 `gcov`와 `lcov` 패키지가 필요합니다.

## 31.5.1. Autoconf와 Make를 사용한 커버리지 {#REGRESS-COVERAGE-CONFIGURE}

일반적인 작업 흐름은 다음과 같습니다.

```text
./configure --enable-coverage ... OTHER OPTIONS ...
make
make check # or other test suite
make coverage-html
```

그런 다음 HTML 브라우저에서 `coverage/index.html`을 엽니다.

`lcov`가 없거나 HTML 보고서보다 텍스트 출력을 선호한다면 다음을 실행할 수 있습니다.

```text
make coverage
```

`make coverage-html` 대신 이 명령을 실행하면 테스트와 관련된 각 소스 파일의 `.gcov` 출력 파일이 만들어집니다. (`make coverage`와 `make coverage-html`은 서로의 파일을 덮어쓰므로, 섞어서 사용하면 혼란스러울 수 있습니다.)

커버리지 보고서를 만들기 전에 여러 테스트를 실행할 수 있으며, 실행 횟수가 누적됩니다. 테스트 실행 사이에 실행 횟수를 재설정하려면 다음을 실행합니다.

```text
make coverage-clean
```

코드 트리의 일부에 대한 커버리지 보고서만 원한다면 하위 디렉터리에서 `make coverage-html`이나 `make coverage` 명령을 실행할 수 있습니다.

끝나면 `make distclean`을 사용하여 정리합니다.

## 31.5.2. Meson을 사용한 커버리지 {#REGRESS-COVERAGE-MESON}

일반적인 작업 흐름은 다음과 같습니다.

```text
meson setup -Db_coverage=true ... OTHER OPTIONS ... builddir/
meson compile -C builddir/
meson test -C builddir/
cd builddir/
ninja coverage-html
```

그런 다음 HTML 브라우저에서 `./meson-logs/coveragereport/index.html`을 엽니다.

커버리지 보고서를 만들기 전에 여러 테스트를 실행할 수 있으며, 실행 횟수가 누적됩니다.
