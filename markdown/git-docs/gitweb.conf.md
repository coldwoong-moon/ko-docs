<!-- 원문: https://git-scm.com/docs/gitweb.conf | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# gitweb.conf(5)

## 이름

gitweb.conf - Gitweb(Git 웹 인터페이스) 구성 파일

## 개요

/etc/gitweb.conf, /etc/gitweb-common.conf, $GITWEBDIR/gitweb_config.perl

## 설명

웹에서 Git 저장소를 보기 위한 gitweb CGI 스크립트는 perl 스크립트 조각을 구성 파일로 사용합니다. "`our $variable = value`" 형식으로 변수를 설정할 수 있습니다. "#" 문자부터 줄 끝까지의 글은 무시됩니다. 자세한 내용은 **perlsyn**(1)을 참고하세요.

예:

```text
# gitweb configuration file for http://git.example.org
#
our $projectroot = "/srv/git"; # FHS recommendation
our $site_name = 'Example.org >> Repos';
```

구성 파일은 *gitweb.cgi* 스크립트를 생성할 때 gitweb에 내장된 기본 설정을 재정의하는 데 사용됩니다.

gitweb CGI 자체에 있는 구성 설정을 직접 고칠 수도 있지만, 그 변경 사항은 업그레이드할 때 사라집니다. 구성 설정을 CGI 스크립트와 같은 디렉터리에 있는 기본 이름 *gitweb_config.perl* 파일에 둘 수도 있습니다. 이렇게 하면 심볼릭 링크를 사용하여 구성이 서로 다른 gitweb 인스턴스를 여러 개 둘 수 있습니다.

일부 구성은 gitweb 전체가 아니라 저장소별로 제어할 수 있습니다. [gitweb(1)](gitweb.md) 맨페이지의 "저장소별 gitweb 구성" 하위 절을 참고하세요.

## 논의

Gitweb은 다음 출처에서 다음 순서로 구성 데이터를 읽습니다.

- 내장된 값(일부는 빌드 단계에서 설정됨),
- 공통 시스템 전역 구성 파일(기본값은 `/etc/gitweb-common.conf`),
- 인스턴스별 구성 파일(기본값은 설치된 gitweb과 같은 디렉터리에 있는 *gitweb_config.perl*), 또는 이 파일이 없으면 대체 시스템 전역 구성 파일(기본값은 `/etc/gitweb.conf`).

위 순서에서 나중에 읽는 구성 파일의 값이 앞서 얻은 값을 재정의합니다.

공통 시스템 전역 구성 파일, 대체 시스템 전역 구성 파일, 인스턴스별 구성 파일의 위치는 컴파일할 때 각각 빌드 시점 Makefile 구성 변수 `GITWEB_CONFIG_COMMON`, `GITWEB_CONFIG_SYSTEM`, `GITWEB_CONFIG`로 정의됩니다.

런타임에 환경 변수 `GITWEB_CONFIG_COMMON`, `GITWEB_CONFIG_SYSTEM`, `GITWEB_CONFIG`를 비어 있지 않은 값으로 설정하여 gitweb 구성 파일의 위치를 재정의할 수도 있습니다.

구성 파일은 (gitweb 자체가 작성된 언어인) Perl 코드 조각으로 불러와 처리되므로 구성 파일의 구문은 Perl 구문입니다. 변수는 보통 `our` 한정자를 사용하여("`our $variable = <value>`;"처럼) 설정합니다. 이는 새 버전의 gitweb이 어떤 변수를 더 이상 사용하지 않아 선언하지 않게 되더라도 구문 오류가 나지 않도록 하기 위한 것입니다.

read_config_file() 서브루틴을 사용하여 다른 구성 파일을 포함할 수 있습니다. 예를 들어 Gitolite(Git 저장소 관리 도구 중 하나)를 통한 저장소 보기 접근 제어와 관련된 gitweb 구성을 `/etc/gitweb-gitolite.conf` 같은 별도의 파일에 두고 싶을 수 있습니다. 이 파일을 포함하려면 다음을

```text
read_config_file("/etc/gitweb-gitolite.conf");
```

사용 중인 gitweb 구성 파일(예: 설치별 gitweb 구성 파일)의 어딘가에 넣습니다. read_config_file()은 읽을 파일이 있는지 스스로 확인하며, 파일을 찾을 수 없으면 아무 일도 하지 않습니다. 포함된 파일의 오류도 처리합니다.

구성 파일이 전혀 없는 기본 구성만으로도 일부 설치 환경에서는 완벽하게 잘 동작할 수 있습니다. 그래도 구성 파일은 여러 면에서 gitweb의 동작을 사용자 지정하거나 조정하는 데 유용하며, 일부 선택적 기능은 구성 가능한 `%features` 변수를 사용해 명시적으로 활성화하지 않으면 제공되지 않습니다(아래의 "gitweb 기능 구성하기" 절도 참고하세요).

## 구성 변수

일부 구성 변수의 기본값은 gitweb을 빌드할 때 설정되어 CGI 스크립트에 포함됩니다. 그러한 경우에는 변수 설명에 그 사실이 적혀 있습니다. gitweb을 빌드하고 설치하는 방법은 gitweb의 *INSTALL* 파일을 참고하세요.

### 저장소의 위치

아래에서 설명하는 구성 변수는 gitweb이 Git 저장소를 찾는 방법과 저장소를 표시하고 접근하는 방법을 제어합니다.

[gitweb(1)](gitweb.md) 맨페이지의 "저장소"와 그 뒤의 하위 절도 참고하세요.

`$projectroot`

:   프로젝트 경로 앞에 붙는 절대 파일 시스템 경로입니다. 저장소의 경로는 `$projectroot/$project`입니다. 설치 중에 `$GITWEB_PROJECTROOT`로 설정됩니다. gitweb이 저장소를 찾으려면 이 변수가 올바르게 설정되어 있어야 합니다.

    예를 들어 gitweb 구성 파일에 다음을 넣어 `$projectroot`를 "/srv/git"으로 설정하면

    ```text
    our $projectroot = "/srv/git";
    ```

    다음 URL과

    ```text
    http://git.example.com/gitweb.cgi?p=foo/bar.git
    ```

    이에 해당하는 path_info 기반 URL은

    ```text
    http://git.example.com/gitweb.cgi/foo/bar.git
    ```

    파일 시스템의 `/srv/git/foo/bar.git` 경로에 대응합니다.

`$projects_list`

