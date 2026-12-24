<!-- 원문: https://www.postgresql.org/docs/19/docguide-toolsets.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# J.2. 도구 모음 {#DOCGUIDE-TOOLSETS}

문서를 처리하는 데 다음 도구를 사용합니다. 표시된 대로 일부는 선택 사항일 수 있습니다.

<a id="DOCGUIDE-TOOLSETS-DOCBOOK-DTD"></a>[DocBook DTD](https://www.oasis-open.org/docbook/)
:   DocBook 자체의 정의입니다. 현재 버전 4.5를 사용하며, 이후 버전이나 이전 버전은 사용할 수 없습니다. SGML 변형이 아니라 DocBook DTD의 XML 변형이 필요합니다.

<a id="DOCGUIDE-TOOLSETS-DOCBOOK-XSL"></a>[DocBook XSL 스타일시트](https://github.com/docbook/wiki/wiki/DocBookXslStylesheets)
:   DocBook 소스를 HTML 같은 다른 형식으로 변환하기 위한 처리 명령이 들어 있습니다.

    현재 필요한 최소 버전은 1.77.0이지만, 최상의 결과를 얻으려면 사용할 수 있는 최신 버전을 사용하는 것이 좋습니다.

<a id="DOCGUIDE-TOOLSETS-LIBXML2"></a>`xmllint`를 위한 [Libxml2](http://xmlsoft.org/)
:   이 라이브러리와 여기에 포함된 `xmllint` 도구는 XML을 처리하는 데 사용합니다. Libxml2는 PostgreSQL 코드를 빌드할 때도 사용하므로 많은 개발자가 이미 설치해 두었을 것입니다. 그러나 `xmllint`는 별도의 하위 패키지에서 설치해야 할 수도 있다는 점에 유의하세요.

<a id="DOCGUIDE-TOOLSETS-LIBXSLT"></a>`xsltproc`을 위한 [Libxslt](http://xmlsoft.org/XSLT/)
:   `xsltproc`은 XSLT 프로세서, 즉 XSLT 스타일시트를 사용하여 XML을 다른 형식으로 변환하는 프로그램입니다.

<a id="DOCGUIDE-TOOLSETS-FOP"></a>[FOP](https://xmlgraphics.apache.org/fop/)
:   여러 기능 중에서도 XML을 PDF로 변환하는 프로그램입니다. 문서를 PDF 형식으로 빌드하려는 경우에만 필요합니다.

문서를 처리하는 데 필요한 여러 도구의 몇 가지 설치 방법에 대한 경험을 문서로 정리했습니다. 이는 아래에서 설명합니다. 이러한 도구의 다른 패키지 배포판이 있을 수 있습니다. 패키지 상태를 문서 메일링 리스트에 알려 주시면 그 정보를 여기에 포함하겠습니다.

## J.2.1. Fedora, RHEL 및 파생 배포판에 설치하기 {#DOCGUIDE-TOOLSETS-INST-FEDORA-ET-AL}

필요한 패키지를 설치하려면 다음을 사용합니다.

```text
yum install docbook-dtds docbook-style-xsl libxslt fop
```

## J.2.2. FreeBSD에 설치하기 {#DOCGUIDE-TOOLSETS-INST-FREEBSD}

`pkg`로 필요한 패키지를 설치하려면 다음을 사용합니다.

```text
pkg install docbook-xml docbook-xsl libxslt fop
```

`doc` 디렉터리에서 문서를 빌드할 때는 `gmake`를 사용해야 합니다. 제공되는 makefile이 FreeBSD의 `make`에 적합하지 않기 때문입니다.

## J.2.3. Debian 패키지 {#DOCGUIDE-TOOLSETS-INST-DEBIAN}

Debian GNU/Linux에는 문서 도구의 전체 패키지 모음이 있습니다. 설치하려면 간단히 다음을 사용합니다.

```text
apt-get install docbook-xml docbook-xsl libxml2-utils xsltproc fop
```

## J.2.4. macOS {#DOCGUIDE-TOOLSETS-INST-MACOS}

MacPorts를 사용한다면 다음과 같이 설정합니다.

```text
sudo port install docbook-xml docbook-xsl-nons libxslt fop
```

Homebrew를 사용한다면 다음을 사용합니다.

```text
brew install docbook docbook-xsl libxslt fop
```

Homebrew가 제공하는 프로그램에는 다음 환경 변수를 설정해야 합니다. Intel 기반 머신에서는 다음을 사용합니다.

```text
export XML_CATALOG_FILES=/usr/local/etc/xml/catalog
```

Apple Silicon 기반 머신에서는 다음을 사용합니다.

```text
export XML_CATALOG_FILES=/opt/homebrew/etc/xml/catalog
```

이 설정이 없으면 `xsltproc`이 다음과 같은 오류를 발생시킵니다.

```text
I/O error : Attempt to load network entity http://www.oasis-open.org/docbook/xml/4.5/docbookx.dtd
postgres.sgml:21: warning: failed to load external entity "http://www.oasis-open.org/docbook/xml/4.5/docbookx.dtd"
...
```

MacPorts나 Homebrew의 것 대신 Apple이 제공하는 버전의 `xmllint`와 `xsltproc`을 사용할 수도 있지만, 그래도 DocBook DTD와 스타일시트를 설치하고 이를 가리키는 카탈로그 파일을 설정해야 합니다.

## J.2.5. `configure`의 감지 {#DOCGUIDE-TOOLSETS-CONFIGURE}

문서를 빌드하려면 먼저 PostgreSQL 프로그램 자체를 빌드할 때와 마찬가지로 `configure` 스크립트를 실행해야 합니다. 실행이 끝날 무렵의 출력을 확인하세요. 다음과 비슷해야 합니다.

```text
checking for xmllint... xmllint
checking for xsltproc... xsltproc
checking for fop... fop
checking for dbtoepub... dbtoepub
```

`xmllint`나 `xsltproc`을 찾을 수 없으면 어떤 문서도 빌드할 수 없습니다. `fop`은 문서를 PDF 형식으로 빌드하는 데만 필요합니다. `dbtoepub`은 문서를 EPUB 형식으로 빌드하는 데만 필요합니다.

필요하면 `configure`에 이러한 프로그램을 찾을 위치를 알려 줄 수 있습니다. 예를 들면 다음과 같습니다.

```text
./configure ... XMLLINT=/opt/local/bin/xmllint ...
```

Meson으로 PostgreSQL을 빌드하는 쪽을 선호한다면, 대신 [17.4절](install-meson.md)에서 설명하는 대로 `meson setup`을 실행한 다음 [J.4절](docguide-build-meson.md)을 참고하세요.
