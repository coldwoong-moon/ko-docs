<!-- 원문: https://git-scm.com/docs/gitweb | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# gitweb(1)

## 이름

gitweb - Git 웹 인터페이스(Git 저장소의 웹 프런트엔드)

## 개요

gitweb을 시작하려면 Git 저장소에서 [git-instaweb(1)](git-instaweb.md)을 실행합니다. 그러면 웹 서버를 구성하고 시작한 다음 gitweb을 여는 웹 브라우저를 실행합니다.

## 설명

Gitweb은 Git 저장소에 대한 웹 인터페이스를 제공합니다. 기능은 다음과 같습니다.

- 공통 루트를 가진 여러 Git 저장소 보기.
- 저장소의 모든 리비전 둘러보기.
- 임의의 리비전에서 저장소에 있는 파일의 내용 보기.
- 브랜치의 리비전 로그, 파일과 디렉터리의 이력을 보고 무엇이 언제 누구에 의해 변경되었는지 확인하기.
- 임의의 파일의 blame/annotation 세부 정보 보기(활성화된 경우).
- 임의의 브랜치에 대해 커밋의 RSS 및 Atom 피드 생성하기. 피드는 최신 웹 브라우저에서 자동으로 검색됩니다.
- 한 리비전에서 변경된 모든 것을 보고, 리비전을 하나씩 이동하며 저장소의 이력 보기.
- 커밋 메시지가 주어진 검색어와 일치하는 커밋 찾기.

gitweb 자체로 둘러볼 수 있는 gitweb 소스 코드는 <https://repo.or.cz/w/git.git/tree/HEAD:/gitweb/> 를 참고하세요.

## 구성

gitweb 동작의 여러 측면은 구성 파일 `gitweb_config.perl` 또는 `/etc/gitweb.conf`를 통해 제어할 수 있습니다. 자세한 내용은 [gitweb.conf(5)](gitweb.conf.md)를 참고하세요.

### 저장소

Gitweb은 하나 이상의 Git 저장소의 정보를 보여 줄 수 있습니다. 이 저장소들은 모두 로컬 파일 시스템에 있어야 하고 공통 저장소 루트를 공유해야 합니다. 즉, 모두 단일 상위 저장소 아래에 있어야 합니다(다만 "고급 웹 서버 설정" 절의 "여러 프로젝트 루트를 사용하는 웹 서버 구성" 하위 절도 참고하세요).

```text
our $projectroot = '/path/to/parent/directory';
```

`$projectroot`의 기본값은 `/pub/git`입니다. gitweb을 빌드할 때 `GITWEB_PROJECTROOT` 빌드 구성 변수로 변경할 수 있습니다.

기본적으로 `$projectroot` 아래의 모든 Git 저장소가 gitweb에 표시되고 사용할 수 있습니다. 프로젝트 목록은 기본적으로 `$projectroot` 디렉터리에서 Git 저장소를 스캔하여 생성됩니다(더 정확히는 객체 데이터베이스를 스캔합니다. gitweb은 작업 영역에는 관심이 없으며 "베어" 저장소를 보여 주는 데 가장 적합합니다).

gitweb에서 저장소의 이름은 `$projectroot`를 기준으로 한 `$GIT_DIR`(객체 데이터베이스)의 경로입니다. 따라서 저장소 $repo는 "$projectroot/$repo"에 있습니다.

### 프로젝트 목록 파일 형식

gitweb이 $projectroot부터 파일 시스템을 스캔하여 저장소를 찾게 하는 대신, (몇 가지 추가 정보와 함께) 프로젝트 목록이 있는 일반 텍스트 파일을 가리키도록 `$projects_list`를 설정하여 표시할 프로젝트의 미리 생성된 목록을 제공할 수 있습니다.

이 파일은 다음 형식을 사용합니다.

