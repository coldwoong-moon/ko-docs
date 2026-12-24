<!-- 원문: https://www.postgresql.org/docs/19/docguide-build.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# J.3. Make로 문서 빌드하기 {#DOCGUIDE-BUILD}

모든 설정을 마쳤으면 `doc/src/sgml` 디렉터리로 이동하여 다음 하위 절에서 설명하는 명령 중 하나를 실행해 문서를 빌드합니다. (GNU make를 사용해야 한다는 점을 기억하세요.)

## J.3.1. HTML {#DOCGUIDE-BUILD-HTML}

문서의 HTML 버전을 빌드하려면 다음과 같이 합니다.

```text
doc/src/sgml$ make html
```

이는 기본 타깃이기도 합니다. 출력은 하위 디렉터리 `html`에 생성됩니다.

기본의 단순한 스타일 대신 [postgresql.org](https://www.postgresql.org/docs/current/)에서 사용하는 스타일시트로 HTML 문서를 생성하려면 다음과 같이 합니다.

```text
doc/src/sgml$ make STYLE=website html
```

`STYLE=website` 옵션을 사용하면 생성된 HTML 파일에 [postgresql.org](https://www.postgresql.org/docs/current/)에 호스팅된 스타일시트에 대한 참조가 포함되며, 보려면 네트워크 접근이 필요합니다.

## J.3.2. Man 페이지 {#DOCGUIDE-BUILD-MANPAGES}

DocBook `refentry` 페이지를 man 페이지에 적합한 \*roff 출력으로 변환하는 데 DocBook XSL 스타일시트를 사용합니다. man 페이지를 만들려면 다음 명령을 사용합니다.

```text
doc/src/sgml$ make man
```

## J.3.3. PDF {#DOCGUIDE-BUILD-PDF}

FOP를 사용하여 문서의 PDF 버전을 생성하려면 원하는 용지 형식에 따라 다음 명령 중 하나를 사용할 수 있습니다.

-   A4 형식의 경우:

    ```text
    doc/src/sgml$ make postgres-A4.pdf
    ```

-   미국 레터 형식의 경우:

    ```text
    doc/src/sgml$ make postgres-US.pdf
    ```

PostgreSQL 문서는 상당히 크므로 FOP에는 많은 양의 메모리가 필요합니다. 이 때문에 일부 시스템에서는 메모리 관련 오류 메시지와 함께 빌드가 실패합니다. 이는 보통 구성 파일 `~/.foprc`에서 Java 힙 설정을 구성하여 해결할 수 있습니다. 예를 들면 다음과 같습니다.

```bash
# FOP binary distribution
FOP_OPTS='-Xmx1500m'
# Debian
JAVA_ARGS='-Xmx1500m'
# Red Hat
ADDITIONAL_FLAGS='-Xmx1500m'
```

필요한 최소 메모리 양이 있으며, 어느 정도까지는 메모리가 많을수록 조금 더 빨라지는 것으로 보입니다. 메모리가 매우 적은(1GB 미만) 시스템에서는 스와핑 때문에 빌드가 매우 느리거나 아예 동작하지 않습니다.

기본 구성에서 FOP는 페이지마다 `INFO` 메시지를 출력합니다. 로그 수준은 `~/.foprc`에서 변경할 수 있습니다.

```text
LOGCHOICE=-Dorg.apache.commons.logging.Log=​org.apache.commons.logging.impl.SimpleLog
LOGLEVEL=-Dorg.apache.commons.logging.simplelog.defaultlog=WARN
```

다른 XSL-FO 프로세서도 수동으로 사용할 수 있지만, 자동화된 빌드 과정은 FOP만 지원합니다.

## J.3.4. 구문 검사 {#DOCGUIDE-BUILD-SYNTAX-CHECK}

문서를 빌드하는 데는 매우 오래 걸릴 수 있습니다. 그러나 문서 파일의 구문이 올바른지만 검사하는 방법이 있으며, 몇 초밖에 걸리지 않습니다.

```text
doc/src/sgml$ make check
```