:   프로젝트를 나열한 일반 텍스트 파일의 이름 또는 프로젝트를 찾기 위해 스캔할 디렉터리의 이름입니다.

    프로젝트 목록 파일에는 한 줄에 프로젝트를 하나씩, 다음 형식으로 나열해야 합니다.

    ```text
    <URI-encoded filesystem path to repository> SP <URI-encoded repository owner>
    ```

    이 변수의 기본값은 설치할 때 `GITWEB_LIST` makefile 변수로 결정됩니다. 이 변수가 비어 있으면 gitweb은 대신 `$projectroot` 디렉터리를 스캔하여 저장소를 찾습니다.

`$project_maxdepth`

:   `$projects_list` 변수가 설정되어 있지 않으면 gitweb은 파일 시스템을 재귀적으로 스캔하여 Git 저장소를 찾습니다. `$project_maxdepth`는 `$projectroot`(시작점)를 기준으로 탐색 깊이를 제한하는 데 사용됩니다. 즉, `$projectroot`에서 `$project_maxdepth`보다 멀리 떨어진 디렉터리는 건너뜁니다.

    이는 순전히 성능 최적화를 위한 것으로, 원래 재귀적 디렉터리 탐색이 느린 MacOS X를 위해 만들어졌습니다. Gitweb은 심볼릭 링크를 따라가지만, 순환을 감지하여 중복된 파일과 디렉터리를 무시합니다.

    이 변수의 기본값은 빌드 시점 구성 변수 `GITWEB_PROJECT_MAXDEPTH`로 결정되며, 그 기본값은 2007입니다.

`$export_ok`

:   이 파일이 (저장소에) 있는 경우에만 저장소를 표시합니다. 이 변수가 참으로 평가될 때만 효과가 있습니다. gitweb을 빌드할 때 `GITWEB_EXPORT_OK`를 설정하여 지정할 수 있습니다. 이 경로는 `GIT_DIR`을 기준으로 한 상대 경로입니다. [git-daemon(1)](git-daemon.md)은 `--export-all`로 시작하지 않는 한 *git-daemon-export-ok*를 사용합니다. 기본적으로 이 변수는 설정되어 있지 않으며, 이는 이 기능이 꺼져 있다는 뜻입니다.

`$export_auth_hook`

:   어떤 저장소를 표시할지 결정하는 데 사용되는 함수입니다. 이 서브루틴은 프로젝트의 전체 경로인 매개변수 하나를 받아야 하며, 참을 반환하면 그 프로젝트가 프로젝트 목록에 포함되고, $export_ok, $projects_list, $projects_maxdepth로 설명한 다른 요구 사항을 충족하는 한 gitweb을 통해 접근할 수 있습니다. 예:

    ```text
    our $export_auth_hook = sub { return -e "$_[0]/git-daemon-export-ok"; };
    ```

    다만 위의 동작은 대신 `$export_ok`를 사용해서도 할 수 있습니다.

    ```text
    our $export_ok = "git-daemon-export-ok";
    ```

    설정하지 않으면(기본값) 이 기능은 비활성화됩니다.

    [gitweb(1)](gitweb.md) 맨페이지의 "Git 저장소에 대한 접근 제어" 하위 절에 있는 더 복잡한 예제도 참고하세요.

`$strict_export`

:   개요 페이지에도 표시되는 저장소만 볼 수 있도록 허용합니다. 예를 들어 이렇게 하면 `$export_ok` 파일이 저장소가 표시되는지뿐만 아니라 사용 가능한지도 결정하게 됩니다. `$projects_list`가 프로젝트 목록이 있는 파일을 가리키면, 나열된 저장소만 gitweb에서 사용할 수 있습니다. gitweb을 빌드할 때 `GITWEB_STRICT_EXPORT`로 설정할 수 있습니다. 기본적으로 이 변수는 설정되어 있지 않으며, 이는 프로젝트 목록 페이지에서 숨겨진 저장소(예: $projects_list 파일에 나열되지 않은 저장소)에 직접 접근할 수 있다는 뜻입니다.

### 파일 찾기

다음 구성 변수는 gitweb에 파일을 찾을 위치를 알려 줍니다. 이 변수들의 값은 파일 시스템의 경로입니다.

`$GIT`

:   사용할 핵심 git 실행 파일입니다. 기본적으로 `$GIT_BINDIR/git`으로 설정되며, 이는 다시 기본적으로 `$`(`bindir`)`/git`으로 설정됩니다. 바이너리 패키지로 설치한 Git을 사용한다면 보통 "/usr/bin/git"으로 설정해야 합니다. 웹 서버의 PATH가 적절하다면 그냥 "git"이어도 되지만, 보안 관점에서는 git 바이너리의 절대 경로를 사용하는 것이 더 좋습니다. 여러 Git 버전이 설치되어 있다면 어느 것을 사용할지 선택하는 데 사용할 수 있습니다. gitweb이 동작하려면 (올바르게) 설정되어 있어야 합니다.

`$mimetypes_file`

:   `/etc/mime.types`를 시도하기 전에 (파일 확장자를 기준으로) MIME 유형을 추측하는 데 사용할 파일입니다. 이 경로가 상대 경로이면 CGI 스크립트가 아니라 현재 Git 저장소를 기준으로 한 경로로 취급된다는 점에 **유의하세요**. 설정하지 않으면 (파일 시스템에 있는 경우) `/etc/mime.types`만 사용됩니다. mimetypes 파일을 찾을 수 없으면 파일 확장자에 기반한 mimetype 추측이 비활성화됩니다. 기본적으로 설정되어 있지 않습니다.

`$highlight_bin`