- 한 줄에 (프로젝트/저장소의) 레코드 하나. 줄 이어쓰기(줄바꿈 이스케이프)는 지원하지 않습니다.
- 앞뒤 공백은 무시됩니다.
- 필드는 공백으로 구분합니다. 연속된 공백은 길이에 관계없이 필드 구분자로 사용할 수 있습니다(Perl의 "`split`(" ", `$line`)" 규칙).
- 필드는 RFC 3986의 2.1절(Percent-Encoding)에 정의된 URI 인코딩을 수정한 방식, 더 정확히는 "쿼리 문자열 인코딩"(<https://en.wikipedia.org/wiki/Query_string#URL_encoding> 참고)을 사용합니다. 차이점은 SP(" ")를 "+"로 인코딩할 수 있다는 것입니다(따라서 "+"도 퍼센트 인코딩해야 합니다).

    예약된 문자는 "%"(인코딩에 사용), "+"(SPACE를 인코딩하는 데 사용할 수 있음), 그리고 SP, TAB, LF를 포함하여 Perl에 정의된 모든 공백 문자(레코드의 필드를 구분하는 데 사용)입니다.

- 현재 인식되는 필드는 다음과 같습니다.

    &lt;repository path&gt;

    :   `$projectroot`를 기준으로 한 저장소 GIT_DIR의 경로

    &lt;repository owner&gt;

    :   저장소 소유자로 표시되며, 전체 이름이나 이메일 또는 둘 다를 권장합니다

gitweb에서 직접 project_index 액션(프로젝트 목록 페이지의 *TXT* 링크)을 사용하여 프로젝트 목록 색인 파일을 생성할 수 있습니다. 아래의 "gitweb을 사용하여 프로젝트 목록 생성하기" 절도 참고하세요.

내용 예:

```text
foo.git       Joe+R+Hacker+<joe@example.com>
foo/bar.git   O+W+Ner+<owner@example.org>
```

기본적으로 이 파일은 프로젝트 목록 페이지에 어떤 프로젝트가 **표시되는지**만 제어합니다(올바르게 인식되는 Git 저장소를 가리키지 않는 항목은 gitweb이 표시하지 않습니다). 프로젝트가 프로젝트 목록 페이지에 표시되지 않더라도 gitweb URL을 직접 만들어 볼 수 있습니다. `$strict_export` 구성 변수([gitweb.conf(5)](gitweb.conf.md) 참고)를 참으로 설정하면 개요 페이지에도 표시되는 저장소만 볼 수 있도록 허용할 수 있습니다(즉, 프로젝트 목록 파일에 명시적으로 나열된 프로젝트에만 접근할 수 있습니다).

### gitweb을 사용하여 프로젝트 목록 생성하기

GITWEB_CONFIG가 기본 Makefile 값인 *gitweb_config.perl*이라고 가정합니다. *gitweb_make_index.perl* 파일에 다음을 넣습니다.

```text
read_config_file("gitweb_config.perl");
$projects_list = $projectroot;
```

그런 다음 GITWEB_LIST 빌드 구성 변수(또는 gitweb 구성의 `$projects_list` 변수)에 적합한 형식으로 프로젝트 목록을 가져오는 다음 스크립트를 만듭니다.

```text
#!/bin/sh

export GITWEB_CONFIG="gitweb_make_index.perl"
export GATEWAY_INTERFACE="CGI/1.1"
export HTTP_ACCEPT="*/*"
export REQUEST_METHOD="GET"
export QUERY_STRING="a=project_index"

perl -- /var/www/cgi-bin/gitweb.cgi
```

이 스크립트를 실행하고 출력을 파일에 저장합니다. 이 파일은 프로젝트 목록 파일로 사용할 수 있습니다. 즉, `$projects_list`를 이 파일 이름으로 설정할 수 있습니다.

### Git 저장소에 대한 접근 제어

기본적으로 `$projectroot` 아래의 모든 Git 저장소가 gitweb에 표시되고 사용할 수 있습니다. 그러나 gitweb이 저장소에 대한 접근을 제어하는 방식을 구성할 수 있습니다.

- "프로젝트 목록 파일 형식" 절에서 설명한 것처럼, 프로젝트 목록 파일에 저장소를 선택적으로 포함하고 `$projects_list` gitweb 구성 변수가 그 파일을 가리키도록 설정하여 어떤 프로젝트가 **표시되는지** 제어할 수 있습니다. `$strict_export`를 설정하면 프로젝트 목록 파일로 어떤 저장소를 **사용할 수 있는지**도 제어할 수 있습니다.
- gitweb 구성 파일의 `$export_ok` 변수를 통해 명시적으로 내보낸 저장소만 나열하고 볼 수 있도록 gitweb을 구성할 수 있습니다. [gitweb.conf(5)](gitweb.conf.md) 맨페이지를 참고하세요. 이 변수가 참으로 평가되면 gitweb은 `$export_ok`가 지정한 이름의 파일이 객체 데이터베이스에 있는 경우에만(디렉터리에 `$export_ok`라는 이름의 특수 파일이 있는 경우에만) 저장소를 표시합니다.

    예를 들어 [git-daemon(1)](git-daemon.md)은 기본적으로(`--export-all` 옵션을 사용하지 않는 한) *git-daemon-export-ok* 파일이 있는 저장소에서만 풀을 허용합니다. 다음을 추가하면

    ```text
    our $export_ok = "git-daemon-export-ok";
    ```

    gitweb은 `git://` 프로토콜로 페치할 수 있는 저장소만 표시하고 접근을 허용합니다.

- 마지막으로, 저장소마다 호출되어 내보낼 수 있는지 판단하는 임의의 perl 서브루틴을 지정할 수 있습니다. 이 서브루틴은 프로젝트(저장소)의 절대 경로를 유일한 매개변수로 받습니다(즉, "$projectroot/$project").

    예를 들어 스크립트를 실행하는 데 mod_perl을 사용하고 저장소에 덤(dumb) HTTP 프로토콜 인증을 구성해 두었다면, 다음 훅을 사용하여 사용자가 파일을 읽을 권한이 있는 경우에만 접근을 허용할 수 있습니다.

    ```text
    $export_auth_hook = sub {
            use Apache2::SubRequest ();
            use Apache2::Const -compile => qw(HTTP_OK);
            my $path = "$_[0]/HEAD";
            my $r    = Apache2::RequestUtil->request;
            my $sub  = $r->lookup_file($path);
            return $sub->filename eq $path
                && $sub->status == Apache2::Const::HTTP_OK;
    };
    ```

### 저장소별 gitweb 구성

Git 저장소의 `GIT_DIR`에 파일을 만들거나 저장소 구성 변수를 (`GIT_DIR/config`에) 설정하여 gitweb에 표시되는 개별 저장소를 구성할 수 있습니다([git-config(1)](git-config.md) 참고).

저장소에서 다음 파일을 사용할 수 있습니다.

README.html

:   gitweb 프로젝트 "summary" 페이지의 `<div>` 블록 요소 안에 포함되는 html 파일(HTML 조각)입니다. 프로젝트에 대한 더 긴 설명을 쓰거나 링크(예: 프로젝트 홈페이지)를 제공하는 등의 용도로 사용할 수 있습니다. XSS 방지가 꺼져 있는 경우에만 인식됩니다(`$prevent_xss`가 거짓. [gitweb.conf(5)](gitweb.conf.md) 참고). XSS 방지가 켜져 있을 때 README를 안전하게 포함하는 방법은 나중에 마련될 수도 있습니다.

description(또는 `gitweb.description`)

:   프로젝트(저장소)에 대한 짧은 한 줄 설명입니다(프로젝트 목록 페이지에서는 `$projects_list_description_width`로 줄여 표시되며, 기본값은 25자입니다. [gitweb.conf(5)](gitweb.conf.md) 참고). 일반 텍스트 파일이며 HTML은 이스케이프됩니다. 기본적으로 저장소를 만들 때 템플릿에서 다음 내용으로

    ```text
    Unnamed repository; edit this file to name it for gitweb.
    ```

    설정되며, 템플릿은 보통 `/usr/share/git-core/templates/`에 설치되어 있습니다. `gitweb.description` 저장소 구성 변수를 사용할 수도 있지만 파일이 우선합니다.

category(또는 `gitweb.category`)

:   프로젝트의 한 줄 카테고리로, `$projects_list_group_categories`가 활성화된 경우 프로젝트를 묶는 데 사용됩니다. 기본적으로(파일과 구성 변수가 없는 경우) 분류되지 않은 프로젝트는 `$project_list_default_category` 카테고리에 들어갑니다. `gitweb.category` 저장소 구성 변수를 사용할 수도 있지만 파일이 우선합니다.

    구성 변수 `$projects_list_group_categories`와 `$project_list_default_category`는 [gitweb.conf(5)](gitweb.conf.md)에 설명되어 있습니다

cloneurl(또는 다중 값 `gitweb.url`)

:   (클론과 페치에 사용되는) 저장소 URL이 한 줄에 하나씩 있는 파일입니다. 프로젝트 요약 페이지에 표시됩니다. 이를 위해 다중 값 `gitweb.url` 저장소 구성 변수를 사용할 수도 있지만 파일이 우선합니다.

    이는 전역 접두사 기반 `@git_base_url_list` gitweb 구성 변수를 저장소별로 개선한 버전입니다([gitweb.conf(5)](gitweb.conf.md) 참고).

gitweb.owner

:   `gitweb.owner` 저장소 구성 변수를 사용하여 저장소의 소유자를 설정할 수 있습니다. 프로젝트 목록과 요약 페이지에 표시됩니다.

    설정하지 않았을 때 `$projects_list`가 설정되어 있지 않으면(gitweb이 `$projectroot`를 스캔하여 저장소를 찾는 경우) 파일 시스템 디렉터리의 소유자가 사용됩니다(GECOS 필드, 즉 **getpwuid**(3)의 실제 이름 필드를 통해). `$projects_list`가 저장소 목록이 있는 파일을 가리키면 프로젝트 소유자의 기본값은 해당 저장소에 대한 이 파일의 값입니다.

여러 `gitweb.*` 구성 변수(구성 파일에 있음)

:   자세한 목록과 설명은 `%feature` 해시의 설명을 읽어 보세요. [gitweb.conf(5)](gitweb.conf.md)의 "gitweb 기능 구성하기" 절도 참고하세요

## 액션과 URL

Gitweb은 path_info(구성 요소) 기반 URL을 사용하거나, 필요한 모든 정보를 쿼리 매개변수로 전달할 수 있습니다. 일반적인 gitweb URL은 다섯 가지 구성 요소로 나뉩니다.

```text
.../gitweb.cgi/<repo>/<action>/<revision>:/<path>?<arguments>
```

repo

:   액션을 수행할 저장소입니다.

    형태에 관계없이 사용 가능한 모든 프로젝트를 나열하는 액션을 제외한 모든 액션에는 이 매개변수가 필요합니다.

action

:   실행할 액션입니다. repo가 설정되어 있지 않으면 기본값은 *projects_list*이고, 그렇지 않으면 *summary*입니다.

revision

:   표시할 리비전입니다. 기본값은 HEAD입니다.

path

:   경로가 필요한 액션의 경우, 액션을 수행할 &lt;repository&gt; 안의 경로입니다.

arguments

:   액션의 동작을 제어하는 인수입니다.

일부 액션은 두 개의 리비전, 때로는 두 개의 경로 이름까지 지정해야 하거나 지정할 수 있습니다. 가장 일반적인 형태의 path_info(구성 요소) 기반 gitweb URL은 다음과 같습니다.

```text
.../gitweb.cgi/<repo>/<action>/<revision-from>:/<path-from>..<revision-to>:/<path-to>?<arguments>
```

각 액션은 서브루틴으로 구현되며 %actions 해시에 있어야 합니다. 일부 액션은 기본적으로 비활성화되어 있으며 기능 메커니즘을 통해 켜야 합니다. 예를 들어 *blame* 뷰를 활성화하려면 gitweb 구성 파일에 다음을 추가하세요.

```text
$feature{'blame'}{'default'} = [1];
```

### 액션:

표준 액션은 다음과 같습니다.

project_list

:   사용 가능한 Git 저장소를 나열합니다. URL에 저장소가 지정되지 않은 경우의 기본 명령입니다.

summary

:   주어진 저장소에 대한 요약을 표시합니다. URL에 액션이 지정되지 않고 저장소만 지정된 경우의 기본 명령입니다.

heads
remotes

:   주어진 저장소의 모든 로컬 브랜치 또는 모든 원격 추적 브랜치를 나열합니다.

    후자는 구성하지 않는 한 기본적으로 사용할 수 없습니다.

tags

:   주어진 저장소의 모든 태그(경량 태그와 주석 태그)를 나열합니다.

blob
tree

:   주어진 리비전에서 주어진 저장소 경로의 파일과 디렉터리를 표시합니다. URL에 액션이 지정되지 않고 경로가 주어진 경우의 기본 명령입니다.

blob_plain

:   주어진 경로와 리비전에서 주어진 저장소에 있는 파일의 원시 데이터를 반환합니다. 이 액션으로 연결되는 링크에는 *raw*가 표시됩니다.

blobdiff

:   같은 파일의 두 리비전 사이의 차이를 표시합니다.

blame
blame_incremental

:   파일의 blame(annotation이라고도 함) 정보를 표시합니다. 줄마다 그 줄이 마지막으로 변경된 리비전과 그 변경을 커밋한 사용자를 표시합니다. 증분 버전(구성된 경우 JavaScript가 활성화되면 자동으로 사용됨)은 Ajax를 사용하여 주어진 파일의 내용에 blame 정보를 점진적으로 추가합니다.

    이 액션은 성능상의 이유로 기본적으로 비활성화되어 있습니다.

commit
commitdiff

:   저장소의 특정 커밋에 대한 정보를 표시합니다. *commit* 뷰는 커밋에 대한 정보를 더 자세히 표시하고, *commitdiff* 액션은 주어진 커밋의 변경 집합을 표시합니다.

patch

:   [git-am(1)](git-am.md)으로 적용하기에 적합한 일반 텍스트 메일 형식으로 커밋을 반환합니다.

tag

:   특정 주석 태그(태그 객체)를 표시합니다.

log
shortlog

:   (주어진 리비전에서 시작하여) 주어진 브랜치의 로그 정보(커밋 메시지 또는 커밋 제목만)를 표시합니다.

    *shortlog* 뷰는 더 간결하며, 한 줄에 커밋을 하나씩 표시합니다.

history

:   주어진 리비전(기본값은 HEAD, 즉 기본 브랜치)에서 시작하여 주어진 저장소 경로에 있는 파일이나 디렉터리의 이력을 표시합니다.

    이 뷰는 *shortlog* 뷰와 비슷합니다.

rss
atom

:   저장소 변경 사항의 RSS(또는 Atom) 피드를 생성합니다.

## 웹 서버 구성

이 절에서는 흔히 쓰이는 몇 가지 웹 서버에서 gitweb을 실행하도록 구성하는 방법을 설명합니다. 모든 경우에 예제의 `/path/to/gitweb`은 gitweb을 설치한 디렉터리이며 `gitweb_config.perl`이 들어 있습니다.

여기에 없는 웹 서버를 gitweb용으로 구성했다면, 향후 릴리스에 포함할 수 있도록 방법을 보내 주세요.

### CGI로 사용하는 Apache

gitweb이 설치된 디렉터리에서 CGI 스크립트를 지원하도록 Apache를 구성해야 합니다. 그 디렉터리가 `/var/www/cgi-bin`이라고 가정하겠습니다.

```text
ScriptAlias /cgi-bin/ "/var/www/cgi-bin/"

<Directory "/var/www/cgi-bin">
    Options Indexes FollowSymlinks ExecCGI
    AllowOverride None
    Order allow,deny
    Allow from all
</Directory>
```

이 구성에서 저장소를 둘러보기 위한 전체 경로는 다음과 같습니다.

```text
http://server/cgi-bin/gitweb.cgi
```

### ModPerl::Registry를 통해 mod_perl을 사용하는 Apache

gitweb에서 mod_perl을 사용할 수 있습니다. 이 지원을 활성화하려면 Apache::Registry(mod_perl 1.x의 경우) 또는 ModPerl::Registry(mod_perl 2.x의 경우)를 설치해야 합니다.

gitweb이 `/var/www/perl`에 설치되어 있다고 가정하면 다음 Apache 구성(mod_perl 2.x용)이 적합합니다.

```text
Alias /perl "/var/www/perl"

<Directory "/var/www/perl">
    SetHandler perl-script
    PerlResponseHandler ModPerl::Registry
    PerlOptions +ParseHeaders
    Options Indexes FollowSymlinks +ExecCGI
    AllowOverride None
    Order allow,deny
    Allow from all
</Directory>
```

이 구성에서 저장소를 둘러보기 위한 전체 경로는 다음과 같습니다.

```text
http://server/perl/gitweb.cgi
```

### FastCGI를 사용하는 Apache

Gitweb은 Apache 및 FastCGI와 함께 동작합니다. 먼저 gitweb.cgi의 이름을 gitweb.fcgi로 바꾸거나, 그 이름으로 복사하거나 심볼릭 링크를 만들어야 합니다. gitweb이 `/usr/share/gitweb` 디렉터리에 설치되어 있다고 가정하겠습니다. 다음 Apache 구성이 적합합니다(테스트되지 않음!)

```text
FastCgiServer /usr/share/gitweb/gitweb.cgi
ScriptAlias /gitweb /usr/share/gitweb/gitweb.cgi

Alias /gitweb/static /usr/share/gitweb/static
<Directory /usr/share/gitweb/static>
    SetHandler default-handler
</Directory>
```

이 구성에서 저장소를 둘러보기 위한 전체 경로는 다음과 같습니다.

```text
http://server/gitweb
```

## 고급 웹 서버 설정

다음 예제는 모두 요청 재작성을 사용하며 `mod_rewrite`(또는 이에 상응하는 것. 아래 예제는 Apache용으로 작성됨)가 필요합니다.

### gitweb과 페치에 단일 URL 사용하기

gitweb과 `http://` 저장소에 하나의 URL을 함께 사용하고 싶다면 Apache를 다음과 같이 구성할 수 있습니다.

```text
<VirtualHost *:80>
    ServerName    git.example.org
    DocumentRoot  /pub/git
    SetEnv        GITWEB_CONFIG   /etc/gitweb.conf

    # turning on mod rewrite
    RewriteEngine on

    # make the front page an internal rewrite to the gitweb script
    RewriteRule ^/$  /cgi-bin/gitweb.cgi

    # make access for "dumb clients" work
    RewriteRule ^/(.*\.git/(?!/?(HEAD|info|objects|refs)).*)?$ \
                /cgi-bin/gitweb.cgi%{REQUEST_URI}  [L,PT]
</VirtualHost>
```

위 구성은 공개 저장소가 `/pub/git` 아래에 있다고 가정하며, 이를 `http://git.domain.org/dir-under-pub-git`으로 제공합니다. 이 URL은 클론할 수 있는 Git URL이면서 둘러볼 수 있는 gitweb 인터페이스이기도 합니다. 여기에 [git-daemon(1)](git-daemon.md)을 `--base-path=/pub/git --export-all`로 시작하면 정확히 같은 경로로 `git://` URL까지 사용할 수 있습니다.

환경 변수 `GITWEB_CONFIG`를 설정하면 gitweb이 지정한 파일(이 예제에서는 `/etc/gitweb.conf`)을 gitweb의 구성으로 사용합니다. 위 예제에서는 실제로 필요하지 않습니다. 구성 파일이 (gitweb을 컴파일할 때) 내장된 *gitweb_config.perl*이나 `/etc/gitweb.conf`와 다른 위치에 있을 때만 필요합니다. 자세한 내용, 특히 우선순위 규칙에 대한 정보는 [gitweb.conf(5)](gitweb.conf.md)를 참고하세요.

예제의 재작성 규칙을 사용한다면 gitweb 구성 파일(예제에 따르면 `/etc/gitweb.conf`)에 다음과 같은 내용이 필요할 **수도** 있습니다.

```text
@stylesheets = ("/some/absolute/path/gitweb.css");
$my_uri    = "/";
$home_link = "/";
$per_request_config = 1;
```

하지만 지금은 gitweb이 필요할 때 (상대 링크의 기본 URI를 설정하기 위한) HTML base 태그를 만들므로 자동으로 동작할 것입니다.

### 여러 프로젝트 루트를 사용하는 웹 서버 구성

여러 프로젝트 루트로 gitweb을 사용하려면 Apache 가상 호스트와 gitweb 구성 파일을 다음과 같이 편집하면 됩니다.

(Apache 구성 파일의) 가상 호스트 구성은 다음과 같아야 합니다.

```text
<VirtualHost *:80>
    ServerName    git.example.org
    DocumentRoot  /pub/git
    SetEnv        GITWEB_CONFIG  /etc/gitweb.conf

    # turning on mod rewrite
    RewriteEngine on

    # make the front page an internal rewrite to the gitweb script
    RewriteRule ^/$  /cgi-bin/gitweb.cgi  [QSA,L,PT]

    # look for a public_git directory in unix users' home
    # http://git.example.org/~<user>/
    RewriteRule ^/\~([^\/]+)(/|/gitweb.cgi)?$   /cgi-bin/gitweb.cgi \
                [QSA,E=GITWEB_PROJECTROOT:/home/$1/public_git/,L,PT]

    # http://git.example.org/+<user>/
    #RewriteRule ^/\+([^\/]+)(/|/gitweb.cgi)?$  /cgi-bin/gitweb.cgi \
                 [QSA,E=GITWEB_PROJECTROOT:/home/$1/public_git/,L,PT]

    # http://git.example.org/user/<user>/
    #RewriteRule ^/user/([^\/]+)/(gitweb.cgi)?$ /cgi-bin/gitweb.cgi \
                 [QSA,E=GITWEB_PROJECTROOT:/home/$1/public_git/,L,PT]

    # defined list of project roots
    RewriteRule ^/scm(/|/gitweb.cgi)?$ /cgi-bin/gitweb.cgi \
                [QSA,E=GITWEB_PROJECTROOT:/pub/scm/,L,PT]
    RewriteRule ^/var(/|/gitweb.cgi)?$ /cgi-bin/gitweb.cgi \
                [QSA,E=GITWEB_PROJECTROOT:/var/git/,L,PT]

    # make access for "dumb clients" work
    RewriteRule ^/(.*\.git/(?!/?(HEAD|info|objects|refs)).*)?$ \
                /cgi-bin/gitweb.cgi%{REQUEST_URI}  [L,PT]
</VirtualHost>
```

여기서 실제 프로젝트 루트는 웹 서버에서 `GITWEB_PROJECT_ROOT` 환경 변수를 통해 gitweb에 전달되므로, gitweb 구성 파일(위 예제에서는 `/etc/gitweb.conf`)에 다음 줄을 넣어야 합니다.

```text
$projectroot = $ENV{'GITWEB_PROJECTROOT'} || "/pub/git";
```

이 값은 요청마다 설정되어야 하므로 `$per_request_config`가 거짓이거나, `$per_request_config`가 참조하는 코드에 위의 내용을 넣어야 한다는 점에 **유의하세요**.

이 구성은 두 가지를 가능하게 합니다. 첫째, 서버의 각 unix 사용자(`<user>`)는 다음 url을 사용하여 `~/public_git/`에 있는 Git 저장소를 gitweb으로 둘러볼 수 있습니다.

```text
http://git.example.org/~<user>/
```

서버에서 이 기능을 원하지 않는다면 두 번째 재작성 규칙을 제거하면 됩니다.

가상 호스트에서 이미 `mod_userdir`을 사용하고 있거나 첫 문자로 '~'를 사용하고 싶지 않다면, 두 번째 재작성 규칙을 주석 처리하거나 제거하고, 원하는 바에 따라 다음 중 하나의 주석을 해제하세요.

둘째, `/pub/scm/`과 `/var/git/`에 있는 저장소는 `http://git.example.org/scm/`과 `http://git.example.org/var/`를 통해 접근할 수 있습니다. 세 번째와 네 번째 같은 재작성 규칙을 추가하여 원하는 만큼 프로젝트 루트를 추가할 수 있습니다.

### PATH_INFO 사용

gitweb 구성 파일에 다음을 넣어

```text
$feature{'pathinfo'}{'default'} = [1];
```

gitweb에서 PATH_INFO 사용을 활성화하면, 서버가 다음 형식의 URL을 받아들이고 생성하도록 설정할 수 있습니다.

```text
http://git.example.com/project.git/shortlog/sometag
```

즉, 다음과 같은 구성을 사용하면 *gitweb.cgi* 부분이 없는 URL을 사용할 수 있습니다. 이 구성은 `/var/www/gitweb`이 웹 서버의 DocumentRoot이며 gitweb.cgi 스크립트와 보조 정적 파일(스타일시트, 파비콘, JavaScript)이 들어 있다고 가정합니다.

```text
<VirtualHost *:80>
        ServerAlias git.example.com

        DocumentRoot /var/www/gitweb

        <Directory /var/www/gitweb>
                Options ExecCGI
                AddHandler cgi-script cgi

                DirectoryIndex gitweb.cgi

                RewriteEngine On
                RewriteCond %{REQUEST_FILENAME} !-f
                RewriteCond %{REQUEST_FILENAME} !-d
                RewriteRule ^.* /gitweb.cgi/$0 [L,PT]
        </Directory>
</VirtualHost>
```

이 재작성 규칙은 존재하는 정적 파일이 올바르게 제공되도록 보장하며, 그 밖의 모든 URL은 PATH_INFO 매개변수로 gitweb에 전달됩니다.

이 경우에는 `@stylesheets`, `$my_uri`, `$home_link`에 대한 특별한 설정이 필요 없지만, 프로젝트 .git 디렉터리에 대한 "덤 클라이언트" 접근("gitweb과 페치에 단일 URL 사용하기" 절에서 설명)을 할 수 없게 된다는 점에 **유의하세요**. 후자를 우회하는 한 가지 방법은 다음과 같습니다. 프로젝트 루트 디렉터리(예: `/pub/git`)에서 프로젝트 이름을 .git 확장자 **없이** 지정하고(예: `/pub/git/project.git` 대신 `/pub/git/project`) Apache를 다음과 같이 구성합니다.

```text
<VirtualHost *:80>
        ServerAlias git.example.com

        DocumentRoot /var/www/gitweb

        AliasMatch ^(/.*?)(\.git)(/.*)?$ /pub/git$1$3
        <Directory /var/www/gitweb>
                Options ExecCGI
                AddHandler cgi-script cgi

                DirectoryIndex gitweb.cgi

                RewriteEngine On
                RewriteCond %{REQUEST_FILENAME} !-f
                RewriteCond %{REQUEST_FILENAME} !-d
                RewriteRule ^.* /gitweb.cgi/$0 [L,PT]
        </Directory>
</VirtualHost>
```

추가된 AliasMatch 덕분에

```text
http://git.example.com/project.git
```

위 URL은 프로젝트의 Git 디렉터리에 대한 원시 접근을 제공하고(따라서 프로젝트를 클론할 수 있음),

```text
http://git.example.com/project
```

위 URL은 사람이 보기 편한 gitweb 접근을 제공합니다.

이 해결책이 100% 완벽하지는 않습니다. 어떤 프로젝트에 `git/`으로 시작하는 이름의 참조(브랜치, 태그)가 있으면 다음과 같은 경로는

```text
http://git.example.com/project/command/abranch..git/abranch
```

404 오류로 실패하기 때문입니다.

## 버그

버그나 기능 요청은 이메일 제목에 "gitweb"을 넣어 [git@vger.kernel.org](mailto:git@vger.kernel.org)로 보내 주세요.

## 함께 보기

[gitweb.conf(5)](gitweb.conf.md), [git-instaweb(1)](git-instaweb.md)

`gitweb/README`, `gitweb/INSTALL`

## GIT

[git(1)](git.md) 모음의 일부입니다.