:   사용할 highlight 실행 파일의 경로입니다(매개변수와 출력에 대한 가정 때문에 <http://andre-simon.de/zip/download.php> 에서 제공하는 것이어야 합니다). 기본적으로 *highlight*로 설정됩니다. 웹 서버의 PATH에 설치되어 있지 않다면 highlight 실행 파일의 전체 경로로 설정하세요. gitweb이 실제로 구문 강조를 사용하려면 *highlight* 기능이 설정되어 있어야 합니다.

    **참고**: 파일을 강조 표시하려면 파일의 구문 유형이 감지되어야 하고, "highlight"가 그 구문을 지원해야 합니다. 기본 구문 감지는 최소한의 수준이며, 기본적으로는 감지되지 않지만 지원되는 구문 유형이 많이 있습니다. 구문 감지를 추가하는 방법은 세 가지입니다. 첫 번째와 두 번째 우선순위는 `%highlight_basename`과 `%highlight_ext`이며, 각각 기본 이름(전체 파일 이름, 예: "Makefile")과 확장자(예: "sh")를 기준으로 감지합니다. 이 해시들의 키는 각각 기본 이름과 확장자이고, 키의 값은 `--syntax <syntax>`를 통해 "highlight"에 전달할 구문의 이름입니다. 마지막 우선순위는 파일의 첫 줄을 기준으로 언어를 감지하는(예: "#!/bin/bash" 줄과 일치) `Shebang` 정규 표현식의 "highlight" 구성입니다. 자세한 내용은 highlight 문서와 /etc/highlight/filetypes.conf에 있는 기본 구성을 참고하세요.

    예를 들어 호스팅하는 저장소에서 PHP 파일에 "phtml" 확장자를 사용하고 그 파일에 올바른 구문 강조를 적용하고 싶다면, gitweb 구성에 다음을 추가하면 됩니다.

    ```text
    our %highlight_ext;
    $highlight_ext{'phtml'} = 'php';
    ```

### 링크와 그 대상

아래에서 설명하는 구성 변수는 gitweb의 일부 링크에 대해 대상과 모양(글 또는 이미지)을 구성하고, 페이지에 필요한 요소(스타일시트, 파비콘, 이미지, 스크립트)를 찾을 위치를 구성합니다. 보통은 기본값 그대로 두지만, `@stylesheets` 변수는 예외일 수 있습니다.

@stylesheets

:   스타일시트의 URI 목록입니다(페이지의 기본 URI 기준). 스타일시트를 두 개 이상 지정할 수 있습니다. 예를 들어 "gitweb.css"를 기본으로 사용하고 사이트별 수정 사항을 별도의 스타일시트에 두면 gitweb을 더 쉽게 업그레이드할 수 있습니다. 예를 들어 gitweb 구성 파일에 다음을 넣어 `site` 스타일시트를

    ```text
    push @stylesheets, "gitweb-site.css";
    ```

    추가할 수 있습니다. 상대 경로인 값은 gitweb의 기본 URI를 기준으로 합니다.

    이 목록에는 gitweb의 표준 스타일시트 URI가 포함되어야 합니다. gitweb 스타일시트의 기본 URI는 빌드할 때 `GITWEB_CSS` makefile 변수로 설정할 수 있습니다. 기본값은 `static/gitweb.css`입니다(`CSSMIN` 변수가 정의되어 있으면, 즉 빌드 중에 CSS 축소기를 사용하면 `static/gitweb.min.css`).

    **참고**: 이전 gitweb에서 사용하던 레거시 `$stylesheet` 구성 변수도 있습니다. `$stylesheet` 변수가 정의되어 있으면 gitweb은 이 변수로 지정한 CSS 스타일시트만 사용합니다.

`$logo`

:   웹 서버에서 *git-logo.png*를 둔 위치, 더 일반적으로는 로고(72x27 크기)의 URI를 가리킵니다. 이 이미지는 각 gitweb 페이지의 오른쪽 위 모서리에 표시되며 Atom 피드의 로고로도 사용됩니다. gitweb의 기본 URI를 기준으로 합니다(경로로서). gitweb을 빌드할 때 `GITWEB_LOGO` 변수로 조정할 수 있습니다. 기본적으로 `static/git-logo.png`로 설정됩니다.

`$favicon`

:   웹 서버에서 *git-favicon.png*를 둔 위치, 더 일반적으로는 파비콘의 URI를 가리키며, "image/png" 유형으로 제공됩니다. 파비콘(웹사이트 아이콘)을 지원하는 웹 브라우저는 브라우저의 URL 표시줄과 북마크의 사이트 이름 옆에 파비콘을 표시할 수 있습니다. gitweb의 기본 URI를 기준으로 합니다. 빌드할 때 `GITWEB_FAVICON` 변수로 조정할 수 있습니다. 기본적으로 `static/git-favicon.png`로 설정됩니다.

`$javascript`

:   웹 서버에서 *gitweb.js*를 둔 위치, 더 일반적으로는 gitweb이 사용하는 JavaScript 코드의 URI를 가리킵니다. gitweb의 기본 URI를 기준으로 합니다. 빌드할 때 `GITWEB_JS` 빌드 시점 구성 변수로 설정할 수 있습니다.

    기본값은 `static/gitweb.js`이며, `JSMIN` 빌드 변수가 정의되었다면, 즉 빌드할 때 JavaScript 축소기를 사용했다면 `static/gitweb.min.js`입니다. 이 단일 파일은 여러 개별 JavaScript "모듈"에서 생성된다는 점에 **유의하세요**.

`$home_link`

:   모든 페이지 상단에 있는 홈 링크(뷰 "브레드크럼"의 첫 부분)의 대상입니다. 기본적으로 현재 페이지의 절대 URI(`$my_uri` 변수의 값, 또는 `$my_uri`가 정의되지 않았거나 빈 문자열이면 "/")로 설정됩니다.

`$home_link_str`

:   모든 페이지 상단에 있으며 `$home_link`(보통 프로젝트 목록이 있는 gitweb 메인 페이지)로 연결되는 "홈 링크"의 레이블입니다. gitweb의 "브레드크럼 경로" `<home-link> / <project> / <action>`의 첫 번째 구성 요소로 사용됩니다. 빌드할 때 `GITWEB_HOME_LINK_STR` 변수로 설정할 수 있습니다. 이 링크는 프로젝트 목록으로 연결되므로 기본적으로 "projects"로 설정됩니다. 사이트 이름으로 설정하는 것도 널리 쓰이는 방법입니다. 이 값은 원시 HTML로 취급되므로 신뢰할 수 없는 출처의 값으로 설정해서는 안 됩니다.

@extra_breadcrumbs

:   홈 링크 앞, 브레드크럼 경로의 시작 부분에 추가할 링크들입니다. gitweb 서버를 호스팅하는 조직과 부서처럼 논리적으로 gitweb 프로젝트 목록보다 "위"에 있는 페이지로 연결하는 데 사용합니다. 목록의 각 요소는 배열에 대한 참조이며, 요소 0은 링크 글(`$home_link_str`에 해당)이고 요소 1은 대상 URL(`$home_link`에 해당)입니다.

    예를 들어 다음 설정은 "home / dev / projects / …" 같은 브레드크럼 경로를 만들며, 여기서 "projects"가 홈 링크입니다.

    ```text
        our @extra_breadcrumbs = (
          [ 'home' => 'https://www.example.org/' ],
          [ 'dev'  => 'https://dev.example.org/' ],
        );
    ```

`$logo_url`
`$logo_label`

:   Git 로고 링크(다른 로고 이미지를 사용하기로 했다면 사이트 로고)의 URI와 레이블(제목)입니다. 기본적으로 둘 다 Git 홈페이지 <https://git-scm.com> 을 가리킵니다. 과거에는 <https://www.kernel.org> 에 있는 Git 문서를 가리켰습니다.

### gitweb의 모양 바꾸기

아래에서 설명하는 변수를 사용하여 gitweb이 생성하는 페이지의 모양을 조정할 수 있습니다. 사이트 이름을 바꾸고, 모든 페이지에 공통 머리글과 바닥글을 추가하고, 메인 페이지(프로젝트 목록 페이지)에 이 gitweb 설치에 대한 설명을 추가하는 등의 작업을 할 수 있습니다.

`$site_name`

:   페이지 제목에 표시할 사이트 또는 조직의 이름입니다. 북마크 등에서 더 명확하게 보이도록 설명적인 이름으로 설정하세요. 이 변수가 설정되어 있지 않으면 gitweb은 `SERVER_NAME CGI` 환경 변수의 값을 사용하여 사이트 이름을 "$SERVER_NAME Git"으로 설정하고, 그 변수도 설정되어 있지 않으면(예: gitweb을 독립 실행형 스크립트로 실행하는 경우) "Untitled Git"으로 설정합니다.

    빌드할 때 `GITWEB_SITENAME`으로 설정할 수 있습니다. 기본적으로 설정되어 있지 않습니다.

`$site_html_head_string`

:   각 페이지의 &lt;head&gt; 섹션에 포함할 HTML 조각입니다. 빌드할 때 `GITWEB_SITE_HTML_HEAD_STRING`으로 설정할 수 있습니다. 기본값은 없습니다.

`$site_header`

:   각 페이지의 상단에 포함할 HTML이 있는 파일의 이름입니다. *gitweb.cgi* 스크립트가 있는 디렉터리를 기준으로 합니다. 빌드할 때 `GITWEB_SITE_HEADER`로 설정할 수 있습니다. 기본값은 없습니다.

`$site_footer`

:   각 페이지의 하단에 포함할 HTML이 있는 파일의 이름입니다. *gitweb.cgi* 스크립트가 있는 디렉터리를 기준으로 합니다. 빌드할 때 `GITWEB_SITE_FOOTER`로 설정할 수 있습니다. 기본값은 없습니다.

`$home_text`

:   HTML 파일의 이름으로, 파일이 있으면 gitweb 프로젝트 개요 페이지("projects_list" 뷰)에 포함됩니다. gitweb.cgi 스크립트가 있는 디렉터리를 기준으로 합니다. 기본값은 빌드할 때 `GITWEB_HOMETEXT` 변수로 조정할 수 있습니다. 기본적으로 *indextext.html*로 설정됩니다.

`$projects_list_description_width`

:   프로젝트 목록의 "Description" 열 너비(문자 수)입니다. 더 긴 설명은 (단어 경계에서 자르려고 시도하면서) 잘립니다. 전체 설명은 *title* 어트리뷰트에서 볼 수 있습니다(보통 마우스를 올리면 표시됨). 기본값은 25이며, 긴 프로젝트 설명을 사용한다면 너무 작을 수 있습니다.

`$default_projects_order`

:   프로젝트 목록 페이지에서 프로젝트를 정렬하는 기본값입니다. 즉, 프로젝트 목록을 명시적으로 정렬하지 않았을 때(URL에 "o" CGI 쿼리 매개변수가 없을 때) 사용되는 정렬 순서입니다. 유효한 값은 "none"(정렬 안 함), "project"(프로젝트 이름, 즉 `$projectroot`를 기준으로 한 저장소 경로순), "descr"(프로젝트 설명), "owner", "age"(가장 최근 커밋의 날짜순)입니다.

    기본값은 "project"입니다. 알 수 없는 값은 정렬하지 않음을 뜻합니다.

### gitweb의 동작 바꾸기

다음 구성 변수는 gitweb의 *내부* 동작을 제어합니다.

`$default_blob_plain_mimetype`

:   mimetype 검사 결과로 다른 유형이 나오지 않을 때 blob_plain(원시) 뷰에 사용할 기본 mimetype입니다. 기본값은 "text/plain"입니다. Gitweb은 `$mimetypes_file`(설정되어 있고 파일이 있는 경우)과 `/etc/mime.types` 파일을 사용하여 파일 이름의 확장자를 기준으로 표시할 파일의 mimetype을 추측합니다(**mime.types**(5) 맨페이지 참고. gitweb은 파일 이름 확장자 규칙만 지원합니다).

`$default_text_plain_charset`

:   텍스트 파일의 기본 문자 집합입니다. 설정하지 않으면 웹 서버 구성이 사용됩니다. 기본적으로 설정되어 있지 않습니다.

`$fallback_encoding`

:   Gitweb은 줄에 UTF-8이 아닌 문자가 있으면 이 문자 집합으로 가정합니다. 대체 디코딩은 오류 검사 없이 사용되므로 "utf-8"일 수도 있습니다. 값은 유효한 인코딩이어야 합니다. 목록은 **Encoding::Supported**(3pm) 맨페이지를 참고하세요. 기본값은 "latin1", 즉 "iso-8859-1"입니다.

@diff_opts

:   git-diff와 git-diff-tree의 이름 변경 감지 옵션입니다. 기본값은 ('-M')입니다. 복사도 감지하려면 ('-C') 또는 ('-C', '-C')로 설정하고, 이름 변경 감지를 원하지 않으면 () 즉 빈 목록으로 설정하세요.

    이름 변경 감지와 특히 복사 감지는 CPU를 상당히 많이 사용할 수 있다는 점에 **유의하세요**. 또한 위에서 언급한 옵션으로 생성한 패치는 Git이 아닌 도구에서 문제가 될 수 있으며, 특히 파일 복사('-C')나 교차 이름 변경('-B')이 포함된 경우에 그렇습니다.

### 일부 선택적 기능과 정책

대부분의 기능은 `%feature` 해시로 구성하지만, 일부 추가 gitweb 기능은 아래에서 설명하는 변수를 사용하여 켜고 구성할 수 있습니다. 이 목록에는 gitweb의 모양을 제어하는 구성 변수 외에 gitweb의 관리 측면을 구성하는 변수도 들어 있습니다(예: 교차 사이트 스크립팅 방지나 부하 제한. 전자는 부수적으로 "summary" 페이지의 모양에도 영향을 줍니다).

@git_base_url_list

:   Git 기본 URL의 목록입니다. 이 URL들은 프로젝트를 어디에서 페치할 수 있는지 설명하는 URL을 생성하는 데 사용되며, 생성된 URL은 프로젝트 요약 페이지에 표시됩니다. 전체 페치 URL은 이 목록의 각 요소에 대해 "`$git_base_url/$project`"입니다. 기본 URL을 여러 개 설정할 수 있습니다(예: `git://` 프로토콜용 하나와 `http://` 프로토콜용 하나).

    저장소별 구성은 `$GIT_DIR/cloneurl` 파일이나 프로젝트 구성에 있는 다중 값 `gitweb.url` 구성 변수의 값으로 설정할 수 있습니다. 저장소별 구성은 `@git_base_url_list` 요소와 프로젝트 이름으로 조합한 값보다 우선합니다.

    빌드할 때 `GITWEB_BASE_URL` 빌드 시점 구성 변수를 설정하여 값 하나(이 목록의 항목 하나)를 설정할 수 있습니다. 기본적으로 (), 즉 빈 목록으로 설정됩니다. 이는 gitweb이 프로젝트 이름으로 (페치할) 프로젝트 URL을 만들려고 하지 않는다는 뜻입니다.

`$projects_list_group_categories`

:   프로젝트 목록 페이지에서 프로젝트를 카테고리별로 묶는 기능을 활성화할지 여부입니다. 프로젝트의 카테고리는 각 저장소의 `$GIT_DIR/category` 파일이나 구성에 있는 `gitweb.category` 변수로 결정됩니다. 기본적으로 비활성화되어 있습니다(0으로 설정).

`$project_list_default_category`

:   카테고리가 지정되지 않은 프로젝트의 기본 카테고리입니다. 빈 문자열로 설정하면 그러한 프로젝트는 분류되지 않은 상태로 남아 분류된 프로젝트보다 위인 맨 위에 나열됩니다. 프로젝트 카테고리가 활성화된 경우, 즉 `$projects_list_group_categories`가 참인 경우에만 사용됩니다. 기본적으로 ""(빈 문자열)로 설정됩니다.

`$prevent_xss`

:   참이면 저장소의 콘텐츠가 교차 사이트 스크립팅(XSS) 공격을 일으키지 못하도록 일부 gitweb 기능을 비활성화합니다. 저장소의 콘텐츠를 신뢰하지 않는다면 참으로 설정하세요. 기본값은 거짓입니다(0으로 설정).

`$maxload`

:   gitweb 쿼리에 계속 응답할 최대 부하를 설정하는 데 사용됩니다. 서버 부하가 이 값을 초과하면 gitweb은 "503 Service Unavailable" 오류를 반환합니다. gitweb이 서버 부하의 값을 확인할 수 없으면 0으로 간주합니다. 현재는 `/proc/loadavg`를 사용하는 Linux에서만 동작하며, 이때 부하는 시스템의 활성 작업 수, 즉 실제로 실행 중인 프로세스 수를 지난 1분 동안 평균한 값입니다.

    이 기능을 끄려면 `$maxload`를 정의되지 않은 값(`undef`)으로 설정하세요. 기본값은 300입니다.

`$omit_age_column`

:   참이면 프로젝트 목록 페이지에서 가장 최근 커밋의 날짜가 있는 열을 생략합니다. 저장소마다 약간의 I/O와 포크 한 번을 절약할 수 있습니다.

`$omit_owner`

:   참이면 저장소 소유자에 대한 정보를 표시하지 않습니다.

`$per_request_config`

:   코드 참조로 설정하면 요청마다 한 번씩 실행됩니다. 이 방법으로 세션마다 바뀌는 구성 부분을 설정할 수 있습니다. 예를 들어 gitweb 구성 파일에서 다음 코드를 사용할 수 있습니다.

    ```text
    our $per_request_config = sub {
            $ENV{GL_USER} = $cgi->remote_user || "gitweb";
    };
    ```

    `$per_request_config`가 코드 참조가 아니면 불리언 값으로 해석됩니다. 참이면 gitweb은 요청마다 한 번씩 구성 파일을 처리하고, 거짓이면 gitweb이 실행될 때마다 구성 파일을 한 번만 처리합니다. 기본값은 참입니다(1로 설정).

    **참고**: `$my_url`, `$my_uri`, `$base_url`은 매 요청 전에 기본값으로 덮어써지므로, 이 값을 바꾸고 싶다면 이 변수를 참으로 설정하거나 원하는 변경을 수행하는 코드 참조로 설정해야 합니다.

    이 변수는 mod_perl, FastCGI, Plackup처럼 단일 gitweb 인스턴스로 여러 요청을 처리하는 지속형 웹 환경을 사용할 때만 의미가 있습니다.

### 기타 변수

보통은 아래에서 설명하는 구성 변수를 변경(조정)할 필요가 없습니다. gitweb이 자동으로 올바른 값으로 설정합니다.

`$version`

:   Gitweb 버전으로, gitweb.perl에서 gitweb.cgi를 만들 때 자동으로 설정됩니다. 수정한 gitweb을 실행한다면 이 값을 바꾸고 싶을 수 있습니다. 예를 들어

    ```text
    our $version .= " with caching";
    ```

    캐싱을 지원하도록 수정한 버전의 gitweb을 실행하는 경우에는 위와 같이 합니다. 이 변수는 순전히 정보 제공용이며, 예를 들어 HTML 헤더의 "generator" 메타 헤더에 사용됩니다.

`$my_url`
`$my_uri`

:   gitweb 스크립트의 전체 URL과 절대 URL입니다. 이전 버전의 gitweb에서는 이 변수들을 설정해야 할 수도 있었지만, 이제는 그럴 필요가 없습니다. 그래도 설정해야 한다면 `$per_request_config`를 참고하세요.

`$base_url`

:   gitweb이 생성한 페이지에서 상대 URL(예: 상대 URL인 경우의 `$logo`, `$favicon`, `@stylesheets`)의 기본 URL입니다. PATH_INFO가 비어 있지 않은 URL에만 필요하며 `<base href="$base_url">`로 사용됩니다. 보통 gitweb이 값을 올바르게 설정하므로 이 변수를 $my_uri나 "/" 등으로 설정할 필요가 없습니다. 그래도 재정의해야 한다면 `$per_request_config`를 참고하세요.

## gitweb 기능 구성하기

많은 gitweb 기능은 `%feature` 해시를 사용하여 활성화(또는 비활성화)하고 구성할 수 있습니다. gitweb 기능의 이름이 이 해시의 키입니다.

각 `%feature` 해시 요소는 해시 참조이며 구조는 다음과 같습니다.

```text
"<feature-name>" => {
        "sub" => <feature-sub-(subroutine)>,
        "override" => <allow-override-(boolean)>,
        "default" => [ <options>... ]
},
```

일부 기능은 프로젝트별로 재정의할 수 없습니다. 그러한 기능의 경우 해당 `%feature` 해시 요소의 구조는 더 단순한 형태입니다.

```text
"<feature-name>" => {
        "override" => 0,
        "default" => [ <options>... ]
},
```

보다시피 'sub' 요소가 없습니다.

기능 구성의 각 부분이 뜻하는 바는 아래와 같습니다.

default

:   (있는 경우) 기능 매개변수의 목록(배열 참조)이며, 해당 기능을 켜고 끄는(활성화 또는 비활성화하는) 데에도 사용됩니다.

    현재는 기능이 구성 매개변수를 받지 않고 'default'가 기능을 켜거나 끄는 데만 사용되더라도 **항상** 배열 참조입니다. 이 경우 이 요소를 [`1`]로 설정하여 기능을 켜고, [`0`]으로 설정하여 끕니다. "예제" 절에 있는 "blame" 기능에 관한 단락도 참고하세요.

    매개변수를 받는(구성 가능한) 기능을 비활성화하려면 이 요소를 빈 목록, 즉 []로 설정해야 합니다.

override

:   이 필드의 값이 참이면 해당 기능을 재정의할 수 있습니다. 즉, 저장소별로 구성(또는 활성화/비활성화)할 수 있습니다.

    보통 주어진 "&lt;feature&gt;"는 저장소별 Git 구성 파일의 `gitweb.<feature>` 구성 변수로 구성할 수 있습니다.

    기본적으로 재정의할 수 있는 기능은 없다는 점에 **유의하세요**.

sub

:   구현의 내부 세부 사항입니다. 중요한 점은 이 필드가 없으면 해당 기능의 저장소별 재정의가 지원되지 않는다는 것입니다.

    gitweb 구성 파일에서 이것을 변경할 필요는 전혀 없을 것입니다.

### `%feature`의 기능

`%feature` 해시로 구성할 수 있는 gitweb 기능은 아래와 같습니다. 이 목록은 완전한 목록이어야 하지만, 궁극적으로 권위 있고 완전한 목록은 gitweb.cgi 소스 코드에 있으며 기능은 주석에 설명되어 있습니다.

blame

:   각 줄을 마지막으로 수정한 커밋을 줄마다 보여 주는 "blame" 및 "blame_incremental" 블롭 뷰를 활성화합니다. [git-blame(1)](git-blame.md)을 참고하세요. CPU를 매우 많이 사용할 수 있으므로 기본적으로 비활성화되어 있습니다.

    이 기능은 저장소의 `gitweb.blame` 구성 변수(불리언)를 통해 저장소별로 구성할 수 있습니다.

snapshot

:   사용자가 임의의 트리나 커밋의 압축 아카이브를 다운로드할 수 있게 하는 "snapshot" 액션을 활성화하고 구성합니다. 아카이브는 [git-archive(1)](git-archive.md)가 생성하며 추가로 압축될 수도 있습니다. 프로젝트가 크면 트래픽이 많이 발생할 수 있습니다.

    'default'의 값은 제공하려는 스냅샷 형식 이름의 목록이며, 이름은 `%known_snapshot_formats` 해시에 정의되어 있습니다. 지원되는 형식에는 "tgz", "tbz2", "txz"(gzip/bzip2/xz로 압축한 tar 아카이브)와 "zip"이 있습니다. 확정적인 목록은 gitweb 소스를 참고하세요. 기본적으로 "tgz"만 제공됩니다.

    이 기능은 저장소의 `gitweb.snapshot` 구성 변수를 통해 저장소별로 구성할 수 있습니다. 이 변수에는 쉼표로 구분한 형식 목록 또는 스냅샷을 비활성화하는 "none"을 넣습니다. 알 수 없는 값은 무시됩니다.

grep

:   현재 선택한 트리(디렉터리)에서 주어진 문자열이 들어 있는 파일을 나열하는 grep 검색을 활성화합니다. [git-grep(1)](git-grep.md)을 참고하세요. 물론 CPU를 많이 사용할 수 있습니다. 기본적으로 활성화되어 있습니다.

    이 기능은 저장소의 `gitweb.grep` 구성 변수(불리언)를 통해 저장소별로 구성할 수 있습니다.

pickaxe

:   파일에 주어진 문자열을 추가하거나 제거한 커밋을 나열하는 이른바 pickaxe 검색을 활성화합니다. "blame" 액션의 실용적이고 훨씬 빠른 대안이 될 수 있지만, 여전히 CPU를 많이 사용할 수 있습니다. 기본적으로 활성화되어 있습니다.

    pickaxe 검색은 [git-log(1)](git-log.md)에 설명되어 있습니다(자세한 내용을 위해 [gitdiffcore(7)](gitdiffcore.md)의 pickaxe 항목을 참고하도록 안내하는 `-S<string>` 옵션의 설명 부분).

    이 기능은 저장소의 `gitweb.pickaxe` 구성 변수(불리언)를 설정하여 저장소별로 구성할 수 있습니다.

show-sizes

:   "tree" 뷰에서 `ls -l`과 비슷하게 별도의 열에 블롭(일반 파일)의 크기를 표시하는 기능을 활성화합니다. [git-ls-tree(1)](git-ls-tree.md) 맨페이지의 `-l` 옵션 설명을 참고하세요. 약간의 I/O 비용이 듭니다. 기본적으로 활성화되어 있습니다.

    이 기능은 저장소의 `gitweb.showSizes` 구성 변수(불리언)를 통해 저장소별로 구성할 수 있습니다.

patches

:   커밋 목록을 이메일(일반 텍스트) 출력 형식으로 표시하는 "patches" 뷰를 활성화하고 구성합니다. [git-format-patch(1)](git-format-patch.md)도 참고하세요. 값은 "patches" 뷰에서 생성되는 패치 집합에 들어가는 패치의 최대 개수입니다. *default* 필드는 단일 항목이 있는 목록으로 설정하고, 패치 뷰를 비활성화하려면 빈 목록으로, 제한을 없애려면 음수 하나만 있는 목록으로 설정합니다. 기본값은 16입니다.

    이 기능은 저장소의 `gitweb.patches` 구성 변수(정수)를 통해 저장소별로 구성할 수 있습니다.

avatar

:   아바타 지원입니다. 이 기능을 활성화하면 "shortlog"나 "commit" 같은 뷰에서 각 커미터와 작성자의 이메일에 연결된 아바타를 표시합니다.

    현재 사용할 수 있는 제공자는 **"gravatar"**와 **"picon"**입니다. 한 번에 하나의 제공자만 선택할 수 있습니다(*default*는 요소가 하나인 목록입니다). 알 수 없는 제공자를 지정하면 이 기능은 비활성화됩니다. 일부 제공자는 추가 Perl 패키지를 설치해야 할 수도 있다는 점에 **유의하세요**. 자세한 내용은 `gitweb/INSTALL`을 참고하세요.

    이 기능은 저장소의 `gitweb.avatar` 구성 변수를 통해 저장소별로 구성할 수 있습니다.

    아이콘과 아바타의 픽셀 크기가 있는 `%avatar_size`도 참고하세요("default"는 "log"와 "shortlog"처럼 한 줄인 경우에, "double"은 "commit", "commitdiff", "tag"처럼 두 줄인 경우에 사용됩니다). 기본 글꼴 크기나 줄 높이를 변경했다면(예: `@stylesheets`에 추가 CSS 스타일시트를 추가하여) 이 값들도 변경하는 것이 적절할 수 있습니다.

email-privacy

:   생성된 HTML 등의 콘텐츠에서 이메일 주소를 가립니다. Git 로그의 작성자/커미터 부분과 설명 부분에서 가져온 이메일 주소를 알아볼 수 없게 합니다. 이는 주소를 수집하고 악용하는 웹 크롤러를 방해하기 위한 것입니다. 그러한 크롤러는 robots.txt를 존중하지 않을 수 있습니다. 사용자와 사용자의 도구에도 주소가 가려진 상태로 보인다는 점에 유의하세요. Gitweb이 워크플로의 마지막 단계가 아니라면, 이후 단계가 가려진 정보를 받아 잘못 동작할 수 있습니다. 기본적으로 비활성화되어 있습니다.

highlight

:   "blob" 뷰의 서버 측 구문 강조 지원입니다. `$highlight_bin` 프로그램을 사용할 수 있어야 하므로(위 "구성 변수" 절에 있는 이 변수의 설명 참고) 기본적으로 비활성화되어 있습니다.

    이 기능은 저장소의 `gitweb.highlight` 구성 변수(불리언)를 통해 저장소별로 구성할 수 있습니다.

remote_heads

:   "heads" 목록에 원격 헤드(원격 추적 브랜치)를 표시하는 기능을 활성화합니다. 대부분의 경우 원격 추적 브랜치 목록은 불필요한 내부의 비공개 세부 사항이므로 이 기능은 기본적으로 비활성화되어 있습니다. 보통 로컬 저장소를 둘러보는 데 사용되는 [git-instaweb(1)](git-instaweb.md)은 이 기능을 활성화하여 사용합니다.

    이 기능은 저장소의 `gitweb.remote_heads` 구성 변수(불리언)를 통해 저장소별로 구성할 수 있습니다.

나머지 기능은 프로젝트별로 재정의할 수 없습니다.

search

:   작성자, 커미터 또는 커밋 글이 주어진 문자열과 일치하는 커밋을 나열하는 텍스트 검색을 활성화합니다. [git-log(1)](git-log.md) 맨페이지의 `--author`, `--committer`, `--grep` 옵션 설명을 참고하세요. 기본적으로 활성화되어 있습니다.

    프로젝트별 재정의는 지원되지 않습니다.

forks

:   이 기능을 활성화하면 gitweb은 프로젝트 루트(기본 이름)의 하위 디렉터리에 있는 프로젝트를 기존 프로젝트의 포크로 간주합니다. 각 프로젝트 `$projname.git`에 대해 `$projname/` 디렉터리와 그 하위 디렉터리에 있는 프로젝트는 메인 프로젝트 목록에 표시되지 않습니다. 대신 `$projname` 옆에 '+' 표시가 나타나며, 이는 모든 포크(`$projname/` 하위 디렉터리의 모든 프로젝트)를 나열하는 "forks" 뷰로 연결됩니다. 또한 프로젝트 요약 페이지에서도 프로젝트의 "forks" 뷰로 연결됩니다.

    프로젝트 목록을 파일에서 가져오는 경우(`$projects_list`가 파일을 가리키는 경우), 포크는 그 파일에서 메인 프로젝트 뒤에 나열되어 있을 때만 인식됩니다.

    프로젝트별 재정의는 지원되지 않습니다.

actions

:   모든 프로젝트 페이지의 액션 표시줄에 사용자 지정 링크를 삽입합니다. 이를 통해 gitweb에 통합되는 서드파티 스크립트로 연결할 수 있습니다.

    "default" 값은 ("`<label>`", "`<link>`", "`<position>`") 형식의 세 값 묶음의 목록으로 이루어집니다. 여기서 "position"은 그 뒤에 링크를 삽입할 레이블이고, "link"는 형식 문자열로 `%n`은 프로젝트 이름으로, `%f`는 파일 시스템 안의 프로젝트 경로(즉 "$projectroot/$project")로, `%h`는 현재 해시('h' gitweb 매개변수)로, `%b`는 현재 해시 베이스('hb' gitweb 매개변수)로 확장됩니다. `%%`는 '%'로 확장됩니다.

    예를 들어 이 페이지를 작성할 당시 Git 호스팅 사이트 <https://repo.or.cz> 는 (서드파티 도구 **git-browser**를 사용하는) 그래프 로그를 활성화하기 위해 이 값을 다음과 같이 설정했습니다.

    ```text
    $feature{'actions'}{'default'} =
            [ ('graphiclog', '/git-browser/by-commit.html?r=%n', 'summary')];
    ```

    이렇게 하면 "summary" 링크 뒤에 "graphiclog"라는 제목의 링크가 추가되며, 이 링크는 `r=<project>`를 쿼리 매개변수로 전달하면서 `git-browser` 스크립트로 연결됩니다.

    프로젝트별 재정의는 지원되지 않습니다.

timed

:   각 페이지를 생성하고 표시하는 데 걸린 시간과 사용된 Git 명령의 수를 페이지 바닥글(페이지 하단)에 표시하는 기능을 활성화합니다. 예를 들어 바닥글에 "This page took 6.53325 seconds and 13 Git commands to generate."가 표시될 수 있습니다. 기본적으로 비활성화되어 있습니다.

    프로젝트별 재정의는 지원되지 않습니다.

javascript-timezone

:   JavaScript를 통해 gitweb 출력에 있는 날짜의 공통 시간대를 변경하는 기능을 활성화하고 구성합니다. gitweb 출력에 있는 날짜에는 "commit", "commitdiff", "log" 뷰의 authordate와 committerdate, "tag" 뷰의 taggerdate가 포함됩니다. 기본적으로 활성화되어 있습니다.

    값은 세 개의 값으로 이루어진 목록입니다. 즉, (클라이언트가 다른 시간대를 선택하여 쿠키에 저장하지 않은 경우에 사용할) 기본 시간대, 선택한 시간대를 저장할 쿠키의 이름, 조작할 날짜를 표시하는 데 사용할 CSS 클래스입니다. 이 기능을 끄려면 "default"를 빈 목록 []으로 설정하세요.

    일반적인 gitweb 구성 파일에서는 시작(기본) 시간대만 변경하고 나머지 요소는 기본값으로 둡니다.

    ```text
    $feature{'javascript-timezone'}{'default'}[0] = "utc";
    ```

    여기에 제시된 예제 구성은 하위 및 상위 호환성이 보장됩니다.

    시간대 값은 "local"(브라우저가 사용하는 로컬 시간대), "utc"(JavaScript 또는 이 기능이 비활성화되었을 때 gitweb이 사용하는 시간대) 또는 "+0200"처럼 "+/-HHMM" 형식의 숫자 시간대일 수 있습니다.

    프로젝트별 재정의는 지원되지 않습니다.

extra-branch-refs

:   브랜치 참조로 사용할 "refs" 아래의 추가 디렉터리 목록입니다. 예를 들어 refs/heads/ 아래의 모든 브랜치는 검토 후 푸시하는 공식 브랜치이고, refs/sandbox/, refs/wip, refs/other 아래의 브랜치는 권한이 훨씬 넓은 사용자 브랜치인 gerrit 환경을 사용한다면, 이 변수를 다음과 같이 설정할 수 있습니다.

    ```text
    $feature{'extra-branch-refs'}{'default'} =
            ['sandbox', 'wip', 'other'];
    ```

    이 기능은 $feature{*extra-branch-refs*}{*override*}를 참으로 설정한 뒤 저장소의 `gitweb.extraBranchRefs` 구성 변수를 통해 저장소별로 구성할 수 있습니다. 이 변수에는 공백으로 구분한 참조 목록을 넣습니다. 예:

    ```text
    [gitweb]
            extraBranchRefs = sandbox wip other
    ```

    gitweb.extraBranchRefs는 실제로 다중 값 구성 변수이므로, 다음 예제도 올바르며 결과는 위의 예제와 같습니다.

    ```text
    [gitweb]
            extraBranchRefs = sandbox
            extraBranchRefs = wip other
    ```

    "git check-ref-format"의 검사를 통과하지 못하는 참조를 지정하면 오류입니다. 중복된 값은 걸러집니다.

## 예제

blame, pickaxe 검색, 스냅샷 지원("tar.gz"와 "zip" 스냅샷 허용)을 활성화하면서 개별 프로젝트에서 끌 수 있도록 허용하려면, GITWEB_CONFIG 파일에 다음을 넣으세요.

```text
$feature{'blame'}{'default'} = [1];
$feature{'blame'}{'override'} = 1;

$feature{'pickaxe'}{'default'} = [1];
$feature{'pickaxe'}{'override'} = 1;

$feature{'snapshot'}{'default'} = ['zip', 'tgz'];
$feature{'snapshot'}{'override'} = 1;
```

스냅샷 기능의 재정의를 허용하는 경우, 전역적으로 비활성화할 스냅샷 형식을 지정할 수 있습니다. 원하는 명령줄 옵션(압축 수준 설정 등)을 추가할 수도 있습니다. 예를 들어 gitweb 구성 파일에 다음 줄을 추가하면 Zip으로 압축한 스냅샷을 비활성화하고 **gzip**(1)을 수준 6으로 실행하도록 설정할 수 있습니다.

```text
$known_snapshot_formats{'zip'}{'disabled'} = 1;
$known_snapshot_formats{'tgz'}{'compressor'} = ['gzip','-6'];
```

## 버그

대체 구성 파일(`/etc/gitweb.conf`)과 그 위치를 재정의하는 환경 변수(*GITWEB_CONFIG_SYSTEM*)의 이름이 "대체(fallback)" 역할을 반영했다면 디버깅이 더 쉬웠을 것입니다. 현재 이름은 이미 동작하는 환경을 망가뜨리지 않기 위해 유지됩니다.

## 환경

인스턴스별 구성 파일과 시스템 전역 구성 파일의 위치는 다음 환경 변수로 재정의할 수 있습니다.

GITWEB_CONFIG

:   인스턴스별 구성 파일의 위치를 설정합니다.

GITWEB_CONFIG_SYSTEM

:   대체 시스템 전역 구성 파일의 위치를 설정합니다. 이 파일은 인스턴스별 구성 파일이 없는 경우에만 읽습니다.

GITWEB_CONFIG_COMMON

:   공통 시스템 전역 구성 파일의 위치를 설정합니다.

## 파일

gitweb_config.perl

:   인스턴스별 구성 파일의 기본 이름입니다. 이 파일의 형식은 위에 설명되어 있습니다.

/etc/gitweb.conf

:   대체 시스템 전역 구성 파일의 기본 이름입니다. 이 파일은 인스턴스별 구성 변수를 찾을 수 없는 경우에만 사용됩니다.

/etc/gitweb-common.conf

:   공통 시스템 전역 구성 파일의 기본 이름입니다.

## 함께 보기

[gitweb(1)](gitweb.md), [git-instaweb(1)](git-instaweb.md)

*gitweb/README*, *gitweb/INSTALL*

## GIT

[git(1)](git.md) 모음의 일부입니다.
